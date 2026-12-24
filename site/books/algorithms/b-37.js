// Chapter 37: sums. Reading the sign, folding and induction, first or last term, harmonic blocks, telescopes, areas, unrolled recurrences.
import { PUT, S, code, comma, flawed, gcd, int, mark, neg, nums, oneOf, pick, proof, range, round, sample, sum, table, tc } from './b-lib.js';

const f2 = (x, d = 2) => neg(round(x, d)), cf = (a) => (a === 1 ? '' : a === -1 ? '-' : a), tail = (b) => (b === 0 ? '' : b < 0 ? ` - ${-b}` : ` + ${b}`), Sg = (a, b, t, v = 'k') => `\\sum_{${v}=${a}}^{${b}} ${t}`;

// ---------- What the sign says
const three = (r) => { const a = int(r, 2, 40), b = a + int(r, 5, 60), c = int(r, 2, 19), m = int(r, 4, 40), e = int(r, 1, 3);
  return nums(`What are these three sums? $A = ${Sg(a, b, c)}$, $B = ${Sg(b, a, 'k')}$ and $C = ${Sg(-m, m + e, 'k')}$.`, [['A', c * (b - a + 1)], ['B', 0], ['C', sum(range(m + 1, m + e))]], [`A: from ${a} to ${b} there are ${b} − ${a} + 1 = ${b - a + 1} terms, and each is ${c}. So ${c * (b - a + 1)}.`, `B: the upper limit ${a} is below the lower limit ${b}. So there is no term at all, and an empty sum is 0.`, `C: −${m} to ${m} cancel in pairs. Left over: ${range(m + 1, m + e).join(' + ')} = ${sum(range(m + 1, m + e))}.`]); };
const reindex = (r) => { const a = int(r, 2, 30), n = int(r, 5, 60), c = int(r, 2, 9), d = int(r, -20, 20), w = pick(r, [0, 1]); if (!d) return null;
  return nums(`The same sum is written with another counter: $${Sg(a, a + n, `(${c}k${tail(d)})`)} = ${Sg(w, 'M', `(${c}j + e)`, 'j')}$. What are M and e?`, [['M', n + w], ['e', c * (a - w) + d]], [`For the first term, k = ${a} and j = ${w}. So k = j + ${a - w}.`, `For the last term, k = ${a + n}. So M = ${a + n} − ${a - w} = ${n + w}. Both sums have ${n + 1} terms.`, `${c}(j + ${a - w})${tail(d).replace('-', '−')} = ${c}j${tail(c * (a - w) + d).replace('-', '−')}.`]); };
const piecesOf = (r) => { const m = int(r, 3, 20), n = m + int(r, 4, 30), A = int(r, 20, 400), B = A + int(r, 20, 400), p = int(r, 2, 9), q = int(r, 2, 12), v = p * (B - A) - q * (n - m);
  return nums(`About some numbers $a_1, a_2, …$ one only knows $${Sg(1, m, 'a_k')} = ${A}$ and $${Sg(1, n, 'a_k')} = ${B}$. What is $${Sg(m + 1, n, `(${p}a_k - ${q})`)}$? And what is $${Sg(1, m, '(a_k + 2k)')}$?`, [['First', v], ['Second', A + m * (m + 1)]], [`The terms from ${m + 1} to ${n} add up to ${B} − ${A} = ${B - A}.`, `There are ${n - m} of them. So ${p} · ${B - A} − ${q} · ${n - m} = ${f2(v)}.`, `The second one splits: ${A} + 2(1 + 2 + … + ${m}) = ${A} + ${m * (m + 1)} = ${A + m * (m + 1)}.`, 'So one can split sums and pull out factors, but a constant counts once per term.']); };
const sigmaFacts = (r) => { const c = int(r, 2, 9), m = int(r, 3, 9), z = [int(r, 2, 9), int(r, 3, 12), int(r, 2, 9), int(r, 2, 9), int(r, 2, 9)];
  return mark(r, 'Tap the lines that hold for all numbers $a_k$ and $b_k$, and for each n that is large enough.', [
    [`$${Sg(1, 'n', `(a_k + ${c})`)} = ${Sg(1, 'n', 'a_k')} + ${c}n$`, true, 'The constant counts once for each of the n terms.'], [`$${Sg(1, 'n', `${z[0]}a_k`)} = ${z[0]}${Sg(1, 'n', 'a_k')}$`, true, 'A factor common to all terms comes out.'], [`$${Sg(m, 'n', '1')} = n - ${m - 1}$`, true, `From ${m} to n there are n − ${m} + 1 terms.`], [`$${Sg(0, `n-${z[1]}`, `a_{k+${z[1]}}`)} = ${Sg(z[1], 'n', 'a_k')}$`, true, 'The same terms, counted from another start.'], [`$${Sg(1, 'n', '(a_k - a_{n+1-k})')} = 0$`, true, 'The second part is the same sum from back to front.'],
    [`$${Sg(1, 'n', `(a_k + ${c})`)} = ${Sg(1, 'n', 'a_k')} + ${c}$`, false, 'The constant is added n times, not once.'], [`$${Sg(1, 'n', 'a_k b_k')} = ${Sg(1, 'n', 'a_k')} · ${Sg(1, 'n', 'b_k')}$`.replace(/·/g, '\\cdot'), false, 'The product of the sums contains each a with each b.'], [`$${Sg(m, 'n', '1')} = n - ${m}$`, false, `From ${m} to n there are n − ${m} + 1 terms.`], [`$${Sg(1, 'n', `a_k^${z[2] > 5 ? 3 : 2}`)} = \\left(${Sg(1, 'n', 'a_k')}\\right)^${z[2] > 5 ? 3 : 2}$`, false, 'The power of a sum has mixed terms as well.'], [`$${Sg(1, 'n', `a_{k+${z[3]}}`)} = ${Sg(1, 'n', 'a_k')} + ${z[3]}n$`, false, 'The index is shifted here, not the value.'], [`$${Sg(1, 'n', `k a_k`)} = k${Sg(1, 'n', 'a_k')}$`, false, 'The counter k has no meaning outside of its sum.'],
  ], null); };

