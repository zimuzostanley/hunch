// Chapter 36, second pass: events as what information can decide, and what countable adding up forces.
import { gcd, int, pick, sample, shuffle, round } from '../kit.js';
import { Q, T, val, add, sub, mul, tidy, nums, exact, num, faulty, proof, truths, S, range, list } from './tools.js';

const cell = (s) => (s.length ? `{${s.join(', ')}}` : '∅');
const powers = (n) => range(0, 2 ** n - 1).map((m) => range(1, n).filter((x) => (m >> (x - 1)) & 1));
/** A random split of 1..n into k non-empty blocks. */
const blocks = (r, n, k) => { const xs = shuffle(r, range(1, n)), out = xs.slice(0, k).map((x) => [x]); xs.slice(k).forEach((x) => pick(r, out).push(x)); return out.map((b) => b.sort((a, b2) => a - b2)).sort((a, b) => a[0] - b[0]); };
const unions = (bs) => powers(bs.length).map((c) => c.flatMap((i) => bs[i - 1]).sort((a, b) => a - b));
const show = (f) => [...f].sort((a, b) => a.length - b.length || a[0] - b[0]).map(cell).join(', ');

const COINS = [
  ['the number of heads', (w) => w.filter(Boolean).length], ['whether the first is heads', (w) => w[0]], ['whether the last is heads', (w) => w.at(-1)], ['the first two results', (w) => 2 * w[0] + w[1]],
  ['whether all are the same', (w) => Number(new Set(w).size === 1)], ['how often the result changes from one toss to the next', (w) => w.slice(1).filter((x, i) => x !== w[i]).length], ['whether the number of heads is even', (w) => (w.filter(Boolean).length + 1) % 2],
  ['the number of heads minus the number of tails', (w) => 2 * w.filter(Boolean).length - w.length], ['whether there is a head at all', (w) => Number(w.includes(1))], ['whether the first and last agree', (w) => Number(w[0] === w.at(-1))], ['the number of heads in the first two tosses', (w) => w[0] + w[1]],
  ['when the first head comes, if ever', (w) => w.indexOf(1)],
];
const DICE = [
  ['the sum', ([x, y]) => x + y], ['the first number', ([x]) => x], ['the first number minus the second', ([x, y]) => x - y], ['the larger number', ([x, y]) => Math.max(x, y)], ['the smaller number', ([x, y]) => Math.min(x, y)],
  ['the product', ([x, y]) => x * y], ['whether the two are equal', ([x, y]) => Number(x === y)], ['whether the sum is even', ([x, y]) => (x + y + 1) % 2], ['how far apart the numbers are', ([x, y]) => Math.abs(x - y)], ['whether the product is even', ([x, y]) => Number(x * y % 2 === 0)],
  ['both numbers, but not which die showed which', ([x, y]) => 100 * Math.min(x, y) + Math.max(x, y)], ['whether there is a 1', ([x, y]) => Number(x === 1 || y === 1)],
];

