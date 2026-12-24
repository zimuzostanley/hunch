// Chapter 4: proofs by strong induction, the limits of the master theorem, saving a multiplication.
import { NAMES, S, arrange, big, co, fixed, flawed, int, lg, num, nums, pick, sample, shuffle } from './a-kit.js';

const WAYS = { 2: 'two', 3: 'three', 4: 'four', 5: 'five', 6: 'six', 7: 'seven', 8: 'eight', 9: 'nine' };
const setup = (r) => { const k = int(r, 2, 9), t = int(r, k, 90), small = pick(r, ['insertion sort', 'selection sort']); return { k, t, small, claim: `A sorting program hands lists of at most ${t} items to ${small}, which is correct. It cuts longer lists into ${WAYS[k]} parts whose lengths differ by at most 1, calls itself on each part, and merges the results. It sorts every list correctly.` }; };
const recursionOrder = (r) => { const { k, t, small, claim } = setup(r);
  return arrange(r, claim, [
    [`A list of at most ${t} items goes straight to ${small}, so it comes out sorted.`, []],
    [`Now let n be larger than ${t}, and assume the claim for every list shorter than n.`, []],
    [`As n is larger than ${t}, each of the ${WAYS[k]} parts gets at least one item. So each part has fewer than n items.`, [1]],
    ['By the assumption, every call returns its part sorted.', [1, 2]],
    ['Merging sorted parts gives one sorted list of all the items, so the claim holds for n.', [3]],
    ['By induction it holds for every length.', [0, 4]],
  ], ['Strong induction: a base case the code handles directly, and a step that may use every smaller length.', 'Before the assumption can be used on the parts, they must be shown to be shorter.', 'Then the combining step does its work on correct pieces. That is the only thing left to check.'], { data: { k, t } }); };
const recursionFlaw = (r) => { const { k, t, small, claim } = setup(r);
  return flawed(r, claim, [
    [`A list of at most ${t} items goes straight to ${small}, so it comes out sorted.`, 'A list of one item is sorted already, and that is the only case that needs checking directly.', `The program never gets down to one item by calling itself: it stops at ${t}. What it does there has to be right as well.`],
    [`Now let n be larger than ${t}, and assume the claim for every list shorter than n.`, `Now let n be larger than ${t}, and assume the claim for every list of at most n items.`, 'That assumes what is to be shown. The step may use only shorter lists.'],
    [`The ${WAYS[k]} parts hold n items together and each has at least one, so each has fewer than n.`, `The ${WAYS[k]} parts have $\\lfloor n/${k} \\rfloor$ items each, which is fewer than n.`, `If ${k} does not divide n, parts of that length would leave items out. Some parts must be one longer.`],
    ['By the assumption, every call returns its part sorted.'],
    ['Merging the sorted parts gives one sorted list of all the items.', 'Putting the sorted parts one after another gives one sorted list of all the items.', 'Each part is in order, but an item of a later part can be smaller than one of an earlier part. They have to be merged.'],
  ], ['The parts should be equal, or the induction does not apply.', 'A call cannot be trusted before the calls below it have been traced.'], { data: { k, t }, moral: 'Three things to check: the base case, that the calls are smaller, and that right pieces are combined into a right whole.' }); };

/** Recurrences the three cases settle, and some they do not. Each: [tex, why]. E is a whole or half exponent so it can be seen. */
const T = (a, b, f) => `$T(n) = ${co(a)}T(n/${b}) + ${f}$`, P = (c) => (c === 0 ? '1' : c === 1 ? 'n' : c === 0.5 ? '\\sqrt n' : `n^{${c}}`);
const settled = (r) => { const b = pick(r, [2, 2, 3, 4, 5]), k = int(r, 0, 5); const E = int(r, 0, 3);
  if (k === 0) return T(b ** E, b, P(E)); if (k === 1) return E < 1 ? null : T(b ** E, b, P(E - 1)); if (k === 2) return T(b ** E, b, P(E + 1)); if (k === 3) return E < 1 ? null : T(b ** E, b, `${P(E - 1) === '1' ? '' : P(E - 1)}\\lg n`); if (k === 4) return T(b ** E, b, `${P(E + 1)}\\lg n`); const a = int(r, 2, 9); if (Math.abs(lg(a) / lg(b) - Math.round(lg(a) / lg(b))) < 1e-9) return null; const c = Math.ceil(lg(a) / lg(b)); return T(a, b, r() < 0.5 ? P(c) : `${P(c)}\\lg n`); };
