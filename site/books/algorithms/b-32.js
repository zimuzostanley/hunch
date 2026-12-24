// Chapter 32: geometry with the sign of one number.
import { PUT, S, and, comma, fixed, flawed, int, lg, neg, num, nums, oneOf, pick, proof, range, round, sample, shuffle, table, text } from './b-lib.js';

const cross = (a, b, c) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
const pt = (r, lo = -9, hi = 12) => [int(r, lo, hi), int(r, lo, hi)], P = (p) => `(${neg(p[0])}, ${neg(p[1])})`, pm = (x) => (x < 0 ? `(${neg(x)})` : `${x}`);

// ---------- Left or right
const swaps = (r) => { const [a, b, c] = [pt(r), pt(r), pt(r)], x = cross(a, b, c), k = int(r, 2, 6); if (!x) return null; const c2 = [c[0] + k * (b[0] - a[0]), c[1] + k * (b[1] - a[1])];
  return nums(`For A = ${P(a)}, B = ${P(b)} and C = ${P(c)}, the turn number (B − A) × (C − A) is ${neg(x)}. What is it if B and C are exchanged? What is it for B, C, A in place of A, B, C? And if C moves to ${P(c2)}, that is, ${k} times the arrow from A to B further on?`, [['B and C exchanged', -x], ['B, C, A', x], ['C moved', x]], [`The number is twice the area of the triangle, with a sign: plus if A, B, C go round to the left.`, `Exchanging two points turns the way round: ${neg(-x)}. Starting from another corner doesn’t: ${neg(x)}.`, `C moves parallel to AB. So base and height stay the same: again ${neg(x)}.`]); };
const lastLeft = (r) => { const a = pt(r), b = [a[0] + int(r, 2, 11), a[1] + int(r, -9, 9)], x = a[0] + int(r, 1, 20), h = a[1] + ((b[1] - a[1]) * (x - a[0])) / (b[0] - a[0]); if (x === b[0]) return null; const y = Math.floor(h + 1e-9) + 1;
  return num(`Go from A = ${P(a)} to B = ${P(b)}, and then on towards C = (${neg(x)}, y). What is the smallest whole number y for which this is a left turn?`, y, [`u = B − A = ${P([b[0] - a[0], b[1] - a[1]])} and v = C − A = (${x - a[0]}, y − ${pm(a[1])}).`, `A left turn means $u \\times v > 0$: ${b[0] - a[0]}(y − ${pm(a[1])}) − ${pm(b[1] - a[1])} · ${x - a[0]} > 0.`, `So y > ${neg(round(h, 3))}, and the smallest whole number is ${neg(y)}.`, `${Number.isInteger(h) ? 'On the line itself the number is 0. That is no turn at all.' : 'The test needs no division. We only divided to solve for y.'}`]); };
const byAngle = (r) => { const n = int(r, 6, 90), a = pt(r, -20, 20);
  return flawed(r, `A is the lowest of ${n} points, and A = ${P(a)}. No two others lie in the same direction from A. Then the others can be sorted by their angle at A with turn tests alone.`, [
    [`A = ${P(a)} is the lowest point. So each of the ${n - 1} others lies above A, or level with it and to one side.`],
    ['We may take A so that level points lie to its right. Then all angles at A are from 0° to less than 180°.', 'So the angles at A can have all values from 0° to less than 360°.', 'Nothing lies below A. If it did, P before Q before R before P would be possible, and nothing could be sorted.'],
    ['Take two points P and Q. If A, P, Q is a left turn, Q has the larger angle, as the two differ by less than 180°.', 'Take two points P and Q. If A, P, Q is a left turn, Q is further away from A.', 'The turn says something about directions, not about distances.'],
    ['So the sign of one cross product compares two angles, without finding either of them.'],
    ['Merge sort only needs such comparisons. So about n lg n turn tests are enough.', 'Merge sort only needs such comparisons. So about n turn tests are enough.', 'Sorting by comparisons takes about n lg n of them, whatever is being compared.'],
  ], [`The points would have to have whole coordinates.`, 'An angle must first be worked out with the arctangent.'], { data: { n, a }, moral: 'That is why Graham’s scan starts at the lowest point.' }); };

