// Chapter 7: pivot rules, the partition invariant, two fingers, stack depth, equal keys, exact expected cost.
import { L, NAMES, S, table, arrange, big, choose, code, dec, fixed, flawed, floorLg, int, num, nums, pick, range, shuffle, some, sum, up } from './a-kit.js';

const mid3 = (a) => { const m = (1 + a.length) >> 1; return [a[0], a[m - 1], a.at(-1)]; };
const threeKeys = (r) => { const n = int(r, 7, 13), a = shuffle(r, some(r, n, 1, 99)), t = mid3(a), p = up(t)[1], less = a.filter((x) => x < p).length;
  return nums(`Median-of-three takes the median of the first key, the key at index ⌊(1 + n)/2⌋ and the last key as pivot. For A = ${L(a)}, which key is the pivot, and how many keys are in the larger of the two parts after partitioning?`, [['Pivot', p], ['Larger part', Math.max(less, n - 1 - less)]],
    [`n = ${n}, so the three keys are ${t.join(', ')}. The median is ${p}.`, `${less} keys are smaller than ${p} and ${n - 1 - less} are larger.`, `The last key alone would have split off ${a.filter((x) => x < t[2]).length} and ${a.filter((x) => x > t[2]).length}.`, 'On a sorted array this rule finds the exact middle. It can still be fooled, but not by accident.'], { data: { a } }); };
const goodPivot = (r) => { const q = int(r, 2, 2000), n = 4 * q, all = choose(n, 3), bad1 = choose(q, 2) * (n - q) + choose(q, 3), t = (x) => big(x).replace(/,/g, '{,}');
  return dec(`An array has ${n} distinct keys. Call a pivot good if at least ${q} keys are smaller and at least ${q} larger, or in other words if its rank is from ${q + 1} to ${3 * q}. The pivot is the median of three different random keys. What is the probability that it is good?`, 1 - (2 * bad1) / all, [`There are $\\binom{${n}}{3} = ${t(all)}$ equally likely sets of three.`, `The median is among the ${q} smallest exactly when at least two of the three are: $\\binom{${q}}{2} \\cdot ${n - q} + \\binom{${q}}{3} = ${t(bad1)}$ sets.`, `By symmetry, as many sets have their median among the ${q} largest. So the probability is $1 - 2 \\cdot ${t(bad1)} / ${t(all)}$.`, 'A single random key is good with probability 1/2. For large n, three keys give 11/16.'], 3, { data: { n } }); };
const adversary = (r) => { const n = int(r, 7, 9), rule = pick(r, [['the key at index ⌊(1 + m)/2⌋', (l) => l[((1 + l.length) >> 1) - 1]], ['the first key', (l) => l[0]], ['the last key', (l) => l.at(-1)], ['the second key (the only one, if m = 1)', (l) => l[1] ?? l[0]]]);
  const cost = (l) => { if (l.length < 2) return 0; const p = rule[1](l); return l.length - 1 + cost(l.filter((x) => x < p)) + cost(l.filter((x) => x > p)); }, max = (n * (n - 1)) / 2;
  // Build a bad input backwards: put the extreme key at the place the rule reads.
  const worst = () => { let l = []; const slots = range(0, n - 1), out = Array(n); let live = [...slots], keys = up(some(r, n, 1, 60)); while (live.length) { const at = rule[1](live), k = r() < 0.5 ? keys.shift() : keys.pop(); out[at] = k; live = live.filter((x) => x !== at); } l = out; return l; };
  const bad = worst(), set = [bad]; for (let t = 0; set.length < 4 && t < 60; t++) { const c = t % 2 ? shuffle(r, bad) : (r() < 0.5 ? up(bad) : up(bad).reverse()); if (cost(c) < max && !set.some((x) => String(x) === String(c))) set.push(c); } if (set.length < 4) return null; const all = shuffle(r, set);
  return fixed(`Quicksort compares the pivot with all other keys and keeps the order of the keys on both sides. In a list of m keys the pivot is ${rule[0]}. For which input does it need the full ${n}·${n - 1}/2 = ${max} comparisons?`, NAMES, all.indexOf(bad), [`The full cost needs a pivot that is the smallest or the largest key in every call.`, `Follow ${L(bad)}: the pivots are ${(() => { const p = []; let l = bad; while (l.length) { const x = rule[1](l); p.push(x); l = l.filter((y) => y !== x); } return p.join(', '); })()}. Each one is an extreme of what is left.`, `The others need ${all.filter((x) => x !== bad).map(cost).join(', ')}.`, 'Any rule that looks only at places can be served such a list. Work backwards: put an extreme key wherever the rule will look next.'], table(['', 'input'], all.map((x, i) => [NAMES[i], L(x)]))); };

