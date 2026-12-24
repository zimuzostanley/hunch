// Chapter 11, second pass: waits that do and do not age, the gap you land in, races with several runners, stacked waits,
// beliefs about a proportion, tails too heavy to average, and how the families turn into each other.
import { int, pick, sample, shuffle, gcd, fact, round } from '../kit.js';
import { Q, T, val, add, mul, sub, div, sum, num, dp, nums, exact, claims, truths, proof, S, range, plural, cap } from './tools.js';

const R3 = (x) => round(x, 4), THING = [['A lamp', 'hours'], ['A pump', 'months'], ['A router', 'weeks'], ['A sensor', 'days'], ['A compressor', 'years'], ['A phone call', 'minutes']];

const waits = [
  [1250, 70, (r) => {
    const [what, u] = pick(r, THING), kind = pick(r, ['on', 'half', 'med']), m = int(r, 3, 40), s = int(r, 2, 60), t = int(r, 1, 2 * m);
    if (kind === 'on') return dp(`${what} lasts an exponential time with mean ${m} ${u}. It has already lasted ${s}. What is the probability that it lasts at least ${t} more?`, Math.exp(-t / m), 3, [`An exponential wait has no memory: $P(T > ${s} + ${t} \\mid T > ${s}) = P(T > ${t})$.`, `The rate is $\\frac{1}{${m}}$, so this is $e^{-${T(Q(t, m))}} \\approx ${R3(Math.exp(-t / m))}$.`, `The ${s} ${u} already past make no difference.`], { data: { kind, m, s, t } });
    if (kind === 'half') { const h = m, k = pick(r, [0.1, 0.2, 0.25, 0.3, 0.05, 0.01, 0.02, 0.4]); return dp(`Half the atoms of a substance decay in ${h} days, and each atom’s life is exponential. After how many days is a share ${k} of them left?`, (h * Math.log(1 / k)) / Math.LN2, 1, [`$P(T > t) = 2^{-t/${h}}$: each stretch of ${h} days halves what is left.`, `$2^{-t/${h}} = ${k}$ gives $t = ${h} \\times \\frac{\\ln ${R3(1 / k)}}{\\ln 2}$.`, `$t \\approx ${round((h * Math.log(1 / k)) / Math.LN2, 2)}$`], { data: { kind, h, k } }); }
    return dp(`${what} lasts an exponential time. Half of them last more than ${t} ${u}. What is the mean life, in ${u}?`, t / Math.LN2, 2, [`With mean $m$, $P(T > t) = e^{-t/m}$. At the median, $e^{-${t}/m} = \\frac12$.`, `So $m = \\frac{${t}}{\\ln 2} \\approx ${round(t / Math.LN2, 3)}$.`, 'The mean is above the median: a few very long lives pull it up.'], { data: { kind, t } });
  }],
  [1450, 100, (r) => {
    const m = int(r, 2, 20), s = int(r, 1, 30), k = int(r, 2, 6), c = int(r, 2, 6); if (s > 3 * m) return null;
    return claims(r, `$T$ is exponential with mean ${m}. Which statements are true?`, [
      ['sd', (v) => `$\\operatorname{SD}(T) = ${v}$`, m, [Q(1, m), m * m], `For an exponential the standard deviation equals the mean, ${m}. The rate is $\\frac{1}{${m}}$.`],
      ['given', (v) => `$E[T \\mid T > ${s}] = ${v}$`, m + s, [m, Math.max(m, s)], `Given $T > ${s}$, the rest is a fresh wait with mean ${m}. So the total has mean $${s} + ${m} = ${m + s}$.`],
      ['second', (v) => `$E[T^2] = ${v}$`, 2 * m * m, [m * m], `Variance plus squared mean: $${m * m} + ${m * m} = ${2 * m * m}$.`],
      ['half', `$P(T > ${m}) = \\frac12$`, false, `It is $e^{-1} \\approx 0.368$. More than half of the waits are shorter than the mean.`],
      ['pow', `$P(T > ${k * s}) = P(T > ${s})^{${k}}$`, true, `Surviving ${k * s} means surviving ${k} stretches of ${s} in a row, each a fresh start.`],
      ['lin', `$P(T > ${k * s}) = \\frac{1}{${k}}P(T > ${s})$`, false, `Survival multiplies: it is $P(T > ${s})^{${k}}$.`],
      ['scale', (v) => `$${c}T$ is exponential with rate $${v}$`, Q(1, c * m), [Q(c, m), Q(1, m)], `$P(${c}T > t) = P(T > \\frac{t}{${c}}) = e^{-t/${c * m}}$. Stretching time slows the rate.`],
      ['short', `$P(${s} < T \\le ${2 * s}) < P(T \\le ${s})$`, true, `The density falls from the start, so an earlier stretch of the same length always holds more.`],
    ], { data: { m, s, k, c } });
  }],
  [1650, 110, (r) => {
    const a = int(r, 2, 9), b = int(r, 2, 40), k = int(r, 2, 5), n = int(r, 1, 4), p = pick(r, [Q(1, 2), Q(1, 3), Q(2, 3), Q(1, 4), Q(3, 4)]), bend = (x, c) => ['cube', `$e^{-(t/${c})^{${x[1] === 1 ? x[0] : `${x[0]}/${x[1]}`}}}$`, x[0] < x[1], `The risk per unit time goes as $t^{${x[1] === 1 ? x[0] - 1 : `${x[0] - x[1]}/${x[1]}`}}$, which ${x[0] < x[1] ? 'falls. The weak ones fail early' : 'rises. It wears out'}.`, [c, x[0] / x[1]]], [low, high, any] = [pick(r, [[1, 2], [1, 3], [2, 3], [3, 4]]), pick(r, [[3, 2], [2, 1], [3, 1], [4, 3], [5, 2]]), pick(r, [[1, 2], [1, 4], [2, 5], [5, 4], [4, 1], [7, 2]])];
    const all = [
      ['exp', `$e^{-t/${b}}$`, false, 'Constant risk: old and new are the same. This is the exponential, with no memory.', [b]],
      ['pareto', `$\\left(\\frac{${a}}{${a} + t}\\right)^{${n}}$`.replace('^{1}', ''), true, `The risk per unit time is $\\frac{${n}}{${a} + t}$, which falls. Having lasted is a good sign.`, [a, n]],
      bend(low, a), bend(high, k + 1), bend(any, n + 2),
      ['line', `$1 - \\frac{t}{${b}}$ up to $t = ${b}$, then 0`, false, `The end at ${b} gets nearer, so the risk rises without limit.`, [b]],
      ['mix', `$${T(p)}e^{-t} + ${T(sub(1, p))}e^{-t/${k}}$`, true, 'A mixture of a weak kind and a strong kind. The longer one has lasted, the likelier it is the strong kind.', [val(p), k]],
      ['two', `$\\left(1 + \\frac{t}{${a}}\\right)e^{-t/${a}}$`, false, `This is a wait for the second of two events. The older it is, the likelier that the first has already happened.`, [a]],
    ], it = sample(r, all, 4);
    return truths(r, 'Each row gives $P(T > t)$ for a kind of part. For which kinds is a used part that still works better than a new one?', it.map((x) => x.slice(1, 4)), { head: '$P(T > t)$', yes: 'is such a kind', no: 'is not', data: { cases: it.map((x) => [x[0], ...x[4]]) } });
  }],
  [1800, 110, (r) => {
    if (r() < 0.5) { const a = int(r, 0, 20) / 100, b = int(r, 1, 12) / 100, s = int(r, 1, 8), t = int(r, 1, 6), H = a * t + (b * ((s + t) ** 2 - s * s)) / 2, [what, u] = pick(r, THING.slice(0, 5)); if (H > 6 || H < 0.05) return null; return dp(`${what} that has worked for $t$ ${u} fails in the next instant at a rate $h(t) = ${a ? `${a} + ` : ''}${b}t$. One has worked for ${s} ${u}. What is the probability that it works for ${t} more?`, Math.exp(-H), 3, ['Survival is lost at rate $h$ of what is left, so $P(T > t) = e^{-\\int_0^t h}$. Given survival so far, only the risk still ahead counts.', `$\\int_{${s}}^{${s + t}} h(t)\\,dt = ${round(H, 4)}$`, `$e^{-${round(H, 4)}} \\approx ${R3(Math.exp(-H))}$`, 'With $h$ constant this would not depend on the age. Here it does.'], { data: { a, b, s, t } }); }
    const n = int(r, 2, 25), c = int(r, 2, 40);
    return proof(`$T > 0$ has a continuous distribution and never ages: $g(s + t) = g(s)g(t)$, where $g(t) = P(T > t)$. Also $g(${c}) = \\frac{1}{${n}}$. Then $g(t) = ${n}^{-t/${c}}$ for all $t \\ge 0$.`, [
      `Split ${c} into $k$ equal parts. The rule gives $g\\left(\\frac{${c}}{k}\\right)^k = g(${c}) = \\frac{1}{${n}}$, so $g\\left(\\frac{${c}}{k}\\right) = ${n}^{-1/k}$.`,
      `Join $j$ of those parts: $g\\left(\\frac{${c}j}{k}\\right) = ${n}^{-j/k}$. So the formula holds at every rational multiple of ${c}.`,
      'Any other $t$ has such points just below and just above it, as close as we like.',
      `$g$ never increases, so $g(t)$ is squeezed between the values of $${n}^{-t/${c}}$ at those points.`,
      `That function is continuous, so the two sides meet, and $g(t) = ${n}^{-t/${c}}$.`,
    ], ['Not ageing forces the exponential. There is no other continuous law with this property.', 'The same steps turn any rule “adding becomes multiplying” into a power, once wild behaviour is ruled out.'], { data: { n, c } });
  }],
];

