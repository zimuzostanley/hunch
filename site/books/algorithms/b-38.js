// Chapter 38: sets, relations, counting, identities, conditional chance, indicators, spread, and the union bound.
import { PUT, S, comma, flawed, gcd, int, mark, neg, nums, oneOf, pick, proof, range, round, s, sample, shuffle, sum, table } from './b-lib.js';

const f = (x, d = 4) => String(round(x, d)), set = (L) => `{${L.join(', ')}}`, fact = (n) => range(2, n).reduce((a, b) => a * b, 1), fall = (n, k) => range(n - k + 1, n).reduce((a, b) => a * b, 1), bin = (n, k) => (k < 0 || k > n ? 0 : Math.round(range(1, k).reduce((a, i) => (a * (n - k + i)) / i, 1))), frac = (a, b) => { const g = gcd(a, b); return b / g === 1 ? `${a / g}` : `${a / g}/${b / g}`; }, near = (x) => Math.max(0.0006, Math.abs(x) * 0.002);

// ---------- Sets
const sizes = (r) => { const u = int(r, 12, 30), A = sample(r, range(1, u), int(r, 4, 9)).sort((a, b) => a - b), B = sample(r, range(1, u), int(r, 3, 8)).sort((a, b) => a - b), I = A.filter((x) => B.includes(x)), n = A.length + B.length - I.length; if (!I.length || n === u) return null;
  return nums(`U contains the whole numbers from 1 to ${u}, A = ${set(A)} and B = ${set(B)}. How many elements do these sets have: the union A ∪ B, the difference A ∖ B, the numbers of U in neither set, and the set A × B of all pairs?`, [['A ∪ B', n], ['A ∖ B', A.length - I.length], ['In neither', u - n], ['A × B', A.length * B.length]], [`A has ${A.length} elements, B has ${B.length}, and ${set(I)} ${I.length > 1 ? 'are' : 'is'} in both.`, `Union: ${A.length} + ${B.length} − ${I.length} = ${n}, as the common ones would count twice. Difference: ${A.length} − ${I.length} = ${A.length - I.length}.`, `In neither: ${u} − ${n} = ${u - n}. That is the same as “not in A and not in B”.`, `Pairs: ${A.length} · ${B.length} = ${A.length * B.length}.`]); };
const insideOrPart = (r) => { const [a, b, c, d] = sample(r, range(1, 60), 4), S0 = shuffle(r, [`${a}`, `{${b}}`, `{${a}, ${b}}`, `${c}`]), T = `T = ${set(S0)}`;
  return mark(r, `${T}. This set has four elements, and two of them are sets themselves. Tap what is true.`, [
    [`${a} ∈ T`, true, `${a} is one of the four elements.`], [`{${b}} ∈ T`, true, `The set {${b}} is itself one of the four elements.`], [`{${a}, ${c}} ⊆ T`, true, `Both ${a} and ${c} are elements of T.`], [`{{${b}}} ⊆ T`, true, `Its only element, {${b}}, is an element of T.`], ['{ } ⊆ T', true, 'The empty set has no element that could be missing.'], [`{${a}, ${b}} ∈ T`, true, 'This set is one of the four elements.'],
    [`${b} ∈ T`, false, `Only the set {${b}} is an element, not the number ${b}.`], [`{${a}} ∈ T`, false, `${a} is an element, but the set {${a}} is not.`], [`{${b}} ⊆ T`, false, `For that the number ${b} would have to be an element of T.`], [`{${a}, ${b}} ⊆ T`, false, `The number ${b} is not an element of T.`], [`{${c}, ${d}} ⊆ T`, false, `${d} is not an element of T.`], ['{ } ∈ T', false, 'The empty set isn’t among the four elements.'],
  ], null); };
const setLaws = (r) => { const [a, b, c] = pick(r, [['A', 'B', 'C'], ['X', 'Y', 'Z'], ['P', 'Q', 'R'], ['K', 'L', 'M'], ['D', 'E', 'F']]), n = int(r, 3, 40), no = (x) => `U ∖ ${x}`;
  return mark(r, `${a}, ${b} and ${c} are any sets of whole numbers from 1 to ${n}, and U is the set of all these numbers. Tap what holds for all such sets.`, [
    [`${no(`(${a} ∪ ${b})`)} = (${no(a)}) ∩ (${no(b)})`, true, 'Not in one or the other: so not in the first and not in the second.'], [`${no(`(${a} ∩ ${b})`)} = (${no(a)}) ∪ (${no(b)})`, true, 'Not in both: so missing from at least one.'], [`${a} ∩ (${b} ∪ ${c}) = (${a} ∩ ${b}) ∪ (${a} ∩ ${c})`, true, `In ${a}, and in one of the two others: that means in ${a} and ${b}, or in ${a} and ${c}.`], [`${a} ∖ ${b} = ${a} ∩ (${no(b)})`, true, `Both say: in ${a}, but not in ${b}.`], [`${a} ∖ (${b} ∪ ${c}) = (${a} ∖ ${b}) ∩ (${a} ∖ ${c})`, true, `In ${a}, and in neither of the others.`], [`If ${a} ⊆ ${b}, then ${no(b)} ⊆ ${no(a)}`, true, `What isn’t even in ${b} can’t be in ${a}.`],
    [`${no(`(${a} ∪ ${b})`)} = (${no(a)}) ∪ (${no(b)})`, false, `An element of ${a} alone is in the right side, but not in the left.`], [`${no(`(${a} ∩ ${b})`)} = (${no(a)}) ∩ (${no(b)})`, false, `An element of ${a} alone is in the left side, but not in the right.`], [`${a} ∖ ${b} = ${b} ∖ ${a}`, false, `One side has the elements of ${a} alone, the other those of ${b} alone.`], [`(${a} ∪ ${b}) ∖ ${b} = ${a}`, false, `The common elements are taken away as well.`], [`${a} ∪ (${b} ∩ ${c}) = (${a} ∪ ${b}) ∩ ${c}`, false, `An element of ${a} alone is on the left, but not on the right.`], [`If ${a} ∩ ${b} = ${a} ∩ ${c}, then ${b} = ${c}`, false, `${b} and ${c} may differ outside of ${a}.`],
  ], 'To check such a line, ask of one element: when is it in the left side, when in the right one?'); };
const NAMES = 'ABCDEFGHKLMNPQRSTVWXYZ'.split('');
const deMorgan = (r) => { const [a, b] = sample(r, NAMES, 2);
  return proof(PUT, `An element of U is outside of ${a} ∪ ${b} exactly if it is outside of ${a} and outside of ${b}.`, [
    [`Let x be outside of ${a} ∪ ${b}. If x were in ${a} or in ${b}, it would be in the union.`, []],
    [`So x is outside of ${a} and outside of ${b}.`, [0]],
    [`Now let y be outside of ${a} and outside of ${b}. Then none of the two sets brings it into the union.`, []],
    [`So y is outside of ${a} ∪ ${b}.`, [2]],
    ['So both conditions are met by the same elements.', [1, 3]],
  ], ['Two sets are equal if each element of the one is in the other, and the other way round.', 'So two directions have to be shown.'], { data: { a, b } }); };