const sweepOrder = (r) => { const p = int(r, 1, 40), n = int(r, 9, 60), e = p + n - 1, j = int(r, p + 2, e - 2);
  return arrange(r, `Lomuto’s Partition(A, ${p}, ${e}) has pivot x = A[${e}]. Before it looks at A[${j}], this holds: A[${p}..i] has only keys ≤ x, and A[i + 1..${j - 1}] only keys > x. Then it also holds with ${j + 1} in place of ${j}, in the case A[${j}] ≤ x.`, [
    [`Since A[${j}] ≤ x, the algorithm raises i by one. Call the new value i′.`, []],
    [`If A[${p}..${j - 1}] contains a key > x, then A[i′] was the first of them. If not, i′ = ${j}.`, [0]],
    [`Now A[i′] and A[${j}] are exchanged. So A[i′] holds the key that is ≤ x.`, [1]],
    [`So A[${p}..i′] has only keys ≤ x. Place ${j} holds a key > x, unless i′ = ${j}.`, [2]],
    [`The places i′ + 1 to ${j} therefore hold only keys > x (there may be none), and that is the statement for ${j + 1}.`, [3]],
  ], ['Say what each index means before the step. Then look at what the step changes.', 'The exchange moves the first large key to the end of the large zone. So that zone only shifts.', 'The empty large zone is a separate case. It is easy to forget, and here it is harmless: a key is exchanged with itself.'], { data: { p, e, j } }); };
const sweepFlaw = (r) => { const p = int(r, 1, 60), n = int(r, 6, 90), e = p + n - 1;
  return flawed(r, `Lomuto’s Partition(A, ${p}, ${e}) with pivot x = A[${e}] ends with the keys ≤ x before the pivot and the keys > x after it.`, [
    [`At the start i = ${p - 1} and j = ${p}. Both zones are empty, so what is said about them is true.`, `At the start i = ${p}, and A[${p}] is the first small key.`, `Nothing is known about A[${p}] yet. The small zone starts empty, with i = ${p - 1}.`],
    ['If A[j] > x, only j moves on. The large zone gets one key longer.', 'If A[j] > x, it is exchanged with A[i + 1], and the large zone gets one key longer.', 'A large key already stands behind the large zone. It can stay where it is.'],
    ['If A[j] ≤ x, i moves on and A[i] and A[j] are exchanged. The large zone moves one place to the right.', 'If A[j] ≤ x, i moves on and A[i] and A[j] are exchanged. The large zone loses one key.', 'Its first key goes to its end. No key is lost, the zone is as long as before.'],
    [`When j = ${e}, every key but the pivot is in one of the zones.`],
    [`Exchanging A[i + 1] with A[${e}] puts x between the zones.`, `Exchanging A[i] with A[${e}] puts x between the zones.`, 'A[i] is a small key, and it would land behind the large ones. The first large key is A[i + 1].'],
  ], ['An invariant has to mention every variable of the loop.', 'Keys equal to the pivot may end up on either side.'], { data: { p, e }, moral: 'Two zones, four borders. Check each line against what i and j mean.' }); };

const hoare = (a) => { const b = [...a], x = b[0]; let i = -1, j = b.length, s = 0; for (;;) { do j--; while (b[j] > x); do i++; while (b[i] < x); if (i >= j) return [b, j + 1, s]; [b[i], b[j]] = [b[j], b[i]]; s++; } };
const lomuto = (a) => { const b = [...a], x = b.at(-1), n = b.length; let i = -1, s = 0; for (let j = 0; j < n - 1; j++) if (b[j] <= x) { i++; if (i !== j) s++; [b[i], b[j]] = [b[j], b[i]]; } if (i + 1 !== n - 1) s++; [b[i + 1], b[n - 1]] = [b[n - 1], b[i + 1]]; return [b, i + 1, s]; };
const equalHalves = (r) => { const n = int(r, 6, 900), k = int(r, 2, 99), [, q, s] = hoare(Array(n).fill(k));
  return nums(`All ${n} keys of an array are equal to ${k}. How many exchanges does one call of Hoare’s Partition make, how many keys go into the left part, and how many keys go into the left part with Lomuto’s Partition?`, [['Exchanges', s], ['Left, Hoare', q], ['Left, Lomuto', n - 1]],
    [`Hoare: both fingers stop at every key, since none is smaller or larger than the pivot. So they exchange places 1 and ${n}, 2 and ${n - 1}, and so on: ${s} exchanges.`, `${n % 2 ? `They meet at place ${(n + 1) / 2}` : `Then they cross between places ${n / 2} and ${n / 2 + 1}`}, and j = ${q} is returned. The left part is A[1..${q}].`, `Lomuto: every key is ≤ the pivot, so all ${n - 1} others go to the left.`, `So Lomuto needs ${big((n * (n - 1)) / 2)} comparisons for the whole array. Hoare’s useless-looking exchanges keep the split even.`], { data: { n } }); };
