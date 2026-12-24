// Chapter 6, second pass: the function behind a random variable, what a CDF must do, indicator algebra,
// gathering masses under a transformation, and an envelope puzzle settled by writing down a real distribution.
import { int, pick, sample, round } from '../kit.js';
import { Q, T, val, mul, add, sub, range, nums, exact, truths, proof, faulty, S } from './tools.js';

const d2 = (x) => String(round(x, 2)), d4 = (x) => String(round(x, 4));

// ---------- Two readings of one die with n faces. [description of Y, rule]
const SECOND = [(n) => [`$Y(\\omega) = ${n + 1} - \\omega$`, (w) => n + 1 - w, 'flip'], (n) => ['$Y(\\omega) = \\omega + 1$, except that the top face gives 1', (w) => (w % n) + 1, 'next'], () => ['$Y(\\omega) = \\omega + 1$ if $\\omega$ is odd, and $\\omega - 1$ if it is even', (w) => (w % 2 ? w + 1 : w - 1), 'swap'], () => ['$Y(\\omega) = \\lceil \\omega / 2 \\rceil$, half of $\\omega$ rounded up', (w) => Math.ceil(w / 2), 'halve'], (n) => [`$Y(\\omega) = \\omega + ${n / 2}$ for the lower half of the faces and $\\omega - ${n / 2}$ for the upper half`, (w) => (w <= n / 2 ? w + n / 2 : w - n / 2), 'half']];

// ---------- Candidate distribution functions. [id, statement(params), ok?, why]
const CDFS = [
  (r) => { const a = int(r, 0, 4), b = a + int(r, 1, 5); return ['ramp', [a, b], `0 for $x < ${a}$, then $\\frac{x - ${a}}{${b - a}}$ up to $x = ${b}$, then 1`.replace('x - 0', 'x').replace('\\frac{x}{1}', 'x'), true, 'It climbs from 0 to 1 without ever falling, and has no jumps at all.']; },
  (r) => { const k = int(r, 1, 6); return ['expo', [k], `0 for $x < 0$, and $1 - e^{-${k === 1 ? '' : k}x}$ for $x \\ge 0$`, true, 'It starts at 0, rises, and tends to 1.']; },
  (r) => { const k = int(r, 1, 6); return ['expoAll', [k], `$1 - e^{-${k === 1 ? '' : k}x}$ for every real $x$`, false, 'For negative $x$ it is below 0, and it tends to $-\\infty$ on the left instead of 0.']; },
  (r) => { const a = int(r, 0, 3), b = a + int(r, 1, 3), c = b + int(r, 1, 3), hi = int(r, 5, 8) / 10, lo = hi - int(r, 1, 3) / 10; return ['drop', [a, b, c, hi, lo], `0 for $x < ${a}$, then ${hi} up to $x < ${b}$, then ${d2(lo)} up to $x < ${c}$, then 1`, false, `It falls from ${hi} to ${d2(lo)} at $x = ${b}$. A running total of probability can never go down.`]; },
  () => ['arctan', [], '$\\frac12 + \\frac{1}{\\pi}\\arctan x$ for every real $x$', true, 'It rises from 0 on the far left to 1 on the far right and is continuous.'],
  (r) => { const a = int(r, 1, 9); return ['leftStep', [a], `0 for $x \\le ${a}$, and 1 for $x > ${a}$`, false, `It is not right-continuous at ${a}: just to the right it is 1, but at ${a} itself it is 0. With $\\le$ in the definition, a jump is reached at the point, not after it.`]; },
  (r) => { const a = int(r, 1, 9); return ['rightStep', [a], `0 for $x < ${a}$, and 1 for $x \\ge ${a}$`, true, `It is the CDF of a variable that always equals ${a}.`]; },
  (r) => { const top = int(r, 5, 9) / 10, a = int(r, 0, 4); return ['short', [a, top], `0 for $x < ${a}$, and ${top} for $x \\ge ${a}$`, false, `It never gets above ${top}, so it does not tend to 1: some probability is missing.`]; },
  () => ['logistic', [], '$\\dfrac{e^x}{1 + e^x}$ for every real $x$', true, 'It rises from 0 to 1 and is continuous.'],
  (r) => { const a = int(r, 1, 5); return ['clip', [a], `0 for $x < -${a}$, then $\\frac{x}{${a}}$ up to $x = ${a}$, then 1`.replace('\\frac{x}{1}', 'x'), false, `Between $-${a}$ and 0 it is negative, and a probability cannot be.`]; },
  (r) => { const a = int(r, 1, 5); return ['half', [a], `0 for $x < -${a}$, then $\\frac{x + ${a}}{${2 * a}}$ up to $x = ${a}$, then 1`, true, 'It climbs steadily from 0 to 1.']; },
  (r) => { const a = int(r, 1, 6); return ['pareto', [a], `0 for $x < ${a}$, and $1 - \\frac{${a}}{x}$ for $x \\ge ${a}$`, true, `It starts at 0 when $x = ${a}$ and rises towards 1.`]; },
  (r) => { const a = int(r, 2, 6); return ['paretoBad', [a], `0 for $x \\le 0$, and $1 - \\frac{${a}}{x}$ for $x > 0$`, false, `For $x$ between 0 and ${a} it is negative.`]; },
  () => ['sine', [], '0 for $x < 0$, then $\\sin x$ up to $x = \\pi$, then 1', false, 'It rises to 1 at $\\frac{\\pi}{2}$ and then falls back towards 0 before jumping to 1: not monotone.'],
  (r) => { const p = int(r, 1, 9) / 10, a = int(r, 0, 3), b = a + int(r, 1, 4); return ['stairs', [a, b, p], `0 for $x < ${a}$, then ${p} up to $x < ${b}$, then 1 from $x = ${b}$ on`, true, `It is the staircase of a variable that is ${a} with probability ${p} and ${b} otherwise.`]; },
];