const spreadOut = (r) => { const [a, b, c] = sample(r, NAMES, 3);
  return proof(PUT, `The set ${a} ∩ (${b} ∪ ${c}) is a part of (${a} ∩ ${b}) ∪ (${a} ∩ ${c}).`, [
    [`Take any x in ${a} ∩ (${b} ∪ ${c}).`, []],
    [`So x is in ${a}, and it is in ${b} or in ${c}.`, [0]],
    [`If it is in ${b}, it is in ${a} ∩ ${b}. If not, it is in ${c}, so in ${a} ∩ ${c}.`, [1]],
    [`In both cases x is in (${a} ∩ ${b}) ∪ (${a} ∩ ${c}).`, [2]],
    ['As x was any element, the first set is a part of the second.', [0, 3]],
  ], ['Start with any element of the first set.', 'The other direction works in the same way. So the two sets are equal.'], { data: { a, b, c } }); };

// ---------- Relations and functions
const classesOf = (r) => { const m = int(r, 3, 12), n = m * int(r, 2, 30) + int(r, 1, m - 1), q = Math.floor(n / m), e = n - q * m, pairs = e * (q + 1) ** 2 + (m - e) * q * q;
  return nums(`Two whole numbers from 1 to ${n} are related if they leave the same remainder when divided by ${m}. How many classes are there? How many elements does the largest class have? How many ordered pairs (a, b) are in the relation, with a = b allowed?`, [['Classes', m], ['Largest', q + 1], ['Pairs', pairs]], [`There is one class for each remainder: ${m}.`, `${n} = ${q} · ${m} + ${e}. So ${s(e, 'class', 'classes')} with ${q + 1} elements and ${m - e} with ${q}.`, `A class with s elements gives s · s pairs: ${e} · ${q + 1}² + ${m - e} · ${q}² = ${comma(pairs)}.`, 'Within a class everything is related to everything, and to nothing outside of it.']); };
const equivs = (r) => { const m = int(r, 3, 30), k = int(r, 2, 30), c = int(r, 2, 9);
  return mark(r, 'Relations between whole numbers from 1 on. Tap the equivalence relations: each number is related to itself, and the relation can be turned round and chained.', [
    [`a − b is divisible by ${m}`, true, 'The same remainder. It sorts the numbers into classes.'], ['a and b have the same number of digits', true, 'Having the same value of something always gives classes.'], [`a² and b² leave the same remainder when divided by ${k}`, true, 'The same value of something.'], ['a and b have the same smallest prime factor, or both have none', true, 'The same value of something.'], [`a + ${c} and b + ${c} have the same last digit`, true, 'The same value of something.'], ['a/b is a power of 2, with powers such as 1/2 and 1 allowed', true, 'The product of two such powers is one again.'],
    [`a and b differ by at most ${m}`, false, `It can’t be chained: 1, ${1 + m} and ${1 + 2 * m}.`], [`a ≤ b`, false, 'It can’t be turned round.'], [`a and b have a common factor larger than 1`, false, 'It can’t be chained: 2, 6 and 3. And 1 isn’t related to itself.'], ['a divides b', false, 'It can’t be turned round: 2 divides 4.'], [`a + b is divisible by ${m}`, false, `1 isn’t related to itself, as 2 isn’t divisible by ${m}.`], [`a · b is larger than ${k}`, false, '1 isn’t related to itself.'],
  ], '“The same value of something” is always an equivalence relation.'); };
const MAPS = (r, m) => { const o = []; for (let i = 0; i < 26; i++) { const a = int(r, 2, m - 1), b = int(r, 1, m - 1), t = i % 4; if (t < 2) { const g = gcd(a, m); o.push([`${a}x + ${b}`, g === 1, g === 1 ? `${a} and ${m} have no common factor. So different x stay different.` : `x and x + ${m / g} give the same value, as ${a} · ${m / g} is a multiple of ${m}.`, (x) => a * x + b]); } else if (t === 2) o.push([`x² + ${b}`, false, `1 and ${m - 1} have the same square.`, (x) => x * x + b]); else o.push([`${b} − x`, true, 'Two different x give two different values, and each value is hit.', (x) => b - x]); } return o; };
const bijective = (r) => { const m = int(r, 5, 26), F = MAPS(r, m), seen = new Set();
  return mark(r, `Each line gives a function on the numbers 0 to ${m - 1}: calculate, then take the remainder on division by ${m}. Tap those that hit each number exactly once.`, F.filter((x) => !seen.has(x[0]) && seen.add(x[0])).map((x) => x.slice(0, 3)), 'Among equally many places, “no two alike” and “all hit” mean the same.'); };
const kinds = (r) => { const n = int(r, 5, 7), m = n + int(r, 0, 3), v = range(1, n).map(() => int(r, 1, m)), A = m ** n, inj = fall(m, n), d = new Set(v).size, c = sum(range(1, m).map((x) => { const t = v.filter((y) => y === x).length; return (t * (t - 1)) / 2; })); if (c < 1) return null;
  return nums(`The table shows a function from the numbers 1 to ${n} to the numbers 1 to ${m}. How many of the ${m} values are never taken? How many pairs of inputs collide, so have the same value? And how many functions between these two sets have no collision at all?`, [['Not taken', m - d], ['Collisions', c], ['Functions', inj]], [`${d} different values are taken. So ${m - d} of ${m} are missing${m === d ? ', and it is onto' : ', and it isn’t onto'}.`, `A value taken t times gives t(t − 1)/2 pairs. Together ${c}.`, `Without a collision, there is one value less for each further input: ${range(m - n + 1, m).reverse().join(' · ')} = ${comma(inj)}.`, `That is out of $${m}^${n}$ = ${comma(A)} functions. ${m === n ? 'As both sets are equally large, these are just the bijections.' : `So a random one has no collision with the chance ${f(inj / A, 3)}.`}`], table(['Input', 'Value'], v.map((x, i) => [i + 1, x]))); };
const classProof = (r) => { const [a, b] = sample(r, NAMES.filter((x) => x !== 'Z'), 2).map((x) => x.toLowerCase());
  return proof(PUT, `In an equivalence relation, take the class of ${a} and the class of ${b}. If they have a common element, they are the same class.`, [
    [`Let z be in both classes. So ${a} is related to z, and ${b} is related to z.`, []],
    [`Turned round, z is related to ${b}.`, [0]],
    [`Chained over z, ${a} is related to ${b}.`, [0, 1]],
    [`So whatever is related to ${b} is related to ${a} too, and the other way round.`, [2]],
    ['So both classes have the same elements.', [3]],
  ], ['Go over the common element.', 'So the classes cut the set into parts that don’t overlap. Union-find keeps track of just such parts.'], { data: { a, b } }); };
const pigeon = (r) => { const n = int(r, 3, 9000);
  return proof(PUT, `A function from a set with ${comma(n)} elements to a set with ${comma(n)} elements takes no value twice. Then it hits every element.`, [
    [`The ${comma(n)} elements have values that are all different.`, []],
    [`So ${comma(n)} different elements are hit.`, [0]],
    [`The second set has only ${comma(n)} elements.`, []],
    ['So none is left that isn’t hit.', [1, 2]],
  ], ['Count the values that occur.', 'For infinite sets it is wrong: n → 2n takes no value twice, and yet misses the odd numbers.'], { data: { n } }); };