// ---------- Crossing
const ASK = ['They cross inside both', 'They touch, with an end point', 'They don’t meet'];
const four = (r) => { const want = int(r, 0, 2); for (let t = 0; t < 300; t++) { const [a, b, c, d] = [0, 0, 0, 0].map(() => pt(r, 0, 12)), D = [cross(c, d, a), cross(c, d, b), cross(a, b, c), cross(a, b, d)]; const zero = D.filter((x) => x === 0).length; if (zero > 1) continue; const inside = zero && (() => { const i = D.indexOf(0), [p, q, z] = i < 2 ? [c, d, [a, b][i]] : [a, b, [c, d][i - 2]]; return (z[0] - p[0]) * (z[0] - q[0]) <= 0 && (z[1] - p[1]) * (z[1] - q[1]) <= 0; })(), is = D[0] * D[1] < 0 && D[2] * D[3] < 0 ? 0 : inside ? 1 : 2; if (is !== want || (is === 2 && !(D[0] * D[1] < 0 || D[2] * D[3] < 0 || zero))) continue;
  const at = (x) => (x < 0 ? 'to the right' : x > 0 ? 'to the left' : 'on the line itself'), look = (p, q, v, w, x, y) => `Look from ${p} to ${q}: ${v} lies ${at(x)}, and ${w} lies ${at(y)}. ${x * y < 0 ? `So the way from ${v} to ${w} crosses the line ${p}${q}.` : x * y > 0 ? `So the way from ${v} to ${w} never gets to the line ${p}${q}.` : `So the way from ${v} to ${w} only meets the line ${p}${q} at ${x ? w : v}.`}`, line = zero ? ` The 0 belongs to a point ${inside ? 'between' : 'not between'} the ends of the other segment.` : '';
  return fixed(`Segments from A to B and from C to D. The turn number of C, D, A is ${neg(D[0])}, that of C, D, B is ${neg(D[1])}. For A, B, C it is ${neg(D[2])}, and for A, B, D it is ${neg(D[3])}.${line} What about the segments?`, ASK, is, ['A turn number above 0 means that the last point lies to the left, below 0 to the right, and 0 on the line.', look('C', 'D', 'A', 'B', D[0], D[1]), look('A', 'B', 'C', 'D', D[2], D[3]), is === 0 ? 'Each segment crosses the other’s line. The two lines have only one common point, so it lies on both segments: they cross.' : is === 1 ? 'One end lies on the other’s line, and between its ends. So they touch.' : zero ? 'One end lies on the other’s line, but outside the segment. So they don’t meet.' : 'Only one of the two conditions holds. So the segments miss each other, though one crosses the other’s line.']); } return null; };
const HIDE = ['A', 'B', 'C', 'D'];
const crossProof = (r) => { const [a, b, c, d] = [0, 0, 0, 0].map(() => pt(r, -12, 12)); if (!(cross(a, b, c) * cross(a, b, d) < 0 && cross(c, d, a) * cross(c, d, b) < 0)) return null;
  return proof(PUT, `A = ${P(a)}, B = ${P(b)}, C = ${P(c)}, D = ${P(d)}. C and D lie on different sides of the line AB, and A and B on different sides of the line CD. So the segments AB and CD meet.`, [
    ['On the way from C to D one must cross the line AB, at some point X.', []],
    ['On the way from A to B one must cross the line CD, at some point Y.', []],
    ['X and Y both lie on both lines.', [0, 1]],
    ['The lines are different and not parallel, so they have only one common point. So X = Y.', [2]],
    ['X lies on the segment CD, and Y on the segment AB. So this point lies on both.', [3]],
  ], ['Each condition alone gives a point on one segment and the other’s line.', 'One condition is not enough. Then the point may lie on the line AB, but beyond A or B.'], { data: { a, b, c, d } }); };
