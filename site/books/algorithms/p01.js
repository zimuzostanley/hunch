// Chapters 1 to 5: what correctness means, invariants, growth, recurrences, randomness.
import { L, S, code, dec, f2, fixed, flawed, int, nonzero, num, nums, pick, pickOf, range, sample, shuffle, some, sum, up } from './lib.js';

/**
 * Which of four inputs breaks the code? make(r) draws an input, run and truth give what the code returns and what it should.
 * The three other inputs come out right, by luck: that is the point.
 */
export function breaker(r, intro, lines, make, run, truth, shows, why, how = {}) {
  const bad = [], good = [], seen = new Set(), ok = how.ok ?? ((x, out) => String(out) === String(truth(x)));
  for (let i = 0; i < 300 && (bad.length < 1 || good.length < 3); i++) { const x = make(r), key = JSON.stringify(x); if (seen.has(key)) continue; seen.add(key); (ok(x, run(x)) ? good : bad).push(x); }
  if (!bad.length || good.length < 3) return null;
  const four = shuffle(r, [bad[0], ...good.slice(0, 3)]), names = ['P', 'Q', 'R', 'S'], at = four.indexOf(bad[0]);
  const told = how.told ? how.told(bad[0], run(bad[0])) : `${names[at]} gives ${run(bad[0])}, but the right result is ${truth(bad[0])}.`, rest = how.told ? 'The other three come out right' : `The other three come out right (${four.filter((x) => x !== bad[0]).map((x) => run(x)).join(', ')})`;
  return fixed(`${intro} ${four.map((x, i) => `${names[i]}: ${shows(x)}`).join('; ')}. ${how.ask ?? 'On which input does it go wrong?'}`, names, at, [why, how.told ? `${names[at]}: ${told}` : told, `${rest}: passing tests show nothing about the inputs not tried.`], { ...code(lines), data: { inputs: four } });
}

// ---------- 1. Second largest, three ways to get it wrong.
const second = (a) => up(a).at(-2);
const SECOND = [
  { lines: ['best = A[1]', 'second = 0', 'for i = 2 to n:', '    if A[i] > best:', '        best = A[i]', '    else:', '        if A[i] > second:', '            second = A[i]', 'return second'],
    run: (a) => { let best = a[0], sec = 0; for (let i = 1; i < a.length; i++) { if (a[i] > best) best = a[i]; else if (a[i] > sec) sec = a[i]; } return sec; },
    why: 'When a new best arrives, the old best is thrown away instead of becoming the runner-up. That loses the true answer whenever the second largest value comes before the largest.' },
  { lines: ['best = A[1]', 'second = A[2]', 'for i = 3 to n:', '    if A[i] > best:', '        second = best', '        best = A[i]', '    else:', '        if A[i] > second:', '            second = A[i]', 'return second'],
    run: (a) => { let best = a[0], sec = a[1]; for (let i = 2; i < a.length; i++) { if (a[i] > best) { sec = best; best = a[i]; } else if (a[i] > sec) sec = a[i]; } return sec; },
    why: 'The first two lines assume A[1] > A[2]. The invariant "best ≥ second" is never established, so it fails whenever A[2] is the larger of the two.' },
  { lines: ['best = 0', 'second = 0', 'for i = 1 to n - 1:', '    if A[i] > best:', '        second = best', '        best = A[i]', '    else:', '        if A[i] > second:', '            second = A[i]', 'return second'],
    run: (a) => { let best = 0, sec = 0; for (let i = 0; i < a.length - 1; i++) { if (a[i] > best) { sec = best; best = a[i]; } else if (a[i] > sec) sec = a[i]; } return sec; },
    why: 'The loop stops one short and never reads A[n]. The result is the second largest of A[1..n − 1], which is wrong exactly when A[n] is one of the two largest.' },
];
// ---------- 1. Binary search, four ways to get it wrong. Each returns an index, NIL, or never stops.
const BS = [
  { change: ['while lo < hi:', 2], why: 'With lo < hi the loop stops while one candidate is still unchecked. A key is lost whenever the search narrows to a slice of size 1 before probing it.' },
  { change: ['        lo = mid', 7], why: 'lo = mid does not shrink the slice when mid = lo, which happens once hi = lo + 1 or hi = lo. Any target larger than A[lo] at that point makes it spin for ever. The slice must strictly shrink on every pass.' },
  { change: ['        hi = mid', 9], why: 'hi = mid does not shrink the slice when lo = hi. A present key is still found first, but an absent target smaller than the last candidate leaves lo = hi = mid for ever.' },
  { change: ['hi = n - 1', 1], why: 'The slice starts as A[1..n − 1], so the invariant "if v is present it is in A[lo..hi]" is false from the start for v = A[n].' },
];
const bsLines = (k) => { const base = ['lo = 1', 'hi = n', 'while lo <= hi:', '    mid = floor((lo + hi) / 2)', '    if A[mid] == v:', '        return mid', '    if A[mid] < v:', '        lo = mid + 1', '    else:', '        hi = mid - 1', 'return NIL']; base[BS[k].change[1]] = BS[k].change[0]; return base; };
const bsRun = (k, a, v) => { let lo = 1, hi = k === 3 ? a.length - 1 : a.length; for (let t = 0; t < 99; t++) { if (!(k === 0 ? lo < hi : lo <= hi)) return 'NIL'; const mid = (lo + hi) >> 1; if (a[mid - 1] === v) return mid; if (a[mid - 1] < v) lo = k === 1 ? mid : mid + 1; else hi = k === 2 ? mid : mid - 1; } return 'never stops'; };