const inspect = [
  [1550, 100],
  [1750, 110, (r) => {
    const kind = pick(r, ['sd', 'class', 'size']), m = int(r, 4, 30);
    if (kind === 'sd') { const s = int(r, 1, 2 * m), w = Q(m * m + s * s, 2 * m); return exact(`Trains leave with random gaps of mean ${m} minutes. Passengers who turn up at random moments wait $${T(w)}$ minutes on average. What is the standard deviation of the gaps?`, s, ['A random moment picks a gap in proportion to its length, so the mean wait is $\\frac{E[G^2]}{2E[G]}$.', `$E[G^2] = 2 \\times ${m} \\times ${T(w)} = ${m * m + s * s}$`, `Variance: $${m * m + s * s} - ${m}^2 = ${s * s}$, so the standard deviation is ${s}.`, s === m ? 'It equals the mean, as for exponential gaps: the wait is as long as a whole mean gap.' : `The wait is $\\frac{${m}}{2}$ plus a part caused only by unevenness.`], { data: { kind, m, s, w: val(w) } }); }
    const n = int(r, 3, 4), xs = range(1, n).map(() => int(r, 1, 12) * (kind === 'class' ? 5 : 1)), N = xs.reduce((a, b) => a + b), sq = xs.reduce((a, b) => a + b * b, 0), seen = Q(sq, N), plain = Q(N, n); if (new Set(xs).size < 2) return null;
    return exact(kind === 'class' ? `A school has ${n} classes, of sizes ${xs.join(', ')}. Every pupil is asked how big their class is. By how much does the mean answer exceed the mean class size?` : `A street has ${n} homes with ${xs.join(', ')} children. Every child is asked how many children live in their home. By how much does the mean answer exceed the mean number per home?`, sub(seen, plain), [`Mean per ${kind === 'class' ? 'class' : 'home'}: $\\frac{${N}}{${n}}$`, `A ${kind === 'class' ? 'class' : 'home'} of size $x$ gives $x$ answers, each equal to $x$: mean answer $\\frac{${sq}}{${N}}$.`, `$${T(seen)} - ${T(plain)} = ${T(sub(seen, plain))}$`, 'Asking the people inside weighs each group by its size. The excess is the variance divided by the mean.'], { data: { kind, xs } });
  }],
];