const unsettled = (r) => { const b = pick(r, [2, 3, 4, 5]), E = int(r, 1, 2), k = int(r, 0, 4);
  return [[T(b ** E, b, `${P(E)}\\lg n`), `Here $n^{\\log_b a} = ${P(E)}$. f is larger only by a factor lg n, and no $n^\\varepsilon$ fits into that. It falls in the gap.`],
    [T(b ** E, b, `\\frac{${P(E)}}{\\lg n}`), `Here $n^{\\log_b a} = ${P(E)}$. f is smaller only by a factor lg n, which is less than any $n^\\varepsilon$. It falls in the gap.`],
    [`$T(n) = T(n/${b + 1}) + T(${b}n/${b + 1}) + ${P(E)}$`, 'The two subproblems have different sizes, so there is no single b. The recursion tree or Akra–Bazzi is needed.'],
    [`$T(n) = n\\,T(n/${b}) + ${P(E)}$`, 'The number of subproblems grows with n. The theorem wants a constant a.'],
    [`$T(n) = ${b}T(n - ${E}) + n$`, 'The subproblem is smaller by a fixed amount, not by a factor. The theorem is about n/b.']][k]; };

export default [
  [4, 'Divide and conquer, and the master theorem',
    S('recursion-proofs', 'Trusting the recursive call', '4.2',
      [1450, 90, recursionOrder],
      [1700, 110, recursionFlaw]),
    S('master-limits', 'What the master theorem can and cannot do', '4.3',
      [1500, 90, (r) => { const [bad, why] = unsettled(r), good = [settled(r), settled(r), settled(r)]; if (good.some((x) => !x) || new Set(good).size < 3) return null; const all = shuffle(r, [bad, ...good]);
        return fixed(`Three of these recurrences are settled by the three cases of the master theorem. Which one is not? ${all.map((x, i) => `${NAMES[i]}: ${x}`).join('; ')}.`, NAMES, all.indexOf(bad), [why, 'The other three have one constant a, one constant b, and an f that is the same power as $n^{\\log_b a}$ or differs from it by a real power of n.', 'A logarithm on top does no harm when a power of n already decides. It matters only when the powers are equal.'], { data: {} }); }],
      [1650, 100, (r) => { const [a0, b0] = pick(r, [[7, 2], [3, 2], [5, 2], [6, 2], [8, 3], [5, 3], [7, 3], [10, 3], [11, 3], [23, 3], [13, 4], [7, 4], [14, 4], [9, 2], [10, 2], [12, 3], [6, 5], [11, 2], [13, 3], [9, 4]]), k = pick(r, [2, 2, 3]), b = b0 ** k, A = a0 ** k, E = lg(a0) / lg(b0), c = Math.floor(E - 1e-9) - (r() < 0.4 && E > 2 ? 1 : 0), m = int(r, 2, 60), q = int(r, 2, 60); if (c < 1 || A > 1400) return null;
        return num(`Algorithm A has running time $T(n) = ${a0}T(n/${b0}) + ${m}${P(c)}$. Algorithm B has $S(n) = a\\,S(n/${b}) + ${q}${P(c)}$. What is the largest whole number a for which B is asymptotically faster than A?`, A - 1, [`For A: $n^{\\log_{${b0}} ${a0}} = n^{${E.toFixed(2)}}$ outgrows ${P(c) === 'n' ? 'n' : `$${P(c)}$`}, so the leaves decide.`, `B is faster as long as $\\log_{${b}} a < \\log_{${b0}} ${a0}$ (and never slower than its own ${P(c) === 'n' ? 'n' : `$${P(c)}$`} term).`, `$${b} = ${b0}^${k}$, so $\\log_{${b}} a = \\log_{${b0}} ${a0}$ exactly at $a = ${a0}^${k} = ${big(A)}$.`, `So the largest a is ${big(A - 1)}. One level of B does the work of ${k} levels of A, which make ${big(A)} calls. The constants ${m} and ${q} play no part.`], { data: { a0, b0, k } }); }],
      [1800, 110, (r) => { const b = pick(r, [2, 2, 3, 4]), k = int(r, 3, b === 2 ? 10 : 5), c = int(r, 1, 12), t = int(r, 1, 9), n = b ** k, sum = (k * (k + 1)) / 2, L = `\\log_{${b}} n`;
        return num(`$T(1) = ${t}$ and $T(n) = ${b}T(n/${b}) + ${co(c)}n\\,${b === 2 ? '\\lg n' : L}$ for powers of ${b}. No case of the master theorem applies. What is $T(${n})$ exactly?`, n * (c * sum + t), [`Level i of the tree has $${b}^i$ calls of size $n/${b}^i$, and together they cost $${co(c)}n(${b === 2 ? '\\lg n' : L} - i)$.`, `With $${b === 2 ? '\\lg n' : L} = ${k}$ the levels above the leaves add up to $${co(c)}n(${k} + ${k - 1} + \\cdots + 1) = ${c * sum} \\cdot ${n}$.`, `The ${big(n)} leaves add ${t} each. Total: ${n}·(${c * sum} + ${t}) = ${big(n * (c * sum + t))}.`, 'The levels shrink by a fixed amount, not by a factor. So they form a triangle, and the sum gains a whole logarithm: Θ(n lg² n).'], { data: { b, k, c, t } }); }]),
    S('fewer-products', 'Saving one multiplication', '4.5',
      [1350, 80, (r) => { const h = pick(r, [10, 10, 100]), a = int(r, 1, h - 1), b = int(r, 1, h - 1), c = int(r, 1, h - 1), d = int(r, 1, h - 1), X = a * h + b, Y = c * h + d; if (h === 100 && (a < 10 || c < 10)) return null;
        return nums(`Karatsuba multiplies ${X} by ${Y} with three products. Write ${X} = ${h}a + b and ${Y} = ${h}c + d. It finds P = ac, Q = bd and R = (a + b)(c + d). What is R, and what is the number standing at the ${h === 10 ? 'tens' : 'hundreds'}, the ad + bc of the school method?`, [['R', (a + b) * (c + d)], ['ad + bc', a * d + b * c]], [`a = ${a}, b = ${b}, c = ${c}, d = ${d}. So P = ${a * c}, Q = ${b * d} and R = ${a + b} · ${c + d} = ${(a + b) * (c + d)}.`, `R holds all four products of the school method, so ad + bc = R − P − Q = ${(a + b) * (c + d)} − ${a * c} − ${b * d} = ${a * d + b * c}.`, `Then ${X} · ${Y} = ${h * h}·${a * c} + ${h}·${a * d + b * c} + ${b * d} = ${big(X * Y)}.`, 'Three recursive calls in place of four turn n² into n to the 1.58. The extra additions only cost linear time.'], { data: { X, Y } }); }],
      [1600, 110, (r) => { if (r() < 0.5) { const A = int(r, 8, 120), p = int(r, 1, 6), m = 2 * (Math.floor(A / p) + 1);
          return num(`School multiplication of two m×m matrices costs $${co(p)}m^3$ steps. One level of a Strassen-like method cuts them into halves, makes 7 block products by the school method, and does ${A} additions of blocks at $(m/2)^2$ steps each. What is the smallest even m for which that level is cheaper?`, m, [`One level costs $7 \\cdot ${co(p)}(m/2)^3 + ${A}(m/2)^2$, against $8 \\cdot ${co(p)}(m/2)^3$ for the same blocks by the school method.`, `The saved product is worth $${co(p)}(m/2)^3$. It must be more than $${A}(m/2)^2$, so $m/2 > ${A}/${p}$.`, `The smallest whole m/2 above ${(A / p).toFixed(2)} is ${m / 2}, so m = ${m}.`, 'Additions do not touch the exponent, but they decide from which size on the method pays. Below it, a good program switches to the school method.'], { data: { A, p } }); }
        const q = int(r, 5, 200), p = int(r, 1, 6), d = 2 * (Math.floor((2 * q) / p) + 1);
        return num(`School multiplication of two d-digit numbers costs $${co(p)}d^2$ steps. One level of Karatsuba cuts them into halves, makes 3 products of d/2 digits by the school method, and spends ${q}d steps on additions. What is the smallest even d for which that level is cheaper?`, d, [`One level costs $3 \\cdot ${co(p)}(d/2)^2 + ${q}d$, against $4 \\cdot ${co(p)}(d/2)^2$ for the school method.`, `The saved product is worth $${co(p)}(d/2)^2$. It must be more than ${q}d = ${2 * q}·(d/2), so $d/2 > ${2 * q}/${p}$.`, `The smallest whole d/2 above ${((2 * q) / p).toFixed(2)} is ${d / 2}, so d = ${d}.`, 'A better exponent wins only from some size on. Real libraries measure this threshold and switch there.'], { data: { q, p } }); }]),
  ],
];
void sample;
