// Checks for the second-pass skills of chapter 25. Everything is recomputed from walks or by other algorithms.
import assert from 'node:assert/strict';
import { add, closure, dice, grab, graphOf, ints, judgeFlaw, once, only, plain, proved, rows, upto } from './b-kit.js';

const INF = Infinity, v = (x) => (x === '∞' ? INF : Number(plain(x)));
const mat = (q) => rows(q).map((x) => x.slice(1).map(v)), flat = (s) => String(s).replace(/(\d),(?=\d{3})/g, '$1');
/** Least weight of a walk from every i with at most e edges, growing walks one edge at a time. */
const walks = (M, e) => { const n = M.length; let L = M.map((_, i) => M.map((_, j) => (i === j ? 0 : INF))); for (let t = 0; t < e; t++) L = L.map((row) => row.map((x, j) => { let b = x; for (let k = 0; k < n; k++) if (k !== j && M[k][j] < INF) b = Math.min(b, row[k] + M[k][j]); return b; })); return L; };
const simple = (E, a, b) => { const out = []; const go = (p, w) => { const u = p.at(-1); if (u === b) { out.push([p, w]); return; } for (const [x, y, c] of E) if (x === u && !p.includes(y)) go([...p, y], [...w, c]); }; go([a], []); return out; };
const facts = () => once('apsp', () => { const r = dice(21); for (let t = 0; t < 50; t++) { const n = 5, h = upto(n).map(() => Math.floor(r() * 9)), M = upto(n).map((i) => upto(n).map((j) => (i === j ? 0 : r() < 0.4 ? Math.floor(r() * 10) + h[i] - h[j] : INF))), D = walks(M, n - 1); for (const m of [1, 2, 3]) { const L = walks(M, m), Q = walks(M, 2 * m); for (const i of upto(n)) for (const j of upto(n)) assert.equal(Math.min(...upto(n).map((k) => L[i][k] + L[k][j])), Q[i][j]); }
  const s = upto(n).map((j) => Math.min(...upto(n).map((i) => D[i][j]))); for (const i of upto(n)) for (const j of upto(n)) if (M[i][j] < INF) assert.ok(M[i][j] + s[i] - s[j] >= 0);
  const F = M.map((x) => [...x]); for (const k of upto(n)) { const old = F.map((x) => [...x]); for (const i of upto(n)) for (const j of upto(n)) F[i][j] = Math.min(F[i][j], F[i][k] + F[k][j]); for (const i of upto(n)) { assert.equal(old[i][k], F[i][k]); assert.equal(old[k][i], F[k][i]); } } assert.deepEqual(F, D); } });

