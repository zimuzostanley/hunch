// Chapter 6: the shape of a heap, proofs of the build and of heapsort, merging many lists, equal keys.
import { L, S, arrange, big, flawed, floorLg, heapGraph, int, listed, nth, nums, pick, range, shuffle, some, sum, text, up } from './a-kit.js';

const below = (i, n) => { let s = 0, lo = i, hi = i; while (lo <= n) { s += Math.min(hi, n) - lo + 1; lo = 2 * lo; hi = 2 * hi + 1; } return s; };
const tall = (i, n) => { let h = 0; while (2 ** (h + 1) * i <= n) h++; return h; };
const sink = (a, i, n = a.length) => { const b = [...a]; let q = i, k = 0; for (;;) { let m = q; for (const c of [2 * q, 2 * q + 1]) if (c <= n && b[c - 1] > b[m - 1]) m = c; if (m === q) return [b, k, q]; [b[q - 1], b[m - 1]] = [b[m - 1], b[q - 1]]; q = m; k++; } };
const broken = (a) => range(2, a.length).filter((i) => a[i - 1] > a[(i >> 1) - 1]);

const subtree = (r) => { const n = int(r, 12, 900), i = int(r, 1, Math.min(12, n >> 1)), s = below(i, n), h = tall(i, n);
  return nums(`A heap holds ${n} keys in A[1..${n}]. Look at the subtree whose top is slot ${i}. How many keys does it hold, how many of them are leaves, and what is its height (edges from its top to the deepest leaf)?`, [['Keys', s], ['Leaves', range(1, n).filter((x) => { let y = x; while (y > i) y >>= 1; return y === i && 2 * x > n; }).length], ['Height', h]],
    [`The rows below slot ${i} start at ${range(0, h).map((d) => i * 2 ** d).join(', ')}: double the first slot each time. The next would be ${i * 2 ** (h + 1)}, past ${n}. So the height is ${h}.`, `Row d would hold $2^d$ keys. Only the last row can be cut off, at slot ${n}: it has ${Math.min(n, (i + 1) * 2 ** h - 1) - i * 2 ** h + 1}. Together: ${s}.`, `The leaves are the slots after ${n >> 1}, since only slots up to ${n >> 1} have a left child $2i \\le ${n}$.`, 'No pointer was followed. All of this comes from the slot numbers.'], { data: { n, i } }); };
const uneven = (r) => { const h = int(r, 5, 16), full = r() < 0.08, n = full ? 2 ** h - 1 + 2 ** (h - 1) : int(r, 2 ** h, 2 ** (h + 1) - 1), a = below(2, n), b = below(3, n);
  return nums(`A heap holds ${big(n)} keys. How many are in the left subtree of the root, and how many in the right one?`, [['Left', a], ['Right', b]],
    [`The rows above the last are full: ${big(2 ** h - 1)} keys on ${h} rows. So the last row holds ${big(n)} − ${big(2 ** h - 1)} = ${big(n - 2 ** h + 1)}.`, `That row has ${big(2 ** h)} places, and the left subtree owns the first ${big(2 ** (h - 1))}. They fill up before the right one gets any.`, `Left: ${big(2 ** (h - 1) - 1)} + ${big(Math.min(2 ** (h - 1), n - 2 ** h + 1))} = ${big(a)}. Right: ${big(n)} − 1 − ${big(a)} = ${big(b)}.`, `The left share is ${(a / n).toFixed(3)}. It is worst when the last row is exactly half full, and even then it stays below 2/3. So Max-Heapify obeys $T(n) \\le T(2n/3) + O(1)$.`], { data: { n } }); };
const manyKids = (r) => { const d = int(r, 3, 8), n = int(r, 60, 2000), i = int(r, 2, Math.floor((n - 1) / d) - 1), first = d * i + 1, deep = (x) => { let k = 0; while (x > 0) { x = Math.floor((x - 1) / d); k++; } return k; };
  return nums(`A heap in which every node has up to ${d} children is stored row by row in A[0..${n - 1}], starting at index 0. What is the index of the first child of node ${i}, what is the index of the parent of node ${i}, and on which level is node ${n - 1} (the root is on level 0)?`, [['First child', first], ['Parent', Math.floor((i - 1) / d)], ['Level', deep(n - 1)]],
    [`Before the children of node ${i} come the root and the ${d} children of each of the nodes 0 to ${i - 1}. That is 1 + ${d}·${i} = ${first} nodes, so the first child has index ${first}.`, `Turn that round: the parent of j is $\\lfloor (j - 1)/${d} \\rfloor$. For ${i} that is ${Math.floor((i - 1) / d)}.`, `From ${n - 1}, go to the parent until you reach 0: ${deep(n - 1)} steps.`, `The tree is lower than a binary heap, about $\\log_{${d}} n$. But sinking a key now compares ${d} children on every level.`], { data: { d, n, i } }); };