const twoWays = (r) => { const n = int(r, 7, 9), a = shuffle(r, some(r, n, 1, 50)), h = hoare(a), l = lomuto([...a.slice(1), a[0]]);
  return nums(`A = ${L(a)}. Hoare’s Partition uses the pivot A[1] = ${a[0]}. How many exchanges does it make? Which index q does it return? And at which index does the pivot ${a[0]} stand afterwards?`, [['Exchanges', h[2]], ['q', h[1]], [`Place of ${a[0]}`, h[0].indexOf(a[0]) + 1]],
    [`j comes from the right and stops at a key ≤ ${a[0]}. i comes from the left and stops at a key ≥ ${a[0]}. While i < j, the two are exchanged.`, `After ${h[2]} exchange${h[2] === 1 ? '' : 's'} the array is ${L(h[0])}, the fingers have met, and q = j = ${h[1]}.`, h[0].indexOf(a[0]) + 1 === h[1] ? 'Here the pivot stands at q, but the algorithm does not promise that.' : `The pivot stands at place ${h[0].indexOf(a[0]) + 1}, not at q. So the next calls must be A[1..${h[1]}] and A[${h[1] + 1}..${n}], with no key left out.`, `One sweep with the same pivot at the end would move keys with ${l[2]} exchanges.`], { data: { a } }); };

const lopsided = (r) => { const [a, b] = pick(r, [[9, 1], [4, 1], [3, 1], [2, 1], [7, 3], [19, 1], [99, 1], [5, 1], [3, 2], [7, 1]]), n = 10 ** int(r, 1, 7) * int(r, 11, 99), T = a + b, x = Math.log(n) / Math.log(T / a), y = Math.log(n) / Math.log(T / b); if ([x, y].some((q) => Math.abs(q - Math.round(q)) < 0.01)) return null;
  return nums(`Every partition splits its keys in the ratio ${a} to ${b}. Ignore the pivot and rounding: a part of size s becomes parts of size ${a}s/${T} and ${b === 1 ? '' : b}s/${T}. For ${big(n)} keys, after how many splits is the longest branch down to at most 1 key, and after how many the shortest?`, [['Longest', Math.ceil(x)], ['Shortest', Math.ceil(y)]],
    [`Longest branch: always the larger part. $${big(n).replace(/,/g, '{,}')} \\cdot (${a}/${T})^k \\le 1$ gives $k \\ge \\ln ${big(n).replace(/,/g, '{,}')} / \\ln (${T}/${a}) = ${x.toFixed(2)}$.`, `Shortest branch: $k \\ge \\ln ${big(n).replace(/,/g, '{,}')} / \\ln ${b === 1 ? T : `(${T}/${b})`} = ${y.toFixed(2)}$.`, `Even splits would need ${Math.ceil(Math.log2(n))} levels.`, 'Every level costs at most n comparisons. All these depths are constants times lg n, so the time is Θ(n lg n) for any fixed ratio.'], { data: { a, b, n } }); };
const waiting = (r) => { const m = int(r, 40, 900000), k = floorLg(Math.floor((m + 1) / 3)) + 1;
  return nums(`Quicksort gets ${big(m)} sorted keys; the pivot is the last one. Version P calls itself on both parts. Q calls itself only on the smaller part and loops on the larger one. Parts of 0 or 1 keys need no call. How many calls are active at once at most, the first included, in P and in Q? And in Q for the worst input of this size?`, [['P', m - 1], ['Q', 1], ['Q, worst input', k]], [`P: the calls have ${big(m)}, ${big(m - 1)}, …, 2 keys, each inside the one before. That makes ${big(m - 1)}.`, 'Q: the smaller part is always empty. No further call is made, and the loop does everything.', `In general, a call on s keys in Q comes from a part with at least 2s + 1: the s keys, a pivot, and at least as many others. So k active calls need 2, 5, 11, …, $3 \\cdot 2^{k-1} - 1$ keys.`, `$3 \\cdot 2^{${k - 1}} - 1 = ${3 * 2 ** (k - 1) - 1}$ is not more than ${m}, but $3 \\cdot 2^{${k}} - 1$ is. So at most ${k}.`, 'The time stays quadratic for this input. What is saved is the memory for waiting calls.'], { data: { m } }); };

