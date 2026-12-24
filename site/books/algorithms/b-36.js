// Chapter 36: learning as pushing a cost down. k-means, gradient descent, small samples, and the perceptron with its proof.
import { PUT, S, and, comma, flawed, int, mark, neg, nums, oneOf, pick, proof, range, round, s, sample, shuffle, sum, table } from './b-lib.js';

const f2 = (x) => neg(round(x, 2)), sq = (x) => x * x, signed = (x) => (x < 0 ? ` − ${-x}` : ` + ${x}`), line = (a, b) => `${a === 1 ? '' : a === -1 ? '−' : neg(a)}x${b ? signed(b) : ''}`, vec = (v) => `(${v.map(neg).join(', ')})`, dot = (a, b) => sum(a.map((x, i) => x * b[i])), up = (a) => [...a].sort((x, y) => x - y);

// ---------- A number for how wrong one is
const twoLines = (r) => { const a = int(r, 1, 4), b = int(r, -5, 6), xs = up(sample(r, range(0, 8), 4)), ys = xs.map((x) => a * x + b + int(r, -3, 3)), c = a + pick(r, [-1, 1]), d = b + int(r, -4, 4); if (!c) return null; const J = (p, q) => sum(xs.map((x, i) => sq(p * x + q - ys[i]))) / 4, A = J(a, b), B = J(c, d); if (A === B || A > 40 || B > 40) return null;
  return nums(`Two models are to foretell y from x. Model A says ${line(a, b)}, model B says ${line(c, d)}. The cost of a model is the average of the squares of its errors. What does each model cost on these four examples?`, [['Cost of A', A, 0.01], ['Cost of B', B, 0.01]], [`Errors of A: ${xs.map((x, i) => neg(a * x + b - ys[i])).join(', ')}. Squares: ${sum(xs.map((x, i) => sq(a * x + b - ys[i])))} in all, through 4: ${f2(A)}.`, `Errors of B: ${xs.map((x, i) => neg(c * x + d - ys[i])).join(', ')}. That gives ${f2(B)}.`, `So on this data ${A < B ? 'A' : 'B'} is better. Learning means: search among all lines for the one with the smallest cost.`], table(['x', 'y'], xs.map((x, i) => [neg(x), neg(ys[i])]))); };
const oneNumber = (r) => { const z = up(sample(r, range(1, 60), 5)), m = sum(z) / 5, d = 5 * int(r, 2, 30); if (!Number.isInteger(m) || m === z[2]) return null;
  return nums(`A model gives the same number c for every example. The right values are ${shuffle(r, z).join(', ')}. Which c makes the sum of the squared errors smallest? Which c makes the sum of the plain distances smallest? And which c is best for the squares if the largest value is ${d} larger?`, [['For squares', m], ['For distances', z[2]], ['For squares, later', m + d / 5]], [`Squares: the average, ${sum(z)} / 5 = ${m}.`, `Distances: the middle value. In order: ${z.join(', ')}, so ${z[2]}.`, `The average moves by ${d} / 5 = ${d / 5} to ${m + d / 5}. The middle value doesn’t move at all.`, 'So squares listen to a single wild value, and distances don’t. Which cost to choose is part of the problem.']); };
const middleBest = (r) => { const k = int(r, 2, 480), n = 2 * k + 1;
  return proof(PUT, `Given ${n} numbers in order. The sum of the distances from c to all of them is smallest if c is the middle number.`, [
    ['Pair up the smallest with the largest, the second with the last but one, and so on. The middle number is left over.', []],
    ['For a pair a ≤ b, the two distances add up to at least b − a, and to exactly that if c lies between a and b.', []],
    [`The middle number lies between the two numbers of each of the ${k} pairs. So there each pair has its smallest sum.`, [0, 1]],
    ['The distance to the number left over is 0 there, and it can’t be less.', [0]],
    ['So all parts are smallest at the same place, and so is their sum.', [2, 3]],
  ], ['Take the numbers two by two, from the outside in.', 'With squares it is the average instead. That is why k-means uses the mean, and k-medians the median.'], { data: { k } }); };
const meanBest = (r) => { const n = int(r, 3, 9000);
  return proof(PUT, `Given ${comma(n)} numbers z with the average m. The sum of the squares of z − c is smallest for c = m.`, [
    ['The differences z − m add up to 0, as m is the average.', []],
    ['Write z − c as (z − m) + (m − c), and square it.', []],
    [`Add up over all ${comma(n)} numbers: the sum of the (z − m)², plus 2(m − c) times the sum of the z − m, plus ${comma(n)} · (m − c)².`, [1]],
    ['The part in the middle is 0.', [0, 2]],
    [`So c only appears in ${comma(n)} · (m − c)², and that is smallest for c = m.`, [3]],
  ], ['Compare c with the average m.', `Moving c away from the average by h costs ${comma(n)} · h² more. That holds for each coordinate, so for points as well.`], { data: { n } }); };
const learnFacts = (r) => { const n = int(r, 20, 900) * 10;
  return mark(r, `A model with adjustable numbers is trained on ${comma(n)} examples. Tap what is true.`, [
    ['The cost depends on the adjustable numbers. The examples are fixed.', true, 'Training turns the numbers, not the data.'], ['The cost is the average of the losses of the single examples.', true, 'So each example has a say, and no more than its share.'], ['With another way to measure the errors, another setting may be the best.', true, 'Squares and distances already give average and middle value.'], ['To sort customers into groups, one needs no right answers in the data.', true, 'Such a cost only uses the inputs, as in k-means.'], ['A model with cost 0 on the examples may still be wrong on new ones.', true, 'It may simply have learned the examples by heart.'],
    ['Training changes the examples until they fit the model.', false, 'It changes the adjustable numbers of the model.'], ['A cost of 0 on the examples proves that the model is right for all inputs.', false, 'It says something about the examples only.'], ['There is only one sensible way to measure the errors.', false, 'It is a choice, and it changes the result.'], ['The setting with the smallest cost can always be found by a formula.', false, 'Sometimes it can. Mostly one has to walk downhill step by step.'], ['The cost gets smaller with each new example.', false, 'A new example may fit badly and raise it.'],
  ], null); };

