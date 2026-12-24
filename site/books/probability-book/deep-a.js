// Skills for ideas that had a lesson but no practice: chapters 3 to 17.
import { int, pick, round, shuffle } from '../kit.js';
import { Q, T, mul, sub, div, pow, sum, val, range, tidy, dp, nums, exact, claims, ranking, proof, list, plural, S } from './tools.js';

const WORD = ['no', 'one', 'two', 'three', 'four', 'five', 'six'];
const factorial = (n) => range(1, n).reduce((a, b) => a * b, 1);

const rules = S('forced-by-rules', 'What three rules force', [
  [1200, 80, (r) => {
    const a = int(r, 3, 60), b = int(r, a + 4, 94), c = int(r, 5, 95), d = int(r, 1, 99); if (b + c === 100 || a + d === 100) return null; const p = (x) => tidy(x / 100);
    return claims(r, `$P(A) = ${p(a)}$ and $P(B) = ${p(b)}$, and whenever $A$ happens, $B$ happens too. Which statements must be true?`, [
      ['only', (v) => `$P(B \\text{ without } A) = ${v}$`, p(b - a), [p(b), tidy((b * (100 - a)) / 1e4)], '$B$ is made of $A$ and the rest of $B$, which exclude each other.'],
      ['none', (v) => `$P(\\text{neither}) = ${v}$`, p(100 - b), [p(100 - a), ...(a + b < 100 ? [p(100 - a - b)] : [])], 'If $B$ fails, $A$ fails as well, so “neither” is just “not $B$”.'],
      ['or', (v) => `$P(A \\text{ or } B) = ${v}$`, p(b), [...(a + b <= 100 ? [p(a + b)] : []), tidy((100 * (a + b) - a * b) / 1e4)], '$A$ adds nothing that is not in $B$ already.'],
      ['and', (v) => `$P(A \\text{ and } B) = ${v}$`, p(a), [tidy((a * b) / 1e4)], 'Both happen exactly when $A$ happens. They are far from independent.'],
      ['meetB', `An event $C$ with $P(C) = ${p(c)}$ must be able to happen together with $B$.`, b + c > 100, b + c > 100 ? 'Events that exclude each other have probabilities that add up to at most 1.' : `$${p(b)} + ${p(c)}$ leaves room for the two to exclude each other.`],
      ['meetA', `An event $D$ with $P(D) = ${p(d)}$ must be able to happen together with $A$.`, a + d > 100, a + d > 100 ? 'Events that exclude each other have probabilities that add up to at most 1.' : `$${p(a)} + ${p(d)}$ leaves room for the two to exclude each other.`],
    ], { data: { a, b, c, d } });
  }],
  [1500, 100, (r) => {
    const d = int(r, 2, 9), b = int(r, 2, 20), a = int(r, 1, b), c = Q(a * (d - 1), b * d), kind = int(r, 0, 3), m = int(r, 2, 4);
    const tail = (from, step) => div(div(c, pow(d, from - 1)), sub(1, pow(Q(1, d), step))), [what, x, why] = [
      ['none of them happens', sub(1, tail(1, 1)), `All together: $${T(c)} \\cdot \\frac{1}{1 - \\frac{1}{${d}}} = ${T(tail(1, 1))}$. The rest is $${T(sub(1, tail(1, 1)))}$.`],
      [`one of $A_{${m}}, A_{${m + 1}}, A_{${m + 2}}, \\dots$ happens`, tail(m, 1), `The first of these is $${T(div(c, pow(d, m - 1)))}$, and the sum is this times $\\frac{${d}}{${d - 1}}$.`],
      ['one with an even number happens', tail(2, 2), `The first of these is $${T(div(c, d))}$, and each next one is $\\frac{1}{${d * d}}$ of the one before.`],
      ['one with an odd number happens', tail(1, 2), `The first of these is $${T(c)}$, and each next one is $\\frac{1}{${d * d}}$ of the one before.`],
    ][kind]; if (val(x) === 0) return null;
    return exact(`Endlessly many events $A_1, A_2, A_3, \\dots$ exclude each other. $P(A_1) = ${T(c)}$, and each next event has $\\frac{1}{${d}}$ of the probability of the one before. What is the probability that ${what}?`, x, ['The events exclude each other, so their probabilities add up. By the third rule this also holds for an endless list.', why], { data: { c, d, kind, m } });
  }],
  [1650, 100, (r) => {
    const m = int(r, 3, 60), what = pick(r, ['medicines', 'genes', 'adverts', 'fertilisers', 'sensors']);
    if (r() < 0.5) { const g = pick(r, [1, 2, 3, 4, 5, 6, 8, 10]), a = g / 100 / m, x = 1 - (1 - a) ** m; return nums(`You test ${m} ${what} that in truth do nothing. How the tests hang together isn’t known. Which error rate per test, in percent, makes sure that a false alarm comes with probability at most ${g}%? And how likely is a false alarm then, in percent, if the tests are independent?`, [['Per test, %', g / m, 0.0006 + g / m / 200], ['False alarm, %', 100 * x, 0.006]], [`The union bound needs no independence: $P(\\text{some alarm}) \\le ${m}\\alpha$.`, `$\\alpha = \\frac{${g}\\%}{${m}} \\approx ${round(g / m, 4)}\\%$`, `If independent: $1 - \\left(1 - \\frac{${g / 100}}{${m}}\\right)^{${m}} \\approx ${round(100 * x, 3)}\\%$. Hardly less, so little is lost.`], { data: { m, g } }); }
    const a = pick(r, [0.5, 1, 2, 2.5, 3, 4, 5, 6, 8, 10]), hi = Math.min(100, a * m); return nums(`You test ${m} ${what} that in truth do nothing. Each test gives a false alarm with probability ${a}%. How the tests hang together isn’t known. Between which two values, in percent, does the probability of at least one false alarm lie?`, [['At least, %', a], ['At most, %', hi]], [`Smallest: all alarms come together. Then it is ${a}%.`, a * m >= 100 ? `Largest: $${m} \\cdot ${a} = ${tidy(a * m)}$ is above 100, so 100% is the only limit.` : `Largest: no two alarms ever come together. Then the probabilities add up to $${m} \\cdot ${a}\\% = ${tidy(a * m)}\\%$.`, `Independent tests would give ${round(100 * (1 - (1 - a / 100) ** m), 1)}%, in between.`], { data: { m, a } });
  }],
  [1750, 110, (r) => {
    const n = int(r, 2, 4), w = range(1, n).map(() => int(r, 2, 24)), s = w.reduce((a, b) => a + b); if (s >= 100) return null; const p = w.map((x) => tidy(x / 100));
    return proof(`${n === 2 ? 'Two' : n === 3 ? 'Three' : 'Four'} events exclude each other and have probabilities ${list(p.map(String))}. The rule for endless lists alone, with $P \\ge 0$, already forces that one of them happens with probability ${tidy(s / 100)}.`, [
      `Make the list endless: put $A_{${n + 1}} = A_{${n + 2}} = \\dots = \\varnothing$ behind the ${WORD[n]} events.`,
      'This endless list still excludes each other, and “one of them happens” is the same event as before.',
      `So by the rule its probability is $${p.join(' + ')} + P(\\varnothing) + P(\\varnothing) + \\cdots$`,
      'A probability is finite, and an endless sum of equal terms is finite only if each is 0.',
      `So $P(\\varnothing) = 0$, and what is left is $${p.join(' + ')} = ${tidy(s / 100)}$.`,
    ], ['The impossible event is there to fill up the list.', 'That it has probability 0 is not a rule of its own. It follows.'], { needs: [[], [0], [1], [], [2, 3]], data: { w } });
  }],
], '3.5');

