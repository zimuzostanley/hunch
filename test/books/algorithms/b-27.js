// Checks for the second-pass skills of chapter 27, by solving with Cramer's rule, by simulating rounding, and with random matrices.
import assert from 'node:assert/strict';
import { add, close, dice, grab, ints, judgeFlaw, once, only, plain, proved, rows, upto } from './b-kit.js';

const big = (s) => plain(s).replace(/\{,\}/g, ',').replace(/(\d),(?=\d{3})/g, '$1');
const mats = (s) => [...plain(s).matchAll(/begin\{pmatrix\}(.*?)\\end/g)].map((m) => m[1].split('\\\\').map((x) => x.split('&').map((y) => Number(y.trim()))));
const mul = (A, B) => A.map((x) => B[0].map((_, j) => add(x.map((v, k) => v * B[k][j]))));
const det = (M) => (M.length === 1 ? M[0][0] : add(M[0].map((x, j) => (j % 2 ? -x : x) * det(M.slice(1).map((r) => r.filter((_, k) => k !== j))))));
const solve = (M, b) => { const d = det(M); return M.map((_, j) => det(M.map((r, i) => r.map((x, k) => (k === j ? b[i] : x)))) / d); };
const facts = () => once('matrices', () => { const r = dice(12), M = (m, n) => upto(m).map(() => upto(n).map(() => Math.floor(r() * 9) - 4)), T = (A) => A[0].map((_, j) => A.map((x) => x[j])); for (let t = 0; t < 40; t++) { const A = M(3, 4), B = M(4, 2), C = M(2, 5); assert.deepEqual(mul(mul(A, B), C), mul(A, mul(B, C))); assert.deepEqual(T(mul(A, B)), mul(T(B), T(A)));
  const X = M(5, 2), G = mul(T(X), X); if (Math.abs(det(G)) < 1) continue; const inv = [[G[1][1], -G[0][1]], [-G[1][0], G[0][0]]].map((x) => x.map((y) => y / det(G))), H = mul(mul(X, inv), T(X)), HH = mul(H, H); H.forEach((x, i) => x.forEach((y, j) => close(HH[i][j] + 9, y + 9))); const b = M(5, 1), p = mul(H, b), far = (q) => add(b.map((v, i) => (v[0] - q[i][0]) ** 2)); for (let k = 0; k < 5; k++) assert.ok(far(mul(X, M(2, 1))) >= far(p) - 1e-9); } });
/** Expands sums of products of blocks, given as text, into a count for each product. */
const expand = (s, sign = 1, out = {}) => { const t = s.replace(/−/g, '-').replace(/ /g, ''); const m = t.match(/^(\(?)([AB₀-₉+-]+?)\)?(\(?)(B[^()]*|)\)?$/); const parts = (x) => [...x.matchAll(/([+-]?)([AB][₀-₉]{2})/g)].map((y) => [y[1] === '-' ? -1 : 1, y[2]]); const br = t.match(/^\(([^)]*)\)(B..)$/), br2 = t.match(/^(A..)\(([^)]*)\)$/), both = t.match(/^\(([^)]*)\)\(([^)]*)\)$/); void m; const [L, R] = both ? [parts(both[1]), parts(both[2])] : br ? [parts(br[1]), parts(br[2])] : [parts(br2[1]), parts(br2[2])]; for (const [p, a] of L) for (const [q, b] of R) out[a + b] = (out[a + b] ?? 0) + sign * p * q; return out; };
const tidy = (o) => JSON.stringify(Object.entries(o).filter((x) => x[1]).sort());
const four = (x) => Number(x.toPrecision(4));