const sameSide = (r) => { const [a, b, c, d] = [0, 0, 0, 0].map(() => pt(r, -12, 12)), x = cross(a, b, c), y = cross(a, b, d); if (!(x * y > 0)) return null;
  return proof(PUT, `For A = ${P(a)}, B = ${P(b)}, C = ${P(c)} and D = ${P(d)}, the turn numbers A, B, C and A, B, D are ${neg(x)} and ${neg(y)}. So the segments AB and CD can’t meet.`, [
    ['Let a point X run from C to D in a straight line. Its coordinates change evenly.', []],
    ['The turn number of A, B, X is made of these coordinates with fixed factors and a fixed number added. So it changes evenly, too.', [0]],
    [`It begins at ${neg(x)} and ends at ${neg(y)}. So it is never 0 on the way.`, [1]],
    ['Every point of the segment AB has the turn number 0.', []],
    ['So no point of CD lies on AB.', [2, 3]],
  ], ['How does the turn number change along the segment CD?', 'This one condition is enough to rule a meeting out. To be sure of one, both are needed.'], { data: { a, b, c, d } }); };

// ---------- Sweeping
const segs = (r, n) => { const out = []; for (let t = 0; out.length < n && t < 200; t++) { const x = int(r, 0, 12), w = int(r, 3, 12), s = [[x, int(r, 0, 20)], [x + w, int(r, 0, 20)]]; if (out.some((o) => o[0][0] === s[0][0] || o[1][0] === s[1][0] || o[1][0] === s[0][0] || o[0][0] === s[1][0])) continue; out.push(s); } return out.length === n ? out : null; };
const at = (s, x) => s[0][1] + ((s[1][1] - s[0][1]) * (x - s[0][0])) / (s[1][0] - s[0][0]);
const meets = (s, t) => cross(s[0], s[1], t[0]) * cross(s[0], s[1], t[1]) <= 0 && cross(t[0], t[1], s[0]) * cross(t[0], t[1], s[1]) <= 0;
const LET = 'ABCDEFG'.split('');
const segTable = (L) => table(['Segment', 'from', 'to'], L.map((s, i) => [LET[i], P(s[0]), P(s[1])]));
const heights = (r) => { const L = segs(r, int(r, 4, 6)); if (!L) return null; const x = int(r, 4, 14); if (L.some((s) => s[0][0] === x || s[1][0] === x)) return null; const on = L.map((s, i) => [i, s]).filter(([, s]) => s[0][0] < x && x < s[1][0]).map(([i, s]) => [LET[i], at(s, x)]).sort((a, b) => b[1] - a[1]); if (on.length < 3 || on.length === L.length || on.some((a, i) => i && on[i - 1][1] - a[1] < 0.3)) return null;
  return text(`A vertical line sweeps over these segments and stands at x = ${x}. Which segments does it cut? List them from top to bottom.`, on.map((a) => a[0]), 'like C A D', [`Cut are the segments with one end left of ${x} and the other right of it: ${on.map((a) => a[0]).sort().join(', ')}.`, `Their heights there: ${on.map(([l, h]) => `${l} ${neg(round(h, 2))}`).join(', ')}.`, `The order is ${on.map((a) => a[0]).join(', ')}. Only neighbours in this order can be the next to cross.`], segTable(L)); };