const race = [
  [1500, 90],
  [1700, 100, (r) => {
    const n = int(r, 2, 8), k = int(r, 1, n), m = int(r, 2, 40), v = mul(m, sum(range(n - k + 1, n).map((j) => Q(1, j)))), [what, u, end] = pick(r, [['lamps', 'months', 'fail'], ['fuses', 'weeks', 'blow'], ['atoms', 'days', 'decay'], ['servers', 'weeks', 'crash'], ['valves', 'years', 'jam']]); if (n === k && r() < 0.3) return null;
    return exact(`${n} independent ${what} each last an exponential time with mean ${m} ${u}. They are started together. What is the mean time until ${k === n ? 'all of them' : k === 1 ? 'the first of them' : `${k} of them`} ${k === 1 ? `${end}${end === 'crash' ? 'es' : 's'}` : `have ${{ fail: 'failed', blow: 'blown', decay: 'decayed', crash: 'crashed', jam: 'jammed' }[end]}`}?`, v, [`While $j$ still work, the next failure is the first of $j$ waits: rate $\\frac{j}{${m}}$, mean $\\frac{${m}}{j}$.`, 'After each failure the others start afresh, so these stages simply add.', `Together: $${m}$ times $${range(n - k + 1, n).reverse().map((j) => `\\frac{1}{${j}}`).join(' + ')}$, which is $${T(v)}$.`.replace('\\frac{1}{1}', '1'), k === n && n > 2 ? 'The last one takes longest: a whole mean life by itself.' : 'Early failures come quickly because many are in the race.'], { data: { n, k, m } });
  }],
  [1900, 130, (r) => {
    const a = int(r, 2, 15), b = int(r, 2, 15), k = pick(r, ['time', 'last', 'first']), [who, place] = pick(r, [['clerks', 'counter'], ['nurses', 'clinic'], ['cashiers', 'till'], ['engineers', 'help desk']]), pre = `Two ${who} take exponential times to serve, with means ${a} and ${b} minutes. Both have just started with other people, and you are next in line at the ${place}.`; if (a === b) return null;
    const la = Q(1, a), lb = Q(1, b), pa = Q(b, a + b), pb = Q(a, a + b);
    if (k === 'time') return exact(`${pre} What is the mean time until you have been served, in minutes?`, Q(3 * a * b, a + b), [`The first of them is free after a mean of $1 \\div \\left(\\frac{1}{${a}} + \\frac{1}{${b}}\\right) = ${T(Q(a * b, a + b))}$.`, `The one with mean ${a} is free first with probability $${T(pa)}$, the other with $${T(pb)}$.`, `Your own service then takes a mean of $${T(pa)} \\times ${a} + ${T(pb)} \\times ${b} = ${T(Q(2 * a * b, a + b))}$.`, `Total $${T(Q(3 * a * b, a + b))}$. You more often get the quicker one, so your service is shorter than $${T(Q(a + b, 2))}$ on average.`], { data: { k, a, b } });
    if (k === 'last') return exact(`${pre} What is the probability that you are the last of the three to leave?`, mul(2, pa, pb), [`Say the one with mean ${a} is free first, probability $${T(pa)}$. You start there while the other customer, having no memory, starts afresh.`, `You leave last if the other ends first: probability $${T(pb)}$. The other case gives the same product.`, `$2 \\times ${T(pa)} \\times ${T(pb)} = ${T(mul(2, pa, pb))}$`, 'It is below one half: you tend to be with the quicker one.'], { data: { k, a, b } });
    return exact(`${pre} What is the probability that you are served by the one with mean ${a}?`, pa, [`You go to whoever is free first. Rates $\\frac{1}{${a}}$ and $\\frac{1}{${b}}$ race.`, `$\\frac{1/${a}}{1/${a} + 1/${b}} = ${T(pa)}$`, 'The winner’s share is its rate over the total rate, not its mean over the total mean.'], { data: { k, a, b } });
  }],
];

