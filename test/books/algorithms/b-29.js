// Checks for the second-pass skills of chapter 29, with sums of cosines and sines, and by counting pairs.
import assert from 'node:assert/strict';
import { add, dice, grab, ints, judgeFlaw, once, only, plain, proved, upto } from './b-kit.js';

const big = (s) => plain(s).replace(/\{,\}/g, ',').replace(/(\d),(?=\d{3}(\D|$))/g, '$1');
const turn = (k, n) => [Math.cos((2 * Math.PI * k) / n), Math.sin((2 * Math.PI * k) / n)], times = ([a, b], [c, d]) => [a * c - b * d, a * d + b * c], plus = (L) => [add(L.map((z) => z[0])), add(L.map((z) => z[1]))], near = (z, w, t = 1e-6) => Math.hypot(z[0] - w[0], z[1] - w[1]) < t;
const place = (z, n) => { const hit = upto(n).filter((k) => near(z, turn(k, n))); assert.equal(hit.length, 1); return hit[0]; };
const dft = (a, dir = 1) => upto(a.length).map((k) => plus(a.map((x, j) => times(Array.isArray(x) ? x : [x, 0], turn(dir * k * j, a.length)))));
const complex = (s) => { const t = plain(s).replace(/ /g, ''), im = t.match(/([+-]?\d*)i$/); return [Number(t.replace(/([+-]?\d*)i$/, '') || 0), im ? Number(/\d/.test(im[1]) ? im[1] : `${im[1]}1`) : 0]; };
const facts = () => once('fft', () => { const r = dice(6); for (const n of [2, 4, 8, 16]) { const a = upto(n).map(() => Math.floor(r() * 9)); dft(dft(a), -1).forEach((z, i) => assert.ok(near([z[0] / n, z[1] / n], [a[i], 0]))); } for (let n = 2; n < 40; n++) for (let k = 0; k < 2 * n; k++) assert.ok(near(plus(upto(n).map((j) => turn(k * j, n))), [k % n ? 0 : n, 0])); });