const children = S('how-you-know', 'The same words, told in another way', [
  [1400, 90, (r) => {
    const n = int(r, 2, 6), any = pick(r, [[1, 2], [1, 3], [2, 3], [1, 4], [3, 4], [1, 5], [2, 5], [3, 5], [4, 5], [1, 6], [5, 6], [1, 7], [2, 7], [3, 7], [1, 8], [3, 8], [1, 10], [3, 10]]), [group, one, yes, p] = pick(r, [['children', 'child', 'a girl', [1, 2]], ['puppies', 'puppy', 'brown', any], ['kittens', 'kitten', 'black', any], ['seedlings', 'seedling', 'red', any], ['eggs', 'egg', 'spotted', any], ['light bulbs', 'light bulb', 'faulty', any], ['tickets', 'ticket', 'a winner', any]]), how = int(r, 0, 2), k = int(r, 1, n), p1 = Q(...p), q1 = sub(1, p1), C = (a, b) => (b < 0 || b > a ? 0 : factorial(a) / factorial(b) / factorial(a - b)), law = (m, j) => mul(C(m, j), pow(p1, j), pow(q1, m - j)); if (k === 1 && n === 2 && r() < 0.5) return null;
    const info = [`The oldest is ${yes}.`, `Someone who knows them all says: “At least one is ${yes}.”`, `One of them is picked at random, and it is ${yes}.`][how], x = how === 1 ? div(law(n, k), sub(1, law(n, 0))) : law(n - 1, k - 1), all = k === n ? (n === 2 ? 'both are' : `all ${WORD[n]} are`) : `exactly ${WORD[k]} of the ${WORD[n]} ${k === 1 ? 'is' : 'are'}`, some = (j) => (j === 1 ? yes : { 'a girl': 'girls', 'a winner': 'winners' }[yes] ?? yes);
    return exact(`There are ${n} ${group}. Each ${one} is ${yes} with probability $${T(p1)}$, independently of the others. ${info} What is the probability that ${all} ${some(k)}?`, x, how === 1 ? [`“At least one” rules out only the case of none, which had probability $${T(law(n, 0))}$. So divide by $${T(sub(1, law(n, 0)))}$.`, `Before the news, exactly ${WORD[k]} had probability $${T(law(n, k))}$.`, `$${T(law(n, k))} \\div ${T(sub(1, law(n, 0)))} = ${T(x)}$`] : [how ? 'A random pick says more than “at least one”: the more there are, the likelier such a pick.' : 'You know which one is meant. The others are untouched by the news.', `Of the other ${WORD[n - 1]}, exactly ${WORD[k - 1]} must be ${some(k - 1)}.`, `This has probability $${T(x)}$.`], { data: { n, k, p: p1, how } });
  }],
  [1800, 120, (r) => {
    const n = int(r, 2, 3), trait = r() < 0.75 ? pick(r, ['who plays chess', 'who can swim', 'with a birthmark', 'with red hair', 'who sings in a choir', 'who is left-handed']) : null, [d, unit, name] = trait ? [int(r, 3, 40), '', null] : pick(r, [[7, 'day of the week', (m) => (m === 1 ? 'on a Tuesday' : `on one of ${m} given days of the week`)], [12, 'month', (m) => (m === 1 ? 'in May' : `in one of ${m} given months`)], [4, 'season', (m) => (m === 1 ? 'in spring' : `in one of ${m} given seasons`)], [24, 'hour of the day', (m) => `in ${m === 1 ? 'the first hour' : `the first ${m} hours`} of a day`], [30, 'day of a month of 30 days', (m) => (m === 1 ? 'on the 5th' : `on one of the first ${m} days of a month`)]]), m = trait ? int(r, 1, d - 1) : int(r, 1, Math.floor(d / 2)), sex = pick(r, ['girl', 'boy']), f = Q(m, d), g = Q(m, 2 * d), before = sub(1, pow(sub(1, g), n)), all = mul(pow(Q(1, 2), n), sub(1, pow(sub(1, f), n))), x = div(all, before);
    return exact(`Of all families with ${WORD[n]} children, look at those where at least one child is a ${sex} ${trait ?? `born ${name(m)}`}. Girls and boys are equally likely, ${trait ? `and $${T(f)}$ of all children are of this kind` : `and so is each ${unit}`}, all independently. In what share of these families are all ${WORD[n]} children ${sex}s?`, x, [`One child fits the description with probability $\\frac12 \\cdot ${T(f)} = ${T(g)}$.`, `At least one of ${WORD[n]} does with probability $1 - \\left(${T(sub(1, g))}\\right)^{${n}} = ${T(before)}$.`, `All ${sex}s, and at least one of them of that kind: $\\frac{1}{${2 ** n}}\\left(1 - \\left(${T(sub(1, f))}\\right)^{${n}}\\right) = ${T(all)}$.`, `The share is $${T(x)}$. With no such detail it would be $\\frac{1}{${2 ** n - 1}}$. The rarer the detail, the closer to $\\frac{1}{${2 ** (n - 1)}}$, as if one child were pointed at.`], { data: { n, d, m } }, 999999);
  }],
], '4.7');