const tell = [
  [1350, 80, (r) => {
    const n = int(r, 4, 5), all = powers(n), full = range(1, n), no = (s) => full.filter((x) => !s.includes(x));
    const makers = [
      () => { const f = unions(blocks(r, n, int(r, 2, 3))); return [show(f), f, 'It holds all unions of a few blocks. So complements and unions stay inside.']; },
      () => { const f = unions(blocks(r, n, 3)), out = pick(r, f.filter((s) => s.length && s.length < n)); return [show(f.filter((s) => s !== out)), f.filter((s) => s !== out), `${cell(no(out))} is in, but its complement ${cell(out)} is missing.`]; },
      () => { const [a, b] = sample(r, full, 2).sort((x, y) => x - y), f = [[], [a], [b], no([a]), no([b]), full]; return [show(f), f, `${cell([a])} and ${cell([b])} are in, but their union ${cell([a, b])} is missing.`]; },
      () => { const f = all.filter((s) => s.length % 2 === 0); return ['All sets with an even number of elements', f, n % 2 ? 'The complement of a set of even size has odd size here.' : 'Complements are fine. But {1, 2} and {2, 3} have the union {1, 2, 3}, of odd size.']; },
      () => { const [a, b] = sample(r, full, 2).sort((x, y) => x - y), f = all.filter((s) => s.includes(a) === s.includes(b)); return [`All sets that hold both ${a} and ${b}, or neither`, f, 'Complements and unions keep the two together.']; },
      () => { const a = pick(r, full), f = all.filter((s) => !s.length || s.includes(a)); return [`∅ and all sets that hold ${a}`, f, `The complement of ${cell([a])} is missing.`]; },
      () => { const k = int(r, 1, n - 2), f = all.filter((s) => s.length <= k || s.length >= n - k); return f.length === all.length ? null : [`All sets with at most ${k} or at least ${n - k} elements`, f, 'Complements are fine. But small sets can have a union of middling size.']; },
      () => { const a = pick(r, full), k = pick(r, full); if (a === k) return null; const f = all.filter((s) => !s.includes(a) || s.includes(k)); return [`All sets that hold ${k} whenever they hold ${a}`, f, `${cell([k])} is in. Its complement holds ${a} without ${k}.`]; },
    ];
    const items = sample(r, makers, 4).map((f) => f()); if (items.some((x) => !x)) return null;
    const closed = (f) => { const has = new Set(f.map(String)); return has.has(String(full)) && f.every((s) => has.has(String(no(s))) && f.every((t) => has.has(String(full.filter((x) => s.includes(x) || t.includes(x)))))); };
    return truths(r, `Which of these families of subsets of $\\{1, \\dots, ${n}\\}$ are σ-algebras?`, items.map(([t, f, why]) => [t, closed(f), why]), { head: 'Family', yes: 'is one', no: 'is not', end: 'You need the whole set, all complements and all unions.', data: { n, fams: items.map((x) => x[1]) } });
  }],
  [1500, 80, (r) => {
    const coin = r() < 0.5, n = int(r, 3, 5), a = int(r, 4, 8), b = int(r, 4, 8), pool = coin ? COINS : DICE, out = coin ? range(0, 2 ** n - 1).map((m) => range(0, n - 1).map((i) => (m >> i) & 1)) : range(1, a).flatMap((x) => range(1, b).map((y) => [x, y]));
    const picks = sample(r, pool, 5), [X, ...Y] = picks, name = (w) => (coin ? w.map((x) => 'TH'[x]).join('') : `(${w.join(', ')})`), clash = (f) => { for (const u of out) for (const w of out) if (X[1](u) === X[1](w) && f(u) !== f(w)) return [u, w]; return null; };
    return truths(r, `${coin ? `A coin is tossed ${n} times.` : `Two dice are rolled, the first with ${a} faces, the second with ${b}.`} You are told only this: ${X[0]}. Which of these do you then always know?`, Y.map(([t, f]) => { const c = clash(f); return [t[0].toUpperCase() + t.slice(1), !c, c ? `${name(c[0])} and ${name(c[1])} would give you the same message, but differ here.` : 'All results with the same message agree here.']; }), { head: 'Question', yes: 'is known', no: 'is not', end: 'What you are told lumps results together. You can answer only questions that never cut a lump in two.', data: { coin, n, a, b, x: X[0], y: Y.map((y) => y[0]) } });
  }],
  [1750, 110, (r) => {
    const n = int(r, 6, 9), A = blocks(r, n, int(r, 2, 4)), B = blocks(r, n, int(r, 2, 4)), of = (P, x) => P.findIndex((b) => b.includes(x)); const joint = new Set(range(1, n).map((x) => `${of(A, x)}|${of(B, x)}`)).size, both = []; if (String(A) === String(B)) return null;
    let left = range(1, n); while (left.length) { let c = [left[0]]; for (;;) { const d = range(1, n).filter((x) => c.some((y) => of(A, x) === of(A, y) || of(B, x) === of(B, y))); if (d.length === c.length) break; c = d; } both.push(c); left = left.filter((x) => !c.includes(x)); }
    const kind = both.length === 1 ? pick(r, [0, 0, 2, 2, 1]) : int(r, 0, 2), x = [2 ** joint, 2 ** both.length, 2 ** A.length + 2 ** B.length - 2 ** both.length][kind], k = both.length;
    return num(`A number from 1 to ${n} is drawn. Ann learns only which of the groups ${list(A.map(cell))} it is in. Ben learns only which of the groups ${list(B.map(cell))} it is in. ${['They put their knowledge together. How many events can they then decide?', 'How many events can be decided both by Ann alone and by Ben alone?', 'How many events can be decided by at least one of them on their own?'][kind]} Count the empty and the certain event too.`, x, [
      [`Together they know in which overlap of the groups the number lies. There are ${joint} overlaps that are not empty.`, `An event they can decide is a union of overlaps, each in or out: ${joint === 1 ? 'only the empty and the certain event' : `$2^{${joint}} = ${x}$`}.`, 'Note that this is far more than the events of both added up.'],
      ['Such an event must cut no group of Ann’s and no group of Ben’s.', `So groups that share a number must go in together. That leaves ${k === 1 ? 'one single piece' : `${k} pieces: ${list(both.map(cell))}`}.`, k === 1 ? 'Only the empty and the certain event are left. Both always know only that something happened.' : `$2^{${k}} = ${x}$`],
      [`Ann decides $2^{${A.length}} = ${2 ** A.length}$ events and Ben $2^{${B.length}} = ${2 ** B.length}$.`, `Events that both decide cut no group of either. Groups that share a number must go together, which leaves ${k === 1 ? 'one piece and 2 events' : `${k} pieces and $2^{${k}} = ${2 ** k}$ events`}.`, `$${2 ** A.length} + ${2 ** B.length} - ${2 ** k} = ${x}$`, 'These events together need not be a σ-algebra: unions of one of Ann’s and one of Ben’s may be missing.'],
    ][kind], { data: { n, A, B, kind } });
  }],
  [1950, 120, (r) => {
    const L = int(r, 1, 400), a = int(r, 2, 40), b = a + int(r, 1, 30), c = int(r, 1, 60), I = `[${a}, ${b}]`;
    return faulty(r, [
      { bad: -1, claim: `Take a circle of length ${L}. No rule gives each subset a size so that arcs get their length, turning changes nothing, and countably many separate sets add up.`, lines: ['Call two points partners if a rational turn takes one to the other. Pick one point from each class of partners. Call this set $V$.', 'Turn $V$ by each rational number $q$ from 0 up to 1 turn. These copies never meet, and they fill the circle.', 'There are countably many copies, all of the same size $c$.', `So $c + c + c + \\cdots = ${L}$. But this sum is 0 or infinite.`], steps: ['So some sets get no size. That is why probability lives on a σ-algebra and not on all subsets.'] },
      { bad: 2, claim: `The interval $${I}$ has length 0.`, lines: ['Each single point has length 0.', `$${I}$ is the union of its points, and they are separate sets.`, 'Lengths of separate sets add up, so the length is a sum of zeros.', 'A sum of zeros is 0.'], why: 'Sizes add up for countably many sets only. The points of an interval can’t be put in a list.', fix: 'For the rational points alone the argument is right.' },
      { bad: 2, claim: `Let $A_n = [${a} + ${c}n, \\infty)$. The lengths of these sets tend to 0.`, lines: ['Each $A_n$ holds the next one.', 'No number lies in all of them, so their intersection is empty.', 'So their lengths tend to the length of the empty set, which is 0.'], why: 'Passing to the limit from above needs a finite size at the start. Here every length is infinite.', fix: 'For probabilities the step is always right.' },
      { bad: 2, claim: `Let $F$ and $G$ be σ-algebras on the whole numbers, with $\\{${a}\\}$ in $F$ and $\\{${b}\\}$ in $G$. Then the events in $F$ or $G$ form a σ-algebra.`, lines: ['The whole set is in both.', 'If a set is in $F$ or $G$, its complement is in the same one.', `If two sets are in $F$ or $G$, so is their union, for instance $\\{${a}, ${b}\\}$.`], why: 'One set may come from $F$ and the other from $G$. Then neither of the two has to hold the union.', fix: 'The events in both $F$ and $G$ do form one.' },
      { bad: 1, claim: `The rational numbers in $${I}$ have total length ${b - a}.`, lines: [`Every interval inside $${I}$ holds rational numbers, however short it is.`, 'A set that meets every short interval leaves no length uncovered.', `So the rationals cover the whole length ${b - a}.`], why: 'A set can come near every point and still have length 0. Cover the $n$th member by an interval of length $\\varepsilon / 2^n$.', fix: 'The gaps hold no interval, but they hold all the length.' },
    ], ['A union of two sets can be larger than each of them.', 'The empty set is not an event.', 'A single point has no size at all, not even 0.', 'Countable unions of events need not be events.'], { sound: 0.2, data: { L, a, b, c } });
  }],
];

