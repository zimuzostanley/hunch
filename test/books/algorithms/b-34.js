// Checks for the second-pass skills of chapter 34: every cover, tour and set of sets is found again by trying everything.
import assert from 'node:assert/strict';
import { add, close, dice, grab, graphOf, judgeFlaw, marked, once, plain, proved, rows, upto } from './b-kit.js';

const big = (s) => plain(s).replace(/\$/g, '').replace(/(\d),(?=\d{3}(\D|$))/g, '$1');
const flat = (q) => ({ ...q, claim: big(q.claim), lines: q.lines.map(big) });
const perms = (a) => (a.length < 2 ? [a] : a.flatMap((x, i) => perms([...a.slice(0, i), ...a.slice(i + 1)]).map((p) => [x, ...p])));
const Hn = (d) => { let h = 0; for (let i = d; i > 0; i--) h += 1 / i; return h; };
const ratio = (s) => { const [a, b = 1] = s.split('/').map(Number); return a / b; };
const subsets = (V) => upto(2 ** V.length).map((m) => V.filter((_, i) => Math.floor(m / 2 ** i) % 2));
const covers = (E, C) => E.every(([a, b]) => C.includes(a) || C.includes(b));
const least = (V, E) => Math.min(...subsets(V).filter((C) => covers(E, C)).map((C) => C.length));
/** All sizes that choosing free edges can end with: walk through the states of covered vertices. */
const ends = (E) => { const out = new Set(), seen = new Set(), go = (c, k) => { const key = [...c].sort().join(''); if (seen.has(key)) return; seen.add(key); const free = E.filter(([a, b]) => !c.includes(a) && !c.includes(b)); if (!free.length) out.add(k); for (const [a, b] of free) go([...c, a, b], k + 1); }; go([], 0); return [...out]; };
/** Kruskal, on a matrix. */
const kruskal = (D) => { const n = D.length, g = upto(n), T = []; const E = upto(n).flatMap((i) => upto(n, i + 1).map((j) => [D[i][j], i, j])).sort((a, b) => a[0] - b[0]); for (const [w, a, b] of E) if (g[a] !== g[b]) { const old = g[b], neu = g[a]; g.forEach((x, i) => { if (x === old) g[i] = neu; }); T.push([w, a, b]); } return T; };
const round = (D, t) => t.reduce((s, a, i) => s + D[a][t[(i + 1) % t.length]], 0);
const best = (D) => Math.min(...perms(upto(D.length, 1)).map((p) => round(D, [0, ...p])));
const matrix = (q) => rows(q).map((x) => x.slice(1).map(Number));
const pairings = (L) => (L.length ? L.slice(1).flatMap((b) => pairings(L.filter((x) => x !== L[0] && x !== b)).map((p) => [[L[0], b], ...p])) : [[]]);