const spread = S('too-even-too-wild', 'More or less even than Poisson', [
  [1400, 100, (r) => {
    const f = range(0, 4).map((k) => int(r, 0, [30, 30, 20, 12, 8][k])), n = f.reduce((a, b) => a + b); if (n < 20 || f[0] === 0 || f[4] === 0) return null; const s1 = f.reduce((s, x, k) => s + k * x, 0), s2 = f.reduce((s, x, k) => s + k * k * x, 0), m = s1 / n, v = s2 / n - m * m; if (Math.abs(v - m) < 0.08) return null; const [what, unit] = pick(r, [['Goals', 'matches'], ['Calls', 'minutes'], ['Faults', 'metres of cloth'], ['Accidents', 'weeks'], ['Weeds', 'square metres']]), z = n * Math.exp(-m), d2 = (x) => round(x, 2);
    if (Math.abs(z - f[0]) < 0.6) return null;
    return claims(r, `${what} were counted in ${n} ${unit}. The number was 0 in ${f[0]} of them, 1 in ${f[1]}, 2 in ${f[2]}, 3 in ${f[3]} and 4 in ${f[4]}. Compare with a Poisson law that has the same mean. Which statements are true, up to rounding?`, [
      ['mean', (x) => `The mean number is ${x}.`, d2(m), [d2(s1 / 5), d2(m + 1)].filter((y) => Math.abs(y - m) > 0.05), `$${s1} \\div ${n}$.`],
      ['var', (x) => `The variance of the numbers is ${x}.`, d2(v), [d2(s2 / n), d2(Math.sqrt(v))].filter((y) => Math.abs(y - v) > 0.05), `The mean square is $${s2} \\div ${n} \\approx ${d2(s2 / n)}$. Take away the square of the mean.`],
      ['wild', 'The numbers are more spread out than the Poisson law says.', v > m, `A Poisson law has a variance equal to its mean. Here ${d2(v)} stands against ${d2(m)}.`],
      ['zeros', (x) => `The Poisson law expects about ${x} zeros.`, round(z, 1), [round(n / 5, 1), f[0]].filter((y) => Math.abs(y - z) > 0.6), `$${n}e^{-${s1}/${n}} \\approx ${round(z, 1)}$.`],
      ['more', 'There are more zeros than the Poisson law expects.', f[0] > z, `${f[0]} were seen, and about ${round(z, 1)} are expected.`],
    ], { data: { f } });
  }],
  [1650, 110, (r) => {
    const kind = int(r, 0, 2); let ask, m, v, why;
    if (kind === 0) { const w = int(r, 1, 9) * 10, a = int(r, 1, 9), b = int(r, a + 1, 20), p = w / 100; m = p * a + (1 - p) * b; v = m + p * (1 - p) * (b - a) ** 2; ask = `On ${w}% of days a hotline is quiet, and calls follow a Poisson law with mean ${a}. On all other days they follow one with mean ${b}. Over all days,`; why = [`Mean: $${tidy(p)} \\cdot ${a} + ${tidy(1 - p)} \\cdot ${b} = ${tidy(m)}$.`, `Within a day the variance is the mean of that day, on average ${tidy(m)}. The changing means add $${tidy(p)} \\cdot ${tidy(1 - p)} \\cdot ${b - a}^2 = ${tidy(p * (1 - p) * (b - a) ** 2)}$.`, 'So a rate that changes makes counts wilder than Poisson.']; }
    if (kind === 1) { const k = int(r, 2, 8), a = int(r, 2, 60) / 2; m = k * a; v = k * k * a; ask = `Minibuses arrive at a museum by a Poisson law, on average ${a} a day. Each brings exactly ${k} visitors. For the number of visitors in a day,`; why = [`The visitors are ${k} times the number of buses.`, `The mean is multiplied by ${k}, the variance by $${k}^2 = ${k * k}$.`, `So the variance is ${k} times the mean. Coming in groups makes counts wilder than Poisson.`]; }
    if (kind === 2) { const n = int(r, 2, 40), w = int(r, 1, 19) * 5, p = w / 100; m = n * p; v = n * p * (1 - p); ask = `A clinic has ${n} appointments a day. Each patient comes with probability ${w}%, independently of the others. For the number who come in a day,`; why = [`This is a binomial law: the mean is $${n} \\cdot ${p} = ${tidy(m)}$.`, `The variance is $${n} \\cdot ${p} \\cdot ${tidy(1 - p)} = ${tidy(v)}$, less than the mean.`, 'A fixed number of places makes counts more even than Poisson.']; }
    return nums(`${ask} what are the mean and the variance?`, [['Mean', m, 0.0051], ['Variance', v, 0.0051]], why, { data: { kind } });
  }],
], '7.10');