// ---------- With or without order
const threeWays = (r) => { const n = int(r, 9, 120), k = n > 40 ? 3 : int(r, 3, 4), e = int(r, 2, 6), a = fall(n, k), c = bin(n, k);
  return nums(`A club has ${n} members. In how many ways can it choose ${k} people for ${k} different posts, if nobody gets two? For a committee of ${k} equals? And how many of these committees contain none of the ${e} oldest members?`, [['Posts', a], ['Equals', c], ['None of them', bin(n - e, k)]], [`Posts: ${range(n - k + 1, n).reverse().join(' · ')} = ${comma(a)}.`, `Equals: each committee was counted once for each of its ${fact(k)} orders. ${comma(a)} / ${fact(k)} = ${comma(c)}.`, `None of the oldest: choose all ${k} from the other ${n - e}. That is ${range(n - e - k + 1, n - e).reverse().join(' · ')} / ${fact(k)} = ${comma(bin(n - e, k))}.`, 'The question is always: does another order give another result?']); };
const notNone = (r) => { const q = int(r, 5, 12), L = int(r, 4, 6), A = sample(r, NAMES, int(r, 1, 3)).sort(), v = A.length, all = q ** L, none = (q - v) ** L, one = L * v * (q - v) ** (L - 1), T = v > 1 ? `the letters ${A.slice(0, -1).join(', ')} and ${A.at(-1)}` : `the letter ${A[0]}`; if (all > 5e6) return null;
  return nums(`Words of ${L} letters are made from an alphabet of ${q} letters. In this alphabet, ${T} ${v > 1 ? 'are' : 'is'} red, the others are black. How many words contain at least one red letter? How many contain red letters in at least two places?`, [['At least one', all - none], ['At least two', all - none - one]], [`All words: $${q}^${L}$ = ${comma(all)}. Only black ones: $${q - v}^${L}$ = ${comma(none)}.`, `At least one: ${comma(all)} − ${comma(none)} = ${comma(all - none)}.`, `Exactly one red place: ${L} places${v > 1 ? `, ${v} letters for it` : ''}, and $${q - v}^${L - 1}$ ways for the rest: ${comma(one)}.`, `At least two: ${comma(all - none)} − ${comma(one)} = ${comma(all - none - one)}. Counting what one doesn’t want is often easier.`]); };
const sameCount = (r) => { const n = int(r, 9, 16), k = int(r, 3, 4), W = `C(${n}, ${k})`;
  return mark(r, `$\\binom{${n}}{${k}}$ is the number of ways to choose ${k} things out of ${n}. Tap what is also counted by it. (${W} is another way to write it.)`, [
    [`Bit strings of length ${n} with exactly ${k} ones`, true, 'Choose the places of the ones.'], [`Shortest routes ${k} streets east and ${n - k} streets north`, true, `Of ${n} steps, choose the ${k} that go east.`], [`Sets of ${n - k} numbers from 1 to ${n}`, true, 'Choosing those that stay out is the same as choosing the others.'], [`Ways to write ${n + 1} as a sum of ${k + 1} whole numbers from 1 on, with order`, true, `Of the ${n} gaps between ${n + 1} dots, choose ${k} for a cut.`], [`Ways to paint ${k} of ${n} numbered boxes red`, true, 'Only which boxes counts, not the order of painting.'],
    [`Ways to give ${k} different prizes to ${k} of ${n} people`, false, `Here the order counts: ${fact(k)} times as many.`], [`Words of ${k} letters from an alphabet of ${n} letters`, false, `Letters may repeat, and their order counts: $${n}^${k}$.`], [`Teams of ${k} out of ${n} people, with a captain`, false, `There are ${k} captains for each team.`], [`Ways to put ${k} different books into ${n} boxes, any number in each`, false, `Each book chooses freely: $${n}^${k}$.`], [`Sets of at most ${k} numbers from 1 to ${n}`, false, 'The smaller sets come on top.'], [`Shortest routes ${k} streets east and ${n} streets north`, false, `That is ${k} out of ${n + k} steps.`],
  ], null); };
const twiceCounted = (r) => { const a = int(r, 5, 14), b = int(r, 5, 14), k = int(r, 3, 5), n = a + b, good = bin(n, k) - bin(a, k) - bin(b, k);
  return flawed(r, `A team of ${k} is chosen from ${a} coders and ${b} testers, with at least one of each kind. How many teams are there?`, [
    [`The order within a team doesn’t count. So without the condition there are $\\binom{${n}}{${k}}$ = ${comma(bin(n, k))} teams.`, `The order within a team doesn’t count. So without the condition there are ${range(n - k + 1, n).reverse().join(' · ')} = ${comma(fall(n, k))} teams.`, 'That number counts each team once for each order of its members.'],
    [`We count the teams that break the condition and take them away.`, `We choose one coder and one tester first, then the others freely. That gives ${a} · ${b} · $\\binom{${n - 2}}{${k - 2}}$ teams, and no team is counted twice.`, 'A team with two coders is counted twice, as either of them may have been the first one.'],
    [`$\\binom{${a}}{${k}}$ = ${bin(a, k)} teams have only coders, and $\\binom{${b}}{${k}}$ = ${bin(b, k)} only testers.`, `$\\binom{${a}}{${k}}$ = ${bin(a, k)} teams have no coder, and $\\binom{${b}}{${k}}$ = ${bin(b, k)} no tester.`, `Without a coder, all ${k} come from the ${b} testers.`],
    ['No team can be of both kinds. So we may add these two numbers.', 'Some teams are of both kinds. So we have to add those again.', `A team of ${k} can’t have only coders and only testers at once.`],
    [`So there are ${comma(bin(n, k))} − ${bin(a, k)} − ${bin(b, k)} = ${comma(good)} teams.`],
  ], ['One may only subtract if the order counts.', 'The condition doesn’t change the number of teams.'], { data: { a, b, k } }); };

// ---------- Identities
const coefficient = (r) => { const a = int(r, 1, 5), b = pick(r, [-5, -4, -3, -2, -1, 1, 2, 3, 4, 5]), n = int(r, 5, 12), k = int(r, 2, n - 1), c = bin(n, k) * a ** k * b ** (n - k); if (Math.abs(c) > 9e6) return null; const ax = a === 1 ? 'x' : `${a}x`;
  return nums(`Multiply out $(${ax} ${b < 0 ? '-' : '+'} ${Math.abs(b)})^{${n}}$. What number stands before $x^{${k}}$? What do all ${n + 1} of these numbers add up to?`, [['Before the power', c], ['All together', (a + b) ** n]], [`Of the ${n} brackets, ${k} give ${ax}, the others ${neg(b)}. There are $\\binom{${n}}{${k}}$ = ${bin(n, k)} ways to choose them.`, `$${bin(n, k)} \\cdot ${a === 1 ? '' : `${a}^{${k}} \\cdot `}(${b})^{${n - k}}$ = ${neg(comma(c).replace('−', '-')).replace('-', '−')}.`, `For the sum, put x = 1: $(${a + b})^{${n}}$ = ${comma((a + b) ** n).replace('-', '−')}.`]); };