/** The theorems of the chapter, tried on small cases. */
const theorems = () => once('approx', () => { const r = dice(34);
  for (let t = 0; t < 60; t++) { const n = 6, P = upto(n).map(() => [r() * 10, r() * 10]), D = P.map((a) => P.map((b) => Math.hypot(a[0] - b[0], a[1] - b[1]))), T = kruskal(D), w = add(T.map((e) => e[0])), c = best(D), odd = upto(n).filter((v) => T.filter((e) => e[1] === v || e[2] === v).length % 2); assert.ok(w <= c + 1e-9 && c <= 2 * w + 1e-9 && odd.length % 2 === 0); assert.ok(Math.min(...pairings(odd).map((p) => add(p.map(([a, b]) => D[a][b])))) <= c / 2 + 1e-9); }
  for (let t = 0; t < 60; t++) { const V = 'ABCDEF'.split(''), E = V.flatMap((a, i) => V.slice(i + 1).filter(() => r() < 0.5).map((b) => [a, b])); if (!E.length) continue; const m = least(V, E); for (const k of ends(E)) assert.ok(k <= m && 2 * k <= 2 * m); assert.ok(Math.min(...ends(E)) * 2 >= Math.max(...ends(E))); }
  // Greedy set cover: what the elements of any set pay.
  for (let t = 0; t < 200; t++) { const U = upto(9), F = [...upto(6).map(() => U.filter(() => r() < 0.4)), U.filter((x) => x % 2), U.filter((x) => x % 2 === 0)], { taken, pay } = greedy(U, F); close(add(Object.values(pay)), taken.length); for (const f of F) if (f.length) assert.ok(add(f.map((x) => pay[x])) <= Hn(f.length) + 1e-9); }
  // Trimming: every sum keeps a stand-in.
  for (let t = 0; t < 40; t++) { const a = upto(8).map(() => 1 + Math.floor(r() * 90)), d = 0.05; let L = [0], all = new Set([0]); a.forEach((x, i) => { all = new Set([...all].flatMap((y) => [y, y + x])); const M = [...new Set([...L, ...L.map((y) => y + x)])].sort((p, q) => p - q); L = [M[0]]; for (const y of M.slice(1)) if (y > L.at(-1) * (1 + d)) L.push(y); for (const y of all) assert.ok(L.some((z) => z <= y && y <= z * (1 + d) ** (i + 1) + 1e-6)); }); }
  // Knapsack with rounded values.
  for (let t = 0; t < 40; t++) { const n = 7, K = 5, v = upto(n).map(() => 1 + Math.floor(r() * 100)), w = upto(n).map(() => 1 + Math.floor(r() * 20)), S = subsets(upto(n)).filter((s) => add(s.map((i) => w[i])) <= 40), val = (s, f) => add(s.map((i) => f(v[i]))), opt = Math.max(...S.map((s) => val(s, (x) => x))), m = Math.max(...S.map((s) => val(s, (x) => Math.floor(x / K)))); for (const s of S) if (val(s, (x) => Math.floor(x / K)) === m) assert.ok(val(s, (x) => x) > opt - n * K); }
});
function greedy(U, F) { let left = [...U]; const taken = [], pay = {}; while (left.length) { const gain = F.map((f) => left.filter((x) => f.includes(x)).length), i = gain.indexOf(Math.max(...gain)); if (!gain[i]) break; taken.push(i); for (const x of left) if (F[i].includes(x)) pay[x] = 1 / gain[i]; left = left.filter((x) => !F[i].includes(x)); } return { taken, pay }; }

