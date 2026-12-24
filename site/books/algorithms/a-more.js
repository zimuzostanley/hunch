// More proofs for the levels of chapters 1 to 21 in which lines are put in order. Each entry is a different argument, not the same one with new letters.
// a-index.js mixes them with the proof the level had already.
import { LETTERS, arrange, big, int, nth, pick, range, sample, shuffle, some, up } from './a-kit.js';

const say = (name, r, claim, lines, steps, x = {}) => arrange(r, claim, lines, steps, { ...x, data: { proof: name } });
const lgDown = (n) => Math.floor(Math.log2(n) + 1e-12);
const two = (r) => sample(r, LETTERS.filter((l) => !'OI'.includes(l)), 2);

// ---------- 4 and 5: recursion, shuffles
const power = (r) => { const x = int(r, 2, 99), n = int(r, 5, 200); return say('power', r, `power(x, n) returns x to the power n, for every whole number n ≥ 0. For example power(${x}, ${n}) returns ${x} to the power ${n}.`, [
  ['For n = 0 it returns 1, and that is x to the power 0.', []],
  ['Now let n ≥ 1, and assume that the claim holds for every smaller exponent.', []],
  ['n div 2 is smaller than n. So h is x to the power n div 2.', [1]],
  ['If n is even, twice n div 2 is n. So h · h is right.', [2]],
  ['If n is odd, twice n div 2 is only n − 1. So h · h · x is right.', [2]],
  ['Both kinds of n come out right, and by induction all n do.', [0, 3, 4]],
], ['The base case, a smaller call that can be trusted, and what is done with its result.', 'The two cases do not depend on each other. Either may come first.'], { show: { code: 'def power(x, n):\n    if n == 0:\n        return 1\n    h = power(x, n div 2)\n    if n is even:\n        return h * h\n    return h * h * x' } }); };
const hanoi = (r) => { const [a, b, c] = shuffle(r, sample(r, LETTERS.slice(0, 20), 3)), n = int(r, 3, 60); return say('hanoi', r, `${n} discs of different sizes lie on peg ${a}, the largest at the bottom. No disc may ever lie on a smaller one. They can be brought to peg ${b}, with the help of peg ${c}, in $2^{${n}}-1$ moves.`, [
  ['We show it for every number n of discs. For n = 0 nothing has to be moved, and $2^0-1=0$.', []],
  ['Now let n ≥ 1, and assume that n − 1 discs can be brought from any peg to any other in $2^{n-1}-1$ moves.', []],
  [`So the upper n − 1 discs can go to ${c} first. The largest one lies below everything and is never in the way.`, [1]],
  [`Now ${b} is empty and the largest disc is free. One move takes it there.`, [2]],
  [`Then the n − 1 discs go from ${c} on top of it, as the assumption allows.`, [3]],
  [`Together $2(2^{n-1}-1)+1=2^n-1$ moves. By induction it holds for all n, and so for ${n}.`, [0, 4]],
], ['The two calls are trusted as they stand. What has to be checked is only the one disc between them.']); };
const insideOut = (r) => { const n = int(r, 5, 900); return say('insideOut', r, `${n} items lie on places 1 to ${n}. For i = 1, 2, …, ${n}, swap place i with a place chosen uniformly from 1 to i. Then every order of the items comes out with the same probability, $\\frac{1}{${n}!}$.`, [
  [`Step i has i choices, all equally likely. So every full run of choices has probability $\\frac{1}{${n}!}$.`, []],
  [`Before step ${n}, item number ${n} still lies on place ${n}. So in the final order it lies exactly where step ${n} sent it.`, []],
  [`Hence the final order tells what step ${n} chose. That swap can be undone.`, [1]],
  ['In the same way the order before it tells the choice of the step before, and so on back to step 1.', [2]],
  [`So different runs lead to different orders. There are ${n}! runs and ${n}! orders, so each order comes from exactly one run.`, [3]],
  [`Therefore each order has the probability of a single run, $\\frac{1}{${n}!}$.`, [0, 4]],
], ['Here no invariant is needed. The runs are counted and matched with the orders.', 'The matching works because the last choice can be read off from the result.']); };
const unfair = (r) => { const n = int(r, 4, 900); return say('unfair', r, `${n} items lie on places 1 to ${n}. For i = 1, 2, …, ${n}, swap place i with a place chosen uniformly from all ${n}. Then the ${n}! orders are not all equally likely.`, [
  [`Each of the ${n} steps has ${n} equally likely choices. So there are $${n}^{${n}}$ runs, all equally likely.`, []],
  [`If the ${n}! orders were equally likely, each would come from the same number of runs. So ${n}! would divide $${n}^{${n}}$.`, [0]],
  [`${n - 1} is a factor of ${n}!. So it would divide $${n}^{${n}}$ as well.`, [1]],
  [`${n} leaves remainder 1 when divided by ${n - 1}, and so do all powers of ${n}.`, []],
  [`So ${n - 1} does not divide $${n}^{${n}}$. That is a contradiction, and the orders are not equally likely.`, [2, 3]],
], ['The number of runs does not split evenly among the orders. No tables of chances are needed for that.', 'With a choice from i on there are n! runs, and the sharing works out.']); };

// ---------- 6: heaps
const climbUp = (r) => { const i = int(r, 6, 900), x = int(r, 10, 99); return say('climbUp', r, `A[1..${i - 1}] is a max-heap. The key ${x} is put into slot ${i} and changes places with its parent as long as the parent is smaller. At the end A[1..${i}] is a max-heap.`, [
  [`At the start ${x} is a leaf. At most one pair is in the wrong order: ${x} and its parent.`, []],
  [`Suppose that this is so before a round, and that the parent p is smaller than ${x}. The two are exchanged.`, [0]],
  [`The other child of p was at most p. So both keys now below ${x} are smaller than ${x} or equal to it.`, [1]],
  ['The keys now below p have always been below it. So p is in order with them too.', [1]],
  [`So after the round again only one pair can be wrong: ${x} and its new parent.`, [2, 3]],
  [`The rounds end when ${x} is at the top, or its parent is not smaller. Then no pair is wrong at all.`, [4]],
], ['Sinking has to look at two children, climbing only at one parent.', 'The invariant says where the one possible fault is.']); };
const fewSwaps = (r) => { const k = int(r, 4, 20), n = 2 ** k - 1, c = int(r, 2, 40); return say('fewSwaps', r, `Build-Max-Heap on ${big(n)} = $2^{${k}}-1$ keys makes at most ${big(n - k)} swaps. If a swap costs ${c} units, that is less than ${big(c * n)} units.`, [
  ['The height of a node is its distance from the leaves. In its call, the key of a node of height h sinks at most h levels.', []],
  ['So there are at most as many swaps as all the heights added up.', [0]],
  [`$2^{${k}-j}-1$ nodes have height j or more, for each j from 1 to ${k - 1}.`, []],
  ['Adding these numbers up counts a node of height h exactly h times, once for each j up to h. So it gives the sum of all heights.', [2]],
  [`The powers from $2^1$ to $2^{${k - 1}}$ add up to ${big(2 ** k - 2)}, and ${k - 1} ones are taken away. So there are at most ${big(n - k)} swaps.`, [1, 3]],
], ['Heights are added level by level from below, not node by node.', 'Most nodes are low. That is why the total stays below n.']); };
const deepLarge = (r) => { const k = int(r, 3, 12), n = int(r, 2 ** k, 2 ** k * 12); return say('deepLarge', r, `A max-heap holds ${big(n)} different keys. The ${nth(k)} largest of them is in one of the slots 1 to ${big(2 ** k - 1)}.`, [
  ['On the way from a node up to the root, each key is larger than the one before it.', []],
  [`So if the ${nth(k)} largest key lies at depth d, there are d larger keys above it.`, [0]],
  [`But only ${k - 1} keys are larger. So d is at most ${k - 1}.`, [1]],
  [`Depths 0 to ${k - 1} together have the slots 1 to $2^{${k}}-1=${big(2 ** k - 1)}$. So the key is in one of them.`, [2]],
], ['The heap order only speaks about keys above one another. For this question it is enough.', 'So the few largest keys can be found without looking at the whole heap.']); };
const leafMin = (r) => { const n = int(r, 9, 9000), l = n - (n >> 1); return say('leafMin', r, `A max-heap holds ${big(n)} different keys. Any method that finds the smallest one by comparing keys needs at least ${big(l - 1)} comparisons.`, [
  [`The heap has ${big(l)} leaves. The heap order says nothing about how two leaves compare.`, []],
  ['So before the first comparison, each leaf may be the smallest key.', [0]],
  ['A leaf is out of the race only once it has turned out larger than some other key.', []],
  ['A comparison has only one larger key. So it takes at most one leaf out of the race.', [2]],
  [`At the end only one leaf may be left. So ${big(l - 1)} leaves must go out, and that takes at least ${big(l - 1)} comparisons.`, [1, 3]],
], ['A max-heap is of little help when the smallest key is wanted.', 'Count what one comparison can achieve at best.']); };

