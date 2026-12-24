// Chapter 25, second pass: counting and waiting as one thing, streams mixed and split, and rates that change.
import { int, pick, round, choose, fact } from '../kit.js';
import { Q, T, mul, sub, pow, sum, tidy, range, num, dp, exact, claims, faulty, S, co, plural, val } from './tools.js';

const pois = (k, m) => (Math.exp(-m) * m ** k) / fact(k);
const upTo = (k, m) => range(0, k).reduce((s, i) => s + pois(i, m), 0);
const WHO = [['Emails', 'email'], ['Calls', 'call'], ['Lorries', 'lorry'], ['Meteors', 'meteor'], ['Faults', 'fault'], ['Visitors', 'visitor']];
const nth = ['', 'first', 'second', 'third', 'fourth', 'fifth', 'sixth'];

const wait = [
  [1400, 100, (r) => {
    const n = int(r, 2, 5), l = int(r, 2, 30), t = pick(r, [5, 6, 10, 12, 15, 20, 24, 30, 40, 45]), m = (l * t) / 60, late = r() < 0.5, p = upTo(n - 1, m), ans = late ? p : 1 - p, [W, w] = pick(r, WHO); if (ans < 0.02 || ans > 0.98) return null;
    return dp(`${W} arrive as a Poisson process at ${l} an hour. What is the probability that the ${nth[n]} ${w} from now comes ${late ? `more than ${t} minutes from now` : `within ${t} minutes`}?`, ans, 3, [`The ${nth[n]} comes ${late ? 'after' : 'within'} ${t} minutes exactly when ${late ? `at most ${n - 1}` : `at least ${n}`} arrive in ${t} minutes. Waiting and counting are the same event.`, `The count is Poisson with mean $${l} \\times \\frac{${t}}{60} = ${tidy(round(m, 6))}$.`, `$P(\\text{at most } ${n - 1})$ is $e^{-${tidy(round(m, 4))}}$ times $${range(0, n - 1).map((k) => (k === 0 ? '1' : k === 1 ? `${tidy(round(m, 4))}` : `\\frac{${tidy(round(m, 4))}^${k}}{${k}!}`)).join(' + ')}$, about $${round(p, 4)}$${late ? '' : `, so the answer is $1 - ${round(p, 4)}$`}.`], { data: { n, l, t, late } });
  }],
  [1525, 120], [1650, 110, (r) => {
    const p0 = int(r, 5, 90) / 100, a = int(r, 1, 12), b = int(r, 1, 30), k = int(r, 1, 3), m = (-Math.log(p0) * b) / a, ans = 1 - upTo(k - 1, m); if (a === b || ans < 0.02 || ans > 0.98) return null; const [W, w] = pick(r, WHO);
    return dp(`${W} arrive as a Poisson process of unknown rate. In ${plural(a, 'minute')}, no ${w} arrives with probability ${p0}. What is the probability of at least ${k === 1 ? `one ${w}` : `${k}`} in ${plural(b, 'minute')}?`, ans, 3, [`$e^{-${a}\\lambda} = ${p0}$, so $\\lambda = -\\frac{\\ln ${p0}}{${a}} \\approx ${round(-Math.log(p0) / a, 5)}$ a minute.`, `In ${plural(b, 'minute')} the mean is $m \\approx ${round(m, 4)}$, and none arrive with probability $${p0}^{${b}/${a}} \\approx ${round(Math.exp(-m), 4)}$.`, k === 1 ? `$1 - ${round(Math.exp(-m), 4)} = ${round(ans, 4)}$` : `At most ${k - 1}: $e^{-m}\\left(1 + m${k === 3 ? ' + \\frac{m^2}{2}' : ''}\\right) \\approx ${round(1 - ans, 4)}$. Subtract from 1.`, 'The chance of an empty window fixes the rate, and the rate fixes everything else.'], { data: { p0, a, b, k } });
  }],
  [1800, 130, (r) => {
    const l = int(r, 1, 9), s = int(r, 1, 6), t = s + int(r, 1, 6), n = int(r, 2, 9), k = int(r, 1, n), d = t - s, wt = T(Q(k * t, n + 1)), wrong = (a, ...x) => x.filter((y) => y !== a);
    return claims(r, `Events follow a Poisson process with rate ${l} an hour. $N(t)$ counts those in the first $t$ hours, and $S_k$ is the time of event $k$. Which statements are true?`, [
      ['cov', (v) => `$\\mathrm{Cov}(N(${s}), N(${t})) = ${v}$`, l * s, wrong(l * s, 0, l * t, l * d), `$N(${t})$ is $N(${s})$ plus an independent count. Only the shared part counts, with variance $${l * s}$.`],
      ['more', (v) => `$E[N(${t}) \\mid N(${s}) = ${n}] = ${v}$`, n + l * d, wrong(n + l * d, l * t, Number.isInteger((n * t) / s) ? (n * t) / s : l * d), `The ${n} are kept, and the other ${plural(d, 'hour')} bring $${l * d}$ more on average.`],
      ['less', (v) => `$E[N(${s}) \\mid N(${t}) = ${n}] = ${v}$`, `$${T(Q(n * s, t))}$`, wrong(`$${T(Q(n * s, t))}$`, `$${l * s}$`), `Given ${n} in all, each is in the first ${plural(s, 'hour')} with chance $${T(Q(s, t))}$. The rate drops out.`].map((x, i) => (i === 1 ? (v) => `$E[N(${s}) \\mid N(${t}) = ${n}] = ${v.replace(/\$/g, '')}$` : x)),
      ['when', (v) => `$E[S_{${k}} \\mid N(${t}) = ${n}] = ${v}$`, wt, wrong(wt, T(Q(k * t, n)), T(Q(k, l))), `The ${n} times are like sorted uniform points, which split ${t} hours into ${n + 1} equal parts on average.`],
      ['free', `$N(${t}) - N(${s})$ is independent of $N(${s})$`, true, 'The two windows share no moment.'],
      ['joint', `$P(N(${s}) = ${k}, N(${t}) = ${n}) = P(N(${s}) = ${k})\\,P(N(${t}) = ${n})$`, false, `The windows overlap. Use $N(${t}) - N(${s})$ for the second factor.`],
    ], { data: { l, s, t, n, k } });
  }],
  [1950, 130, (r) => {
    const l = int(r, 2, 99), g = int(r, 20, 400) / 10, a = int(r, 1, 6), b = a + int(r, 1, 6), x = int(r, 40, 300), p = int(r, 1, 9) / 10, seen = Math.round(x * p) + int(r, 5, 30);
    return faulty(r, [
      { bad: 2, claim: `Buses come as a Poisson process, on average every ${g} minutes. You arrive at a random moment, long after they started. Then the gap between the last bus and your bus is ${g} minutes on average.`, lines: [`The gaps are exponential with mean ${g} minutes.`, 'Your arrival has nothing to do with the buses.', `So the gap you land in is a typical gap, with mean ${g} minutes.`], why: 'A long gap covers more time, so you are more likely to land in it. Your gap is not a typical one.', fix: `The wait ahead and the time since the last bus are each exponential with mean ${g}, so the mean is ${tidy(2 * g)} minutes.` },
      { bad: 1, claim: `Events have rate ${l} an hour. Then $P(N(1) = ${a}, N(2) = ${b})$ is $P(N(1) = ${a})\\,P(N(2) = ${b})$.`, lines: ['Counts in separate windows are independent.', `So the events $N(1) = ${a}$ and $N(2) = ${b}$ are independent.`, 'So the probability of both is the product.'], why: 'The first two hours contain the first hour, so these windows are not separate.', fix: `Write it as $N(1) = ${a}$ and $N(2) - N(1) = ${b - a}$. These are independent.` },
      { bad: 2, claim: `On average ${x} people an hour enter a shop, as a Poisson process, and each buys with probability ${p}, independently. This hour ${seen} people bought. Then this hour more people than usual left without buying.`, lines: [`On average ${tidy(round(x * p, 1))} people an hour buy, so ${seen} is more than usual.`, 'Buyers and non-buyers are both part of the people who enter.', 'More buyers point to more people, and so to more non-buyers.'], why: 'Splitting a Poisson stream at random gives two independent streams. The number of buyers says nothing about the others.', fix: `The expected number of non-buyers is still $${x} \\times ${tidy(1 - p)} = ${tidy(round(x * (1 - p), 1))}$.` },
      { bad: -1, claim: `Events have rate ${l} an hour. Then $P(S_2 > t) = e^{-${l}t}(1 + ${l}t)$, where $S_2$ is the time of the second event.`, lines: ['$S_2 > t$ means that the second event has not happened by time $t$.', 'That is the same as saying that at most one event happens by time $t$.', `The count by time $t$ is Poisson with mean $${l}t$.`, `So the probability is $e^{-${l}t} + ${l}t\\,e^{-${l}t}$.`], steps: ['A question about waiting became a question about counting.'] },
    ], ['A Poisson process can’t have two events in one hour.', 'The mean of an exponential is not defined here.', 'The rate must be 1 for this.'], { data: { l, g, a, b, x, p, seen } });
  }],
];