const stack = [
  [1400, 90, (r) => {
    const k = int(r, 2, 9), l = int(r, 2, 12), c = int(r, 2, 6), j = int(r, 1, 8), mean = Q(k, l);
    return claims(r, `Events come with independent exponential gaps at rate ${l} an hour. $S$ is the time of the ${['', '', 'second', 'third', 'fourth', 'fifth', 'sixth', 'seventh', 'eighth', 'ninth'][k]} event, in hours. Which statements are true?`, [
      ['mean', (v) => `$E[S] = ${v}$`, mean, [k * l, Q(l, k)], `${k} gaps of mean $\\frac{1}{${l}}$ add to $${T(mean)}$.`],
      ['var', (v) => `$\\operatorname{Var}(S) = ${v}$`, Q(k, l * l), [Q(k * k, l * l), Q(k, l)], `Independent variances add: ${k} of $\\frac{1}{${l * l}}$ each.`],
      ['mode', (v) => `The density of $S$ is highest at $${v}$`, Q(k - 1, l), [mean, 0], `The density is proportional to $t^{${k - 1}}e^{-${l}t}$. Its slope is zero at $t = \\frac{${k - 1}}{${l}}$, left of the mean.`],
      ['cv', `$S$ has a smaller ratio of standard deviation to mean than a single gap`, true, `The ratio is $\\frac{1}{\\sqrt{${k}}}$, against 1 for one gap. Adding evens things out.`],
      ['add', (v) => `The time from the start to event number ${k + j} has the distribution of $S + Y$, where $Y$ is independent with mean $${v}$`, Q(j, l), [Q(k + j, l)], `${j} more gaps are needed, with mean $${T(Q(j, l))}$. Stacks of waits at the same rate join end to end.`],
      ['tc', (v) => `${cap(['', '', 'twice', 'three times', 'four times', 'five times', 'six times'][c])} $S$ has the same distribution as the time of event number ${k} at rate $${v}$ an hour`, Q(l, c), [l * c], `Stretching time by ${c} divides the rate by ${c}. The number of events counted does not change.`],
      ['old', `Given $S > 1$, the time still to wait has the distribution of $S$`, false, `Some of the ${k} events have probably happened already. Only a single gap has no memory.`],
    ], { data: { k, l, c, j } });
  }],
  [1600, 90, (r) => {
    const n = int(r, 1, 8), b = int(r, 1, 15), k = pick(r, ['const', 'mean', 'mean', 'int', 'int', 'var', 'var']), e = b === 1 ? 'e^{-x}' : `e^{-${b}x}`, xn = n === 1 ? 'x' : `x^{${n}}`;
    if (k === 'const') return exact(`$f(x) = c\\,${xn}\\,${e}$ for $x \\ge 0$ is a density. What is $c$?`, Q(b ** (n + 1), fact(n)), [`$\\int_0^\\infty ${xn}\\,${e}\\,dx = \\frac{${n}!}{${b}^{${n + 1}}}$, from the substitution $u = ${b}x$ and $\\int_0^\\infty u^{${n}}e^{-u}\\,du = ${n}!$`.replace('u^{1}', 'u'), `So $c = ${T(Q(b ** (n + 1), fact(n)))}$.`, `It is the time of event number ${n + 1} at rate ${b}.`], { data: { k, n, b } });
    if (k === 'int') { const m = int(r, 2, 15), v = Q(m * fact(n), b ** (n + 1)); return exact(`What is $\\int_0^\\infty ${m}${xn}\\,${e}\\,dx$?`, v, [`$\\frac{${b}^{${n + 1}}}{${n}!}\\,${xn}\\,${e}$ is a gamma density, so its area is 1.`, `Turn that round: $\\int_0^\\infty ${xn}\\,${e}\\,dx = \\frac{${n}!}{${b}^{${n + 1}}}$`, `Times ${m}: $${T(v)}$`, 'Recognising a density saves integrating by parts again and again.'], { data: { k, n, b, m } }); }
    const ans = k === 'mean' ? Q(n + 1, b) : Q(n + 1, b * b), g = int(r, 2, 9), shift = r() < 0.8;
    return exact(`The density of $X$ is proportional to $${xn}\\,${e}$ for $x \\ge 0$.${shift ? ` $Y = ${g}X$.` : ''} What is ${k === 'mean' ? 'the mean' : 'the variance'} of $${shift ? 'Y' : 'X'}$?`, shift ? mul(ans, k === 'mean' ? g : g * g) : ans, [`A power times a falling exponential is a gamma density. The power ${n} means ${n + 1} stacked waits, and the exponent gives the rate, ${b}.`, `Each wait has mean $\\frac{1}{${b}}$ and variance $\\frac{1}{${b * b}}$, so $X$ has ${k === 'mean' ? 'mean' : 'variance'} $${T(ans)}$.`, ...(shift ? [`For $${g}X$, multiply by ${k === 'mean' ? g : `${g}^2`}: $${T(mul(ans, k === 'mean' ? g : g * g))}$.`] : []), 'The constant of proportionality was not needed.'], { data: { k, n, b, g: shift ? g : 1 } });
  }],
  [1750, 120, (r) => {
    const k = int(r, 2, 6), l = int(r, 1, 12), t = pick(r, [10, 15, 20, 30, 40, 45, 60, 90, 120]), m = (l * t) / 60, late = r() < 0.5, p = Math.exp(-m) * range(0, k - 1).reduce((s, j) => s + m ** j / fact(j), 0), ans = late ? p : 1 - p, who = pick(r, ['Customers', 'Emails', 'Ambulances', 'Faults', 'Taxis', 'Meteors']); if (m > 9 || m < 0.4 || ans < 0.01) return null;
    return dp(`${who} arrive with independent exponential gaps, ${l} an hour on average. What is the probability that number ${k} arrives ${late ? 'more than' : 'within'} ${t} minutes ${late ? 'after the start' : 'of the start'}?`, ans, 3, [`Number ${k} comes after ${t} minutes exactly when at most ${k - 1} have arrived by then. Turn a question about time into one about a count.`, `The count is Poisson with mean $${l} \\times \\frac{${t}}{60} = ${round(m, 4)}$.`, `$P(\\text{at most } ${k - 1})$ is $e^{-${round(m, 4)}}$ times $${range(0, k - 1).map((j) => (j === 0 ? '1' : j === 1 ? `${round(m, 4)}` : `\\frac{${round(m, 4)}^{${j}}}{${j}!}`)).join(' + ')}$, about ${R3(p)}.`, ...(late ? [] : [`$1 - ${R3(p)} = ${R3(1 - p)}$`])], { data: { k, l, t, late } });
  }],
];

