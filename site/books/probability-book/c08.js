// Chapter 8, second pass: the balance point, sums against products, counting with indicators, averaging a function,
// means built from layers, and games whose average misleads.
import { int, pick, sample, shuffle, choose, fact, gcd, round } from '../kit.js';
import { Q, T, val, add, mul, sub, div, pow, sum, range, num, nums, exact, fraction, chance, split, claims, proof, faulty, S, plural, cap, list } from './tools.js';

const H = (n) => sum(range(1, n).map((k) => Q(1, k))), table = (xs, w, tot, head = '$x$') => ({ table: { head: [head, '$P(X = x)$'], rows: xs.map((x, i) => [String(x), `$${T(Q(w[i], tot))}$`]) } });
const sg = (x) => (x < 0 ? `(${x})` : `${x}`);

const balance = [
  [1200, 60, (r) => {
    const n = int(r, 3, 4), tot = pick(r, [6, 8, 10, 12, 20]), w = split(r, tot, n), xs = sample(r, range(-9, 15), n - 1).sort((a, b) => a - b), goal = pick(r, [0, 0, 1, 2, 3, 5]), have = xs.reduce((s, x, i) => s + x * w[i], 0), last = Q(goal * tot - have, w[n - 1]); if (last[1] !== 1 || xs.includes(last[0]) || Math.abs(last[0]) > 60 || last[0] === 0) return null;
    return { ...num(`$X$ takes the values in the table, one of which is unknown. The mean of $X$ is ${goal}. What is the unknown value?`, last[0], ['The mean is the balance point: each value times its probability, added up.', `The known values contribute $${T(Q(have, tot))}$.`, `So $${T(Q(w[n - 1], tot))} \\times {?} = ${goal} - ${have < 0 ? `\\left(${T(Q(have, tot))}\\right)` : T(Q(have, tot))} = ${T(Q(goal * tot - have, tot))}$`, `The missing value is ${last[0]}. A light weight must sit far out to balance heavy ones.`], { data: { xs, w, tot, goal } }), show: table([...xs, '?'], w, tot) };
  }],
  [1450, 90, (r) => {
    const n = int(r, 3, 5), tot = pick(r, [10, 12, 15, 20]), w = split(r, tot, n), xs = sample(r, range(-6, 20), n).sort((a, b) => a - b), m = Q(xs.reduce((s, x, i) => s + x * w[i], 0), tot), c = int(r, 2, 5), d = int(r, 1, 9), i = int(r, 0, n - 2), k = int(r, 1, w[i]), j = int(r, i + 1, n - 1), top = Math.max(...w); if (w.filter((x) => x === top).length > 1) return null;
    const mode = xs[w.indexOf(top)], above = w.reduce((s, x, a) => s + (xs[a] > val(m) ? x : 0), 0), mid = Q(xs.reduce((a, b) => a + b), n), one = (i + 1) % n;
    const q = claims(r, `$X$ has the distribution in the table. Which statements are true?`, [
      ['mean', (v) => `$E[X] = ${v}$`, m, [mid, Q(mode)], `Weight each value by its probability and add: $${T(m)}$. The plain average of the listed values ignores the weights.`],
      ['lin', (v) => `$E[${c}X - ${d}] = ${v}$`, sub(mul(c, m), d), [mul(c, m), add(mul(c, m), d)], `Averages follow straight lines: $${c} \\times ${m[0] < 0 ? `\\left(${T(m)}\\right)` : T(m)} - ${d} = ${T(sub(mul(c, m), d))}$.`],
      ['dev', (v) => `$E[X - E[X]] = ${v}$`, 0, [1], 'Deviations to the left and right of the balance point cancel, always.'],
      ['above', (v) => `$P(X > E[X]) = ${v}$`, Q(above, tot), [Q(1, 2)], `Only the values above $${T(m)}$ count, with total probability $${T(Q(above, tot))}$. The mean splits the turning effect in half, not the probability.`],
      ['move', (v) => `Moving probability $${T(Q(k, tot))}$ from ${xs[i]} to ${xs[j]} raises the mean by $${v}$`, Q(k * (xs[j] - xs[i]), tot), [Q(xs[j] - xs[i]), Q(k, tot)], `The change is the mass moved times the distance: $${T(Q(k, tot))} \\times ${xs[j] - xs[i]} = ${T(Q(k * (xs[j] - xs[i]), tot))}$.`],
      ['member', '$E[X]$ is one of the values $X$ can take', xs.includes(val(m)), `The mean is $${T(m)}$, which is ${xs.includes(val(m)) ? 'in the list, though it need not be' : 'not in the list. A balance point may lie where there is no weight'}.`],
    ], { data: { xs, w, tot, c, d, k, i, j } });
    return q && { ...q, ask: `${q.ask.replace('in the table', `$P(X = x)$: ${list(xs.map((x, a) => `$${T(Q(w[a], tot))}$ at ${x}`))}`)}` };
  }],
];