// ---------- Indicator identities. a and b stand for the indicators of A and B. [id, statement(A, B), true?, why]
const I = (x) => `\\mathbf{1}_{${x}}`;
const INDS = [
  ['minus', (A, B) => `$${I(`${A} \\setminus ${B}`)} = ${I(A)} - ${I(A)}${I(B)}$`, true, 'On an outcome in both, the right side is $1 - 1 = 0$; in the first only, $1 - 0 = 1$; otherwise 0.'],
  ['unionBare', (A, B) => `$${I(`${A} \\cup ${B}`)} = ${I(A)} + ${I(B)}$`, false, 'On an outcome in both events the right side is 2. The overlap must be taken off once.'],
  ['unionMax', (A, B) => `$${I(`${A} \\cup ${B}`)} = \\max(${I(A)}, ${I(B)})$`, true, 'The larger of the two is 1 exactly when at least one is.'],
  ['sym', (A, B) => `The indicator of "exactly one of $${A}$, $${B}$" is $(${I(A)} - ${I(B)})^2$`, true, 'The difference is $\\pm 1$ when exactly one occurs and 0 otherwise; squaring removes the sign.'],
  ['unionProd', (A, B) => `$${I(`${A} \\cup ${B}`)} = 1 - (1 - ${I(A)})(1 - ${I(B)})$`, true, 'The product is the indicator of "neither", by the rules for complement and intersection.'],
  ['interMin', (A, B) => `$${I(`${A} \\cap ${B}`)} = \\min(${I(A)}, ${I(B)})$`, true, 'The smaller of the two is 1 exactly when both are. It equals the product.'],
  ['neither', (A, B) => `$${I(`${A}^c \\cap ${B}^c`)} = 1 - ${I(A)} - ${I(B)}$`, false, 'On an outcome in both events the right side is $-1$. The product $(1 - \\mathbf{1})(1 - \\mathbf{1})$ has one more term.'],
  ['square', (A) => `$(${I(A)})^2 = ${I(A)}$`, true, '$0^2 = 0$ and $1^2 = 1$.'],
  ['exactlyOne', (A, B) => `The indicator of "exactly one of $${A}$, $${B}$" is $${I(A)} + ${I(B)} - ${I(A)}${I(B)}$`, false, 'That is the indicator of "at least one". For exactly one, the overlap must come off twice.'],
  ['interSum', (A, B) => `$${I(`${A} \\cap ${B}`)} = ${I(A)} + ${I(B)} - 1$`, false, 'On an outcome in neither event the right side is $-1$.'],
  ['count', (A, B) => `$${I(A)} + ${I(B)}$ is the number of the two events that occur`, true, 'Each indicator adds 1 for its own event: counting is adding indicators.'],
  ['compProd', (A, B) => `$${I(`${A}^c`)}\\,${I(B)} = ${I(B)} - ${I(`${A} \\cap ${B}`)}$`, true, (A, B) => `Multiply out $(1 - ${I(A)})${I(B)}$.`],
  ['diffAbs', (A, B) => `$|${I(A)} - ${I(B)}| = ${I(A)} + ${I(B)} - 2\\,${I(A)}${I(B)}$`, true, 'Both sides are 1 when exactly one event occurs and 0 otherwise.'],
  ['subset', (A, B) => `If $${A} \\subseteq ${B}$ then $${I(A)}${I(B)} = ${I(B)}$`, false, 'The product is the indicator of the intersection, which here is the smaller event, not the larger.'],
];