export default {
  'promised-factor': [
    (q) => { const s = big(q.ask), [f, C, D] = grab(s, /factor ([\d/]+)\. .*one with (\d+)\. .*finds (\d+)\./), p = ratio(String(f)); let lo = 0, hi = 0; while (p * lo < C - 1e-9) lo++; hi = D; while (hi + 1 <= p * D + 1e-9) hi++; return [lo, hi]; },
    (q) => { const [C, L, M] = grab(big(q.ask), /route of (\d+) km.* below (\d+) km.* below (\d+) km/); return [(C / L - 1) * 100, (C / M - 1) * 100]; },
    (q) => { const [c] = grab(big(q.ask), /at most (\d+) times/), g = { ...q, show: { table: { rows: q.show.table.rows.map(([a, b]) => [a, big(b)]) } } };
      return marked(g, [[/^For some maps/, true], [/shortest tour is (\d+) km, it finds at most (\d+)/, (m) => c * m[1] === +m[2]], [/enemy/, true], [/compares the result/, true], [/finds (\d+) km, no tour is shorter than (\d+)/, (m) => c * m[2] === +m[1]], [/^On average/, false], [/must work out/, false], [/always finds a longer/, false], [/finds \d+ km, the shortest tour is \d+ km long/, false], [/below 1/, false]]); },
  ],
  'both-ends': [
    (q) => { const [k, M] = grab(plain(q.ask), /so for (\d+) edges.* finds (\d+) edges/); return [k + k, M, (k + k) / M]; },
    (q) => { theorems(); const { V, E } = graphOf(q), e = ends(E); return [2 * Math.min(...e), 2 * Math.max(...e), least(V, E)]; },
    (q) => { theorems(); const p = flat(q); return proved(p, /touch nowhere/.test(p.claim) ? [[/all (\d+) edges, and takes (\d+)/, (m) => m[2] / 2 === +m[1]]] : [[/the (\d+) chosen .* has (\d+) vertices/, (m) => m[2] / 2 === +m[1]], [/(\d+) is twice (\d+)/, (m) => m[1] / 2 === +m[2]]]); },
    (q) => { const p = flat(q), [k] = grab(p.claim, /there are (\d+) vertices/); let G = 0; for (let i = k; i > 1; i--) G += (k - (k % i)) / i;
      once('groups', () => { for (const n of [6, 9, 12]) { const E = []; let id = 0; for (let i = 2; i <= n; i++) for (let j = 0; j < Math.floor(n / i); j++, id++) for (let x = 0; x < i; x++) E.push([`L${j * i + x}`, `R${id}`]); let F = E, c = 0; while (F.length) { const deg = {}; F.flat().forEach((v) => { deg[v] = (deg[v] ?? 0) + 1; }); const m = Math.max(...Object.values(deg)), v = Object.keys(deg).find((x) => x[0] === 'R' && deg[x] === m); assert.ok(v, 'the method can stay on the right'); F = F.filter((e) => !e.includes(v)); c++; } assert.equal(c, id); } });
      return judgeFlaw(p, [[/^For each i/, true], [/vertices on the left are a cover/, true], [/at least one more vertex/, false, /left side alone covers/], [/at most one edge into each group/, true], [/edges into all groups/, false, /There are only/], [/^So the method takes the group/, true], [/right side, (\d+) vertices\. That is ([\d.]+) times/, (m) => +m[1] === G && Math.abs(G / k - m[2]) < 0.006], [/at most 2 \* \d+ vertices/, false, /grows without a limit/]]); },
  ],
  'tree-to-tour': [
    (q) => { const [n, d, e] = grab(plain(q.ask), /^(\d+) villages lie (\d+) km .* are (\d+) km apart/); let t = d; for (let i = 1; i < n; i++) t += e; return [n * d + n * d, t + d]; },
    (q) => { const D = matrix(q), T = kruskal(D), order = [], go = (v, p) => { order.push(v); upto(D.length).filter((u) => u !== p && T.some(([, a, b]) => (a === v && b === u) || (a === u && b === v))).forEach((u) => go(u, v)); }; go(0, -1); return [round(D, order), best(D)]; },
    (q) => { theorems(); const p = flat(q); return proved(p, /and the triangle rule/.test(p.claim) ? [[/length (\d+), and .* at most (\d+)/, (m) => m[2] / 2 === +m[1]]] : []); },
    (q) => { const p = flat(q), [c, n] = grab(p.claim, /at most (\d+) times .* with (\d+) vertices/), x = c * n;
      return judgeFlaw(p, [[/other pairs cost (\d+)\.$/, (m) => +m[1] > x], [/tour costs (\d+)\. So the method finds one for at most (\d+)/, (m) => +m[1] === n && +m[2] === x], [/costs exactly/, false, /only promises/], [/a pair that costs (\d+)\. So each tour costs more than (\d+)/, (m) => m[1] - 1 === +m[2] && +m[2] === x], [/nothing more is known/, false, /expensive kind/], [/^So the result is at most (\d+)/, (m) => +m[1] === x], [/P = NP would follow/, true], [/it is proved that there is no/, false, /known to be different/]]); },
  ],
  'odd-towns': [
    (q) => { const [T, M] = grab(plain(q.ask), /length (\d+)\. .*costs (\d+)\./); return [M + T, Math.max(T, M + M)]; },
    (q) => { const D = matrix(q), T = kruskal(D), odd = upto(D.length).filter((v) => T.filter(([, a, b]) => a === v || b === v).length % 2), M = Math.min(...pairings(odd).map((p) => add(p.map(([a, b]) => D[a][b])))), w = add(T.map((e) => e[0])); return [odd.length, M, w + M]; },
    (q) => { theorems(); const p = flat(q); return proved(p, /^In a tree/.test(p.claim) ? [[/the (\d+) edges .* sum is (\d+)/, (m) => m[2] / 2 === +m[1] && +m[1] + 1 === grab(p.claim, /with (\d+)/)[0]]] : [[/costs at most (\d+)\.$/, (m) => 2 * m[1] === grab(p.claim, /length (\d+)/)[0]]]); },
  ],
  'shared-costs': [
    (q) => { const [n, d, g] = grab(plain(q.ask), /^(\d+) elements .* set has (\d+) elements.* took (\d+) sets/), h = Hn(d); let a = 0, b = 0; while (a * h < g - 1e-9) a++; while (b * d < n) b++; return [h, a, b]; },
    (q) => { const [p, row] = grab(big(q.ask), /^(\d+) separate .* rows of (\d+) squares/); if (row < 600) { const U = upto(2 * row), F = [U.filter((x) => x < row), U.filter((x) => x >= row)]; let s = 0; for (let w = (row + 1) / 2; w >= 1; w /= 2) { F.push(U.filter((x) => x % row >= s && x % row < s + w)); s += w; } return [p * greedy(U, F).taken.length, 2 * p]; } let k = 0; while (2 ** k <= row) k++; return [p * k, 2 * p]; },
    (q) => { const F = rows(q).map((x) => x[1].split(', ').map(Number)), U = [...new Set(F.flat())], [e, j] = grab(plain(q.ask), /element (\d+) pay\? .* set (\d+) pay/), { taken, pay } = greedy(U, F); return [taken.length, pay[e], add(F[j - 1].map((x) => pay[x]))]; },
    (q) => { theorems(); const p = flat(q), m = p.claim.match(/at most H\((\d+)\) ≈ ([\d.]+) together/); if (m) close(+m[2], Hn(+m[1]), 0.004); else { const [d] = grab(p.claim, /The (\d+) elements/); const s = p.claim.match(/1\/(\d+) \+ 1\/(\d+) \+/); assert.deepEqual([+s[1], +s[2]], [d, d - 1]); } return proved(p, m ? [] : [[/least (\d+) - k/, (x) => x[1] - 1 === grab(p.claim, /The (\d+) elements/)[0]]]); },
  ],
  'fair-coins': [
    (q) => { const s = plain(q.ask), a = Number(s.match(/(\d+) brackets? with one/)?.[1] ?? 0), [b, c] = grab(s, /(\d+) with two and (\d+) with three/), e = a + b + c - a / 2 - b / 4 - c / 8; return [e, Math.ceil(e)]; },
    (q) => { const F = [...plain(q.ask).matchAll(/\(([^()]*∨[^()]*)\)/g)].map((m) => m[1].split(' ∨ ')), V = ['a', 'b', 'c', 'd'], hit = (s) => F.filter((c) => c.some((x) => (x[0] === '¬' ? s[V.indexOf(x[1])] === 'F' : s[V.indexOf(x)] === 'T'))).length, all = upto(16).map((m) => V.map((_, i) => ((m >> i) & 1 ? 'T' : 'F')).join('')), mean = (h) => { const L = all.filter((s) => s.startsWith(h)); return add(L.map(hit)) / L.length; }; let h = ''; while (h.length < 4) h += mean(h + 'T') >= mean(h + 'F') ? 'T' : 'F'; assert.equal(hit(h), 4); return h; },
    (q) => { const p = flat(q), m = p.claim.match(/has (\d+) brackets, each with (\d+)/); if (m) { assert.ok(+m[1] < 2 ** m[2]); return proved(p, [[/probability 1\/(\d+)/, (x) => +x[1] === 2 ** m[2]]]); } const [a, b] = grab(p.claim, /coins, (\d+) brackets.*at least (\d+) brackets/); assert.ok(8 * b <= 7 * a && 8 * (b + 1) > 7 * a); return proved(p); },
    (q) => { const p = flat(q), [m] = grab(p.claim, /has (\d+) brackets/); return judgeFlaw(p, [[/probability 1\/8/, true], [/3 \* 1\/2/, false, /more than one entry/], [/probability 7\/8/, true], [/average (\d+) brackets are true\. It/, (x) => 8 * x[1] === 7 * m], [/always \d+ of them/, false, /single run/], [/is at most (\d+)\. So the average/, (x) => +x[1] === m], [/exactly 7\/8/, false, /impossible/], [/^If we repeat/, true]]); },
  ],
  'trim-the-list': [
    (q) => { const s = plain(q.ask), [d] = grab(s, /δ = ([\d.]+):/), L = s.match(/kept\. ([\d, ]+)\./)[1].split(', ').map(Number); let k = null; return L.filter((x) => { if (k === null || (x - k) / k > d + 1e-9) { k = x; return true; } return false; }).join(' '); },
    (q) => { const s = big(q.ask), [f, t, n] = grab(s, /more than ([\d.]+) times.* 1 to (\d+)\..* after (\d+) rounds/); let c = 0; for (let x = 1; x <= t; x *= f) c++; let e = 1; for (let i = 0; i < n; i++) e *= f; return [c, e]; },
    (q) => { theorems(); const p = flat(q), [n, e] = grab(p.claim, /with (\d+) numbers.*trimming with δ = ([\d.]+) isn/i), g = (1 + e) ** n; assert.equal(grab(p.claim, /\/ (\d+)\.$/)[0], 2 * n);
      return judgeFlaw(p, [[/^In one round/, true], [/factors multiply/, true], [/only ever trimmed once/, false, /replaced by another stand-in/], [/(grow to more than|get as large as) ([\d.]+)\. So/, (m) => (m[1][1] === 'r' ? g > m[2] : Math.abs(g - m[2]) < 0.51)], [/still of some use/, false, /multiplied, not added/], [/e\^\{/, () => Math.exp(e / 2) < 1 + e && (1 + e / (2 * n)) ** n <= Math.exp(e / 2)], [/^The lists get about (\d+) times/, (m) => +m[1] === 2 * n], [/twice as long with each/, false, /ln t/]]); },
    (q) => { theorems(); const p = flat(q), m = p.claim.match(/has (\d+) things.* value is (\d+),.* by (\d+) and .* at most (\d+)%/); if (m) assert.equal((m[1] * m[3]) / m[2], m[4] / 100); return proved(p, m ? [[/= (\d+) by the/, (x) => +x[1] === m[1] * m[3]]] : []); },
  ],
  'how-close': [
    (q) => marked(q, [[/^\$n\^\{\d\}\$ \* \$\(1\/\\varepsilon\)\^\{\d\}\$$/, true], [/^\$\(n\/\\varepsilon\)\^\{\d\}\$$/, true], [/^\$n\^\{\d\}\$ \+ /, true], [/lg n/, true], [/^\$n\^\{\d\/\\varepsilon\}\$$/, false], [/^\$2\^/, false], [/n\^\{1\/\\varepsilon\}/, false], [/\)\^n\$/, false]]),
    (q) => marked(q, [[/factor 1\.5/, true], [/uncovered edges give/, true], [/as close to the best/, true], [/grows with the size/, true], [/reach 7\/8/, true], [/fixed large factor/, false], [/nearest town/, false], [/left over/, false], [/all have one/, false], [/one-way/, false]]),
    (q) => { const p = flat(q); once('lp', () => { const r = dice(9); for (let t = 0; t < 30; t++) { const V = 'ABCDE'.split(''), E = V.flatMap((a, i) => V.slice(i + 1).filter(() => r() < 0.6).map((b) => [a, b])); if (!E.length) continue; let z = 99; const go = (i, x) => { if (i === 5) { if (E.every(([a, b]) => x[V.indexOf(a)] + x[V.indexOf(b)] >= 1)) { z = Math.min(z, add(x)); assert.ok(covers(E, V.filter((_, j) => x[j] >= 0.5))); } return; } for (const h of [0, 0.5, 1]) go(i + 1, [...x, h]); }; go(0, []); assert.ok(z <= least(V, E) && least(V, E) <= 2 * z); } });
      return proved(p, /sum is/.test(p.claim) ? [[/sum is ([\d.]+)\. .*at most (\d+) vertices/, (m) => 2 * m[1] === +m[2]]] : [[/all (\d+) vertices: that is twice (\d+)/, (m) => m[1] / 2 === +m[2]]]); },
  ],
};