const hazard = S('what-is-left', 'Does it age?', [
  [1500, 100, (r) => {
    const a = int(r, 1, 12), s = int(r, 1, 6), kind = int(r, 0, 2), c = kind === 0 ? int(r, 5, 200) : int(r, 1, 20), law = [`e^{-t^2/${c}}`, `\\frac{${c}}{${c} + t}`, `\\left(\\frac{${c}}{${c} + t}\\right)^2`][kind], f = [(t) => Math.exp((-t * t) / c), (t) => c / (c + t), (t) => (c / (c + t)) ** 2][kind], x = f(a + s) / f(a); if (x < 0.02 || x > 0.985 || f(a) < 1e-6) return null; const what = pick(r, ['A pump', 'A battery', 'A firm', 'A lamp', 'A tyre']);
    return dp(`${what} lasts longer than $t$ years with probability $${law}$. It has lasted ${plural(a, 'year')} so far. What is the probability that it lasts at least ${s} more?`, x, 3, [`It has to last ${a + s} years, given that it has lasted ${a}. Divide the two probabilities.`, kind === 0 ? `$e^{-(${(a + s) ** 2} - ${a * a})/${c}} \\approx ${round(x, 4)}$` : kind === 1 ? `$\\frac{${c + a}}{${c + a + s}} \\approx ${round(x, 4)}$` : `$\\left(\\frac{${c + a}}{${c + a + s}}\\right)^2 \\approx ${round(x, 4)}$`, `For a new one it would be ${round(f(s), 4)}. ${x < f(s) ? 'It ages.' : 'Having lasted so long is a good sign.'}`], { data: { a, s, c, kind } });
  }],
  [1750, 120, (r) => {
    const t = int(r, 2, 10), items = shuffle(r, [
      () => { const l = int(r, 2, 60) / 100; return [`$e^{-${l}t}$`, l, ['e', l], `the rate is always ${l}.`]; },
      () => { const c = int(r, 10, 300); return [`$e^{-t^2/${c}}$`, (2 * t) / c, ['w', c], `$\\frac{2t}{${c}} \\approx ${round((2 * t) / c, 3)}$, growing with age.`]; },
      () => { const c = int(r, 1, 30); return [`$\\frac{${c}}{${c} + t}$`, 1 / (c + t), ['p', c], `$\\frac{1}{${c} + t} \\approx ${round(1 / (c + t), 3)}$, falling with age.`]; },
      () => { const L = t + int(r, 2, 40); return [`$1 - \\frac{t}{${L}}$, up to $t = ${L}$`, 1 / (L - t), ['u', L], `$\\frac{1}{${L} - t} \\approx ${round(1 / (L - t), 3)}$, growing with age.`]; },
    ]).map((g) => g());
    return ranking(r, `Four kinds of machine last longer than $t$ years with the probabilities shown. One of each kind has now lasted ${t} years. Put them in order of their failure rate at this moment (the hazard rate), largest first.`, items, { gap: 1.06, head: 'Still running at $t$', steps: ['The hazard rate is minus the slope of the logarithm: how fast the survivors are being lost, compared with how many are left.'], data: { t } });
  }],
], '11.6');