const mended = (r) => { const n = int(r, 7, 10), a = shuffle(r, some(r, n, 1, 99)), top = r() < 0.5 ? a : sink(a, 1)[0], bad = broken(top), ok = range(1, n).filter((i) => { const inside = (x) => { while (x > i) x >>= 1; return x === i; }; return !bad.some((c) => inside(c) && c !== i); });
  if (bad.length < 1 || bad.length > 5) return null; const list = L(top);
  return nums(`A = ${list}, drawn below as a tree. How many keys are larger than their parent? And at how many of the ${n} slots could Max-Heapify be called now with a guarantee that the subtree there becomes a heap?`, [['Larger than parent', bad.length], ['Slots', range(1, n).filter((i) => [2 * i, 2 * i + 1].every((c) => c > n || ok.includes(c))).length]],
    [`Compare each slot i from 2 to ${n} with slot ⌊i/2⌋. ${bad.length > 1 ? 'Slots' : 'Slot'} ${listed(bad)} hold${bad.length > 1 ? '' : 's'} a key larger than the parent’s.`, 'Max-Heapify at slot i needs the subtrees at both children to be heaps already. A wrong pair at slot i itself is fine, since that is what it repairs.', `So i must have no wrong pair strictly below its children. That excludes ${n - range(1, n).filter((i) => [2 * i, 2 * i + 1].every((c) => c > n || ok.includes(c))).length} of the ${n} slots.`], heapGraph(top)); };
const topDown = (r) => { const n = int(r, 7, 10), a = shuffle(r, some(r, n, 1, 99)); let b = a, all = []; for (let i = 1; i <= n >> 1; i++) { b = sink(b, i)[0]; all.push(b); } const bad = broken(b), m = Math.max(...a); if (r() < 0.75 && !bad.length) return null;
  return nums(`Somebody builds a heap with the loop the wrong way round: Max-Heapify(A, i) for i = 1, 2, …, ${n >> 1}, on A = ${L(a)}. Which key is in A[1] at the end, and how many keys are larger than their parent?`, [['A[1]', b[0]], ['Larger than parent', bad.length]],
    [...all.map((x, i) => `i = ${i + 1}: ${L(x)}.`).slice(0, 3), ...(all.length > 3 ? [all.slice(3).map((x, i) => `i = ${i + 4}: ${L(x)}.`).join(' ')] : []), b[0] === m ? `This time ${m} got to the top. But nothing guarantees it: a key can rise by one level per call, and only while calls above it are still to come.` : `The largest key, ${m}, is not on top. A call at slot i never changes what is above i, so no later call could lift it there.`, 'From the last parent down to slot 1, every call finds two finished subtrees. That is why the direction matters.'].slice(0, 6), { data: { a } }); };

const buildOrder = (r) => { const n = int(r, 10, 990), m = n >> 1;
  return arrange(r, `On ${n} keys, Build-Max-Heap calls Max-Heapify(A, i) for i = ${m} down to 1. At the end A is a max-heap.`, [
    [`Slots ${m + 1} to ${n} have no children, since twice such a number is larger than ${n}. So each is the top of a heap of one key.`, []],
    ['Now look at the call for slot i, and suppose that all slots after i are tops of heaps.', []],
    ['The children of i are 2i and 2i + 1. Both come after i, so the subtrees below i are heaps.', [1]],
    ['That is exactly what Max-Heapify needs, so after the call slot i is the top of a heap.', [2]],
    ['Nothing outside the subtree of i has changed, so all slots from i on are now tops of heaps, ready for the next call.', [3]],
    ['After the call for i = 1, slot 1 is the top of a heap, and that heap is the whole array.', [0, 4]],
  ], ['The invariant: before the call for i, all later slots are tops of heaps.', 'It holds at the start because the later slots are leaves.', 'Each call may rely on it for the two children, and extends it by one slot.'], { data: { n } }); };