const flag = (r) => { const n = int(r, 7, 9), v = some(r, 3, 1, 9), a = range(1, n).map(() => pick(r, v)); const x = a[0]; if (new Set(a).size < 3) return null; const b = [...a]; let lt = 0, i = 0, gt = n - 1, sw = 0; while (i <= gt) { if (b[i] < x) { [b[lt], b[i]] = [b[i], b[lt]]; lt++; i++; sw++; } else if (b[i] > x) { [b[gt], b[i]] = [b[i], b[gt]]; gt--; sw++; } else i++; }
  return nums(`The code below runs on A = ${L(a)} with n = ${n}. How many times does it swap, and what are lt and gt at the end?`, [['Swaps', sw], ['lt', lt + 1], ['gt', gt + 1]],
    [`The pivot is x = ${x}. Every key other than ${x} is swapped exactly once, when it is read: the smaller ones to the front, the larger ones to the back.`, `There are ${a.filter((y) => y < x).length} smaller and ${a.filter((y) => y > x).length} larger keys: ${sw} swaps.`, `At the end A[1..lt − 1] is smaller, A[lt..gt] is equal to ${x}, and the rest is larger. So lt = ${lt + 1} and gt = ${gt + 1}.`, `All ${a.filter((y) => y === x).length} copies of ${x} are finished. The next calls get only the two outer zones.`], { ...code(['x = A[1]', 'lt = 1, i = 1, gt = n', 'while i <= gt:', '    if A[i] < x:', '        swap A[lt], A[i]', '        lt = lt + 1, i = i + 1', '    else if A[i] > x:', '        swap A[i], A[gt]', '        gt = gt - 1', '    else: i = i + 1']), data: { a } }); };
const copies = (r) => { const d = int(r, 3, 6), c = int(r, 3, 60), ord = shuffle(r, range(1, d)), parts = []; const go = (lo, hi) => { if (lo > hi) return; const p = ord.find((x) => x >= lo && x <= hi); parts.push([lo, hi]); go(lo, p - 1); go(p + 1, hi); }; go(1, d); const all = sum(parts.map(([a, b]) => b - a + 1)), cost = all * c;
  return num(`An array holds the values 1 to ${d}, each ${c} times. Quicksort with three zones compares each key of a part once with the pivot, then sorts the smaller and the larger keys. The pivot of a part is the first value in the list ${ord.join(', ')} that occurs in it. How many comparisons are made in all, parts with a single value included?`, cost,
    [`The whole array: ${d * c} comparisons with ${ord[0]}. Then all ${c} copies of ${ord[0]} are finished.`, `Each part consists of neighbouring values and costs ${c} per value in it.`, `The parts are ${parts.map(([a, b]) => (a === b ? `${a}` : `${a}–${b}`)).join(', ')}. Together ${all} values, times ${c}: ${big(cost)}.`, `So with ${d} values the cost is at most ${d}n, however long the array. With two zones, the equal keys alone would need ${big((d * c * (c - 1)) / 2)}.`], { data: { d, c, ord } }); };

const H = (n) => sum(range(1, n).map((i) => 1 / i));
const exact = (r) => { const n = int(r, 9, 40), q = int(r, 1, n), E = (m) => 2 * (m + 1) * H(m) - 4 * m, [x, y] = [q - 1, n - q];
  return dec(`Randomized-Quicksort sorts ${n} distinct keys, comparing the pivot with every other key of its part. The first pivot turns out to have rank ${q}. How many comparisons do you now expect in the whole run, those of the first partition included?`, n - 1 + E(x) + E(y), [`The first partition makes ${n - 1} comparisons and leaves parts of ${x} and ${y} keys.`, 'For m keys, keys whose ranks differ by d meet with probability 2/(d + 1), and there are m − d such pairs. The sum is $E_m = \\sum_{d=1}^{m-1} \\frac{2(m - d)}{d + 1} = 2(m + 1)H_m - 4m$.', `$E_{${x}} = ${E(x).toFixed(3)}$ and $E_{${y}} = ${E(y).toFixed(3)}$. In total ${(n - 1 + E(x) + E(y)).toFixed(2)}.`, `Before the first pivot is known, the expectation is $E_{${n}} = ${E(n).toFixed(2)}$. The worst case is ${(n * (n - 1)) / 2}. For large n, $E_n$ is close to 1.39 n lg n.`], 2, { data: { n, q } }); };

export default [
  [7, 'Quicksort',
    S('pivot-rules', 'What a pivot rule can guarantee', '7.1',
      [1250, 80, threeKeys],
      [1500, 90, adversary],
      [1750, 110, goodPivot]),
    S('sweep-invariant', 'Why one sweep splits correctly', '7.2',
      [1500, 90, sweepOrder],
      [1650, 90, sweepFlaw]),
    S('two-fingers', 'Hoare’s fingers and equal keys', '7.3',
      [1350, 70, equalHalves],
      [1500, 90, twoWays]),
    S('depth-and-stack', 'How deep, and how many calls wait', '7.4',
      [1450, 80, lopsided],
      [1700, 90, waiting]),
    S('three-zones', 'Three zones for many equal keys', '7.5',
      [1400, 90, flag],
      [1600, 100, copies]),
    S('expected-total', 'The expected cost, exactly', '7',
      [1800, 110, exact]),
  ],
];