/** Runs the sweep: at which event is the first crossing found, and which pair. */
const sweep = (L) => { const ev = L.flatMap((s, i) => [[s[0][0], i, true], [s[1][0], i, false]]).sort((a, b) => a[0] - b[0]); let T = [], tests = 0; for (const [x, i, open] of ev) { const pairs = []; if (open) { const h = at(L[i], x); if (T.some((j) => Math.abs(at(L[j], x) - h) < 1e-9)) return null; let k = T.findIndex((j) => at(L[j], x) < h); if (k < 0) k = T.length; T.splice(k, 0, i); if (k) pairs.push([T[k - 1], i]); if (k < T.length - 1) pairs.push([i, T[k + 1]]); } else { const k = T.indexOf(i); T.splice(k, 1); if (k && k < T.length) pairs.push([T[k - 1], T[k]]); } const got = pairs.filter(([a, b]) => meets(L[a], L[b])); tests += pairs.length; if (got.length > 1) return null; if (got.length) return { x, a: got[0][0], b: got[0][1], tests, open, i }; } return { none: true, tests }; };
const firstFound = (r) => { const L = segs(r, int(r, 4, 5)); if (!L) return null; const R = sweep(L); if (!R || R.none || (R.open && r() < 0.6)) return null; const all = L.flatMap((s, i) => L.slice(i + 1).map((t, j) => [i, i + 1 + j])).filter(([i, j]) => meets(L[i], L[j])); if (all.length > 2) return null; const X = (() => { const [s, t] = [L[R.a], L[R.b]], f = (x) => at(s, x) - at(t, x); const lo = Math.max(s[0][0], t[0][0]), hi = Math.min(s[1][0], t[1][0]); return lo + (f(lo) / (f(lo) - f(hi))) * (hi - lo); })(); if (X - R.x < 0.05) return null;
  return nums(`A vertical line sweeps from left to right. When a segment begins, it is tested against its neighbours above and below on the line. When one ends, the two that become neighbours are tested. At which x does the line stand when a crossing is found for the first time? And at which x do these two cross? (Round the second to 1 decimal place.)`, [['Found at x', R.x], ['They cross at x', X, 0.06]], [`${LET[R.a]} and ${LET[R.b]} cross at x ≈ ${round(X, 1)}.`, R.open ? `They become neighbours when ${LET[R.i]} begins, at x = ${R.x}.` : `They become neighbours when ${LET[R.i]}, which lay between them, ends at x = ${R.x}.`, 'So a crossing is found before the line gets there. It never has to look at all pairs.'], segTable(L)); };
const sweepCount = (r) => { const n = int(r, 11, 999) * 10 ** int(r, 1, 3), k = Math.round(lg(n));
  return nums(`${comma(n)} segments are swept, and no two of them cross. How many ends does the line pass, and how many pairs are tested at most? (A segment that begins is tested with one above and one below. When one ends, one pair is tested.)`, [['Ends', 2 * n], ['Pairs at most', 3 * n]], [`Each segment has two ends: ${comma(2 * n)}.`, `${comma(n)} times at most 2 tests, and ${comma(n)} times at most 1: ${comma(3 * n)}.`, `Finding the place in a balanced tree takes about ${k} steps for each end. So the whole takes about n lg n steps.`, `Testing all pairs would be ${comma((n * (n - 1)) / 2)} tests.`]); };
const sweepProof = (r) => { const n = int(r, 5, 900);
  return proof(PUT, `Among ${n} segments some cross, and never more than two at one point, and not at an end. Then the sweep finds a crossing.`, [
    ['Take the crossing X that lies furthest to the left. Let s and t be the two segments that cross there.', []],
    ['Just before X, s and t are so close that nothing lies between them. So they are neighbours on the line.', [0]],
    ['Left of X no two segments cross. So the order on the line only changes when a segment begins or ends.', [0]],
    ['So s and t became neighbours at such an end point.', [1, 2]],
    ['There the two were tested, unless another crossing had stopped the sweep before. Either way one is found.', [3]],
  ], ['Look at the first crossing. What does the line look like just before it?', 'So it is enough to test neighbours, each time they are new.'], { data: { n } }); };