const belief = [
  [1400, 90, (r) => {
    const a = int(r, 1, 24), b = int(r, 1, 24), s = a + b, m = Q(a, s), v = Q(a * b, s * s * (s + 1)), what = pick(r, ['the share of seeds that sprout', 'the chance that a visitor clicks', 'the share of voters in favour', 'the chance that a throw goes in', 'the share of parts that fail']);
    return nums(`Your belief about ${what} is a beta distribution with mean $${T(m)}$ and variance $${T(v)}$. What are its two parameters?`, [['$\\alpha$', a], ['$\\beta$', b]], [`With mean $m$ and total $s = \\alpha + \\beta$, the variance is $\\frac{m(1 - m)}{s + 1}$.`, `$m(1 - m) = ${T(mul(m, sub(1, m)))}$, so $s + 1 = ${T(mul(m, sub(1, m)))} \\div ${T(v)} = ${s + 1}$ and $s = ${s}$.`, `$\\alpha = ${T(m)} \\times ${s} = ${a}$ and $\\beta = ${b}$.`, 'The ratio sets where the belief sits, and the total sets how firm it is.'], { data: { m: val(m), v: val(v) } });
  }],
  [1550, 110, (r) => {
    const a = int(r, 1, 12), b = int(r, 1, 12), k = pick(r, ['heads', 'run', 'weight']), thing = pick(r, ['a coin lands heads', 'an email is opened', 'a serve goes in', 'a patient recovers', 'a seed sprouts']);
    if (k === 'heads') { const n = int(r, 5, 60), h = int(r, 0, n), pm = Q(a + h, a + b + n); return num(`Your belief about the probability that ${thing} starts as Beta$(${a}, ${b})$. After ${n} trials your mean for it is $${T(pm)}$. How many of the ${n} were successes?`, h, ['Successes add to the first parameter and failures to the second.', `The total is now $${a} + ${b} + ${n} = ${a + b + n}$, so the first parameter is $${T(pm)} \\times ${a + b + n} = ${a + h}$.`, `$${a + h} - ${a} = ${h}$`], { data: { k, a, b, n, pm: val(pm) } }); }
    if (k === 'run') { const [x, y] = pick(r, [[1, 2], [2, 3], [3, 4], [4, 5], [9, 10], [3, 5], [7, 10]]); let n = 0; while ((a + n) * y < x * (a + b + n)) n++; if (n < 2) return null; return num(`Your belief about the probability that ${thing} is Beta$(${a}, ${b})$. How many successes in a row are needed before your mean for it is at least $${T(Q(x, y))}$?`, n, [`After $n$ successes the belief is Beta$(${a} + n, ${b})$, with mean $\\frac{${a} + n}{${a + b} + n}$.`, `It reaches $${T(Q(x, y))}$ when ${b} is at most $${T(Q(y - x, y))}$ of the total, so the total must be at least $${T(mul(b, Q(y, y - x)))}$.`, `$n = ${n}$`, 'The larger the starting parameters, the longer it takes to change your mind.'], { data: { k, a, b, x, y } }); }
    const n = int(r, 4, 80), h = int(r, 0, n), w = Q(a + b, a + b + n), pm = Q(a + h, a + b + n);
    return exact(`Your belief about the probability that ${thing} starts as Beta$(${a}, ${b})$. Then ${h} of ${n} trials succeed. Your new mean is a weighted average of the old mean $${T(Q(a, a + b))}$ and the observed share $${T(Q(h, n))}$. What weight does the old mean get?`, w, [`The new mean is $\\frac{${a} + ${h}}{${a + b} + ${n}} = \\frac{${a + b}}{${a + b + n}} \\cdot \\frac{${a}}{${a + b}} + \\frac{${n}}{${a + b + n}} \\cdot \\frac{${h}}{${n}}$.`, `The old mean has weight $${T(w)}$, and the new mean is $${T(pm)}$.`, `The starting belief counts like ${a + b} trials you had already seen. More data drowns it.`], { data: { k, a, b, n, h } });
  }],
  [1750, 120, (r) => {
    const n = int(r, 3, 12), j = int(r, 1, n - 1), t = int(r, 1, 8) * n, k = pick(r, ['mean', 'var', 'frac', 'below']), who = pick(r, ['Customers', 'Calls', 'Orders', 'Alarms', 'Visitors']), pre = `${who} arrive with independent exponential gaps, all at the same rate.`;
    if (k === 'mean') return exact(`${pre} Number ${n} arrived exactly ${t} minutes after the start. Given that, what is the mean time at which number ${j} arrived?`, Q(j * t, n), [`The ${n} gaps are alike, and they add to ${t}. By symmetry each has mean $\\frac{${t}}{${n}}$, whatever the rate.`, `The first ${j} add to $${T(Q(j * t, n))}$ on average.`, `The fraction of the total used by the first ${j} gaps is Beta$(${j}, ${n - j})$, and it is independent of the total.`], { data: { k, n, j, t } });
    if (k === 'var') return exact(`${pre} Number ${n} arrived exactly ${t} minutes after the start. Given that, what is the variance of the time at which number ${j} arrived?`, Q(t * t * j * (n - j), n * n * (n + 1)), [`The fraction of the total used by the first ${j} of ${n} equal-rate gaps is Beta$(${j}, ${n - j})$, whatever the total.`, `Its variance is $\\frac{${j} \\times ${n - j}}{${n}^2 \\times ${n + 1}} = ${T(Q(j * (n - j), n * n * (n + 1)))}$.`, `Multiply by $${t}^2$: $${T(Q(t * t * j * (n - j), n * n * (n + 1)))}$`], { data: { k, n, j, t } });
    if (k === 'frac') return exact(`${pre} $F$ is the time of number ${j} divided by the time of number ${n}. What is $E[F^2]$?`, Q(j * (j + 1), n * (n + 1)), [`$F$ is the share of ${j} gamma steps in a total of ${n}, so it is Beta$(${j}, ${n - j})$. The rate cancels.`, `Mean $${T(Q(j, n))}$ and variance $${T(Q(j * (n - j), n * n * (n + 1)))}$.`, `$E[F^2] = \\frac{${j} \\times ${j + 1}}{${n} \\times ${n + 1}} = ${T(Q(j * (j + 1), n * (n + 1)))}$`], { data: { k, n, j } });
    const d = int(r, 2, 9), e = int(r, 1, d - 1), first = r() < 0.5, N = Math.min(n, 5), p = first ? sub(1, Q((d - e) ** (N - 1), d ** (N - 1))) : Q(e ** (N - 1), d ** (N - 1));
    return exact(`${pre} What is the probability that number ${first ? 1 : N - 1} arrives before $${T(Q(e, d))}$ of the time taken by number ${N}?`, p, [`The time of number ${first ? 1 : N - 1} over the time of number ${N} is Beta$(${first ? `1, ${N - 1}` : `${N - 1}, 1`})$.`.replace('(1, 1)', '(1, 1)'), first ? `Its density is $${N - 1}(1 - x)^{${N - 2}}$, so the chance of being above $x$ is $(1 - x)^{${N - 1}}$.` : `Its density is $${N - 1}x^{${N - 2}}$, so the chance of being below $x$ is $x^{${N - 1}}$.`, `$${T(p)}$`], { data: { k, N, first, x: e / d } }, 1e6);
  }],
];