// ---------- Fold it, or climb it step by step
const loops = (r) => { const n = int(r, 12, 90), d = int(r, 0, 5), w = int(r, 0, 2), L = [['for j = 1 to i', (i) => i, (i) => i * (i + 1) / 2, 'i'], [`for j = i to n`, (i) => n - i + 1, (i) => (n * (n + 1) - i * (i - 1)) / 2, 'n − i + 1'], ['for j = i + 1 to n', (i) => n - i, (i) => (n * (n + 1) - i * (i + 1)) / 2, 'n − i']][w], cnt = sum(range(1, n).map(L[1])), out = sum(range(1, n).map(L[2])) + d * cnt, add = d ? `j + ${d}` : 'j';
  return nums(`The program runs with n = ${n}. How many times does the last line run? What is t at the end?`, [['Times', cnt], ['t', out]], [`For a fixed i the last line runs ${L[3]} times.`, `Added up: a sum of the whole numbers up to ${w === 2 ? n - 1 : n}. That is ${w === 2 ? `${n - 1} · ${n}` : `${n} · ${n + 1}`} / 2 = ${comma(cnt)}.`, w === 0 ? `The inner sums of j are i(i + 1)/2. Added up: ${n} · ${n + 1} · ${n + 2} / 6 = ${comma(out - d * cnt)}.` : `Each j is added ${w === 1 ? 'j' : 'j − 1'} times, once for each i ${w === 1 ? 'up to j' : 'below j'}. So the sum of ${w === 1 ? 'j²' : 'j(j − 1)'}: ${comma(out - d * cnt)}.`, ...(d ? [`And ${d} is added ${comma(cnt)} times: ${comma(out)} in all.`] : ['The value grows like n³, the time only like n².'])], code(['t = 0', 'for i = 1 to n', `  ${L[0]}`, `    t = t + ${add}`])); };
const leading = (r) => { const p = int(r, 1, 5), q = int(r, 0, p - 1), k = int(r, 1, 6), a = k * (p + 1), b = int(r, 2, 90), m = pick(r, [2, 3, 10]), pow = (x, e) => (e === 0 ? '' : e === 1 ? x : `${x}^${e}`);
  return nums(`For large n, $${Sg(1, 'n', `(${a}${pow('k', p)} + ${b}${pow('k', q)})`)}$ is about $c · n^e$. What are c and e? And about how many times as large does the sum get if n gets ${m} times as large?`.replace('·', '\\cdot'), [['c', k], ['e', p + 1], ['Times', m ** (p + 1)]], [`Only the highest power counts. The sum of $${pow('k', p)}$ is about $n^${p + 1}/${p + 1}$, like the area under the curve.`, `So c = ${a} / ${p + 1} = ${k} and e = ${p + 1}.`, `With n ${m} times as large, that is ${m}^${p + 1} = ${comma(m ** (p + 1))} times as much.`.replace(/(\d+)\^(\d)/, '$$$1^$2$$'), `The part with ${b}${q ? `$${pow('k', q)}$` : ''} only grows like $${pow('n', q + 1)}$.`]); };
const climb = (r) => { const c = int(r, 2, 900);
  return proof(PUT, `The sum of ${c}k for k from 1 to n is ${c}n(n + 1)/2, for each n from 0 on.`, [
    ['For n = 0 there is no term. Both sides are 0.', []],
    ['Suppose the formula holds for some n.', []],
    [`The sum up to n + 1 has one more term. So it is ${c}n(n + 1)/2 + ${c}(n + 1).`, [1]],
    [`Pull out ${c}(n + 1): this is ${c}(n + 1)(n + 2)/2.`, [2]],
    ['That is the formula with n + 1 in place of n. So it holds for all n, one after the other.', [0, 3]],
  ], ['Induction builds the sum like a loop: one term at a time.', 'Adding the last term and tidying up is all there is to it.'], { data: { c } }); };
const foldIt = (r) => { const a = int(r, 2, 60), d = int(r, 2, 30);
  return proof(PUT, `The sum of m numbers that start at ${a} and grow by ${d} each time is m times the average of the first and the last one.`, [
    ['Write the sum once forwards, and below it once backwards.', []],
    [`From one column to the next, the upper number grows by ${d} and the lower one falls by ${d}.`, [0]],
    ['So all columns have the same sum, namely that of the first column: first plus last.', [1]],
    ['There are m columns. So both rows together give m times first plus last.', [2]],
    ['Both rows are the same sum. So one row is half of it.', [3]],
  ], ['Write it down twice, the second time from the back.', 'It holds whatever the step is, as long as it stays the same.'], { data: { a, d } }); };
const squares = (r) => { const c = int(r, 2, 900);
  return proof(PUT, `The sum of ${c}k² for k from 1 to n is ${c}n(n + 1)(2n + 1)/6.`, [
    ['For n = 0 the sum is empty, and the formula gives 0 as well.', []],
    ['Let n be a number for which the formula holds.', []],
    [`Add the term ${c}(n + 1)². Pull out ${c}(n + 1)/6: what remains is n(2n + 1) + 6(n + 1).`, [1]],
    ['That is 2n² + 7n + 6 = (n + 2)(2n + 3).', [2]],
    [`So the sum up to n + 1 is ${c}(n + 1)(n + 2)(2n + 3)/6, the formula for n + 1. So it holds for all n.`, [0, 3]],
  ], ['The same climb as for the plain numbers, only with more to tidy up.', 'What helps: the formula tells you which factors must come out.'], { data: { c } }); };
const climbFlaw = (r) => { const c = int(r, 1, 900), v = int(r, 0, 1), F = `n² + ${c === 1 ? '' : c}n`;
  return flawed(r, `The sum of 2k − 1 + ${c} for k from 1 to n is ${F}.`, [
    ['For n = 0 the sum has no term. So it is 0, and the formula gives 0 as well.', `For n = 0 the sum has the term for k = 0. So it is ${c - 1}, but that is only a constant.`, 'The counter starts at 1. With an upper limit of 0 there is no term.'],
    ['Suppose the formula holds for one n. We show it for n + 1.', 'Suppose the formula holds for all n. We show it for n + 1.', 'That would assume what is to be shown.'],
    [`The next term, for k = n + 1, is 2(n + 1) − 1 + ${c} = 2n + 1 + ${c}.`, `The next term, for k = n + 1, is 2n − 1 + ${c} + 1 = 2n + ${c}.`, 'With k one larger, 2k grows by 2.'],
    [`So the sum up to n + 1 is ${F} + 2n + 1 + ${c}.`],
    [`That is (n + 1)² + ${c === 1 ? '' : c}(n + 1), the formula for n + 1.`],
  ], ['The formula has to be checked for large n as well.', 'Odd numbers can’t be added up by a formula.'], { data: { c, v } }); };

// ---------- First term or last term
const doubling = (r) => { const c = int(r, 1, 30), g = pick(r, [2, 2, 3]), j = int(r, 4, g === 2 ? 11 : 6), full = c * g ** j, n = int(r, c * g ** (j - 1) + 1, full), copies = (c * (g ** j - 1)) / (g - 1);
  return nums(`A table starts with ${c} ${c === 1 ? 'place' : 'places'}. Whenever it is full and another element comes, a table ${g === 2 ? 'twice' : 'three times'} as large is made, and all elements are copied. ${comma(n)} elements are added. How many places does the table have at the end? How many copies were made in all?`, [['Places', full], ['Copies', copies]], [`The sizes: ${range(0, 3).map((i) => c * g ** i).join(', ')}, … up to ${comma(full)}, the first that is at least ${comma(n)}.`, `Each of the full tables was copied: ${range(0, 2).map((i) => c * g ** i).join(' + ')} + … + ${comma(c * g ** (j - 1))}.`, g === 2 ? `That is ${comma(full)} − ${c} = ${comma(copies)}.` : `That is (${comma(full)} − ${c}) / 2 = ${comma(copies)}.`, `So ${f2(copies / n)} copies per element. The last copying makes up ${g === 2 ? 'about half' : 'about two thirds'} of all the work.`]); };
