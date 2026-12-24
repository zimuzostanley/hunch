// Checks for the order and flaw rungs. Every line a proof can show, sound or spoiled, is matched here by its words
// and tested on numbers, so a line called wrong must really fail and a line called right must hold every time.
import { assert, bitsOf, fromBits, modp, ones, plain, pow, signedOf, zip } from './kit.js';
const X = (s) => { const m = s.trim().match(/^([+-]?)2\^\{?(\d+)\}?$/); assert.ok(m, `power "${s}"`); return m[1] === '-' ? -pow(m[2]) : pow(m[2]); };
const some = (seed) => { let s = seed * 7919 + 17; return (w) => { let v = 0n; for (let i = 0; i < 6; i++) { s = (s * 48271) % 2147483647; v = v * 65536n + BigInt(s % 65536); } return modp(v, w); }; };
const and = (a, b, w) => zip(a, b, w, (p, q) => p && q), or = (a, b, w) => zip(a, b, w, (p, q) => p || q), xor = (a, b, w) => zip(a, b, w, (p, q) => p !== q), not = (a, w) => pow(w) - 1n - a;
/** Each entry: [pattern, test]. The test gets the pattern's groups and { n, k, w, rnd } and says whether the line is true. */
const every = (c, f) => { for (let i = 0; i < 12; i++) if (!f(i)) return false; return true; };
const N = [
  [/^Let (\w) be (\w) with every bit turned over\. In every place, exactly one/, (m, { n, rnd }) => every(0, () => { const a = rnd(n); return xor(a, not(a, n), n) === pow(n) - 1n; })],
  [/with only its top bit turned over\. In every place, exactly one/, (m, { n, rnd }) => every(0, () => { const a = rnd(n); return xor(a, xor(a, pow(n - 1), n), n) === pow(n) - 1n; })],
  [/^So (\w) \+ (\w) has a 1 in each of its (\d+) places, and (no|every) column carries/, (m, { n, rnd }) => every(0, () => { const a = rnd(n), b = not(a, n), c = bitsOf(a, n).map((x, i) => x + bitsOf(b, n)[i]); return a + b === pow(n) - 1n && (m[4] === 'no' ? c.every((x) => x < 2) : c.every((x) => x > 1)); })],
  [/^A row of (\d+) ones is worth (\S+)( - 1)?, so \w \+ \w \+ 1 = (2\S+?)( \+ 1)?\.$/, (m, { n }) => { const v = X(m[2]) - (m[3] ? 1n : 0n); return fromBits(Array(n).fill(1)) === v && v + 1n === X(m[4]) + (m[5] ? 1n : 0n); }],
  [/^That is a single 1 in place (\d+), one past the register, so the register holds 0/, (m, { n }) => modp(pow(m[1]), n) === 0n && pow(m[1]) === pow(n)],
  [/^That is a single 1 in place (\d+), the top bit of the register/, (m, { n }) => pow(m[1]) === pow(n)],
  [/^Added to \w, the pattern \w \+ 1 gives 0/, (m, { n, rnd }) => every(0, () => { const a = rnd(n); return modp(a + not(a, n) + 1n, n) === 0n; })],
  [/^Take one of the patterns\. Let \w be its top bit, and \w the value of its other (\d+) bits/, (m, { n }) => Number(m[1]) === n - 1],
  [/^Read as unsigned, the pattern is worth \w × (\S+) \+ \w\.$/, (m, { n, rnd }) => every(0, () => { const a = rnd(n), t = a / pow(n - 1), l = a % pow(n - 1); return t * X(m[1]) + l === a; })],
  [/^Read as signed, it is worth -\w × (\S+) \+ \w\.$/, (m, { n, rnd }) => every(0, () => { const a = rnd(n), t = a / pow(n - 1), l = a % pow(n - 1); return -t * X(m[1]) + l === signedOf(a, n); })],
  [/^Read as signed, it is worth -\(\w × (\S+) \+ \w\)\.$/, (m, { n, rnd }) => every(0, () => { const a = rnd(n), t = a / pow(n - 1), l = a % pow(n - 1); return -(t * X(m[1]) + l) === signedOf(a, n); })],
  [/^The two readings differ by \w × (\S+), which is 0 or (\S+)\.$/, (m, { n, rnd }) => X(m[1]) === X(m[2]) && every(0, () => { const a = rnd(n); return a - signedOf(a, n) === (a / pow(n - 1)) * X(m[1]); })],
  [/^The register drops every multiple of (\S+), so either reading/, (m, { n }) => modp(X(m[1]), n) === 0n],
  [/^In (\d+) bits the value is -\w × (\S+) \+ \w, where/, (m, { n, rnd }) => every(0, () => { const a = rnd(n), t = a / pow(n - 1), l = a % pow(n - 1); return -t * X(m[2]) + l === signedOf(a, n); })],
  [/^Add one place on the left\. It is the new top, so it weighs (\S+), and the old top (?:now|still) weighs (\S+)\.$/, (m, { n }) => X(m[1]) === signedOf(pow(n), n + 1) && X(m[2]) === signedOf(pow(n - 1), n + 1)],
  [/^With \w copied into it, the value is -\w × (\S+) \+ \w × (\S+) \+ \w\.$/, (m, { n, rnd }) => every(0, () => { const a = rnd(n), t = a / pow(n - 1), l = a % pow(n - 1); return -t * X(m[1]) + t * X(m[2]) + l === signedOf(t * pow(n) + a, n + 1); })],
  [/^With 0 written into it, the value is -\w × (\S+) \+ \w × (\S+) \+ \w\.$/, (m, { n, rnd }) => every(0, () => { const a = rnd(n), t = a / pow(n - 1), l = a % pow(n - 1); return -t * X(m[1]) + t * X(m[2]) + l === signedOf(a, n + 1); })],
  [/^As (\S+) \+ (\S+) = (\S+), that is the value we had before/, (m, { n }) => X(m[1]) + X(m[2]) === X(m[3]) && X(m[3]) === -pow(n - 1)],
  [/^The same step works again for each further place, up to (\d+) bits/, (m, { n, rnd }) => every(0, () => { const a = rnd(n), v = signedOf(a, n); return signedOf(modp(v, Number(m[1])), Number(m[1])) === v; })],
  [/^If \w = -\w, then \w \+ \w leaves 0 in the register/, () => true],
  [/^So 2\w is a multiple of (\S+)\.$/, (m, { n }) => X(m[1]) === pow(n)],
  [/^So 2\w is 0\.$/, () => false],
  [/^As \w is below (\S+), 2\w is below (\S+)\. So it is 0(?: or |, )(\S+?)(?: or (\S+?))?\.$/, (m, { n }) => { const all = [0n, 1n, 2n].map((k) => k * pow(n)).filter((v) => v < pow(n + 1)), said = [0n, X(m[3]), ...(m[4] ? [X(m[4])] : [])]; return X(m[1]) === pow(n) && X(m[2]) === pow(n + 1) && all.length === said.length && all.every((v, i) => v === said[i]); }],
  [/^Then \w is 0 or (\S+?)\.$/, (m, { n }) => 2n * X(m[1]) === pow(n)],
  [/^The first is zero\. The second is the top bit alone, the most negative number (\S+?)\.$/, (m, { n }) => signedOf(pow(n - 1), n) === X(m[1])],
  [/^The first is zero\. The second is the top bit alone, the number -1\.$/, (m, { n }) => signedOf(pow(n - 1), n) === -1n],
  [/^As \w is negative and fits, it is at least (\S+)( \+ 1)? and at most -1\.$/, (m, { n }) => X(m[1]) + (m[2] ? 1n : 0n) === signedOf(pow(n - 1), n)],
  [/^As \w fits and is not negative, it is at least 0 and at most (\S+?)( - 1)?\.$/, (m, { n }) => X(m[1]) - (m[2] ? 1n : 0n) === pow(n - 1) - 1n],
  [/^The least that \w \+ \w can be is (\S+) \+ 0 = (\S+?)\.$/, (m, { n }) => X(m[1]) === X(m[2]) && X(m[2]) === -pow(n - 1)],
  [/^The least that \w \+ \w can be is (\S+) - 1\.$/, (m, { n }) => X(m[1]) - 1n === -pow(n - 1)],
  [/^The most it can be is (-?1) \+ (\S+) - 1 = (\S+?)( - 2)?\.$/, (m, { n }) => { const v = X(m[3]) - (m[4] ? 2n : 0n); return BigInt(m[1]) + X(m[2]) - 1n === v && v === -1n + pow(n - 1) - 1n; }],
  [/^Both ends are inside the range of (\d+) bits/, () => true],
];
const low1 = (x) => { let k = 0; while ((x / pow(k)) % 2n === 0n) k++; return k; };
/** x with bits above, a 1 in place k, then zeros. */
const made = (rnd, k) => (rnd(20) * 2n + 1n) * pow(k), W = 100, up = (v, k) => v / pow(k + 1);
const K = [
  [/^\w is some bits \w, then a 1, then (\d+) zeros?\.$/, (m, { k }) => Number(m[1]) === k],
  [/^Subtracting 1 has to borrow past the (\d+) zeros?\. They (turn into ones|stay zeros), and the 1 turns into 0\.$/, (m, { k, rnd }) => every(0, () => { const x = made(rnd, k); return (x - 1n) % pow(k + 1) === (m[2] === 'stay zeros' ? 0n : pow(k) - 1n); })],
  [/^The borrow is paid there, so the bits \w above are the same/, (m, { k, rnd }) => every(0, () => { const x = made(rnd, k); return up(x, k) === up(x - 1n, k); })],
  [/^The borrow goes on upwards, so the bits \w above are turned over/, (m, { k, rnd }) => every(0, () => { const x = made(rnd, k); return up(x, k) === not(up(x - 1n, k), 20); })],
  [/^Above place \d+, the AND is (\w) & \w, which is (\w)\.$/, (m, { rnd }) => every(0, () => { const h = rnd(20); return and(h, h, 20) === (m[2] === '0' ? 0n : h); })],
  [/^In the last (\d+) places, a 1 and \d+ zeros? meet a 0 and \d+ ones?, so every column gives ([01])\.$/, (m, { k, rnd }) => Number(m[1]) === k + 1 && every(0, () => { const x = made(rnd, k); return and(x, x - 1n, W) % pow(k + 1) === (m[2] === '0' ? 0n : pow(k + 1) - 1n); })],
  [/^The result is \w followed by (\d+) zeros: \w without its lowest 1\.$/, (m, { k, rnd }) => every(0, () => { const x = made(rnd, k); return and(x, x - 1n, W) === up(x, k) * pow(m[1]) && and(x, x - 1n, W) === x - pow(k); })],
  [/^Turned over, ~\w is \w turned over, then a 0, then (\d+) (ones?|zeros?)\.$/, (m, { k, rnd }) => Number(m[1]) === k && every(0, () => not(made(rnd, k), W) % pow(k + 1) === (m[2][0] === 'o' ? pow(k) - 1n : 0n))],
  [/^-\w is ~\w ([+-]) 1\. The 1 carries through the \d+ ones? and stops in the 0, leaving \w turned over, a 1, and \d+ zeros?\.$/, (m, { k, rnd }) => every(0, () => { const x = made(rnd, k), neg = modp(-x, W); return modp(not(x, W) + (m[1] === '+' ? 1n : -1n), W) === neg && neg % pow(k + 1) === pow(k) && up(neg, k) === up(not(x, W), k); })],
  [/and on through \w, leaving \w, a 1, and \d+ zeros?\.$/, (m, { k, rnd }) => every(0, () => { const x = made(rnd, k); return up(modp(-x, W), k) === up(x, k); })],
  [/^Above place \d+, \w and -\w are (opposite, so the AND is 0|equal, so the AND is \w)\.$/, (m, { k, rnd }) => every(0, () => { const x = made(rnd, k), a = up(x, k), b = up(modp(-x, W), k); return m[1][0] === 'o' ? xor(a, b, W - k - 1) === pow(W - k - 1) - 1n : a === b; })],
  [/^In place \d+ both have a 1, and below it both have 0\.$/, (m, { k, rnd }) => every(0, () => { const x = made(rnd, k); return x % pow(k + 1) === pow(k) && modp(-x, W) % pow(k + 1) === pow(k); })],
  [/^Only the 1 in place (\d+) is left\.$/, (m, { k, rnd }) => every(0, () => { const x = made(rnd, k); return and(x, modp(-x, W), W) === pow(k); })],
  [/^As \w is not 0, it has a lowest 1\.$/, () => true],
  [/^As \w is not 0, its lowest bit is 1\.$/, () => false],
  [/^\w & \(\w - 1\) is \w with that lowest 1 removed\.$/, ({}, { rnd }) => every(0, (i) => { const x = made(rnd, i); return and(x, x - 1n, W) === x - pow(low1(x)); })],
  [/^\w & \(\w - 1\) is the lowest 1 of \w alone\.$/, ({}, { rnd }) => every(0, (i) => { const x = made(rnd, i); return and(x, x - 1n, W) === pow(low1(x)); })],
  [/^So it is 0 exactly when \w had only one 1\.$/, () => { for (let x = 1n; x < 600n; x++) if ((and(x, x - 1n, 12) === 0n) !== (ones(x) === 1)) return false; return true; }],
  [/^So it is 0 exactly when \w was even\.$/, () => { for (let x = 1n; x < 600n; x++) if ((and(x, x - 1n, 12) === 0n) !== (x % 2n === 0n)) return false; return true; }],
  [/^The numbers from 1 up with a single 1 in binary are the powers of two, (\S+) to (\S+?)\.$/, (m, { n }) => /^2\^\{?0\}?$/.test(m[1]) && X(m[2]) === pow(n - 1)],
  [/^So the test gives 0 for the powers of two and for no other/, () => true],
  [/^Cut \w into a top half and a bottom half of (\d+) bits each\. The shift brings the (top half down to the bottom|bottom half up to the top)\.$/, (m, { n }) => Number(m[1]) === n / 2 && m[2][0] === 't'],
  [/^So the low (\d+) bits of \w are \(top half\) ([|^]) \(bottom half\)\.$/, (m, { n, rnd }) => every(0, () => { const h = n / 2, a = rnd(n), y = xor(a, a / pow(h), n) % pow(h); return y === (m[2] === '^' ? xor : or)(a / pow(h), a % pow(h), h); })],
  [/^In each column, 1 \^ 1 = 0 loses (two ones|one 1), and the other three cases lose none\.$/, (m) => m[1] === 'two ones'],
  [/^So the number of ones falls from the count in both halves by an even amount\.$/, ({}, { n, rnd }) => every(0, () => { const h = n / 2, a = rnd(n), d = ones(a) - ones(xor(a / pow(h), a % pow(h), h)); return d >= 0 && d % 2 === 0; })],
  [/^So the number of ones is the same as the count in both halves\.$/, ({}, { n, rnd }) => every(0, () => { const h = n / 2, a = rnd(n); return ones(a) === ones(xor(a / pow(h), a % pow(h), h)); })],
  [/^Taking away an even amount does not change odd or even/, () => true],
  // The swap, run on real values. P and Q start in the two registers.
  [/^Call the starting values P in (\w) and Q in (\w)\. After the first step, (\w) holds P \^ Q\.$/, (m) => m[3] === m[1]],
  [/^The second step puts (Q \^ \(P \^ Q\)|Q \^ P) in \w\.$/, (m) => m[1].includes('(')],
  [/^The two Qs cancel, as Q \^ Q = (0|Q), so \w now holds P\.$/, (m) => m[1] === '0'],
  [/^The third step puts (\(P \^ Q\) \^ P|P \^ P) in \w\.$/, (m) => m[1].includes('(')],
  [/^The two Ps cancel, so \w now holds Q\.$/, () => true],
];
/** Checks the claim itself by brute force, at the width it states or a small one. */
function claim(c, x) {
  const { n, k, rnd } = x;
  if (/gives the pattern of/.test(c)) return every(0, () => { const a = rnd(n); return modp(signedOf(modp(not(a, n) + 1n, n), n) + signedOf(a, n), n) === 0n; });
  if (/also gives the right pattern for signed/.test(c)) return every(0, () => { const a = rnd(n), b = rnd(n); return modp(a + b, n) === modp(signedOf(a, n) + signedOf(b, n), n); });
  if (/^Widening/.test(c)) return true; // its last line is run above
  if (/equal to their own negatives/.test(c)) { let t = 0; for (let a = 0n; a < 64n; a++) if (modp(-a, 6) === a) t++; return t === 2; }
  if (/never overflow/.test(c)) { for (let a = -16n; a < 0n; a++) for (let b = 0n; b < 16n; b++) if (a + b < -16n || a + b > 15n) return false; return true; }
  if (/with that 1 removed/.test(c)) return every(0, () => { const a = made(rnd, k); return and(a, a - 1n, W) === a - pow(k); });
  if (/that 1 alone, worth (0x\w+)/.test(c)) return BigInt(c.match(/worth (0x\w+)/)[1]) === pow(k);
  if (/power of two exactly when/.test(c)) return true; // run line by line above
  if (/has the parity of/.test(c)) return every(0, () => { const a = rnd(n), y = xor(a, a / pow(n / 2), n) % pow(n / 2); return ones(y) % 2 === ones(a) % 2; });
  if (/swap the two values/.test(c)) return every(0, () => { const p = rnd(n), q = rnd(n); let a = p, b = q; a = xor(a, b, n); b = xor(b, a, n); a = xor(a, b, n); return a === q && b === p; });
  return false;
}
let seed = 0;
export function proof(q) {
  const c = plain(q.claim), place = c.match(/in place (\d+)/), wide = c.match(/(\d+)(?:-bit| signed bits| to \d+ bits| bits,)/), rnd = some(++seed), x = { k: place && Number(place[1]), n: wide ? Number(wide[1]) : null, rnd };
  assert.ok(claim(c, x), `claim: ${c}`);
  const truth = q.lines.map((l) => { const s = plain(l), hit = [...N, ...K].filter(([re]) => re.test(s)); assert.equal(hit.length, 1, `${hit.length} patterns for "${s}"`); return hit[0][1](s.match(hit[0][0]), x); });
  if (q.kind === 'order') { assert.ok(truth.every(Boolean), `${truth} ${q.lines.join('\n')}`); if (q.needs) assert.equal(q.needs.length, q.lines.length); return true; }
  assert.equal(truth.indexOf(false), q.bad, `${c}\n${q.lines.map((l, i) => `${truth[i]} ${plain(l)}`).join('\n')}\nmarked ${q.bad}`); assert.ok(truth.filter((t) => !t).length <= 1, 'only one line is broken');
  assert.equal(q.right >= 0, q.bad >= 0); return true;
}