const squares = S('squared-bells', 'Sums of squared normals', [
  [1600, 100, (r) => {
    const k = pick(r, [2, 4, 6]), s = int(r, 1, 9), c = int(r, 2, 20 + 8 * k) * s * (r() < 0.5 ? 1 : s), h = c / (2 * s * s), x = Math.exp(-h) * range(0, k / 2 - 1).reduce((t, j) => t + h ** j / factorial(j), 0); if (x < 0.01 || x > 0.97) return null;
    return dp(`${k === 2 ? 'The two errors of a shot, across and up,' : `${k} errors`} are independent and normal with mean 0 and standard deviation ${s}. What is the probability that the sum of their squares is more than ${c}?`, x, 3, [`Two squares together are exponential with mean $2 \\cdot ${s}^2 = ${2 * s * s}$. ${k === 2 ? '' : `${k} squares are a sum of ${k / 2} such waits, a gamma law.`}`.trim(), `Measured in this mean, ${c} is $h = \\frac{${c}}{${2 * s * s}} ${Number.isInteger(h * 1000) ? '=' : '\\approx'} ${round(h, 3)}$.`, k === 2 ? `$e^{-h} \\approx ${round(x, 4)}$` : `Fewer than ${k / 2} arrivals by then: $e^{-h}\\left(1 + h${k === 6 ? ' + \\frac{h^2}{2}' : ''}\\right) \\approx ${round(x, 4)}$`], { data: { k, s, c } });
  }],
  [1700, 110, (r) => {
    const n = int(r, 2, 30), s = int(r, 1, 9), m = int(r, 2, 30), V = s * s; if (m === n) return null; const f = (x) => T(x);
    return claims(r, `$X$ is the sum of the squares of ${n} independent normal variables with mean 0 and standard deviation ${s}. Which statements are true?`, [
      ['mean', (v) => `$E[X] = ${v}$`, n * V, [n * s, n], `Each square has mean $${s}^2$.`],
      ['var', (v) => `$X$ has variance ${v}.`, 2 * n * V * V, [n * V * V, 2 * n * V], `A square of a standard normal has variance $3 - 1 = 2$, and the scale enters with $${s}^4$.`],
      ['shape', (v) => `$X$ follows a gamma law with shape $${v}$.`, Q(n, 2), [n, 2 * n], 'Each square brings a shape of one half, and shapes add up.'],
      ['rate', (v) => `$X$ follows a gamma law with rate $${v}$.`, Q(1, 2 * V), [Q(1, V), 2 * V], `Two squares together are exponential with mean $${2 * V}$.`],
      ['add', (v) => `If you add ${m} more such squares, the mean becomes ${v}.`, (n + m) * V, [m * V, (n * m) * V], 'Means add up.'],
      ['exp', '$X$ is exponential.', n === 2, n === 2 ? 'Two halves make a shape of 1.' : `The shape is $${f(Q(n, 2))}$, and only shape 1 is exponential.`],
    ], { data: { n, s, m } });
  }],
], '11.8');

