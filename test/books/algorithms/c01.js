// Checks for chapters 1 to 5 of the second pass.
import assert from 'node:assert/strict';
import { H, add, arr, close, co, grab, ints, judgeFlaw, lists, one, perm, plain, runCode, sorted, upto } from './kit.js';

const once = {}; const trusted = (name, f) => (once[name] ??= f());
/** In a random order, position i (from 1) holds a record with probability 1/i: checked on all orders of 6. */
const records = () => trusted('records', () => { const all = perm(upto(6)); upto(6).forEach((i) => close(all.filter((p) => p.slice(0, i).every((x) => x < p[i])).length / all.length, 1 / (i + 1))); return true; });

// ---------- Growth: ln f as a function of L = lg n, read from the TeX.
const top = (s) => { const out = []; let d = 0, cur = ''; for (let i = 0; i < s.length; i++) { const ch = s[i]; if (ch === '{' || ch === '(') d++; if (ch === '}' || ch === ')') d--; if (d === 0 && s.startsWith(' + ', i)) { out.push(cur); cur = ''; i += 2; } else cur += ch; } return [...out, cur]; };
const LN2 = Math.log(2);
function lnTerm(t, L) {
  const n = 2 ** L, lnn = L * LN2; let m;
  if ((m = t.match(/^(\d*)n\^\{?([\d.]+)\}?(\\lg(\^2)? n)?$/))) return Math.log(Number(m[1] || 1)) + Number(m[2]) * lnn + (m[3] ? (m[4] ? 2 : 1) * Math.log(L) : 0);
  if ((m = t.match(/^(\d*)n(\\sqrt\{n\})?(\\lg(\^2)? n)?$/))) return Math.log(Number(m[1] || 1)) + (m[2] ? 1.5 : 1) * lnn + (m[3] ? (m[4] ? 2 : 1) * Math.log(L) : 0);
  if ((m = t.match(/^(\d*)\\sqrt\{n\}$/))) return Math.log(Number(m[1] || 1)) + 0.5 * lnn;
  if ((m = t.match(/^(\d*)\\lg(?:\^(\d))? n$/))) return Math.log(Number(m[1] || 1)) + Number(m[2] || 1) * Math.log(L);
  if ((m = t.match(/^(\d+)\^n$/))) return n * Math.log(Number(m[1]));
  if ((m = t.match(/^(\d+)\^\{\\lg n\}$/))) return L * Math.log(Number(m[1]));
  if (t === '\\lg(n!)') return Math.log((n * lnn - n) / LN2);
  if ((m = t.match(/^\\lg\(n\^\{(\d+)\}\)$/))) return Math.log(Number(m[1]) * L);
  if ((m = t.match(/^\\log_\{(\d+)\} n$/))) return Math.log(lnn / Math.log(Number(m[1])));
  if ((m = t.match(/^2\^\{n \+ (\d+)\}$/))) return (n + Number(m[1])) * LN2;
  if (t === '2^{2n}') return 2 * n * LN2;
  if (t === '4^{n/2}') return (n / 2) * Math.log(4);
  if (t === 'n^{1/\\lg n}') return lnn / L;
  if (t === '\\sum_{k=1}^{n} k') return Math.log(n) + Math.log(n + 1) - LN2;
  if (t === '\\sum_{k=1}^{n} \\frac{1}{k}') return Math.log(lnn + 0.5772);
  if (t === '\\sum_{k=0}^{\\lg n} 2^k') return Math.log(2 * n - 1);
  if (t === '\\lg(2^n)') return lnn;
  if (t === '(\\lg n)^{2}') return 2 * Math.log(L);
  if (t === 'n!') return n * lnn - n;
  throw new Error(`cannot read the function ${t}`);
}
const lnOf = (s, L) => { const parts = top(s).map((t) => lnTerm(t.trim(), L)), m = Math.max(...parts); return m + Math.log(add(parts.map((x) => Math.exp(x - m)))); };
/** -1, 0 or 1: f is o, Θ or ω of g, by watching ln(f/g) as lg n goes from 30 to 45. */
const trend = (f, g) => { const d = (L) => lnOf(f, L) - lnOf(g, L), move = d(45) - d(30); return Math.abs(move) < 0.1 ? 0 : Math.sign(move); };
const versus = (q) => { const [f, g] = grab(q.ask, /f\(n\) = (.*)\$ and \$g\(n\) = (.*)\$\. Which/).map(String); return trend(f, g) + 1; };