const split = [
  [1500, 110],
  [1750, 120, (r) => {
    const l = int(r, 2, 40), kind = pick(r, ['uni', 'fix', 'exp']), b = int(r, 1, 6), t = int(r, 1, 12) / 2, c = Math.min(t, b), m = kind === 'uni' ? l * (c - (c * c) / (2 * b)) : kind === 'fix' ? l * c : l * b * (1 - Math.exp(-t / b)), say = { uni: `a time uniform between 0 and ${plural(b, 'hour')}`, fix: `exactly ${plural(b, 'hour')}`, exp: `an exponential time with mean ${plural(b, 'hour')}` }[kind];
    return dp(`A museum opens empty. Visitors arrive as a Poisson process at ${l} an hour, and each stays for ${say}, independently. How many are inside on average ${plural(t, 'hour')} after opening?`, m, 2, [`Someone who came $u$ hours ago is still there with probability ${{ uni: `$1 - \\frac{u}{${b}}$ for $u \\le ${b}$`, fix: `1 if $u < ${b}$, otherwise 0`, exp: `$e^{-u/${b}}$` }[kind]}.`, `Keep each arrival with that probability and add over all arrival times: $${l}\\int_0^{${kind === 'exp' ? t : c}} ${{ uni: `\\left(1 - \\frac{u}{${b}}\\right)`, fix: '1', exp: `e^{-u/${b}}` }[kind]}\\,du = ${round(m, 3)}$.`, 'This is thinning with a chance that depends on time. So the number inside is itself Poisson with this mean.'], { data: { l, kind, b, t } });
  }],
  [1900, 120, (r) => {
    const l = 10 * int(r, 2, 40), p = int(r, 2, 19) / 20, q = int(r, 2, 19) / 20, a = Math.max(1, Math.round(l * p * (0.8 + 0.4 * r()))), b = Math.max(1, Math.round(l * q * (0.8 + 0.4 * r()))), c = Math.min(a, b, Math.round(l * p * q)), ans = tidy(a + b - c + l * (1 - p) * (1 - q)), [X, Y] = pick(r, [['misprints in a book', 'readers'], ['faults in a program', 'testers'], ['weeds in a field', 'gardeners'], ['craters in a photograph', 'observers']]);
    return num(`The number of ${X} is Poisson with mean ${l}. Two ${Y} search separately. The first finds each one with probability ${p}, the second with probability ${q}, all independently. The first finds ${a}, the second ${b}, and ${c} are found by both. What is now the expected total?`, ans, ['Sort them into four kinds: found by both, by the first only, by the second only, by neither. A random split of a Poisson number gives independent Poisson numbers.', `So the finds say nothing about the missed ones. Their mean is still $${l} \\times ${tidy(1 - p)} \\times ${tidy(1 - q)} = ${tidy(l * (1 - p) * (1 - q))}$.`, `Found by somebody: $${a} + ${b} - ${c} = ${a + b - c}$.`, `Total: ${ans}`], { near: 0.0015, data: { l, p, q, a, b, c } });
  }],
];