// ---------- 7: quicksort
const lastSwap = (r) => { const p = int(r, 1, 60), e = p + int(r, 6, 40); return say('lastSwap', r, `Lomuto’s loop on A[${p}..${e}] is over. The pivot x is in A[${e}], A[${p}..i] has only keys ≤ x, and A[i + 1..${e - 1}] only keys > x. After swapping A[i + 1] and A[${e}], the pivot stands where it belongs in the sorted window.`, [
  [`If i + 1 < ${e}, then A[i + 1] is the first key > x. If not, the swap changes nothing.`, []],
  [`So after the swap x is at place i + 1, and all places from i + 2 to ${e} hold keys > x.`, [0]],
  [`The places ${p} to i have not been touched. They still hold keys ≤ x.`, []],
  ['So the pivot has only keys ≤ x on its left and only larger ones on its right.', [1, 2]],
  ['Sorting the two sides moves no key across the pivot. So x is already in its final place.', [3]],
], ['The loop leaves the pivot at the far end. One swap brings it between the two zones.', 'A first large key goes to the end. That does no harm, since the large zone has no order.']); };
const sortsAll = (r) => { const n = int(r, 6, 900), [f, g] = pick(r, [['random pivots', 'the last key as pivot'], ['median-of-3 pivots', 'the first key as pivot'], ['the middle key as pivot', 'random pivots']]); return say('sortsAll', r, `Partition puts the pivot between the keys ≤ it and the keys ≥ it. Then Quicksort sorts every list of ${n} keys, with ${f} just as with ${g}.`, [
  ['We use induction on the number of keys. A list with no key or one key is sorted already.', []],
  ['After Partition, both sides leave out the pivot. So they are shorter than the whole list.', []],
  ['By the induction hypothesis, the two calls sort the two sides.', [0, 1]],
  ['The calls only move keys within their side. So the left side still has only keys ≤ pivot, and the right side only keys ≥ pivot.', [2]],
  [`Left side, pivot and right side are now one sorted list. So the claim holds for every length, and for ${n}.`, [3]],
], ['How the pivot is chosen decides the speed. It plays no part in this proof.', 'Unlike merge sort, nothing is left to do after the two calls.']); };

// ---------- 8: linear sorting
const rightPlace = (r) => { const [v, w] = up(some(r, 2, 0, 60)), s = int(r, 3, 400); return say('rightPlace', r, `After the running totals of counting sort, C[${v}] = ${s}. Then every key ${v} lands to the left of every key ${w}.`, [
  [`C[${v}] = ${s} counts the keys that are at most ${v}. So the keys ${v} get the places from ${s} downwards.`, []],
  [`Hence every key ${v} lands at place ${s} or further left.`, [0]],
  [`C[${w}] counts these ${s} keys too, then the ones above ${v} and below ${w}, and then the keys ${w}.`, [0]],
  [`From C[${w}] downwards, one place is used for each key ${w}. So they end before place ${s} is reached.`, [2]],
  [`So every key ${w} lands to the right of place ${s}, and every key ${v} does not.`, [1, 3]],
], ['The running totals reserve a block of places for each value, and the blocks do not overlap.', 'Whether equal keys keep their order is another question. This proof says nothing about it.']); };
const makeStable = (r) => { const n = int(r, 8, 900), [i, j] = up(some(r, 2, 1, n)), v = int(r, 1, 99); return say('makeStable', r, `Replace each key A[i] of a list of ${n} by the pair (A[i], i). Compare pairs by the key, and by the number i only if the keys are equal. Then any correct sorting method becomes stable. For example, if A[${i}] = A[${j}] = ${v}, then A[${i}] comes first.`, [
  ['No two pairs are equal, because the numbers i are all different.', []],
  ['So there is only one sorted order of the pairs. Every correct method must return it.', [0]],
  ['In this order the keys rise or stay equal, because the key is compared first.', [1]],
  ['Among equal keys the number i decides in it. So they keep the order they had in A.', [1]],
  [`So the list is sorted, and stably. For ${i} < ${j}: (${v}, ${i}) comes before (${v}, ${j}).`, [2, 3]],
], ['With all pairs different, there is only one right result. So the method can’t choose a wrong one.', 'The price is one extra number for each key.']); };
const topDigit = (r) => { const d = int(r, 3, 6), t = int(r, 1, d), dig = () => range(1, d).map(() => int(r, 0, 9)), a = dig(), b = [...a.slice(0, d - t), ...dig().slice(d - t)]; a[0] ||= 1; b[0] = d === t ? b[0] || 1 : a[0]; if (a[d - t] >= b[d - t]) return null; const x = a.join(''), y = b.join(''); const later = t === d; return say('topDigit', r, `Radix sort works on keys of ${d} digits, last digit first, with stable passes. ${x} and ${y} are two of them. Then ${x} comes before ${y} at the end.`, [
  [`Read from the left, the first digit in which they differ is digit ${t} from the right: ${a[d - t]} and ${b[d - t]}.`, []],
  [`So after pass ${t}, ${x} is before ${y}, whatever their order was before.`, [0]],
  [later ? 'This is the leftmost digit. So there is no later pass.' : `Each later pass looks at a digit in which both are equal.`, [0]],
  [later ? 'So nothing can change their order any more.' : 'Such a pass is stable. So it leaves the order of the two as it is.', [2]],
  [`So ${x} is still before ${y} at the end.`, [1, 3]],
], ['For each pair of keys there is one pass that decides, and stability protects its decision.', 'This argument looks at two keys through all passes. The usual one looks at all keys in one pass.']); };
const cPasses = (r) => { const n = int(r, 20, 900), c = int(r, 2, 6); return say('cPasses', r, `${n} whole numbers from 0 to $${n}^{${c}}-1$ can be sorted in ${big(2 * c * n)} steps, if a counting sort of m keys with b counters takes m + b steps.`, [
  [`Write the numbers in base ${n}. Then each has at most ${c} digits.`, []],
  [`A digit has one of ${n} values. So a counting sort by one digit needs ${n} counters and takes ${n} + ${n} = ${2 * n} steps.`, [0]],
  [`Counting sort is stable. So ${c} passes, from the last digit to the first, sort the numbers.`, [0]],
  [`That makes ${c} · ${2 * n} = ${big(2 * c * n)} steps.`, [1, 2]],
], ['With the base as large as the number of keys, a pass costs only a fixed number of steps per key.', 'This is not against the bound n lg n. That one is about methods that only compare.']); };