const heavy = [
  [1450, 100, (r) => {
    const d = int(r, 1, 30), k = pick(r, ['within', 'beyond', 'band', 'back']), x = int(r, 1, 6 * d), pre = `A lamp ${d} m from a long straight wall turns at a steady speed. At a random moment when it points at the wall, the light falls at $X$ metres along the wall from the nearest point.`;
    if (k === 'back') { const deg = pick(r, [30, 45, 60, 75, 80, 85, 20, 70, 50]), v = d * Math.tan((deg * Math.PI) / 180); return dp(`${pre} What distance $x$ has $P(|X| \\le x) = ${T(Q(deg, 90))}$?`, v, 2, ['The angle from the perpendicular is uniform between $-90^\\circ$ and $90^\\circ$, and $X = d\\tan\\theta$.', `$|X| \\le x$ needs an angle within $${deg}^\\circ$ either way.`, `$x = ${d}\\tan ${deg}^\\circ \\approx ${round(v, 3)}$`], { data: { k, d, deg } }); }
    if (k === 'band') { const y = x + int(r, 1, 4 * d), p = (Math.atan(y / d) - Math.atan(x / d)) / Math.PI; if (p < 0.01) return null; return dp(`${pre} What is $P(${x} < X < ${y})$?`, p, 3, ['The angle is uniform over a half turn, so the probability is the angle seen from the lamp, divided by $180^\\circ$.', `The two edges are at $\\arctan\\frac{${y}}{${d}} \\approx ${round((Math.atan(y / d) * 180) / Math.PI, 2)}^\\circ$ and $\\arctan\\frac{${x}}{${d}} \\approx ${round((Math.atan(x / d) * 180) / Math.PI, 2)}^\\circ$.`, `The difference over 180 is about ${R3(p)}.`], { data: { k, d, x, y } }); }
    const inn = (2 / Math.PI) * Math.atan(x / d), p = k === 'within' ? inn : 1 - inn;
    return dp(`${pre} What is $P(|X| ${k === 'within' ? '\\le' : '>'} ${x})$?`, p, 3, ['The angle from the perpendicular is uniform between $-90^\\circ$ and $90^\\circ$.', `The spot is within ${x} m when the angle is within $\\arctan\\frac{${x}}{${d}} \\approx ${round((Math.atan(x / d) * 180) / Math.PI, 2)}^\\circ$ either way.`, `${k === 'within' ? '' : 'One minus '}that over $90^\\circ$ is about ${R3(p)}.`.replace(/^t/, 'T'), 'Far along the wall a small turn moves the spot a long way. That is what makes the tails heavy.'], { data: { k, d, x } });
  }],
  [1700, 100, (r) => {
    const a = int(r, 1, 15), b = int(r, 1, 15), v = Math.log(b / a) / Math.PI, d = pick(r, [1, 1, 2, 3, 4, 5, 6, 7, 8]); if (a === b) return null;
    return dp(`$X$ has density $${d === 1 ? '\\frac{1}{\\pi(1 + x^2)}' : `\\frac{${d}}{\\pi(${d * d} + x^2)}`}$. Someone tries to define its mean as the limit, as $M \\to \\infty$, of $\\int x f(x)\\,dx$ from $-${a === 1 ? '' : a}M$ to $${b === 1 ? '' : b}M$. What does the limit come to?`, d * v, 3, [`$\\int \\frac{${d === 1 ? '' : d}x}{\\pi(${d * d} + x^2)}\\,dx = \\frac{${d}}{2\\pi}\\ln(${d * d} + x^2)$`, `Between the limits: $\\frac{${d}}{2\\pi}\\ln\\frac{${d * d} + ${b * b}M^2}{${d * d} + ${a * a}M^2}$, which tends to $\\frac{${d}}{2\\pi}\\ln\\frac{${b * b}}{${a * a}} = \\frac{${d}}{\\pi}\\ln${T(Q(b, a)).startsWith('\\') ? T(Q(b, a)) : ` ${T(Q(b, a))}`}$.`, `About ${R3(d * v)}. Equal limits would give 0.`, 'The answer depends on how you cut off the tails, so there is no mean at all, in spite of the symmetry.'], { data: { a, b, d } });
  }],
  [1800, 120, (r) => {
    const mk = (want = r() < 0.5) => { const twice = int(r, 3, 12), p = Q(twice, 2), u = int(r, 1, 3), k = pick(r, [1, 2, 3, Q(1, 2)]), ok = val(k) < val(p) - 1; if (ok !== want) return mk(want); const lo = int(r, 1, 9), ps = p[1] === 1 ? `x^{${p[0]}}` : `x^{${p[0]}/2}`, of = val(k) === 1 ? 'mean' : val(k) === 2 ? 'mean square' : val(k) === 3 ? 'mean cube' : 'mean of $\\sqrt X$'; return val(sub(p, k)) === 1 && u > 1 ? mk(want) : [`Density proportional to $\\frac{1}{${ps}}$ for $x \\ge ${lo}$; a finite ${of}`, ok, `The integrand falls like $x^{${T(sub(k, p)).includes('frac') ? `${sub(k, p)[0]}/2` : T(sub(k, p))}}$, and its area is finite only if the power is below $-1$.`, [val(p), val(k), lo]]; };
    const it = [mk(), mk(), mk(), mk()]; if (new Set(it.map((x) => x[0])).size < 4) return null;
    return truths(r, 'Each row names a positive variable with a power-law tail, and a claim about it. Which claims are true?', it, { head: 'Variable and claim', end: 'Each extra power in the average needs one more power of decay in the tail.', data: { cases: it.map((x) => x[3]) } });
  }],
];