export default [
  S('rv-as-function', 'The device, not the reading', [
    [1250, 80, (r) => {
      const n = pick(r, [4, 6, 8, 10, 12, 20]), [say, f, kind] = pick(r, SECOND)(n), W = range(1, n), k = f(int(r, 1, n)), at = W.filter((w) => f(w) === k), onto = W.every((v) => W.some((w) => f(w) === v)), off = W.find((w) => f(w) !== w), same = W.filter((w) => f(w) === w).length, sums = new Set(W.map((w) => w + f(w))), bigger = W.filter((w) => w > f(w)).length, t = int(r, 3, 2 * n - 1), atSum = W.filter((w) => w + f(w) === t).length, guess = pick(r, [atSum, atSum, atSum + 1, atSum + 2].filter((x) => x <= n));
      const items = sample(r, [
        ['$X$ and $Y$ have the same distribution', onto, onto ? `$Y$ sends the ${n} faces to the ${n} values $1, \\dots, ${n}$, each once, so each value still has probability $\\frac{1}{${n}}$.` : `$Y$ only takes the values from 1 to ${n / 2}, each from two faces, so each has probability $\\frac{2}{${n}}$.`],
        ['$X$ and $Y$ are the same random variable', false, `As functions they differ: for instance $Y(${off}) = ${f(off)}$. ${onto ? 'Sharing a distribution is much weaker than being equal.' : ''}`],
        [`$P(X = Y) = ${same ? '0' : T(Q(1, n))}$`, false, `They agree on ${same} of the ${n} outcomes, so $P(X = Y) = ${T(Q(same, n))}$.`],
        [`$P(X = Y) = ${T(Q(same, n))}$`, true, `They agree on ${same} of the ${n} outcomes.`],
        ['$X + Y$ always takes the same value', sums.size === 1, sums.size === 1 ? `Every outcome gives $\\omega + (${n + 1} - \\omega) = ${n + 1}$: two variables with spread, whose sum has none.` : `For instance $\\omega = 1$ gives ${1 + f(1)} and $\\omega = ${n}$ gives ${n + f(n)}.`],
        [`$P(X > Y) = \\frac12$`, bigger * 2 === n, `$X > Y$ on ${bigger} of the ${n} outcomes.`],
        [`The event $\\{Y = ${k}\\}$ contains exactly one outcome`, at.length === 1, `It is the set of faces that $Y$ reads as ${k}: $\\{${at.join(', ')}\\}$.`],
        [`The event $\\{X + Y = ${t}\\}$ contains ${guess} outcome${guess === 1 ? '' : 's'}`, guess === atSum, `List them: it contains ${atSum}.`],
      ], 4);
      return truths(r, `A fair die with faces $1, \\dots, ${n}$ is rolled once, giving the outcome $\\omega$. Let $X(\\omega) = \\omega$, and let ${say}. Which statements are true?`, items, { data: { n, kind } });
    }],
  ], 6),
  S('cdf-or-not', 'What a distribution function must do', [
    [1500, 100, (r) => { const items = sample(r, CDFS, 4).map((f) => f(r)); return truths(r, 'Which of these could be the function $F(x) = P(X \\le x)$ of some random variable?', items.map(([, , say, ok, why]) => [say, ok, why]), { head: '$F(x)$', yes: 'can be', no: 'cannot', data: { fs: items.map((x) => [x[0], x[1]]) } }); }],
    [1650, 100, (r) => {
      const n = int(r, 4, 6), xs = sample(r, range(-3, 12), n).sort((a, b) => a - b), w = range(1, n).map(() => int(r, 1, 6)), tot = w.reduce((a, b) => a + b), F = w.map((_, i) => Q(w.slice(0, i + 1).reduce((a, b) => a + b), tot)), i = int(r, 0, n - 2), j = int(r, i + 1, n - 1), kind = pick(r, ['oc', 'cc', 'oo', 'co']), lo = kind[0] === 'c' ? i : i + 1, hi = kind[1] === 'c' ? j : j - 1, ans = Q(w.slice(lo, hi + 1).reduce((a, b) => a + b, 0), tot); if (ans[0] === 0) return null;
      const L = kind[0] === 'c' ? '\\le' : '<', R = kind[1] === 'c' ? '\\le' : '<';
      return { ...exact(`$X$ takes only the values in the table, which gives $F(x) = P(X \\le x)$ at each. What is $P(${xs[i]} ${L} X ${R} ${xs[j]})$?`, ans, [`$F$ counts everything up to and including its argument, so each endpoint needs care.`, `Upper end: ${kind[1] === 'c' ? `${xs[j]} is included, so use $F(${xs[j]}) = ${T(F[j])}$` : `${xs[j]} is excluded, so stop at the value before it: $F(${xs[j - 1]}) = ${T(F[j - 1])}$`}.`, `Lower end: ${kind[0] === 'c' ? `${xs[i]} is included, so subtract only what lies strictly below it: ${i ? `$F(${xs[i - 1]}) = ${T(F[i - 1])}$` : '0'}` : `${xs[i]} is excluded, so subtract $F(${xs[i]}) = ${T(F[i])}$`}.`, `$${T(ans)}$. Each jump of $F$ is the mass at that point, so moving an endpoint across a jump changes the answer.`], { data: { xs, w, i, j, kind } }), show: { table: { head: ['$x$', '$F(x)$'], rows: xs.map((x, k) => [String(x), `$${T(F[k])}$`]) } } };
    }],
  ], '6.2'),
  S('indicator-algebra', 'Logic turned into arithmetic', [
    [1450, 80, (r) => { const ev = sample(r, ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'], 2), items = sample(r, INDS, 4); return truths(r, `$${I(ev[0])}$ is the random variable that is 1 on outcomes in $${ev[0]}$ and 0 elsewhere, and likewise for $${ev[1]}$. Which of these hold on every outcome?`, items.map(([, say, ok, why]) => [say(...ev), ok, typeof why === 'function' ? why(...ev) : why]), { yes: 'always holds', no: 'can fail', data: { ids: items.map((x) => x[0]) } }); }],
    [1700, 110, (r) => {
      const p = range(1, 3).map(() => int(r, 2, 12) * 5), pair = [int(r, 1, Math.min(p[0], p[1]) / 5 - 1) * 5, int(r, 1, Math.min(p[0], p[2]) / 5 - 1) * 5, int(r, 1, Math.min(p[1], p[2]) / 5 - 1) * 5], tri = int(r, 0, Math.min(...pair) / 5) * 5 - pick(r, [0, 0, 1, 2]), u = p[0] + p[1] + p[2] - pair[0] - pair[1] - pair[2] + tri; if (tri < 0 || u > 100 || pair.some((x) => x <= 0)) return null;
      const only = [p[0] - pair[0] - pair[1] + tri, p[1] - pair[0] - pair[2] + tri, p[2] - pair[1] - pair[2] + tri]; if (only.some((x) => x < 0) || pair.some((x) => x < tri)) return null;
      return proof(`$P(A) = ${d2(p[0] / 100)}$, $P(B) = ${d2(p[1] / 100)}$, $P(C) = ${d2(p[2] / 100)}$; the pairs $AB$, $AC$, $BC$ have probabilities ${d2(pair[0] / 100)}, ${d2(pair[1] / 100)}, ${d2(pair[2] / 100)}; all three together, ${d2(tri / 100)}. Then $P(A \\cup B \\cup C) = ${d2(u / 100)}$.`, ['An outcome is in none of the three events exactly when $(1 - \\mathbf{1}_A)(1 - \\mathbf{1}_B)(1 - \\mathbf{1}_C) = 1$.', 'So the indicator of the union is 1 minus that product.', 'Multiplying out: the three single indicators, minus the three products of two, plus the product of all three.', 'A product of indicators is the indicator of the intersection, and the average value of an indicator is the probability of its event. Average both sides.', `That gives $${d2((p[0] + p[1] + p[2]) / 100)} - ${d2((pair[0] + pair[1] + pair[2]) / 100)} + ${d2(tri / 100)} = ${d2(u / 100)}$.`], ['Inclusion and exclusion is nothing more than multiplying out a product, then averaging term by term.', 'No picture is needed, and the same lines work for any number of events.'], { data: { p, pair, tri, u } });
    }],
  ]),
  S('gathering-masses', 'When a transformation merges values', [
    [1550, 90, (r) => {
      const a = int(r, 2, 9), b = int(r, 2, 9), c = int(r, -3, 4), kind = pick(r, ['sq', 'abs', 'quad']), xs = range(-a, b), g = kind === 'abs' ? (x) => Math.abs(x - c) : kind === 'sq' ? (x) => (x - c) ** 2 : (x) => x * x - 2 * c * x, by = new Map(); xs.forEach((x) => by.set(g(x), (by.get(g(x)) ?? 0) + 1)); const most = Math.max(...by.values()), single = [...by.values()].filter((v) => v === 1).length;
      const form = kind === 'abs' ? `|X ${c < 0 ? '+' : '-'} ${Math.abs(c)}|` : kind === 'sq' ? `(X ${c < 0 ? '+' : '-'} ${Math.abs(c)})^2` : `X^2 ${c < 0 ? '+' : '-'} ${2 * Math.abs(c)}X`; if (c === 0) return null;
      return nums(`$X$ is equally likely to be any whole number from $${-a}$ to $${b}$. Let $Y = ${form}$. How many different values can $Y$ take, and how many of them have probability exactly $\\frac{1}{${xs.length}}$?`, [['Values of Y', by.size], [`With probability 1/${xs.length}`, single]], [`${kind === 'quad' ? `Complete the square: $Y = (X ${c < 0 ? '+' : '-'} ${Math.abs(c)})^2 - ${c * c}$. ` : ''}$Y$ depends only on how far $X$ is from ${c}, so two values of $X$ at the same distance on either side merge.`, Math.min(c + a, b - c) < 1 ? `Here all values of $X$ lie on one side of ${c}${c === b || c === -a ? ' or at it' : ''}, so no two are at the same distance and nothing merges.` : `The distances to the left run up to ${c + a} and to the right up to ${b - c}. Distances up to ${Math.min(c + a, b - c)} occur on both sides (except distance 0, which occurs once).`, single === by.size ? `So $Y$ takes ${by.size} values, and each keeps mass $\\frac{1}{${xs.length}}$.` : `So $Y$ takes ${by.size} values. A value reached from one side only keeps mass $\\frac{1}{${xs.length}}$: there are ${single} of those; the rest have $\\frac{2}{${xs.length}}$.`, `Check: $${single} \\times 1 + ${by.size - single} \\times 2 = ${xs.length}$ outcomes, so the masses add to 1.`], { data: { a, b, c, kind } });
    }],
    [1700, 120, (r) => {
      const a = int(r, 2, 5), w = range(-a, a).map(() => int(r, 1, 6)), tot = w.reduce((x, y) => x + y), k = int(r, 1, a), pk = w[a + k], mk = w[a - k], right = Q(pk + mk, tot), head = `$X$ takes the whole-number values from $${-a}$ to $${a}$ with $P(X = x)$ in the table. Let $Y = X^2$.`; if (pk === mk) return null;
      const show = { table: { head: ['$x$', ...range(-a, a).map(String)], rows: [['$P(X = x)$', ...w.map((v) => `$${T(Q(v, tot))}$`)]] } };
      const f = faulty(r, [
        { bad: -1, claim: `${head} Then $P(Y = ${k * k}) = ${T(right)}$.`, lines: [`$Y = ${k * k}$ happens exactly when $X^2 = ${k * k}$.`, `That is when $X = ${k}$ or $X = ${-k}$: two different outcomes for $X$, which cannot both happen.`, `So $P(Y = ${k * k}) = P(X = ${k}) + P(X = ${-k}) = ${T(Q(pk, tot))} + ${T(Q(mk, tot))} = ${T(right)}$.`], steps: ['Find every value that the transformation sends to the target, and add their masses.'], says: [null, ['roots', 2], ['pY', val(right)]] },
        { bad: 1, claim: `${head} Then $P(Y = ${k * k}) = ${T(Q(pk, tot))}$.`, lines: [`$Y = ${k * k}$ happens exactly when $X^2 = ${k * k}$.`, `Taking the square root, that is when $X = ${k}$.`, `So $P(Y = ${k * k}) = P(X = ${k}) = ${T(Q(pk, tot))}$.`], why: `Squaring is not one-to-one: $X = ${-k}$ also gives $Y = ${k * k}$. Its mass has been dropped, and the masses of $Y$ would no longer add to 1.`, fix: `$${T(Q(pk, tot))} + ${T(Q(mk, tot))} = ${T(right)}$`, says: [null, ['roots', 1], ['pY', pk / tot]] },
        { bad: 2, claim: `${head} Then $P(Y = ${k * k}) = ${T(Q(2 * pk, tot))}$.`, lines: [`$Y = ${k * k}$ happens exactly when $X^2 = ${k * k}$.`, `That is when $X = ${k}$ or $X = ${-k}$: two different outcomes for $X$, which cannot both happen.`, `By symmetry the two have the same probability, so $P(Y = ${k * k}) = 2 \\times ${T(Q(pk, tot))} = ${T(Q(2 * pk, tot))}$.`], why: `Squaring is symmetric, but this distribution is not: $P(X = ${-k}) = ${T(Q(mk, tot))}$, not $${T(Q(pk, tot))}$. Each mass must be read from the table.`, fix: `$${T(Q(pk, tot))} + ${T(Q(mk, tot))} = ${T(right)}$`, says: [null, ['roots', 2], ['pY', (2 * pk) / tot]] },
      ], ['The events $X = k$ and $X = -k$ overlap, so their probabilities cannot be added.', 'A function of a random variable is not a random variable.', 'The probabilities in the table do not add to 1.', 'Squaring changes the probabilities of the outcomes themselves.'], { data: { a, w, k } });
      return { ...f, show };
    }],
  ], '6.1'),
  S('two-envelopes', 'A puzzle that needs a real distribution', [
    [1900, 150, (r) => {
      const b = int(r, 3, 12), a = int(r, 1, b - 1), q = Q(a, b), unit = pick(r, [1, 5, 10, 25, 50, 100]), m = int(r, 1, 6), seen = unit * 2 ** m, smaller = Q(q[0], q[0] + q[1]), other = add(mul(smaller, 2 * seen), mul(sub(1, smaller), seen / 2)), ask = pick(r, ['other', 'gain']), ans = ask === 'other' ? other : sub(other, seen); if (q[1] !== b) return null;
      return exact(`One envelope holds twice as much as the other. The smaller amount is $${unit} \\times 2^k$ pounds with probability $${T(sub(1, q))}\\left(${T(q)}\\right)^k$, for $k = 0, 1, 2, \\dots$ You pick an envelope at random and find £${seen}. ${ask === 'other' ? 'What is the expected amount in the other envelope?' : 'What is your expected gain, in pounds, from switching? (Negative for a loss.)'}`, ans, [`£${seen} is $${unit} \\times 2^{${m}}$. Either it is the smaller amount ($k = ${m}$), or it is the larger and the smaller is $k = ${m - 1}$.`, `Each has the same chance $\\frac12$ of being the one you picked, so the weights are the prior masses: $\\left(${T(q)}\\right)^{${m}}$ against $\\left(${T(q)}\\right)^{${m - 1}}$, a ratio of $${q[0]} : ${q[1]}$.`, `So yours is the smaller with probability $${T(smaller)}$, not $\\frac12$.`, `The other envelope holds on average $${T(smaller)} \\times ${2 * seen} + ${T(sub(1, smaller))} \\times ${seen / 2} = ${T(other)}$${ask === 'gain' ? `, a gain of $${T(ans)}$` : ''}.`, `"Double or half, equally likely" has no distribution behind it. With a real one, switching helps here only when the ratio $${T(q)}$ is above $\\frac12$.`], { data: { q: val(q), unit, m, ask } }, 99999);
    }],
  ]),
];