// ---------- 9: selection
const losers = (r) => { const n = int(r, 5, 9000), who = pick(r, ['smallest', 'largest']), x = who === 'smallest' ? 'larger' : 'smaller'; return say('losers', r, `Any method that finds the ${who} of ${big(n)} different keys by comparing them needs at least ${big(n - 1)} comparisons.`, [
  [`Call the ${x} key of a comparison its loser. So each comparison has exactly one loser.`, []],
  [`Suppose that the method names m as the ${who}, though some other key y has never lost.`, [0]],
  [`Then change y so that it is ${who === 'smallest' ? 'smaller' : 'larger'} than all the others. No comparison comes out differently, because y won all of its own before.`, [1]],
  ['So the method still names m, but now that is wrong.', [2]],
  [`Hence each of the ${big(n - 1)} keys other than the one named must have lost at least once.`, [3]],
  [`With one loser per comparison, that takes at least ${big(n - 1)} comparisons.`, [0, 4]],
], ['An adversary argument: what the method has not seen may be changed.', `So the simple scan with ${big(n - 1)} comparisons can’t be beaten.`]); };
const pairsFirst = (r) => { const m = int(r, 3, 4000); return say('pairsFirst', r, `The smallest and the largest of ${big(2 * m)} different keys can be found with ${big(3 * m - 2)} comparisons.`, [
  [`Put the keys into ${big(m)} pairs and compare the two in each pair. That takes ${big(m)} comparisons.`, []],
  ['The smallest key of all is the smaller one of its pair. So it is among the smaller ones.', [0]],
  ['The largest key of all is the larger one of its pair. So it is among the larger ones.', [0]],
  [`Each of these two groups has ${big(m)} keys. Scanning both takes 2 · ${big(m - 1)} comparisons.`, [1, 2]],
  [`Together that is ${big(m)} + ${big(2 * m - 2)} = ${big(3 * m - 2)}.`, [3]],
], [`Two separate scans over all keys would take ${big(4 * m - 2)} comparisons.`, 'After the first round every key can only be one of the two things.']); };

// ---------- 10 and 11: lists, hash tables
const turned = (r) => { const n = int(r, 3, 900); return say('turned', r, `A one-way list of ${n} boxes. At the start cur is its first box and prev is NIL. After the loop below, prev is the head of the same boxes in reverse order.`, [
  ['Invariant: from prev on, the boxes passed so far stand in reverse order. From cur on, the rest stands in the old order. At the start nothing has been passed.', []],
  ['Suppose that it holds, and that cur is not NIL. First, nxt keeps hold of the rest behind cur.', [0]],
  ['Then cur.next = prev puts the box cur in front of the reversed part.', [1]],
  ['prev moves to this box, and cur to nxt. So the invariant holds again, with one box more in the reversed part.', [2]],
  [`After ${n} rounds cur is NIL and nothing is left. So all ${n} boxes stand in reverse order from prev on.`, [3]],
], ['Two lists that together always hold every box: that is what must not be broken.', 'Without nxt the rest would be lost in the second line.'], { show: { code: 'while cur != NIL:\n    nxt = cur.next\n    cur.next = prev\n    prev = cur\n    cur = nxt' } }); };
const runners = (r) => { const a = int(r, 2, 60), c = int(r, 3, 40); return say('runners', r, `A one-way list has ${a} boxes and then leads into a circle of ${c} boxes. Two markers start at its first box. In each round one moves 1 box on and the other 2. Then they stand on the same box after at most ${a + c - 1} rounds.`, [
  [`After ${a} rounds the slow marker enters the circle. The fast one is in it already.`, []],
  [`Let g be the number of boxes that the fast one then lies behind the slow one, in walking direction. g is at most ${c - 1}.`, [0]],
  ['In each round the slow one gets away by 1 and the fast one comes closer by 2. So g falls by exactly 1.', [1]],
  [`So after at most ${c - 1} more rounds g is 0, and they stand on the same box.`, [2]],
  [`Counted from the start, that is at most ${a} + ${c - 1} = ${a + c - 1} rounds.`, [0, 3]],
], ['The gap closes by exactly 1. So the fast marker can’t jump over the slow one unseen.', 'Without a circle the fast marker simply reaches the end.']); };
const coprimeSteps = (r) => { const m = int(r, 8, 400), s = int(r, 2, m - 1), g = (a, b) => (b ? g(b, a % b) : a); if (g(m, s) > 1) return null; return say('coprimeSteps', r, `A hash table has ${m} slots. A search goes on in steps of ${s} from slot to slot, and from the end back to the beginning. Its first ${m} probes hit every slot once.`, [
  [`Suppose that probe i and probe j hit the same slot, with i < j, both among the first ${m}.`, []],
  [`Then (j − i) · ${s} is a multiple of ${m}.`, [0]],
  [`${s} and ${m} have no common divisor above 1. So ${m} divides j − i.`, [1]],
  [`But j − i lies between 1 and ${m - 1}. That is a contradiction.`, [0, 2]],
  [`So the first ${m} probes hit ${m} different slots, and there are no more.`, [3]],
], ['If the step and the table size shared a divisor, the path would close too early.', 'A prime table size, or a power of 2 with odd steps, makes this safe for all keys.']); };
const PRIMES = range(7, 499).filter((n) => range(2, 22).every((d) => n === d || n % d));
const halfReached = (r) => { const m = pick(r, PRIMES), h = int(r, 0, m - 1), q = (m - 1) / 2; return say('halfReached', r, `A hash table has ${m} slots, a prime number. Quadratic probing tries the slots ${h} + i² (mod ${m}) for i = 0, 1, 2, … Its first ${q + 1} probes hit ${q + 1} different slots.`, [
  [`Suppose that the probes with numbers i < j, both at most ${q}, hit the same slot.`, []],
  [`Then j² − i² = (j − i)(j + i) is a multiple of ${m}.`, [0]],
  [`${m} is prime. So it divides j − i or j + i.`, [1]],
  [`But both numbers are at least 1 and at most ${m - 1}. So ${m} divides neither.`, [0]],
  ['That is a contradiction. So no two of these probes hit the same slot.', [2, 3]],
], [`So an insertion is sure to succeed as long as at most ${q} slots are full.`, 'Later probes only repeat: number m − i hits the same slot as number i.']); };
const squareTable = (r) => { const n = int(r, 3, 900); return say('squareTable', r, `${n} fixed keys. A function drawn from a universal family sends them to ${n}² slots. Then with probability more than 1/2, no two keys collide.`, [
  [`There are ${n} · ${n - 1}/2 pairs of keys.`, []],
  [`The family is universal. So each pair collides with probability at most 1/${n}².`, []],
  [`So on average at most ${n - 1}/${2 * n} pairs collide, which is less than 1/2.`, [0, 1]],
  ['By Markov, the chance of at least 1 colliding pair is at most this average.', [2]],
  ['So the chance of no collision is more than 1/2.', [3]],
], ['The average number of collisions is below 1/2, but collisions only come in whole numbers.', 'Slots grow with the square of the keys. That is why the second level uses this only for small groups.']); };
const twoTries = (r) => { const n = int(r, 3, 900), c = int(r, 1, 9); return say('twoTries', r, `A hash function for ${n} keys is drawn again and again, until one is good. Each draw is good with probability more than 1/2, whatever came before, and trying it costs ${big(c * n)} steps. On average fewer than ${big(2 * c * n)} steps are needed.`, [
  ['The first k draws are all bad with probability at most 1/2 to the power k.', []],
  ['So draw number k + 1 is made with at most that probability.', [0]],
  ['The average number of draws is the sum of these probabilities over k = 0, 1, 2, …', []],
  ['So on average fewer than 1 + 1/2 + 1/4 + … = 2 draws are made.', [1, 2]],
  [`With ${big(c * n)} steps each, that is fewer than ${big(2 * c * n)} steps.`, [3]],
], ['The number of draws has no upper limit, but its average is below 2.', 'An average of a counting number is the sum of the chances that it gets that far.']); };