const compositions = (r) => { const n = int(r, 14, 60), k = int(r, 2, n > 30 ? 4 : 5), j = int(r, 2, 11);
  return nums(`Write ${n} as a sum of whole numbers from 1 on, where the order counts. The number of ways is a power of 2: which one? And if the first part is ${j}? In how many ways can one do it with exactly ${k} parts?`, [['All: 2 to the', n - 1], [`First part ${j}: 2 to the`, n - j - 1], [`${k} parts`, bin(n - 1, k - 1)]], [`Put ${n} dots in a row. Between them are ${n - 1} gaps. In each gap one cuts or doesn’t: $2^{${n - 1}}$.`, `${k} parts need ${s(k - 1, 'cut')}:$\\binom{${n - 1}}{${k - 1}}$ = ${comma(bin(n - 1, k - 1))}.`, `First part ${j}: the first ${j - 1 ? `${s(j - 1, 'gap')} without a cut, then a cut` : 'gap is cut'}. ${n - 1 - j} gaps are free: $2^{${n - j - 1}}$.`, 'So sums become sets of gaps, and those are easy to count.']); };
const binFacts = (r) => { const n = int(r, 8, 40), k = int(r, 2, Math.floor((n - 3) / 2)), B = (a, b) => `\\binom{${a}}{${b}}`;
  return mark(r, 'Tap the lines that are right.', [
    [`$${B(n, k)} = ${B(n, n - k)}$`, true, 'Choosing who comes is choosing who stays.'], [`$${B(n, k)} = ${B(n - 1, k - 1)} + ${B(n - 1, k)}$`, true, 'With the last element or without it.'], [`$${B(n, 0)} + ${B(n, 1)} + … + ${B(n, n)} = 2^{${n}}$`, true, 'Both sides count all subsets.'], [`$${k}\\,${B(n, k)} = ${n}\\,${B(n - 1, k - 1)}$`, true, 'Team with captain: choose the team first, or the captain first.'], [`$${B(n, 0)} - ${B(n, 1)} + … ${n % 2 ? '-' : '+'} ${B(n, n)} = 0$`, true, 'Put x = 1 and y = −1 into the binomial theorem.'],
    [`$${B(n, k)} = ${B(n - 1, k - 1)} + ${B(n - 1, k + 1)}$`, false, `Without the last element, there are still ${k} to choose.`], [`$${B(n, k)} = ${B(n - 1, k)} \\cdot ${n}$`, false, 'The cases with and without the last element are added.'], [`$${B(n, 0)} + ${B(n, 1)} + … + ${B(n, n)} = ${n}^2$`, false, 'Each element is in or out: a power of 2.'], [`$${B(n, k)} = ${B(n, k + 1)}$`, false, `They only agree if ${k} and ${k + 1} add up to ${n}.`], [`$${B(n, 1)} = ${B(n, n)}$`, false, `The first is ${n}, the second is 1.`],
  ], null); };
const pascal = (r) => { const n = int(r, 9, 900), k = int(r, 3, n - 4);
  return proof(PUT, `The number of ${k}-element subsets of ${n} people is the sum of $\\binom{${n - 1}}{${k - 1}}$ and $\\binom{${n - 1}}{${k}}$.`, [
    ['Pick out one of the people, say Eva.', []],
    [`The subsets with Eva need ${k - 1} more out of the other ${n - 1}: $\\binom{${n - 1}}{${k - 1}}$.`, [0]],
    [`Those without her take all ${k} out of the other ${n - 1}: $\\binom{${n - 1}}{${k}}$.`, [0]],
    ['Each subset is of exactly one of these kinds.', [0]],
    ['So the two numbers add up to the number of all subsets.', [1, 2, 3]],
  ], ['Split the subsets into two kinds that don’t overlap.', 'No factorial was needed. That is how Pascal’s triangle is filled.'], { data: { n, k } }); };
const captain = (r) => { const n = int(r, 9, 900), k = int(r, 3, n - 4);
  return proof(PUT, `$${k} \\cdot \\binom{${n}}{${k}} = ${n} \\cdot \\binom{${n - 1}}{${k - 1}}$.`, [
    [`Count the teams of ${k} out of ${n} people, with one member as captain.`, []],
    [`Team first: $\\binom{${n}}{${k}}$ ways, then ${k} ways for the captain. That is the left side.`, [0]],
    [`Captain first: ${n} ways, then $\\binom{${n - 1}}{${k - 1}}$ ways for the rest. That is the right side.`, [0]],
    ['Both ways count the same thing. So the numbers are equal.', [1, 2]],
  ], ['Is there one thing that both sides count?', 'Counting twice replaces a calculation with factorials.'], { data: { n, k } }); };
const cuts = (r) => { const n = int(r, 5, 900);
  return proof(PUT, `There are $2^{${n - 1}}$ ways to write ${n} as a sum of whole numbers from 1 on, if the order counts.`, [
    [`Put ${n} dots in a row. There are ${n - 1} gaps between them.`, []],
    ['A sum tells us where to cut: after the first part, after the second, and so on.', [0]],
    ['And each choice of gaps to cut gives a sum: the lengths of the pieces.', [0]],
    ['So there are as many sums as there are sets of gaps.', [1, 2]],
    [`Each of the ${n - 1} gaps is in the set or not. So there are $2^{${n - 1}}$.`, [0, 3]],
  ], ['Turn a sum into something that is easy to count.', 'A perfect pairing of two sets shows that they are equally large, without counting either.'], { data: { n } }); };

// ---------- Conditional chance
const EV = (r, m) => { const v = int(r, 2, m), w = int(r, m - 2, m + 3), p = pick(r, [2, 3]); return pick(r, [[`the sum is ${w}`, (a, b) => a + b === w], [`the sum is at least ${w}`, (a, b) => a + b >= w], [`the first die shows ${v}`, (a) => a === v], [`at least one die shows ${v}`, (a, b) => a === v || b === v], [`the larger number is ${v}`, (a, b) => Math.max(a, b) === v], [`both dice show different numbers`, (a, b) => a !== b], [`the sum is divisible by ${p}`, (a, b) => (a + b) % p === 0], ['the first die shows more than the second', (a, b) => a > b], ['the first die shows an even number', (a) => a % 2 === 0]]); };
const dicePairs = (m) => range(1, m).flatMap((a) => range(1, m).map((b) => [a, b]));
const given = (r) => { const m = pick(r, [4, 6, 8, 10, 12]), [ta, A] = EV(r, m), [tb, B] = EV(r, m); if (ta === tb) return null; const P = dicePairs(m), nb = P.filter((x) => B(...x)), nab = nb.filter((x) => A(...x)); if (nab.length < 1 || nab.length === nb.length || nb.length < 3) return null;
  return nums(`Two fair dice with ${m} faces are rolled. We learn: ${tb}. What is the probability now that ${ta}? And what was it before we learned that?`, [['Now', nab.length / nb.length, 0.002], ['Before', P.filter((x) => A(...x)).length / P.length, 0.002]], [`All ${m * m} pairs are equally likely. In ${nb.length} of them ${tb}.`, `In ${nab.length} of these, ${ta}: ${nab.length}/${nb.length} ≈ ${f(nab.length / nb.length, 3)}.`, `Before, it was ${P.filter((x) => A(...x)).length} of all ${m * m}: ${f(P.filter((x) => A(...x)).length / P.length, 3)}.`, 'What we learn makes the world smaller. Then one counts again.']); };
