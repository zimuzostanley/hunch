// Checks for the second-pass skills of chapter 26. Largest flows are found as smallest cuts, by trying every cut, or by counting flows.
import assert from 'node:assert/strict';
import { add, dice, grab, judgeFlaw, once, only, plain, proved, upto } from './b-kit.js';

const big = (s) => plain(s).replace(/\{,\}/g, ',').replace(/(\d),(?=\d{3})/g, '$1');
const E = (q) => q.show.graph.edges.map(([a, b, w]) => [a, b, w]), nums = (q) => E(q).map(([a, b, w]) => [a, b, Number(w)]), both = (q) => E(q).map(([a, b, w]) => [a, b, ...w.split('/').map(Number)]);
const inner = (D) => [...new Set(D.flatMap((e) => e.slice(0, 2)))].filter((v) => v !== 's' && v !== 't');
const price = (D, S) => add(D.filter(([a, b]) => S.has(a) && !S.has(b)).map((e) => e.at(-1)));
const sides = (D) => { const V = inner(D); return upto(2 ** V.length).map((m) => new Set(['s', ...V.filter((_, i) => (m >> i) & 1)])); };
const least = (D) => Math.min(...sides(D).map((S) => price(D, S)));
const legal = (D) => { D.forEach(([, , f, c]) => assert.ok(f >= 0 && f <= c)); inner(D).forEach((v) => assert.equal(add(D.filter((e) => e[1] === v).map((e) => e[2])), add(D.filter((e) => e[0] === v).map((e) => e[2])))); return add(D.filter((e) => e[0] === 's').map((e) => e[2])); };
const facts = () => once('lattice', () => { const r = dice(4); for (let t = 0; t < 80; t++) { const V = ['s', 'a', 'b', 'c', 't'], D = V.flatMap((a) => V.filter((b) => b !== a).map((b) => [a, b, Math.floor(r() * 4)])), all = sides(D), m = least(D), best = all.filter((S) => price(D, S) === m); for (const P of best) for (const Q of best) { assert.equal(price(D, new Set([...P].filter((x) => Q.has(x)))), m); assert.equal(price(D, new Set([...P, ...Q])), m); } } });

/** Most routes without a common edge (or inner vertex), by trying sets of routes, against the fewest edges (vertices) that cut t off. */
const menger = () => once('menger', () => { const r = dice(12); for (let t = 0; t < 60; t++) {
  const V = ['s', 'a', 'b', 'c', 't'], D = V.flatMap((a) => V.filter((b) => b !== a && a !== 't' && b !== 's').map((b) => [a, b])).filter(() => r() < 0.55), P = [], go = (p) => { const u = p.at(-1); if (u === 't') { P.push(p); return; } D.forEach(([a, b]) => { if (a === u && !p.includes(b)) go([...p, b]); }); }; go(['s']);
  const parts = (p, edges) => (edges ? p.slice(1).map((v, i) => p[i] + v) : p.slice(1, -1)), pack = (i, used, e) => (i === P.length ? 0 : Math.max(pack(i + 1, used, e), parts(P[i], e).some((x) => used.includes(x)) ? 0 : 1 + pack(i + 1, [...used, ...parts(P[i], e)], e)));
  const fewest = (things, e) => { let best = Infinity; for (let m = 0; m < 2 ** things.length; m++) { const out = things.filter((_, i) => (m >> i) & 1); if (out.length < best && P.every((p) => parts(p, e).some((x) => out.includes(x)))) best = out.length; } return best; };
  if (P.length > 14) continue; assert.equal(pack(0, [], true), fewest(D.map((e) => e.join('')), true)); if (!D.some((e) => e.join('') === 'st')) assert.equal(pack(0, [], false), fewest(['a', 'b', 'c'], false)); } });