// ---------- 12: search trees
const nextRight = (r) => { const [x, y] = up(some(r, 2, 5, 95)); return say('nextRight', r, `All keys in a search tree are different. The key ${x} has a right child. The leftmost key in its right subtree is ${y}. Then no key of the tree lies between ${x} and ${y}.`, [
  [`In the right subtree of ${x}, ${y} is the smallest key.`, []],
  [`In the left subtree all keys are smaller than ${x}. So below ${x} there is no key between the two.`, [0]],
  [`Now take a key z that is not below ${x}. The ways from the root to z and to ${x} part at some node a, perhaps at z itself.`, []],
  [`${x} and everything below it lie on the same side of a. So z is smaller than all of them or larger than all of them.`, [2]],
  [`Hence z does not lie between ${x} and ${y} either, and the claim is shown.`, [1, 3]],
], ['Keys below x are easy. The keys elsewhere need the place where the ways part.', `So ${y} is what Tree-Successor must return for ${x}.`]); };
const noLeftChild = (r) => { const [z, y] = up(some(r, 2, 5, 95)); return say('noLeftChild', r, `All keys in a search tree are different. The node with key ${z} has two children, and the next larger key in the tree is ${y}. Then ${y} has no left child.`, [
  [`${z} has a right subtree, and the next larger key is the smallest one in it. So ${y} is in there.`, []],
  [`Suppose that ${y} had a left child w. Then w would be smaller than ${y}.`, []],
  [`And w would be in the right subtree of ${z} too. So w would be larger than ${z}.`, [0, 1]],
  [`Then w would lie between ${z} and ${y}. But ${y} is the next larger key: a contradiction.`, [1, 2]],
], [`That is why ${y} can be taken out of its place easily when ${z} is deleted: it has at most one child.`]); };
const samePairs = (r) => { const n = int(r, 8, 900), [a, b] = up(some(r, 2, 1, n)); if (b - a < 2) return null; return say('samePairs', r, `The numbers 1 to ${n} are given in some order. Insertion into a search tree, and quicksort with the first key as pivot and stable splitting, treat the pair ${a} and ${b} alike: both compare the two, or neither does.`, [
  [`Of the numbers from ${a} to ${b}, let m be the one that comes first in the list.`, []],
  [`Every number before m is below ${a} or above ${b}. So it sends ${a} and ${b} the same way, in the tree and in quicksort.`, [0]],
  [`If m is ${a} or ${b}, the other one now meets it. So both methods compare the two.`, [1]],
  ['If m lies strictly between them, they go different ways. So neither method ever compares them.', [1]],
  ['One of these two cases must hold. So the methods always agree.', [2, 3]],
], ['The first number of the range decides, for the tree and for quicksort.', 'As this holds for every pair, both methods make the same number of comparisons.']); };
const depthSum = (r) => { const n = int(r, 6, 900), lo = range(1, n).reduce((t, i) => t + lgDown(i), 0), D = int(r, lo, Math.min((n * (n - 1)) / 2, 3 * lo)); return say('depthSum', r, `${n} different keys are inserted one after another into an empty search tree. At the end their depths add up to ${big(D)}. Then the insertions have compared keys exactly ${big(D)} times.`, [
  ['On its way down, a new key is compared once with each node that it passes.', []],
  ['The nodes it passes are exactly the nodes above the place where it is hung in.', [0]],
  ['Later keys are hung in below. So they never change which nodes are above it.', []],
  ['So each key was compared as often as its depth in the finished tree says.', [1, 2]],
  [`Added up over all ${n} keys, that is ${big(D)}.`, [3]],
], ['The finished tree still shows what each insertion has cost.', 'The first key has depth 0, and it was compared with nothing.']); };
const averageDepth = (r) => { const n = int(r, 9, 900), i = int(r, 2, n - 1); return say('averageDepth', r, `The keys 1 to ${n} are inserted into a search tree in random order. H(m) is 1 + 1/2 + … + 1/m. Then the average depth of the key ${i} is H(${i}) + H(${n - i + 1}) − 2.`, [
  [`Another key j ends up above ${i} exactly if, of all keys from ${i} to j, it is the first to arrive.`, []],
  [`If j is d away from ${i}, these are d + 1 keys. So the chance is 1/(d + 1).`, [0]],
  [`The depth of ${i} is the number of keys above it. So its average is the sum of these chances over all j.`, [1]],
  [`The ${i - 1} smaller keys give 1/2 + … + 1/${i} = H(${i}) − 1, and the ${n - i} larger ones give H(${n - i + 1}) − 1.`, [2]],
  [`Together that is H(${i}) + H(${n - i + 1}) − 2.`, [3]],
], ['One yes-or-no question for each other key, and then the chances are added.', 'So a random tree has an average depth of about 2 ln n. The height needs more work.']); };
const highTail = (r) => { const c = int(r, 2, 60), t = int(r, 2, 14); return say('highTail', r, `h is the height of a random search tree on n keys, and 2 to the power h is at most ${c}n³ on average. Then h is larger than 3 lg n + lg ${c} + ${t} with a probability of at most 1/${big(2 ** t)}.`, [
  [`If h is larger than 3 lg n + lg ${c} + ${t}, then 2 to the power h is larger than ${big(2 ** t)} · ${c}n³.`, []],
  [`2 to the power h is never negative, and its average is at most ${c}n³.`, []],
  [`So by Markov it reaches ${big(2 ** t)} · ${c}n³ with a probability of at most 1/${big(2 ** t)}.`, [1]],
  [`Hence h goes above 3 lg n + lg ${c} + ${t} no more often than that.`, [0, 2]],
], ['A bound on an average also limits how often a value can be far above it.', 'Each extra level halves the chance. For 2 to the power h a level is a factor of 2.']); };

