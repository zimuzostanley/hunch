// Checks for the third pass, chapter 4.
import assert from 'node:assert/strict';
import { ordered, only, read } from './a-01.js';
import { co, grab, judgeFlaw, plain } from './kit.js';

const WORD = { two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9 };
const program = (q) => { const [t, small, w] = grab(q.claim, /at most (\d+) items to (\w+ sort).*into (\w+) parts/); void small; return { t, k: WORD[w] }; };
/** Reads "c n^{x} \lg n", "\frac{n}{\lg n}", "\sqrt n" as [power, power of lg]. */
const cost = (s) => { let m; if ((m = s.match(/^\\frac\{(.*)\}\{\\lg n\}$/))) return [cost(m[1])[0], -1]; const log = /\\lg n$/.test(s) ? 1 : 0, p = s.replace(/\\lg n$/, '').replace(/^\d+(?=n)/, ''); return [p === '' || p === '1' ? 0 : p === 'n' ? 1 : p === '\\sqrt n' ? 0.5 : Number(p.match(/n\^\{?([\d.]+)\}?/)[1]), log]; };

export default {
  'recursion-proofs': [
    (q) => { const { t, k } = program(q); assert.ok(t >= k, 'a part could be empty'); for (let n = t + 1; n < t + 40; n++) assert.ok(Math.floor(n / k) >= 1 && Math.ceil(n / k) < n); return ordered(q, [q.needs[5].includes(0), 'needs the base'], [q.needs[2].includes(1), 'n is introduced first']); },
    (q) => { const { t, k } = program(q); assert.ok(t >= k); return judgeFlaw(q, [[/^A list of at most \d+ items goes straight/, true], [/only case that needs checking/, false, /it stops at \d+/], [/for every list shorter than n\.$/, true], [/for every list of at most n items/, false, /assumes what is to be shown/], [/hold n items together/, true], [/\\lfloor n\/(\d) \\rfloor\$ items each/, (m) => { assert.equal(Number(m[1]), k); return Array.from({ length: k }, (_, i) => t + 1 + i).every((n) => k * Math.floor(n / k) === n); }, /leave items out/], [/^By the assumption/, true], [/^Merging the sorted parts/, true], [/one after another/, false, /have to be merged/]]); }],
  'master-limits': [
    (q) => only(q, (_, i) => { const s = q.ask.match(new RegExp(`${q.options[i]}: \\$(.*?)\\$`))[1], odd = /T\(n\/\d+\) \+ T\(\d+n\/\d+\)|n\\,T|T\(n - \d\)/.test(s), m = !odd && s.match(/^T\(n\) = (\d*)T\(n\/(\d+)\) \+ (.*)$/); if (odd) return true; assert.ok(m, s); const E = Math.log(co(m[1])) / Math.log(Number(m[2])), [p, l] = cost(m[3]); return Math.abs(p - E) < 1e-6 && l !== 0; }),
    (q) => { const m = plain(q.ask).match(/T\(n\) = (\d+)T\(n\/(\d+)\) \+ (\d+)(n\S*?)\$.*S\(n\/(\d+)\) \+ \d+(n\S*?)\$/), [a, b, c, b2] = [Number(m[1]), Number(m[2]), cost(m[4])[0], Number(m[5])], E = Math.log(a) / Math.log(b); assert.ok(E > c + 1e-6); assert.equal(m[4], m[6]); let x = 1; while (Math.log(x + 1) / Math.log(b2) < E - 1e-9) x++; return x; },
    (q) => { const m = plain(q.ask).match(/T\(1\) = (\d+)\$ and \$T\(n\) = (\d)T\(n\/(\d)\) \+ (\d*)n.*What is \$T\((\d+)\)\$/), [t, a, b, c, n] = [Number(m[1]), Number(m[2]), Number(m[3]), co(m[4]), Number(m[5])], go = (x) => (x === 1 ? t : a * go(x / b) + c * x * Math.round(Math.log(x) / Math.log(b))); return go(n); }],
  'fewer-products': [
    (q) => { const [X, Y, h] = grab(q.ask, /multiplies (\d+) by (\d+) with three products\. Write \d+ = (\d+)a/), A = Math.floor(X / h), B = X % h, C = Math.floor(Y / h), D = Y % h, mid = q.fields[1].answer; assert.equal(h * h * A * C + h * mid + B * D, X * Y); return [(A + B) * (C + D), (X * Y - h * h * A * C - B * D) / h]; },
    (q) => { if (/matrices/.test(q.ask)) { const [p, A] = grab(q.ask, /costs \$(\d*)m\^3\$.* does (\d+) additions/), P = co(p), school = (m) => P * m ** 3, level = (m) => 7 * school(m / 2) + A * (m / 2) ** 2; let m = 2; while (level(m) >= school(m)) m += 2; return m; } const [p, c] = grab(q.ask, /costs \$(\d*)d\^2\$.* spends (\d+)d steps/), P = co(p), school = (d) => P * d * d, level = (d) => 3 * school(d / 2) + c * d; let d = 2; while (level(d) >= school(d)) d += 2; return d; }],
};
void read;