const sources = (r) => { const w = pick(r, [[50, 30, 20], [60, 30, 10], [40, 40, 20], [70, 20, 10], [50, 25, 25], [45, 35, 20]]), e = range(1, 3).map(() => int(r, 1, 12)); if (new Set(e).size < 3) return null; const i = int(r, 0, 2), T = sum(w.map((x, j) => x * e[j])) / 100;
  return nums(`${w[0]}% of all requests go to server A, ${w[1]}% to B and ${w[2]}% to C. A fails on ${e[0]}% of its requests, B on ${e[1]}% and C on ${e[2]}%. What percentage of all requests fail? A request has failed: with what probability was it at ${'ABC'[i]}?`, [['Fail, in %', T, 0.02], [`At ${'ABC'[i]}`, (w[i] * e[i]) / 100 / T, 0.003]], [`Take 10,000 requests. Failures at A: ${w[0] * 100} · ${e[0]}% = ${w[0] * e[0]}, at B ${w[1] * e[1]}, at C ${w[2] * e[2]}.`, `Together ${sum(w.map((x, j) => x * e[j]))} of 10,000: ${f(T, 2)}%.`, `${w[i] * e[i]} of them at ${'ABC'[i]}: ${f((w[i] * e[i]) / 100 / T, 3)}.`, 'Split into cases, add up. Then look back from the result to the cases.']); };
const indepFacts = (r) => { const P = dicePairs(6), F = [], seen = new Set(); for (let i = 0; i < 160 && F.length < 26; i++) { const [ta, A] = EV(r, 6), [tb, B] = EV(r, 6), key = [ta, tb].sort().join(); if (ta === tb || seen.has(key)) continue; seen.add(key); const a = P.filter((x) => A(...x)).length, b = P.filter((x) => B(...x)).length, c = P.filter((x) => A(...x) && B(...x)).length; if (!a || !b || a === 36 || b === 36) continue; const ok = c * 36 === a * b; F.push([`${ta[0].toUpperCase() + ta.slice(1)}; ${tb}`, ok, `Chances ${a}/36 and ${b}/36, both together ${c}/36. The product is ${frac(a * b, 1296)}, ${ok ? 'the same' : `not ${frac(c, 36)}`}.`]); }
  if (!F.some((x) => x[1])) return null; return mark(r, 'Two fair dice are rolled. Tap the pairs of events that are independent.', F, 'Independent means: the chance for both is the product. That is a matter of numbers, not of feeling.'); };
const pairwise = (r) => { const n = int(r, 2, 900), q = comma(n * n);
  return proof(PUT, `x and y are drawn at random from the numbers 0 to ${n - 1}, and z is the remainder of x + y on division by ${n}. Then each two of the three are independent, but not all three.`, [
    [`There are ${q} equally likely results, one for each pair (x, y).`, []],
    ['Any two of the three numbers settle the third. So each pair of values for these two occurs in exactly one result.', [0]],
    [`So any two have each pair of values with the chance 1/${q} = 1/${n} · 1/${n}. They are independent.`, [1]],
    ['But x = 0, y = 0 and z = 1 never occur together. If all three were independent, this would have a chance above 0.', []],
    ['So each two are independent, and all three together are not.', [2, 3]],
  ], ['Does one of the three tell you anything about another one? And two of them about the third?', 'So from checking all pairs one can’t conclude anything about three at a time.'], { data: { n } }); };
const complementInd = (r) => { const p = int(r, 1, 999) / 10;
  return proof(PUT, `A and B are independent, and A has the chance ${p}%. Then “A happens” and “B doesn’t happen” are independent too.`, [
    ['A happens either with B or without B. So P(A without B) = P(A) − P(A and B).', []],
    ['P(A and B) = P(A) · P(B), as A and B are independent.', []],
    ['So P(A without B) = P(A) · (1 − P(B)).', [0, 1]],
    [`1 − P(B) is the chance that B doesn’t happen. So this is ${p}% of it, the product of both chances.`, [2]],
  ], ['Split A into two parts.', 'Learning nothing from B means learning nothing from “not B” either.'], { data: { p } }); };

// ---------- Averages by parts
const largest = (r) => { const m = int(r, 3, 16), q = int(r, m, 20), v = int(r, 2, m), P = (x) => (Math.min(x, m) * x - Math.min(x - 1, m) * (x - 1)) / (m * q), E = sum(range(1, q).map((x) => x * P(x)));
  return nums(`A fair die with ${m} faces and one with ${q} faces are rolled, and M is the larger number. What is the probability that M = ${v}? What is M on average?`, [[`M = ${v}`, P(v), 0.002], ['Average', E, 0.01]], [`M is at most ${v} if both dice are: ${v} · ${v} of the ${m * q} pairs. M is at most ${v - 1} in ${v - 1} · ${v - 1} of them.`, `So M = ${v} in ${v * v} − ${(v - 1) ** 2} = ${2 * v - 1} pairs: ${2 * v - 1}/${m * q} ≈ ${f(P(v), 3)}.`, `Average: each value from 1 to ${q} times its chance${q > m ? `. Above ${m}, only the second die can give it: ${m}/${m * q} each` : ''}. Together ${f(E, 3)}.`]); };
const counters = (r) => { const m = pick(r, [4, 6, 8, 10, 12, 20]), n = int(r, 8, 300), a = n / m, b = (n - 1) / (m * m), c = (n - 1) / m;
  return nums(`A fair die with ${m} faces is rolled ${n} times. How often does a 1 come, on average? How often is a 1 followed at once by another 1? And how often is a number followed at once by the same number?`, [['1', a, near(a)], ['1 after 1', b, near(b)], ['Same again', c, near(c)]], [`Give each roll a counter that is 1 if it shows a 1. Its average is 1/${m}. ${n} of them: ${f(a, 3)}.`, `There are ${n - 1} neighbouring pairs, each with the chance 1/${m * m}: ${f(b, 3)}.`, `For the same number again, the chance is 1/${m} for each pair: ${f(c, 3)}.`, 'The pairs overlap and influence each other. For averages that doesn’t matter.']); };
const shuffled = (r) => { const n = int(r, 5, 60), k = int(r, 2, n - 1);
  return nums(`${n} numbered cards are shuffled. On average, how many cards lie at the place of their own number? How many pairs of cards have exactly changed places? How many of the first ${k} cards have numbers of at most ${k}?`, [['Own place', 1], ['Changed', 0.5], [`First ${k}`, (k * k) / n, near((k * k) / n)]], [`Each card is at its own place with the chance 1/${n}. ${n} cards: 1 on average.`, `A pair has changed places with the chance 1/(${n} · ${n - 1}). There are ${n} · ${n - 1} / 2 pairs. So 1/2.`, `Each of the first ${k} places has such a number with the chance ${k}/${n}: ${k} · ${k}/${n} ≈ ${f((k * k) / n, 3)}.`, 'The number of cards doesn’t matter for the first two.']); };
const addAverages = (r) => { const a = int(r, 2, 90), b = int(r, 2, 90);
  return proof(PUT, `For any two random numbers X and Y, the average of ${a}X + ${b}Y is ${a} times the average of X plus ${b} times that of Y.`, [
    ['The average of a random number is the sum, over all outcomes w, of its value at w times the chance P(w).', []],
    [`For each outcome, (${a}X(w) + ${b}Y(w)) · P(w) = ${a}X(w) · P(w) + ${b}Y(w) · P(w).`, []],
    ['Add this up over all outcomes. A sum may be split into two sums.', [0, 1]],
    [`Pull out ${a} and ${b}. The two sums left are the averages of X and Y.`, [2]],
  ], ['Go through the outcomes, not through the values.', 'Independence was used nowhere. So it holds even if X and Y are tied together.'], { data: { a, b } }); };