// ---------- 13: red-black trees
const twiceAsLong = (r) => { const b = int(r, 2, 20), x = int(r, 1, 99); return say('twiceAsLong', r, `The node with key ${x} in a red-black tree is black, and it has black-height ${b}. Then no way from it down to a missing child is more than twice as long as another.`, [
  [`By the rule of equal black counts, every such way has exactly ${b} black nodes below ${x}, the missing child included.`, []],
  [`So every way has at least ${b} steps.`, [0]],
  ['A red node has no red child, and a way ends in black. So below each red node on it there is a black one.', []],
  [`So a way has no more red nodes than black ones: at most ${b}. That makes at most ${2 * b} steps.`, [0, 2]],
  [`${2 * b} is twice ${b}. So the longest way is at most twice as long as the shortest.`, [1, 3]],
], ['One rule sets the shortest way, the other one limits the longest.', 'Only black nodes on the short way, red and black by turns on the long one.']); };
const heightFor = (r) => { const n = int(r, 20, 9000), v = 2 * Math.log2(n + 1), k = Math.floor(v); if (v - k < 0.02 || k + 1 - v < 0.02) return null; return say('heightFor', r, `A red-black tree with ${big(n)} keys has height at most ${k}. (A subtree with black-height b has at least 2ᵇ − 1 keys.)`, [
  ['Let h be the height, counted down to the missing children, which are black. On the longest way no two red nodes follow each other.', []],
  ['So at least half of the h nodes below the root are black. The root has black-height h/2 or more.', [0]],
  [`So the tree has at least $2^{h/2}-1$ keys. That is at most ${big(n)}.`, [1]],
  [`So $2^{h/2}\\le ${n + 1}$, and h is at most $2\\lg ${n + 1}$.`, [2]],
  [`That is ${v.toFixed(2)}. As h is a whole number, it is at most ${k}.`, [3]],
], ['Half of the height is black, and black height costs keys.', 'The bound is only an upper limit. Most trees are lower.']); };

// ---------- 15 and 16: tables, greedy choices, codes
const fillOrder = (r) => { const n = int(r, 6, 40), i = int(r, 1, n - 4), j = int(r, i + 3, n), l = j - i + 1; return say('fillOrder', r, `For a chain of ${n} matrices, m[i, j] is computed from all m[i, k] and m[k + 1, j] with i ≤ k < j. The table is filled by length: first all chains of 2 matrices, then of 3, and so on. When m[${i}, ${j}] is computed, all entries that it needs are there.`, [
  [`m[${i}, ${j}] needs the entries for the chains A${i}…Ak and Ak+1…A${j}, with k from ${i} to ${j - 1}.`, []],
  [`Together the two chains have ${l} matrices, and neither is empty.`, [0]],
  [`So each of them has at most ${l - 1} matrices.`, [1]],
  [`m[${i}, ${j}] is for a chain of ${l}. By then all chains with fewer matrices are done.`, []],
  [`So all entries that m[${i}, ${j}] needs are in the table.`, [2, 3]],
], ['An order is right if every arrow of need points to something done before.', 'Row by row from the top would fail: entries further down are needed.']); };
const manyWays = (r) => { const n = int(r, 5, 990); return say('manyWays', r, `There are at least $2^{${n - 2}}$ ways to put brackets into a product of ${n} matrices.`, [
  ['Let P(n) be the number of ways for n matrices. For two matrices there is one way, so P(2) = 1.', []],
  ['For n ≥ 3, the last product can split off only the first matrix, or only the last one.', []],
  ['These are different ways. In both cases n − 1 matrices are left, and they can be bracketed in P(n − 1) ways.', [0, 1]],
  ['So P(n) is at least 2 · P(n − 1): it at least doubles with each matrix.', [2]],
  [`From 2 to ${n} matrices it doubles ${n - 2} times. So P(${n}) is at least $2^{${n - 2}}$.`, [0, 3]],
], ['Only two of the possible splits are counted. For a lower bound that is enough.', 'So trying all brackets is hopeless, and the table with its n² entries is worth it.']); };
const staysAhead = (r) => { const m = int(r, 3, 60), who = pick(r, ['Ada', 'Ben', 'Cleo', 'Dan', 'Eva', 'Finn']); return say('staysAhead', r, `One room. The rule “always take the one that is over first” ends up with ${m} activities. ${who} has another plan without clashes. It has at most ${m} activities too.`, [
  [`The first activity of the rule is over no later than the first one in ${who}’s plan, for no activity is over earlier.`, []],
  [`Suppose the rule’s activity number k is over no later than ${who}’s number k. Then ${who}’s number k + 1 also fits for the rule.`, [0]],
  [`The rule takes the first to be over of those that fit. So its number k + 1 is over no later than ${who}’s number k + 1.`, [1]],
  [`Step by step, the rule’s number ${m} is over no later than ${who}’s number ${m}.`, [2]],
  [`If ${who} had one more, it would fit for the rule as well. But the rule stopped after ${m}, when nothing was left to take.`, [3]],
], ['The greedy plan stays ahead at every step. So it can’t be overtaken at the end.', 'Unlike the exchange proof, this one changes no plan. It only compares two.']); };
const enoughRooms = (r) => { const d = int(r, 3, 30), t = `${int(r, 8, 20)}:${pick(r, ['00', '10', '15', '20', '30', '40', '45', '50'])}`; return say('enoughRooms', r, `Never do more than ${d} activities run at the same time, and at ${t} there are ${d}. All activities must take place. They get rooms in the order in which they begin, and a new room is opened only if no open one is free. Then exactly ${d} rooms are opened.`, [
  ['Suppose that room number k is opened for an activity X. Then the k − 1 rooms opened before are all in use at that moment.', []],
  ['With X, that makes k activities at the same time.', [0]],
  [`So k is at most ${d}: never more than ${d} rooms are opened.`, [1]],
  [`At ${t}, ${d} activities run, each in a room of its own. So at least ${d} rooms are needed.`, []],
  [`At most ${d} and at least ${d}: so it is exactly ${d}.`, [2, 3]],
], ['One moment shows that fewer rooms are not enough. The rule shows that more are not needed.', 'If only one room is there, the question is a different one: which activities to drop.']); };
const noOnlyChild = (r) => { const [v, w] = two(r), f = int(r, 2, 90); return say('noOnlyChild', r, `Every letter is used at least ${f} times in a text. In a best code tree for it, no inner node has only one child.`, [
  [`Suppose that in a best tree, the node ${v} has only one child, ${w}.`, []],
  [`Then put ${w} with everything below it into the place of ${v}.`, [0]],
  ['Every letter still hangs at a leaf. So it is a tree for a code that can be read.', [1]],
  [`The letters below ${v} have one bit less now. There is at least one, so the text gets shorter by ${f} bits or more.`, [1]],
  ['So there would be a better tree than a best one. That can’t be.', [2, 3]],
], ['A question with only one possible answer is a wasted bit.', 'So a best tree with n letters always has exactly n − 1 inner nodes.']); };
const rarerDeeper = (r) => { const [x, y] = two(r), [g, f] = up(some(r, 2, 3, 90)); return say('rarerDeeper', r, `A text uses ${x} ${f} times and ${y} ${g} times. In a best prefix code for it, ${x} never has more bits than ${y}.`, [
  [`Suppose that ${x} has e bits more than ${y} in a best code, with e ≥ 1.`, []],
  [`Let ${x} and ${y} exchange their code words. All other letters keep theirs.`, [0]],
  [`${x} now takes e · ${f} bits less in the text, and ${y} takes e · ${g} bits more.`, [1]],
  [`So the text gets shorter by e · ${f - g} bits, and that is more than 0.`, [2]],
  [`But a best code can’t be made better. So ${x} never has more bits than ${y}.`, [3]],
], ['The exchange costs the rare letter less than it brings to the frequent one.', 'If both were equally frequent, the exchange would change nothing.']); };