const sinkFlaw = (r) => { const n = int(r, 20, 900), i = int(r, 2, n >> 2), kid = 2 * i + int(r, 0, 1);
  return flawed(r, `In an array of ${n} keys the subtrees at slots ${2 * i} and ${2 * i + 1} are max-heaps. Then Max-Heapify(A, ${i}) makes the subtree at slot ${i} a max-heap. Suppose A[${kid}] is the larger child, and larger than A[${i}].`, [
    [`The two are exchanged. A[${i}] now holds the largest key of the whole subtree, because each child was the largest of its own.`, `The two are exchanged. A[${i}] now holds the largest key of the whole array.`, `Slot ${i} is not the root. Keys elsewhere, and above it, may be larger.`],
    [`Slot ${4 * i + 1 - kid} is untouched, and its subtree is still a heap, below a larger key.`, `Slot ${4 * i + 1 - kid} may have to be repaired as well, so a second call is needed there.`, 'The exchange touched only one child. The other subtree was a heap before and still is.'],
    [`Slot ${kid} now holds a smaller key than before, and the two subtrees below it are still heaps.`, `Slot ${kid} now holds a smaller key than before, but its subtree is still a heap, so the work is done.`, 'The smaller key may now have a larger child. That is why the procedure goes on one level lower.'],
    [`So the call at slot ${kid} starts from the same assumption, on a tree one level lower, and repairs it by induction.`, `So the call at slot ${kid} repairs it, by induction on the slot number, which gets smaller.`, 'The slot numbers grow on the way down. What gets smaller is the height, and it reaches 0 at a leaf.'],
    [`No key above slot ${i} was moved, and one path down has at most ${floorLg(n)} levels.`],
  ], ['An exchange can destroy the heap property on both sides at once.', 'Max-Heapify needs the whole array to be a heap apart from one slot.'], { data: { n, i }, moral: 'The assumption (both subtrees are heaps) moves down with the key. The height shrinks, so it ends.' }); };
const sortOrder = (r) => { const n = int(r, 12, 990), k = int(r, 1, n - 3), i = n - k;
  return arrange(r, `Heapsort on ${n} keys has finished ${k} round${k > 1 ? 's' : ''}. A[1..${i}] is a max-heap, and A[${i + 1}..${n}] holds the ${k > 1 ? `${k} largest keys` : 'largest key'}${k > 1 ? ' in order' : ''}. After one more round the same holds with ${i - 1} and ${k + 1}.`, [
    [`A[1] is the largest key of the heap A[1..${i}], and no key at the back is smaller than it.`, []],
    [`So after exchanging A[1] and A[${i}], the last ${k + 1} slots hold the ${k + 1} largest keys, in order.`, [0]],
    [`Now slot ${i} no longer counts as part of the heap. What is left is A[1..${i - 1}].`, [1]],
    ['In it only slot 1 holds a new key. The subtrees at slots 2 and 3 are still heaps.', [2]],
    [`So Max-Heapify(A, 1) makes A[1..${i - 1}] a max-heap again. It touches nothing at the back, and the round is complete.`, [3]],
  ], ['The invariant has two halves: a sorted back with the largest keys, and a heap in front.', 'The exchange looks after the back, the sinking after the front.', 'Max-Heapify is allowed because its assumption holds: both subtrees below slot 1 are heaps.'], { data: { n, k } }); };

const kway = (r) => { const k = int(r, 3, 5), len = k === 3 ? int(r, 4, 6) : k === 4 ? 4 : 3, all = shuffle(r, some(r, k * len, 1, 99)), Q = range(0, k - 1).map((i) => up(all.slice(i * len, (i + 1) * len))), t = int(r, 3, k * len - k - 2), out = up(all).slice(0, t), rest = Q.map((q) => q.filter((x) => !out.includes(x))), fr = rest.filter((q) => q.length).map((q) => q[0]);
  return nums(`${k} sorted lists are merged with a min-heap that holds the first remaining key of each list: ${Q.map(L).join(', ')}. After ${t} keys have been written out and replaced, how many keys are in the heap, what is their sum, and which key comes out next?`, [['In the heap', fr.length], ['Sum', sum(fr)], ['Next', Math.min(...fr)]],
    [`The ${t} smallest keys are gone: ${out.join(', ')}.`, `Each list that isn’t empty has its first remaining key in the heap: ${fr.join(', ')}.`, `The next one out is ${Math.min(...fr)}. Every key outside the heap stands behind a smaller one in its own list, so it can’t be the smallest.`, `Each step costs O(lg ${k}), whatever the length of the lists. In all that is O(n lg k).`], { data: { Q, t } }); };
const rounds = (r) => { const j = int(r, 2, 6), k = 2 ** j, m = int(r, 10, 400), one = m * ((k * (k + 1)) / 2 - 1), two = m * k * j;
  return nums(`${k} sorted lists of ${m} keys each are to become one sorted list. Merging two lists moves every key of both once. Plan A merges list 1 with list 2, the result with list 3, and so on. Plan B merges in pairs, then the results in pairs, and so on. How many moves does each plan make?`, [['Plan A', one], ['Plan B', two]],
    [`Plan A: the merges move 2·${m}, 3·${m}, …, ${k}·${m} keys. That is ${m}·(${k}·${k + 1}/2 − 1) = ${big(one)}.`, `Plan B: there are lg ${k} = ${j} rounds, and each moves all ${big(k * m)} keys: ${big(two)}.`, 'Plan A moves the keys of the first lists again in every merge, about k/2 times on average. Plan B moves each key lg k times.', 'A heap of the k first keys reaches the same n lg k in one pass, because each key goes through a heap of height lg k.'], { data: { k, m } }); };