// ---------- 1 and 2. Invariant proofs on a concrete array, with one line that may be broken.
const sumProof = (r) => { const n = int(r, 5, 7), A = Array.from({ length: n }, () => int(r, 1, 30)), T = sum(A);
  return flawed(r, `After the loop, total = A[1] + ... + A[n]. For A = ${L(A)} that is ${T}.`, [
    ['Invariant: at the start of the iteration with index i, total = A[1] + ... + A[i − 1].'],
    ['Initialisation: before the iteration i = 1, total = 0, which is the sum of no elements.', `Initialisation: before the iteration i = 1, total = A[1] = ${A[0]}, which is the sum up to A[1].`, 'Before the first iteration nothing has been added: total is 0, and the invariant asks for the empty sum.'],
    ['Maintenance: if the invariant holds at the start of iteration i, the body adds A[i], so total = A[1] + ... + A[i] at the start of iteration i + 1.', 'Maintenance: if the invariant holds at the start of iteration i, the body adds A[i], so total = A[1] + ... + A[i − 1] still holds at the start of iteration i + 1.', 'After adding A[i] the total covers A[1..i], which is exactly what the invariant demands for index i + 1.'],
    [`Termination: the loop ends when i = n + 1 = ${n + 1}, so the invariant gives total = A[1] + ... + A[${n}] = ${T}.`, `Termination: the loop ends when i = n = ${n}, so the invariant gives total = A[1] + ... + A[${n - 1}] = ${T - A[n - 1]}.`, 'A for loop up to n stops when i has passed n, so the invariant is read at i = n + 1.'],
  ], ['An invariant must be checked for every input, and one array proves nothing.', 'The invariant should mention A[i] itself, since the body reads it.'], { ...code(['total = 0', 'for i = 1 to n:', '    total = total + A[i]', 'return total']), moral: 'Three checks: true before the loop, kept true by one pass, and useful at the moment the loop ends.' }); };
const maxProof = (r) => { const n = int(r, 5, 7), A = some(r, n, 1, 60), M = Math.max(...A), rest = Math.max(...A.slice(0, -1));
  return flawed(r, `The code returns the largest element. For A = ${L(A)} that is ${M}.`, [
    ['Invariant: at the start of the iteration with index i, best is the largest of A[1..i − 1].'],
    [`Initialisation: before the iteration i = 2, best = A[1] = ${A[0]}, the largest of the one-element range A[1..1].`, `Initialisation: before the iteration i = 2, best = ${Math.max(A[0], A[1])}, the largest of A[1..2].`, 'Before the iteration i = 2 only A[1] has been read, and the invariant asks only about A[1..1].'],
    ['Maintenance: if A[i] > best the body replaces best by A[i], and otherwise leaves it. Either way best is the largest of A[1..i] at the start of iteration i + 1.', 'Maintenance: if A[i] > best the body replaces best by A[i], so best is the largest of A[1..i]. Otherwise nothing changes, so nothing needs checking.', 'When A[i] ≤ best the range still grows by one element, and it must be argued that best ≥ A[i] covers it.'],
    [`Termination: the loop ends when i = n + 1 = ${n + 1}, so best is the largest of A[1..${n}]: ${M}.`, `Termination: the loop ends when i = n = ${n}, so best is the largest of A[1..${n - 1}]: ${rest}.`, 'A for loop up to n stops when i has passed n, so the invariant is read at i = n + 1.'],
  ], ['The invariant is too weak: it should say best is the largest of the whole array.', 'A proof by invariant needs the array to have distinct elements.'], { ...code(['best = A[1]', 'for i = 2 to n:', '    if A[i] > best:', '        best = A[i]', 'return best']), moral: 'Three checks: true before the loop, kept true by one pass, and useful at the moment the loop ends.' }); };
const findProof = (r) => { const n = int(r, 6, 8), vals = some(r, 4, 1, 20), A = Array.from({ length: n }, () => pick(r, vals)), v = pick(r, vals), at = A.indexOf(v) + 1; if (at < 2 || A.lastIndexOf(v) + 1 === at) return null;
  return flawed(r, `The code returns the index of the first occurrence of v, or NIL. For A = ${L(A)} and v = ${v} it returns ${at}.`, [
    ['Invariant: at the start of the iteration with index i, v does not occur in A[1..i − 1].'],
    ['Initialisation: before i = 1 the range A[1..0] is empty, so v does not occur in it.', `Initialisation: before i = 1 nothing has matched, and A[1] = ${A[0]} is not v, so v does not occur in A[1..1].`, 'Before the first iteration no element has been compared. The invariant is about the empty range, and needs no fact about A[1].'],
    ['Maintenance: if the body does not return, then A[i] ≠ v, so v does not occur in A[1..i] at the start of iteration i + 1.', 'Maintenance: if the body does not return, then v does not occur in A[i..n], so the invariant holds at the start of iteration i + 1.', 'Not returning tells us only that A[i] ≠ v. It says nothing about the positions after i.'],
    [`Termination: if it returns i then A[i] = v and, by the invariant, v is not in A[1..i − 1]: i is the first occurrence. Here i = ${at}.`, `Termination: if it returns i then A[i] = v and, by the invariant, v occurs nowhere else: i = ${at} is the only occurrence.`, 'The invariant covers only the positions before i. It shows that i is the first occurrence, not the only one.'],
    ['If instead the loop ends, i = n + 1 and the invariant says v is not in A[1..n], so NIL is right.'],
  ], ['The loop might not terminate, so partial correctness is all that is shown.', 'An invariant cannot be used when the loop has two exits.'], { ...code(['for i = 1 to n:', '    if A[i] == v:', '        return i', 'return NIL']), moral: 'With an early return there are two exits, and the invariant has to deliver the right conclusion at each.' }); };