// ---------- 18: B-trees
const mostKeys = (r) => { const t = int(r, 2, 60), h = int(r, 2, 9), b = 2 * t; return say('mostKeys', r, `A B-tree with minimum degree ${t} and height ${h} has at most $${b}^{${h + 1}}-1$ keys.`, [
  [`Each node has at most ${b - 1} keys, and so at most ${b} children.`, []],
  [`So there are at most $${b}^i$ nodes at depth i.`, [0]],
  [`Added up over the depths 0 to ${h}, that is at most $\\frac{${b}^{${h + 1}}-1}{${b - 1}}$ nodes.`, [1]],
  [`With at most ${b - 1} keys in each, that makes at most $${b}^{${h + 1}}-1$ keys.`, [0, 2]],
], ['The fullest tree of a given height. The emptiest one gives the bound from below.', 'Here the root is no exception: it may be as full as any other node.']); };
const gapsLeft = (r) => { const n = int(r, 5, 9000), t = int(r, 2, 60); return say('gapsLeft', r, `A B-tree with t = ${t} holds ${big(n)} different keys. Then there are exactly ${big(n + 1)} places in its leaves where a search for an absent key can end.`, [
  [`Put in order, the keys leave ${big(n + 1)} gaps: before the first, between neighbours, and after the last.`, []],
  ['A search only compares with keys of the tree. So all absent keys from one gap end at the same place.', [0]],
  ['Between two different gaps lies a key of the tree. Where the search meets it, the ways part.', [0]],
  ['So different gaps lead to different places.', [2]],
  [`So there are as many places as gaps: ${big(n + 1)}.`, [1, 3]],
], ['The number does not depend on t or on the shape of the tree.', 'In a binary search tree it is the same: n keys, and n + 1 missing children.']); };
const splitCount = (r) => { const t = int(r, 2, 60), n = int(r, 5 * t, 90 * t), q = Math.floor((n - 1) / (t - 1)); return say('splitCount', r, `A B-tree with t = ${t} starts as one empty node. ${big(n)} keys are inserted. Then there are at most ${big(q)} splits.`, [
  ['Each split makes at least one new node.', []],
  ['At the start there was one node. So there are at most as many splits as nodes at the end, minus 1.', [0]],
  [`At the end each node except the root has at least ${t - 1} key${t > 2 ? 's' : ''}, and the root at least 1.`, []],
  [`So all nodes except the root together have at most ${big(n - 1)} keys. There are at most ${big(n - 1)}/${t - 1} of them${(n - 1) % (t - 1) ? `, so at most ${big(q)}` : ''}.`, [2]],
  [`So there are at most ${big(q)} splits.`, [1, 3]],
], ['Splits are counted by what they leave behind.', `On average that is about 1 split in ${t - 1} insertion${t > 2 ? 's' : ''}, however unlucky the order.`].slice(0, t > 2 ? 2 : 1)); };
const levelLeaves = (r) => { const t = int(r, 2, 90), n = int(r, 2, 900) * 10; return say('levelLeaves', r, `A B-tree with t = ${t} starts as one node, and ${big(n)} keys are inserted. Then all leaves have the same depth.`, [
  ['At the start the one node is the only leaf. So the claim is true.', []],
  ['If a node below the root is split, the two halves stand side by side at the old depth. So no leaf changes its depth.', []],
  ['If the root is split, a new root comes on top. So every leaf gets deeper by exactly 1.', []],
  ['Everything else only writes keys into nodes that exist. So equal depths stay equal in every step.', [1, 2]],
  [`By induction all leaves have the same depth after ${big(n)} insertions too.`, [0, 3]],
], ['A B-tree grows at the top. A plain search tree grows at the bottom, and so it can get lopsided.']); };
const innerDelete = (r) => { const t = int(r, 2, 90), [a, k] = up(some(r, 2, 5, 990)); return say('innerDelete', r, `A B-tree has t = ${t}. The key ${k} stands in an inner node and is to be deleted. The child just before it has at least ${t} keys. ${a} is the largest key in the subtree of that child. Then one way down to a leaf is enough.`, [
  [`${a} is larger than all other keys in that subtree, and smaller than ${k}.`, []],
  [`All keys that come after ${k} are larger than ${k}, and so larger than ${a}. So ${a} may take the place of ${k}.`, [0]],
  [`Now ${a} must be deleted from the subtree. It stands in a leaf, for a largest key has no child after it.`, [1]],
  [`The child that we enter for this has at least ${t} keys, one more than it needs.`, []],
  [`So the usual way down, which fills up thin nodes, takes ${a} out of its leaf, and we never go back up.`, [2, 3]],
], ['Keys are only ever taken out of leaves. An inner key is first replaced by its neighbour in order.']); };
const sinkTogether = (r) => { const t = int(r, 2, 90), n = int(r, 2, 900); return say('sinkTogether', r, `In a B-tree with t = ${t} all leaves have the same depth. After ${n} deletions they still have.`, [
  ['If a key is moved over from a neighbour, no node changes its depth.', []],
  ['A merge joins two neighbours of the same depth. Below them everything stays as deep as it was.', []],
  ['If the root gives its last key to a merge, the merged node becomes the new root.', [1]],
  ['Then all leaves move up by exactly 1.', [2]],
  [`So each step changes the depth of all leaves alike, or not at all. After ${n} deletions they are still equal.`, [0, 1, 3]],
], ['The tree gets lower only at the top, as it gets higher only at the top.']); };

