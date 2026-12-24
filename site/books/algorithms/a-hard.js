// Chapters 1 to 21, the harder end: uneven splits, introsort, growing steps through a table, joining two trees, and single hard levels for chapters 2, 3, 10 and 21.
import { L, NAMES, S, arrange, big, co, code, dec, flawed, floorLg, gcd, int, listed, num, nums, pick, range, shuffle, some, sorted, sum, table, text, up } from './a-kit.js';

const proofs = (...list) => (r) => { const i = int(r, 0, list.length - 1), q = list[i](r); return q && { ...q, data: { ...q.data, proof: i } }; };

// ---------- 4. Uneven splits with n lg n on top
const DYADIC = [[1, 2, 2], [1, 2, 2], [2, 2, 2, 3, 3], [1, 2, 3, 3], [1, 3, 3, 3, 3], [2, 2, 3, 3, 3, 3], [1, 2, 3, 4, 4]];
const callsOf = (P) => [...new Set(P)].map((e) => `${co(P.filter((x) => x === e).length)}T(n/${2 ** e})`).join(' + ');
const levelCost = (r) => { const P = pick(r, DYADIC), i = int(r, 2, 4), top = Math.max(...P), k = int(r, i * top, i * top + 40), c = int(r, 1, 9), H = sum(P.map((e) => e / 2 ** e));
  return nums(`$T(n) = ${callsOf(P)} + ${co(c)}n\\lg n$, and $n = 2^{${k}}$. The root of the recursion tree is level 0. How many calls are on level ${i}? And how many times n do the calls of this level cost together, not counting the calls below them?`, [['Calls', P.length ** i], ['Times n', c * (k - i * H)]],
    [`Each call makes ${P.length} calls, so level ${i} has ${P.length}^${i} = ${P.length ** i}.`.replace(`${P.length}^${i}`, `$${P.length}^${i}$`), `The shares add up to 1, so the sizes on this level still add up to n. Only the logarithms get smaller.`, `One step down, a share of $1/2^e$ loses e from its logarithm. Weighted by the shares that is ${P.map((e) => `${e}/${2 ** e}`).join(' + ')} = ${H} on average.`, `After ${i} steps the average logarithm is ${k} − ${i} · ${H} = ${k - i * H}. ${c > 1 ? `Times ${c}: ${c * (k - i * H)}.` : 'That is the factor of n.'}`], { data: { P, i, k, c } }); };
const SHARES = [[1, 3], [1, 4], [1, 5], [2, 5], [1, 6], [2, 7], [3, 7], [1, 8], [3, 8], [2, 9], [4, 9], [1, 10], [3, 10], [1, 7], [1, 9], [2, 11], [3, 11], [4, 11], [5, 11], [1, 12], [5, 12]];
const part = (a, q) => `T(${co(a)}n/${q})`;
const ent = (a, q) => (a / q) * Math.log2(q / a) + ((q - a) / q) * Math.log2(q / (q - a));
const limitConst = (r) => { const [a, q] = pick(r, SHARES), b = q - a, c = int(r, 1, 99), H = ent(a, q), v = c / (2 * H);
  return dec(`$T(n) = ${part(a, q)} + ${part(b, q)} + ${co(c)}n\\lg n$, and T is constant for small n. Then $T(n)/(n\\lg^2 n)$ tends to a fixed number as n grows. Which one?`, v,
    [`Try $T(n) = K n\\lg^2 n$. A part of size sn gives $K s n(\\lg n - \\lg\\tfrac1s)^2$.`, `The leading terms add up to $K n\\lg^2 n$, because ${a}/${q} + ${b}/${q} = 1. The next terms add up to $-2KH\\,n\\lg n$, with $H = \\tfrac{${a}}{${q}}\\lg\\tfrac{${q}}{${a}} + \\tfrac{${b}}{${q}}\\lg\\tfrac{${q}}{${b}} = ${H.toFixed(4)}$.`, `They must cancel $${co(c)}n\\lg n$. So $2KH = ${c}$ and $K = ${v.toFixed(3)}$.`, 'H says how many bits a key loses per level on average. A tree of about lg n/H levels, whose cost falls steadily to 0, is a triangle: that is where the 2 comes from.'], 2, { data: { a, q, c } }); };
const eq = (a, q, c) => `$T(n) = ${part(a, q)} + ${part(q - a, q)} + ${co(c)}n\\lg n$`;
const frc = (a, b) => { const g = gcd(a, b); return b === g ? `${a / g}` : `${a / g}/${b / g}`; };
const byTree = (r) => { const [a, q] = pick(r, SHARES), b = q - a, c = int(r, 1, 12), f = `${co(c)}n\\lg n`;
  return arrange(r, `${eq(a, q, c)} for n > 1. Then $T(n) = \\Theta(n\\lg^2 n)$.`, [
    ['On each level of the recursion tree the sizes add up to at most n.', []],
    [`A call of size s costs $${co(c)}s\\lg s \\le ${co(c)}s\\lg n$. So a level costs at most $${f}$.`, [0]],
    [`The largest size on a level is ${b}/${q} of the largest one above. So there are $O(\\lg n)$ levels, and $T(n) = O(n\\lg^2 n)$.`, [1]],
    [`Now only look at the first $\\tfrac12\\log_{${frc(q, a)}} n$ levels. All sizes there are still at least $\\sqrt n$.`, []],
    ['So no branch has ended there. The sizes on such a level add up to exactly n, and each logarithm is at least $\\tfrac12\\lg n$.', [3]],
    [`Such a level costs at least half of $${f}$. There are $\\Theta(\\lg n)$ of them, so $T(n) = \\Omega(n\\lg^2 n)$ too, which completes the proof.`, [2, 4]],
  ], ['For the upper bound, overcharge: the full n and the full logarithm on every level, down the longest branch.', 'For the lower bound, throw away: look only at the levels where nothing has shrunk below √n.', 'Halving an exponent halves a logarithm. That is why √n is the place to cut.'], { data: { a, q, c } }); };