const sizes = [
  [1550, 90],
  [1700, 90, (r) => {
    const a = int(r, 1, 99) / 100, n = int(r, 2, 9), k = int(r, 2, 60), p = int(r, 2, 99), z = int(r, 1, 40);
    const pool = [
      [`$U = ${a}$ is impossible.`, false, 'It has probability 0, but it is one of the possible results.'], [`$P(U = ${a}) = 0$`, true, 'A single point has length 0.'], ['$U$ is irrational with probability 1.', true, 'The rationals form a list, so their lengths of 0 add up to 0.'],
      [`If $P(A_n) = 1$ for $n = 1, 2, 3, \\ldots$, then with probability 1 all $A_n$ happen.`, true, 'The exceptions have probability 0 each, and there are countably many.'], ['For each $x$, $P(U \\ne x) = 1$. So with probability 1, $U \\ne x$ for all $x$ at once.', false, '$U$ is always equal to some $x$. The exceptions can’t be put in a list.'],
      [`If $P(X = Y) = 1$, then $P(X \\le ${z}) = P(Y \\le ${z})$.`, true, 'The two events differ only where $X \\ne Y$, which has probability 0.'], [`If $P(X \\le x) = P(Y \\le x)$ for every $x$, then $P(X = Y) = 1$.`, false, '$U$ and $1 - U$ have the same distribution, but are almost never equal.'],
      [`With probability 1, some digit ${n} stands in the decimals of $U$.`, true, 'The chance that the first $n$ decimals avoid it is $0.9^{n}$, which tends to 0.'], [`An event with probability 1 holds for every result.`, false, `$U \\ne ${a}$ has probability 1, but the result ${a} is possible.`],
      [`A die is rolled ${k} times. An event with probability 0 here is impossible.`, true, 'There are finitely many results, and each has a positive probability.'], [`In endless fair tosses, a head comes at last with probability 1. So tails for ever is not in the sample space.`, false, 'Tails for ever is a possible result. It has probability 0.'],
      [`The first ${p} decimals of $U$ can all be 0.`, true, `This even has the positive probability $10^{-${p}}$.`], [`If $P(X = Y) = 1$, changing $X$ into $Y$ can change the mean.`, false, 'What happens on an event of probability 0 adds nothing to a mean.'], [`$P(U \\in A) > 0$ for every infinite set $A \\subseteq [0, 1]$.`, false, 'The rationals are infinitely many, and they have probability 0.'],
      [`There are ${n} events with probability 1 each. Then they all happen together with probability 1.`, true, `The exceptions have probability at most $${n} \\times 0$.`],
      ...[0, 1].map(() => { const m = int(r, 2, 30), w = r() < 0.5 ? m : Math.max(1, m + pick(r, [-1, 1])), d = int(r, 0, 9); return [`The first ${m} decimals of $U$ are all ${d} with probability $10^{-${w}}$.`, m === w, `Such numbers fill an interval of length $10^{-${m}}$.`]; }),
      ...[0, 1].map(() => { const m = int(r, 2, 9), e = int(r, 1, 9), up = 100 - m * e, w = pick(r, [up, up - int(r, 1, 5), up + int(r, 1, 3)]); return [`${m} events have probability ${tidy(1 - e / 100)} each. Then they surely all happen together with probability at least ${tidy(w / 100)}.`, w <= up, `The exceptions have probability at most $${m} \\times ${tidy(e / 100)} = ${tidy((m * e) / 100)}$, and they may be disjoint. So ${tidy(up / 100)} is the best that is sure.`]; }),
      ...[0, 1].map(() => { const x = int(r, 1, 60), y = int(r, x + 5, 99), z = r() < 0.5 ? y : y + 1 - 2 * int(r, 0, 1), c = tidy((z - x) / 100); return [`$P(${tidy(x / 100)} < U < ${tidy(y / 100)}) = ${c}$ and $P(${tidy(x / 100)} \\le U \\le ${tidy(y / 100)}) = ${c}$.`, z === y, `Both are the length $${tidy(y / 100)} - ${tidy(x / 100)} = ${tidy((y - x) / 100)}$. The ends add nothing.`]; }),
    ];
    return truths(r, `$U$ is uniform on $[0, 1]$. Which statements are true?`, sample(r, pool, 5), { end: 'Probability 0 means negligible, not impossible. You may neglect countably many such events at once, but not more.', data: { a, n, k, p, z } });
  }],
  [1850, 120, (r) => {
    const g = int(r, 1, 19), L = int(r, 1, 24), w = Q(g, 20), o = sub(1, w), kind = int(r, 0, 3), W = val(w); if (gcd(g, 20) > 5) return null;
    const lead = `At a crossing you walk straight on with probability $${T(w)}$. Otherwise your wait is uniform between 0 and ${L * 5} seconds.`, S0 = 5 * L;
    if (kind === 0) return exact(`${lead} You cross two such roads, independently. What is the probability that both waits are equal?`, mul(w, w), ['The spread-out part never hits a given value: two such waits are equal with probability 0.', 'The lump does. Both waits are 0 if you walk straight on twice.', `$\\left(${T(w)}\\right)^2 = ${T(mul(w, w))}$`, 'For a distribution without lumps this would be 0. Equal values reveal a lump.'], { data: { w: W, L: S0, kind } });
    if (kind === 3) { const t = int(r, 1, S0 - 1), x = add(w, mul(o, Q(t, S0))); return exact(`${lead} You have not waited longer than ${t} seconds. What is the probability that you did not wait at all?`, Q(w[0] * x[1], w[1] * x[0]), [`$P(T \\le ${t}) = ${T(w)} + ${T(o)} \\cdot \\frac{${t}}{${S0}} = ${T(x)}$. The lump at 0 and the slab next to it both count.`, `Divide the lump by it: $${T(w)} \\div ${T(x)} = ${T(Q(w[0] * x[1], w[1] * x[0]))}$.`, 'The usual rule works for lumps and slabs alike, as long as the condition has a positive probability.'], { data: { w: W, L: S0, kind, t } }); }
    const lo = kind === 1, F = `${T(w)} + ${T(o)}\\frac{t}{${S0}}`, x = lo ? mul(mul(o, o), Q(S0, 3)) : mul(Q(S0), sub(1, mul(Q(1, 3), add(add(1, w), mul(w, w)))));
    return exact(`${lead} Two people cross different roads like this, independently. What is the mean of the ${lo ? 'shorter' : 'longer'} of the two waits, in seconds?`, x, [`For $0 \\le t \\le ${S0}$, $F(t) = P(T \\le t) = ${F}$. It jumps at 0 and then climbs.`, `A mean of something positive is the area under $P(\\text{wait} > t)$. ${lo ? 'The shorter wait exceeds $t$ when both do: $(1 - F)^2$.' : 'The longer wait exceeds $t$ unless neither does: $1 - F^2$.'}`, lo ? `$\\int_0^{${S0}} \\left(${T(o)}\\right)^2\\left(1 - \\frac{t}{${S0}}\\right)^2 dt = \\left(${T(o)}\\right)^2 \\cdot \\frac{${S0}}{3} = ${T(x)}$` : `Put $s = F(t)$: $${S0} - \\frac{${S0}}{${T(o)}}\\int_{${T(w)}}^{1} s^2\\,ds = ${T(x)}$`, `About ${round(val(x), 2)} seconds. The distribution function handles the lump without a special case.`], { data: { w: W, L: S0, kind } }, 99999);
  }],
  [2000, 120, (r) => {
    const p = int(r, 1, 97) / 100, m = int(r, 1, 50), kind = int(r, 0, 3), k = int(r, 1, 30);
    return [
      () => proof(`$A_1 \\supseteq A_2 \\supseteq \\cdots$ are events, and exactly the results in the event $A$ lie in all of them. If $P(A) = ${p}$, then $P(A_n) \\to ${p}$.`, ['Take the complements. They grow: $A_1^c \\subseteq A_2^c \\subseteq \\cdots$, and their union is $A^c$.', 'Let $B_1 = A_1^c$, and let $B_n$ be the part of $A_n^c$ that is not in $A_{n-1}^c$. These sets are separate, with the same union.', `So $P(B_1) + P(B_2) + \\cdots = P(A^c) = ${tidy(1 - p)}$.`, 'The first $n$ terms of this series add up to $P(A_n^c)$. So $P(A_n^c)$ tends to its sum.', `Hence $P(A_n) = 1 - P(A_n^c) \\to 1 - ${tidy(1 - p)} = ${p}$.`], ['A limit of nested events is turned into a series of separate ones. Adding up countably many is an axiom.'], { data: { p, kind } }),
      () => proof(`If $P(X = Y) = 1$ and $P(X \\le ${m}) = ${p}$, then $P(Y \\le ${m}) = ${p}$.`, [`Let $N$ be the event $X \\ne Y$. Then $P(N) = 0$.`, `If $X \\le ${m}$ and $N$ does not happen, then $Y = X$, so $Y \\le ${m}$ too.`, `So $\\{X \\le ${m}\\}$ is contained in $\\{Y \\le ${m}\\} \\cup N$.`, `Hence $${p} = P(X \\le ${m}) \\le P(Y \\le ${m}) + 0$.`, `The same with $X$ and $Y$ exchanged gives $P(Y \\le ${m}) \\le ${p}$, so they are equal.`], ['Two events that differ only inside an event of probability 0 are equally likely. So nothing you can measure tells $X$ from $Y$.'], { data: { p, m, kind } }),
      () => proof(`Suppose $\\{X \\le q\\}$ is an event for each rational $q$. Then $\\{X \\le \\sqrt{${m * m + k}}\\}$ is an event too.`, [`Write $x = \\sqrt{${m * m + k}}$. Choose rational numbers $q_1 > q_2 > \\cdots$ that tend to $x$.`, 'If $X \\le x$, then $X \\le q_n$ for every $n$. If $X > x$, then some $q_n$ lies below $X$, so $X \\le q_n$ fails for this $n$.', 'So $\\{X \\le x\\}$ is exactly the intersection of all the events $\\{X \\le q_n\\}$.', 'A σ-algebra holds the countable intersections of its events, so $\\{X \\le x\\}$ is an event.'], ['Countably many simple questions answer one that seems finer. That is the reason for allowing countable operations.'], { data: { m, k, kind } }),
      () => proof(`The rational numbers between ${m} and ${m + k} have total length 0.`, ['Let $\\varepsilon > 0$. The rational numbers can be put in a list $q_1, q_2, q_3, \\ldots$', 'Cover $q_n$ by an interval of length $\\varepsilon / 2^{n}$.', 'The total length of these intervals is at most $\\frac{\\varepsilon}{2} + \\frac{\\varepsilon}{4} + \\frac{\\varepsilon}{8} + \\cdots = \\varepsilon$.', 'So the length of the set is at most $\\varepsilon$.', 'This holds for every $\\varepsilon > 0$. So the length is 0.'], [`It does not work for all points between ${m} and ${m + k}: they can’t be put in a list, so there is no $n$th interval.`], { data: { m, k, kind } }),
    ][kind]();
  }],
];

export default [
  S('what-you-can-tell', 'Events that information can decide', tell, '36.1'),
  S('sizes-and-limits', 'Limits, lumps and null events', sizes, '36.3'),
];