const dependence = [
  [1400, 90, (r) => {
    const n = pick(r, [4, 5, 6, 8, 10, 12]), what = pick(r, ['cards', 'tickets', 'balls', 'tiles']), s = int(r, 0, 9), xs = range(s + 1, s + n), S1 = xs.reduce((a, b) => a + b), S2 = xs.reduce((a, b) => a + b * b, 0), m = Q(S1, n), prod = Q(S1 * S1 - S2, n * (n - 1)), a = int(r, 2, 6), b = int(r, 2, 6), first = pick(r, xs), rest = Q(S1 - first, n - 1);
    return claims(r, `Two ${what} are drawn one after the other, without replacement, from ${n} numbered ${xs[0]} to ${xs.at(-1)}. $X$ is the first number and $Y$ the second. Which statements are true?`, [
      ['Y', (v) => `$E[Y] = ${v}$`, m, [Q(S1 - xs[0], n - 1), Q(S1 - xs.at(-1), n - 1)], `Knowing nothing about the first, the second is equally likely to be any of them: $${T(m)}$.`],
      ['sum', (v) => `$E[${a}X + ${b}Y] = ${v}$`, mul(a + b, m), [mul(Math.max(a, b), m)], `Linearity needs no independence: $${a + b} \\times ${T(m)} = ${T(mul(a + b, m))}$.`],
      ['prod', (v) => `$E[XY] = ${v}$`, prod, [mul(m, m)], `Averaging over ordered pairs gives $${T(prod)}$, a little under $E[X]E[Y] = ${T(mul(m, m))}$, because a large $X$ leaves smaller numbers for $Y$.`],
      ['sq', (v) => `$E[X^2] = ${v}$`, Q(S2, n), [mul(m, m)], `Square first, then average: $${T(Q(S2, n))}$. Squaring the average gives something smaller.`],
      ['given', (v) => `$E[Y \\mid X = ${first}] = ${v}$`, rest, [m], `With ${first} gone, $Y$ is spread over the other ${n - 1}: $${T(rest)}$. Here the dependence does show.`],
      ['less', (v) => `$P(X < Y) = ${v}$`, Q(1, 2), [Q(n + 1, 2 * n), Q(n - 1, 2 * n)], 'The two orders of any pair are equally likely, and ties cannot happen.'],
    ], { data: { xs, a, b, first } });
  }],
  [1600, 120, (r) => {
    const n = int(r, 4, 14), s = int(r, 0, 9), xs = range(s + 1, s + n), S1 = xs.reduce((a, b) => a + b), S2 = xs.reduce((a, b) => a + b * b, 0), m = Q(S1, n), sq = Q(S2, n), prod = Q(S1 * S1 - S2, n * (n - 1)), ans = add(mul(2, sq), mul(2, prod)), what = pick(r, ['cards', 'tickets', 'balls', 'tiles']), claim = (v) => `Two ${what} are drawn without replacement from ${n} numbered ${xs[0]} to ${xs.at(-1)}. If $X$ and $Y$ are the two numbers, $E[(X + Y)^2] = ${T(v)}$.`;
    const A = `$(X + Y)^2 = X^2 + 2XY + Y^2$, so its mean is $E[X^2] + 2E[XY] + E[Y^2]$ by linearity.`, B = (v) => `$X$ and $Y$ are each equally likely to be any of the ${n} numbers, so $E[X^2] = E[Y^2] = ${T(v)}$.`, C = (v, why) => `${why} $E[XY] = ${T(v)}$.`, D = (v) => `So $E[(X + Y)^2] = ${T(v)}$.`, right = `Averaging $xy$ over the ${n * (n - 1)} ordered pairs of different numbers,`;
    const indep = add(mul(2, sq), mul(2, mul(m, m))), wrongSq = add(mul(2, mul(m, m)), mul(2, prod)), straight = mul(4, mul(m, m));
    return faulty(r, [
      { bad: -1, claim: claim(ans), lines: [A, B(sq), C(prod, right), D(ans)], steps: ['Linearity handles the sum. Only the product had to be worked out from pairs.'], says: [['total', val(ans)], ['sq', val(sq)], ['prod', val(prod)], ['total', val(ans)]] },
      { bad: 2, claim: claim(indep), lines: [A, B(sq), C(mul(m, m), `Each has mean $${T(m)}$, so`), D(indep)], why: '$E[XY] = E[X]E[Y]$ needs independence, and the second draw depends on the first.', fix: `The true value is $${T(prod)}$, giving $${T(ans)}$.`, says: [['total', val(ans)], ['sq', val(sq)], ['prod', val(mul(m, m))], ['total', val(indep)]] },
      { bad: 1, claim: claim(wrongSq), lines: [A, B(mul(m, m)), C(prod, right), D(wrongSq)], clash: 1, why: `That is $(E[X])^2$. The mean of the squares is $${T(sq)}$: average after squaring, not before.`, fix: `The answer is $${T(ans)}$.`, says: [['total', val(ans)], ['sq', val(mul(m, m))], ['prod', val(prod)], ['total', val(wrongSq)]] },
      { bad: 1, claim: claim(straight), lines: [`By linearity $E[X + Y] = ${T(m)} + ${T(m)} = ${T(mul(2, m))}$.`, `Applying the square to both sides, $E[(X + Y)^2] = \\left(${T(mul(2, m))}\\right)^2$.`, D(straight)], clash: 1, why: 'Linearity is about straight lines. The mean of a square is not the square of the mean.', fix: `It is $${T(ans)}$, larger by the variance of $X + Y$.`, says: [['two', val(mul(2, m))], ['total', val(straight)], ['total', val(straight)]] },
    ], ['Linearity of expectation needs the variables to be independent, and here the second draw depends on the first.', '$X$ and $Y$ have different means, because the second is drawn from what the first one has left over.', 'The cross term $2XY$ has mean 0, because a high first draw goes with a low second one and they balance out.'], { data: { xs } });
  }],
];