const ceil3 = (x) => (Math.ceil(x * 1000) / 1000).toFixed(3), floor3 = (x) => (Math.floor(x * 1000) / 1000).toFixed(3);
const upperStep = (r) => { const [a, q] = pick(r, SHARES), b = q - a, c = int(r, 1, 12), h = Math.floor(Math.log2(q / b) * 1000) / 1000, H = floor3(Math.log2(q / b));
  return arrange(r, `${eq(a, q, c)}. If $T(m) \\le d\\,m\\lg^2 m$ holds for all smaller sizes m, and d is large enough, then it holds for a large n too.`, [
    [`The larger part has size ${b}n/${q}. So in both parts the logarithm is at most $\\lg n - h$, with $h = ${H}$.`, []],
    [`With the assumption for both parts, whose sizes add up to n: $T(n) \\le d\\,n(\\lg n - h)^2 + ${co(c)}n\\lg n$.`, [0]],
    ['Multiplied out, $(\\lg n - h)^2 = \\lg^2 n - 2h\\lg n + h^2$. For large n that is at most $\\lg^2 n - h\\lg n$.', [0]],
    [`Together: $T(n) \\le d\\,n\\lg^2 n - (dh - ${c})\\,n\\lg n$.`, [1, 2]],
    [`For $d \\ge ${c}/h$, so for instance $d = ${ceil3(c / h)}$, the bracket is not negative. So $T(n) \\le d\\,n\\lg^2 n$.`, [3]],
  ], ['The larger part decides: its logarithm falls the least.', 'The square drops by a multiple of lg n. That drop has to pay for the work at the top.', 'So d is chosen last, when it is known what it has to pay.'], { data: { a, q, c, h } }); };
const lowerStep = (r) => { const [a, q] = pick(r, SHARES), b = q - a, c = int(r, 1, 12), g = Math.ceil(Math.log2(q / a) * 1000) / 1000, G = ceil3(Math.log2(q / a)); void b;
  return arrange(r, `${eq(a, q, c)}. If $T(m) \\ge d\\,m\\lg^2 m$ holds for all smaller sizes m, and d > 0 is small enough, then it holds for a large n too.`, [
    [`The smaller part has size ${co(a)}n/${q}. So in both parts the logarithm is at least $\\lg n - g$, with $g = ${G}$.`, []],
    [`With the assumption for both parts, whose sizes add up to n: $T(n) \\ge d\\,n(\\lg n - g)^2 + ${co(c)}n\\lg n$.`, [0]],
    ['Multiplied out, $(\\lg n - g)^2 = \\lg^2 n - 2g\\lg n + g^2$. That is at least $\\lg^2 n - 2g\\lg n$.', [0]],
    [`Together: $T(n) \\ge d\\,n\\lg^2 n + (${c} - 2dg)\\,n\\lg n$.`, [1, 2]],
    [`For $d \\le ${c}/(2g)$, so for instance $d = ${floor3(c / (2 * g))}$, the bracket is not negative. So $T(n) \\ge d\\,n\\lg^2 n$.`, [3]],
  ], ['For a lower bound the smaller part decides: its logarithm falls the most.', 'What is lost by the smaller logarithms must be made up by the work at the top.', 'With an upper bound of the same shape, this gives Θ(n lg² n).'], { data: { a, q, c, g } }); };
const splitFlaw = (r) => { const [a, q] = pick(r, SHARES), b = q - a, c = int(r, 1, 30), f = `${co(c)}n\\lg n`, X = frc(q, b), Y = frc(q, a);
  return flawed(r, `${eq(a, q, c)} for n > 1. Then $T(n) = \\Theta(n\\lg^2 n)$.`, [
    ['On each level of the recursion tree the sizes add up to at most n.', 'On each level of the recursion tree, down to the very last, the sizes add up to exactly n.', 'Branches end at different depths. Below the first ending, a part of n is missing.'],
    [`A call of size s costs $${co(c)}s\\lg s$, and s is at most n. So a level costs at most $${f}$.`, `A call of size s costs $${co(c)}s\\lg s$, and the sizes keep their sum. So every full level costs exactly $${f}$, like the root.`, 'The sum of the sizes stays, but each logarithm gets smaller. So a level costs less than the one above.'],
    [`The longest branch always takes the larger part. So there are at most about $\\log_{${X}} n$ levels, and $T(n) = O(n\\lg^2 n)$.`, `The longest branch always takes the smaller part. So there are at most about $\\log_{${Y}} n$ levels, and $T(n) = O(n\\lg^2 n)$.`, 'The smaller part reaches size 1 first. The branch that lasts longest is the other one.'],
    [`On the first $\\tfrac12\\log_{${Y}} n$ levels every size is at least $\\sqrt n$. So no branch has ended there.`, `On the first $\\tfrac12\\log_{${X}} n$ levels every size is at least $\\sqrt n$. So no branch has ended there.`, `The thin branch shrinks fastest, by the factor ${a}/${q}. It decides how long all sizes are that large.`],
    [`On those levels every logarithm is at least $\\tfrac12\\lg n$. So each of them costs at least half of $${f}$.`],
    [`There are $\\Theta(\\lg n)$ such levels. So $T(n) = \\Omega(n\\lg^2 n)$.`, `There are $\\Theta(\\lg n)$ such levels. So together they cost $\\Omega(n\\lg n)$, and no more can be shown.`, 'Each single one of these levels already costs that much. Their number brings in one more logarithm.'],
  ], ['The master theorem has to be used first, or the depth is unknown.', `The factor ${c} in front of n lg n changes the order of growth.`], { data: { a, q, c }, moral: 'Upper bound: longest branch, full cost on each level. Lower bound: only the levels that are still complete.' }); };

// ---------- 7. Introsort
const runOut = (r) => { const n = int(r, 30, 9000), f = pick(r, [2, 2, 2, 3]), D = f * floorLg(n), c = D * n - (D * (D + 1)) / 2;
  return nums(`Introsort is quicksort, but a part that has come through ${f} · ⌊lg n⌋ splits goes to heapsort. Now n = ${big(n)}, and each pivot happens to be the smallest key of its part. How many keys does heapsort get? How many comparisons did the splits make before? (A split compares the pivot with each other key of the part.)`, [['Keys', n - D], ['Comparisons', c]],
    [`⌊lg ${big(n)}⌋ = ${D / f}, so the limit is ${D} splits.`, `Each split takes only the pivot away. After ${D} of them ${big(n - D)} keys are left in one part.`, `The splits cost ${big(n - 1)} + ${big(n - 2)} + … + ${big(n - D)} = ${big(c)} comparisons.`, `Quicksort alone would have made ${big((n * (n - 1)) / 2)}. The limit is what turns n² into n lg n.`], { data: { n, f } }); };