const sweepCost = (r) => { const n = int(r, 50, 9000), N = comma(n);
  return proof(PUT, `The sweep over ${N} segments, no two crossing, takes a multiple of n lg n steps and not of n².`, [
    [`The ${comma(2 * n)} ends are sorted from left to right. That takes a multiple of n lg n steps.`, []],
    ['At each end one segment goes into the balanced tree or out of it, and at most two pairs are tested.', []],
    [`The tree never holds more than ${N} segments, so a way down has at most a multiple of lg n steps.`, []],
    ['So each end costs at most a multiple of lg n steps.', [1, 2]],
    [`For all ${comma(2 * n)} ends that is a multiple of n lg n, and with the sorting it still is.`, [0, 3]],
  ], ['What is done once, and what at each end?', 'If there may be crossings, the sweep stops at the first one. That only makes it shorter.'], { data: { n } }); };
const jarvisProof = (r) => { const n = int(r, 8, 900);
  return proof(PUT, `V is a corner of the band round ${n} points, no three of them in line. Gift wrapping looks for a point Q with no point on the right of the ray from V through Q. One pass through all the points finds it.`, [
    [`V is a corner of the band. So the ${n - 1} other points, seen from V, lie within an angle of less than 180°.`, []],
    ['So “right of the ray to” puts the points in a fixed order, from left to right.', [0]],
    ['The pass keeps a candidate, and exchanges it for any point further to the right.', []],
    ['So at the end the candidate is the one furthest to the right, as when one looks for a largest number.', [1, 2]],
    ['No point lies right of the ray through it. So it is the next corner of the band.', [3]],
  ], ['It is like searching for a maximum. What must be true of the order for that?', 'One pass takes n steps and gives one corner. So h corners take n · h steps.'], { data: { n } }); };

// ---------- The band
const wrap = (r) => { const k = int(r, 7, 24), n = 2 ** k, h = int(r, 3, 90);
  return nums(`${comma(n)} points are given, and ${h} of them are corners of the band. Gift wrapping goes through all points once for each corner. Sorting for Graham’s scan takes n lg n steps. How many steps does gift wrapping take? And up to how many corners does it take fewer steps than the sorting?`, [['Gift wrapping', n * h], ['Corners at most', k - 1]], [`${h} passes through ${comma(n)} points: ${comma(n * h)} steps.`, `Sorting: ${comma(n)} · ${k} steps, since $2^{${k}} = ${comma(n).replace(/,/g, '{,}')}$.`, `So wrapping is faster if h < ${k}, that is, up to ${k - 1} corners. Here with ${h} it is ${h < k ? 'faster' : h === k ? 'just as fast' : 'slower'}.`, 'If all points lie on a circle, h = n and it takes n² steps.']); };
const pops = (r) => { const n = int(r, 10, 900), k = int(r, 4, Math.min(n - 3, 60));
  return nums(`Graham’s scan goes through ${n} points in order of angle, no three in line. It has pushed the first ${k} points and popped none of them. How many points can be popped when the next point is looked at, at most? And how many over the whole scan, at most?`, [['For the next point', k - 2], ['In all', n - 3]], ['The lowest point is a corner of the band, and so is the first by angle. These two are never popped.', `So of the ${k} points on the stack at most ${k - 2} go at once.`, `The last point by angle is a corner as well, and stays. So at least 3 of the ${n} are never popped: at most ${n - 3} in all.`, 'One step can be long, but each point is popped at most once. So the scan takes about n steps after sorting.']); };