export default {
  'two-forms': [
    (q) => { const [p, d] = grab(q.ask, /degree (\d+) and B has degree (\d+)/), C = new Array(p + 1).fill(1).flatMap((_, i) => (i === p ? [i + d] : [i])), k = Math.max(...C) + 1; let m = 1; while (m < k) m += m; return [k, m]; },
    // Lagrange's formula.
    (q) => { const P = [...plain(q.ask).matchAll(/A\((\d+)\) = (-?\d+)\$/g)].map((m) => [+m[1], +m[2]]), [t] = grab(q.ask, /What is \$A\((\d+)\)/); assert.equal(P.length, grab(q.ask, /at most (\d+)/)[0] + 1); return Math.round(add(P.map(([x, y]) => y * P.filter((p) => p[0] !== x).reduce((s, [z]) => (s * (t - z)) / (x - z), 1)))); },
    (q) => (/^P and Q/.test(q.claim) ? proved(q, [[/each of the (\d+) points/, (m) => +m[1] === grab(q.claim, /degree below (\d+)/)[0]], [/its (\d+) zeros/, (m) => +m[1] === grab(q.claim, /at (\d+) different/)[0]]]) : proved(q, [[/^AB has degree (\d+), which is below (\d+)/, (m) => { const [a, b, k] = grab(q.claim, /degree (\d+), B has degree (\d+), .* same (\d+) points/); return +m[1] === a + b && +m[2] === k && a + b < k; }]])),
  ],
  'turning-points': (q) => { const [n, a, , b] = grab(q.ask, /product \$\\omega_\{(\d+)\}\^\{(\d+)\} \\cdot \\omega_\{(\d+)\}\^\{(\d+)\}/); let p = [1, 0]; for (let i = 0; i < b; i++) p = times(p, turn(a, n)); const z = turn(a, n); return [place(times(z, turn(b, n)), n), place(p, n), place([-z[0], -z[1]], n)]; },
  'arrows-cancel': [
    (q) => { const [n, k] = grab(q.ask, /omega_\{(\d+)\}\^\{(\d+) j\}/), L = upto(n).map((j) => turn(k * j, n)), seen = []; L.forEach((z) => { if (!seen.some((w) => near(z, w))) seen.push(z); }); const s = plus(L); assert.ok(Math.abs(s[1]) < 1e-6); return [seen.length, Math.round(s[0]) + 0]; },
    (q) => { facts(); return /Their squares/.test(q.claim) ? proved(q, [[/\$(\d+)\$? ?\/ 2 = (\d+)|(\d+) \/ 2 = (\d+)/, (m) => +(m[3] ?? m[1]) === 2 * +(m[4] ?? m[2])]]) : proved(q, [[/^(\d+) is not a multiple of (\d+)/, (m) => +m[1] % +m[2] !== 0]]); },
  ],
  butterflies: [
    (q) => { const m = big(q.ask).match(/length (\d+) two .*?y_\{(\d+)\} = ([^$]*)\$ and \$y_\{(\d+)\} = ([^$]*)\$/); assert.equal(+m[4] - m[2], m[1] / 2); const [y, z] = [complex(m[3]), complex(m[5])]; return [(y[0] + z[0]) / 2, (y[1] + z[1]) / 2, (y[0] - z[0]) / 2, (y[1] - z[1]) / 2].map((x) => x + 0); },
    (q) => { facts(); const [n] = grab(big(q.claim), /has \$(\d+)\$ coef/); return judgeFlaw({ ...q, lines: q.lines.map(big) }, [[/A\(x\) = \w\(x\^2\)/, true], [/A\(x\) = \w\(x\) \+/, false, /given x²/], [/only \$(\d+)\$ different/, (m) => +m[1] * 2 === n], [/are \$\d+\$ different/, false, /have the same square/], [/^So two calls/, true], [/y_\{(\d+)\} = (\w) \+ \\omega\^\{(\d+)\} \w\$ and \$y_\{(\d+)\} = \w - /, (m) => +m[4] - +m[1] === n / 2 && m[1] === m[3]], [/and \$y_\{\d+\} = \w \+/, false, /changes its sign/], [/2\\,T\(n\/2\)/, true], [/T\(n\) = T\(n\/2\)/, false, /two smaller calls/]]); },
  ],
  'fft-passes': [
    // Glue blocks together until one is left.
    (q) => { const s = big(q.ask), [n] = grab(s, /length (\d+) works/), [p, k] = grab(s, /is place (\d+) combined in pass (\d+)/); let size = 1, all = 0; for (let j = 1; size < n; j++, size *= 2) { all += (n / (2 * size)) * size; if (j === k) { const start = Math.floor(p / (2 * size)) * 2 * size; assert.ok(p < n); var mate = p - start < size ? p + size : p - size; } } return [all, mate]; },
    (q) => { const [i, j] = grab(big(q.ask), /both \$a_\{(\d+)\}\$ and \$a_\{(\d+)\}/), [top] = grab(big(q.ask), /dots, a_\{(\d+)\}/); let L = upto(top + 1), d = 0; for (;;) { const E = L.filter((_, k) => k % 2 === 0), O = L.filter((_, k) => k % 2), N = [E, O].find((x) => x.includes(i) && x.includes(j)); if (!N) return [L.length, d]; L = N; d++; } },
  ],
  'there-and-back': [
    (q) => { const a = ints(q.ask.match(/a = \(([^)]*)\)/)[1]), [i, j] = grab(q.ask, /places (\d+) and (\d+)/), z = dft(dft(a)); z.forEach((x) => assert.ok(Math.abs(x[1]) < 1e-6)); return [i, j].map((k) => Math.round(z[k][0] / 8) + 0); },
    (q) => { facts(); if (/evenly spread points/.test(q.claim)) return proved({ ...q, lines: q.lines.map(big) }, [[/^(\d+) - (\d+) is not a multiple of (\d+)/, (m) => (+m[1] - +m[2]) % +m[3] !== 0]]); return proved({ ...q, claim: big(q.claim), lines: q.lines.map(big) }, [[/inner sum is 1, so it is (\d+)/, (m) => +m[1] === grab(big(q.claim), /pi i \/ (\d+)/)[0]]]); },
  ],
  'convolution-models': [
    (q) => ints(q.ask.match(/comes out as \(([^)]*)\)/)[1]).reduceRight((s, c) => s * 10 + c, 0),
    // Put the exponents into their places one at a time.
    (q) => { const [d, m, i] = grab(big(q.ask), /degree (\d+)\. .* only (\d+)\. .* number (\d+)\?/), at = upto(m).map(() => []); upto(d + 1).forEach((e) => at[e % m].push(e)); assert.equal(at[i].length, 2); return [at.filter((x) => x.length === 1).length, at[i][1]]; },
    (q) => { const [N] = grab(q.ask, /from 0 to (\d+)/), eq = plain(q.ask).match(/with \$([^$]*)\$/)[1], f = (s, v) => new Function('v', `with (v) { return ${s.replace(/(\d)([a-z])/g, '$1*$2')}; }`)(v), r = dice(7), M = 30, small = (s) => s.replace(new RegExp(`\\b${N}\\b`, 'g'), String(M)), pickS = () => upto(M + 1).filter(() => r() < 0.3), S = pickS(), T = pickS(), [L, R] = eq.split(' = ').map(small);
      return only(q, (o) => { const [a, b, c] = [...o.matchAll(/x\^(?:\{([^}]*)\}|(\w))/g)].map((m) => small(m[1] ?? m[2])); const C = {}; for (const s of S) for (const t of T) { const e = f(a, { s, t }) + f(b, { s, t }); C[e] = (C[e] ?? 0) + 1; } return upto(3 * M, -2 * M).every((k) => { const want = add(S.map((s) => T.filter((t) => f(L, { s, t, k }) === f(R, { s, t, k })).length)); return !want || (C[f(c, { k })] ?? 0) === want; }) && upto(3 * M).some((k) => C[f(c, { k })]); }); },
    // Add up the rounds: the total stays near n lg² n / 2, far from n lg n, and one after the other takes n²/2.
    (q) => { const [k, n] = grab(big(q.claim), /2\^\{(\d+)\} = (\d+)\$/); assert.equal(2 ** k, n); let all = 0, line = 0; for (let m = 1; m < n; m *= 2) all += (n / (2 * m)) * m * Math.max(1, Math.log2(m)); assert.ok(all / (n * k * k) > 0.2 && all / (n * k * k) < 0.35); if (n < 5000) { for (let d = 1; d < n; d++) line += d; assert.ok(line > n * n / 2.2); }
      return judgeFlaw({ ...q, lines: q.lines.map(big) }, [[/After (\d+) rounds/, (m) => +m[1] === k], [/takes \$\\Theta\(m \\lg m\)\$/, true], [/takes \$\\Theta\(m\)\$/, false, /takes m lg m/], [/^So this round takes/, true], [/runs through 0, 1, …, (\d+)\. .* half of (\d+)²/, (m) => +m[1] === k - 1 && +m[2] === k], [/costs half as much/, false, /more than twice as expensive/], [/would need \$\\Theta\(n\^2\)/, true], [/would be just as good/, false, /product so far is long/]]); },
  ],
};
