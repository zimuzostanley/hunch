// Checks for the second-pass skills of chapter 30, by counting and by trying all numbers.
import assert from 'node:assert/strict';
import { grab, ints, judgeFlaw, once, plain, proved, rows, upto } from './b-kit.js';

const big = (s) => plain(s).replace(/\{,\}/g, ',').replace(/(\d),(?=\d{3}(\D|$))/g, '$1');
const flat = (q) => ({ ...q, claim: big(q.claim), lines: q.lines.map(big) });
const divs = (n) => upto(n + 1).filter((d) => d && n % d === 0), common = (a, b) => divs(a).filter((d) => b % d === 0), top = (a, b) => Math.max(...common(a, b));
const power = (a, e, n) => { let x = 1; for (let i = 0; i < e; i++) x = (x * a) % n; return x; };
const prime = (n) => n > 1 && divs(n).length === 2;
const rounds = (a, b) => { let k = 0; while (b) { [a, b] = [b, a - b * Math.floor(a / b)]; k++; } return k; };
const facts = () => once('numbers', () => {
  for (let a = 1; a < 40; a++) for (let b = 1; b < 40; b++) { assert.deepEqual(common(a, b), common(b, a % b || b)); let least = Infinity; for (let x = -40; x <= 40; x++) for (let y = -40; y <= 40; y++) { const s = a * x + b * y; if (s > 0 && s < least) least = s; } assert.equal(least, top(a, b)); }
  for (const p of upto(60).filter(prime)) { for (let a = 1; a < p; a++) assert.equal(power(a, p - 1, p), 1); if (p > 2) assert.deepEqual(upto(p).filter((x) => (x * x) % p === 1), [1, p - 1]); }
  for (let m = 2; m < 14; m++) for (let n = 2; n < 14; n++) if (top(m, n) === 1) assert.equal(new Set(upto(m * n).map((x) => `${x % m},${x % n}`)).size, m * n);
});