const hullProofs = [
  (r) => { const xs = sample(r, range(-20, 30), int(r, 4, 6));
    return proof(PUT, `Whoever can find the band round points can also sort. Say, the numbers ${and(xs.map(neg))}.`, [
      [`Turn each number x into the point (x, x²), as ${neg(xs[0])} into (${neg(xs[0])}, ${xs[0] ** 2}). That takes ${xs.length} steps for ${and(xs.map(neg))}.`, []],
      ['These points lie on a parabola. It bends upwards everywhere, so each point is a corner of the band.', [0]],
      ['Going round the band from the leftmost corner, one meets the lower edges from left to right.', [1]],
      ['So the corners come in the order of their x, and that is the sorted list.', [2]],
      ['So a method for the band with far fewer than n lg n comparisons would sort just as fast. No such sorting exists.', [3]],
    ], ['Place the numbers so that the band has to go through them in order.', 'This is a reduction: sorting is turned into finding a band. So finding a band is no easier.'], { data: { xs } }); },
  (r) => { const [o, a, b, c] = [pt(r, 0, 12), pt(r, 0, 12), pt(r, 0, 12), pt(r, 0, 12)]; if (!(cross(o, a, b) > 0 && cross(o, b, c) > 0 && cross(o, a, c) > 0 && cross(a, b, c) < 0) || [a, b, c].some((p) => p[1] <= o[1])) return null;
    return proof(PUT, `O = ${P(o)} is the lowest point. A = ${P(a)}, B = ${P(b)}, C = ${P(c)} come in this order of angle, and A, B, C is a right turn. Then B is not a corner of the band.`, [
      [`By angle B = ${P(b)} lies between A = ${P(a)} and C = ${P(c)}. So the ray from O through B meets the segment AC, at a point X.`, []],
      ['A, B, C is a right turn. So B lies on the same side of the line AC as O.', []],
      ['So B lies between O and X.', [0, 1]],
      ['O, A and C belong to the band, with all that lies between them. So the whole triangle OAC does.', []],
      ['So B lies inside this triangle, not at a corner of it. It can be left out.', [2, 3]],
    ], ['Show that B lies in a triangle made of other points.', 'So popping at a right turn never throws away a corner.'], { data: { o, a, b, c } }); },
];

const lgFact = (n) => range(2, n).reduce((a, i) => a + lg(i), 0);
const mustCompare = (r) => { const n = int(r, 10, 900), low = Math.ceil(lgFact(n) - 1e-9);
  return proof(PUT, `A method says for any ${n} numbers whether all are different, and only learns about them by comparing two at a time. For some list it needs at least ${comma(low)} comparisons. So the closest of ${n} points on a line can’t be found with fewer either.`, [
    [`Let the method answer “all different” for a list of ${n} different numbers.`, []],
    ['Suppose it never compared x and y, though they stand next to each other in the sorted order.', [0]],
    ['Move x onto y. As nothing lies between them, every comparison comes out as before. So the method still says “all different”, and is wrong.', [1]],
    ['So it has compared all neighbours in the sorted order. That settles the whole order.', [2]],
    [`So lists in different orders make the comparisons come out differently. The logarithm of the number of orders is above ${comma(low - 1)}, so some list needs ${comma(low)}.`, [3]],
    ['The closest pair would tell whether all are different: is its distance 0? So finding it is no easier.', [4]],
  ], ['Play against the method: change the input where it hasn’t looked.', 'This way to argue is called an adversary. It gives n lg n as a floor, and halving the points reaches it.'], { data: { n } }); };
const treeSorts = (r) => { const n = int(r, 10, 9000);
  return proof(PUT, `Whoever can find the shortest tree that joins ${comma(n)} points in the plane can also sort ${comma(n)} different numbers, with only a multiple of n steps more.`, [
    ['Turn each number x into the point (x, 0). All points lie on one line.', []],
    ['Suppose the shortest tree joined x and z directly, with some point y between them.', [0]],
    ['Take this edge out, and join y to whichever of x and z is not in its part. This edge is shorter, so the tree wasn’t the shortest.', [1]],
    [`So the tree only joins neighbours on the line. It needs ${comma(n - 1)} edges, so all neighbours are joined.`, [2]],
    ['Start at an end point of the line and follow the chain. That is the sorted list.', [3]],
    ['So with far fewer than n lg n comparisons no method finds this tree, or it would sort as fast.', [4]],
  ], ['Put the numbers on a line. Which edges can a shortest tree have there?', 'This is a reduction, as for the band: sorting hides inside the new problem, so the new problem is no easier.'], { data: { n } }); };