const shares = (r) => { const q = int(r, 3, 12), p = int(r, 1, q - 1), a = q - p, c = int(r, 2, 90) * a, e = int(r, 2, 90) * a; if (gcd(p, q) > 1 || q / a > 12) return null;
  return nums(`On the first level a recursion costs ${c}, and on each further level ${p}/${q} of the level before. How much can it cost in all, however many levels there are? And another recursion has costs that grow by the factor ${p === 1 ? q : `${q}/${p}`}, up to ${e} on the last level: how much in all, at most?`, [['Shrinking', (c * q) / a], ['Growing', (e * q) / a]], [`$${c}(1 + x + x^2 + …)$ with x = ${p}/${q} gives ${c} / (1 − ${p}/${q}) = ${c} · ${q} / ${a} = ${comma((c * q) / a)}.`, `Growing up to ${e}: read it from the end. Each level costs ${p}/${q} of the one after it. So again ${e} · ${q} / ${a} = ${comma((e * q) / a)}.`, 'So the largest level alone settles the total, up to a constant factor, whether it is the first or the last.']); };
const timesPower = (r) => { const x = pick(r, [2, 2, 3, 4]), n = int(r, 4, x === 2 ? 14 : x === 3 ? 9 : 7), c = int(r, 1, 40), d = int(r, 0, 9), G = (x ** (n + 1) - x) / (x - 1), K = (n * x ** (n + 1) - G) / (x - 1), v = c * K + d * G;
  return nums(`Let $S = ${Sg(1, n, `k · ${x}^k`)}$. Multiply S by ${x} and subtract S. What is ${x === 2 ? 'S' : `${x - 1}S`}? And what is $${Sg(1, n, `(${cf(c)}k${tail(d)}) · ${x}^k`)}$?`.replace(/·/g, '\\cdot'), [[x === 2 ? 'S' : `${x - 1}S`, (x - 1) * K], ['Second', v]], [`In ${x}S, the term with $${x}^k$ has the factor k − 1. So in ${x}S − S each power from ${x} to $${x}^{${n}}$ is left once, with a minus.`, `$${n} \\cdot ${x}^{${n + 1}}$ − (${x} + … + $${x}^{${n}}$) = ${comma(n * x ** (n + 1))} − ${comma(G)} = ${comma((x - 1) * K)}.`, `Then ${c} · ${comma(K)}${d ? ` + ${d} · ${comma(G)}` : ''} = ${comma(v)}.`]); };
const geoShift = (r) => { const x = int(r, 2, 990);
  return proof(PUT, `The sum S of all powers of ${x} from $${x}^0$ to $${x}^n$ is $(${x}^{n+1} - 1)/${x - 1}$.`.replace('/1$', '$'), [
    [`Multiply each term of S by ${x}. That gives the powers from $${x}^1$ to $${x}^{n+1}$, with the sum ${x}S.`, []],
    [`So both sums contain the powers from $${x}^1$ to $${x}^n$.`, [0]],
    [`In ${x}S − S these cancel. Left over is $${x}^{n+1} - 1$.`, [1]],
    [x === 2 ? 'And 2S − S is S itself.' : `So ${x - 1}S = $${x}^{n+1} - 1$. Divide by ${x - 1}.`, [2]],
  ], ['Make a shifted copy, and subtract.', 'One doesn’t need to know the result before, as with induction.'], { data: { x } }); };
const lastWins = (r) => { const x = int(r, 2, 60), c = int(r, 20, 900);
  return proof(PUT, `A recursion has ${c} levels. The costs grow by at least the factor ${x} from each level to the next. The last level costs L. Then all levels together cost less than ${f2(x / (x - 1), 4) === String(x / (x - 1)) ? '' : 'about '}${f2(x / (x - 1), 4)}L.`, [
    [`The level before the last costs at most L/${x}.`, []],
    [`So the level i places before the last costs at most $L/${x}^i$.`, [0]],
    [`So the sum is at most L times 1 + $1/${x}$ + $1/${x}^2$ + …, cut off somewhere.`, [1]],
    [`The endless sum is 1/(1 − 1/${x}) = ${x}/${x - 1}. Cut off, it is less.`, [2]],
  ], ['Start at the end and look back.', 'So one expensive level at the end pays for all the others.'], { data: { x, c } }); };
const whoWins = (r) => { const a = int(r, 2, 9), b = int(r, 2, 9), c = int(r, 3, 9), d = int(r, 2, 5), e = int(r, 2, 40), h = int(r, 2, 40);
  return mark(r, 'Tap the lines that are right, up to constant factors.', [
    [`$${Sg(0, 'n', `${a}^k`)} = \\Theta(${a}^n)$`, true, 'A growing geometric sum is like its last term.'], [`$${Sg(0, 'n', `(1/${b})^k`)} = \\Theta(1)$`, true, 'A shrinking geometric sum is like its first term.'], [`$${Sg(1, 'n', `k \\cdot ${c}^k`)} = \\Theta(n ${c}^n)$`, true, 'The last term alone is that large, and the ones before shrink quickly.'], [`$${Sg(1, 'n', `k^${d}`)} = \\Theta(n^${d + 1})$`, true, 'Here no term wins: about n terms of the same order.'], [`$${Sg(1, 'n', `(${e}k + ${h})`)} = \\Theta(n^2)$`, true, 'An arithmetic sum: n terms times the average.'], [`$${Sg(1, 'n', `k/${b}^k`)} = \\Theta(1)$`, true, 'The power shrinks faster than k grows.'],
    [`$${Sg(0, 'n', `${a}^k`)} = \\Theta(n ${a}^n)$`, false, 'Not all terms are as large as the last one. The sum is only a constant times it.'], [`$${Sg(0, 'n', `(1/${b})^k`)} = \\Theta(n)$`, false, 'It never passes a fixed bound.'], [`$${Sg(1, 'n', `k^${d}`)} = \\Theta(n^${d})$`, false, 'Half of the terms are of that size, so there is one more factor n.'], [`$${Sg(1, 'n', `(${e}k + ${h})`)} = \\Theta(n)$`, false, 'The terms grow with k, so the sum grows like n².'], [`$${Sg(1, 'n', `${c}^{n-k}`)} = \\Theta(1)$`, false, `The first term is already $${c}^{n-1}$.`], [`$${Sg(1, 'n', `k \\cdot ${c}^k`)} = \\Theta(n^2 ${c}^n)$`, false, 'The terms before the last one shrink quickly, so they add no factor n.'],
  ], null); };