const INTRO = (t) => ['Introsort(A, d):', `    if A has at most ${t} keys: insertion sort`, '    else if d = 0: heapsort', '    else:', '        split A by its last key', '        Introsort(smaller keys, d - 1)', '        Introsort(larger keys, d - 1)'];
const traceIntro = (r) => { const n = int(r, 10, 13), t = int(r, 2, 3), d = int(r, 2, 3), A = some(r, n, 1, 60), ev = [], T = { split: 0, heap: 0, ins: 0 };
  const go = (l, e) => { if (!l.length) return; if (l.length <= t) { T.ins += l.length; ev.push(`${L(l)} insertion sort`); return; } if (!e) { T.heap += l.length; ev.push(`${L(l)} heapsort`); return; } const p = l.at(-1); T.split++; ev.push(`${L(l)} split by ${p}`); go(l.filter((x) => x < p), e - 1); go(l.filter((x) => x > p), e - 1); }; go(A, d); if (!T.heap || !T.ins) return null; const s = []; for (const e of ev) { if (s.length && s.at(-1).length + e.length < 230) s[s.length - 1] += `; ${e}`; else s.push(e); } if (s.length > 4) return null;
  return nums(`Introsort(A, ${d}) runs on A = ${L(A)}. A split keeps the keys on both sides in their old order, and the pivot is then finished. How many splits are made? How many keys go to heapsort in all? And how many to insertion sort?`, [['Splits', T.split], ['Heapsort', T.heap], ['Insertion sort', T.ins]], [...s.map((x) => `${x}.`), `Check: ${T.split} pivots + ${T.heap} + ${T.ins} = ${n} keys.`], { ...code(INTRO(t)), data: { A, t, d } }); };
const sizeOf = (r) => int(r, 20, 900) * 10 ** int(r, 1, 3) + int(r, 0, 9);
const introTime = (r) => { const n = sizeOf(r), D = 2 * floorLg(n);
  return arrange(r, `Introsort hands each part that has come through ${D} splits to heapsort. For n = ${big(n)} that is the limit 2 · ⌊lg n⌋. With a limit of this kind it sorts n keys in O(n lg n) steps, whatever the pivots are.`, [
    ['The parts on one level of the recursion have no key in common. So together they have at most n keys.', []],
    ['A split takes time proportional to the size of the part. So all splits of a level take O(n) steps.', [0]],
    ['No branch is split more than 2 lg n times. So all splits together take O(n lg n) steps.', [1]],
    ['Heapsort on a part with m keys takes O(m lg m) steps, and that is also O(m lg n).', []],
    ['The parts that heapsort gets have no key in common either. So all heapsorts together take O(n lg n) steps.', [3]],
    ['Splits and heapsorts together stay within O(n lg n), and no step used that a pivot was good.', [2, 4]],
  ], ['Two costs, two sums: the splits level by level, the heapsorts part by part.', 'Heapsort may be slower than quicksort on typical inputs. Here only its worst case matters, and that is as good as any.'], { data: { n, D } }); };
const introSmall = (r) => { const n = sizeOf(r), k = int(r, 8, 40);
  return arrange(r, `Quicksort on ${big(n)} keys leaves each part with at most ${k} keys to insertion sort. All these insertion sorts together make at most ${big(((k - 1) * n) / 2)} comparisons.`, [
    ['Look at one such part, with m keys. Insertion sort compares two of its keys at most once.', []],
    [`That makes at most m(m − 1)/2 comparisons, and as m is at most ${k}, at most ${k - 1}m/2.`, [0]],
    [`The parts left to insertion sort have no key in common. So their sizes add up to at most ${big(n)}.`, []],
    [`Adding up over all of them gives at most ${k - 1} · ${big(n)}/2 comparisons, which is the claim.`, [1, 2]],
  ], ['A square is harmless if the thing squared cannot grow.', 'Turn m² into a constant times m. Then the sum over the parts is easy.'], { data: { n, k } }); };
const introNever = (r) => { const [a, b] = pick(r, [[1, 2], [3, 5], [4, 7], [5, 8], [5, 9], [6, 11], [2, 3]]), n = sizeOf(r), D = 2 * floorLg(n), left = n * (a / b) ** D; if (left >= 1) return null;
  return arrange(r, `Introsort sorts ${big(n)} keys and gives each part that has come through ${D} splits to heapsort, if it still has more than one key. If each split leaves at most ${a}/${b} of the keys on the larger side, heapsort is never called.`, [
    [`Follow one branch. After j splits in a row its part has at most $(${a}/${b})^j \\cdot ${big(n).replace(/,/g, '{,}')}$ keys.`, []],
    [`For j = ${D} this bound is about ${left < 0.01 ? left.toExponential(1).replace(/e-(\d+)/, (_, e) => ` · $10^{-${e}}$`) : left.toFixed(2)}, which is less than 1.`, [0]],
    [`So nothing is left of a part after ${D} splits.`, [1]],
    ['Heapsort gets only parts that are not empty after so many splits. So there are none for it.', [2]],
  ], ['A share lost at each split means a logarithm of levels.', 'The limit is set so that splits that are only a little lopsided never reach it. Heapsort is the parachute, not the engine.'], { data: { a, b, n, D } }); };