// ---------- The closest pair
const strip = (r) => { const n = int(r, 9, 12), line = int(r, 20, 40), d = int(r, 4, 9), xs = shuffle(r, range(line - 16, line + 16)).slice(0, n).sort((a, b) => a - b), inS = xs.filter((x) => Math.abs(x - line) < d); if (inS.length < 3 || inS.length > n - 2) return null; const s = inS.length;
  return nums(`Closest pair: the dividing line is x = ${line}, and in the two halves the smallest distance is δ = ${d}. The points have the x values ${xs.join(', ')}. How many of them lie in the strip, less than δ from the line? And how many pairs are compared there, if each point is compared with the next 7 by height?`, [['In the strip', s], ['Pairs', range(1, s).reduce((a, i) => a + Math.min(7, s - i), 0)]], [`Less than ${d} from ${line} are the x values from ${line - d + 1} to ${line + d - 1}: ${inS.join(', ')}.`, `So ${s} points. By height each is compared with the next 7, or with all that are left if there are fewer.`, `${range(1, s).map((i) => Math.min(7, s - i)).join(' + ')} = ${range(1, s).reduce((a, i) => a + Math.min(7, s - i), 0)} pairs.`, 'A pair across the line with one point outside the strip is at least δ apart. It can’t be better.']); };
const resort = (r) => { const k = int(r, 4, 24), n = 2 ** k, c = int(r, 2, 70);
  return nums(`The closest pair of ${comma(n)} points is found by halving down to single points. A call with m points costs ${c === 1 ? 'm' : `${c}m`} steps, besides its two halves. How many steps is that for all calls with at least 2 points? And if each call also sorts its m points by height, with m lg m steps, how many steps does the sorting add?`, [['Without sorting', c * n * k], ['Sorting adds', (n * k * (k + 1)) / 2]], [`On every level the calls have ${comma(n)} points together. There are ${k} levels with at least 2 points in each call: ${c === 1 ? '' : `${c} · `}${comma(n)} · ${k} = ${comma(c * n * k)}.`, `Sorting: the first level costs ${comma(n)} · ${k}, the next ${comma(n)} · ${k - 1}, and so on down to ${comma(n)} · 1.`, `Together ${comma(n)} · ${k} · ${k + 1} / 2 = ${comma((n * k * (k + 1)) / 2)}.`, 'So it would be n lg² n and not n lg n. Sort by height once, and only split the list on the way down.']); };
const packing = (r) => { const d = 2 * int(r, 2, 490);
  return flawed(r, `In each half two points are at least δ = ${d} apart. So in the strip it is enough to compare each point with the next 7 by height.`, [
    [`Take a point p. A point above it and less than ${d} away lies in a box ${2 * d} wide and ${d} high, with p on its lower edge.`],
    [`Cut the box into 8 squares with the side ${d / 2}: 4 left of the line and 4 right of it.`],
    [`Two points in one square would be at most ${d / 2} · √2 apart, about ${round((d / 2) * Math.SQRT2, 1)}. That is less than ${d}.`, `Two points in one square would be at most ${d / 2} apart. That is less than ${d}.`, 'The furthest points of a square are its opposite corners. The diagonal is longer than the side.'],
    [`A square lies wholly on one side of the line, where points are at least ${d} apart. So it holds at most one point.`, `All points of the strip are at least ${d} apart. So a square holds at most one point.`, 'Only points on the same side are known to be that far apart. Pairs across the line are just what we are looking for.'],
    ['So the box holds at most 8 points, and p is one of them. That leaves 7.', 'So the box holds at most 8 points besides p. That leaves 7 to compare.', 'p lies in the box itself and takes up one of the 8 squares.'],
  ], ['The box would have to be as high as the whole strip.', 'The strip never holds more than 8 points.'], { data: { d } }); };