// ---------- 19: union-find
const joinCount = (r) => { const n = int(r, 4, 9000); return say('joinCount', r, `${big(n)} members start alone. However they are joined, at most ${big(n - 1)} joins bring two different groups together.`, [
  [`At the start there are ${big(n)} groups.`, []],
  ['A join of two different groups makes one out of them. So there is one group less.', []],
  ['A join inside a group changes nothing.', []],
  [`So after k joins of different groups there are ${big(n)} − k groups.`, [0, 1, 2]],
  [`But at least one group is always left. So k is at most ${big(n - 1)}.`, [3]],
], ['Joins inside a group may come as often as they like. They cost questions, but no changes.', 'For the edges of a graph this means: a forest on n vertices has at most n − 1 edges.']); };
const badOrder = (r) => { const n = int(r, 5, 900), N = (n * (n - 1)) / 2; return say('badOrder', r, `${n} members start alone. In every join, the first list is told the new leader, however long it is. Then ${big(n - 1)} joins can cost ${big(N)} messages.`, [
  ['Let the members come one by one. In join i, the list of all members so far is the first list, and one new member is the second.', []],
  ['Before join i, the first list has i members. So join i costs i messages.', [0]],
  [`After ${big(n - 1)} joins all ${n} members are together.`, [0]],
  [`So the joins cost 1 + 2 + … + ${big(n - 1)} messages.`, [1, 2]],
  [`That is ${n} · ${n - 1}/2 = ${big(N)}.`, [3]],
], ['One bad order is enough to show that a method can be slow.', 'If the shorter list is told instead, this same order costs only 1 message per join.']); };
const fewHigh = (r) => { const k = int(r, 2, 12), q = int(r, 2, 900), n = q * 2 ** k; if (n > 2e6) return null; return say('fewHigh', r, `${big(n)} members are joined by rank. Then at most ${big(q)} of them ever reach rank ${k}. (A root of rank k has at least $2^k$ members in its tree.)`, [
  [`At the moment when a root reaches rank ${k}, it has at least ${big(2 ** k)} members. Paint them all in its colour.`, []],
  [`From then on, these members always hang below a root of rank ${k} or more.`, [0]],
  [`If it is another root, its rank is above ${k} already. So it can’t reach ${k} any more, and no member is painted twice.`, [1]],
  [`So each node that reaches rank ${k} has at least ${big(2 ** k)} members that no other one has.`, [0, 2]],
  [`There are ${big(n)} members. So at most ${big(n)}/${big(2 ** k)} = ${big(q)} nodes reach rank ${k}.`, [3]],
], ['High ranks are rare: each rank more halves the number.', 'This is what makes the later bound for path compression possible.']); };
const shortWalk = (r) => { const n = int(r, 20, 99999), e = lgDown(n); return say('shortWalk', r, `${big(n)} members are joined by rank, without path compression. Then a walk from any member to its root takes at most ${e} steps. (A root of rank k has at least $2^k$ members in its tree.)`, [
  [`A tree has at most ${big(n)} members. So a root of rank k has $2^k\\le ${n}$.`, []],
  [`$2^{${e + 1}}=${big(2 ** (e + 1))}$ is more than that. So no rank is above ${e}.`, [0]],
  ['When a root is hung below another one, its rank is lower than the other’s, or the other’s rises by 1. So each step up leads to a higher rank.', []],
  [`A walk starts at rank 0 or more, ends at ${e} or less, and rises with every step. So it has at most ${e} steps.`, [1, 2]],
], ['Whole numbers that rise strictly within a small range can’t be many.']); };

// ---------- 20: Fibonacci heaps
const payFour = (r) => { const c = int(r, 3, 400), x = pick(r, LETTERS); return say('payFour', r, `One Decrease-Key on ${x} makes ${c} cuts and costs ${c} units. Φ is the number of trees plus twice the number of marks. Then the cost plus the change of Φ is at most 4.`, [
  [`Each cut makes a new tree. So there are ${c} more trees.`, []],
  [`Except for ${x}, all the nodes cut had a mark, and lose it. So at least ${c - 1} marks go.`, []],
  [`At the end at most one new mark is made. So the number of marks falls by at least ${c - 2}.`, [1]],
  [`So Φ changes by at most ${c} − 2 · ${c - 2} = ${4 - c < 0 ? `−${c - 4}` : 4 - c}.`, [0, 2]],
  [`With the ${c} units of cost that is at most 4.`, [3]],
], ['Each mark counts twice: one unit pays for the cut, the other for the new tree.', 'The number of cuts cancels. That is the whole trick.']); };
const neverBelow = (r) => { const m = int(r, 20, 9000), a = int(r, 2, 9); return say('neverBelow', r, `A Fibonacci heap starts empty. Φ is the number of trees plus twice the number of marks. In each of ${big(m)} calls, the cost plus the change of Φ is at most ${a}. Then all calls together cost at most ${big(a * m)}.`, [
  [`Added up over all calls: the total cost plus the total change of Φ is at most ${big(a * m)}.`, []],
  ['The changes of Φ add up to Φ at the end minus Φ at the start.', []],
  ['At the start the heap is empty, so Φ = 0. Later Φ is never negative, since it counts things.', []],
  ['So the total change of Φ is 0 or more.', [1, 2]],
  [`So the total cost alone is at most ${big(a * m)}.`, [0, 3]],
], ['What is saved up in Φ may be spent, but never more than was saved.', 'For this Φ must start at 0 and must not fall below it.']); };
const FIB = [0, 1]; while (FIB.length < 60) FIB.push(FIB.at(-1) + FIB.at(-2));
const rootsLeft = (r) => { const D = int(r, 3, 20), n = int(r, FIB[D + 2], FIB[D + 3] - 1); return say('rootsLeft', r, `Extract-Min has just finished on a Fibonacci heap, and ${big(n)} nodes are left. Then there are at most ${D + 1} trees. (A node with d children has at least $F_{d+2}$ nodes in its tree, with $F_1=F_2=1$.)`, [
  [`$F_{${D + 3}}=${big(FIB[D + 3])}$ is more than ${big(n)}. So no node has ${D + 1} children or more.`, []],
  [`So each root has a number of children from 0 to ${D}. That is ${D + 1} possible numbers.`, [0]],
  ['Extract-Min goes on linking as long as two roots have the same number of children.', []],
  [`So now each of these numbers occurs at most once among the roots, and there are at most ${D + 1} trees.`, [1, 2]],
], ['Many nodes, but few different numbers of children: this is what the marks protect.', 'So the next Extract-Min starts with a short list.']); };
const powerTrees = (r) => { const d = int(r, 3, 25), x = pick(r, LETTERS); return say('powerTrees', r, `In a Fibonacci heap there have only been Insert, Union and Extract-Min so far, never a cut. The root ${x} has ${d} children. Then its tree has exactly $2^{${d}}=${big(2 ** d)}$ nodes.`, [
  ['Induction over the links. A node just inserted has 0 children and $2^0=1$ node.', []],
  ['Two roots are linked only if both have the same number of children, say k.', []],
  ['By the induction hypothesis both trees then have $2^k$ nodes.', [0, 1]],
  ['Afterwards one of them has k + 1 children, and its tree has $2^k+2^k=2^{k+1}$ nodes. So the claim still holds.', [2]],
  [`If a minimum is taken out, its children become roots with their trees unchanged. So the claim always holds, and for ${x} it says $2^{${d}}$.`, [3]],
], ['These are the trees of a binomial heap. Only cuts spoil their exact sizes.', 'With at most one lost child per node, 2 to the power d becomes a Fibonacci number.']); };