// ---------- Invariant proofs on a concrete array.
const invariant = (q) => {
  const A = arr(q.claim), n = A.length, out = runCode(q.show.code, { A: one(A), n, v: /v = (\d+)/.test(q.claim) ? grab(q.claim, /v = (\d+)/)[0] : 0 });
  assert.equal(out, grab(q.claim, /(?:that is|it returns) (\d+)\.$/)[0], 'the claim itself');
  const ends = [/^Termination: the loop ends when i = n \+ 1 = (\d+), so .*?(\d+)\.$/, (m) => Number(m[1]) === n + 1 && Number(m[2]) === out], early = [/^Termination: the loop ends when i = n = /, false, /stops when i has passed n/];
  if (/total/.test(q.claim)) return judgeFlaw(q, [[/^Invariant:/, true], [/^Initialisation: .*total = 0, which is the sum of no elements/, true], [/^Initialisation: .*total = A\[1\]/, false, /nothing has been added/],
    [/^Maintenance: .*so total = A\[1\] \+ ... \+ A\[i\] at the start of iteration i \+ 1/, true], [/^Maintenance: .*A\[i - 1\] still holds/, false, /covers A\[1..i\]/], ends, early]);
  if (/largest element/.test(q.claim)) return judgeFlaw(q, [[/^Invariant:/, true], [/^Initialisation: before the iteration i = 2, best = A\[1\] = (\d+)/, (m) => Number(m[1]) === A[0]], [/^Initialisation: .*the largest of A\[1..2\]/, false, /only A\[1\] has been read/],
    [/^Maintenance: .*Either way best is the largest of A\[1..i\]/, true], [/^Maintenance: .*nothing needs checking/, false, /range still grows/], ends, early]);
  return judgeFlaw(q, [[/^Invariant:/, true], [/^Initialisation: before i = 1 the range A\[1..0\] is empty/, true], [/^Initialisation: .*A\[1\] = \d+ is not v/, false, /no element has been compared/],
    [/^Maintenance: .*then A\[i\] ≠ v, so v does not occur in A\[1..i\]/, true], [/^Maintenance: .*v does not occur in A\[i..n\]/, false, /nothing about the positions after i/],
    [/^Termination: .*i is the first occurrence\. Here i = (\d+)\.$/, (m) => Number(m[1]) === A.indexOf(grab(q.claim, /v = (\d+)/)[0]) + 1], [/^Termination: .*the only occurrence/, false, /first occurrence, not the only one/], [/^If instead the loop ends/, true]]);
};
const sortProof = (q) => {
  const [n] = grab(q.claim, /Take n = (\d+)/), inc = /increasing/.test(q.claim), a = upto(9).map((i) => (i * 7 + 3) % 10);
  // Moving the larger elements right gives increasing order, and the smaller ones decreasing: run it.
  const sortBy = (bigger) => { const b = [...a]; for (let j = 1; j < b.length; j++) { const key = b[j]; let i = j - 1; while (i >= 0 && (bigger ? b[i] > key : b[i] < key)) { b[i + 1] = b[i]; i--; } b[i + 1] = key; } return b; };
  assert.deepEqual(sortBy(true), sorted(a)); assert.deepEqual(sortBy(false), sorted(a).reverse());
  return judgeFlaw(q, [[/^Invariant:/, true], [/^Initialisation: before \w = 2 the range \w\[1..1\]/, true], [/^Initialisation: before \w = 1 /, false, /starts at 2/],
    [/^Maintenance: .*that is (larger|smaller) than \w+ one place right, and puts \w+ in the gap/, (m) => (m[1] === 'larger') === inc], [/^Maintenance: .*and puts \w+ in \w\[1\]/, false, /Shifting all of them/],
    [/^Termination: the loop ends when \w = n \+ 1 = (\d+)\. .*\[1..(\d+)\] holds the original (\d+)/, (m) => Number(m[1]) === n + 1 && Number(m[2]) === n && Number(m[3]) === n], [/^Termination: the loop ends when \w = n = /, false, /runs once more/]]);
};