const sortProof = (r) => { const n = int(r, 5, 40), j = pick(r, ['j', 'i']), key = pick(r, ['key', 'x']), A = pick(r, ['A', 'B']), dir = r() < 0.5, big = dir ? 'larger' : 'smaller', ord = dir ? 'increasing' : 'decreasing';
  return flawed(r, `Insertion sort (outer index ${j} from 2 to n) leaves ${A}[1..n] a rearrangement of the input in ${ord} order. Take n = ${n}.`, [
    [`Invariant: at the start of the iteration with index ${j}, ${A}[1..${j} − 1] holds the elements originally in ${A}[1..${j} − 1], in ${ord} order.`],
    [`Initialisation: before ${j} = 2 the range ${A}[1..1] is one element, the original ${A}[1], and one element is in order.`, `Initialisation: before ${j} = 1 the range ${A}[1..0] is empty, and an empty range is in order.`, 'The outer loop starts at 2, so the invariant must be checked at index 2, on the one-element range.'],
    [`Maintenance: the body moves each element of ${A}[1..${j} − 1] that is ${big} than ${key} one place right, and puts ${key} in the gap. So ${A}[1..${j}] holds the original ${A}[1..${j}], in order.`, `Maintenance: the body moves each element of ${A}[1..${j} − 1] one place right, and puts ${key} in ${A}[1]. So ${A}[1..${j}] holds the original ${A}[1..${j}], in order.`, `Only the elements ${big} than ${key} move. Shifting all of them would put ${key} first whatever its value.`],
    [`Termination: the loop ends when ${j} = n + 1 = ${n + 1}. The invariant then says ${A}[1..${n}] holds the original ${n} elements in ${ord} order.`, `Termination: the loop ends when ${j} = n = ${n}. The invariant then says ${A}[1..${n}] holds the original ${n} elements in ${ord} order.`, `At index n the invariant speaks only of ${A}[1..${n - 1}]. The loop runs once more, and ends with the index at n + 1.`],
  ], [`The invariant should also say that ${A}[${j}..n] is untouched, or nothing follows.`, 'Maintenance cannot be argued without first proving the inner loop terminates in constant time.'], { moral: 'The invariant has two halves, "same elements" and "in order". Drop either and the conclusion is not a sort.' }); };

// ---------- 3. Growth, plain and in disguise. A key is [factorial, base of the exponential, degree, power of lg].
const cmp = (a, b) => { for (let i = 0; i < 4; i++) if (Math.abs(a[i] - b[i]) > 1e-9) return a[i] < b[i] ? -1 : 1; return 0; };
const co = (r) => pick(r, ['', '', '3', '5', '10', '100']);
const pw = (d) => (d === 0.5 ? '\\sqrt{n}' : d === 1 ? 'n' : d === 1.5 ? 'n\\sqrt{n}' : `n^{${d}}`);
const PLAIN = [
  (r) => { const d = pick(r, [0.5, 1, 1.5, 2, 3]); return [`${co(r)}${pw(d)}`, [0, 0, d, 0], 'a plain power of n']; },
  (r) => { const d = pick(r, [1, 2]), j = pick(r, [1, 2]); return [`${co(r)}${pw(d)}\\lg${j > 1 ? '^2' : ''} n`, [0, 0, d, j], 'a power of n times a power of lg n']; },
  (r) => { const d = pick(r, [2, 3]), c = int(r, 2, 50); return [`${pw(d)} + ${c}${pw(d - 1)}`, [0, 0, d, 0], 'the higher power dominates the sum']; },
  (r) => { const j = pick(r, [1, 2, 3]); return [`${co(r)}\\lg${j > 1 ? `^${j}` : ''} n`, [0, 0, 0, j], 'a power of lg n, below every positive power of n']; },
  (r) => { const b = pick(r, [2, 3]); return [`${b}^n`, [0, Math.log(b), 0, 0], 'exponential']; },
];
const DISGUISED = [
  (r) => { const b = pick(r, [2, 4, 8]), e = Math.log2(b); return [`${b}^{\\lg n}`, [0, 0, e, 0], `$${b}^{\\lg n} = n^{\\lg ${b}} = ${pw(e)}$`]; },
  () => ['\\lg(n!)', [0, 0, 1, 1], '$\\lg(n!) = \\Theta(n \\lg n)$ by Stirling'],
  (r) => { const k = int(r, 2, 9); return [`\\lg(n^{${k}})`, [0, 0, 0, 1], `$\\lg(n^{${k}}) = ${k}\\lg n$`]; },
  (r) => { const b = pick(r, [3, 10, 16]); return [`\\log_{${b}} n`, [0, 0, 0, 1], `$\\log_{${b}} n = \\lg n / \\lg ${b}$, a constant times lg n`]; },
  (r) => { const k = int(r, 1, 9); return [`2^{n + ${k}}`, [0, Math.log(2), 0, 0], `$2^{n+${k}} = ${2 ** k} \\cdot 2^n$, a constant times $2^n$`]; },
  () => ['2^{2n}', [0, Math.log(4), 0, 0], '$2^{2n} = 4^n$, a larger base'],
  () => ['4^{n/2}', [0, Math.log(2), 0, 0], '$4^{n/2} = 2^n$'],
  () => ['n^{1/\\lg n}', [0, 0, 0, 0], '$n^{1/\\lg n} = 2$, a constant'],
  () => ['\\sum_{k=1}^{n} k', [0, 0, 2, 0], '$\\sum k = n(n+1)/2 = \\Theta(n^2)$'],
  () => ['\\sum_{k=1}^{n} \\frac{1}{k}', [0, 0, 0, 1], 'the harmonic sum is $\\Theta(\\lg n)$'],
  () => ['\\sum_{k=0}^{\\lg n} 2^k', [0, 0, 1, 0], 'a geometric sum is Θ of its largest term: $2^{\\lg n} = n$'],
  () => ['\\lg(2^n)', [0, 0, 1, 0], '$\\lg(2^n) = n$'],
  () => ['(\\lg n)^{2}', [0, 0, 0, 2], 'lg n squared'],
  () => ['n!', [1, 0, 0, 0], 'the factorial outgrows every exponential'],
  (r) => { const d = pick(r, [1, 2]); return [`${pw(d)}\\lg n`, [0, 0, d, 1], 'a power of n times lg n']; },
  (r) => { const d = pick(r, [0.5, 1, 1.5, 2, 3]); return [pw(d), [0, 0, d, 0], 'a plain power of n']; },
];
const versus = (r, from, both) => { const [f, kf, wf] = pick(r, from)(r), [g, kg, wg] = pick(r, both ? from : PLAIN)(r); if (f === g) return null; const c = cmp(kf, kg); if (c && r() < 0.6) return null;
  return fixed(`Let $f(n) = ${f}$ and $g(n) = ${g}$. Which is true?`, ['$f = o(g)$', '$f = \\Theta(g)$', '$f = \\omega(g)$'], c + 1, [`f: ${wf}.`, `g: ${wg}.`, 'Compare in this order: factorial, then the base of an exponential, then the power of n, then the power of lg n. Constant factors and lower-order terms never matter.', c ? `So f grows strictly ${c < 0 ? 'slower' : 'faster'}: the ratio f/g tends to ${c < 0 ? '0' : 'infinity'}.` : 'They agree on all of these, so the ratio f/g stays between two positive constants.'], { data: { kf, kg } }); };