const oneStays = (r) => { const n = int(r, 3, 9000), N = comma(n);
  return proof(PUT, `If ${N} cards are shuffled, on average exactly one card lies at its old place.`, [
    ['Give each card a counter: 1 if it lies at its old place, and 0 otherwise.', []],
    [`A card is equally likely to be at each of the ${N} places. So its counter is 1 with the chance 1/${N}.`, [0]],
    [`The average of a counter is the chance that it is 1. So 1/${N}.`, [1]],
    ['The number of cards at their old places is the sum of all counters.', [0]],
    [`So its average is ${N} times 1/${N}, that is 1.`, [2, 3]],
  ], ['Don’t look at the whole number, but at one card.', 'The cards influence each other. But averages can be added all the same.'], { data: { n } }); };
const averageFlaw = (r) => { const n = int(r, 5, 900), m = pick(r, [n, 2 * n, 3 * n, 5 * n]), q = m / n;
  return flawed(r, `${n} balls are thrown at random into ${m} boxes. How many pairs of balls end up in the same box, on average?`, [
    [`There are ${n} · ${n - 1} / 2 = ${comma((n * (n - 1)) / 2)} pairs of balls. Give each pair a counter: 1 if both are in the same box.`, `There are ${n} · ${n - 1} = ${comma(n * (n - 1))} pairs of balls. Give each pair a counter: 1 if both are in the same box.`, 'That counts each pair twice, once for each order.'],
    [`Wherever the first ball is, the second one is there too with the chance 1/${m}.`, `Both balls are in the same box with the chance 1/${m} · 1/${m}, as they fly independently.`, 'That is the chance for one given box. Any box will do.'],
    ['The average of a counter is the chance that it is 1.'],
    ['The counters influence each other. For the average of their sum that doesn’t matter.', 'The counters influence each other. So their averages can’t simply be added.', 'Averages can always be added, whether independent or not.'],
    [`So the average is ${comma((n * (n - 1)) / 2)} / ${m} = ${f((n * (n - 1)) / 2 / m, 3)}.`],
  ], ['An average has to be a whole number here.', 'A counter may only take the values 0 and 1 if the balls are equal.'], { data: { n, m, q } }); };

// ---------- Spread
const spreadOf = (r) => { const n = int(r, 5, 90) * 4, p = pick(r, [0.1, 0.2, 0.25, 0.5, 0.75, 0.8]), a = int(r, 2, 9), b = int(r, 2, 40), v = n * p * (1 - p);
  return nums(`A counter is 1 with the chance ${p} and 0 otherwise. X is the sum of ${n} such counters, all independent. What are the average and the variance of X? And the variance of ${a}X + ${b}?`, [['Average', n * p, 0.001], ['Variance', v, 0.001], [`${a}X + ${b}`, a * a * v, 0.01]], [`Average: ${n} · ${p} = ${f(n * p)}.`, `One counter: the average of its square is ${p} as well, so the variance is ${p} − ${p}² = ${f(p * (1 - p))}. For independent ones they add up: ${f(v)}.`, `The factor ${a} counts squared, and adding ${b} moves all values alike: ${a}² · ${f(v)} = ${f(a * a * v)}.`]); };
const twoBounds = (r) => { const sd = int(r, 2, 12), mu = int(r, 6, 30) * 10, z = int(r, 2, 8), t = mu + z * sd; if (z * sd >= mu) return null; const M = mu / t, C = 1 / (z * z);
  return nums(`A running time is never negative. It is ${mu} ms on average, with the standard deviation ${sd} ms. What bound does Markov give for the chance of ${t} ms or more? What bound does Chebyshev give for being ${z * sd} ms or more away from the average?`, [['Markov', M, 0.002], ['Chebyshev', C, 0.002]], [`Markov: average / limit = ${mu}/${t} ≈ ${f(M, 3)}. It only knows the average.`, `Chebyshev: variance / distance² = ${sd * sd}/${z * sd}² = 1/${z * z} ≈ ${f(C, 3)}.`, `${t} ms or more is part of “${z * sd} ms or more away”. So its chance is also at most ${f(C, 3)}.`, 'Knowing the spread, one can say much more.']); };
const onlyMean = (r) => { const mu = int(r, 2, 60) * 10, k = int(r, 3, 12), j = int(r, 2, 9);
  return mark(r, `A random number is never negative, and ${mu} on average. Nothing else is known. Tap what is certain.`, [
    [`It is ${comma(k * mu)} or more with a chance of at most 1/${k}.`, true, `Otherwise these cases alone would bring the average above ${mu}.`], [`It is ${comma(j * k * mu)} or more with a chance of at most 1/${j * k}.`, true, 'That is Markov’s bound.'], [`It takes a value of ${mu} or more with a chance above 0.`, true, 'If all values were smaller, so would be the average.'], [`Twice this number is ${2 * mu} on average.`, true, 'Averages may be multiplied.'], [`It is ${2 * mu} or more in at most half of all cases.`, true, 'That is Markov’s bound with the factor 2.'],
    [`It is ${comma(k * mu)} or more with a chance of exactly 1/${k}.`, false, 'That is only the most it can be.'], [`It is ${mu} or more in half of all cases.`, false, 'A few large values can outweigh many small ones.'], [`It is never more than ${comma(k * mu)}.`, false, 'Rarely it may be, with a small chance.'], [`It is ${Math.floor(mu / 2)} or less with a chance of at most 1/2.`, false, 'It may be 0 nearly always, and very large now and then.'], [`Its square is ${comma(mu * mu)} on average.`, false, 'That is only so if it never changes. Otherwise the average of the squares is larger.'], [`It is within ${mu} of ${mu} in at least 3/4 of all cases.`, false, 'For such a bound one has to know the spread.'],
  ], null); };
const markov = (r) => { const t = int(r, 2, 900), mu = int(r, 1, 90), T = comma(t * mu);
  return proof(PUT, `X is never negative and ${mu} on average. Then X ≥ ${T} has a chance of at most 1/${t}.`, [
    [`Let Y be ${T} if X ≥ ${T}, and 0 otherwise.`, []],
    ['Y is never larger than X. For small X, that holds since X isn’t negative.', [0]],
    [`So the average of Y is at most ${mu}.`, [1]],
    [`But the average of Y is ${T} times the chance that X ≥ ${T}.`, [0]],
    [`So this chance is at most ${mu}/${T} = 1/${t}.`, [2, 3]],
  ], ['Replace X by something simpler that isn’t larger.', 'Where would it break if X could be negative? In the second line.'], { data: { t, mu } }); };
const chebyshev = (r) => { const k = int(r, 2, 90), sd = int(r, 2, 90);
  return proof(PUT, `X has the average m and the standard deviation ${sd}. The chance that X is ${k * sd} or more away from m is at most 1/${comma(k * k)}.`, [
    ['Look at the square of the distance, D = (X − m)². It is never negative.', []],
    [`Its average is the variance, ${sd}² = ${sd * sd}.`, [0]],
    [`X is ${k * sd} or more away from m exactly if D ≥ ${k * sd}².`, [0]],
    [`By Markov, the chance for D ≥ ${k * sd}² is at most ${sd}²/${k * sd}².`, [0, 1]],
    [`So the chance we look for is at most 1/${k}² = 1/${comma(k * k)}.`, [2, 3]],
  ], ['For which random number can one use Markov here?', 'Squaring makes both sides count, and turns large distances into very large numbers.'], { data: { k, sd } }); };