// ---------- Substitution.
/** T at a power of b, by the recurrence itself, from T(1) = 1. */
const T = (a, b, f, n) => { let t = 1; for (let m = b; m <= n; m *= b) t = a * t + f(m); return t; };
const sub = (q) => {
  const [a, b, c] = grab(q.claim, /T\(n\) = (\d+)T\(n\/(\d+)\) \+ (\d+)n\$/);
  if (/= O\(n\)\$\.$/.test(q.claim)) {
    assert.ok(T(a, b, (n) => c * n, b ** 12) / b ** 12 > T(a, b, (n) => c * n, b ** 6) / b ** 6 + 1, 'T(n)/n must keep growing: the claim is false');
    return judgeFlaw(q, [[/^Guess/, true], [/^Then \$T\(n\) \\le (\d+) \\cdot d\(n\/(\d+)\) \+ (\d+)(n?)\$/, (m) => Number(m[1]) === a && Number(m[2]) === b && Number(m[3]) === c && m[4] === 'n', /adds \d+n at each call/],
      [/^That is \$T\(n\) \\le dn(\/\d+)? \+ (\d+)n\$/, (m) => !m[1] && Number(m[2]) === c, /together they contribute/], [/^This is not of the form/, true], [/^Since .*the induction closes/, false, /same constant d/], [/^The leak of/, true]]);
  }
  const big = b ** 10; assert.ok(T(a, b, (n) => c * n, big) / big ** 2 < 2 * c + 2, 'T(n)/n² must stay bounded');
  let e;
  return judgeFlaw(q, [[/^The plain guess/, true], [/^Guess \$T\(n\) \\le dn\^2 - (\d+)n\$/, (m) => { e = Number(m[1]); return true; }],
    [/^Then .* = dn\^2 - (\d+)n \+ (\d+)n\$/, (m) => Number(m[1]) === (a * e) / b && Number(m[2]) === c, /together they subtract/],
    [/^This is at most .* exactly when \$(\d+)n - (\d+)n \\(ge|le) (\d+)n\$, that is when \$(\d+) \\(ge|le) (\d+)\$, which is true/, (m) => m[3] === 'ge' && m[6] === 'ge' && Number(m[1]) - Number(m[2]) >= Number(m[4]) && Number(m[5]) >= Number(m[7]) && Number(m[1]) === (a * e) / b, /inequality runs the other way/],
    [/^So \$T\(n\) \\le dn\^2 - \d+n \\le dn\^2\$/, true], [/which is weaker than/, false, /only lowers the bound/]]);
};

// ---------- Expectation.
const expectation = (q) => {
  if (/candidates/.test(q.claim)) { records(); const [n, a, b] = grab(q.claim, /^(\d+) candidates .*positions (\d+) to (\d+)/);
    return judgeFlaw(q, [[/^Let \$X_i = 1\$/, true], [/best of the first i\.$/, true], [/best of all (\d+)\.$/, false, /only with those seen so far/], [/^Each of the first i is equally likely .* = 1\/i\$/, true], [/^Each of the \d+ candidates is equally likely to stand/, false, /symmetry that matters/],
      [/^By linearity, .* = H_\{(\d+)\} - H_\{(\d+)\}\$/, (m) => Math.abs(H(1, Number(m[1])) - H(1, Number(m[2])) - H(a, b)) < 1e-9 && b <= n, /includes the term/]]); }
  const [m1, m2, es, exs] = grab(q.claim, /fair (\d+)-sided die shows X and a fair (\d+)-sided die .*E\[S\] = ([\d.]+)\$ and \$E\[XS\] = ([\d.]+)\$/); let S = 0, XS = 0, XY = 0, X2 = 0, X = 0, Y = 0;
  for (let x = 1; x <= m1; x++) for (let y = 1; y <= m2; y++) { const p = 1 / (m1 * m2); S += p * (x + y); XS += p * x * (x + y); XY += p * x * y; X2 += p * x * x; X += p * x; Y += p * y; }
  const eq = (u, v) => Math.abs(Number(u) - v) < 0.006; assert.ok(eq(es, S) && eq(exs, XS), 'the claim itself');
  return judgeFlaw(q, [[/^\$E\[X\] = \(1 \+ \d+\)\/2 = ([\d.]+)\$ and \$E\[Y\] = \(1 \+ \d+\)\/2 = ([\d.]+)\$/, (m) => eq(m[1], X) && eq(m[2], Y)],
    [/^By linearity, \$E\[S\] = E\[X\] \+ E\[Y\] = ([\d.]+)\$/, (m) => eq(m[1], S)], [/^Since X and Y are independent, \$E\[S\] = E\[X\] \\cdot E\[Y\] = ([\d.]+)\$/, (m) => eq(m[1], S), /S is a sum/],
    [/^\$XS = X\(X \+ Y\) = X\^2 \+ XY\$/, true], [/^\$E\[XS\] = E\[X\] \\cdot E\[S\] = .* = ([\d.]+)\$/, (m) => eq(m[1], XS), /X and S are not independent/],
    [/^X and Y are independent, so \$E\[XY\] = E\[X\]E\[Y\] = ([\d.]+)\$/, (m) => eq(m[1], XY)], [/^\$E\[XY\] = E\[X\] \+ E\[Y\] = ([\d.]+)\$ by linearity/, (m) => eq(m[1], XY), /Linearity is for sums/],
    [/^\$E\[X\^2\] = \\frac.* = ([\d.]+)\$, so \$E\[XS\] = .* = ([\d.]+)\$\.$/, (m) => eq(m[1], X2) && eq(m[2], XS)], [/^\$E\[X\^2\] = E\[X\]\^2 = ([\d.]+)\$/, (m) => eq(m[1], X2), /not independent of itself/]]);
};