const introFlaw = (r) => { const n = sizeOf(r), D = 2 * floorLg(n);
  return flawed(r, `Introsort gives each part that has come through 2 · ⌊lg n⌋ splits to heapsort, which is ${D} splits for n = ${big(n)}. It takes O(n lg n) steps for every input.`, [
    ['Parts on the same level share no key. So all splits on one level together make at most n comparisons.', 'Each call makes at most n comparisons, and there are at most 2 lg n calls. So all splits together make at most 2n lg n.', 'The limit is on the depth, not on the number of calls. There can be about n of those.'],
    [`No branch is split more often than the limit says. So at most ${D} levels are paid for: O(n lg n) for the splits.`, 'With bad pivots there can still be n levels. So the splits alone can take about n²/2 comparisons.', 'A branch that goes that deep is cut off long before, and heapsort takes over.'],
    ['Heapsort takes O(m lg m) steps for a part with m keys, however they are arranged.', 'Heapsort takes only O(m) steps for a part with m keys, because the splits have almost sorted it.', 'Splits put keys on the right side of the pivots. Within a part the keys are as mixed as ever.'],
    ['The parts given to heapsort share no key. So their sizes add up to at most n, and all heapsorts together take O(n lg n).', 'There can be about n parts for heapsort, each with up to n keys. So all heapsorts together can take about n² lg n steps.', 'Many parts and large parts cannot both occur: the sizes have a fixed sum.'],
    ['Splits and heapsorts together take O(n lg n), for good and for bad pivots.', 'Splits and heapsorts together take O(n lg n) on average, but an unlucky input can still cost n².', 'No average was taken anywhere. Each bound above holds for any pivots.'],
  ], ['Heapsort needs a second array, so the space has to be counted as well.', 'The pivots must be drawn at random, or the depth limit has no meaning.'], { data: { n, D }, moral: 'Quicksort’s speed on usual inputs, heapsort’s promise on the bad ones.' }); };

// ---------- 11. Growing steps through a table
const term = (c, s) => (c === 0 ? '' : `${co(c)}${s}`), rule = (c1, c2) => [term(c1, 'i'), term(c2, 'i²')].filter(Boolean).join(' + ');
const growPath = (r) => { const m = pick(r, [11, 13, 16, 17, 19, 23]), c1 = int(r, 0, 3), c2 = int(r, 1, 3), k = int(r, 100, 999), h = k % m, taken = up(some(r, int(r, Math.ceil(m / 2), Math.ceil(0.75 * m)), 0, m - 1)), P = []; for (let i = 0; i < m; i++) { P.push((h + c1 * i + c2 * i * i) % m); if (!taken.includes(P.at(-1))) break; } const s = P.at(-1); if (taken.includes(s) || P.length < 3 || P.length > 7) return null;
  return nums(`A table has the slots 0 to ${m - 1}. Taken are ${listed(taken)}. The key ${k} first tries slot ${k} mod ${m}. Its tries i = 1, 2, 3, … look ${rule(c1, c2)} slots further on, counted from that first slot and round the end. Where does it find a free slot? How many slots does it look at, the first included?`, [['Slot', s], ['Looks', P.length]],
    [`${k} mod ${m} = ${h}. For i = 1, 2, 3, … the distance ${rule(c1, c2)} is ${range(1, P.length - 1).map((i) => c1 * i + c2 * i * i).join(', ')}.`, `So it looks at ${P.join(', ')}. Slot ${s} is free.`, `That makes ${P.length} looks.`, 'The distance is always counted from the first slot. The gaps between two tries grow, so the key soon leaves a crowded stretch.'], { data: { m, c1, c2, k, taken } }); };
const growReach = (r) => { const m = int(r, 7, 40), h = int(r, 0, m - 1), sq = [...new Set(range(0, m - 1).map((i) => (i * i) % m))], R = sq.length, prime = m > 2 && range(2, Math.floor(Math.sqrt(m))).every((d) => m % d);
  return nums(`A table has ${m} slots, 0 to ${m - 1}. A key first tries slot ${h}, and its try number i looks at slot (${h} + i²) mod ${m}. How many different slots can it ever look at? And how many other keys may the table hold at most, so that this key is sure to find a free slot, wherever they stand?`, [['Slots', R], ['Other keys', R - 1]],
    [`Where it starts plays no part. What counts is how many remainders i² can leave mod ${m}.`, `From i and ${m} − i the same remainder comes. So try the numbers 0 to ${Math.floor(m / 2)}: ${up(sq).join(', ')}.`, prime ? `${m} is prime. Then all of them differ, and that makes (${m} + 1)/2 = ${R}.` : `${m} is not prime, and some of these agree as well. ${R} are left.`, `If ${R} other keys stood on just these slots, the search would fail with ${m - R} slots free. With ${R - 1} at least one is open.`], { data: { m, h } }); };
const growWhen = (r) => { const m = pick(r, [16, 32, 64]), h = int(r, 0, m - 1), i = int(r, 4, m === 16 ? 13 : 12), t = (h + (i * (i + 1)) / 2) % m;
  return nums(`A table has ${m} slots, 0 to ${m - 1}. A key first looks at slot ${h}. Then it steps 1 further, then 2, then 3, and so on, always round the table. After how many steps is it at slot ${t} for the first time? And at which slot is it after ${m - 1} steps, when it has seen the whole table?`, [['Steps', i], ['Last slot', (h + m / 2) % m]],
    [`After i steps it has gone 1 + 2 + … + i = i(i + 1)/2 slots.`, `Slot ${t} is ${(((t - h) % m) + m) % m} further on than ${h}, or that many plus a multiple of ${m}. The first sum that fits is ${(i * (i + 1)) / 2}, for i = ${i}.`, `After ${m - 1} steps: ${m - 1} · ${m}/2 = ${((m - 1) * m) / 2} = ${m / 2 - 1} · ${m} + ${m / 2}. So it is half a table further on, at ${(h + m / 2) % m}.`, 'If the number of slots is a power of 2, this rule reaches every slot once. That is why the constants 1/2 and 1/2 are popular.'], { data: { m, h, t } }); };
const growCrowd = (r) => { const m = 16, n = int(r, 6, 8), a = int(r, 0, m - 1), H = shuffle(r, [...Array(int(r, 3, 4)).fill(a), ...range(1, n).map(() => (a + int(r, 0, 4)) % m)]).slice(0, n), run = (f) => { const T = new Set(), at = [], c = []; for (const h of H) { let i = 0; while (T.has((h + f(i)) % m)) i++; T.add((h + f(i)) % m); at.push((h + f(i)) % m); c.push(i + 1); } return { at, c, all: sum(c) }; }, A = run((i) => i), B = run((i) => (i * (i + 1)) / 2); if (A.all === B.all) return null;
  return nums(`${n} keys go into an empty table with 16 slots, 0 to 15. Their first slots are ${H.join(', ')}, in this order. Rule A then tries the next slot, and the next, and so on. Rule B steps 1 further, then 2, then 3, and so on. Both go round the end. How many slots are looked at in all under A? And under B?`, [['Rule A', A.all], ['Rule B', B.all]],
    [`A: the keys end up in ${A.at.join(', ')}. Looks: ${A.c.join(' + ')} = ${A.all}.`, `B: the keys end up in ${B.at.join(', ')}. Looks: ${B.c.join(' + ')} = ${B.all}.`, `Under both rules, keys with the same first slot follow the same path. The second one always bumps into the first.`, 'Under A, keys with neighbouring first slots get in each other’s way as well, and one long run grows. That is what B avoids.'], { data: { H } }); };