// ---------- The harmonic sum
const blocks = (r) => { const c = int(r, 1, 60), m = int(r, 4, 20);
  return nums(`Put the terms of 1 + 1/2 + 1/3 + … after the 1 into blocks that end at 1/2, 1/4, 1/8 and so on. How many terms are in the block that ends at $1/2^{${m}}$? If one counts each term like the smallest of its block, what do the 1 and ${2 * c} blocks add up to? And how many terms does one need for ${Math.min(c + 1, 9)}, by this count?`, [['In the block', 2 ** (m - 1)], ['Sum', c + 1], ['Terms', 2 ** (2 * Math.min(c, 8))]], [`The block runs from $1/(2^{${m - 1}} + 1)$ to $1/2^{${m}}$: ${comma(2 ** (m - 1))} terms.`, `Each block has $2^{m-1}$ terms of at least $1/2^m$. So it adds at least 1/2. ${2 * c} blocks and the 1 give ${c + 1}.`, `For ${Math.min(c + 1, 9)} we need ${2 * Math.min(c, 8)} blocks, so n = $2^{${2 * Math.min(c, 8)}}$ = ${comma(4 ** Math.min(c, 8))}.`, 'It never stops growing, but each further 1 needs four times as many terms by this count.']); };
const sieve = (r) => { const n = int(r, 14, 36), s = int(r, 1, 3), a = int(r, 5, 60) * 1000, cnt = sum(range(s, n).map((i) => Math.floor(n / i))), est = a * (Math.log(a) + 0.5772 - 0.4228) - sum(range(1, s - 1).map((i) => a / i));
  return nums(`How many times does the last line run for n = ${n}? And about how many times for n = ${comma(a)}? (Use $H_n ≈ \\ln n + 0.577$. For a large n, rounding down takes off about 0.423n in all. An answer within 2% counts.)`, [[`n = ${n}`, cnt], [`n = ${comma(a)}`, Math.round(est), est * 0.02]], [`For each i it runs once for each multiple of i up to n: n/i times, rounded down.`, `n = ${n}: ${range(s, n).slice(0, 6).map((i) => Math.floor(n / i)).join(' + ')} + … = ${cnt}.`, `Without rounding it would be n(1/${s} + … + 1/n), here ${comma(a)} · ${f2(est / a + 0.4228, 3)}.`.replace('(1/1 +', '(1 +'), `Rounding down takes off 0.423 for each i, on average. That leaves ${comma(a)} · ${f2(est / a, 3)} ≈ ${comma(Math.round(est))}.`,'So two nested loops needn’t mean n². Here it is only n ln n.'], code([`for i = ${s} to n`, '  j = i', '  while j ≤ n', '    j = j + i'])); };
const quickPairs = (r) => { const n = int(r, 20, 400), g = int(r, 2, 19), i = int(r, 1, n - g);
  return nums(`Quicksort with random pivots sorts ${n} different numbers. Two of them are compared only if one of them is the first pivot among all numbers from the one to the other in sorted order. How likely is that for the numbers with the ranks ${i} and ${i + g}? How many pairs are ${g} ranks apart? How many comparisons do these pairs cause on average?`, [['Probability', 2 / (g + 1), 0.002], ['Pairs', n - g], ['Comparisons', (2 * (n - g)) / (g + 1), 0.05]], [`From rank ${i} to ${i + g} there are ${g + 1} numbers. Each is the first pivot with the same chance, and two of them count: 2/${g + 1} ≈ ${f2(2 / (g + 1), 3)}.`, `The lower rank runs from 1 to ${n - g}. So ${n - g} pairs.`, `${n - g} · 2/${g + 1} ≈ ${f2((2 * (n - g)) / (g + 1))}.`, 'Add this up over all gaps, and 1/2 + 1/3 + 1/4 + … appears. That is where the ln n of quicksort comes from.']); };
const grows = (r) => { const T = int(r, 2, 900);
  return proof(PUT, `The sum 1 + 1/2 + 1/3 + 1/4 + … gets larger than ${T}, if one takes enough terms.`, [
    ['After the 1, put the terms into blocks that end at 1/2, 1/4, 1/8, 1/16 and so on.', []],
    ['The block that ends at $1/2^m$ has $2^{m-1}$ terms.', [0]],
    ['The last term of a block is its smallest one.', [0]],
    ['So each block adds at least $2^{m-1}$ times $1/2^m$. That is 1/2.', [1, 2]],
    [`So ${2 * T} blocks add at least ${T}. With the 1 before them the sum is larger than ${T}.`, [3]],
  ], ['Each single term is small. So look at more and more of them at a time.', 'The terms get as small as you like, and yet the sum has no limit.'], { data: { T } }); };
const quickSum = (r) => { const n = int(r, 10, 90000);
  return proof(PUT, `Quicksort with random pivots makes on average less than 2nH comparisons for n = ${comma(n)} numbers, where H = 1 + 1/2 + … + 1/n.`, [
    ['The numbers with the ranks i and i + g are compared with the probability 2/(g + 1).', []],
    ['So the average number of comparisons is the sum of 2/(g + 1) over all pairs.', [0]],
    ['For a fixed i, g runs from 1 to n − i. So this part is at most 2(1/2 + 1/3 + … + 1/n).', [1]],
    ['That is less than 2H.', [2]],
    ['There are n values for i. So the whole sum is less than 2nH.', [3]],
  ], ['Fix the smaller number, and look at all gaps to the larger one.', 'So the n comes from the choice of i, and the ln n from the harmonic sum over the gaps.'], { data: { n } }); };

// ---------- Telescopes
const endsOnly = (r) => { const g = int(r, 1, 3), m = int(r, 5, 7), a = []; while (a.length < m + g) a.push(int(r, -30, 60)); const v = sum(range(0, m - 1).map((i) => a[i + g] - a[i])); if (g === 1 && a[m] - a[0] === 0) return null;
  return nums(`The table shows $a_1, a_2, …$ What is $${Sg(1, m, `(a_{k+${g}} - a_k)`)}$? How many of the values in the table does one need for it?`, [['Sum', v], ['Values', 2 * Math.min(g, m)]], [`Each value from $a_{${g + 1}}$ to $a_{${m}}$ comes once with a plus and once with a minus.`, `Left over: ${g === 1 ? 'the last value with a plus and the first with a minus' : `the last ${g} with a plus and the first ${g} with a minus`}.`, `${a.slice(m).map((x) => (x < 0 ? `(${neg(x)})` : x)).join(' + ')} − ${g > 1 ? '(' : ''}${a.slice(0, g).map((x, i) => (x < 0 && (i || g === 1) ? `(${neg(x)})` : neg(x))).join(' + ')}${g > 1 ? ')' : ''} = ${neg(v)}.`, `With a gap of ${g}, ${g === 1 ? 'one value survives' : `${g} values survive`} at each end.`], table(['k', ...[]].concat(['$a_k$']), a.map((x, i) => [i + 1, neg(x)]))); };