// ---------- 21: van Emde Boas trees
const twoCalls = (r) => { const e = int(r, 3, 8), b = 2 ** e, t = int(r, 1, 40), c = int(r, 2, 40), v = b * t + c * (b - 1); return say('twoCalls', r, `T(2) = ${t}, and $T(u)=2\\,T(\\sqrt u)+${c}$ for the larger u. Then for numbers with ${b} bits, T(u) = ${big(v)}.`, [
  [`The square root halves the number of bits. So from ${b} bits down to 1 there are ${e} steps.`, []],
  ['Each part calls two others. So after i steps there are 2 to the power i parts.', []],
  [`The parts after 0 to ${e - 1} steps pay ${c} each. They are 1 + 2 + … + ${b / 2} = ${b - 1}, which makes ${big(c * (b - 1))}.`, [0, 1]],
  [`After ${e} steps there are ${b} parts for 1 bit, and these pay ${t} each. That makes ${big(b * t)}.`, [0, 1]],
  [`Together ${big(c * (b - 1))} + ${big(b * t)} = ${big(v)}.`, [2, 3]],
], ['With two calls the cost grows with the number of bits. With one call it grows only with its logarithm.', 'The last level alone has more parts than all the others together.']); };
const nextOneCall = (r) => { const e = int(r, 3, 6), h = int(r, 0, 90), x = pick(r, LETTERS); return say('nextOneCall', r, `A van Emde Boas tree for numbers with ${2 ** e} bits looks for the next larger key after ${x}, which belongs to cluster ${h}. Each part knows its min and max. Then on each level only one call has real work.`, [
  [`The max of cluster ${h} tells in one step whether the cluster has a key larger than ${x}.`, []],
  [`If it has one, the search goes on in cluster ${h} only.`, [0]],
  ['If not, the search asks only the summary for the next cluster in use. The min of that one is read in one step.', [0]],
  ['So in both cases there is only one call, and it is for half as many bits.', [1, 2]],
  [`From ${2 ** e} bits down to 1 there are ${e} halvings. So there are at most ${e + 1} levels, with one call on each.`, [3]],
], ['The max decides which of the two calls is needed. Without it both would have to be tried.']); };
const insertOne = (r) => { const x = pick(r, LETTERS), h = int(r, 0, 90), e = int(r, 3, 6); return say('insertOne', r, `In a van Emde Boas tree for numbers with ${2 ** e} bits, ${x} is inserted into cluster ${h}, and the summary may have to change too. Only one of the two calls does more than a fixed number of steps.`, [
  [`If cluster ${h} was empty, the summary gets the new number ${h}, and ${x} goes into an empty cluster.`, []],
  ['In an empty part, inserting only sets min and max. That takes a fixed number of steps.', []],
  ['So then only the call for the summary has real work.', [0, 1]],
  [`If cluster ${h} was not empty, the summary knows it already and isn’t called. Then only the call for the cluster has real work.`, []],
  ['So in both cases there is only one real call.', [2, 3]],
], ['The first key of a cluster stays at its door. That is what makes the second call cheap.']); };
const newMin = (r) => { const x = int(r, 0, 60), e = int(r, 3, 6), h = int(r, 0, 90); return say('newMin', r, `A van Emde Boas tree for numbers with ${2 ** e} bits keeps its smallest key only at its door. This key, ${x}, is deleted, and other keys remain. The first cluster in use is cluster ${h}. Then the smallest key of cluster ${h} goes to the door, and it must also be deleted from the cluster.`, [
  ['The clusters hold the keys in order: what is in an earlier cluster is smaller than what is in a later one.', []],
  [`So the smallest of the remaining keys is the min of cluster ${h}. Call it y.`, [0]],
  ['y is now the smallest key of the whole tree. So it is written at the door.', [1]],
  [`What is at the door must not be in a cluster as well. So y is deleted from cluster ${h}.`, [2]],
  ['After that, each remaining key is kept in exactly one place, and the smallest at the door. So the rule holds again.', [2, 3]],
], ['The summary names the first cluster in use, and the min of that cluster is read in one step.', 'So finding the new smallest key costs a fixed number of steps. The real call is the deletion.']); };
const lazyParts = (r) => { const e = int(r, 3, 6), b = 2 ** e, n = int(r, 2, 9000); return say('lazyParts', r, `A van Emde Boas tree for numbers with ${b} bits makes a cluster or a summary only when its first key comes. Then ${big(n)} insertions make at most ${big(2 * e * n)} such parts.`, [
  ['A part that is new keeps its first key at its door. It makes nothing inside itself.', []],
  ['An insertion has only one call on each level that does more than that.', []],
  ['So on each level it makes at most two new parts: a cluster and a summary.', [0, 1]],
  [`From ${b} bits down to 1 there are ${e} halvings. So one insertion makes at most 2 · ${e} = ${2 * e} parts.`, [2]],
  [`So ${big(n)} insertions make at most ${big(n)} · ${2 * e} = ${big(2 * e * n)}.`, [3]],
], ['Then the room depends on the number of keys, not on the range of the numbers.', 'With hash tables in place of the arrays of clusters, the empty places cost nothing either.']); };
const roomAbove = (r) => { const b = pick(r, [8, 16, 32, 64]), w = int(r, 2, 400); return say('roomAbove', r, `N(u) is the number of parts of a van Emde Boas tree for numbers below u, if all are made at once: N(2) = 1 and $N(u)=(\\sqrt u+1)\\,N(\\sqrt u)+1$. Then for numbers with ${b} bits and ${w} words in each part, fewer than $${2 * w}\\cdot 2^{${b}}$ words are used.`, [
  ['We show N(u) ≤ 2u − 3 by induction. For u = 2 both sides are 1.', []],
  ['Now assume $N(\\sqrt u)\\le 2\\sqrt u-3$ for some larger u.', []],
  ['Then $N(u)\\le(\\sqrt u+1)(2\\sqrt u-3)+1=2u-\\sqrt u-2$.', [1]],
  ['As $\\sqrt u$ is at least 1, this is at most 2u − 3. So the induction is complete.', [0, 2]],
  [`With $u=2^{${b}}$ and ${w} words in each part, that is less than $${w}\\cdot 2\\cdot 2^{${b}}$ words.`, [3]],
], ['The − 3 is needed. With N(u) ≤ 2u alone, the step would not go through.', 'So the room is within a fixed factor of u, from above and from below.']); };

/** Skill, level, the proofs added to it. */
export const MORE = {
  'recursion-proofs': { 0: [power, hanoi] }, 'uniform-shuffle': { 0: [insideOut, unfair] },
  'heap-proofs': { 0: [climbUp, fewSwaps], 1: [deepLarge, leafMin] }, 'sweep-invariant': { 0: [lastSwap, sortsAll] },
  'stable-counting': { 1: [rightPlace, makeStable] }, 'radix-invariant': { 1: [topDigit, cPasses] }, 'rank-shift': { 3: [losers, pairsFirst] },
  'list-loops': { 1: [turned, runners] }, 'probe-paths': { 4: [coprimeSteps, halfReached] }, 'two-levels': { 2: [squareTable, twoTries] },
  'subtree-bounds': { 2: [nextRight, noLeftChild] }, 'tree-is-quicksort': { 2: [samePairs, depthSum] }, 'random-height': { 1: [averageDepth, highTail] },
  'height-limits': { 2: [twiceAsLong, heightFor] }, 'chain-splits': { 3: [fillOrder, manyWays] }, 'finish-proof': { 0: [staysAhead, enoughRooms] }, 'rare-deep': { 1: [noOnlyChild, rarerDeeper] },
  'height-bounds': { 1: [mostKeys, gapsLeft] }, 'split-first': { 3: [splitCount, levelLeaves] }, 'fill-first': { 2: [innerDelete, sinkTogether] },
  'shorter-list': { 2: [joinCount, badOrder] }, 'climbing-ranks': { 1: [fewHigh, shortWalk] }, 'coins-on-marks': { 2: [payFour, neverBelow] }, 'child-degrees': { 1: [rootsLeft, powerTrees] },
  'calls-per-level': { 1: [twoCalls, nextOneCall] }, 'door-empties': { 2: [insertOne, newMin] }, 'tree-room': { 2: [lazyParts, roomAbove] },
};
/** The chapters with these proofs mixed in, each as likely as the one that was there. */
export const mixed = (parts) => parts.map(([n, title, ...skills]) => [n, title, ...skills.map((s) => (MORE[s.id] ? { ...s, rungs: s.rungs.map(([rating, secs, make, ...rest], i) => { const more = MORE[s.id][i]; return more ? [rating, secs, (r) => pick(r, [make, ...more])(r), ...rest] : [rating, secs, make, ...rest]; }) } : s))]);