const divided = S('divided-by-noise', 'One normal divided by another', [
  [1650, 110, (r) => {
    const s = int(r, 1, 12), t = int(r, 1, 12), c = int(r, 1, 24) / 2, u = (c * t) / s, side = int(r, 0, 2), A = Math.atan(u) / Math.PI, x = [1 - 2 * A, 0.5 - A, 2 * A][side]; if (x < 0.02 || x > 0.98) return null;
    return dp(`$X$ and $Y$ are independent and normal with mean 0. Their standard deviations are ${s} and ${t}. What is the probability that $\\frac{X}{Y}$ is ${[`more than ${c} away from 0`, `larger than ${c}`, `between $-${c}$ and ${c}`][side]}?`, x, 3, [`Write $X = ${s}U$ and $Y = ${t}V$ with standard normals. The point $(V, U)$ lies in every direction with equal chance.`, `$\\frac{X}{Y} = \\frac{${s}}{${t}} \\cdot \\frac{U}{V}$, and $\\frac{U}{V}$ is the slope of the direction. The border is at the slope $\\frac{${tidy(c * t)}}{${s}} \\approx ${round(u, 3)}$, an angle of ${round((Math.atan(u) * 180) / Math.PI, 1)} degrees.`, `Slopes repeat after 180 degrees. ${[`Beyond the border on both sides: $1 - \\frac{2 \\cdot ${round((Math.atan(u) * 180) / Math.PI, 1)}}{180}$`, `Steeper than the border and rising: $\\frac{90 - ${round((Math.atan(u) * 180) / Math.PI, 1)}}{180}$`, `Between the borders: $\\frac{2 \\cdot ${round((Math.atan(u) * 180) / Math.PI, 1)}}{180}$`][side]} $\\approx ${round(x, 4)}$.`], { data: { s, t, c, side } });
  }],
  [1800, 110, (r) => {
    const s = int(r, 1, 20), t = int(r, 1, 20), k = int(r, 2, 9), g = Q(s, t); if (s === t) return null;
    return claims(r, `$X$ and $Y$ are independent and normal with mean 0 and standard deviations ${s} and ${t}. Let $R = \\frac{X}{Y}$. Which statements are true?`, [
      ['half', (v) => `$|R|$ is above $${v}$ in half of all cases.`, g, [Q(t, s), Q(s * s, t * t)], `$R$ is $${T(g)}$ times the slope of a random direction, and slopes are beyond 1 half of the time.`],
      ['mean', '$E[R] = 0$, by symmetry.', false, `$E|R|$ is infinite, because $Y$ comes close to 0 too often. So $R$ has no mean.`],
      ['median', 'The median of $R$ is 0.', true, 'The law is symmetric. A median always exists.'],
      ['turn', (v) => `$\\frac1R$ is beyond $${v}$, up or down, in half of all cases.`, Q(t, s), [g], 'Turning the fraction over swaps the two variables.'],
      ['double', (v) => `If the standard deviation of $Y$ is made ${k} times as large, half of all $|R|$ are above $${v}$.`, div(g, k), [mul(g, k), g], 'A larger divisor makes the fraction smaller by the same factor.'],
      ['known', `If $Y$ is known to be ${k}, then $R$ is normal.`, true, 'Then it is a normal variable divided by a number.'],
    ], { data: { s, t, k } });
  }],
], '11.7');

const mixed = S('dice-and-dial', 'One part counted, one part measured', [
  [1550, 110, (r) => {
    const w = int(r, 1, 19) * 5, a = int(r, 1, 20), b = int(r, 1, 20), t = int(r, 1, 30), p = w / 100, A = p * Math.exp(-t / a), B = (1 - p) * Math.exp(-t / b), x = A / (A + B); if (a === b || x < 0.02 || x > 0.98 || A + B < 0.02) return null; const [src, one, two] = pick(r, [['Calls', 'about bills', 'about faults'], ['Parcels', 'from the north', 'from the south'], ['Patients', 'with a cold', 'with an injury']]);
    return nums(`${src} are ${w}% ${one}, and the rest ${two}. Handling time is exponential, with a mean of ${plural(a, 'minute')} for those ${one} and ${plural(b, 'minute')} for those ${two}. What is the probability that a case takes more than ${plural(t, 'minute')}? And if it does, that it is one ${one}?`, [['More', A + B, 0.0015], ['Then', x, 0.0015]], [`Type first, then time: $${p}e^{-${t}/${a}} \\approx ${round(A, 6)}$ and $${tidy(1 - p)}e^{-${t}/${b}} \\approx ${round(B, 6)}$.`, `Together: ${round(A + B, 6)}.`, `Share of the first kind among them: $\\frac{${round(A, 6)}}{${round(A + B, 6)}} \\approx ${round(x, 4)}$.`, 'One part is added up, the other integrated. The rules are the same.'], { data: { w, a, b, t } });
  }],
  [1750, 120, (r) => {
    const m = pick(r, [4, 6, 8, 10, 12]), c = int(r, 1, 5), h = int(r, 1, 2 * m * c - 1), x = Q(h, 2 * c), k = int(r, Math.floor(h / 2 / c) + 1, m), back = r() < 0.45, up = r() < 0.5, F = (n) => (val(x) >= n ? [1, 1] : div(x, n)), below = div(sum(range(1, m).map(F)), m), p = up ? sub(1, below) : below, one = div(up ? sub(1, F(k)) : F(k), m); if (val(p) === 0 || (back && val(one) === 0)) return null; const say = tidy(h / 2), cn = c === 1 ? 'n' : `${c}n`;
    const set = `A fair die with ${m} faces shows $N$. Then $X$ is drawn uniformly between 0 and $${c === 1 ? '' : c}N$.`, L = range(1, m).filter((n) => n > val(x));
    if (back) return exact(`${set} You are told that $X$ is ${up ? 'above' : 'below'} ${say}. What is the probability that the die showed ${k}?`, div(one, p), [`Given $N = n$, $X$ is below ${say} with probability $\\frac{${say}}{${cn}}$, or for sure if $${cn} \\le ${say}$.`, `$P(X \\text{ ${up ? 'above' : 'below'} } ${say}) = ${T(p)}$, averaged over the ${m} faces.`, `The face ${k} brings $${T(one)}$ of this. $${T(one)} \\div ${T(p)} = ${T(div(one, p))}$`], { data: { m, h, k, c, back, up } }, 99999);
    return exact(`${set} What is the probability that $X$ is ${up ? 'above' : 'below'} ${say}?`, p, [`Given $N = n$, $X$ is below ${say} with probability $\\frac{${say}}{${cn}}$, or for sure if $${cn} \\le ${say}$.`, `Average over the faces. ${m - L.length ? `${plural(m - L.length, 'face')} give${m - L.length === 1 ? 's' : ''} 1, and the others add` : 'They add'} $${T(sum(L.map(F)))}$.`, `$P(X \\text{ below } ${say}) = \\frac{1}{${m}} \\cdot ${T(mul(below, m))} = ${T(below)}$${up ? `, so above: $${T(p)}$` : ''}.`], { data: { m, h, c, back, up } }, 99999);
  }],
], '13.4');