const PR = [11, 13, 17, 19, 23, 29, 31, 37, 41, 43, 47, 53, 59, 61, 67, 71, 73, 79, 83, 89, 97, 101, 103, 107, 109, 113, 127, 131, 137, 139, 149, 151];
const growDiffer = (r) => { const p = pick(r, PR), h = int(r, 0, p - 1), H = (p - 1) / 2;
  return arrange(r, `A table has ${p} slots, and ${p} is prime. Try number i looks at slot (${h} + i²) mod ${p}. Then the tries 0 to ${H} look at ${H + 1} different slots.`, [
    [`Suppose two of them, i and j with 0 ≤ i < j ≤ ${H}, look at the same slot.`, []],
    [`Then j² − i² = (j − i)(j + i) is a multiple of ${p}.`, [0]],
    [`As ${p} is prime, it divides one of the two factors.`, [1]],
    [`But both factors are at least 1 and at most ${p - 2}.`, [1]],
    [`That can’t be. So no two of these tries look at the same slot.`, [2, 3]],
  ], ['Assume two tries meet, and turn “same slot” into “multiple of the table size”.', 'A prime can’t hide its factors in two different places. That is the only use of primality.', 'So a table that is at most half full always has a free slot on the path.'], { data: { p, h, kind: 'differ' } }); };
const growAll = (r) => { const e = int(r, 4, 11), m = 2 ** e, h = int(r, 0, m - 1);
  return arrange(r, `A table has ${big(m)} = 2${[...String(e)].map((d) => '⁰¹²³⁴⁵⁶⁷⁸⁹'[d]).join('')} slots. A key starts at slot ${h} and steps 1 further, then 2, then 3, and so on, round the table. Then the tries 0 to ${big(m - 1)} look at every slot.`, [
    [`Suppose the tries i and j, with 0 ≤ i < j ≤ ${big(m - 1)}, look at the same slot.`, []],
    [`Try i is i(i + 1)/2 slots away from the start. So (j − i)(j + i + 1)/2 is a multiple of ${big(m)}, and (j − i)(j + i + 1) is one of ${big(2 * m)}.`, [0]],
    ['The two factors differ by 2i + 1. So one of them is odd.', [1]],
    [`So the other factor alone is a multiple of ${big(2 * m)}, because that is a power of 2.`, [2]],
    [`But both factors are at least 1 and at most ${big(2 * m - 2)}.`, [1]],
    [`That can’t be. So the ${big(m)} tries look at ${big(m)} different slots, and those are all.`, [3, 4]],
  ], ['Different slots for as many tries as there are slots means: every slot.', 'An odd factor holds no factor 2. So all the twos must sit in the other one, and it is too small for them.'], { data: { m, h, kind: 'all' } }); };
const growNothing = (r) => { const p = pick(r, PR), h = int(r, 0, p - 1), H = (p - 1) / 2;
  return arrange(r, `A table has ${p} slots, and ${p} is prime. Try number i looks at slot (${h} + i²) mod ${p}. Then no try after number ${H} looks at a new slot.`, [
    [`Take a try j with ${H} < j < ${p}, and put i = ${p} − j.`, []],
    [`This i lies between 1 and ${H}, so try i came before try j.`, [0]],
    [`j² = (${p} − i)² = ${p}² − 2 · ${p} · i + i². So j² and i² leave the same remainder mod ${p}.`, [0]],
    ['Hence try j looks at the slot that try i has already seen.', [1, 2]],
    [`The tries from ${p} on only repeat: i and i + ${p} have squares with the same remainder.`, []],
    [`So whatever comes after number ${H}, it is a slot seen before.`, [3, 4]],
  ], [`The way back is the way there: p − i leads to the same slot as i.`, `So ${H} of the ${p} slots are never seen by this key, even if they are free.`], { data: { p, h, kind: 'nothing' } }); };
const growFlaw = (r) => { const e = int(r, 4, 12), m = 2 ** e, h = int(r, 0, Math.min(m - 1, 200));
  return flawed(r, `A table has ${big(m)} slots, a power of 2. A key starts at slot ${h} and steps 1 further, then 2, then 3, and so on, round the table. Then its first ${big(m)} looks, numbered from 0, meet every slot.`, [
    ['Look number i is at the distance i(i + 1)/2 from the start.', 'Look number i is at the distance i² from the start.', 'The distance is 1 + 2 + … + i. That is about half of the square.'],
    [`If the looks i < j meet the same slot, then ${big(m)} divides (j − i)(j + i + 1)/2. So ${big(2 * m)} divides (j − i)(j + i + 1).`],
    ['The two factors differ by 2i + 1. So exactly one of them is odd.', 'The two factors differ by 2i. So both are even or both are odd.', 'Subtract j − i from j + i + 1: the j goes, and two i and a 1 are left.'],
    [`An odd factor holds no factor 2. So ${big(2 * m)} divides the other one alone.`, `So each of the two factors is a multiple of ${big(m)}.`, 'The twos cannot be shared out if one factor is odd. They all sit in one place.'],
    [`But j − i and j + i + 1 are both between 1 and ${big(2 * m - 2)}. So no two looks meet.`, `But j − i and j + i + 1 are both between 1 and ${big(m - 1)}. So no two looks meet.`, `i and j go up to ${big(m - 1)} each. Their sum can be nearly twice as large.`],
    [`${big(m)} looks at different slots in a table of ${big(m)}: every slot is met.`],
  ], ['The number of slots would have to be prime, or some slots are left out.', `It must also be shown that slot ${h} is a good place to start.`], { data: { m, h }, moral: 'With another table size the same steps can miss slots. The power of 2 is used in the third and fourth line.' }); };