// ---------- k-means comes to a stop
const lloyd = (xs, c) => { const log = []; let a = []; for (let i = 0; i < 30; i++) { const b = xs.map((x) => (Math.abs(x - c[0]) <= Math.abs(x - c[1]) ? 0 : 1)); if (xs.some((x) => Math.abs(Math.abs(x - c[0]) - Math.abs(x - c[1])) < 1e-9)) return null; if (String(b) === String(a)) return { a, c, log }; a = b; const g = [0, 1].map((j) => xs.filter((_, i2) => a[i2] === j)); if (!g[0].length || !g[1].length) return null; c = g.map((x) => sum(x) / x.length); log.push(g); } return null; };
const toTheEnd = (r) => { const xs = up(sample(r, range(0, 40), int(r, 5, 7))), st = up(sample(r, xs, 2)), R = lloyd(xs, st); if (!R || R.log.length < 2 || R.log.length > 4) return null;
  return nums(`k-means runs on the points ${xs.join(', ')}. The two centres start at ${st[0]} and ${st[1]}. In turn, each point joins its nearer centre, and each centre moves to the average of its points. Where are the centres when nothing changes any more?`, [['Lower centre', R.c[0], 0.01], ['Upper centre', R.c[1], 0.01]], [...R.log.map((g, i) => `${['First', 'Then', 'Then', 'Then'][i]} ${g[0].join(', ')} and ${g[1].join(', ')}: averages ${f2(sum(g[0]) / g[0].length)} and ${f2(sum(g[1]) / g[1].length)}.`), 'After that, no point is nearer to the other centre. So it stops.']); };
const oneMoves = (r) => { const a = int(r, 3, 7), b = int(r, 2, 6), s1 = int(r, 1, 6), s2 = int(r, 1, 4), z = int(r, 20, 60), m1 = z - s1 * (a - 1), m2 = z + s2 * (b + 1); if (s2 * (b + 1) >= s1 * (a - 1) || m1 < 1) return null; const d1 = sq(z - m1) - sq(z - m2), d2 = (a - 1) * sq(s1) + (b + 1) * sq(s2);
  return nums(`k-means on a line: group A has ${a} points with the average ${m1}, group B has ${b} with the average ${m2}. The point ${z} belongs to A. The cost is the sum of the squares of the distances to the own centre. By how much does it fall when ${z} changes to B? By how much does it fall again when both centres move to the new averages?`, [['By changing', d1], ['By moving', d2]], [`Before: (${z} − ${m1})² = ${sq(z - m1)}. After: (${z} − ${m2})² = ${sq(z - m2)}. It falls by ${d1}.`, `A keeps ${a - 1} points, and its average moves by ${z - m1} / ${a - 1} = ${s1}. B has ${b + 1}, and moves by ${m2 - z} / ${b + 1} = ${s2}.`, `Moving a centre by h to the average of n points lowers the cost by n · h²: ${a - 1} · ${s1}² + ${b + 1} · ${s2}² = ${d2}.`, 'Both steps lower the cost, each for its own reason.']); };
const halts = (r) => { const n = int(r, 5, 90), k = int(r, 2, 9);
  return proof(PUT, `k-means with ${n} points and ${k} groups comes to a stop.`, [
    ['A point only changes its group if another centre is really nearer. So each such change lowers the cost.', []],
    ['Moving a centre to the average of its points never raises the cost.', []],
    ['So the cost falls in each round in which some point changes its group.', [0, 1]],
    ['After the centres have moved, the cost depends only on the grouping. So no grouping can come back.', [2]],
    [`There are at most $${k}^{${n}}$ groupings. So at some time a round changes nothing, and the method stops.`, [3]],
  ], ['Look for something that can only fall.', 'The same idea as a potential. It doesn’t say that the stop comes soon, or that the grouping is the best.'], { data: { n, k } }); };
const stuck = (r) => { const w = int(r, 2, 9), h = int(r, w + 2, 40);
  return proof(PUT, `Four points lie at the corners of a rectangle, ${2 * w} wide and ${2 * h} high. With two centres, k-means can stop at a cost of ${comma(4 * h * h)}, though ${comma(4 * w * w)} is possible.`, [
    ['Put the two centres in the middle of the left side and of the right side.', []],
    [`Each point is nearer to the centre on its own side: ${h} away, and further from the other one. So no point changes.`, [0]],
    ['Each centre already lies at the average of its two points. So no centre moves.', [0]],
    [`So the method stops here, with 4 · ${h}² = ${comma(4 * h * h)}.`, [1, 2]],
    [`With the centres in the middle of the top and the bottom side, each distance is only ${w}. That costs 4 · ${w}² = ${comma(4 * w * w)}.`, []],
    ['So where it stops needn’t be the best grouping.', [3, 4]],
  ], ['Find a place where neither of the two moves changes anything.', 'That is why k-means is run from several starts, and the cheapest result is kept.'], { data: { w, h } }); };