const NAMES = ['guests', 'pupils', 'players', 'delegates', 'dancers', 'sailors'];
const count = [
  [1400, 70, (r) => {
    const k = int(r, 2, 3), n = int(r, 8, 80), b = pick(r, [2, 2, 3, 4]), a = int(r, 1, b - 1), p = Q(a, b), sym = range(1, k).map(() => (r() < 0.5 ? 'H' : 'T')).join(''), each = sum([[1, 1]]) && [...sym].reduce((x, c) => mul(x, c === 'H' ? p : sub(1, p)), Q(1)), ans = mul(n - k + 1, each);
    return exact(`A coin that lands heads with probability $${T(p)}$ is flipped ${n} times. Overlaps allowed, how many times do you expect to see ${[...sym].map((c) => (c === 'H' ? 'heads' : 'tails')).join(' then ')} in consecutive flips?`, ans, [`There are $${n} - ${k - 1} = ${n - k + 1}$ places where the pattern could start.`, `At any one place it appears with probability $${T(each)}$.`, `Neighbouring places share flips, so they are dependent. The mean of a sum does not care: $${n - k + 1} \\times ${T(each)} = ${T(ans)}$.`], { data: { n, sym, p: val(p) } });
  }],
  [1600, 100, (r) => {
    const n = int(r, 4, 12), m = int(r, 3, 9), kind = pick(r, ['empty', 'single', 'pairs', 'table', 'line', 'fixed']), who = pick(r, NAMES), N = int(r, 5, 40);
    if (kind === 'empty' || kind === 'single') { const b = int(r, 2, 8), k = int(r, 2, b > 6 ? 4 : 5), e = kind === 'empty' ? mul(b, pow(Q(b - 1, b), k)) : mul(k, pow(Q(b - 1, b), k - 1)), place = pick(r, [['jobs', 'servers'], ['letters', 'boxes'], ['keys', 'slots'], ['visitors', 'rooms'], ['drops', 'cells'], ['darts', 'sectors'], ['calls', 'operators'], ['seeds', 'pots'], ['packets', 'routes'], ['tourists', 'hostels']]); return exact(`${k} ${place[0]} are each sent to one of ${b} ${place[1]} at random, independently. What is the expected number of ${place[1]} that receive ${kind === 'empty' ? 'nothing' : 'exactly one'}?`, e, [`Give each of the ${b} ${place[1]} an indicator: 1 if it receives ${kind === 'empty' ? 'nothing' : 'exactly one'}.`, kind === 'empty' ? `One particular place is missed by all ${k} with probability $\\left(${T(Q(b - 1, b))}\\right)^{${k}}$.` : `For one particular place, choose which of the ${k} lands there, and let the rest miss: $${k} \\cdot \\frac{1}{${b}}\\left(${T(Q(b - 1, b))}\\right)^{${k - 1}}$.`, `Multiply by ${b}: $${T(e)}$. The places are dependent, but only their separate chances are added.`], { data: { kind, b, k } }, 99999); }
    if (kind === 'pairs') { const d = pick(r, [int(r, 6, 60), 100, 365]), k = int(r, 4, 40), e = Q(choose(k, 2), d); return exact(`${k} ${who} each have an equally likely, independent lucky number from 1 to ${d}. What is the expected number of pairs of ${who} with the same lucky number?`, e, [`There are $\\binom{${k}}{2} = ${choose(k, 2)}$ pairs. Give each an indicator.`, `Any one pair agrees with probability $\\frac{1}{${d}}$.`, `$${choose(k, 2)} \\times \\frac{1}{${d}} = ${T(e)}$. Pairs, not people, are what grows fast: this is the birthday surprise in one line.`], { data: { kind, k, d } }); }
    if (kind === 'table') { const k = int(r, 3, 30), e = Q(2 * k, 2 * k - 1); if (r() < 0.6) return null; return exact(`${k} couples sit down at random around a round table with ${2 * k} seats. What is the expected number of couples sitting side by side?`, e, [`Give each couple an indicator.`, `Seat one partner anywhere. The other is equally likely to be in any of the ${2 * k - 1} remaining seats, and 2 of them are next door.`, `$${k} \\times \\frac{2}{${2 * k - 1}} = ${T(e)}$, barely above 1 for any number of couples.`], { data: { kind, k } }); }
    if (kind === 'line') { const g = int(r, 3, 20), b = int(r, 3, 20), e = Q(2 * g * b, g + b); return exact(`${g} girls and ${b} boys stand in a line in random order. What is the expected number of places where a girl and a boy stand next to each other?`, e, [`There are ${g + b - 1} neighbouring pairs of places. Give each an indicator.`, `One pair of places holds a girl and a boy, in some order, with probability $2 \\times \\frac{${g}}{${g + b}} \\times \\frac{${b}}{${g + b - 1}}$.`, `Multiply by ${g + b - 1}: $\\frac{2 \\times ${g} \\times ${b}}{${g + b}} = ${T(e)}$.`], { data: { kind, g, b } }); }
    const k = int(r, 3, N), e = Q(k, N); return exact(`${N} numbered lockers are opened by ${N} numbered keys handed out in random order, one per locker. Only lockers 1 to ${k} matter to you. How many of those do you expect to have been given their own key?`, e, [`Give each of the ${k} lockers an indicator.`, `The key at any one locker is equally likely to be any of the ${N}, so each indicator has mean $\\frac{1}{${N}}$.`, `$${k} \\times \\frac{1}{${N}} = ${T(e)}$. With all ${N} lockers it would be exactly 1, whatever ${N} is.`], { data: { kind, N, k } });
  }],
  [1850, 130, (r) => {
    const kind = pick(r, ['peaks', 'runs', 'runs', 'records', 'compare', 'compare', 'inversions']), n = int(r, 5, 160);
    if (kind === 'peaks') { const w = pick(r, [3, 5]), e = Q(n - w + 1, w); if (n < 8) return null; return exact(`${n} different numbers are in random order. Call a number a peak if it is larger than the ${w === 3 ? 'one' : 'two'} on each side of it (it must have ${w === 3 ? 'one' : 'two'} on each side). What is the expected number of peaks?`, e, [`${n - w + 1} positions have enough neighbours.`, `Look at a position with its neighbours: ${w} numbers, in random order. The largest is equally likely to be at any of the ${w} places, so it is in the middle with probability $\\frac{1}{${w}}$.`, `$${n - w + 1} \\times \\frac{1}{${w}} = ${T(e)}$. Symmetry gave the probability, and linearity did the rest.`], { data: { kind, n, w } }); }
    if (kind === 'runs') { const b = pick(r, [2, 3, 4, 5]), a = int(r, 1, b - 1), p = Q(a, b), e = add(1, mul(n - 1, 2, p, sub(1, p))); return exact(`A coin that lands heads with probability $${T(p)}$ is flipped ${n} times. A run is a stretch of equal results as long as possible, so HHTHH has 3 runs. What is the expected number of runs?`, e, ['Counting runs directly is awkward. Count where they start.', `Flip 1 always starts a run. Any later flip starts one exactly when it differs from the flip before: probability $2 \\times ${T(p)} \\times ${T(sub(1, p))} = ${T(mul(2, p, sub(1, p)))}$.`, `$1 + ${n - 1} \\times ${T(mul(2, p, sub(1, p)))} = ${T(e)}$. The choice of what to count is the whole trick.`], { data: { kind, n, p: val(p) } }); }
    if (kind === 'records') { const m = int(r, 2, 60), k = int(r, 2, m > 20 ? 2 : 4), e = sum(range(m + 1, m + k).map((i) => Q(1, i))); return exact(`Distinct values arrive in random order. A record is a value larger than everything before it. What is the expected number of records among arrivals ${m + 1} to ${m + k}?`, e, [`Arrival $i$ is a record exactly when the largest of the first $i$ comes last among them.`, `By symmetry that has probability $\\frac1i$, however many came before.`, `$${range(m + 1, m + k).map((i) => `\\frac{1}{${i}}`).join(' + ')} = ${T(e)}$. Records thin out, which is why a long series has only about $\\ln n$ of them.`], { data: { kind, m, k } }, 199999); }
    if (kind === 'compare') { const N = int(r, 8, 40), i = int(r, 1, N - 3), j = int(r, i + 2, Math.min(N, i + 14)), e = Q(2, j - i + 1); return exact(`To sort ${N} different numbers, a program picks one of them at random, compares every other number with it, splits them into smaller and larger, and repeats on each part. What is the probability that the ${i}${ord(i)} and ${j}${ord(j)} smallest are ever compared?`, e, [`Watch only the ${j - i + 1} numbers from the ${i}${ord(i)} to the ${j}${ord(j)} smallest. They stay together until one of them is picked.`, 'If a number strictly between the two is picked first, it separates them for good and they never meet.', `They are compared exactly when one of the two is picked first among the ${j - i + 1}: $\\frac{2}{${j - i + 1}}$${e[1] === j - i + 1 ? '' : ` $= ${T(e)}$`}.`, `Adding these over all pairs gives the expected number of comparisons, about $2n\\ln n$.`], { data: { kind, N, i, j } }); }
    const g = int(r, 2, 6), e = Q(n - g, 2), k = int(r, 3, 60), E = Q(k * (k - 1), 4); return r() < 0.5 && n > g + 2 ? exact(`${n} different numbers are in random order. How many positions $i$ do you expect for which the number at $i$ is larger than the number ${g} places later?`, e, [`There are ${n - g} such pairs of positions.`, 'In each pair the larger is equally likely to be first.', `$${n - g} \\times \\frac12 = ${T(e)}$`], { data: { kind: 'gap', n, g } }) : exact(`${k} different numbers are in random order. An inversion is a pair of positions, not necessarily neighbours, with the larger number first. What is the expected number of inversions?`, E, [`There are $\\binom{${k}}{2} = ${choose(k, 2)}$ pairs of positions.`, 'Each is an inversion with probability $\\frac12$, by symmetry.', `$${T(E)}$: a random order is on average half way to being completely reversed.`], { data: { kind, k } });
  }],
];
const ord = (n) => (n % 100 > 10 && n % 100 < 14 ? 'th' : ['th', 'st', 'nd', 'rd'][n % 10] ?? 'th');