// ---------- 4. Substitution proofs.
const leak = (r) => { const b = int(r, 2, 9), c = int(r, 1, 60);
  return flawed(r, `If $T(n) = ${b}T(n/${b}) + ${c}n$ then $T(n) = O(n)$.`, [
    ['Guess $T(n) \\le dn$ for a constant d, and assume it for all sizes below n.'],
    [`Then $T(n) \\le ${b} \\cdot d(n/${b}) + ${c}n$.`, `Then $T(n) \\le ${b} \\cdot d(n/${b}) + ${c}$.`, `The recurrence adds ${c}n at each call, not ${c}.`],
    [`That is $T(n) \\le dn + ${c}n$.`, `That is $T(n) \\le dn/${b} + ${c}n$.`, `There are ${b} subproblems of size n/${b}, and together they contribute ${b} · d(n/${b}) = dn.`],
    [`This is not of the form $\\le dn$: the bound has grown by ${c}n, so the induction does not close.`, `Since $dn + ${c}n = (d + ${c})n = O(n)$, the induction closes and $T(n) = O(n)$.`, `The step must reproduce the guess with the same constant d. Here it gives d + ${c}, and the constant would grow at every one of the lg n levels.`],
    [`The leak of ${c}n per level over $\\log_{${b}} n$ levels is the true answer: $T(n) = \\Theta(n \\lg n)$, and the claim is false.`],
  ], ['Induction cannot be used on recurrences with more than one subproblem.', 'The base case T(1) was not checked, and that alone sinks the argument.'], { moral: 'In a substitution proof the O may only appear at the very end. Inside the induction the constant is fixed.' }, 'One line of this argument may be wrong. Find the first that does not follow, and say why.'); };
const lower = (r) => { const b = pick(r, [2, 3, 4]), a = b * b, c = int(r, 1, 40) * (b - 1), e0 = c / (b - 1), e = e0 + int(r, 1, 3);
  return flawed(r, `If $T(n) = ${a}T(n/${b}) + ${c}n$ then $T(n) = O(n^2)$.`, [
    [`The plain guess $T(n) \\le dn^2$ gives $T(n) \\le ${a} \\cdot d(n/${b})^2 + ${c}n = dn^2 + ${c}n$, which is not $\\le dn^2$. So strengthen the guess.`],
    [`Guess $T(n) \\le dn^2 - ${e}n$, and assume it for all sizes below n.`],
    [`Then $T(n) \\le ${a}\\left(d(n/${b})^2 - ${e}n/${b}\\right) + ${c}n = dn^2 - ${b * e}n + ${c}n$.`, `Then $T(n) \\le ${a}\\left(d(n/${b})^2 - ${e}n/${b}\\right) + ${c}n = dn^2 - ${e}n + ${c}n$.`, `Each of the ${a} subproblems gives back ${e}n/${b}, so together they subtract ${a} · ${e}n/${b} = ${b * e}n, not ${e}n.`],
    [`This is at most $dn^2 - ${e}n$ exactly when $${b * e}n - ${c}n \\ge ${e}n$, that is when $${(b - 1) * e} \\ge ${c}$, which is true.`, `This is at most $dn^2 - ${e}n$ exactly when $${b * e}n - ${c}n \\le ${e}n$, that is when $${(b - 1) * e} \\le ${c}$, which is true.`, `To stay below the guess, what is subtracted must be at least ${e}n: the inequality runs the other way.`],
    [`So $T(n) \\le dn^2 - ${e}n \\le dn^2$, with d chosen large enough for the base case: $T(n) = O(n^2)$.`, `So $T(n) \\le dn^2 - ${e}n$, and since the subtracted term can be dropped only if it is small, $T(n) = O(n^2 - n)$, which is weaker than $O(n^2)$.`, 'Subtracting a positive term only lowers the bound, so dn² − en ≤ dn². And O(n² − n) is the same set as O(n²).'],
  ], ['A stronger guess is harder to prove, so strengthening it cannot help.', `The guess must use the same coefficient ${c} as the recurrence.`], { moral: 'A stronger hypothesis is also a stronger assumption about the subproblems. Subtracting a lower-order term lets the induction pay for the extra work.' }); };