const lloydFlaw = (r) => { const n = int(r, 20, 900), k = int(r, 3, 12), d = int(r, 2, 40);
  return flawed(r, `k-means with ${n} points, ${k} centres and ${d} coordinates: what a round costs, and what the method promises.`, [
    [`Each point is compared with each centre, over all coordinates. That is about ${n} · ${k} · ${d} = ${comma(n * k * d)} steps.`, `Each point is compared with one centre, over all coordinates. That is about ${n} · ${d} = ${comma(n * d)} steps.`, 'To find the nearest centre, all of them have to be looked at.'],
    [`The new averages take about ${n} · ${d} = ${comma(n * d)} steps, as each point is added to one centre.`, `The new averages take about ${n} · ${k} · ${d} = ${comma(n * k * d)} steps, as each point is added to each centre.`, 'Each point belongs to a single group.'],
    ['No round raises the cost. So the cost comes to rest at some value.'],
    ['There the grouping can’t be improved by either of the two moves alone.', 'There the grouping is the best of all, as the cost has fallen in each round.', 'Falling all the time may also end in a valley that isn’t the deepest.'],
    ['Other starts may end elsewhere. So it is run several times, and the cheapest result is kept.', 'Other starts end at the same grouping. So a single run is enough.', 'It depends on the start which grouping it gets stuck in.'],
  ], ['With squares the average isn’t the best centre.', 'The number of rounds is always at most the number of centres.'], { data: { n, k, d } }); };

// ---------- Walking downhill
const howMany = (r) => { const q = pick(r, [0.5, 0.6, 0.7, 0.8, 0.9, 0.95]), a = pick(r, [1, 2, 5]), eta = round((1 - q) / (2 * a), 4), c = int(r, -9, 9), D = pick(r, [5, 10, 20, 50, 100]), eps = pick(r, [1, 0.1, 0.01]), k = Math.ceil(Math.log(eps / D) / Math.log(q)); if (!c || Math.abs(D * q ** k - eps) < 1e-6 || Math.abs(D * q ** (k - 1) - eps) < 1e-6) return null; const a_ = a > 1 ? a : '', shift = `θ ${c < 0 ? '+' : '−'} ${Math.abs(c)}`;
  return nums(`The cost is ${a_}(${shift})². Gradient descent starts at θ = ${neg(c + D)} with the step size η = ${eta}. By what factor does the distance to the minimum change in each step? After how many steps is it below ${eps}?`, [['Factor', q], ['Steps', k]], [`The slope is ${2 * a}(${shift}). So the distance to ${neg(c)} becomes 1 − ${eta} · ${2 * a} = ${q} times as large.`, `It starts at ${D}. After k steps it is ${D} · $${q}^k$.`, `${D} · $${q}^{${k - 1}}$ ≈ ${round(D * q ** (k - 1), 4)}, and ${D} · $${q}^{${k}}$ ≈ ${round(D * q ** k, 4)}. So ${k} steps.`, 'Each further digit costs the same number of steps again.']); };
const etaFacts = (r) => { const a = pick(r, [1, 2, 4, 5, 10]), c = int(r, 1, 20), L = 1 / a, at = (x) => round(L * x, 5), say = [['creeps towards the minimum from one side', 0, 0.5], ['jumps to and fro, and comes nearer', 0.5, 1], ['jumps to and fro, and gets further away', 1, 9]], facts = []; for (const x of [0.1, 0.2, 0.4, 0.6, 0.8, 0.9, 1.2, 1.5, 2]) { const i = say.findIndex(([, lo, hi]) => x > lo && x < hi), q = f2(1 - 2 * x), why = `The distance is multiplied by 1 − ${at(x)} · ${2 * a} = ${q} in each step.`; facts.push([`With η = ${at(x)} it ${say[i][0]}.`, true, why]); const j = (i + 1 + (x * 10 % 2 < 1 ? 1 : 0)) % 3; facts.push([`With η = ${at(x)} it ${say[j][0]}.`, false, why]); } facts.push([`With η = ${at(0.5)} it reaches the minimum in one step.`, true, 'The distance is multiplied by 0.'], [`With η = ${at(1)} it reaches the minimum in one step.`, false, 'The distance is multiplied by −1. It jumps to and fro for ever.'], [`With η = ${at(1)} it jumps to and fro, always at the same distance.`, true, 'The distance is multiplied by −1.']);
  const used = new Set(), free = shuffle(r, facts).filter((f) => { const e = f[0].match(/η = ([\d.]+)/)[1]; if (used.has(e)) return false; used.add(e); return true; });
  return mark(r, `Gradient descent with the step size η on the cost ${a > 1 ? a : ''}(θ − ${c})², from a start away from ${c}. Tap what is true.`, free, `All steps with η below ${at(1)} converge, best with half of that.`); };
const shrink = (r) => { const a = int(r, 2, 30), c = int(r, 2, 60), eta = round(1 / (a * pick(r, [4, 5, 8, 10])), 4), q = round(1 - 2 * a * eta, 4); if (Math.abs(q - (1 - 2 * a * eta)) > 1e-9) return null;
  return proof(PUT, `Gradient descent on ${a}(θ − ${c})² with the step size ${eta} gets as near to ${c} as you like, from any start.`, [
    [`The slope at θ is ${2 * a}(θ − ${c}).`, []],
    [`So one step takes θ to θ − ${eta} · ${2 * a}(θ − ${c}).`, [0]],
    [`Subtract ${c}: the new distance is (1 − ${round(2 * a * eta, 5)}) = ${q} times the old one.`, [1]],
    [`So after k steps the distance has shrunk to $${q}^k$ times the first one.`, [2]],
    [`As ${q} is below 1, this gets as small as you like.`, [3]],
  ], ['Don’t follow θ, but its distance to the minimum.', 'With a step size that makes the factor −1 or less, the same calculation shows that it never settles.'], { data: { a, c, eta } }); };