const FNS = [['X^2', (x) => Q(x * x)], ['|X|', (x) => Q(Math.abs(x))], ['(X - 1)^2', (x) => Q((x - 1) ** 2)], ['\\max(X, 0)', (x) => Q(Math.max(x, 0))], ['X^2 - X', (x) => Q(x * x - x)], ['|X - 2|', (x) => Q(Math.abs(x - 2))], ['2^X', (x) => pow(2, x)], ['X^3', (x) => Q(x ** 3)]];
const lotus = [
  [1350, 80, (r) => {
    const n = int(r, 3, 4), tot = pick(r, [5, 6, 8, 10, 12]), w = split(r, tot, n), xs = sample(r, range(-3, 4), n).sort((a, b) => a - b), [say, g] = pick(r, FNS), ans = sum(xs.map((x, i) => mul(g(x), w[i], Q(1, tot))));
    return { ...exact(`$X$ has the distribution in the table. What is $E\\left[${say}\\right]$?`, ans, ['Average the function over the values of $X$, with the probabilities of $X$. The distribution of the new quantity is not needed.', `Its values are ${list(xs.map((x) => `$${T(g(x))}$`))}.`, `Weighted: $${xs.map((x, i) => `${T(Q(w[i], tot))} \\cdot ${g(x)[0] < 0 ? `\\left(${T(g(x))}\\right)` : T(g(x))}`).join(' + ')} = ${T(ans)}$`], { data: { xs, w, tot, say } }), show: table(xs, w, tot) };
  }],
  [1600, 120, (r) => {
    const a = int(r, 1, 5), b = int(r, 1, 5), xs = range(-a, b), n = xs.length, c = int(r, 1, 6), d = int(r, 0, 9), g = (x) => c * x * x + d, name = `${c === 1 ? '' : c}x^2${d ? ` + ${d}` : ''}`, m = Q(xs.reduce((s, x) => s + g(x), 0), n), k = Math.min(a, b), v = int(r, 1, k);
    return proof(`$X$ is equally likely to be any whole number from $${-a}$ to $${b}$, and $g(x) = ${name}$. Then $E[g(X)] = \\sum_x g(x)P(X = x) = ${T(m)}$, although $g$ is not one-to-one.`, [
      `Let $Y = g(X)$. By the definition of expectation, $E[Y] = \\sum_y y\\,P(Y = y)$, over the different values $y$.`,
      `$\\{Y = y\\}$ is made up of the separate events $\\{X = x\\}$ with $g(x) = y$. For example $\\{Y = ${g(v)}\\}$ consists of $X = ${-v}$ and $X = ${v}$.`,
      'So $P(Y = y)$ is the sum of $P(X = x)$ over that group, and $E[Y] = \\sum_y y \\sum_{x \\text{ in group } y} P(X = x)$.',
      'Inside a group every $x$ has $g(x) = y$, so $y$ can be taken inside and written as $g(x)$.',
      'Every $x$ is in exactly one group, so the double sum runs once over each $x$: it is $\\sum_x g(x)P(X = x)$.',
      `Each $P(X = x)$ is $\\frac{1}{${n}}$, so that last sum is $\\frac{1}{${n}}(${xs.map(g).join(' + ')}) = \\frac{${xs.reduce((s, x) => s + g(x), 0)}}{${n}}${T(m) === `\\frac{${xs.reduce((s, x) => s + g(x), 0)}}{${n}}` ? '' : ` = ${T(m)}`}$.`,
    ], ['Start from the definition for $Y$, split its probabilities by $x$, then regroup.', 'Values of $x$ that share a value of $g$ are handled by the grouping. That is the only place where one-to-one could have mattered.'], { data: { a, b, c, d } });
  }],
];