const hidden = (r) => { const w = int(r, 0, 2), m = int(r, 1, 12), n = m + int(r, 10, 60), c = int(r, 2, 9);
  const [t, F, name] = [[`${2 * c}k + ${c}`, (k) => c * (k * k), `${c}k²`], ['3k^2 + 3k + 1', (k) => k ** 3, 'k³'], [`${c - 1} \\cdot ${c}^k`, (k) => c ** k, `${c}^k`]][w]; const N = w === 2 ? m + int(r, 3, 6) : n, M = w === 2 ? Math.min(m, 3) : m; if (w === 2 && c ** (N + 1) > 5e6) return null; const v = F(N + 1) - F(M); if (w === 2 && c === 2) return null;
  const nm = name.includes('^') ? `$${name}$` : name;
  return nums(`Each term of $${Sg(M, N, `(${t})`)}$ is the difference F(k + 1) − F(k) for a simple function F with F(0) = ${w === 2 ? 1 : 0}. What is F(${w === 2 ? 2 : 10})? What is the sum?`, [[`F(${w === 2 ? 2 : 10})`, F(w === 2 ? 2 : 10)], ['Sum', v]], [w === 0 ? `(k + 1)² − k² = 2k + 1. So F(k) = ${name}.` : w === 1 ? '(k + 1)³ − k³ = 3k² + 3k + 1. So F(k) = k³.' : `$${c}^{k+1} - ${c}^k$ is ${c - 1} times $${c}^k$. So F(k) = ${nm}.`, `All in the middle cancels: F(${N + 1}) − F(${M}).`, `${comma(F(N + 1))} − ${comma(F(M))} = ${comma(v)}.`]); };
const teleProof = (r) => { const g = int(r, 1, 1), c = int(r, 2, 900); void g;
  return proof(PUT, `The sum of ${c}/(k(k + 1)) for k from 1 to n is ${c} − ${c}/(n + 1), so always below ${c}.`, [
    ['1/k − 1/(k + 1) = 1/(k(k + 1)).', []],
    [`So each term is ${c}/k − ${c}/(k + 1).`, [0]],
    [`The part −${c}/(k + 1) of one term cancels the part +${c}/(k + 1) of the next one.`, [1]],
    [`Left over are the first plus, ${c}, and the last minus, ${c}/(n + 1).`, [2]],
  ], ['Can a term be written as a difference of two neighbours?', 'The result shows more than a bound: the sum creeps up to its limit as slowly as 1/n shrinks.'], { data: { c } }); };
const invSquares = (r) => { const c = int(r, 2, 900);
  return proof(PUT, `The sum of ${c}/k² for k from 1 to n stays below ${2 * c}, however large n is.`, [
    ['For k ≥ 2, k² is more than k(k − 1).', []],
    ['So 1/k² is less than 1/(k(k − 1)), and that is 1/(k − 1) − 1/k.', [0]],
    ['Added up from k = 2 to n, all but the ends cancels. So 1/4 + 1/9 + … + 1/n² is less than 1 − 1/n.', [1]],
    ['With the first term, 1, the sum of all 1/k² is below 2.', [2]],
    [`So the sum of all ${c}/k² is below ${2 * c}.`, [3]],
  ], ['There is no simple formula. So compare with a sum that telescopes.', 'So 1/k² adds up to a constant, while 1/k grows for ever.'], { data: { c } }); };
const gapFlaw = (r) => { const c = 2 * int(r, 1, 450), h = c / 2, f = (a, b) => (h % b === 0 ? `${h / b}` : `${h * a}/${b}`);
  return flawed(r, `What is the sum of ${c}/(k(k + 2)) for k from 1 to n?`, [
    [`1/k − 1/(k + 2) = 2/(k(k + 2)). So a term is ${h}/k − ${h}/(k + 2).`, `1/k − 1/(k + 2) = 1/(k(k + 2)). So a term is ${c}/k − ${c}/(k + 2).`, 'Over the common denominator, the top is (k + 2) − k = 2.'],
    [`The part −${h}/(k + 2) is cancelled by the term two places further on.`, `The part −${h}/(k + 2) is cancelled by the very next term.`, 'The next term starts with k + 1 in the denominator.'],
    [`So the first two pluses have no partner: ${h} + ${h}/2.`, `So only the first plus has no partner: ${h}.`, 'With a gap of 2, two terms survive at each end.'],
    [`Nor have the last two minuses: ${h}/(n + 1) + ${h}/(n + 2).`, `Nor has the last minus: ${h}/(n + 2).`, 'With a gap of 2, two terms survive at each end.'],
    [`So the sum is ${f2(1.5 * h)} − ${h}/(n + 1) − ${h}/(n + 2).`],
  ], ['Only sums with n terms can telescope.', 'The first term of a sum always cancels the last one.'], { data: { c } }); };

// ---------- Areas
const areaBounds = (r) => { const m = int(r, 2, 9), n = m + int(r, 3, 30), c = int(r, 2, 60) * 10, S0 = sum(range(m, n).map((k) => c / (k * k))), lo = c / m - c / (n + 1), hi = c / (m - 1) - c / n;
  return nums(`The sum $${Sg(m, n, `${c}/k^2`)}$ is to be trapped between two areas under the curve $${c}/x^2$, each ${n - m + 1} wide. The area from a to b is ${c}/a − ${c}/b. What are the two bounds?`, [['Below', lo, 0.01], ['Above', hi, 0.01]], [`The curve falls. So the bar for k, drawn from k to k + 1, sticks out above it. The sum is at least the area from ${m} to ${n + 1}.`, `${c}/${m} − ${c}/${n + 1} ≈ ${f2(lo)}.`, `Drawn from k − 1 to k, the bars lie below the curve. So the sum is at most the area from ${m - 1} to ${n}: ${m === 2 ? c : `${c}/${m - 1}`} − ${c}/${n} ≈ ${f2(hi)}.`, `The sum itself is about ${f2(S0)}.`]); };
