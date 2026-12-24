// Checks for the second-pass skills of chapter 32, with angles, slopes and crossing points worked out.
import assert from 'node:assert/strict';
import { dice, grab, judgeFlaw, once, plain, proved, rows, upto } from './b-kit.js';

const big = (s) => plain(s).replace(/(\d),(?=\d{3}(\D|$))/g, '$1');
const flat = (q) => ({ ...q, claim: big(q.claim), lines: q.lines.map(big) });
const spots = (s) => [...plain(s).matchAll(/\((-?\d+), (-?\d+)\)/g)].map((m) => [+m[1], +m[2]]);
/** Twice the signed area by the shoelace rule. */
const shoe = (...p) => p.reduce((s, [x, y], i) => { const [u, v] = p[(i + 1) % p.length]; return s + x * v - u * y; }, 0);
/** Where segments meet, by solving for the parameters; null if they don't. */
function meet([a, b], [c, d]) { const M = (b[0] - a[0]) * (d[1] - c[1]) - (b[1] - a[1]) * (d[0] - c[0]); if (!M) return null; const s = ((c[0] - a[0]) * (d[1] - c[1]) - (c[1] - a[1]) * (d[0] - c[0])) / M, t = ((c[0] - a[0]) * (b[1] - a[1]) - (c[1] - a[1]) * (b[0] - a[0])) / M, e = 1e-9; return s > -e && s < 1 + e && t > -e && t < 1 + e ? [a[0] + s * (b[0] - a[0]), a[1] + s * (b[1] - a[1])] : null; }
const height = ([a, b], x) => ((b[0] - x) * a[1] + (x - a[0]) * b[1]) / (b[0] - a[0]);
const segments = (q) => q.show.table.rows.map((r) => [spots(r[1])[0], spots(r[2])[0]]);
const facts = () => once('geometry', () => { const r = dice(9), p = () => [Math.floor(r() * 20), Math.floor(r() * 20)]; for (let i = 0; i < 4000; i++) { const [a, b, c, d] = [p(), p(), p(), p()], S = [shoe(a, b, c), shoe(a, b, d), shoe(c, d, a), shoe(c, d, b)]; if (S.includes(0)) continue; assert.equal(Boolean(meet([a, b], [c, d])), S[0] * S[1] < 0 && S[2] * S[3] < 0); } });

