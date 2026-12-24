// Checks for chapter 3, the deeper pass.
import { all, assert, check, eq, find, gcd, md, mul, only, range, ticks } from './kit.js';

const sols = (a, b, n) => all(n, (x) => md(a * x - b, n) === 0);
check('units-zero-divisors:1150', (v) => { const [n] = v.g(/table of \$\\mathbb\{Z\}_\{(\d+)\}\$/); ticks(v, (k, x) => { const a = Number(x.s); return new Set(range(n).map((i) => (a * i) % n)).size === n; }); });
check('units-zero-divisors:1450', ({ a, g }) => { const [n, x] = g(/\\mathbb\{Z\}_\{(\d+)\}\$, the residue (\d+) is/); eq(a, find(n + 1, (y) => (x * y) % n === 0, 1)); assert.ok(a < n); });
check('units-zero-divisors:1650', ({ a, g }) => { const [c, n] = g(/\$(\d+)\\,a \\equiv \d+\\,b \\pmod\{(\d+)\}/); // the differences a - b that satisfy the hypothesis are exactly the multiples of m
  const ok = all(n, (t) => (c * t) % n === 0); assert.ok(ok.every((t) => t % a === 0)); eq(ok.length, n / a); });
check('linear-congruences:1300', ({ a, g }) => { const [x, b, n] = g(/\$(\d+)x \\equiv (\d+) \\pmod\{(\d+)\}/); eq(a, sols(x, b, n).length); });
check('linear-congruences:1500', ({ a, g }) => { const [x, b, n] = g(/\$(\d+)x \\equiv (\d+) \\pmod\{(\d+)\}/), s = sols(x, b, n); eq(a[0], s.length); eq(a[1], s[0]); });
check('linear-congruences:1700', ({ p }) => { const L = p.lines, [, a, b, n] = /\$(\d+)x \\equiv (\d+) \\pmod\{(\d+)\}/.exec(p.claim).map(Number), s = sols(a, b, n), d = gcd(a, n), m = n / d;
  const [, a1, b1, m1] = /\$(\d+)x \\equiv (\d+) \\pmod\{(\d+)\}/.exec(L[1]).map(Number), [, , iw] = /\$(\d+)\^\{-1\} \\equiv (\d+)/.exec(L[2]).map(Number), [, x] = /\\equiv (\d+) \\pmod\{\d+\}\$\.$/.exec(L[3]).map(Number);
  const ok = [b % d === 0, a1 === a / d && b1 * d === b && m1 === m, (a1 * iw) % m === 1, s.includes(x) || b % d !== 0 || (a1 * iw) % m !== 1, /only solution/.test(L[4]) ? s.length === 1 : s.length === d];
  const first = ok.indexOf(false); eq(p.bad, first); eq(p.right >= 0, first >= 0); if (first >= 0) assert.match(p.because[p.right], [/does not divide/, /divide the modulus too/, /is not 1 modulo/, /x/, /gives \d+ solutions/][first]); });
check('square-and-multiply:1250', ({ a, g }) => { const [k] = g(/computes \$a\^\{(\d+)\}/); // run the algorithm and count
  let sq = 0, mu = 0, e = 0; for (const bit of k.toString(2)) { if (e === 0) { e = 1; continue; } e *= 2; sq++; if (bit === '1') { e += 1; mu++; } } eq(e, k); eq(a[0], sq); eq(a[1], mu); });
check('square-and-multiply:1500', ({ a, g }) => { const [k, j] = g(/The exponent is (\d+)\. After (\d+) bits/); let e = 0, done = 0; for (const bit of k.toString(2)) { if (done === j) break; e = 2 * e + Number(bit); done++; } eq(a, e); });
check('square-and-multiply:1700', ({ a, g }) => { const [s, m, b, T] = g(/squaring \((\d+) µs\).*multiplication too \((\d+) µs\)\. .*exactly (\d+) bits.*takes (\d+) µs/); const fit = all(2 ** b, (k) => { const w = k.toString(2).split('1').length - 1; return b * s + w * m === T; }, 2 ** (b - 1)); eq(a[1], fit.length); eq(a[0], fit[0].toString(2).split('1').length - 1); });
check('balanced-residues:1200', ({ a, g }) => { const [x, k, n] = g(/\$(\d+)\^\{(\d+)\} \\bmod (\d+)\$/); let v = 1n; for (let i = 0; i < k; i++) v = v * BigInt(x) % BigInt(n); eq(a, Number(v)); });
check('balanced-residues:1450', ({ a, g }) => { const [N] = g(/\$(\d+) \\bmod 11\$/); eq(a, N % 11); });
check('affine:1750', ({ a, g }) => { const [x1, y1, x2, y2] = g(/\((\d+)\) encrypts to [A-Z] \((\d+)\) and [A-Z] \((\d+)\) to [A-Z] \((\d+)\)/); const ks = []; for (let k = 0; k < 26; k++) for (let b = 0; b < 26; b++) if (gcd(k, 26) === 1 && (k * x1 + b) % 26 === y1 && (k * x2 + b) % 26 === y2) ks.push(k); eq(a[0], ks.length); eq(a[1], ks.length ? Math.min(...ks) : 0); });
check('congruence-proofs:1500', ({ p }) => { const [, a, b, a2, b2, n] = /\$(\d+) \\times (\d+) \\equiv (\d+) \\times (\d+) \\pmod\{(\d+)\}/.exec(p.claim).map(Number); eq(md(a * b - a2 * b2, n), 0); const L = p.lines; assert.match(L[0], /each pair differs/); assert.match(L[1], /^Subtract and add/); assert.match(L[2], /^Factor/); assert.match(L[3], /^Put in/); assert.match(L[4], /^A difference/);
  const [, k, l] = /= (\d+) \\times \d+\$ and \$\d+ - \d+ = (\d+) \\times/.exec(L[0]).map(Number); eq(a - a2, k * n); eq(b - b2, l * n); const [, v] = /= \d+ \\times (\d+)\$\.$/.exec(L[3]).map(Number); eq(n * v, a * b - a2 * b2); });
check('congruence-proofs:1650', ({ p }) => { const [, c, a, , b, n] = /\$(\d+) \\cdot (\d+) \\equiv (\d+) \\cdot (\d+) \\pmod\{(\d+)\}/.exec(p.claim).map(Number); eq(md(c * a - c * b, n), 0); const m = /\$(\d+) \\times (\d+) = (\d+) \\equiv 1/.exec(p.lines[1]);
  const ok1 = m ? mul(n, Number(m[1]), Number(m[2])) === 1 && Number(m[3]) === Number(m[1]) * Number(m[2]) : false; if (!m) assert.ok(gcd(c, n) > 1);
  // line 3 is false when only one side was multiplied (then a and c b disagree); line 4 when its modulus does not divide b - a
  const one = /left side/.test(p.lines[2]); if (one) assert.notEqual(md(a - c * b, n), 0); const M = Number(/\\pmod\{(\d+)\}\$\.$/.exec(p.lines[3])[1]), ok4 = md(a - b, M) === 0;
  eq(p.bad, !ok1 ? 1 : one ? 2 : !ok4 ? 3 : -1); if (p.bad < 0) eq(md(a - b, n), 0); else if (!m) assert.notEqual(md(a - b, n), 0); eq(p.right >= 0, p.bad >= 0); });