const FN = [['x^2', 'k^2', 1], ['\\sqrt{x}', '\\sqrt{k}', 1], ['\\ln x', '\\ln k', 1], ['1/x', '1/k', -1], ['1/x^2', '1/k^2', -1], ['e^{-x}', 'e^{-k}', -1], ['x^3', 'k^3', 1], ['1/\\sqrt{x}', '1/\\sqrt{k}', -1]];
const sideFacts = (r) => { const facts = []; for (const [f, t, up] of FN) { const m = int(r, 2, 30), c = pick(r, ['', int(r, 2, 9)]), S0 = Sg(m, 'n', `${c}${t.startsWith('1/') && c ? t.replace('1/', '/') : t}`), F = c && f.startsWith('1/') ? `${c}/${f.slice(2)}` : `${c}${f}`, left = `\\int_{${m - 1}}^{n} ${F}\\,dx`, right = `\\int_{${m}}^{n+1} ${F}\\,dx`, why = up > 0 ? 'The curve rises. So a bar is at least the area to its left and at most the area to its right.' : 'The curve falls. So a bar is at most the area to its left and at least the area to its right.', w = int(r, 0, 1); for (const good of [true, false]) facts.push([`$${S0} ${(good === (up > 0)) === (w === 0) ? '\\ge' : '\\le'} ${w ? right : left}$`, good, why]); }
  const used = new Set(), free = sample(r, facts, facts.length).filter((f) => { const e = f[0].slice(0, 40); if (used.has(e)) return false; used.add(e); return true; });
  return mark(r, 'Tap the lines that hold for all large n.', free, 'Draw one bar and the curve through its corner. Then you see which side counts.'); };
const lnFact = (r) => { const n = int(r, 10, 90000), N = comma(n);
  return proof(PUT, `For n = ${N}, the logarithm of the product 1 · 2 · … · n is at least n ln n − n + 1.`, [
    ['The logarithm turns the product into a sum: ln 1 + ln 2 + … + ln n.', []],
    ['ln x rises. So for k ≥ 2, ln k is at least the area under the curve from k − 1 to k.', []],
    [`Add this up for k from 2 to n: the sum is at least the area from 1 to n.`, [0, 1]],
    ['x ln x − x has the slope ln x. So this area is (n ln n − n) − (0 − 1).', [2]],
    [`That is n ln n − n + 1, here about ${comma(Math.round(n * Math.log(n) - n + 1))}.`, [3]],
  ], ['Turn the product into a sum first.', 'So a sort that only compares needs about n lg n questions, as this product is the number of orders it has to tell apart.'], { data: { n } }); };
const harmProof = (r) => { const n = int(r, 10, 90000), N = comma(n);
  return proof(PUT, `The sum 1 + 1/2 + … + 1/n is at most 1 + ln n, for n = ${N} as for any other n.`, [
    ['Leave the first term, 1, aside.', []],
    ['1/x falls. So for k ≥ 2, 1/k is at most the area under the curve from k − 1 to k.', []],
    ['Add this up for k from 2 to n: 1/2 + … + 1/n is at most the area from 1 to n.', [1]],
    ['ln x has the slope 1/x. So this area is ln n − ln 1 = ln n.', [2]],
    [`With the 1 again, the sum is at most 1 + ln n, here about ${f2(1 + Math.log(n), 4)}.`, [0, 3]],
  ], ['Near 0 the area under 1/x has no bound. What does that mean for the first bar?', `For n = ${N} this bound is ${f2(1 + Math.log(n))}.`], { data: { n } }); };
const rootFlaw = (r) => { const c = 3 * int(r, 1, 300), d = (c * 2) / 3;
  return flawed(r, `How fast does the sum of ${c}√k for k from 1 to n grow?`, [
    ['√x rises. So √k is at least the area under the curve from k − 1 to k.', '√x rises. So √k is at most the area under the curve from k − 1 to k.', 'In a rising curve, the value at the right end is the largest one.'],
    [`Added up, the sum of all √k is at least the area from 0 to n. That is $\\frac{2}{3}n^{3/2}$.`, `Added up, the sum of all √k is at least the area from 0 to n. That is $\\frac{3}{2}n^{3/2}$.`, 'The slope of $x^{3/2}$ is $\\frac{3}{2}\\sqrt{x}$. So one has to divide by 3/2.'],
    ['With the bars moved by one place, it is at most the area from 1 to n + 1.', 'With the same bars, it is at most the area from 1 to n as well.', 'The bars are n wide in all, and the area from 1 to n is only n − 1 wide.'],
    [`Both areas differ only by lower powers of n. So the sum is about $${d}n^{3/2}$.`],
    ['So if n gets four times as large, the sum gets about eight times as large.', 'So if n gets four times as large, the sum gets about four times as large.', '$4^{3/2} = 8$.'],
  ], ['The bounds only hold if there is a formula for the sum.', 'The terms get larger, so the sum can’t be compared with an area.'], { data: { c } }); };

// ---------- Unrolling
const stepDown = (r) => { const s = int(r, 1, 3), a = int(r, 1, 9), b = int(r, -9, 9), t = int(r, 0, 20), q = int(r, 8, 40), n = s * q; let T = t; for (let k = s; k <= n; k += s) T += a * k + b; if (T < 1 || !b) return null;
  return nums(`$T(n) = T(n-${s}) + ${cf(a)}n${tail(b)}$ and T(0) = ${t}. What is T(${n})? And T(${n}) without the start value and without the ${b < 0 ? `−${-b}` : `+${b}`} in each step?`, [[`T(${n})`, T], ['Without', a * s * (q * (q + 1)) / 2]], [`Unrolled, the arguments are ${n}, ${n - s}, …, ${s}: ${q} steps.`, `${s * a === 1 ? '' : `${s * a} · `}(1 + 2 + … + ${q}) = ${comma(a * s * (q * (q + 1)) / 2)}.`, `Then ${q} times ${neg(b)}, and the start value ${t}: ${comma(T)}.`, `So it grows like n², with the factor ${s * 2 > a ? `${a}/${2 * s}` : f2(a / (2 * s), 3)}.`]); };
const levels = (r) => { const b = pick(r, [2, 2, 3, 4]), d = int(r, 0, 2), a = int(r, 1, 9), L = int(r, 3, b === 2 ? 7 : 4), c = int(r, 1, 9), n = b ** L, x = a / b ** d; if (a > 5 && L > 5 || a < 1) return null; const cost = range(0, L).map((i) => (c * a ** i * (n / b ** i) ** d)), T = sum(cost); if (T > 5e6 || !Number.isInteger(T)) return null; const pw = d === 0 ? c : d === 1 ? `${cf(c)}n` : `${cf(c)}n^2`;
  return nums(`$T(n) = ${cf(a)}T(n/${b}) + ${pw}$ for n > 1, and T(1) = ${c}. In the recursion tree for n = ${comma(n)}: by what factor does the cost change from one level to the next? What is T(${comma(n)})?`, [['Factor', x, 0.002], ['T', T]], [`Level i has $${a}^i$ parts of the size $n/${b}^i$. So each level has ${a} times as many parts, and each costs ${d ? `1/${b ** d} as much` : 'the same'}: factor ${b ** d === 1 ? a : `${a}/${b ** d}`}.`, `The ${L + 1} levels cost ${cost.length > 5 ? `${cost.slice(0, 3).map(comma).join(', ')}, …, ${comma(cost.at(-1))}` : cost.map(comma).join(', ')}.`, `The sum is ${comma(T)}.`, x < 1 ? 'The costs shrink. So the root settles the total.' : x > 1 ? 'The costs grow. So the leaves settle the total.' : 'All levels cost the same. So it is one level times the number of levels.']); };