const family = [
  [1650, 120, (r) => {
    const l = int(r, 1, 6), m = l + int(r, 1, 4), k = int(r, 2, 6), n = int(r, 2, 6), c = int(r, 2, 6), coin = () => r() < 0.5, u = coin() ? l + m : l * m, lg = coin(), gs = coin() ? k + n : k * n, m2 = coin() ? l : m, gr = m2 === l ? pick(r, [l, l, 2 * l]) : l + m2, fl = coin(), pw = coin(), st = coin();
    const all = [
      ['min', `If $X$ and $Y$ are independent exponentials with rates ${l} and ${m}, then $\\min(X, Y)$ is exponential with rate ${u}`, u === l + m, `Both must survive, so the survival chances multiply and the rates add: ${l + m}.`, [l, m, u]],
      ['max', `If $X$ and $Y$ are independent exponentials with rate ${l}, then $\\max(X, Y)$ is exponential`, false, 'Its density is 0 at the start: two waits can hardly both be tiny. An exponential density is highest at the start.', [l]],
      ['frac', `If $X$ and $Y$ are independent exponentials with rate ${l}, then $\\frac{X}{X + Y}$ is uniform on $(0, 1)$`, true, 'It is Beta$(1, 1)$, the share of one gamma step in two. That is flat.', [l]],
      ['log', `If $U$ is uniform on $(0, 1)$, then $-\\frac{1}{${c}}\\ln U$ is exponential with rate $${lg ? c : `\\frac{1}{${c}}`}$`, lg, `$P\\left(-\\frac{1}{${c}}\\ln U > t\\right) = P(U < e^{-${c}t}) = e^{-${c}t}$.`, [c, lg ? c : 1 / c]],
      ['gg', `If $X$ is Gamma$(${k}, ${l})$ and $Y$ is Gamma$(${n}, ${l})$, independent, then $X + Y$ is Gamma$(${gs}, ${l})$`, gs === k + n, `Same rate, so stacks of ${k} and ${n} waits join into one of ${k + n}.`, [k, n, l, gs]],
      ['gd', `If $X$ is exponential with rate ${l} and $Y$ is an independent exponential with rate ${m2}, then $X + Y$ is Gamma$(2, ${gr})$`, m2 === l && gr === l, `Its mean is $\\frac{1}{${l}} + \\frac{1}{${m2}}$, and the claim has mean $${T(Q(2, gr))}$. Shapes add when the rates are equal, and the rate stays.`, [l, m2, gr]],
      ['flip', `If $X$ is Beta$(${k}, ${n})$, then $1 - X$ is Beta$(${fl ? n : k}, ${fl ? k : n})$`, fl || k === n, `Swapping success and failure swaps the two parameters, so it is Beta$(${n}, ${k})$.`, [k, n, fl]],
      ['uu', `If $U$ and $V$ are independent and uniform on $(0, ${c})$, then $U + V$ is uniform on $(0, ${2 * c})$`, false, 'Totals near the middle can be made in many more ways. The density is a triangle.', [c]],
      ['cc', `If ${n === 2 ? '$X_1$ and $X_2$' : `$X_1, \\dots, X_{${n}}$`} are independent standard Cauchy variables, their average is standard Cauchy`, true, 'Averaging does not help here. One huge value outweighs all the rest.', [n]],
      ['ug', `If $U$ is uniform on $(0, 1)$, then $U^{1/${k}}$ is Beta$(${pw ? `${k}, 1` : `1, ${k}`})$`, pw, `$P(U^{1/${k}} \\le x) = x^{${k}}$, with density $${k}x^{${k - 1}}$, which is high near 1.`, [k, pw]],
      ['sc', `If $X$ is Gamma$(${k}, ${l})$, then $${c}X$ is Gamma$${st ? `\\left(${k}, ${T(Q(l, c))}\\right)` : `(${k * c}, ${l})`}$`, st, `Stretching by ${c} changes the rate to $${T(Q(l, c))}$ and keeps the shape ${k}. The variance is ${c * c} times as large, not ${c}.`, [k, l, c, st]],
      ['inv', `If $X$ is standard Cauchy, then $\\frac{1}{X}$ is standard Cauchy`, true, 'It is a ratio of two independent standard normals, and turning the ratio over changes nothing.', []],
    ], it = sample(r, all, 4);
    return truths(r, 'Which statements are true?', it.map((x) => x.slice(1, 4)), { data: { cases: it.map((x) => [x[0], ...x[4]]) } });
  }],
];

export default [
  S('waits-that-age', 'Waits that age and waits that do not', waits, 11),
  S('gap-you-land-in', 'The gap you land in', inspect, '11.1'),
  S('longer-races', 'Races with several runners', race, 11),
  S('stacked-waits', 'Stacked waits: the gamma family', stack),
  S('belief-in-a-share', 'Beliefs about a proportion: the beta family', belief),
  S('too-heavy-to-average', 'Tails too heavy to average', heavy, '11.2'),
  S('family-links', 'How the families are related', family),
];