export default {
  'flow-balance': [
    // Try every pair of numbers for the two gaps.
    (q) => { const D = E(q), fit = []; for (const x of upto(40)) for (const y of upto(40)) { const F = D.map(([a, b, w]) => [a, b, w === 'x' ? x : w === 'y' ? y : Number(w)]); if (inner(F).every((v) => add(F.map((e) => (e[1] === v ? e[2] : e[0] === v ? -e[2] : 0))) === 0)) fit.push([x, y, add(F.filter((e) => e[1] === 't').map((e) => e[2]))]); } assert.equal(fit.length, 1); return fit[0]; },
    (q) => { const D = both(q), v = legal(D), S = new Set(q.ask.match(/S = \{([^}]*)\}/)[1].split(', ')), out = add(D.filter(([a, b]) => S.has(a) && !S.has(b)).map((e) => e[2])), back = add(D.filter(([a, b]) => !S.has(a) && S.has(b)).map((e) => e[2])); assert.equal(out - back, v); return [out, back, price(D, S)]; },
  ],
  'residual-paths': [
    // Raise the amount by 1 as long as the flow stays legal.
    (q) => { const D = both(q), v = legal(D), p = grab(q.ask, /along (s(?: → \w)+)/)[0].split(' → '), [a, b] = q.ask.match(/what does (\w)→(\w) carry/).slice(1), push = (x) => D.map(([u, w, f, c]) => { const i = p.indexOf(u), j = p.indexOf(w); return [u, w, f + (i >= 0 && j === i + 1 ? x : 0) - (j >= 0 && i === j + 1 ? x : 0), c]; }); let x = 0; while (push(x + 1).every(([, , f, c]) => f >= 0 && f <= c)) x++; const N = push(x); assert.equal(legal(N), v + x); return [x, N.find((e) => e[0] === a && e[1] === b)[2], v + x]; },
    // The set reached is the smallest of all cheapest cuts.
    (q) => { const D = both(q), v = legal(D), m = least(D); assert.equal(v, m); const best = sides(D).filter((S) => price(D, S) === m), S = best.reduce((P, Q) => new Set([...P].filter((x) => Q.has(x)))); return ['s', ...[...S].filter((x) => x !== 's').sort()].join(' '); },
  ],
  'cut-arguments': [
    (q) => { const D = nums(q), m = least(D); assert.equal(grab(q.ask, /from s to t is (\d+)/)[0], m); return only(q, (o) => least(D.map(([a, b, c]) => [a, b, `${a}→${b}` === o ? c + 1 : c])) > m); },
    (q) => { facts(); return /P and Q/.test(q.claim) ? proved(q, [[/is (\d+) \+ (\d+) = (\d+)/, (m) => m[1] === m[2] && +m[1] + +m[2] === +m[3]]]) : proved(q, [[/out of S is at most (\d+)/, (m) => +m[1] === grab(q.claim, /up to (\d+)/)[0]]]); },
    (q) => judgeFlaw(q, [[/^Let S be/, true], [/from S to outside is full/, true], [/from S to outside carries nothing/, false, /It is full edges that stop/], [/into S carries nothing/, true], [/into S is full as well/, false, /So it must be empty/], [/out of S minus/, true], [/out of S plus/, false, /has to be taken off/], [/^No flow is worth more/, true]]),
    (q) => { const D = nums(q), m = least(D); return sides(D).filter((S) => price(D, S) === m).length; },
  ],
  'flow-speed': [
    (q) => { const [M, m] = grab(big(q.ask), /capacity (\d+) go to a.*capacity (\d+)\. How/); const F = { a: 0, x: 0 }; if (M / m <= 5000) { let n = 0; while (F.a < 2 * M) { F.a += m; F.x = F.x ? 0 : m; n++; } return [n, 2]; } return [2 * (M / m), 2]; },
    // After all three-edge paths, only s→x→y→t with x→y direct can have been used, and these don't compete.
    (q) => { const D = nums(q), c = (a, b) => D.find((e) => e[0] === a && e[1] === b)?.[2] ?? 0; const straight = [['a', 'c'], ['b', 'd'], ['a', 'd'], ['b', 'c']].filter(([x, y]) => c(x, y)); const all = least(D); const sub = [...['a', 'b'].map((x) => ['s', x, c('s', x)]), ...straight.map(([x, y]) => [x, y, c(x, y)]), ...['c', 'd'].map((x) => [x, 't', c(x, 't')])]; return [least(sub), all]; },
    (q) => { const [n, m, k] = grab(q.claim, /of (\d+) vertices and (\d+) edges.* most (\d+) times/); assert.equal(k * 2, n); assert.ok(m >= n - 1); return judgeFlaw(q, [[/^When u→v is on/, true], [/may skip levels/, false, /in a single step/],[/some flow must be taken back/, true], [/some other edge into v/, false, /one way only/], [/never fall\./, true], [/never rise\./, false, /distances can't fall|distances can’t fall/], [/^That distance is below (\d+) .* (\d+) \/ 2 = (\d+)/, (x) => +x[1] === n && +x[3] * 2 === +x[2]]]); },
  ],
  'flow-models': [
    (q) => only(q, (o) => (/pass through one vertex/.test(q.ask) ? /^Split/ : /start at/.test(q.ask) ? /new source/ : /either way/.test(q.ask) ? /extra vertex/ : /^Nothing/).test(o)),
    // Take out arrows until nobody gets through.
    (q) => { const D = E(q).map(([a, b]) => [a, b, 1]), open = (X) => { const seen = new Set(['s']); for (let go = true; go;) { go = false; for (const [a, b] of X) if (seen.has(a) && !seen.has(b)) { seen.add(b); go = true; } } return seen.has('t'); }; const cut = (X, k) => !open(X) || (k > 0 && X.some((_, i) => cut([...X.slice(0, i), ...X.slice(i + 1)], k - 1))); const V = inner(D), few = Math.min(...upto(2 ** V.length).map((m) => V.filter((_, i) => (m >> i) & 1)).filter((X) => !open(D.filter((e) => !X.includes(e[0]) && !X.includes(e[1])))).map((X) => X.length)); for (let k = 0; ; k++) if (cut(D, k)) return [k, few]; },
    (q) => { const [a, b, k] = grab(q.claim, /^(\d+) people and (\d+) jobs.*largest flow is (\d+)/); assert.ok(k <= Math.min(a, b)); return judgeFlaw(q, [[/^Any plan/, true], [/^So no plan reaches more than (\d+)/, (m) => +m[1] === k], [/^So some plan reaches/, false, /argument of its own/], [/there is a largest flow/, true], [/in every largest flow/, false, /in whole numbers, but others/], [/at most one of their/, true], [/exactly one of their/, false, /receive nothing at all/], [/^So the job edges with 1 are a plan for (\d+)/, (m) => +m[1] === k]]); },
    (q) => { menger(); const [k] = grab(q.claim, /At least (\d+) /); assert.ok([q.claim, ...q.lines].flatMap((l) => l.match(/\d\d+/g) ?? []).every((x) => +x === k)); return proved(q); },
    // Every group of people, by size.
    (q) => { const J = Object.fromEntries(q.show.table.rows.map(([p, j]) => [p, j.split(', ')])), V = Object.keys(J), bad = upto(2 ** V.length).map((m) => V.filter((_, i) => (m >> i) & 1)).filter((G) => new Set(G.flatMap((v) => J[v])).size < G.length), n = Math.min(...bad.map((G) => G.length)), best = bad.filter((G) => G.length === n); assert.equal(best.length, 1); return best[0].join(' '); },
  ],
};