const recFacts = (r) => { const c = () => pick(r, ['', int(r, 2, 9)]), k = int(r, 3, 9), z = int(r, 2, 40);
  return mark(r, 'Tap the recurrences that are solved correctly, up to constant factors.', [
    [`$T(n) = T(n-1) + ${c()}n = \\Theta(n^2)$`, true, 'An arithmetic sum.'], [`$T(n) = 2T(n/2) + ${c()}n = \\Theta(n \\lg n)$`, true, 'All lg n levels cost the same.'], [`$T(n) = 2T(n/2) + ${z} = \\Theta(n)$`, true, 'The levels double. So the n leaves settle it.'], [`$T(n) = ${k}T(n/${k}) + ${c()}n^2 = \\Theta(n^2)$`, true, 'The levels shrink. So the root settles it.'], [`$T(n) = T(n/${k}) + ${z} = \\Theta(\\lg n)$`, true, 'A constant for each of the levels.'], [`$T(n) = T(n-1) + ${z}/n = \\Theta(\\lg n)$`, true, 'A harmonic sum.'], [`$T(n) = 3T(n/2) + ${c()}n = \\Theta(n^{\\lg 3})$`, true, 'The levels grow by 3/2. So the leaves settle it, and there are $3^{\\lg n}$ of them.'], [`$T(n) = 2T(n-1) + ${z} = \\Theta(2^n)$`, true, 'The levels double n times.'],
    [`$T(n) = T(n-1) + ${c()}n = \\Theta(n \\lg n)$`, false, 'n steps with n/2 on average give n².'], [`$T(n) = 2T(n/2) + ${z} = \\Theta(\\lg n)$`, false, 'There are lg n levels, but the last one has n parts.'], [`$T(n) = 4T(n/2) + ${c()}n = \\Theta(n \\lg n)$`, false, 'The levels double. There are n² leaves.'], [`$T(n) = 2T(n/2) + ${c()}n^2 = \\Theta(n^2 \\lg n)$`, false, 'The levels halve, so there is no factor lg n: n² in all.'], [`$T(n) = T(n/2) + ${c()}n = \\Theta(n \\lg n)$`, false, 'n + n/2 + n/4 + … stays below 2n.'], [`$T(n) = T(n-1) + ${z}/n = \\Theta(1)$`, false, 'A harmonic sum grows for ever.'],
  ], null); };
const mergeUnroll = (r) => { const c = int(r, 2, 900);
  return proof(PUT, `T(n) = 2T(n/2) + ${c}n and T(1) = ${c}. If n is a power of 2, T(n) is ${c}n(lg n + 1).`, [
    ['Level i of the recursion tree has $2^i$ parts of the size $n/2^i$.', []],
    [`So level i costs $2^i$ · ${c} · $n/2^i$ = ${c}n.`, [0]],
    ['The size gets down to 1 at level lg n. So there are the levels 0 to lg n: lg n + 1 of them.', [0]],
    [`So all levels together cost ${c}n(lg n + 1).`, [1, 2]],
  ], ['What does a whole level cost, and how many levels are there?', 'Twice as many parts, each half as large: both effects cancel exactly.'], { data: { c } }); };
const leavesWin = (r) => { const c = int(r, 2, 900);
  return proof(PUT, `T(n) = 4T(n/2) + ${c}n and T(1) = ${c}. If n is a power of 2, T(n) is less than ${2 * c}n².`, [
    ['At level i there are $4^i$ parts of the size $n/2^i$.', []],
    [`So this level costs $4^i$ · ${c} · $n/2^i$ = $2^i$ · ${c}n. Each level costs twice as much as the one before.`, [0]],
    [`The last level is i = lg n. It costs n · ${c}n = ${c}n².`, [1]],
    ['A sum that doubles each time is less than twice its last term.', []],
    [`So all levels together cost less than ${2 * c}n².`, [1, 2, 3]],
  ], ['Which level costs the most?', 'The leaves settle it. A faster way to put parts together wouldn’t help here, but fewer parts would.'], { data: { c } }); };
const oddSum = (r) => { const t = int(r, 0, 900);
  return proof(PUT, `T(n) = T(n − 1) + 2n − 1 and T(0) = ${t}. Then T(n) = n² + ${t}.`, [
    [`Put the recurrence into itself again and again: T(n) is ${t} plus all 2k − 1 for k from 1 to n.`, []],
    ['The numbers 2k − 1 grow by 2 each time, from 1 to 2n − 1.', []],
    ['So their average is (1 + 2n − 1)/2 = n.', [1]],
    ['There are n of them. So their sum is n².', [2]],
    [`So T(n) = n² + ${t}.`, [0, 3]],
  ], ['Unroll first, then look at the shape of the sum.', 'The first n odd numbers make a square. Each new one is the next corner layer.'], { data: { t } }); };

// ---------- Two sums, in the other order
const swapped = (r) => { const n = int(r, 12, 99), p = int(r, 2, 30), q = int(r, 1, 9), J = int(r, 3, n - 3), up = r() < 0.5, times = up ? J : n - J + 1, S = p * n + (q * n * (n + 1)) / 2;
  const inner = up ? Sg('i', n, `\\left(\\frac{${p}}{j} + ${cf(q)}\\right)`, 'j') : Sg(1, 'i', `\\left(\\frac{${p}}{${n + 1} - j} + ${cf(q)}\\right)`, 'j');
  return nums(`What is $${Sg(1, n, inner.replace(' + \\right', ' + 1\\right'), 'i')}$? And for how many values of i does the inner sum contain the term with j = ${J}?`, [['The sum', S], [`j = ${J} is in`, times]], ['No inner sum has a simple formula. So change the order: go through the j first, and ask how often each term is added.', up ? `The term with j is in the inner sum when i is at most j. So it is added j times. For j = ${J} that is ${times} times.` : `The term with j is in the inner sum when i is at least j. So it is added ${n} − j + 1 = ${n + 1} − j times. For j = ${J} that is ${times} times.`, up ? `So the fraction goes away: j · (${p}/j + ${q}) = ${p} + ${cf(q)}j.` : `So the fraction goes away: (${n + 1} − j) · (${p}/(${n + 1} − j) + ${q}) = ${p} + ${q === 1 ? '' : `${q} · `}(${n + 1} − j).`, `Now add over all j from 1 to ${n}: ${n} · ${p} + ${q} · (1 + 2 + … + ${n}) = ${comma(n * p)} + ${comma((q * n * (n + 1)) / 2)} = ${comma(S)}.`]); };