const TOWNS = ['Bonn', 'Oslo', 'Rome', 'Lima', 'Bern', 'Kyiv', 'Nice', 'York'], FOLK = 'ABCDEFGHJKLMNPRSTUVW'.split('');
const twice = (r) => { const n = int(r, 6, 7), who = up(some(r, n, 0, FOLK.length - 1)).map((i) => FOLK[i]), towns = some(r, 3, 0, TOWNS.length - 1).map((i) => TOWNS[i]), rec = shuffle(r, who.map((w) => [w, pick(r, towns), int(r, 20, 60)])); if (new Set(rec.map((x) => x[2])).size < n || new Set(rec.map((x) => x[1])).size < 2) return null; const a = [...rec].sort((x, y) => x[2] - y[2]), b = [...a].sort((x, y) => (x[1] < y[1] ? -1 : x[1] > y[1] ? 1 : 0));
  return text('The people below are sorted by age. Then the result is sorted by town, in alphabetical order, with a stable sort. In which order do the people stand at the end?', b.map((x) => x[0]), 'letters, like D A C B', [`By age: ${a.map((x) => x[0]).join(' ')}.`, `By town: ${up([...new Set(b.map((x) => x[1]))].map((t) => TOWNS.indexOf(t))).map((i) => TOWNS[i]).sort().map((t) => `${t}: ${b.filter((x) => x[1] === t).map((x) => x[0]).join(' ')}`).join('; ')}.`, 'Within one town a stable sort leaves the order alone, and that was the order by age.', 'So with stable sorts you sort by the least important key first. An unstable sort could mix the ages again.'], { show: { table: { head: ['', 'town', 'age'], rows: rec } }, data: { rec } }); };
const unstable = (r) => { const n = int(r, 4, 6), keys = some(r, int(r, 2, 3), 1, 9), A = range(0, n - 1).map((i) => [pick(r, keys), 'abcdef'[i]]); let b = A.map((x) => [...x]); const less = (x, y) => x[0] < y[0], sk = (i, m) => { for (;;) { let q = i; for (const c of [2 * i, 2 * i + 1]) if (c <= m && less(b[q - 1], b[c - 1])) q = c; if (q === i) return; [b[i - 1], b[q - 1]] = [b[q - 1], b[i - 1]]; i = q; } }; for (let i = n >> 1; i; i--) sk(i, n); const built = b.map((x) => x.join('')).join(' '), says = []; for (let m = n; m > 1; m--) { [b[0], b[m - 1]] = [b[m - 1], b[0]]; sk(1, m - 1); says.push(b.map((x) => x.join('')).join(' ')); } const right = [...A].sort((x, y) => x[0] - y[0]); if (right.every((x, i) => x[1] === b[i][1])) return null;
  return text(`The records ${A.map((x) => x.join('')).join(', ')} are sorted by their number with Heapsort. Max-Heapify exchanges only when a child is strictly larger, and takes the left child if both children are equal. In which order do the letters stand at the end?`, b.map((x) => x[1]), 'letters, like b a d c', [`Build-Max-Heap gives ${built}.`, `The rounds give ${says.slice(0, 3).join('; ')}${says.length > 3 ? '; …' : ''}.`, `At the end: ${b.map((x) => x.join('')).join(' ')}. A stable sort would give ${right.map((x) => x.join('')).join(' ')}.`, 'Each round throws the first record to the back, past equal ones. Comparing (number, original place) would cure it, at the price of n extra numbers.'], { data: { A } }); };

export default [
  [6, 'Heaps and heapsort',
    S('heap-counting', 'Counting in a heap by slot number', '6.1',
      [1200, 80, subtree],
      [1400, 80, uneven],
      [1600, 90, manyKids]),
    S('mending-order', 'Which slot may be mended next', '6.2',
      [1300, 90, mended],
      [1550, 130, topDown]),
    S('heap-proofs', 'Why building and sorting work', '6.3',
      [1450, 90, buildOrder],
      [1600, 90, sortOrder],
      [1750, 110, sinkFlaw]),
    S('many-lists', 'Merging many lists at once', '6.4',
      [1300, 80, kway],
      [1500, 80, rounds]),
    S('equal-keys', 'What happens to equal keys', '6.5',
      [1250, 80, twice],
      [1650, 140, unstable]),
  ],
];
void nth;