const blowsUp = (r) => { const a = int(r, 2, 30), c = int(r, 2, 60), k = pick(r, [1.5, 2, 2.5, 3, 5]), eta = round(k / a, 4), q = round(2 * k - 1, 5); if (Math.abs(eta - k / a) > 1e-12) return null;
  return proof(PUT, `Gradient descent on ${a}(θ − ${c})² with the step size ${eta} runs away, unless it starts exactly at ${c}.`, [
    [`The slope at θ is ${2 * a}(θ − ${c}).`, []],
    [`One step moves θ by ${eta} · ${2 * a} = ${round(2 * k, 5)} times its distance to ${c}, in the right direction.`, [0]],
    [`That is too far: θ lands on the other side, ${q} times as far away as before.`, [1]],
    [`So after k steps it is $${q}^k$ times as far away as at the start.`, [2]],
    [`This grows without a limit, as ${q} is more than 1.`, [3]],
  ], ['How far does a step go, measured by the distance to the minimum?', 'The direction was right each time. Only the steps were too long.'], { data: { a, c, eta } }); };
const slopeFlaw = (r) => { const a = int(r, 3, 60), eta = pick(r, [0.01, 0.001, 0.002, 0.005]);
  return flawed(r, `Gradient descent on any smooth cost J, with the step size ${eta}, from the start θ = ${a}.`, [
    [`At θ = ${a} the gradient points to where J rises fastest. So the first step goes the opposite way.`, `At θ = ${a} the gradient points to the lowest place of J. So the first step goes the same way.`, 'It only knows the slope at the place where one stands.'],
    ['If the gradient isn’t 0, a step that is short enough lowers J.', 'If the gradient isn’t 0, each step lowers J, no matter how long it is.', 'A step may be so long that it ends higher up on the other side.'],
    [`Near a flat place the gradient is small. So the steps get shorter by themselves, though η stays ${eta}.`, `The step size η stays ${eta}. So all steps are equally long.`, 'The step is η times the gradient, and the gradient changes.'],
    ['Where the gradient is 0, it stands still.'],
    ['Such a place may be the bottom of any valley, or another flat spot. So the end depends on the start.', 'Such a place is always the lowest of all. So the end doesn’t depend on the start.', 'A flat place is only a sure sign of the lowest one if J has a single valley of the right shape.'],
  ], ['The gradient has to be 0 at the start.', 'A smaller η makes the lowest place of J lower.'], { data: { a, eta } }); };

// ---------- One valley
const hills = (r) => { const n = 11, h = [int(r, 10, 40)]; while (h.length < n) h.push(h.at(-1) + pick(r, [-1, 1]) * int(r, 1, 12)); if (Math.min(...h) < 1 || new Set(h).size < n) return null; const next = (i) => [i - 1, i + 1].filter((j) => j >= 0 && j < n && h[j] < h[i]).sort((a, b) => h[a] - h[b])[0], end = (i) => { while (next(i) !== undefined) i = next(i); return i; }, low = h.indexOf(Math.min(...h)), E = range(0, n - 1).map(end), v = new Set(E).size; if (v < 2) return null; const st = pick(r, range(0, n - 1).filter((i) => E[i] !== i)), good = E.filter((e) => e === low).length;
  return nums(`The table gives the cost at the places 0 to 10. A walker always steps to the cheaper of the two neighbours, as long as that is cheaper than where he stands. At which place does he end from ${st}? From how many of the 11 starts does he reach the cheapest place of all (that place included)?`, [[`From ${st} to`, E[st]], ['Good starts', good]], [`From ${st}: ${(() => { const p = [st]; while (next(p.at(-1)) !== undefined) p.push(next(p.at(-1))); return p.join(' → '); })()}.`, `The cheapest place is ${low}, with ${h[low]}. The walk ends there from ${and(range(0, n - 1).filter((i) => E[i] === low))}.`, `There are ${v} valleys in all: ${and([...new Set(E)].sort((a, b) => a - b))}. Each start belongs to one of them.`, 'So with several valleys it is the start that decides.'], table(['Place', 'Cost'], h.map((x, i) => [i, x]))); };
const gapValue = (r) => { const d = up(range(1, 5).map(() => int(r, -12, 14))), f = [int(r, 20, 60)]; for (const x of d) f.push(f.at(-1) + x); const lo = Math.max(2 * f[1] - f[0], 2 * f[3 + 0] - f[4]), i = 2, L = Math.max(2 * f[1] - f[0], 2 * f[3] - f[4]), H = (f[1] + f[3]) / 2; if (!Number.isInteger(H) || L >= H || lo !== L || Math.min(...f) < 1) return null;
  return nums('A cost is convex: no chord between two of its points runs below the graph. The table gives some of its values, but the one at 2 is missing. How small can it be? How large?', [['Smallest', L], ['Largest', H]], [`Not above the middle of the chord from 1 to 3: (${f[1]} + ${f[3]}) / 2 = ${H}.`, `The line through 0 and 1, drawn on to 2, gives 2 · ${f[1]} − ${f[0]} = ${neg(2 * f[1] - f[0])}. If the value were lower, the point at 1 would lie above the chord from 0 to 2.`, `From the other side, the line through 4 and 3 gives 2 · ${f[3]} − ${f[4]} = ${neg(2 * f[3] - f[4])}. The larger bound counts: ${neg(L)}.`, 'So the slope of a convex function never falls from left to right.'], table(['x', 'Cost'], f.map((y, j) => [j, j === i ? '?' : neg(y)]))); };