// ---------- 5. Arguments about expectation.
const hires = (r) => { const n = int(r, 12, 90), a = int(r, 3, n - 5), b = a + int(r, 2, 4);
  return flawed(r, `${n} candidates arrive in uniformly random order, and each is hired if better than all before. The expected number hired among positions ${a} to ${b} is $${range(a, b).map((i) => `\\frac{1}{${i}}`).join(' + ')}$.`, [
    ['Let $X_i = 1$ if the candidate in position i is hired, and 0 otherwise. The number hired in the range is the sum of these.'],
    ['Candidate i is hired exactly when they are the best of the first i.', `Candidate i is hired exactly when they are the best of all ${n}.`, 'Hiring compares a candidate only with those seen so far. Being the best overall is a much rarer event.'],
    ['Each of the first i is equally likely to be the best of them, so $E[X_i] = \\Pr[X_i = 1] = 1/i$.', `Each of the ${n} candidates is equally likely to stand in position i, so $E[X_i] = \\Pr[X_i = 1] = 1/${n}$.`, 'The symmetry that matters is among the first i candidates: each is equally likely to be the best of those i.'],
    [`By linearity, $E\\left[\\sum_{i=${a}}^{${b}} X_i\\right] = \\sum_{i=${a}}^{${b}} \\frac{1}{i} = H_{${b}} - H_{${a - 1}}$.`, `By linearity, $E\\left[\\sum_{i=${a}}^{${b}} X_i\\right] = \\sum_{i=${a}}^{${b}} \\frac{1}{i} = H_{${b}} - H_{${a}}$.`, `The sum from ${a} to ${b} includes the term 1/${a}, so it is H_${b} − H_${a - 1}.`],
  ], ['Linearity of expectation needs the indicators to be independent, which was not shown.', 'An indicator has expectation 1/2 when nothing else is known.'], { moral: 'One indicator per place the event can happen, the probability of each by symmetry, then add.' }); };
const product = (r) => { const m = int(r, 4, 20), m2 = int(r, 4, 20), mean = (m + 1) / 2, mean2 = (m2 + 1) / 2, ex2 = ((m + 1) * (2 * m + 1)) / 6;
  return flawed(r, `A fair ${m}-sided die shows X and a fair ${m2}-sided die shows Y, with faces numbered from 1. Let S = X + Y. Then $E[S] = ${mean + mean2}$ and $E[XS] = ${f2(ex2 + mean * mean2)}$.`, [
    [`$E[X] = (1 + ${m})/2 = ${mean}$ and $E[Y] = (1 + ${m2})/2 = ${mean2}$.`],
    [`By linearity, $E[S] = E[X] + E[Y] = ${mean + mean2}$.`, `Since X and Y are independent, $E[S] = E[X] \\cdot E[Y] = ${mean * mean2}$.`, 'S is a sum, so its expectation is the sum of the expectations. Multiplying is for products.'],
    ['$XS = X(X + Y) = X^2 + XY$, so $E[XS] = E[X^2] + E[XY]$ by linearity.', `$E[XS] = E[X] \\cdot E[S] = ${mean} \\times ${mean + mean2} = ${mean * (mean + mean2)}$.`, 'X and S are not independent: a high first roll makes a high sum more likely. Expectation does not factor over dependent variables.'],
    [`X and Y are independent, so $E[XY] = E[X]E[Y] = ${mean * mean2}$.`, `$E[XY] = E[X] + E[Y] = ${mean + mean2}$ by linearity.`, 'Linearity is for sums. For the product of the two independent rolls the expectations multiply.'],
    [`$E[X^2] = \\frac{1}{${m}}(1 + 4 + \\cdots + ${m * m}) = ${f2(ex2)}$, so $E[XS] = ${f2(ex2)} + ${mean * mean2} = ${f2(ex2 + mean * mean2)}$.`, `$E[X^2] = E[X]^2 = ${mean * mean}$, so $E[XS] = ${mean * mean} + ${mean * mean2} = ${mean * mean + mean * mean2}$.`, 'X is not independent of itself. E[X²] exceeds E[X]² by the variance of X.'],
  ], ['Linearity fails here because the two dice are rolled at the same time.', 'E[XS] has no meaning when S depends on X.'], { moral: 'Sums always split. Products split only for independent variables.' }); };