export default {
  'break-it': [
    (q) => { const four = lists(q.ask), wrong = four.map((a, i) => (runCode(q.show.code, { A: one(a), n: a.length }) === sorted(a).at(-2) ? -1 : i)).filter((i) => i >= 0); assert.equal(wrong.length, 1, q.ask); return wrong[0]; },
    (q) => { const A = arr(q.ask), wrong = q.options.map(Number).map((v, i) => (String(runCode(q.show.code, { A: one(A), n: A.length, v })) === String(A.includes(v) ? A.indexOf(v) + 1 : 'NIL') ? -1 : i)).filter((i) => i >= 0); assert.equal(wrong.length, 1, q.ask); return wrong[0]; }],
  'invariant-proofs': [invariant],
  'stable-and-merge': [
    (q) => { const A = arr(q.ask), shifts = (strict) => { const b = [...A]; let s = 0; for (let j = 1; j < b.length; j++) { const key = b[j]; let i = j - 1; while (i >= 0 && (strict ? b[i] > key : b[i] >= key)) { b[i + 1] = b[i]; i--; s++; } b[i + 1] = key; } assert.deepEqual(b, sorted(A)); return s; }; return [shifts(true), shifts(false)]; },
    (q) => { const [A, B] = lists(q.ask); let i = 0, j = 0, c = 0; while (i < A.length && j < B.length) { c++; if (A[i] < B[j]) i++; else j++; } return c; },
    sortProof],
  'compare-growth': [versus, versus],
  'bound-claims': [
    (q) => { const a = q.ask, ex = a.match(/exactly \$(.*?)\$ steps in the best case and exactly \$(.*?)\$ steps in the worst/), X = a.match(/time ([TWB])\(n\)/)[1]; /* the least and the most the time can be, null if unknown */
      const [least, most] = ex ? [X === 'W' ? ex[2] : ex[1], X === 'B' ? ex[1] : ex[2]] : [a.match(/at least \$(.*?)\$/)?.[1] ?? null, a.match(/at most \$(.*?)\$/)?.[1] ?? null]; assert.ok(least || most);
      const score = q.options.map((o) => { if ((/no lower bound/.test(o) && least) || (/no upper bound/.test(o) && most)) return 0; const parts = [...o.matchAll(/= (\\Theta|O|\\Omega)\((.*?)\)\$/g)].map((m) => [m[1], m[2]]); const holds = parts.every(([kind, g]) => { const over = most && trend(most, g) <= 0, under = least && trend(least, g) >= 0; return kind === 'O' ? over : kind === '\\Omega' ? under : over && under; }); return holds ? (parts[0][0] === '\\Theta' ? 3 : parts.length) : 0; });
      const bestScore = Math.max(...score); assert.equal(score.filter((x) => x === bestScore).length, 1, q.options.join(' | ')); return score.indexOf(bestScore); },
    (q) => { const [a, b] = grab(q.claim, /f\(n\) = (\d+)n\^2 - (\d+)n\$/), f = (n) => a * n * n - b * n, all = (lo, ok) => upto(4000, lo).every(ok); let c1;
      return judgeFlaw(q, [[/^Upper bound: .*so \$f\(n\) \\le (\d+)n\^2\$\. Take \$c_2 = (\d+)\$/, (m) => m[1] === m[2] && all(1, (n) => f(n) <= Number(m[1]) * n * n), /Dropping a negative term/],
        [/^Lower bound: we want \$\d+n\^2 - \d+n \\ge (\d+)n\^2\$, which is the same as \$(\d+)n\^2 \\ge (\d+)n\$/, (m) => { c1 = Number(m[1]); return all(1, (n) => (f(n) >= c1 * n * n) === (Number(m[2]) * n * n >= Number(m[3]) * n)); }, /Subtract \d+n² from both sides/],
        [/^That holds exactly when \$n \\ge (\d+)\$/, (m) => all(1, (n) => (f(n) >= c1 * n * n) === (n >= Number(m[1])))], [/^That holds for every \$n \\ge 1\$/, () => all(1, (n) => f(n) >= c1 * n * n), /At n = 1 it fails/],
        [/^So \$(\d+)n\^2 \\le f\(n\) \\le (\d+)n\^2\$ for all \$n \\ge n_0 = (\d+)\$/, (m) => all(Number(m[3]), (n) => Number(m[1]) * n * n <= f(n) && f(n) <= Number(m[2]) * n * n), /One n₀ has to serve both/]]); }],
  substitution: [
    (q) => { const [a0, b, c, e = 1] = grab(q.ask, /T\(n\) = (\d*)T\(n\/(\d+)\) \+ (\d+)n(?:\^(\d))?\$/), a = co(a0); let d = 1; while ((a * d) / b ** e + c > d + 1e-9) d++; assert.ok((a * (d - 1)) / b ** e + c > d - 1); return d; },
    sub],
  'uneven-trees': [(q) => { const [p0, a, s0, b, k0] = grab(q.ask, /T\(n\) = (\d*)T\(n\/(\d+)\) \+ (\d*)T\(n\/(\d+)\) \+ (\d*)n\$/), p = co(p0), s = co(s0), k = co(k0), C = (n, i) => { let c = 1; for (let j = 1; j <= i; j++) c = (c * (n - i + j)) / j; return c; };
    // Level D of the tree holds C(D, i) p^i s^(D-i) nodes of size n / (a^i b^(D-i)).
    const level = (D) => add(upto(D + 1).map((i) => (C(D, i) * p ** i * s ** (D - i)) / (a ** i * b ** (D - i)))); let w = [1], total = 0; for (let D = 0; D < 500; D++) { total += add(w); const next = Array(w.length + 1).fill(0); w.forEach((x, i) => { next[i] += (x * s) / b; next[i + 1] += (x * p) / a; }); w = next; } return [level(9) / level(8), k * total]; }],
  'bad-shuffle': [(q) => { const [from, to] = [...q.ask.matchAll(/\[([A-Z, ]+)\]/g)].map((m) => m[1].split(', ')), [who, place] = grab(q.ask, /does (\w) end in place (\d)\?/), ends = (lo, good = (a) => a.join() === to.join()) => { let hits = 0; const go = (a, i) => { if (i === 3) { if (good(a)) hits++; return; } for (let j = lo(i); j < 3; j++) { const b = [...a]; [b[i], b[j]] = [b[j], b[i]]; go(b, i + 1); } }; go(from, 0); return hits; }; return [ends(() => 0), ends((i) => i), ends(() => 0, (a) => a[place - 1] === who)]; }],
  'expectation-arguments': [expectation,
    (q) => { records(); const [c, sq, a, b] = grab(q.ask, /costs \$(\d*)i(\^2)?\$\. .*positions (\d+) to (\d+)\?/); return add(upto(b + 1, a).map((i) => (co(c) * i ** (sq ? 2 : 1)) / i)); }],
};
export { ints, plain };