const convexFacts = (r) => { const a = int(r, 2, 9), b = int(r, 2, 9), c = int(r, 2, 9);
  return mark(r, 'Tap the costs that are convex: no chord ever runs below the graph.', [
    [`(x − ${a})²`, true, 'A single bowl.'], [`|x − ${b}|`, true, 'A sharp valley is allowed.'], [`(x − ${a})² + ${c}|x − ${b}|`, true, 'A sum of convex functions is convex.'], [`the larger one of ${a}x and ${b} − x`, true, 'The largest of several straight lines is convex.'], [`${c}x − ${b}`, true, 'A chord of a straight line lies on it.'], ['$e^x$', true, 'Its slope grows all the time.'],
    [`the smaller one of (x − ${a})² and (x + ${b})²`, false, 'It has two valleys with a hill between them.'], ['sin x', false, 'It has endless valleys and hills.'], [`−(x − ${c})²`, false, 'That is a hill. Its chords run below it.'], [`(x² − ${a})²`, false, 'It has a valley on each side of 0.'], ['x³', false, 'Left of 0 its chords run below it.'], [`the smaller one of ${a}x and ${b} − x`, false, 'It is a roof: the chords run below it.'],
  ], 'On a convex cost, each valley is the deepest one. So walking downhill is enough.'); };
const localGlobal = (r) => { const h = pick(r, [0.5, 1, 2, 3, 5, 10]), c = int(r, 5, 900);
  return proof(PUT, `A convex cost J has the value ${c} at a place P, and no place within the distance ${h} is cheaper. Then no place at all is cheaper than ${c}.`, [
    [`Suppose Q were a place with J(Q) below ${c}.`, []],
    [`Take a place R between P and Q, not P itself, within the distance ${h} of P.`, [0]],
    [`On the chord from P to Q, all values after P are below ${c}.`, [0]],
    [`At R the graph isn’t above this chord, as J is convex. So J(R) is below ${c}.`, [1, 2]],
    [`But no place within ${h} is cheaper than P. So Q can’t exist.`, [3]],
  ], ['What would the chord from P to a cheaper place look like?', 'So with a convex cost, looking round nearby is enough to know that one is at the bottom.'], { data: { h, c } }); };
const sumConvex = (r) => { const n = int(r, 10, 90000);
  return proof(PUT, `The cost of a model is the average of the losses of ${comma(n)} examples. If each loss is convex, the cost is convex.`, [
    ['Take two settings P and Q, and a setting R between them.', []],
    ['For each example, the loss at R is at most the value of the chord of this loss at R.', [0]],
    [`Average this over all ${comma(n)} examples: the cost at R is at most the average of these chord values.`, [1]],
    ['The average of the chords is the chord of the average, as straight lines average to a straight line.', []],
    ['So the cost at R isn’t above its own chord. As P, Q and R were any settings, the cost is convex.', [2, 3]],
  ], ['Look at one example first, then add up.', 'So for a straight-line model with squared errors there is only one valley. For networks with layers this fails.'], { data: { n } }); };

// ---------- Small samples
const budget = (r) => { const n = int(r, 2, 90) * 10000, d = 2 * int(r, 5, 200), b = pick(r, [1, 8, 10, 16, 32, 50, 64, 100]), k = int(r, 5, 80), B = k * n * d;
  return nums(`The gradient of one example takes ${d} steps. There are ${comma(n)} examples. How many steps does the gradient over all of them take? How many a gradient over a sample of ${b}? And how many such small gradients can be had for the price of ${k} full ones?`, [['Full gradient', n * d], ['Sample', b * d], ['Small ones', (k * n) / b]].map((x) => (Number.isInteger(x[1]) ? x : [x[0], Math.floor(x[1])])), [`${comma(n)} · ${d} = ${comma(n * d)}.`, `${b} · ${d} = ${comma(b * d)}, whatever the number of examples.`, `${comma(B)} / ${comma(b * d)} = ${comma(Math.floor((k * n) / b))}.`, 'Each small step is a little wrong. But there are so many of them that this hardly matters.']); };
const wrongWay = (r) => { const xs = sample(r, range(0, 30), 6), t = int(r, 1, 29), g = xs.map((x) => 2 * (t - x)), G = sum(g) / 6; if (xs.includes(t) || !G) return null; const w = g.filter((x) => x * G < 0).length; if (!w) return null;
  return nums(`A model gives the number θ for each example. The loss of an example with the value x is (θ − x)², with the slope 2(θ − x). The values are ${xs.join(', ')}, and θ is ${t}. What is the average slope over all six? And for how many examples does the single slope have the opposite sign, so that a step by it goes the wrong way?`, [['Average slope', G, 0.01], ['Wrong way', w]], [`The slopes: ${g.map(neg).join(', ')}.`, `Their average: ${neg(sum(g))} / 6 = ${f2(G)}.`, `${w} of them ${w === 1 ? 'has' : 'have'} the other sign.`, 'A single step may go the wrong way. But on average over all choices, the step is exactly the full one.']); };
const sampleFacts = (r) => { const n = int(r, 10, 900) * 1000, b = pick(r, [8, 16, 32, 64, 128]);
  return mark(r, `A cost is the average over ${comma(n)} examples. A method always takes ${b} examples at random and steps along their average slope. Tap what is true.`, [
    ['A step costs the same, however many examples there are in all.', true, `It only looks at ${b} of them.`], ['On average over all choices, the step goes in the direction of the full gradient.', true, 'Each example has the same chance to be taken.'], ['A single step may raise the cost.', true, 'The sample may be an unlucky one.'], ['Near the minimum the steps don’t get as small by themselves as with the full gradient.', true, 'The single slopes needn’t be 0 there. Only their average is.'], ['Larger samples make the direction less noisy.', true, 'Chance evens out more with more examples.'],
    ['Each step lowers the cost, only by less.', false, 'It may go the wrong way.'], ['It takes fewer steps than with the full gradient.', false, 'Usually it takes more, but each of them is far cheaper.'], ['At the minimum it stands still, as with the full gradient.', false, 'A sample still gives a slope there, so it jumps on.'], [`After ${b} steps it has seen all examples.`, false, `After ${b} steps it has seen at most ${comma(b * b)} of ${comma(n)}.`], ['It only works if all examples are alike.', false, 'Then a single example would do. It is made for data with many differences.'],
  ], null); };