export default {
  'through-the-middle': [
    (q) => { const [i, j] = grab(q.ask, /go from \w+ (\d) to \w+ (\d),/); let n = 0; for (const [, a1, a2, b1, b2] of rows(q)) for (let x = 0; x < [a1, a2][i - 1]; x++) n += [b1, b2][j - 1]; return n; },
    (q) => { const [a, b, b2, c, c2, d] = grab(q.ask, /A is (\d+) × (\d+), B is (\d+) × (\d+) and C is (\d+) × (\d+)/); assert.ok(b === b2 && c === c2); return [a * c * (b + d), b * d * (c + a)]; },
    (q) => { facts(); return /T turns/.test(q.claim) ? proved(q, [[/over k = 1, …, (\d+)/, (m) => +m[1] === grab(q.claim, /and B is (\d+)/)[0]]]) : proved({ ...q, lines: q.lines.map(big) }, [[/same (\d+) products/, (m) => { const [n, p] = grab(q.claim, /B is (\d+) × (\d+)/); return +m[1] === n * p; }]]); },
  ],
  'seven-products': [
    (q) => { const m = q.ask.match(/(\w) = (\S+(?: [+−] \S+)*) and (\w) = (\S+(?: [+−] \S+)*)\. What is (\w) ([+−]) (\w)\?/); assert.ok(m, q.ask); assert.ok(m[1] === m[5] && m[3] === m[7]); const want = tidy(expand(m[4], m[6] === '−' ? -1 : 1, expand(m[2]))); return only(q, (o) => tidy(Object.fromEntries([...o.matchAll(/([+-]?) ?(A..)(B..)/g)].map((x) => [x[2] + x[3], x[1] === '-' ? -1 : 1]))) === want); },
    (q) => { const [n, d] = grab(big(q.ask).replace('one level', '1 levels'), /^Two (\d+) .*with (\d+) levels/); let c = 1, s = n; for (let i = 0; i < d; i++) { c *= 7; s /= 2; } return [c, s, (100 * c * s ** 3) / n ** 3]; },
    (q) => { const [a] = grab(q.claim, /and (\d+) additions/); return judgeFlaw(q, [[/\+ (\d+)\(n\/2\)\^2\$, since/, (m) => +m[1] === a], [/takes n\/2 steps/, false, /entries, and all of them/], [/7\^d\$ products/, true], [/7d\$ products/, false, /multiplied by 7 on every level/], [/^This grows/, true], [/^This shrinks/, false, /cost of a level grows/], [/^With \$\\lg n\$ levels/, true]]); },
    // Work of a scheme on an enormous matrix, in logarithms.
    (q) => { const w = rows(q).map(([, k, p]) => (1e6 / Math.log(k)) * Math.log(p)); return w.indexOf(Math.min(...w)); },
  ],
  'factor-once': [
    (q) => { const [L, U, b] = mats(q.ask); return solve(mul(L, U), b.map((x) => x[0])).map((x) => Math.round(x * 1e6) / 1e6); },
    (q) => { const [k, n] = grab(big(q.ask), /^(\d+) systems .* same (\d+) ×/); return (k * (n ** 3 / 3)) / (n ** 3 / 3 + k * n ** 2); },
    // Build A back from its rows and take the determinant.
    (q) => { const p = ints(grab(q.ask, /in the order ([\d, ]+)\. L/)[0]), d = ints(q.ask.match(/of U is ([^.]*)\./)[1]), U = d.map((x, i) => d.map((_, j) => (i === j ? x : j > i ? i + 2 * j : 0))), A = []; p.forEach((row, i) => { A[row - 1] = U[i]; }); return det(A); },
  ],
  'tiny-pivots': (q) => { const c = (x) => (x === '' ? 1 : x === '-' ? -1 : Number(x)), m = plain(q.ask).match(/10\^\{-(\d+)\} x \+ (-?\d*)y = (-?\d+)\$ and \$(-?\d*)x ([+-]) (\d*)y = (-?\d+)\$/); assert.ok(m, q.ask); const eps = 10 ** -m[1], one = [eps, c(m[2]), +m[3]], two = [c(m[4]), (m[5] === '-' ? -1 : 1) * c(m[6]), +m[7]]; const go = ([p, a, b], [p2, a2, b2]) => { const f = four(p2 / p), A = four(a2 - four(f * a)), B = four(b2 - four(f * b)), y = four(B / A); return Math.round(four(four(b - four(a * y)) / p)) + 0; }; const [x] = solve([[one[0], one[1]], [two[0], two[1]]], [one[2], two[2]]), res = [go(one, two), go(two, one)]; assert.ok(Math.abs(res[1] - x) < 0.01); return res; },
  'inverse-and-product': [
    (q) => { const M = q.show.matrix.map((x) => x.map(Number)); return [solve(M, [0, 0, 1])[0], solve(M, [0, 1, 0])[0] + 0]; },
    (q) => { const [e] = grab(q.ask, /about \$n\^\{([\d.]+)\}/), k = /one matrix/.test(q.ask) ? 1 : grab(q.ask, /building (\d+) matrices/)[0], [s] = grab(q.ask, /size (\d+)n/); return Array.from({ length: k }, () => (s * 1000) ** e / 1000 ** e).reduce((a, b) => a + b, 0); },
    (q) => { const [c] = grab(q.claim, /Theta\(n\^\{([\d.]+)\}/); return judgeFlaw(q, [[/^Given A and B/, true], [/whatever A and B are/, true], [/as long as A and B can/, false, /A and B may be anything/], [/inverse of D is AB/, true], [/A\^\{-1\}B\^\{-1\}/, false, /No inverse of A or B/], [/That is \$3\^\{([\d.]+)\}\$, a constant/, (m) => +m[1] === c], [/That is three times/, false, /not three times the work/], [/^Building D/, true]]); },
    // Both ways to an inverse are tried on small matrices, the first with single numbers as blocks.
    (q) => { once('inverses', () => { const r = dice(27), n = () => Math.floor(r() * 9) - 4, T = (A) => A[0].map((_, j) => A.map((x) => x[j])), inv = (M) => T(M.map((_, k) => solve(M, M.map((__, i) => (i === k ? 1 : 0))))), one = (M) => M.forEach((x, i) => x.forEach((y, j) => assert.ok(Math.abs(y - (i === j ? 1 : 0)) < 1e-6))); for (let t = 0; t < 60; t++) { const A = upto(3).map(() => upto(3).map(n)); if (!det(A)) continue; const G = mul(T(A), A), x = [[1 + t % 3], [n()], [n()]]; assert.ok(mul(mul(T(x), G), x)[0][0] > 0); one(mul(mul(inv(G), T(A)), A)); const [b, c, e] = [G[0][0], G[1][0], G[1][1]], S = e - (c * c) / b, B = 1 / b, s = 1 / S; assert.ok(b > 0 && S > 0); one(mul([[B + B * c * s * c * B, -B * c * s], [-s * c * B, s]], [[b, c], [c, e]])); } });
      const p = { ...q, lines: q.lines.map(plain) }; return /size|multiplied in/.test(q.claim) ? proved(p, [[/each \$2\^\{([\d.]+)\}\$ times as cheap/, (m) => 2 / 2 ** m[1] < 0.5 && q.claim.includes(`n^{${m[1]}}`)]]) : proved(p); },
  ],
  'best-fit': [
    // Search the lines with whole coefficients, then check that small moves only make it worse.
    (q) => { const P = rows(q).map((x) => x.map(Number)), miss = (a, b) => add(P.map(([t, y]) => (y - a - b * t) ** 2)); let best = [0, 0]; for (const a of upto(41, -20)) for (const b of upto(21, -10)) if (miss(a, b) < miss(...best)) best = [a, b]; for (const [i, j] of [[0.01, 0], [-0.01, 0], [0, 0.01], [0, -0.01], [0.02, -0.01], [-0.02, 0.01]]) assert.ok(miss(best[0] + i, best[1] + j) > miss(...best)); return best; },
    (q) => { const P = rows(q), gap = P.filter((x) => x[1] === '?').map((x) => x[0]), known = P.filter((x) => x[1] !== '?'), fit = []; for (const p of upto(41, -20)) for (const s of upto(41, -20)) if (add(known.map((x) => +x[1])) + p + s === 0 && add(known.map((x) => x[0] * x[1])) + p * gap[0] + s * gap[1] === 0) fit.push([p, s]); assert.equal(fit.length, 1); return fit[0]; },
    (q) => { facts(); return proved(q, /projecting/.test(q.claim) ? [[/AᵀA is a (\d+) × (\d+)/, (m) => m[1] === m[2] && +m[1] === grab(q.claim, /and (\d+) independent/)[0]]] : [[/each of the (\d+) columns/, (m) => +m[1] === grab(q.claim, /and (\d+) columns/)[0]]]); },
  ],
};