// ---------- 13. Joining two trees
const joinCost = (r) => { const a = int(r, 4, 30), b = int(r, 1, a - 1), d = a - b, k = int(r, 100, 999);
  return nums(`Two red-black trees have black roots and black-heights ${a} and ${b} (root not counted). They are joined by the key ${k}, which lies between their keys. At most how many nodes on the edge of the higher tree are passed before its place is found? At most how many colour steps does the repair take? How large can the black-height become?`, [['Nodes', 2 * d], ['Colour steps', d], ['Black-height', a + 1]],
    [`On the way down one looks for a black node with black-height ${b}. The black nodes above it have the black-heights ${a} down to ${b + 1}: ${d} of them.`, `Behind each of these there can be one red node, but never two. So at most 2 · ${d} = ${2 * d} nodes are passed.`, `Each colour step moves the red two nodes up, to the next black one. That is possible at most ${d} time${d > 1 ? 's' : ''}.`, `If the red reaches the root, it is painted black, and every way gets one black more: ${a + 1}. All of the work is in proportion to ${a} − ${b}, not to the size of the trees.`], { data: { a, b, k } }); };
const tag = (x) => (x.red ? 'red' : 'black');
const joinRun = (r) => { const m = int(r, 7, 10), K = up(some(r, m + 1, 100, 890)), s = [{ k: K[0], red: false }]; for (let i = 1; i < m; i++) s.push({ k: K[i], red: !s.at(-1).red && r() < 0.68 }); let h = 1; for (let i = m - 1; i >= 0; i--) { s[i].h = h; if (!s[i].red) h++; } s.forEach((x) => { x.left = !x.red && r() < 0.68; });
  const c = s.filter((x, i) => i > 1 && !x.red); if (c.length < 2) return null; const x = pick(r, c), ix = s.indexOf(x), k = K[m] + int(r, 1, 9); if (!s[ix - 1].red && r() < 0.8) return null; let i = ix - 1, f = 0, t = 0; const seen = []; while (i >= 1 && s[i].red) { if (s[i - 1].left) { f++; seen.push(s[i - 1].k); i -= 2; } else { t = 1; seen.push(s[i - 1].k); break; } }
  return nums(`The table is the right edge of a red-black tree, down to a missing child. The key ${k} joins it with a second tree of larger keys, with a black root and black-height ${x.h} (root not counted, missing child counted). ${k} goes into this edge in red. What is its left child? How many colour steps follow, how many rotations?`, [['Left child', x.k], ['Colour steps', f], ['Rotations', t]],
    [`Black-heights along the edge from the bottom: ${[...s].reverse().map((y) => `${y.k}: ${y.h}`).join(', ')}. The left child must be black with black-height ${x.h}: ${x.k}.`, `Above ${k} now stands ${s[ix - 1].k}, ${tag(s[ix - 1])}. ${f + t ? 'Two reds in a row: look at the left child of the node above, the uncle.' : 'So nothing has to be repaired.'}`, ...(f ? [`Red uncles below ${listed(seen.slice(0, f))}: ${f} colour step${f > 1 ? 's' : ''}, each moving the red two nodes up.`] : []), t ? `Below ${seen.at(-1)} the uncle is black. Everything lies on the right edge, a straight line, so one rotation ends it.` : f ? `Then ${i < 0 ? 'the red has reached the root, which is painted black' : `the node above, ${s[Math.max(i, 0)].k}, is black`}. No rotation.` : 'Colours and counts are right at once.'], { ...table(['node', 'colour', 'left child'], s.map((y) => [y.k, tag(y), y.left ? 'red' : 'black'])), data: { k } }); };
const heights = (r) => { const a = int(r, 5, 40), b = int(r, 1, a - 2), k = int(r, 100, 999); return { a, b, k }; };
const joinWorks = (r) => { const { a, b, k } = heights(r), left = r() < 0.5, E = left ? 'right' : 'left', X = left ? 'left' : 'right', Y = left ? 'right' : 'left';
  return arrange(r, `The red-black trees P and Q have black roots and black-heights ${a} and ${b}. All keys of P are ${left ? 'smaller' : 'larger'} than ${k}, all keys of Q ${left ? 'larger' : 'smaller'}. Then they can be joined with ${k} to one red-black tree, with work in proportion to ${a} − ${b}.`, [
    [`Go down the ${E} edge of P. The black-height falls by 1 at each step to a black node, and stays at a step to a red one.`, []],
    [`So this edge has a black node x with black-height ${b}. Above it are at most 2 · ${a - b} nodes, as two reds never follow each other.`, [0]],
    [`Put ${k} in the place of x, in red, with x as its ${X} child and the root of Q as its ${Y} child. All keys stay in order.`, [1]],
    [`Both children of ${k} are black with black-height ${b}. So each way down through ${k} has as many blacks as it had through x.`, [2]],
    [`The only rule that can be broken is that the parent of ${k} may be red too. The repair used after an insertion cures this, and it only moves up.`, [3]],
    [`So way down and repair both stay among the at most ${2 * (a - b)} nodes above ${k}, and the joined tree obeys all rules.`, [1, 4]],
  ], ['The black-height tells where the lower tree fits: at a node that is as “high” as its root.', 'Red costs no black. So k can be slipped in without changing any count.', 'What is above that place is short: one black for each unit of difference, and at most as many reds.'], { data: { a, b, k, kind: 'works' } }); };
const joinHeight = (r) => { const { a, b, k } = heights(r);
  return arrange(r, `Two red-black trees with black roots and black-heights ${a} and ${b} were joined: ${k} was put, in red, into the edge of the higher one at black-height ${b}, and all counts of blacks stayed right. Then the usual repair ran. The new tree has black-height ${a} or ${a + 1}.`, [
    [`Before the repair every way down from the root has ${a} blacks below it, as in the higher tree.`, []],
    ['A colour step takes the black from a grandparent and gives it to both of its children. No way down gains or loses a black by this.', [0]],
    ['A rotation at the end, with its two new colours, leaves the number on each way as it was too.', [1]],
    ['So the number can change only if the red reaches the root, which is then painted black.', [2]],
    ['This gives each way one black more, and after it the repair is over. So it happens at most once.', [3]],
    [`Hence the black-height stays ${a}, or it becomes ${a + 1}.`, [4]],
  ], ['Ask of each kind of step what it does to the count of blacks.', 'A red-black tree gets higher only at the root. That is true for joining as well as for inserting.'], { data: { a, b, k, kind: 'height' } }); };