// ---------- Beyond the plane
const faces = (r) => { const d = int(r, 2, 15), t = int(r, 2, 20), e = Math.floor(d / 2), m = int(r, 1, 6); if (t ** e > 1e7 || t ** m > 1e7) return null;
  return nums(`The skin round n points in d dimensions can have as many faces as a multiple of $n^{\\lfloor d/2 \\rfloor}$. With d = ${d}, the points become ${t} times as many. How many times as many faces can there be? And in how many dimensions, at most, does that stay below ${comma(t ** m + 1)} times?`, [['Times as many', t ** e], ['Dimensions at most', 2 * m + 1]], [`⌊${d}/2⌋ = ${e}. So the number can grow by ${t}${e > 1 ? ` to the power ${e} = ${comma(t ** e)}` : ''}.`, `Up to ${comma(t ** m)} times is allowed, that is, the exponent ${m}. So ⌊d/2⌋ ≤ ${m}, and d is at most ${2 * m + 1}.`, 'In the plane a band round n points has at most n edges. In high dimensions just writing down the skin can take too long.']); };
const fourth = (r) => { const a = [int(r, -5, 6), int(r, -5, 6), int(r, -5, 6)], u = [int(r, 1, 5), int(r, -4, 4), int(r, -4, 4)], v = [int(r, -4, 4), int(r, 1, 5), int(r, -4, 4)], s = int(r, -3, 3), t = int(r, -3, 3); if (!s || !t || u[0] * v[1] - u[1] * v[0] === 0) return null; const add = (p, q, k = 1) => p.map((x, i) => x + k * q[i]), b = add(a, u), c = add(a, v), d = add(add(a, u, s), v, t), T = (p) => `(${p.map(neg).join(', ')})`, n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], k = int(r, 1, 5);
  return nums(`In space, with A = ${T(a)}, B = ${T(b)}, C = ${T(c)} and D = (${neg(d[0])}, ${neg(d[1])}, z). For which z do the four points lie in one plane? And if z is ${k} more than that, what is the determinant with the rows B − A, C − A, D − A?`, [['z', d[2]], ['Determinant', n[2] * k]], [`B − A = ${T(u)}, C − A = ${T(v)}. Three points always lie in a plane. The question is where the fourth lies.`, `The determinant is ${neg(n[0])} · ${pm(d[0] - a[0])} + ${pm(n[1])} · ${pm(d[1] - a[1])} + ${pm(n[2])} · (z − ${pm(a[2])}). It is 0 for z = ${neg(d[2])}.`, `For each unit more in z it changes by ${neg(n[2])}, so ${k === 1 ? '' : `for ${k} units `}it is ${neg(n[2] * k)}.`, 'Its sign says on which side of the plane D lies, just as the cross product does for a line.']); };

export default [32, 'Computational geometry',
  S('which-side', 'Left or right?', '32.1', [1300, 80, swaps], [1450, 80, lastLeft], [1700, 100, byAngle]),
  S('straddling', 'When segments meet', '32.2', [1400, 70, four], [1700, 100, oneOf(crossProof, sameSide)]),
  S('sweep-line', 'A line that sweeps', '32.3', [1400, 80, sweepCount], [1500, 110, heights], [1700, 150, firstFound], [1850, 110, oneOf(sweepProof, sweepCost)]),
  S('round-the-band', 'What the band costs', '32.4', [1450, 90, wrap], [1600, 90, pops], [1800, 120, oneOf(...hullProofs, jarvisProof)], [2000, 160, oneOf(mustCompare, treeSorts)]),
  S('closest-strip', 'Why seven neighbours are enough', '32.5', [1450, 100, strip], [1650, 120, resort], [1800, 110, packing]),
  S('more-dimensions', 'Out of the plane', '32.6', [1500, 80, faces], [1700, 150, fourth]),
];