export default {
  'min-plus': [
    (q) => { let best = INF, at; const [i, j, e] = grab(q.ask, /from (\d) to (\d) with at most (\d+) edges, and/), [e0] = grab(q.ask, /with at most (\d+) edges\. The table/); assert.equal(e, e0 + 1); for (const [k, a, b] of rows(q)) { if (k === i) assert.equal(v(a), 0); if (k === j) assert.equal(v(b), 0); if (v(a) + v(b) < best) { best = v(a) + v(b); at = k; } } return [best, at]; },
    (q) => { const M = mat(q), A = walks(M, 2), D = walks(M, 6); return add(A.map((x, i) => x.filter((y, j) => y > D[i][j]).length)); },
    (q) => { facts(); return /^Floyd/.test(q.claim) ? proved(q, [[/^In pass (\d+), D/, (m) => +m[1] === grab(q.claim, /pass (\d+)/)[0]]]) : proved(q, [[/at most (\d+) \+ (\d+) = (\d+) edges/, (m) => +m[1] + +m[2] === +m[3] && +m[3] === grab(q.claim, /with at most (\d+) edges\.$/)[0]]]); },
  ],
  'stopover-sets': [
    // Give the path's edges weight 1 and run the passes until the pair is joined.
    (q) => { const p = ints(q.ask.match(/is (\d(?:→\d)+)\./)[1].replace(/→/g, ' ')), n = 10, D = upto(n).map(() => upto(n).map(() => INF)); p.slice(1).forEach((b, i) => { D[p[i]][b] = 1; }); for (let k = 1; ; k++) { for (const i of upto(n)) for (const j of upto(n)) D[i][j] = Math.min(D[i][j], D[i][k] + D[k][j]); if (D[p[0]][p.at(-1)] < INF) return k; } },
    (q) => { const [k] = grab(q.ask, /after pass (\d)/); let best = INF; for (const [p, w] of rows(q)) if (!p.split('→').slice(1, -1).some((x) => +x > k)) best = Math.min(best, w); return best; },
  ],
  'loop-nesting': (q) => { const M = mat(q), D = walks(M, 5), P = M.map((x) => [...x]), [i, j] = grab(q.ask, /pair \((\d), (\d)\)/); for (const a of upto(4)) for (const b of upto(4)) for (const c of upto(4)) if (P[a][c] + P[c][b] < P[a][b]) P[a][b] = P[a][c] + P[c][b]; assert.ok(P[i - 1][j - 1] !== D[i - 1][j - 1]); return [D[i - 1][j - 1], add(P.map((x, a) => x.filter((y, b) => y !== D[a][b]).length))]; },
  'all-routes': [
    (q) => { const [a, b] = grab(q.ask, /from (\d) to (\d)\./), row = rows(q)[a - 1]; const out = [b]; while (out[0] !== a) { out.unshift(row[out[0]]); assert.ok(out.length < 7); } return out.join(' '); },
    (q) => { const { V, E } = graphOf(q), n = V.length, D = V.map((a) => V.map((b) => E.find((e) => e[0] === a && e[1] === b)?.[2] ?? INF)); let A = D; const low = new Set(); for (let t = 0; t < 80; t++) { A = A.map((row) => row.map((_, j) => Math.min(...upto(n).map((k) => row[k] + D[k][j])))); A.forEach((x, i) => x[i] < 0 && low.add(i)); } return low.size; },
  ],
  'other-products': [
    (q) => { const { V, E } = graphOf(q), [a, b] = grab(q.ask, /from (\w) to (\w)\./); return Math.max(...E.map((e) => e[2]).filter((h) => closure(V, E.filter((e) => e[2] >= h))(a, b))); },
    (q) => { const { V, E } = graphOf(q), [a, b] = grab(q.ask, /edge (\w)→(\w)/), R = closure(V, E), S = closure(V, [...E, [a, b]]); return add(V.map((x) => V.filter((y) => S(x, y) && !R(x, y)).length)); },
    (q) => { const [n, w, p] = grab(flat(q.ask), /of (\d+) × .* OR, (\d+) bits.*set in (\d+)%/), one = Math.ceil(n / w); return [one, Math.round((n * n * p) / 100) * one]; },
  ],
  heights: [
    (q) => { const h = Object.fromEntries(rows(q).map(([a, b]) => [a, Number(b)])), p = q.ask.match(/path (\w(?:→\w)+)/)[1].split('→'), shift = add(p.slice(1).map((x, i) => h[p[i]] - h[x])), back = /before/.test(q.ask), [w] = grab(q.ask, back ? /weighs (-?\d+)\./ : /weigh (-?\d+)\./); return back ? w - shift : w + shift; },
    (q) => { const E = [...plain(q.ask).matchAll(/(\w)→(\w) (-?\d+)/g)].map((m) => [m[1], m[2], +m[3]]), ok = rows(q).map((x) => { const h = Object.fromEntries('ABCD'.split('').map((c, i) => [c, v(x[i + 1])])); return E.every(([a, b, w]) => w + h[a] >= h[b]); }); assert.equal(ok.filter(Boolean).length, 1); return ok.indexOf(true); },
    (q) => { const [c] = grab(q.claim, /weight (-?\d+), not 0/); return judgeFlaw(q, [[/lies on no cycle/, true], [/make new negative cycles/, false, /No edge enters s/], [/is (-?\d+) plus what/, (m) => +m[1] === c], [/multiplied/, false, /Nothing is multiplied/], [/shift cancels/, true], [/counts twice/, false, /once with \+/], [/^So the new weights are zero or more/, true]]); },
    (q) => { facts(); return /cycle of/.test(q.claim) ? proved(q, [[/Each of the (\d+) edges/, (m) => +m[1] === grab(q.claim, /cycle of (\d+)/)[0]]]) : proved(q, [[/^So h\(\w\) ≤ h\(\w\) - (\d+)/, (m) => +m[1] === grab(q.claim, /weight -(\d+)/)[0]]]); },
  ],
  'repair-the-table': [
    // The old table as roads, the new road added, and everything worked out again.
    (q) => { const M = mat(q), [u, w0, len, a, b] = grab(q.ask, /from (\d) to (\d) is opened, of length (\d+)\. What is the distance from (\d) to (\d) then/), N = M.map((x) => [...x]); N[u - 1][w0 - 1] = Math.min(N[u - 1][w0 - 1], len); const D = walks(N, 6); return [D[a - 1][b - 1], add(D.map((x, i) => x.filter((y, j) => y < M[i][j]).length))]; },
    // Every round trip from 6 through one or more old places, leaving and entering by different roads.
    (q) => { const M = mat(q), R = Object.fromEntries([...q.ask.matchAll(/(\d) \(length (\d+)\)/g)].map((m) => [+m[1], +m[2]])), [a, b] = grab(q.ask, /from (\d) to (\d) now/); let best = INF; const go = (p, len) => { const at = p.at(-1); if (p.length > 1 && R[at]) best = Math.min(best, len + R[at]); for (const x of upto(6, 1)) if (!p.includes(x)) go([...p, x], len + M[at - 1][x - 1]); }; for (const x of Object.keys(R)) go([+x], R[x]);
      const N = upto(6).map((i) => upto(6).map((j) => (i === j ? 0 : i < 5 && j < 5 ? M[i][j] : R[Math.min(i, j) + 1] ?? INF))); return [best, walks(N, 7)[a - 1][b - 1]]; },
  ],
  'count-the-routes': [
    // Find a map with this table by trying all maps on five places, then follow every route.
    (q) => { const S = mat(q), P = upto(5).flatMap((i) => upto(5).filter((j) => j > i).map((j) => [i, j])), [a, b] = grab(q.ask, /from (\d) to (\d) with exactly 4/); const joined = (m) => { const N = upto(5).map(() => []); P.forEach(([i, j], k) => { if ((m >> k) & 1) { N[i].push(j); N[j].push(i); } }); return N; }, fits = (N) => S.every((x, i) => x.every((y, j) => N[i].filter((k) => N[j].includes(k)).length === y)); const hits = upto(1024).filter((m) => fits(joined(m))); assert.ok(hits.length); const go = (N, x, left) => (left ? add(N[x].map((y) => go(N, y, left - 1))) : +(x === b - 1)), out = hits.map((m) => [P.filter((_, k) => (m >> k) & 1).length, go(joined(m), a - 1, 4)]); out.forEach((o) => assert.deepEqual(o, out[0])); return out[0]; },
    // Write out all the words.
    (q) => { const F = Object.fromEntries(rows(q).map(([x, y]) => [x, y.split(', ')])), [n, a, b] = grab(q.ask, /of length (\d+) are there\? .* begin with (\w) and end with (\w)\?/); let all = 0, some = 0; const go = (first, last, len) => { if (len === n) { all++; if (first === a && last === b) some++; return; } for (const y of F[last]) go(first, y, len + 1); }; Object.keys(F).forEach((x) => go(x, x, 1)); return [all, some]; },
  ],
  'apsp-choice': [
    (q) => { const [n, d] = grab(flat(q.ask), /There are (\d+) \w+, each with (\d+)/), one = /from one of the/.test(q.ask), minus = /negative cost, but/.test(q.ask); return only(q, (o) => (one ? /once/ : n * n * d * Math.log2(n) > n ** 3 ? /Floyd/ : minus ? /Johnson/ : /every vertex/).test(o)); },
    (q) => { const [L, c] = grab(q.ask, /2\^\{(\d+)\}.*is (\d+) times/), n = 2 ** L; let m = 0; for (let s = 2 ** 20; s >= 1; s /= 2) if ((m + s) * c * L <= n) m += s; return m; },
  ],
};