const unbiased = (r) => { const n = int(r, 10, 90000);
  return proof(PUT, `The cost is the average of the losses of ${comma(n)} examples. The slope of one example, chosen at random, is on average the slope of the cost.`, [
    [`Each of the examples is chosen with the probability 1/${comma(n)}.`, []],
    [`So the slope is on average the sum of all single slopes, each times 1/${comma(n)}.`, [0]],
    [`The cost is the sum of all losses, times 1/${comma(n)}. The slope of a sum is the sum of the slopes.`, []],
    [`So the slope of the cost is also the sum of all single slopes, times 1/${comma(n)}. Both are the same.`, [1, 2]],
  ], ['Write down both: the average over the choices, and the slope of the average.', 'So a cheap step is right on average. That is the whole idea of stochastic gradient descent.'], { data: { n } }); };
const neverRests = (r) => { const d = int(r, 2, 30), m = d + int(r, 1, 60), eta = pick(r, [0.01, 0.05, 0.1, 0.2]);
  return proof(PUT, `Half of the examples have the value ${m - d}, half ${m + d}. The loss is (θ − x)², and each step uses one random example with η = ${eta}. Then θ doesn’t come to rest at the best place, θ = ${m}.`, [
    [`At θ = ${m}, the slope of an example ${m - d} is ${2 * d}, and the slope of an example ${m + d} is −${2 * d}.`, []],
    ['Their average is 0. So the full gradient would stand still here.', [0]],
    ['But each step takes a single example, and none of the single slopes is 0.', [0]],
    [`So the next step moves θ by ${eta} · ${2 * d} = ${round(eta * 2 * d, 4)}, up or down.`, [2]],
    [`So θ leaves ${m} at once, though the average of all slopes is 0 there.`, [1, 3]],
  ], ['What does a single example say at the best place?', 'That is why the step size is made smaller and smaller towards the end.'], { data: { m, d, eta } }); };

// ---------- The perceptron
const oneMistake = (r) => { const w = [int(r, -6, 6), int(r, -6, 6)], x = [int(r, -4, 4), int(r, -4, 4)], y = pick(r, [1, -1]), a = dot(w, x), n = dot(x, x); if (n < 2 || y * a > 0 || !a) return null; const k = Math.floor((-y * a) / n) + 1;
  return nums(`A perceptron without bias has the weights w = ${vec(w)}. The example x = ${vec(x)} has the label ${y > 0 ? '+1' : '−1'}. What is the score w · x? What is it after one update w ← w ${y > 0 ? '+' : '−'} x? And how many updates with this example alone are needed until the score has the right sign?`, [['Score', a], ['After one', a + y * n], ['Updates', k]], [`${x.map((v, i) => `${i && w[i] < 0 ? `(${neg(w[i])})` : neg(w[i])} · ${v < 0 ? `(${neg(v)})` : v}`).join(' + ')} = ${neg(a)}. That is the wrong sign.`, `Each update changes the score by ${y > 0 ? '+' : '−'}x · x = ${y > 0 ? '' : '−'}${n}: ${neg(a + y * n)}.`, `${k} · ${n} = ${k * n} is ${k > 1 ? `more than ${Math.abs(a)}, and ${(k - 1) * n} is not` : `more than ${Math.abs(a)}`}. So ${s(k, 'update')}.`, 'An update always goes the right way, but once need not be enough.']); };
const train = (P, max = 40) => { let w = [0, 0, 0], m = 0; const log = []; for (let p = 0; p < max; p++) { let bad = 0; P.forEach(([x, y], i) => { if (y * dot(w, x) <= 0) { w = w.map((v, j) => v + y * x[j]); m++; bad++; log.push([p, i, [...w]]); } }); if (!bad) return { w, m, log, passes: p + 1 }; } return null; };
const untilClean = (r) => { const all = range(-2, 3).flatMap((a) => range(-2, 3).map((b) => [a, b])), P = sample(r, all, 4).map(([a, b]) => [[a, b, 1], pick(r, [1, -1])]); if (new Set(P.map((p) => p[1])).size < 2) return null; const T = train(P); if (!T || T.m < 3 || T.m > 6) return null;
  return nums('A perceptron starts with w = (0, 0, 0). It goes through the points in order, over and over. At each point with y(w · x) ≤ 0 it sets w ← w + yx. The third coordinate is always 1. After a pass without mistakes it stops. How many updates are there in all? What is w at the end?', [['Updates', T.m], ['$w_1$', T.w[0]], ['$w_2$', T.w[1]], ['$w_3$', T.w[2]]], [T.log.slice(0, 3).map(([p, i, w]) => `Pass ${p + 1}, point ${'ABCD'[i]}: w = ${vec(w)}.`).join(' '), ...(T.log.length > 3 ? [T.log.slice(3).map(([p, i, w]) => `Pass ${p + 1}, point ${'ABCD'[i]}: w = ${vec(w)}.`).join(' ')] : []), `Pass ${T.passes} is clean: all four scores have the sign of their label.`, 'The third weight moves the border away from the origin.'], table(['Point', '$x_1$', '$x_2$', '$x_3$', 'y'], P.map(([x, y], i) => ['ABCD'[i], ...x.map(neg), y > 0 ? '+1' : '−1']))); };