const joinPlace = (r) => { const { a, b, k } = heights(r), c = int(r, 1, a - 1); if (c === b) return null;
  return arrange(r, `The tree P has black-height ${a} and Q has ${b}. Both have black roots, and ${k} lies between their keys. Someone hangs a black node y of P with black-height ${c} and the root of Q under ${k}. Then no colour of ${k} makes the counts of blacks right.`, [
    [`Take a way from ${k} through y down to a missing child. After ${k} it passes y itself, which is black, and ${c} more blacks.`, []],
    [`That is ${c + 1} blacks after ${k} on this side.`, [0]],
    [`On the side of Q a way passes the black root and ${b} more blacks. So there it is ${b + 1}.`, []],
    [`${c + 1} and ${b + 1} differ. But ${k} lies on both ways, so its own colour changes both numbers alike.`, [1, 2]],
    [`So the two ways differ whatever colour ${k} gets, and the rule about equal counts is broken.`, [3]],
  ], ['Compare one way on each side. A node above both of them cannot make up the difference.', `So the place is forced: ${k} must go above a black node with black-height ${b}, the same as Q.`], { data: { a, b, c, k, kind: 'place' } }); };
const joinFlaw = (r) => { const { a, b, k } = heights(r), d = a - b;
  return flawed(r, `The red-black trees P and Q have black roots and black-heights ${a} and ${b}. The key ${k} is larger than all keys of P and smaller than all keys of Q. Then P, ${k} and Q can be joined to one red-black tree with work in proportion to ${d}, the difference.`, [
    [`Going down the right edge of P, the black-height falls by 1 at each black node and stays at red ones. So there is a black node x with black-height ${b}.`, `Going down the right edge of P, the black-height falls by 1 at every step. So exactly ${d} steps below the root there is a node x with black-height ${b}.`, 'A step to a red node leaves the black-height as it is. So the way can be up to twice as long.'],
    [`${k} takes the place of x. x becomes its left child and the root of Q its right child. So the keys stay in order.`, `${k} takes the place of x. The root of Q becomes its left child and x its right child. So the keys stay in order.`, `The keys of Q are all larger than ${k}. In a search tree they belong on the right.`],
    [`${k} is painted red. Then ways through ${k} pass as many blacks as ways through x did before.`, `${k} is painted black. Then ways through ${k} pass as many blacks as ways through x did before.`, 'An added black node lengthens the count of every way through it. Only a red one is not counted.'],
    [`Only one thing can be wrong now: the parent of ${k} may be red as well. The repair after an insertion deals with that.`, `Nothing can be wrong now: x was black, so its parent may have had any colour, and ${k} may have the same parent.`, 'A red parent was allowed above a black node. Above a red one it is not.'],
    [`That repair only moves up, and above ${k} there are at most ${2 * d} nodes. So the work is in proportion to ${d}.`, `That repair may have to go on below ${k}, down to the missing children. So the work is in proportion to ${a}.`, 'Below the new key both trees are as they were, and correct. The fault only travels towards the root.'],
  ], ['The two trees must have equally many keys, or their heights cannot be compared.', 'The second root has to be painted red first, or it cannot become a child.'], { data: { a, b, k }, moral: 'Two trees with a million keys each may be joined in a few steps, if they are about equally high.' }); };

// ---------- Single hard levels for chapters 2, 3, 10 and 21
/** ways[k]: orders of n keys with exactly k pairs the wrong way round. */
const wrongPairs = (n) => { let w = [1]; for (let j = 2; j <= n; j++) { const v = Array(w.length + j - 1).fill(0); w.forEach((x, i) => { for (let q = 0; q < j; q++) v[i + q] += x; }); w = v; } return w; };
const movesCount = (r) => { const n = int(r, 5, 8), K = up(some(r, n, 1, 99)), W = wrongPairs(n), k = int(r, 3, Math.min(W.length - 4, 12)), before = wrongPairs(n - 1), v = W[k], cut = range(Math.max(0, k - n + 1), Math.min(k, before.length - 1));
  return num(`The keys ${K.join(', ')} can stand in ${big(sum(W))} different orders. For how many of these does insertion sort move keys by one place exactly ${k} times in all? (Putting the key in hand down is not counted as a move.)`, v,
    ['Key number j in the row, when its turn comes, passes 0, 1, … or j − 1 keys. Each number occurs for exactly one place among them, whatever the earlier keys did.', `So count the ways to write ${k} as a sum: at most 1 from the second key, at most 2 from the third, up to at most ${n - 1} from the last.`, `Build it up key by key. For ${n - 1} keys, the orders with 0, 1, 2, … moves number ${before.slice(0, k + 1).join(', ')}.`, `The last key adds 0 to ${n - 1}. So add up the entries for ${cut[0]} to ${cut.at(-1)} moves: ${cut.map((i) => before[i]).join(' + ')} = ${v}.`], { data: { n, k } }); };
/** Functions by the size of their logarithm, slowest first. Each entry: rank, TeX. */
const slowFast = (r) => { const a = int(r, 2, 9), b = int(r, 2, 9), c1 = pick(r, [['\\sqrt n', 0.5], ['\\sqrt[3]{n}', 1 / 3], ['n^{0.1}', 0.1], ['n^{0.9}', 0.9], ['n', 1]]), c2 = int(r, 2, 3), base = pick(r, [2, 3, 5]);
  const F = [[1, `(\\lg n)^{${a}}`], [2, `2^{\\sqrt{\\lg n}}`], [3, 'n^{1/\\lg\\lg n}'], [4 + c1[1] / 10, c1[1] === 1 ? `n\\lg^{${b}} n` : `${c1[0]}\\,\\lg^{${b}} n`], [5 + c2 / 10, `n^{${c2}}`], [6, '(\\lg\\lg n)^{\\lg n}'], [7, '(\\lg n)^{\\lg n}'], [8, `n^{\\lg n}`], [9, `${base}^{\\sqrt n}`], [10 + base / 10, `${base}^{n}`], [11, 'n!']];
  const five = some(r, 5, 0, F.length - 1).map((i) => F[i]); if (five.filter((x) => [2, 3, 6, 7, 8].includes(Math.floor(x[0]))).length < 3) return null; const N = ['P', 'Q', 'R', 'S', 'T'], by = five.map((x, i) => [x[0], N[i]]).sort((x, y) => x[0] - y[0]), LOG = { 1: `${a}\\lg L`, 2: '\\sqrt L', 3: 'L/\\lg L', 6: 'L\\lg\\lg L', 7: 'L\\lg L', 8: 'L^2', 11: 'n\\lg n' };
  const say = ([k]) => { const q = Math.floor(k); return q === 4 ? `about $${c1[1] === 1 ? '' : (c1[1] === 1 / 3 ? '\\tfrac13' : c1[1])}L$` : q === 5 ? `$${c2}L$` : q === 9 ? `about $\\sqrt n$` : q === 10 ? 'about n' : `$${LOG[q]}$`; };
  return text(`Put these functions in order of growth, the slowest first. ${five.map((x, i) => `${N[i]}: $${x[1]}$`).join('; ')}.`, by.map((x) => x[1]), 'letters, like Q T P S R', ['Compare the logarithms. If one logarithm grows faster than every constant multiple of the other, so does the function itself.', `Write L for lg n. The logarithms are ${five.map((x, i) => `${N[i]}: ${say(x)}`).join('; ')}.`, `From slow to fast: ${by.map((x) => x[1]).join(', ')}.`, 'Remember that lg L is far below √L, and L is far below √n.'], { data: { k: five.map((x) => x[0]) } }); };