const layers = [
  [1350, 75],
  [1650, 110, (r) => {
    const n = int(r, 4, 5), tot = pick(r, [12, 15, 20, 24, 30]), cuts = sample(r, range(1, tot - 1), n - 1).sort((a, b) => b - a), tail = [tot, ...cuts], e2 = Q(tail.reduce((s, t, i) => s + (2 * i + 1) * t, 0), tot), m = Q(tail.reduce((a, b) => a + b), tot), v = sub(e2, mul(m, m));
    return { ...exact(`$X$ is a whole number from 1 to ${n}, with $P(X \\ge k)$ in the table. What is $E[X^2]$?`, e2, ['Going from $k - 1$ to $k$ raises the square by $k^2 - (k-1)^2 = 2k - 1$.', 'So $X^2$ is the sum of $2k - 1$ over the levels $k$ that $X$ reaches, and $E[X^2] = \\sum_k (2k - 1)P(X \\ge k)$.', `$${tail.map((t, i) => `${2 * i + 1} \\cdot ${T(Q(t, tot))}`).join(' + ')} = ${T(e2)}$`, `The same idea works for any function that starts at 0: add up its steps, weighted by the tails.`], { data: { tail, tot } }), show: { table: { head: ['$k$', '$P(X \\ge k)$'], rows: tail.map((t, i) => [String(i + 1), `$${T(Q(t, tot))}$`]) } } };
  }],
  [1900, 130, (r) => {
    const p = chance(r, [2, 3, 4, 5, 6]), q = sub(1, p), c = int(r, 2, 5), rate = int(r, 1, 9) * 10, capd = r() < 0.5, e = capd ? div(sub(1, pow(q, c)), p) : div(pow(q, c), p), ans = mul(rate, e), who = pick(r, [['A repair', 'visit'], ['A repair', 'day'], ['A search', 'day'], ['A tow', 'hour'], ['A hire', 'week'], ['A course', 'session']]);
    return exact(`${who[0]} takes $X$ ${who[1]}s, where $P(X \\ge k) = \\left(${T(q)}\\right)^{k-1}$ for $k = 1, 2, \\dots$ Each ${who[1]} costs £${rate}. An insurer pays for ${capd ? `at most the first ${c} ${who[1]}s` : `every ${who[1]} after the first ${c}`}. What does the insurer expect to pay, in pounds?`, ans, [`The number of ${who[1]}s paid for is ${capd ? `$\\min(X, ${c})$` : `$\\max(X - ${c}, 0)$`}. Count it level by level.`, `${capd ? `It reaches level $k$, for $k \\le ${c}$,` : `It includes ${who[1]} number $k$, for $k > ${c}$,`} exactly when $X \\ge k$.`, `So its mean is $${capd ? `\\sum_{k=1}^{${c}}` : `\\sum_{k > ${c}}`}\\left(${T(q)}\\right)^{k-1} = ${T(e)}$.`, `Times £${rate}: $${T(ans)}$. Tail sums cut a payment into slices, which is how insurance layers are priced.`], { data: { q: val(q), c, rate, capd } }, 99999);
  }],
];