// ---------- The union bound
const birthday = (r) => { const n = int(r, 4, 60), m = int(r, 4, 90) * 100, B = (n * (n - 1)) / 2, no = range(0, n - 1).reduce((a, i) => a * (1 - i / m), 1);
  return nums(`${n} keys are hashed into ${comma(m)} places, all equally likely. Add up the chances of a collision over all pairs: what bound does this give for the chance of any collision? What is the true chance? And how many places does one need so that this bound is at most 1/2?`, [['Bound', B / m, near(B / m)], ['True', 1 - no, near(1 - no)], ['Places', 2 * B]], [`${n} · ${n - 1} / 2 = ${comma(B)} pairs, each with the chance 1/${comma(m)}: ${f(B / m)}.`, `No collision: the keys come one by one, and each avoids those before it. $\\frac{${m}}{${m}} \\cdot \\frac{${m - 1}}{${m}} \\cdots \\frac{${m - n + 1}}{${m}}$ ≈ ${f(no)}. So the true chance is ${f(1 - no)}.`, `${comma(B)}/m ≤ 1/2 means m ≥ ${n} · ${n - 1} = ${comma(2 * B)}.`, 'So the table has to grow with the square of the number of keys.']); };
const repeat = (r) => { const n = int(r, 2, 90) * 1000, q = pick(r, [2, 4, 10]), g = pick(r, [100, 1000, 10000]), K = (x) => { let k = 0; while (q ** k < x * g) k++; return k; }, k = K(n);
  return nums(`A test errs with a chance of at most 1/${q}. Repeated k times, it errs with a chance of at most $1/${q}^k$. It is used on ${comma(n)} numbers. How large must k be so that, by adding up, the chance of any error is at most 1/${comma(g)}? And if there are a thousand times as many numbers?`, [['k', k], ['Later', K(1000 * n)]], [`All together: at most ${comma(n)} · $1/${q}^k$.`, `This has to be at most 1/${comma(g)}. So $${q}^k$ ≥ ${comma(n * g)}.`, `$${q}^{${k - 1}}$ is less than that, and $${q}^{${k}}$ is enough. So k = ${k}.`, `A thousand times as many: ${K(1000 * n) - k} more, so ${K(1000 * n)}. k only grows like the logarithm. So much safety costs little.`]); };
const unionFacts = (r) => { const n = int(r, 3, 40), p = pick(r, [0.001, 0.002, 0.005, 0.01]), P = f(p * 100, 2), T = f(n * p * 100, 2), A = f(100 - n * p * 100, 2);
  return mark(r, `A job has ${n} steps. Each fails with a chance of ${P}%. Nothing is known about how the failures depend on each other. Tap what is certain.`, [
    [`Some step fails with a chance of at most ${T}%.`, true, 'The chances added up are always enough.'], [`All goes well with a chance of at least ${A}%.`, true, 'The rest to 100%.'], [`On average there are ${f(n * p, 3)} failures.`, true, 'Averages can be added without any condition.'], [`Some step fails with a chance of at least ${P}%.`, true, 'The first step alone brings that much.'],
    [`Some step fails with a chance of exactly ${T}%.`, false, 'If two steps can fail together, it is less.'], [`All goes well with a chance of exactly $(1 - ${p})^{${n}}$.`, false, 'For that the steps would have to be independent.'], [`Two steps never fail in the same run.`, false, 'Nothing is known about that.'], [`Some step fails with a chance of ${P}%.`, false, 'Only if all steps always fail together.'], [`All ${n} steps fail together with a chance of exactly $${p}^{${n}}$.`, false, 'For that they would have to be independent.'],
  ], 'The union bound needs no independence. That is its strength.'); };
const unionProof = (r) => { const n = int(r, 3, 9000), N = comma(n);
  return proof(PUT, `The chance that at least one of ${N} events happens is at most the sum of their chances.`, [
    ['Give each event a counter: 1 if it happens, 0 if not. Let X be the sum of all counters.', []],
    ['The average of X is the sum of the chances of all events.', [0]],
    ['Let Y be 1 if at least one event happens, and 0 otherwise. Then Y is never larger than X.', [0]],
    ['The average of Y is the chance that at least one event happens.', [2]],
    ['As Y is at most X, the same holds for their averages. So this chance is at most the sum.', [1, 2, 3]],
  ], ['Compare “at least one” with “how many”.', 'Events that happen together make X larger than Y. So the bound is exact if they never do.'], { data: { n } }); };
const safeTable = (r) => { const n = int(r, 3, 900);
  return proof(PUT, `If ${n} keys go into ${comma(n * n)} places at random, there is no collision with a chance of more than 1/2.`, [
    [`There are ${n} · ${n - 1} / 2 pairs of keys.`, []],
    [`Each pair collides with the chance 1/${comma(n * n)}.`, []],
    [`So some pair collides with a chance of at most ${n} · ${n - 1} / 2 · 1/${comma(n * n)}.`, [0, 1]],
    [`That is less than 1/2, as ${n - 1} is less than ${n}.`, [2]],
    ['So with a chance of more than 1/2, no pair collides.', [3]],
  ], ['Which events have to be avoided, and how many are there?', 'So a few tries are enough to find a function without collisions. Perfect hashing uses that.'], { data: { n } }); };

// ---------- Add, take away, add again
const lcm = (a, b) => (a / gcd(a, b)) * b;
const threeSets = (r) => { const L = sample(r, range(2, 15), 3).sort((a, b) => a - b), [a, b, c] = L; if (b % a === 0 || c % a === 0 || c % b === 0 || (gcd(a, b) === 1 && gcd(a, c) === 1 && gcd(b, c) === 1)) return null; const N = int(r, 20, 200) * 10, n = (x) => Math.floor(N / x), P = [[a, b], [a, c], [b, c]].map(([x, y]) => lcm(x, y)), T = lcm(P[0], c), S1 = n(a) + n(b) + n(c), S2 = sum(P.map(n)), S3 = n(T), q = [[a, b], [a, c], [b, c]].find(([x, y]) => gcd(x, y) > 1);
  return nums(`How many of the numbers from 1 to ${comma(N)} can be divided by at least one of ${a}, ${b} and ${c}? And how many by exactly one of them?`, [['At least one', S1 - S2 + S3], ['Exactly one', S1 - 2 * S2 + 3 * S3]], [`One at a time: ${n(a)} + ${n(b)} + ${n(c)} = ${S1}. But a number with two of the divisors is counted twice, and one with all three is counted three times.`, `Divisible by two of them means: divisible by their least common multiple. For ${q[0]} and ${q[1]} that is ${lcm(...q)}, not ${q[0] * q[1]}. So the pairs have ${P.map((x) => `${n(x)} (by ${x})`).join(', ')}, together ${S2}.`, `All three: ${n(T)} (by ${T}).`, `At least one: a number with all three was added 3 times and taken away 3 times, so add it once more. ${S1} − ${S2} + ${S3} = ${comma(S1 - S2 + S3)}.`, `Exactly one: now a number with two has to count 0 = 2 − 2, and one with three 0 = 3 − 2 · 3 + 3. So ${S1} − 2 · ${S2} + 3 · ${S3} = ${comma(S1 - 2 * S2 + 3 * S3)}.`]); };