const chain = S('one-at-a-time', 'A long story, link by link', [
  [1400, 90, (r) => {
    const a = int(r, 1, 7), b = int(r, 1, 7), c = int(r, 1, 3), n = int(r, 3, 4), word = range(1, n).map(() => (r() < 0.5 ? 'R' : 'B')); if (new Set(word).size < 2) return null; let A = a, B = b; const f = word.map((x) => { const p = x === 'R' ? [A, A + B] : [B, A + B]; if (x === 'R') A += c; else B += c; return p; }), x = f.reduce((s, p) => mul(s, Q(...p)), [1, 1]);
    return exact(`An urn holds ${a} red and ${b} blue ball${b === 1 ? '' : 's'}. You draw one, look, and put it back together with ${c} more of its colour. You do this ${n === 3 ? 'three' : 'four'} times. What is the probability of the colours ${list(word.map((w) => (w === 'R' ? 'red' : 'blue')))}, in this order?`, x, ['Multiply along the story. Each factor is the chance of the next colour, given all colours so far.', `$${f.map((p) => `\\frac{${p[0]}}{${p[1]}}`).join(' \\cdot ')} = ${T(x)}$`, 'Any other order of the same colours has the same probability: the same numbers stand above and below the lines.'], { data: { a, b, c, word: word.join('') } }, 99999);
  }],
  [1700, 120, (r) => {
    const n = int(r, 4, 12), m = int(r, 2, 6), k = int(r, 0, 4); if (m ** n > 1e6 || k >= n - 1) return null; const full = m ** n - 1, need = range(1, n).reduce((s, i) => s + (m - 1) * m ** Math.min(i - 1, k), 0), what = pick(r, ['The weather on', 'The mood on', 'The traffic on', 'The state of a machine on', 'The price band on', 'The wind on', 'The menu on', 'The water level on', 'The shift on', 'The colour of the sky on']);
    return nums(`${what} ${n} days in a row has ${m} possible values each day. How many probabilities must be given to fix every joint law, if the last one always follows from the sum 1? And how many if each day depends ${k === 0 ? 'on no other day' : `only on the ${k === 1 ? 'day' : `${k} days`} before it`}, with a law of its own for each day?`, [['Any law', full], ['Short memory', need]], [`There are $${m}^{${n}} = ${m ** n}$ stories. All but one of their probabilities are free.`, `By the chain rule, day $i$ needs ${m - 1} number${m === 2 ? '' : 's'} for each past that counts. ${k === 0 ? 'There is only one past, the empty one.' : `With enough days behind it there are ${k === 1 ? m : `$${m}^{${k}} = ${m ** k}$`} such pasts, and fewer for the first days.`}`, `Added up over the ${n} days: ${need}.`, 'Every joint law is a product of conditionals. A short memory is what makes it small.'], { data: { n, m, k } });
  }],
], '13.5');