const uneven = [
  [1550, 110],
  [1750, 120, (r) => {
    const k = pick(r, [1, 2, 3, 0.5]), c = int(r, 1, 30) / 10, p = int(r, 1, 19) / 20, t = (((k + 1) * -Math.log(1 - p)) / c) ** (1 / (k + 1)), rate = `${co(c)}${k === 1 ? 't' : k === 0.5 ? '\\sqrt t' : `t^${k}`}`; if (t < 0.1) return null; const [W] = pick(r, [['A machine ages. It fails'], ['A storm builds up. Lightning strikes'], ['A shop has just opened. Customers arrive']]);
    return dp(`${W} as a Poisson process with rate $${rate}$ at time $t$ hours. By what time has the first event happened with probability ${p}?`, t, 2, ['No event by time $t$ means a Poisson count of 0, with chance $e^{-m(t)}$, where $m(t)$ is the area under the rate so far.', `$m(t) = \\int_0^t ${rate.replace(/t/g, 'u').replace('sqru', 'sqrt').replace('\\squ', '\\sqrt')}\\,du = \\frac{${c}\\,t^{${k + 1}}}{${k + 1}}$`, `Solve $e^{-m(t)} = ${tidy(1 - p)}$: $m(t) = ${round(-Math.log(1 - p), 4)}$, so $t \\approx ${round(t, 3)}$.`, 'Measured by $m(t)$ instead of the clock, the events come at rate 1. Changing the rate only changes the clock.'], { data: { k, c, p } });
  }],
  [1900, 130, (r) => {
    const n = int(r, 2, 6), k = int(r, 0, n), a = int(r, 0, 6), b = int(r, 1, 6), Tt = int(r, 2, 8), s = int(r, 1, Tt - 1), m = (t) => Q(2 * a * t + b * t * t, 2), p = Q(m(s)[0] * m(Tt)[1], m(s)[1] * m(Tt)[0]), ans = mul(choose(n, k), pow(p, k), pow(sub(1, p), n - k)); void sum; void val;
    return exact(`Events follow a Poisson process whose rate at time $t$ hours is $${a ? `${a} + ` : ''}${co(b)}t$. Exactly ${n} happened in the first ${Tt} hours. What is the probability that ${k === 0 ? 'none' : `exactly ${k}`} of them happened in the first ${s === 1 ? 'hour' : `${s} hours`}?`, ans, [`Given the count, the ${n} times are independent. Each has density proportional to the rate, not uniform.`, `The areas under the rate are $${T(m(s))}$ up to ${s} and $${T(m(Tt))}$ up to ${Tt}. So each is early with probability $${T(p)}$.`, `$\\binom{${n}}{${k}}\\left(${T(p)}\\right)^{${k}}\\left(${T(sub(1, p))}\\right)^{${n - k}} = ${T(ans)}$`], { data: { n, k, a, b, T: Tt, s } }, 99999);
  }],
];

export default [
  S('count-or-wait', 'Counting or waiting', wait, '25.1'),
  S('mix-and-split', 'Streams mixed and split', split, 25),
  S('uneven-rates', 'When the rate changes', uneven, '25.2'),
];