const restOrders = (r) => { const n = int(r, 7, 12), cap = int(r, 3, 5), st = [], out = []; let k = 0; const T = int(r, 5, 11); for (let i = 0; i < T; i++) { if (k < n && st.length < cap && (!st.length || r() < 0.62)) st.push(++k); else if (st.length) out.push(st.pop()); } const s = st.length, t = n - k, left = s + t; if (out.length < 2 || left < 4 || left > 7 || t < 2 || s < 1) return null;
  const f = (a, b) => (b === 0 ? 1 : (a > 0 ? f(a - 1, b) : 0) + (a < cap ? f(a + 1, b - 1) : 0)), v = f(s, t); if (v < 5) return null; const row = (b) => range(0, cap).map((a) => f(a, b));
  return num(`The numbers 1 to ${n} are pushed in this order onto a stack that has room for ${cap}. Pops can come at any time in between. So far 1 to ${k} have been pushed, and ${listed(out)} have been popped, in this order. In how many different orders can the other ${left} numbers still come out?`, v,
    [`On the stack are ${s === 1 ? `only ${st[0]}` : `${listed(st)}, with ${st.at(-1)} on top`}. ${t} number${t > 1 ? 's are' : ' is'} still to come.`, 'Different sequences of pushes and pops give different orders. So count sequences. Let f(a, b) be their number with a on the stack and b to come.', `f(a, 0) = 1. Otherwise f(a, b) = f(a − 1, b) + f(a + 1, b − 1), without the first if a = 0 and without the second if a = ${cap}.`, `For a = 0 to ${cap}: ${range(1, t).map((b) => `b = ${b}: ${row(b).join(', ')}`).join('; ')}. So f(${s}, ${t}) = ${v}.`], { data: { n, cap, k, out } }); };
const nextFlaw = (r) => { const e = int(r, 3, 6), b = 2 ** e, x = int(r, 1, 255); return flawed(r, `A van Emde Boas tree holds numbers with ${b} bits. The smallest key stands only in min, in no cluster. Then Successor(${x}), which finds the next larger key, makes at most ${e + 1} calls, the first one included.`, [
  [`If ${x} is smaller than min, then min is the answer, and no other call is made.`, `If ${x} is not larger than min, then min is the answer, and no other call is made.`, `If ${x} itself is min, the next larger key is another one.`],
  [`If not, look at max in the cluster of ${x}. If the place of ${x} is below it, the answer lies in this cluster, and only the cluster is called.`, `If not, look at min in the cluster of ${x}. If the place of ${x} is above it, the answer lies in this cluster, and only the cluster is called.`, 'A smaller key in the cluster is no help. There must be a larger one, and that is what max tells.'],
  ['If it is not below max, only the summary is called: which is the next cluster in use?', 'If it is not below max, the later clusters are called one after the other, until one is not empty.', `There can be $2^{${b / 2}}$ clusters. One question to the summary replaces all these calls.`],
  ['The answer is then the smallest key of that cluster. It stands in its min, so no further call is needed.', 'The answer is then the smallest key of that cluster. To find it, this cluster is called as well.', 'The smallest key waits at the door. Reading it is a single step.'],
  [`So each call makes at most one other, for numbers with half as many bits. From ${b} bits to 1 that gives ${e + 1} calls.`, `So each call makes at most one other, for numbers with one bit less. From ${b} bits to 1 that gives ${b} calls.`, 'A number is cut into a front half and a back half. So the number of bits is halved.']], ['The summary would have to store the largest key of each cluster too.', 'Cluster and summary are both called, because the first may find nothing.'], { data: { e, x }, moral: 'Reading max first decides which call to make. Without it, one call could fail and a second would follow.' }); };
void NAMES; void sorted;

/** Levels that end the ladder of a skill in another file. */
export const HARD = { movesCount, slowFast, restOrders, nextFlaw };
export default [
  [4, 'Divide and conquer, and the master theorem', S('uneven-splits', 'Uneven splits, with more work on top', '4.6', [1700, 110, levelCost], [1950, 140, limitConst], [2100, 170, proofs(byTree, upperStep, lowerStep)], [2200, 170, splitFlaw])],
  [7, 'Quicksort', S('introsort', 'Quicksort with a parachute', '7.6', [1450, 90, runOut], [1650, 130, traceIntro], [1850, 130, proofs(introTime, introSmall, introNever)], [2000, 150, introFlaw])],
  [11, 'Hash tables', S('growing-steps', 'Steps that grow', '11.10', [1350, 80, growPath], [1550, 100, growReach], [1650, 100, growWhen], [1750, 140, growCrowd], [1950, 150, proofs(growDiffer, growAll, growNothing)], [2100, 170, growFlaw])],
  [13, 'Red-black trees', S('join-trees', 'Joining two trees', '13.6', [1750, 100, joinCost], [2000, 160, joinRun], [2100, 170, joinFlaw], [2200, 180, proofs(joinWorks, joinHeight, joinPlace)])],
];