const line = S('below-a-line', 'Sums by area', [
  [1600, 110, (r) => {
    const a = int(r, 1, 12), b = int(r, 1, 12), s = int(r, 1, a + b - 1), A = (t) => Q(Math.max(0, t) ** 2, 2), F = (t) => div(sub(sub(A(t), A(t - a)), A(t - b)), a * b), dens = r() < 0.35, lo = Math.min(a, b), h = Math.min(s, lo, a + b - s), x = dens ? Q(h, a * b) : F(s);
    if (dens) return exact(`$X$ is uniform between 0 and ${a}, $Y$ is uniform between 0 and ${b}, and they are independent. What is the density of $X + Y$ at ${s}?`, x, [`$f(${s}) = \\int f_X(x)\\,f_Y(${s} - x)\\,dx$. The product is $\\frac{1}{${a}} \\cdot \\frac{1}{${b}}$ wherever both are possible.`, `Both are possible for $x$ from ${Math.max(0, s - b)} to ${Math.min(a, s)}, a length of ${h}.`, `$\\frac{${h}}{${a * b}} ${T(x) === `\\frac{${h}}{${a * b}}` ? '' : `= ${T(x)}`}$`], { data: { a, b, s, dens } });
    return exact(`$X$ is uniform between 0 and ${a}, $Y$ is uniform between 0 and ${b}, and they are independent. What is $P(X + Y \\le ${s})$?`, x, [`The point $(X, Y)$ is spread evenly over a rectangle of area ${a * b}. The event is the part below the line $x + y = ${s}$.`, `The corner triangle has area $\\frac{${s}^2}{2}$.${s > lo ? ' What sticks out of the rectangle is again made of triangles, with sides ' + list([a, b].filter((c) => s > c).map((c) => String(s - c))) + '.' : ''}`, `Area inside: $${T(mul(x, a * b))}$. Divided by ${a * b}: $${T(x)}$.`], { data: { a, b, s, dens } });
  }],
  [1800, 130, (r) => {
    const a = int(r, 1, 20), b = int(r, a + 1, 40), [x, y] = pick(r, [['The wait for the bus', 'the ride'], ['The search', 'the repair'], ['The first call', 'the second'], ['The first bulb', 'its spare'], ['The queue', 'the service']]), c = b - a, k = T(Q(a * b, c));
    return proof(`${x} takes $X$ hours and ${y} takes $Y$ hours, independent and exponential with rates ${a} and ${b}. Then $X + Y$ has the density $${k}\\left(e^{-${a === 1 ? '' : a}t} - e^{-${b}t}\\right)$.`, [
      'Fix $X = x$. Then $X + Y \\le t$ means $Y \\le t - x$, with probability $F_Y(t - x)$.',
      'Average over $x$: $P(X + Y \\le t) = \\int_0^t f_X(x)\\,F_Y(t - x)\\,dx$.',
      'Take the slope in $t$: the density is $\\int_0^t f_X(x)\\,f_Y(t - x)\\,dx$. The upper end adds nothing, because $F_Y(0) = 0$.',
      `Put in the two densities: $${a * b}e^{-${b}t}\\int_0^t e^{${c === 1 ? '' : c}x}\\,dx$.`,
      `The integral is $${c === 1 ? '' : `\\frac{1}{${c}}`}\\left(e^{${c === 1 ? '' : c}t} - 1\\right)$. Multiply out.`,
    ], ['First the distribution function, then its slope.', 'This is the convolution formula, derived for one example. Nothing in the first three lines depends on the exponential laws.'], { data: { a, b } });
  }],
], '17.3');

const stubborn = S('stubborn-averages', 'Averages of Cauchy values', [
  [1650, 100, (r) => {
    const n = pick(r, [4, 9, 16, 25, 36, 49, 64, 100, 400]), s = int(r, 1, 30), m = int(r, 2, 9);
    return claims(r, `A device gives independent Cauchy values, centred at 0. Half of them are more than ${s} away from 0. Another device gives independent normal values with mean 0 and standard deviation ${s}. Which statements are true?`, [
      ['avgC', (v) => `Half of all averages of ${n} Cauchy values are more than ${v} away from 0.`, s, [tidy(s / Math.sqrt(n)), tidy(s / n)].map((x) => round(x, 3)), 'An average of Cauchy values has the same law as a single one.'],
      ['sumC', (v) => `Half of all sums of ${n} Cauchy values are more than ${v} away from 0.`, n * s, [round(Math.sqrt(n) * s, 3), s], `The sum is ${n} times the average, and the average is spread like a single value.`],
      ['avgN', (v) => `The average of ${n} normal values has standard deviation ${v}.`, round(s / Math.sqrt(n), 3), [s, round(s / n, 3)], 'For normal values the root law holds.'],
      ['more', `Taking ${m} times as many Cauchy values makes the average more precise.`, false, 'It stays exactly as spread out as before.'],
      ['big', (v) => `A Cauchy value multiplied by ${m} is more than ${v} away from 0 half of the time.`, m * s, [s, round(s * Math.sqrt(m), 3)], 'Stretching the values stretches the border.'],
    ], { data: { n, s, m } });
  }],
  [1800, 110, (r) => {
    const s = int(r, 1, 9), t = int(r, 1, 9), a = int(r, 1, 6), b = int(r, -6, 6), g = a * s + Math.abs(b) * t, c = int(r, 2, 80), x = 1 - (2 * Math.atan(c / g)) / Math.PI; if (!b || (a === 1 && b === 1 && s === t) || x < 0.03 || x > 0.97) return null; const co = (k) => (k === 1 ? '' : k), W = `${co(a)}X ${b < 0 ? '-' : '+'} ${co(Math.abs(b))}Y`;
    return dp(`$X$ and $Y$ are independent Cauchy variables, centred at 0 with scales ${s} and ${t}: $P(|X| > c) = 1 - \\frac{2}{\\pi}\\arctan\\frac{c}{${s}}$, and in the same way for $Y$ with ${t}. What is $P(|${W}| > ${c})$?`, x, 3, ['Cauchy laws stay Cauchy when they are added, and the scales add up. Signs don’t matter, because the law is symmetric.', `Scale: $${a} \\cdot ${s} + ${Math.abs(b)} \\cdot ${t} = ${g}$. For normal variables the squares would add instead.`, `$1 - \\frac{2}{\\pi}\\arctan\\frac{${c}}{${g}} \\approx ${round(x, 4)}$`], { data: { s, t, a, b, c } });
  }],
], '17.4');

export default { 3: [rules], 4: [children], 7: [spread], 11: [hazard, squares, divided], 13: [mixed, chain], 17: [line, stubborn] };