const doubling = [
  [1500, 90],
  [1750, 110],
  [1950, 120, (r) => {
    const w = int(r, 2, 5), b = int(r, 2, 12), m = int(r, 1, 30), e = m * b ** w; if (e > 60000) return null; const back = r() < 0.4 && w < 5;
    if (back) return num(`Tries succeed independently with probability $p$. If the first success is at try $n$, the prize is £$${m === 1 ? '' : `${m} \\times `}${b}^n$. A player who values money by its logarithm finds the game exactly as good as £${e} for certain. What is $\\dfrac1p$?`, w, [`The player compares $E[\\ln(\\text{prize})]$ with $\\ln ${e}$.`, `$\\ln(\\text{prize}) = ${m === 1 ? '' : `\\ln ${m} + `}n\\ln ${b}$, whose mean is $${m === 1 ? '' : `\\ln ${m} + `}\\frac1p \\ln ${b}$.`, `So $${m === 1 ? '' : `${m} \\times `}${b}^{1/p} = ${e}$, and $\\frac1p = ${w}$.`], { data: { w, b, m, e } });
    return num(`Tries succeed independently with probability $\\frac{1}{${w}}$. If the first success is at try $n$, the prize is £$${m === 1 ? '' : `${m} \\times `}${b}^n$. A player values money by its logarithm. Which certain sum, in pounds, is worth exactly as much to them as the game?`, e, [`Average the value, not the money: $E[\\ln(\\text{prize})]$.`, `$\\ln(\\text{prize}) = ${m === 1 ? '' : `\\ln ${m} + `}n\\ln ${b}$, and the mean of $n$ is ${w}.`, `So the average value is $${m === 1 ? '' : `\\ln ${m} + `}${w}\\ln ${b} = \\ln ${e}$.`, `The game is worth a sure £${e}${b * (w - 1) >= w ? ', although its expected prize is infinite' : ''}. This was Bernoulli’s way out of the paradox.`], { data: { w, b, m, e } });
  }],
];

export default [
  S('balance-point', 'The mean as a balance point', balance, 8),
  S('sums-not-products', 'Averages of sums and of products', dependence, '8.1'),
  S('expected-counts', 'Counting with indicators', count, '8.1'),
  S('average-of-function', 'Averaging a function of X', lotus, 8),
  S('mean-by-layers', 'Means built from tails', layers, '8.2'),
  S('doubling-games', 'When the average misleads', doubling, '8.3'),
];