export default {
  'common-divisors': [
    (q) => { const [a, n] = grab(big(q.ask), /-(\d+) as \$q \\?(?:cdot|\*)? ?(\d+)/); let x = -a, k = 0; while (x < 0) { x += n; k--; } return [k, x]; },
    (q) => { facts(); const Q = flat(q); return /^Of all/.test(q.claim) ? proved(Q, [[/gcd\((\d+), (\d+)\) = (\d+)/, (m) => top(+m[1], +m[2]) === +m[3]]]) : proved(Q, [[/^(\d+) = (\d+) \* (\d+) \+ (\d+)\./, (m) => +m[1] === m[2] * m[3] + +m[4]]]); },
    // The least pair for every number of rounds, by search.
    (q) => { const [k, g] = grab(q.ask, /needs (\d+) div.* result is (\d+)/), best = once.least ??= (() => { const L = {}; for (let a = 2; a < 1000; a++) for (let b = 1; b < a; b++) { const r = rounds(a, b); L[r] ??= [a, b]; } return L; })(); return best[k].map((x) => x * g); },
  ],
  combinations: [
    (q) => { const [a, b] = grab(q.ask, /a = (\d+) and b = (\d+)/), T = rows(q).map((l) => l.map((x) => Number(plain(String(x))))), [p, s] = T.slice(-2), k = Math.floor(p[0] / s[0]), out = p.map((x, i) => x - k * s[i] + 0); for (const t of [...T, out]) assert.equal(t[1] * a + t[2] * b, t[0]); return out; },
    (q) => { const [a, b, N] = grab(q.ask, /notes of (\d+) and of (\d+).* to (\d+) can/), hit = new Set(); for (let x = -b; x <= b; x++) for (let s = 1; s <= N; s++) if ((s - a * x) % b === 0) hit.add(s); return [Math.min(...hit), hit.size]; },
    (q) => { const [a, b, g] = grab(q.ask, /(\d+)x \+ (\d+)y = (\d+)/); for (let x = 1; ; x++) if ((g - a * x) % b === 0) return [x, (g - a * x) / b]; },
  ],
  'clock-division': [
    (q) => { const [n] = grab(big(q.ask), /from 1 to (\d+)/), bad = new Set(); for (const p of divs(n).filter(prime)) for (let x = p; x <= n; x += p) bad.add(x); return n - bad.size; },
    (q) => { const [k, , n] = grab(q.ask, /(\d+)x \\equiv (\d+)y \\pmod\{(\d+)\}/), Y = upto(n).filter((y) => (k * y) % n === 0); return [Y.length > 1 ? Y[1] : n, Y.length]; },
    (q) => { const hit = q.options.map((o) => { const n = +o; return upto(n).slice(1).every((a) => power(a, n - 2, n) * a % n === 1); }); const want = !/go wrong|exception|makes it fail/.test(q.ask); assert.equal(hit.filter((x) => x === want).length, 1); return hit.indexOf(want); },
    (q) => { const [a, n] = grab(q.claim, /gcd\((\d+), (\d+)\) = 1/); assert.equal(new Set(upto(n).map((i) => (i * a) % n)).size, n); return judgeFlaw(q, [[/divides \(j - i\) \* \d+\.$|^Take 0/, true], [/has no factor in common/, true], [/is larger than/, false, /Not dividing/], [/^But j - i lies/, true], [/each occurs exactly once/, true], [/some occur/, false, /as many remainders as places/], [/^So 1 occurs, for some/, true], [/^So 1 occurs, and it comes at i = 1/, false, /leaves (\d+), not 1/]]); },
  ],
  'two-remainders': [
    (q) => { const s = big(q.ask), [N, m, n] = grab(s, /from 0 to (\d+) that leaves 1 when divided by (\d+) and 0 when divided by (\d+)/), [a, b] = grab(s, /leaves (\d+) for \d+ and (\d+) for \d+\?/), f = (i, j) => upto(N + 1).find((x) => x % m === i && x % n === j); return [f(1, 0), f(0, 1), f(a, b)]; },
    (q) => { facts(); const Q = flat(q); return /^If D/.test(q.claim) ? proved(Q, [[/(\d+) \* (\d+) - (\d+) \* (\d+) = 1/, (m) => m[1] * m[2] - m[3] * m[4] === 1], [/of (\d+) \* (\d+) = (\d+)/, (m) => m[1] * m[2] === +m[3]]]) : proved(Q, [[/are (\d+) \* (\d+) = (\d+) pairs/, (m) => m[1] * m[2] === +m[3]]]); },
    (q) => { const [n, k] = [grab(big(q.ask), /from 0 to (\d+)/)[0] + 1, grab(q.ask, /equiv (\d+) \\pmod/)[0]]; let c = 0; for (let x = 0; x < n; x++) if ((x * x) % n === k) c++; return c; },
  ],
  'squaring-up': [
    // Run it, counting.
    (q) => { const [b, , k] = [...grab(q.ask, /a\^\{(\d+)\}/), 0, ...grab(q.ask, /After (\d+) bits/)]; let w = 1; while (w * 2 <= b) w *= 2; let e = 0, seen, n = 0, rest = b; for (let i = 0; w >= 1; i++, w /= 2) { if (i === k) seen = e; e *= 2; if (i >= k) n++; if (rest >= w) { rest -= w; e++; if (i >= k) n++; } } assert.equal(e, b); return [seen, n]; },
    (q) => { const [t, k, p] = grab(big(q.ask), /it is (\d+) ms.* numbers (\d+) times.* product of (\d+)/); return [t * k * k * k, (p * t) / (p * p * p)]; },
  ],
  'round-the-clock': (q) => { facts(); const Q = flat(q); if (/is prime/.test(q.claim)) { const [p, a, e] = grab(Q.claim, /^(\d+) is prime and doesn’t divide (\d+)\. Then \d+ to the power (\d+)/); assert.ok(prime(p) && a % p && e === p - 1 && power(a, e, p) === 1); return proved(Q); } const [p, a, k] = grab(Q.claim, /Modulo (\d+), the powers of (\d+) .* exponent (\d+)/); assert.equal(upto(p).find((e) => e && power(a, e, p) === 1), k); assert.equal((p - 1) % k, 0); return proved(Q); },
  'rsa-reasoning': [
    (q) => { const [n, f] = grab(big(q.ask), /n = (\d+)\$.*\) = (\d+)\$/), [, p, r, end] = divs(n); assert.equal(end, n); assert.equal((p - 1) * (r - 1), f); return [p, r]; },
    (q) => { const [e, n] = grab(q.ask, /m\^\{(\d+)\} \\bmod (\d+)/), [s] = grab(q.ask, /\$(\d+)\^\{\d+\} \\cdot c/), [x] = grab(q.ask, /number (\d+)/), hit = upto(n).filter((m) => (power(m, e, n) * power(s, e, n)) % n === power(x, e, n)); assert.equal(hit.length, 1); return hit[0]; },
    (q) => { facts(); const Q = flat(q); if (/Whoever learns/.test(q.claim)) { const [n, f] = grab(Q.claim, /^n = (\d+) .*\) = (\d+) can/), D = divs(n); assert.equal((D[1] - 1) * (D[2] - 1), f); return proved(Q, [[/ = (\d+) is known/, (m) => +m[1] === D[1] + D[2]]]); } const [p, r, , e, d] = grab(Q.claim, /n = (\d+) \* (\d+) = (\d+), e = (\d+) and d = (\d+)/); assert.equal((e * d) % ((p - 1) * (r - 1)), 1); return proved(Q); },
    // The whole power at once, then its remainders.
    (q) => { const [p, r, n, d, c] = grab(q.ask, /n = (\d+) \* (\d+) = (\d+) and the secret exponent d = (\d+)\. The message c = (\d+)/), m = power(c, d, n); assert.equal(p * r, n); assert.ok(prime(p) && prime(r)); return [m % p, m % r, m]; },
  ],
  'prime-tests': [
    (q) => { const [n] = grab(q.ask, /n = (\d+) prime/), [two, u] = grab(q.ask, /= (\d+) \\cdot (\d+)\$/), [a] = grab(q.ask, /With a = (\d+)/), L = ints(q.ask.match(/times: ([\d, ]+)/)[1]); assert.equal(two * u, n - 1); L.forEach((x, i) => assert.equal(x, power(a, u * 2 ** i, n))); const want = L.at(-1) !== 1 ? /last number isn’t 1/ : L.some((x, i) => i && x === 1 && L[i - 1] !== 1 && L[i - 1] !== n - 1) ? /strange/ : /below 2,047/.test(q.ask) && a === 2 ? /now certain/ : /passes this round/; if (/composite|strange|isn’t/.test(want.source)) assert.ok(!prime(n)); if (/certain/.test(want.source)) assert.ok(prime(n) && n < 2047); assert.ok(a !== 2 || /below 2,047/.test(q.ask));
      // No composite number below 2,047 passes with a = 2, and 2,047 does.
      once('two', () => { const passes = (m) => { let u = m - 1, k = 0; while (u % 2 === 0) { u /= 2; k++; } const M = upto(k + 1).map((i) => power(2, u * 2 ** i, m)); return M[0] === 1 || M.slice(0, -1).includes(m - 1); }; for (let m = 9; m < 2047; m += 2) assert.ok(prime(m) || !passes(m)); assert.ok(passes(2047) && !prime(2047)); }); return q.options.findIndex((o) => want.test(o)); },
    (q) => { const [k, d] = grab(q.ask, /10\^\{-(\d+)\}.*near \$10\^\{(\d+)\}/); let c = 1n, m = 0; while (c <= 10n ** BigInt(k)) { c *= 4n; m++; } return [m, (d * Math.LN10) / 2]; },
    (q) => { const Q = flat(q), [n, a] = grab(Q.claim, /^n = (\d+) .* a = (\d+)/); assert.ok(!prime(n)); assert.equal(power(a, n - 1, n), 1); const P = ints(Q.claim.match(/= ([\d* ]+) is not/)[1].replace(/\*/g, ',')); return judgeFlaw(Q, [[/^Fermat’s theorem/, true], [/multiple of each of ([\d, and]+)\./, (m) => ints(m[1].replace(' and ', ', ')).every((x) => (n - 1) % x === 0), /exponent p - 1/], [/^So for each/, true], [/their product n does/, true], [/their sum/, false, /multiplied together/], [/doesn’t notice/, true], [/proves that n is prime/, false, /no proof/]].map((x) => x), P); },
    (q) => { facts(); const Q = flat(q); if (/^Modulo/.test(q.claim)) { const [p, r] = grab(Q.claim, /prime (\d+) only 1 and (\d+)/); assert.ok(prime(p) && r === p - 1); return proved(Q); } const [x, n] = grab(Q.claim, /square of (\d+) .* n = (\d+),/); assert.equal((x * x) % n, 1); return proved(Q, [[/factor of n: it is (\d+)/, (m) => +m[1] > 1 && +m[1] < n && n % m[1] === 0 && (x - 1) % m[1] === 0]]); },
  ],
};