const byLevels = (r) => { const p = pick(r, [2, 2, 3, 3, 5, 7]), N = int(r, 100, 6000), P = []; for (let x = p; x <= N; x *= p) P.push(x); const fl = P.map((x) => Math.floor(N / x)), at = P.map((x) => N - x + 1);
  return nums(`For a whole number k let a(k) be how often k can be divided by ${p} without a remainder, and b(k) the largest e with $${p}^e ≤ k$. So a(${p * p * (p + 1)}) = 2 and b(${p * p * (p + 1)}) = ${p === 2 ? 3 : 2}. What is a(1) + a(2) + … + a(${comma(N)})? And b(1) + b(2) + … + b(${comma(N)})?`, [['Sum of a', sum(fl)], ['Sum of b', sum(at)]], [`Don’t go from number to number, but from level to level. A number with a(k) = 3 counts once for ${p}, once for ${p ** 2} and once for ${p ** 3}.`, `So count how many numbers each power of ${p} divides: ${fl.length > 7 ? `${fl.slice(0, 4).join(' + ')} + … + ${fl.at(-1)}` : fl.join(' + ')} = ${comma(sum(fl))}.`, `The same for b: b(k) is the number of powers ${p}, ${p ** 2}, ${p ** 3}, … that are at most k. The power x is at most k for ${comma(N)} − x + 1 values of k.`, `There are ${P.length} powers: ${P.length > 5 ? `${at.slice(0, 3).map(comma).join(' + ')} + … + ${comma(at.at(-1))}` : at.map(comma).join(' + ')} = ${comma(sum(at))}.`, 'That is how one finds what a counter costs, or how high the nodes of a heap stand.']); };

// ---------- Guess the shape, then fit it
const big = (x) => (x < 0 ? `−${comma(-x)}` : comma(x));
const fitted = (r) => { const x = int(r, 2, 6), a = int(r, 1, 7), b = int(r, -12, 12), n = int(r, 4, x > 3 ? 6 : 9), p = a * (x - 1), q = a * x + b * (x - 1), F = (k) => (a * k + b) * x ** k; if (!b || !q) return null; const top = F(n + 1), low = F(1);
  return nums(`Find a and b so that $F(k) = (ak + b) \\cdot ${x}^k$ has the difference $F(k + 1) - F(k) = (${cf(p)}k${tail(q)}) \\cdot ${x}^k$ for every k. And what is $${Sg(1, n, `(${cf(p)}k${tail(q)}) \\cdot ${x}^k`)}$?`, [['a', a], ['b', b], ['The sum', top - low]], [`$F(k + 1) = (ak + a + b) \\cdot ${x} \\cdot ${x}^k$. Take F(k) away: $(${cf(x - 1)}ak + ${x}a + ${cf(x - 1)}b) \\cdot ${x}^k$.`, `The numbers in front of k must agree: ${cf(x - 1)}a = ${p}, so a = ${a}.`, `The rest must agree: ${x} · ${a} + ${cf(x - 1)}b = ${neg(q)}, so b = ${neg(b)}.`, `Now the sum telescopes: F(${n + 1}) − F(1) = ${big(top)} − ${low < 0 ? `(${neg(low)})` : low} = ${big(top - low)}.`, 'So one doesn’t have to see the difference. Guess its shape with open numbers, and the equations give the rest.']); };
const threeInRow = (r) => { const p = int(r, 1, 6), n = int(r, 6, 30), m = int(r, 2, 12), q = int(r, 1, 40) * 6, up = (p * n * (n + 1) * (n + 2) * (n + 3)) / 4, down = q / (2 * m * (m + 1)), M = m * (m + 1);
  return nums(`What is $${Sg(1, n, `${cf(p)}k(k + 1)(k + 2)`)}$? And what does the endless sum $\\sum_{k=${m}}^{∞} \\frac{${q}}{k(k + 1)(k + 2)}$ come to?`, [['First sum', up], ['Endless sum', down, Math.max(0.005, down / 100)]], ['Guess a product with one more factor: F(k) = (k − 1)k(k + 1)(k + 2). Then F(k + 1) − F(k) = k(k + 1)(k + 2) · ((k + 3) − (k − 1)) = 4 · k(k + 1)(k + 2).', `So the first sum is ${p === 1 ? '' : `${p} · `}F(${n + 1})/4 = ${p === 1 ? '' : `${p} · `}${n} · ${n + 1} · ${n + 2} · ${n + 3} / 4 = ${comma(up)}, as F(1) = 0.`, 'Below the line, guess one factor fewer: 1/(k(k + 1)) − 1/((k + 1)(k + 2)) = ((k + 2) − k) / (k(k + 1)(k + 2)). That is 2 times what we want.', `So from k = ${m} on all but the first value cancel, and the values far out go to 0: ${q} · ½ · 1/(${m} · ${m + 1}) = ${q}/${2 * M} ${Number.isInteger(round(down * 1000, 6)) ? '=' : '≈'} ${round(down, 3)}.`]); };

export default [37, 'Sums',
  S('read-the-sigma', 'Read a sum exactly', 37.1, [1250, 70, three], [1400, 80, reindex], [1500, 90, piecesOf], [1650, 110, sigmaFacts]),
  S('fold-or-climb', 'Add up by folding or by induction', 37.2, [1450, 120, loops], [1550, 90, leading], [1700, 120, oneOf(climb, foldIt, squares)], [1800, 120, climbFlaw]),
  S('first-or-last', 'See which term settles the sum', 37.3, [1450, 100, doubling], [1550, 100, shares], [1700, 130, oneOf(geoShift, lastWins)], [1750, 140, timesPower], [1850, 120, whoWins]),
  S('harmonic-blocks', 'Meet 1 + 1/2 + 1/3 + …', 37.4, [1550, 110, blocks], [1650, 140, sieve], [1700, 110, quickPairs], [1800, 130, oneOf(grows, quickSum)]),
  S('cancel-the-middle', 'Let the middle cancel', 37.5, [1450, 90, endsOnly], [1600, 110, hidden], [1750, 120, oneOf(teleProof, invSquares)], [1850, 130, gapFlaw]),
  S('trap-by-area', 'Trap a sum between two areas', 37.6, [1600, 110, areaBounds], [1750, 120, sideFacts], [1850, 130, oneOf(lnFact, harmProof)], [1900, 130, rootFlaw]),
  S('unroll-it', 'Turn a recurrence into a sum', 37.7, [1500, 110, stepDown], [1600, 120, levels], [1750, 120, recFacts], [1850, 130, oneOf(mergeUnroll, leavesWin, oddSum)]),
  S('swap-the-sums', 'Add up in the other order', 37.8, [1950, 170, swapped], [2100, 200, byLevels]),
  S('guess-and-fit', 'Guess the shape, then fit it', 37.9, [2000, 190, fitted], [2200, 210, threeInRow]),
];