const keypad = (r) => { const [a, b, c] = [int(r, 2, 10), int(r, 2, 10), int(r, 1, 6)], n = int(r, 3, 6), T = a + b + c, pw = (x) => x ** n, all = pw(T) - pw(a + b) - pw(a + c) - pw(b + c) + pw(a) + pw(b) + pw(c), two = pw(a + b) + pw(a + c) + pw(b + c) - 2 * (pw(a) + pw(b) + pw(c)); if (all > 9e6) return null;
  return nums(`A keypad has ${a} letters, ${b} digits and ${c} ${c === 1 ? 'sign' : 'signs'}. A password has ${n} characters, and characters may repeat. How many passwords contain all three kinds? And how many contain exactly two kinds?`, [['All three', all], ['Exactly two', two]], [`Count what is missing: that is easier than what is there. In all there are $${T}^${n}$ = ${comma(pw(T))}.`, `Without signs: $${a + b}^${n}$ = ${comma(pw(a + b))}. Without digits: $${a + c}^${n}$ = ${comma(pw(a + c))}. Without letters: $${b + c}^${n}$ = ${comma(pw(b + c))}.`, `A password of letters only lacks two kinds, so it was taken away twice. Add these back once: $${a}^${n} + ${b}^${n} + ${c}^${n}$ = ${comma(pw(a) + pw(b) + pw(c))}.`, `All three: ${comma(pw(T))} − ${comma(pw(a + b) + pw(a + c) + pw(b + c))} + ${comma(pw(a) + pw(b) + pw(c))} = ${comma(all)}.`, `Exactly two: from the ${comma(pw(a + b) + pw(a + c) + pw(b + c))} take away those with one kind. Each of these was in two of the counts, so take them away twice: ${comma(two)}.`]); };

// ---------- One step ahead
const backToStart = (r) => { const w = [0, 1, 2].map(() => int(r, 6, 19) * 5), [p, q, t] = w.map((x) => x / 100); if (new Set(w).size < 2) return null; const E = (1 + p + p * q) / (p * q * t), E3 = 1 + (1 - t) * E, dec = (x) => f(x, 4);
  return nums(`An upload has three parts. Part 1 gets through with chance ${w[0]}%, part 2 with ${w[1]}%, part 3 with ${w[2]}%, each try independent of all others. If a part fails, you start again with part 1. How many parts do you send on average until all is done? And how many more on average, if parts 1 and 2 have just got through?`, [['From the start', E, E / 50], ['From part 3', E3, E3 / 50]], ['Give each situation a letter: x, y, z are the average numbers still to send before part 1, 2 and 3. Then look one step ahead.', `One is sent in any case. If it fails, one is back at x: z = 1 + ${dec(1 - t)}x, y = 1 + ${dec(1 - q)}x + ${dec(q)}z, x = 1 + ${dec(1 - p)}x + ${dec(p)}y.`, `Put z into y, and y into x. What is left: x · ${dec(p)} · ${dec(q)} · ${dec(t)} = 1 + ${dec(p)} + ${dec(p)} · ${dec(q)}.`, `So x = ${dec(1 + p + p * q)} / ${dec(p * q * t)} ≈ ${f(E, 2)}, and z = 1 + ${dec(1 - t)} · ${f(E, 2)} ≈ ${f(E3, 2)}.`, 'The failure costs so much because it takes all the work with it. Saving after each part would help.']); };
const ruin = (r) => { const u = pick(r, [30, 35, 40, 45, 48, 52, 55, 60, 65, 70]), N = int(r, 4, 12), i = int(r, 1, N - 1), p = u / 100, k = (1 - p) / p, h = (1 - k ** i) / (1 - k ** N), M = int(r, 10, 60), j = int(r, 2, M - 2); if (h < 0.02 || h > 0.98) return null;
  return nums(`You have ${i} ${i === 1 ? 'coin' : 'coins'} and win a coin in each round with chance ${u}%, else you lose one. You stop at ${N} coins or at 0. With what chance do you get to ${N}? In another game each round is fair. You have ${j} coins there and stop at ${M} or 0. How many rounds does it take on average?`, [[`Chance of ${N}`, h, 0.005], ['Rounds', j * (M - j)]], [`Let h(k) be the chance with k coins. One round ahead: h(k) = ${f(p, 2)} · h(k + 1) + ${f(1 - p, 2)} · h(k − 1). So h(k + 1) − h(k) is ${f(1 - p, 2)}/${f(p, 2)} ≈ ${f(k, 4)} times h(k) − h(k − 1).`, `So the steps from h(0) = 0 up to h(${N}) = 1 have the same factor from one to the next: d, ${f(k, 3)}d, … That is a geometric sum.`, `h(${i}) = (1 − $${f(k, 4)}^{${i}}$) / (1 − $${f(k, 4)}^{${N}}$) ≈ ${f(h, 3)}.`, `Fair game: T(k) = 1 + (T(k − 1) + T(k + 1))/2, and T is 0 at both ends. k · (${M} − k) fits: its two neighbours have an average that is smaller by 1.`, `So ${j} · ${M - j} = ${comma(j * (M - j))} rounds.`]); };

export default [38, 'Sets, counting and chance',
  S('sets-exactly', 'Work with sets exactly', 38.1, [1250, 90, sizes], [1450, 90, insideOrPart], [1600, 130, setLaws], [1700, 120, oneOf(deMorgan, spreadOut)]),
  S('classes-and-maps', 'Know relations and functions', 38.2, [1400, 100, classesOf], [1500, 80, kinds], [1600, 120, equivs], [1700, 130, bijective], [1800, 120, oneOf(classProof, pigeon)]),
  S('order-or-not', 'Count with or without order', 38.3, [1350, 90, threeWays], [1500, 100, notNone], [1650, 120, sameCount], [1800, 130, twiceCounted]),
  S('count-twice', 'Count the same thing twice', 38.4, [1500, 90, coefficient], [1600, 100, compositions], [1700, 110, binFacts], [1800, 120, oneOf(pascal, captain, cuts)]),
  S('smaller-world', 'Use what you learn', 38.5, [1450, 100, given], [1550, 110, sources], [1700, 160, indepFacts], [1850, 130, oneOf(pairwise, complementInd)]),
  S('add-averages', 'Add averages', 38.6, [1500, 110, largest], [1550, 100, counters], [1650, 110, shuffled], [1750, 120, oneOf(addAverages, oneStays)], [1850, 130, averageFlaw]),
  S('far-from-average', 'Bound what is far from the average', 38.7, [1550, 100, spreadOf], [1650, 100, twoBounds], [1750, 120, onlyMean], [1850, 130, oneOf(markov, chebyshev)]),
  S('any-of-many', 'Bound the chance of any mishap', 38.8, [1600, 140, birthday], [1700, 120, repeat], [1750, 110, unionFacts], [1850, 130, oneOf(unionProof, safeTable)]),
  S('add-take-add', 'Add, take away, add again', 38.9, [1950, 170, threeSets], [2150, 190, keypad]),
  S('one-step-ahead', 'Look one step ahead', 38.95, [2000, 180, backToStart], [2200, 210, ruin]),
];