const splits = (A, B) => { for (let p = -6; p <= 6; p++) for (let q = -6; q <= 6; q++) { const a = A.map(([x, y]) => p * x + q * y), b = B.map(([x, y]) => p * x + q * y); if (Math.min(...a) > Math.max(...b)) return true; } return false; };
const canSplit = (r) => { const grid = range(0, 3).flatMap((a) => range(0, 3).map((b) => [a, b])), F = []; for (let i = 0; i < 60 && F.length < 12; i++) { const p = sample(r, grid, 5), k = int(r, 2, 3), A = p.slice(0, k), B = p.slice(k), ok = splits(A, B); if (F.filter((f) => f[1] === ok).length > 5) continue; const t = (L) => L.map((x) => `(${x.join(', ')})`).join(' '); F.push([`+ ${t(A)}   − ${t(B)}`.replace('   ', ' and '), ok, ok ? 'A straight line can part them.' : 'The two sides reach into each other, so each line has a point on the wrong side.']); }
  return mark(r, 'Each line gives some points with the label + and some with −. Tap those that a perceptron can learn without a mistake.', F, 'It can only draw a straight border. If none exists, it goes on for ever.'); };
const crossPairs = (r) => { const p = [int(r, -9, 9), int(r, -9, 9)], u = [int(r, 1, 9), int(r, -5, 5)], v = [int(r, -5, 5), int(r, 1, 9)]; if (u[0] * v[1] === u[1] * v[0]) return null; const add = (a, b) => a.map((x, i) => x + b[i]), P = p, R = add(add(p, u), v), Q = add(p, u), T = add(p, v), c = add(P, R);
  return proof(PUT, `The points ${vec(P)} and ${vec(R)} have the label +, the points ${vec(Q)} and ${vec(T)} have −. Then no straight line parts them.`, [
    ['Suppose a line does it: the score w · x + b is above 0 for the points with + and below 0 for those with −.', []],
    [`Add the scores of the two points with +: w · ${vec(c)} + 2b is above 0.`, [0]],
    [`Add the scores of the two points with −: w · ${vec(c)} + 2b is below 0.`, [0]],
    ['The same number can’t be above and below 0. So there is no such line.', [1, 2]],
  ], ['What do the two pairs have in common? Add their coordinates.', 'With the corners of a square this is XOR. It takes more than one layer to learn it.'], { data: { p, u, v } }); };
const neverClean = (r) => { const n = int(r, 4, 900);
  return proof(PUT, `If no straight border parts ${n} labelled points, the perceptron makes a mistake in every pass.`, [
    ['Suppose there were a pass without a mistake.', []],
    ['In this pass w was never changed. So all points were tested with the same w.', [0]],
    [`Each test found the score on the right side. So this one w parts all ${n} points.`, [0, 1]],
    ['But its border is straight, and no such border parts them. So there is no pass without a mistake.', [2]],
  ], ['What would a clean pass tell us about w?', 'So it only stops because of a limit on the passes. And the weights never settle.'], { data: { n } }); };

// ---------- Why the perceptron stops
const bound = (r) => { const g = pick(r, [0.1, 0.2, 0.25, 0.5, 1, 2]), k = int(r, 3, 60), R = round(g * k, 4), c = int(r, 2, 9);
  return nums(`All points lie within the distance ${R} of the origin. Some straight border through the origin parts the two classes, and each point is at least ${g} away from it. How many mistakes can the perceptron make, at most? How many if all coordinates are ${c} times as large? How many if instead the gap ${g} is only half as large?`, [['At most', k * k], ['All larger', k * k], ['Half the gap', 4 * k * k]], [`(R / γ)² = (${R} / ${g})² = ${k}² = ${comma(k * k)}.`, `If all is ${c} times as large, so are R and γ. Their ratio stays, and so does the bound.`, `Half the gap doubles the ratio: 4 · ${comma(k * k)} = ${comma(4 * k * k)}.`, 'The number of points and of coordinates doesn’t appear at all. Only the shape of the data counts.']); };
const margin = (r) => { const [a, b, c] = pick(r, [[3, 4, 5], [4, 3, 5], [5, 12, 13], [12, 5, 13], [8, 15, 17]]), sg = pick(r, [1, -1]), pts = sample(r, range(-6, 6).flatMap((x) => range(-6, 6).map((y) => [x, y])), 4).map((p) => [p, Math.sign(a * p[0] + sg * b * p[1])]); if (pts.some((p) => !p[1]) || new Set(pts.map((p) => p[1])).size < 2) return null; const dist = pts.map(([p]) => Math.abs(a * p[0] + sg * b * p[1]) / c), g = Math.min(...dist), R2 = Math.max(...pts.map(([p]) => dot(p, p))), B = R2 / (g * g); if (B > 900) return null;
  return nums(`The unit vector u = (${a}/${c}, ${sg < 0 ? '−' : ''}${b}/${c}) parts the points: y(u · x) is above 0 for all of them. What is the smallest value of y(u · x), the gap γ? What is the largest squared length R²? So at most how many mistakes does the perceptron make (a whole number)?`, [['Gap γ', g, 0.005], ['R²', R2], ['Mistakes, at most', Math.floor(B + 1e-9)]], [`The values y(u · x): ${dist.map(f2).join(', ')}. The smallest is ${f2(g)}.`, `The squared lengths: ${pts.map(([p]) => dot(p, p)).join(', ')}. The largest is ${R2}.`, `R² / γ² ≈ ${f2(B)}, so at most ${Math.floor(B + 1e-9)} mistakes.`, 'The perceptron doesn’t know u. It is only needed for the proof.'], table(['$x_1$', '$x_2$', 'y'], pts.map(([p, y]) => [...p.map(neg), y > 0 ? '+1' : '−1']))); };