export default {
  'which-side': [
    (q) => { const [a, b, c, moved] = spots(q.ask); assert.equal(shoe(a, b, c), grab(plain(q.ask), /\(C - A\) is (-?\d+)/)[0]); return [shoe(a, c, b), shoe(b, c, a), shoe(a, b, moved)]; },
    (q) => { const [a, b] = spots(q.ask), [x] = grab(plain(q.ask), /C = \((-?\d+), y\)/); let y = -400; while (shoe(a, b, [x, y]) <= 0) y++; return y; },
    (q) => judgeFlaw(q, [[/^A = .* is the lowest point\. So each of the (\d+) others/, (m) => Number(m[1]) === grab(q.claim, /lowest of (\d+) points/)[0] - 1], [/^We may take A/, true], [/less than 360/, false, /Nothing lies below/], [/has the larger angle/, true], [/further away/, false, /not about distances/], [/^So the sign of one/, true], [/about n lg n turn/, true], [/about n turn/, false, /n lg n of them/]].map(([a, b, c]) => [a, b, c])),
  ],
  straddling: [
    (q) => { const s = plain(q.ask), D = [grab(s, /C, D, A is (-?\d+)/)[0], grab(s, /C, D, B is (-?\d+)/)[0], grab(s, /A, B, C it is (-?\d+)/)[0], grab(s, /A, B, D it is (-?\d+)/)[0]]; const z = D.includes(0); return z ? (/a point between/.test(s) ? 1 : 2) : Math.sign(D[0]) !== Math.sign(D[1]) && Math.sign(D[2]) !== Math.sign(D[3]) ? 0 : 2; },
    (q) => { facts(); const [a, b, c, d] = spots(q.claim), hit = meet([a, b], [c, d]); if (/can’t meet/.test(q.claim)) { assert.equal(hit, null); const [x, y] = grab(plain(q.claim), /are (-?\d+) and (-?\d+)\./); assert.equal(shoe(a, b, c), x); assert.equal(shoe(a, b, d), y); } else assert.ok(hit); return proved(q); },
  ],
  'sweep-line': [
    (q) => { const [n] = grab(big(q.ask), /^(\d+) segments/); return [n + n, n + n + n]; },
    (q) => { const [x] = grab(q.ask, /x = (\d+)\./), L = segments(q); return upto(L.length).filter((i) => (L[i][0][0] - x) * (L[i][1][0] - x) < 0).sort((i, j) => height(L[j], x) - height(L[i], x)).map((i) => 'ABCDEFG'[i]).join(' '); },
    // At every end point, look which segments are neighbours just after it.
    (q) => { const L = segments(q), xs = L.flat().map((p) => p[0]).sort((a, b) => a - b), seen = new Set(); for (const x of xs) { const y = x + 1e-6, on = upto(L.length).filter((i) => L[i][0][0] < y && y < L[i][1][0]).sort((i, j) => height(L[i], y) - height(L[j], y)); for (let k = 1; k < on.length; k++) { const [i, j] = [on[k - 1], on[k]], key = [i, j].sort().join(); if (seen.has(key)) continue; seen.add(key); const X = meet(L[i], L[j]); if (X) return [x, X[0]]; } } assert.fail('nothing found'); },
    (q) => proved(q),
  ],
  'round-the-band': [
    (q) => { const [n] = grab(big(q.ask), /^(\d+) points/), [h] = grab(q.ask, /and (\d+) of them/); let k = 0; while (k * n < n * Math.log2(n) - 1e-6) k++; return [n * h, k - 1]; },
    (q) => { const [n] = grab(q.ask, /through (\d+) points/), [k] = grab(q.ask, /first (\d+) points/); return [k - 2, n - 3]; },
    (q) => { if (/can also sort/.test(q.claim)) { const x = [...plain(q.claim).matchAll(/-?\d+/g)].map((m) => +m[0]).sort((a, b) => a - b); for (let i = 2; i < x.length; i++) assert.ok(shoe(...x.slice(i - 2, i + 1).map((t) => [t, t * t])) > 0); return proved(q); } if (/Gift wrapping/.test(q.claim)) return proved(q); const [o, a, b, c] = spots(q.claim), sides = [shoe(o, a, b), shoe(a, c, b), shoe(c, o, b)]; assert.ok(sides.every((s) => s > 0)); assert.ok(shoe(a, b, c) < 0); return proved(q); },
    (q) => { const p = flat(q); if (/shortest tree/.test(p.claim)) { const [n] = grab(p.claim, /joins (\d+) points/);
        // On a line the shortest tree, grown edge by edge, joins just the neighbours.
        once('line-tree', () => { const r = dice(32); for (let t = 0; t < 40; t++) { const x = [...new Set(upto(9).map(() => Math.floor(r() * 500)))], S = [...x].sort((a, b) => a - b), inn = [x[0]], E = []; while (inn.length < x.length) { let b = null; for (const a of inn) for (const c of x) if (!inn.includes(c) && (!b || Math.abs(a - c) < Math.abs(b[0] - b[1]))) b = [a, c]; inn.push(b[1]); E.push([...b].sort((u, v) => u - v).join()); } assert.deepEqual(E.sort(), S.slice(1).map((v, i) => `${S[i]},${v}`).sort()); } });
        return proved(p, [[/needs (\d+) edges/, (m) => +m[1] === n - 1]]); }
      const [n, low] = grab(p.claim, /for any (\d+) numbers .* at least (\d+) comparisons/); let bits = 0, f = 1n; for (let i = 2n; i <= BigInt(n); i++) f *= i; bits = (f - 1n).toString(2).length; assert.equal(low, bits); return proved(p, [[/is above (\d+), so some list needs (\d+)\.$/, (m) => +m[1] === low - 1 && +m[2] === low]]); },
  ],
  'closest-strip': [
    (q) => { const [x0, d] = grab(q.ask, /x = (\d+), .* δ = (\d+)/), xs = q.ask.match(/x values ([\d, ]+)\./)[1].split(', ').map(Number), s = xs.filter((x) => x > x0 - d && x < x0 + d).length; let c = 0; for (let i = 0; i < s; i++) for (let j = i + 1; j < s && j <= i + 7; j++) c++; return [s, c]; },
    (q) => { const [n] = grab(big(q.ask), /pair of (\d+) points/), c = Number(q.ask.match(/costs (\d*)m steps/)[1] || 1), a = (m) => (m < 2 ? 0 : c * m + 2 * a(m / 2)), b = (m) => (m < 2 ? 0 : m * Math.log2(m) + 2 * b(m / 2)), fast = (f, own) => { let t = 0; for (let m = 2; m <= n; m *= 2) t = 2 * t + own(m); return t; }; if (n <= 256) { assert.equal(a(n), fast(a, (m) => c * m)); assert.equal(b(n), fast(b, (m) => m * Math.log2(m))); } return [fast(a, (m) => c * m), fast(b, (m) => m * Math.log2(m))]; },
    (q) => judgeFlaw(q, [[/^Take a point p/, true], [/^Cut the box/, true], [/√2 apart/, true], [/at most \d+ apart/, false, /opposite corners/], [/^A square lies wholly/, true], [/^All points of the strip/, false, /across the line/], [/p is one of them/, true], [/besides p/, false, /takes up one/]]),
  ],
  'more-dimensions': [
    (q) => { const [d, t] = grab(q.ask, /d = (\d+), the points become (\d+) times/), [lim] = grab(big(q.ask), /below (\d+) times/), f = (k) => t ** ((k - (k % 2)) / 2); let m = 2; while (f(m + 1) < lim) m++; return [f(d), m]; },
    (q) => { const s = plain(q.ask), [A, B, C] = [...s.matchAll(/\((-?\d+), (-?\d+), (-?\d+)\)/g)].map((m) => m.slice(1).map(Number)), [x, y] = grab(s, /D = \((-?\d+), (-?\d+), z\)/), [k] = grab(s, /z is (\d+) more/), sub = (p) => p.map((v, i) => v - A[i]), det = (z) => { const [a, b, c] = [B, C, [x, y, z]].map(sub); return a[0] * (b[1] * c[2] - b[2] * c[1]) - a[1] * (b[0] * c[2] - b[2] * c[0]) + a[2] * (b[0] * c[1] - b[1] * c[0]); }; let z = -200; while (det(z) !== 0) z++; return [z, det(z + k)]; },
  ],
};