export default [
  [1, 'What an algorithm really is',
    S('break-it', 'Find the input that breaks it', '1',
      [1300, 75, (r) => { const k = int(r, 0, 2), B = SECOND[k]; return breaker(r, 'The code is meant to return the second largest of n distinct positive keys.', B.lines, (q) => some(q, 5, 1, 30), B.run, second, L, B.why); }],
      [1650, 110, (r) => { const k = int(r, 0, 3), n = int(r, 6, 8), A = up(some(r, n, 1, 60)), absent = range(0, 61).filter((x) => !A.includes(x)), cands = shuffle(r, [...A, ...sample(r, absent, 6)]), truth = (v) => (A.includes(v) ? A.indexOf(v) + 1 : 'NIL'), bad = cands.filter((v) => String(bsRun(k, A, v)) !== String(truth(v))), good = cands.filter((v) => String(bsRun(k, A, v)) === String(truth(v))); if (!bad.length || good.length < 3) return null; const v = bad[0], out = bsRun(k, A, v);
        return pickOf(r, `This Binary-Search should return the index of v in the sorted array A = ${L(A)}, with n = ${n}, or NIL if v is absent. For which target v does it go wrong: a wrong result, or a loop that never ends?`, v, good.slice(0, 3), [BS[k].why, `v = ${v}: it ${out === 'never stops' ? 'never stops' : `returns ${out}`}, but the right result is ${truth(v)}.`, 'The other three targets come out right. One changed line is enough, and most inputs never show it.'], { ...code(bsLines(k)), data: { A, k } }); }]),
    S('invariant-proofs', 'Proofs by loop invariant', '1.1',
      [1500, 90, (r) => pick(r, [sumProof, maxProof, findProof])(r)]),
  ],
  [2, 'Insertion sort and loop invariants',
    S('stable-and-merge', 'Equal keys, and merging', '2',
      [1350, 70, (r) => { const n = int(r, 6, 8), vals = some(r, int(r, 3, 4), 1, 9), A = Array.from({ length: n }, () => pick(r, vals)), inv = (ok) => sum(A.map((x, i) => A.slice(0, i).filter((y) => ok(y, x)).length)), strict = inv((y, x) => y > x), loose = inv((y, x) => y >= x); if (loose - strict < 2 || !strict) return null;
        return nums(`Insertion sort shifts A[i] one place right while A[i] > key. A careless version tests A[i] ≥ key instead. On A = ${L(A)}, how many shifts does each version make in total?`, [['With >', strict], ['With ≥', loose]], ['With > a key moves past exactly the earlier elements that are larger: one shift per inversion.', `Inversions, key by key: ${A.map((x, i) => A.slice(0, i).filter((y) => y > x).length).join(' + ')} = ${strict}.`, `With ≥ it also moves past earlier elements equal to it: ${loose - strict} pairs of equal keys, so ${loose} shifts.`, 'Both versions sort. But the second carries each key in front of its equals, so it is no longer stable, and it does extra work for it.'], { data: { A } }); }],
      [1500, 80, (r) => { const m = int(r, 3, 6), n = int(r, 3, 6), all = up(some(r, m + n, 1, 60)), A = up(sample(r, all, m)), B = all.filter((x) => !A.includes(x)), last = Math.max(...all), other = A.includes(last) ? B : A, left = (A.includes(last) ? A : B).filter((x) => x > Math.max(...other)).length, v = m + n - left; if (left < 2) return null;
        return num(`Merge compares the two front elements, moves the smaller to the output, and when one list is empty copies the rest of the other without comparing. How many comparisons does it make on ${L(A)} and ${L(B)}?`, v, ['Every comparison sends exactly one element to the output, so count the elements that leave by comparison.', `The list ${L(other)} runs out first, once its largest element ${Math.max(...other)} is out.`, `At that moment ${left} elements of the other list are still waiting (those above ${Math.max(...other)}), and they are copied free.`, `Comparisons: ${m + n} − ${left} = ${v}. The worst case leaves only one element over: m + n − 1.`], { data: { A, B } }); }],
      [1850, 110, (r) => sortProof(r)]),
  ],
  [3, 'The growth of functions',
    S('compare-growth', 'Which grows faster', '3',
      [1300, 40, (r) => versus(r, PLAIN, true)],
      [1700, 60, (r) => versus(r, DISGUISED, r() < 0.6)]),
    S('bound-claims', 'What a bound does and does not say', '3.1',
      [1500, 60, (r) => { const N = ['\\lg n', 'n', 'n^2', 'n^3'], l = int(r, 0, 2), h = int(r, l + 1, 3), known = pick(r, ['exact', 'exact', 'exact', 'range', 'upper', 'lower']), same = ['exact', 'range'].includes(known) && r() < 0.35, X = pick(r, ['T', 'W', 'B']), one = pick(r, [l, h]), from = same ? one : l, to = same ? one : h;
        const c1 = int(r, 2, 9), c2 = c1 + int(r, 1, 7), lo = `$${c1}${N[from]}$`, hi = `$${c2}${N[to]}${to ? ` + ${int(r, 2, 9)}${N[to - 1]}` : ''}$`, th = (a) => `$${X}(n) = \\Theta(${N[a]})$`, both = `$${X}(n) = O(${N[h]})$ and $${X}(n) = \\Omega(${N[l]})$`, up_ = `$${X}(n) = O(${N[h]})$, and no lower bound follows`, down = `$${X}(n) = \\Omega(${N[l]})$, and no upper bound follows`;
        const low = known === 'exact' && X === 'W' ? to : from, high = known === 'exact' && X === 'B' ? from : to, right = known === 'upper' ? up_ : known === 'lower' ? down : low === high ? th(low) : both, all = [th(l), th(h), both, up_, down];
        const fact = { exact: `takes exactly ${lo} steps in the best case and exactly ${hi} steps in the worst case.`, range: `takes at least ${lo} and at most ${hi} steps on every input. Nothing more is known.`, upper: `takes at most ${hi} steps on every input. Nothing more is known.`, lower: `takes at least ${lo} steps on every input. Nothing more is known.` }[known];
        return pickOf(r, `On inputs of size n an algorithm ${fact} Which is a correct statement about ${{ T: 'its running time T(n) on an arbitrary input of size n', W: 'its worst-case running time W(n)', B: 'its best-case running time B(n)' }[X]}, and the strongest of these?`, right, all.filter((o) => o !== right), [known === 'exact' ? (X === 'T' ? 'On an arbitrary input the time lies anywhere between the best and the worst case.' : `The ${X === 'W' ? 'worst' : 'best'} case is one definite function of n, here given exactly. So it has a tight Θ.`) : 'What holds on every input holds for the best case, the worst case and everything between.', right === up_ ? 'The fact is a ceiling. It gives O, and it does not say that any input really takes that long.' : right === down ? 'The fact is a floor. It gives Ω, and some inputs may take far longer.' : low === high ? `Floor and ceiling are both of order $${N[low]}$, so Θ is right.` : `The ceiling is $O(${N[h]})$, the floor is $\\Omega(${N[l]})$. They differ, so no Θ follows.`, 'Which input you analyse (worst, best) and which direction you bound (O, Ω) are two separate choices.'], { data: { known, X, l, h } }); }],
      [1800, 100, (r) => { const a = int(r, 5, 12), k = int(r, 2, a - 2), N = int(r, 2, 30), b = k * N, c1 = a - k; if (c1 === k || Math.ceil(b / c1) === N) return null;
        return flawed(r, `$f(n) = ${a}n^2 - ${b}n$ is $\\Theta(n^2)$.`, [
          [`Upper bound: $-${b}n \\le 0$ for $n \\ge 1$, so $f(n) \\le ${a}n^2$. Take $c_2 = ${a}$.`, `Upper bound: $-${b}n \\le 0$ for $n \\ge 1$, so $f(n) \\le ${c1}n^2$. Take $c_2 = ${c1}$.`, `Dropping a negative term leaves ${a}n². Nothing has been shown that brings the constant down to ${c1}.`],
          [`Lower bound: we want $${a}n^2 - ${b}n \\ge ${c1}n^2$, which is the same as $${k}n^2 \\ge ${b}n$.`, `Lower bound: we want $${a}n^2 - ${b}n \\ge ${c1}n^2$, which is the same as $${c1}n^2 \\ge ${b}n$.`, `Subtract ${c1}n² from both sides: what is left over, ${k}n², has to pay for the ${b}n.`],
          [`That holds exactly when $n \\ge ${N}$.`, `That holds for every $n \\ge 1$.`, `Divide ${k}n² ≥ ${b}n by ${k}n: it needs n ≥ ${N}. At n = 1 it fails.`],
          [`So $${c1}n^2 \\le f(n) \\le ${a}n^2$ for all $n \\ge n_0 = ${N}$, which is the definition with $c_1 = ${c1}$, $c_2 = ${a}$.`, `So $${c1}n^2 \\le f(n) \\le ${a}n^2$ for all $n \\ge n_0 = 1$, which is the definition with $c_1 = ${c1}$, $c_2 = ${a}$.`, `The lower bound was shown only from n = ${N} on. One n₀ has to serve both bounds, so it must be at least ${N}.`],
        ], ['Θ needs the same constant on both sides.', 'A polynomial with a negative coefficient cannot be Θ of its top term.'], { moral: 'For the lower bound, give away part of the leading term to pay for the negative one, and let n₀ be as large as that needs.' }); }]),
  ],
  [4, 'Divide and conquer, and the master theorem',
    S('substitution', 'The substitution method', '4.1',
      [1550, 80, (r) => { const b = pick(r, [2, 3, 4, 5]), e = pick(r, [1, 2, 2, 3]), B = b ** e, a = int(r, 1, B - 1), g = B - a, c = int(r, 1, 90), d = (c * B) / g, pn = e === 1 ? 'n' : `n^${e}`; if (d !== Math.round(d)) return null;
        return num(`To prove $T(n) \\le d${pn}$ for $T(n) = ${a > 1 ? a : ''}T(n/${b}) + ${c}${pn}$ by substitution, assume the bound for n/${b} and substitute. What is the smallest d for which the inductive step goes through?`, d, [`Substitute: $T(n) \\le ${a > 1 ? `${a} \\cdot ` : ''}d(n/${b})${e > 1 ? `^${e}` : ''} + ${c}${pn} = \\left(\\frac{${a}}{${B}}d + ${c}\\right)${pn}$.`, `For the step we need this to be at most $d${pn}$ with the same d: $\\frac{${a}}{${B}}d + ${c} \\le d$.`, `So $d\\left(1 - \\frac{${a}}{${B}}\\right) \\ge ${c}$, that is $d \\ge ${c} \\cdot \\frac{${B}}{${g}} = ${d}$.`, `The subproblems return only ${a}/${B} of the bound, which leaves room for the extra $${c}${pn}$. That room is what "the root dominates" means.`], { data: { a, b, c, e } }); }],
      [1850, 110, (r) => (r() < 0.5 ? leak(r) : lower(r))]),
    S('uneven-trees', 'Uneven recursion trees', '4.6',
      [1900, 120, (r) => { const a = pick(r, [2, 3, 4, 5, 6, 8, 10]), b = pick(r, [2, 3, 4, 5, 6, 8, 10]), p = int(r, 1, 3), q = int(r, 1, 3), k = int(r, 1, 30), rho = p / a + q / b; if (rho >= 0.95 || a === b || a > b) return null; const c = k / (1 - rho);
        return nums(`$T(n) = ${p > 1 ? p : ''}T(n/${a}) + ${q > 1 ? q : ''}T(n/${b}) + ${k > 1 ? k : ''}n$. In the recursion tree, the costs on each level add up to the level above times a fixed ratio. What is that ratio, and what does $T(n)/n$ tend to? Give both to 2 decimal places.`, [['Ratio', rho, 0.006], ['$T(n)/n$', c, 0.02]], [`A node of size m costs ${k > 1 ? k : ''}m and has children of total size $${p > 1 ? p : ''}m/${a} + ${q > 1 ? q : ''}m/${b} = ${f2(rho, 3)}m$.`, `So each level costs ${f2(rho, 3)} times the one above: a falling geometric series starting at ${k > 1 ? k : ''}n.`, `Its sum is $${k > 1 ? k : ''}n/(1 - ${f2(rho, 3)}) = ${f2(c)}n$, so T(n) = Θ(n).`, 'The master theorem does not apply to unequal pieces, but the tree does. When the sizes add up to less than n, the root dominates; when they add up to exactly n, every level costs the same and a lg n appears.'], { data: { a, b, p, q, k } }); }]),
  ],
  [5, 'Probability and randomised algorithms',
    S('bad-shuffle', 'Why the careless shuffle is unfair', '5.1',
      [1450, 90, (r) => { const A = sample(r, 'BCDEFGHJKLMNPQRSTUVWXYZ'.split(''), 3), target = shuffle(r, A), it = int(r, 0, 2), to = int(r, 0, 2); let naive = 0, right = 0, lands = 0; for (let x = 0; x < 27; x++) { const a = [...A], js = [x % 3, Math.floor(x / 3) % 3, Math.floor(x / 9)]; js.forEach((j, i) => { [a[i], a[j]] = [a[j], a[i]]; }); if (a.join() === target.join()) naive++; if (a[to] === A[it]) lands++; } if (lands === 9 && r() < 0.65) return null; for (let j1 = 0; j1 < 3; j1++) for (let j2 = 1; j2 < 3; j2++) { const a = [...A]; [a[0], a[j1]] = [a[j1], a[0]]; [a[1], a[j2]] = [a[j2], a[1]]; if (a.join() === target.join()) right++; }
        return nums(`Start from [${A.join(', ')}]. The careless shuffle does, for i = 1, 2, 3: swap A[i] with A[Random(1, 3)]. Randomize-In-Place swaps A[i] with A[Random(i, 3)]. For each, how many of its equally likely runs end at [${target.join(', ')}]? And in how many of the 27 careless runs does ${A[it]} end in place ${to + 1}?`, [['Careless, of 27', naive], ['In place, of 6', right], [`${A[it]} in place ${to + 1}, of 27`, lands]], ['The careless version makes 3 choices from 3 values: 27 equally likely runs. Follow each to its final order.', `${naive} of the 27 end at [${target.join(', ')}], so its probability is ${naive}/27, not 1/6.`, 'In place, the choices are from 3, 2 and 1 values: 6 runs, and each permutation is reached by exactly one.', `Follow only ${A[it]} through the three careless swaps: it is in place ${to + 1} after ${lands} of the 27 runs. A fair shuffle would need 9.`, '27 runs cannot be shared equally among 6 orders because 6 does not divide 27. In general n! does not divide nⁿ for n ≥ 3.'], { data: { A, target } }); }]),
    S('expectation-arguments', 'Arguments about expectation', '5',
      [1700, 100, (r) => (r() < 0.55 ? hires(r) : product(r))],
      [1850, 90, (r) => { const n = int(r, 20, 99), a = int(r, 2, n - 6), b = a + int(r, 2, 5), p = pick(r, [1, 2]), c = int(r, 1, 9), v = c * sum(range(a, b).map((i) => i ** (p - 1)));
        return num(`${n} distinct numbers are scanned in uniformly random order, keeping a running maximum. An update of the maximum at position i costs $${c > 1 ? c : ''}i${p > 1 ? '^2' : ''}$. What is the expected total cost of the updates made at positions ${a} to ${b}?`, v, ['Let $X_i$ indicate an update at position i. Position i holds the largest of the first i numbers with probability 1/i.', `The cost at position i is the fixed number $${c > 1 ? c : ''}i${p > 1 ? '^2' : ''}$ times $X_i$, and a constant comes out of an expectation: $${c > 1 ? c : ''}i${p > 1 ? '^2' : ''} \\cdot \\frac{1}{i} = ${c > 1 ? c : ''}${p > 1 ? 'i' : p === 1 && c === 1 ? '1' : ''}$.`, `Add for i = ${a} to ${b}: ${range(a, b).map((i) => c * i ** (p - 1)).join(' + ')} = ${v}.`, 'The weight i multiplies the indicator, not another random variable, so no independence is needed.'], { data: { a, b, p, c } }); }]),
  ],
];