const lowerLine = (r) => { const g = int(r, 1, 90) / 10, n = int(r, 10, 9000);
  return proof(PUT, `The unit vector u satisfies y(u · x) ≥ ${g} for each of ${comma(n)} examples. The perceptron starts at w = 0. Then after k mistakes u · w is at least ${g} · k.`, [
    ['At the start u · w is 0.', []],
    ['At a mistake with the example (x, y), w becomes w + yx.', []],
    ['So u · w grows by y(u · x).', [1]],
    [`That is at least ${g}, as it is for each example.`, [2]],
    [`So after k mistakes, u · w is at least ${g} · k.`, [0, 3]],
  ], ['Follow one number: how far does w point in the direction of u?', 'So w makes real progress with each mistake. The other half of the proof shows that w can’t get long quickly.'], { data: { g } }); };
const upperLine = (r) => { const R = int(r, 2, 90), n = int(r, 10, 9000);
  return proof(PUT, `All ${comma(n)} examples have a length of at most ${R}. The perceptron starts at w = 0. Then after k mistakes the squared length of w is at most ${comma(R * R)} · k.`, [
    ['At a mistake with the example (x, y), w becomes w + yx.', []],
    ['So the new squared length is |w|² + 2y(w · x) + |x|².', [0]],
    ['It was a mistake. So y(w · x) is at most 0, and this part doesn’t add anything.', []],
    [`And |x|² is at most ${R}² = ${comma(R * R)}.`, []],
    [`So the squared length grows by at most ${comma(R * R)} with each mistake, from 0 at the start.`, [1, 2, 3]],
  ], ['Multiply out the square of the new length.', 'So the length itself grows only like the root of k. Compare that with a progress that grows like k.'], { data: { R } }); };
const squeeze = (r) => { const g = pick(r, [0.5, 1, 2, 3, 4, 5]), q = int(r, 2, 40), R = g * q, n = int(r, 10, 9000);
  return proof(PUT, `A perceptron learns ${comma(n)} examples. After k mistakes u · w is at least ${g}k, and the length of w is at most ${R}√k. Here u is a vector of length 1. Then there are at most ${comma(q * q)} mistakes.`, [
    ['As u has the length 1, u · w is at most the length of w.', []],
    [`So ${g}k is at most ${R}√k.`, [0]],
    [`Divide by √k and by ${g}: √k is at most ${q}.`, [1]],
    [`So k is at most ${q}² = ${comma(q * q)}.`, [2]],
  ], ['Bring the two bounds together. What lies between them?', 'A line and a root: in the end the line always wins. So k can’t go on growing.'], { data: { g, q } }); };
const novikoff = (r) => { const g = pick(r, [0.5, 1, 2]), q = int(r, 3, 40), R = g * q, n = int(r, 10, 9000);
  return flawed(r, `All ${comma(n)} examples have a length of at most ${R}. A vector u of length 1 has y(u · x) ≥ ${g} for all of them. Then the perceptron makes at most ${comma(q * q)} mistakes.`, [
    [`Each mistake adds yx to w. So u · w grows by at least ${g} each time.`, `Each example adds yx to w. So u · w grows by at least ${g} each time, also without a mistake.`, 'Without a mistake w stays as it is.'],
    [`The squared length of w grows by 2y(w · x) + |x|². That is at most ${R}² = ${comma(R * R)}, as y(w · x) isn’t above 0 at a mistake.`, `The squared length of w grows by |x|², that is by exactly ${R}² = ${comma(R * R)}.`, `The part 2y(w · x) is missing, and the examples may be shorter than ${R}.`],
    [`So after k mistakes, u · w ≥ ${g}k and |w| ≤ ${R}√k.`, `So after k mistakes, u · w ≥ ${g}k and |w| ≤ ${R}k.`, 'The square of the length is bounded by a multiple of k. So the length grows like the root.'],
    ['As u has the length 1, u · w is at most |w|.', 'As w is the best vector, u · w is at most 1.', 'The vector w isn’t of length 1. It gets longer and longer.'],
    [`So ${g}k ≤ ${R}√k, and k is at most ${q}² = ${comma(q * q)}.`],
  ], ['The bound must contain the number of examples.', 'The proof only works if the perceptron knows u.'], { data: { g, q } }); };

export default [36, 'Algorithms that learn',
  S('measure-the-error', 'Measure how wrong a model is', 36.1, [1300, 90, twoLines], [1450, 80, oneNumber], [1550, 100, learnFacts], [1750, 130, oneOf(middleBest, meanBest)]),
  S('coming-to-rest', 'See why k-means stops', 36.2, [1500, 120, toTheEnd], [1700, 130, oneMoves], [1800, 130, oneOf(halts, stuck)], [1850, 130, lloydFlaw]),
  S('downhill-steps', 'Choose the length of a step', 36.3, [1500, 90, howMany], [1600, 110, etaFacts], [1750, 120, oneOf(shrink, blowsUp)], [1850, 130, slopeFlaw]),
  S('one-valley', 'Know when downhill is enough', 36.4, [1450, 110, hills], [1700, 110, gapValue], [1750, 110, convexFacts], [1850, 130, oneOf(localGlobal, sumConvex)]),
  S('small-samples', 'Step by a small sample', 36.5, [1400, 80, budget], [1550, 90, wrongWay], [1650, 110, sampleFacts], [1800, 120, oneOf(unbiased, neverRests)]),
  S('learn-from-mistakes', 'Learn from mistakes', 36.6, [1450, 90, oneMistake], [1650, 170, untilClean], [1700, 140, canSplit], [1800, 120, oneOf(crossPairs, neverClean)]),
  S('mistake-bound', 'Bound the number of mistakes', 36.7, [1550, 90, bound], [1700, 130, margin], [1850, 130, oneOf(lowerLine, upperLine, squeeze)], [2000, 150, novikoff]),
];
