// More arguments for the find-the-fault levels of chapters 25 to 40. Written like those in wide-a.js.
import { int, pick, round } from '../kit.js';
import { Q, T, div, add, tidy, choose, range, co, Phi } from './wide-tools.js';

const tenth = (r, a, b) => int(r, a, b) / 10, cent = (r, a, b) => int(r, a, b) / 100, lb = Math.log2;

export default {
  'poisson-process#0': {
    'later-hours': (r) => {
      const l = tenth(r, 1, 12), a = int(r, 1, 6), b = int(r, 1, 6), [Many, one] = pick(r, [['Calls', 'call'], ['Faults', 'fault'], ['Orders', 'order']]);
      return { bad: 2, claim: `${Many} form a Poisson process at ${l} an hour. No ${one} came in the first ${a} hours. Then the first ${a + b} hours pass without any ${one} with probability $1 - e^{-${tidy(l * a)}} + e^{-${tidy(l * (a + b))}}$.`,
        lines: [`${a} hours without any ${one} have probability $e^{-${l} \\cdot ${a}} = e^{-${tidy(l * a)}}$.`, `${a + b} hours without any ${one} have probability $e^{-${l} \\cdot ${a + b}} = e^{-${tidy(l * (a + b))}}$.`, `The first ${a} hours are known to be empty, so the missing probability $1 - e^{-${tidy(l * a)}}$ is added to the second number.`],
        why: 'What is ruled out is not added to one case. All remaining cases are scaled up together, by dividing.', fix: `The probability is $\\frac{e^{-${tidy(l * (a + b))}}}{e^{-${tidy(l * a)}}} = e^{-${tidy(l * b)}}$: only the later hours still count.`,
        not: ['Empty hours at the start make a Poisson process slower, so the rate has to be changed.', 'The chance that nothing happens falls with the root of the time and not with the time.', `The two stretches of time overlap, so no chance can be given for the first ${a + b} hours.`], d: { l, a, b } };
    },
  },

  'near-full-load#4': {
    'two-lines': (r) => {
      const m = int(r, 10, 80), l = int(r, Math.ceil(m / 2), m - 1), rho = l / m;
      return { bad: 2, claim: `Two desks each serve ${m} people an hour, in exponential times. Each has its own line with ${l} arrivals an hour, all at random. The two lines are joined into one that feeds both desks. Then the average wait stays the same.`,
        lines: [`In both cases ${2 * l} people an hour come, and the desks can serve $2 \\cdot ${m} = ${2 * m}$.`, `So in both cases each desk is busy for a fraction $${T(Q(l, m))}$ of the time.`, 'The wait depends only on how busy the desks are, so it is the same in both cases.'],
        why: 'With two lines a desk can stand idle while people wait at the other. With one line this never happens.', fix: `The wait in line falls to $${T(Q(l, l + m))}$ of what it was, which is less than half.`,
        not: ['When the lines are joined, more people come in an hour than before.', 'With one line each desk is busy only half as much as before.', 'Two desks can’t serve twice as many people in an hour as one desk.', 'With one line the desks are busy for more of the time than before, because every person now has to be looked after by both of them.'], d: { m, l, rho } };
    },
    'steady-service': (r) => {
      const m = int(r, 10, 90), l = int(r, Math.ceil(m / 2), m - 1);
      return { bad: 1, claim: `At a desk ${l} people an hour come at random, and a service takes $\\frac{1}{${m}}$ of an hour on average. Whether all services last exactly this long or vary like exponential times, the average wait in line is the same.`,
        lines: [`In both cases the desk is busy for a fraction $${T(Q(l, m))}$ of the time.`, 'The average wait in line is fixed by the rate of arrivals and by the mean service time.', 'Both of these are the same in the two cases, so the average waits are equal.'],
        why: 'The wait also depends on how much service times vary. One long service holds up everybody behind it.', fix: 'Without any variation the average wait in line is only half of that with exponential times.',
        not: ['The desk is busy for less of the time when all services last equally long.', 'With random arrivals no average wait exists, however the services are.', 'Equal service times would make the arrivals regular too.', 'The share of the time in which the desk is busy can’t be found from the two rates alone, it also needs the spread of the service times.'], d: { m, l } };
    },
    'count-to-time': (r) => {
      const m = int(r, 10, 90), l = int(r, Math.ceil(m / 2), m - 1);
      return { bad: -1, claim: `In an M/M/1 queue with ${l} arrivals and ${m} services an hour, somebody who arrives stays $${T(Q(1, m - l))}$ of an hour on average.`,
        lines: [`$k$ people are present with probability $(1 - \\rho)\\rho^k$, where $\\rho = ${T(Q(l, m))}$.`, `So on average $\\frac{\\rho}{1 - \\rho} = ${T(Q(l, m - l))}$ people are present.`, 'By Little’s law this is the rate of arrivals times the mean time that a person stays.', `So the mean time is $${T(Q(l, m - l))} \\div ${l} = ${T(Q(1, m - l))}$ of an hour.`],
        steps: ['It depends only on the gap between the two rates.'],
        not: ['Little’s law holds only when services have a fixed length.', 'The chances of the different numbers do not add up to 1.', 'The people present must be counted without the one who is being served.', 'The mean time is the number of people present times the rate of services.'], d: { m, l } };
    },
  },

  'beat-a-fair-game#3': {
    'fair-share-kept': (r) => {
      const [u, w] = pick(r, [[1.5, 0.5], [2, 0.5], [1.2, 0.8], [1.6, 0.6], [3, 0.5], [1.8, 0.4], [1.25, 0.5], [1.4, 0.7]]), a = 10 * int(r, 1, 90), p = Q(Math.round(100 * (1 - w)), Math.round(100 * (u - w)));
      return { bad: 2, claim: `You start with £${a}. In every round your money is multiplied by ${u} with probability $${T(p)}$ and by ${w} otherwise. After very many rounds you most likely have about £${a}.`,
        lines: [`On average a round multiplies the money by $${T(p)} \\cdot ${u} + ${T(Q(p[1] - p[0], p[1]))} \\cdot ${w} = 1$.`, `So your money is a martingale, and after any number of rounds its expected value is £${a}.`, `What is expected is also what is likely in the end, so you most likely have about £${a}.`],
        why: 'The expected value is held up by a few huge wins that become ever rarer. Nearly every run goes to 0.', fix: 'The logarithm of the money is what adds up, and its mean change in a round is below 0.',
        not: ['The money is not a martingale, because the two factors are not equally far from 1.', 'The expected value falls from round to round, because a loss takes away more than a win brings.', 'A martingale that is never negative can grow without limit with probability 1.'], d: { u, w, a } };
    },
    'squares-too': (r) => {
      const a = int(r, 2, 60), s = int(r, 1, 9), n = int(r, 2, 40);
      return { bad: 1, claim: `You have £${a}, may go into debt, and bet £${s} on a fair coin ${n} times. $M$ is your money at the end. Then $E[M^2] = ${a * a}$.`,
        lines: ['Your money $M_k$ after $k$ rounds is a martingale: given the past, the next value is on average the present one.', 'So $M_k^2$ is a martingale too: given the past, its next value is on average the present one.', `So $E[M^2]$ is its value at the start, $${a}^2 = ${a * a}$.`],
        why: 'The square of a fair game grows on average. A curve that bends upwards turns up-and-down moves into a gain.', fix: `Each round adds ${s * s} to the expected square, so $E[M^2] = ${a * a} + ${n} \\cdot ${s * s} = ${a * a + n * s * s}$.`,
        not: ['Your money is not a martingale, because you may go into debt.', 'The mean of a martingale can change from one round to the next.', 'The expected value of the square is 0, because the bets are fair.'], d: { a, s, n } };
    },
    'mean-one-factors': (r) => {
      const a = int(r, 1, 90), n = int(r, 2, 60), k = pick(r, [2, 3, 4, 5]);
      return { bad: -1, claim: `You start with £${a}. In each round your money is multiplied by ${k} with probability $\\frac{1}{${k}}$, and otherwise it is lost. After ${n} rounds you hold £${a} on average, but you hold nothing with probability $1 - \\frac{1}{${k}^{${n}}}$.`,
        lines: [`Given the past, a round turns the money $m$ into $\\frac{1}{${k}} \\cdot ${k}m = m$ on average, so the money is a martingale.`, `The number of rounds is fixed, so the expected money at the end is that at the start, £${a}.`, `You still hold something only if you won all ${n} rounds, which has probability $\\frac{1}{${k}^{${n}}}$.`],
        steps: ['The mean of a martingale can sit entirely on an event that nearly never happens.'],
        not: ['The money is not a martingale, because in most rounds it is lost.', 'The expected money must tend to 0, as the chance to hold anything does.', 'After a loss the game can recover, so holding nothing at the end is less likely.', 'A martingale needs steps of the same size in every round.'], d: { a, n, k } };
    },
  },

  'the-extra-term#3': {
    'two-moments': (r) => {
      const s = int(r, 1, 40), t = s + int(r, 1, 40);
      return { bad: 1, claim: `W is a standard Brownian motion with $W(0) = 0$. Then $W(${s}) + W(${t})$ is normal with variance ${s + t}.`,
        lines: [`$W(${s})$ is normal with variance ${s}, and $W(${t})$ is normal with variance ${t}.`, `The variances add, so the sum has variance $${s} + ${t} = ${s + t}$.`, 'A sum of values of one Brownian motion is normal, and so the claim holds.'],
        why: `Variances add only without covariance. The path up to time ${s} is part of both values, so their covariance is ${s}.`, fix: `The variance is $${s} + ${t} + 2 \\cdot ${s} = ${3 * s + t}$.`,
        not: ['A sum of two values that depend on each other can’t be normal.', `$W(${t})$ has variance $${t} - ${s}$, because it starts at time ${s}.`, 'The standard deviations must be added and not the variances.'], d: { s, t } };
    },
    'zoomed-in': (r) => {
      const c = int(r, 2, 60), h = int(r, 1, 30);
      return { bad: -1, claim: `W is a standard Brownian motion with $W(0) = 0$. Then $B(t) = ${c}\\,W\\left(\\frac{t}{${c * c}}\\right)$ is one too, and $B(${h})$ has variance ${h}.`,
        lines: ['$B$ starts at 0, and its path has no jumps, because that of $W$ has none.', 'Changes of $B$ over separate stretches of time are multiples of changes of $W$ over separate stretches, so they are independent.', `The change of $B$ over a stretch of length $h$ is ${c} times a normal variable with variance $\\frac{h}{${c * c}}$. So it is normal with variance $${c}^2 \\cdot \\frac{h}{${c * c}} = h$.`, `This is all that is asked of a standard Brownian motion. For $h = ${h}$ the variance is ${h}.`],
        steps: ['A Brownian path looks the same at every scale, if heights are scaled with the root of time.'],
        not: ['A factor before the motion multiplies the variance once and not by its square.', 'Speeding up time makes changes over separate stretches depend on each other.', 'The path of $B$ is smooth, because it has been scaled.', 'A standard Brownian motion must end where it began.'], d: { c, h } };
    },
    'same-at-each-time': (r) => {
      const a = tenth(r, 1, 90), b = tidy(a + tenth(r, 1, 90));
      return { bad: 1, claim: `W is a standard Brownian motion with $W(0) = 0$, and $M(t)$ is its highest value up to time $t$. Then with positive probability $M(${b}) < M(${a})$.`,
        lines: ['By the reflection principle, $M(t)$ has the same distribution as $|W(t)|$ for each time $t$.', 'So the two processes $M$ and $|W|$ behave in the same way.', `$|W|$ is lower at time ${b} than at time ${a} with positive probability, so $M$ is too.`],
        why: 'Equal distributions at every single time say nothing about how the values at two times hang together.', fix: 'A highest value so far can never fall.',
        not: ['The highest value has the distribution of $2W(t)$ and not that of $|W(t)|$.', '$|W|$ never falls, because it is never negative.', 'The highest value up to a time is not a random variable, because it depends on the whole path and not on one value of it.'], d: { a, b } };
    },
    'mean-one': (r) => {
      const k = int(r, 1, 9), t = int(r, 1, Math.min(60, Math.floor(600 / k / k))), g = Q(k * k, 2), G = Q(k * k * t, 2);
      return { bad: -1, claim: `W is a standard Brownian motion with $W(0) = 0$. Then $E\\left[e^{${co(k)}W(${t}) - ${T(G)}}\\right] = 1$, but the variable in the brackets is below 1 more often than not.`,
        lines: [`$${co(k)}W(${t})$ is normal with mean 0 and variance $${k * k * t}$, so $E\\left[e^{${co(k)}W(${t})}\\right] = e^{${T(G)}}$.`, `The factor $e^{-${T(G)}}$ is a fixed number, so the mean asked for is $e^{-${T(G)}}e^{${T(G)}} = 1$.`, `The variable is below 1 exactly when $${co(k)}W(${t}) < ${T(G)}$.`, `That is more than half of the cases, as $${T(G)}$ lies above 0, the median of $W(${t})$.`],
        steps: [`$e^{${co(k)}W(t) - ${T(g)}t}$ has mean 1 at every time $t$: it is a martingale.`],
        not: ['The mean of an exponential is the exponential of the mean, so the first mean is 1.', 'A variable with mean 1 is above 1 in half of all cases.', 'A fixed factor may not be taken out of a mean when it is not a whole number.', 'The variance of a multiple of $W$ grows with the multiple and not with its square.'], d: { k, t } };
    },
  },

  'bridge-ito#1': {
    'tied-down': (r) => {
      const n = int(r, 2, 6), k = int(r, 1, n - 1), m = int(r, 1, 30), T0 = n * m, t = k * m, wrong = Q(t * (n + k), n), right = Q(t * (n - k), n);
      return { bad: 1, claim: `W is a standard Brownian motion from 0, and $B(t) = W(t) - \\frac{t}{${T0}}W(${T0})$. Then $B(${t})$ has variance $${T(wrong)}$.`,
        lines: [`$W(${t})$ has variance ${t}, and $${T(Q(k, n))}W(${T0})$ has variance $${T([k * k, n * n])} \\cdot ${T0} = ${T(Q(k * k * m, n))}$.`, `The variance of a difference is the sum of the variances, $${t} + ${T(Q(k * k * m, n))} = ${T(wrong)}$.`, `So $B(${t})$ has variance $${T(wrong)}$.`],
        why: `Variances add up like this only for independent terms. Here both contain the path up to time ${t}, and their covariance lowers the variance.`, fix: `Twice the covariance, $2 \\cdot ${T(Q(k, n))} \\cdot ${t}$, has to be taken away. That leaves $${T(right)}$.`,
        not: ['A factor before $W$ changes its variance by the factor itself and not by its square.', `$W(${T0})$ is 0, because $B$ comes back to 0 at time ${T0}.`, 'The variance of a difference is the difference of the variances.'], d: { t, T: T0 } };
    },
    'weighted-steps': (r) => {
      const c = int(r, 1, 9), t = int(r, 1, 12), v = Q(c * c * t ** 3, 3);
      return { bad: -1, claim: `W is a standard Brownian motion from 0. Then $\\int_0^{${t}} ${co(c)}s\\,dW(s)$ has mean 0 and variance $${T(v)}$.`,
        lines: [`Cut the time into short pieces. The integral is close to a sum of terms $${co(c)}s\\,\\Delta W$, one for each piece.`, 'The $\\Delta W$ are independent with mean 0, and each has the length $\\Delta s$ of its piece as variance.', `So the sum has mean 0 and variance $\\sum ${co(c * c)}s^2\\,\\Delta s$.`, `For ever finer pieces this tends to $\\int_0^{${t}} ${co(c * c)}s^2\\,ds = ${T(v)}$.`],
        steps: ['The weights are squared, and the squares of the steps add up to the time.'],
        not: ['The variances of the terms may not be added, because all pieces belong to one path.', 'The mean is not 0, because the weights are all positive.', 'The variance of a step is the square of its length in time.', 'The weights enter the variance as they are and not squared.'], d: { c, t } };
    },
  },

  'bias-that-pays#4': {
    'one-mean-each': (r) => {
      const n = 10 * int(r, 2, 90), k = int(r, 2, 6), s = int(r, 2, 40);
      return { bad: 2, claim: `Each of ${n} objects has its own unknown weight and is weighed ${k} times, with independent normal errors of variance ${s}. The maximum likelihood estimate of this variance is close to ${s}.`,
        lines: [`The best guess for the weight of an object is the average of its ${k} readings.`, `The best guess for the variance is then the average of all ${n * k} squared distances from these averages.`, `It rests on ${n * k} independent readings, and maximum likelihood finds the true value when there are many. So it is close to ${s}.`],
        why: 'That needs a fixed number of unknowns. Here every new object brings a new unknown weight, and the errors in these do not die out.', fix: `Each object’s ${k} squared distances add up to only $${k - 1} \\cdot ${s}$ on average. So the estimate is close to $\\frac{${k - 1}}{${k}} \\cdot ${s} = ${T(Q((k - 1) * s, k))}$, however many objects there are.`,
        not: ['The average of the readings is not the most likely weight, because the variance is not known.', 'The errors can’t be told apart from the weights, so no guess for the variance exists.', 'The best guess for the variance uses one distance for each object and not one for each reading.'], d: { n, k, s } };
    },
    'pulled-in': (r) => {
      const c = pick(r, [0.5, 0.6, 0.7, 0.8, 0.9]), th = int(r, 1, 9), v = int(r, 1, 60), bias = tidy((c - 1) * th), one = tidy(bias * bias + c * c * v); if (Math.abs(one - v) < 1e-9) return null;
      return { bad: -1, claim: `$\\bar X$ is an unbiased estimator with variance ${v}. If the true value is ${th}, the biased estimator $${c}\\bar X$ has ${one < v ? 'a smaller' : 'a larger'} mean squared error than $\\bar X$.`,
        lines: [`$${c}\\bar X$ has mean $${c} \\cdot ${th} = ${tidy(c * th)}$, so its bias is ${bias}.`, `Its variance is $${c}^2 \\cdot ${v} = ${tidy(c * c * v)}$.`, `Its mean squared error is variance plus squared bias, $${tidy(c * c * v)} + ${tidy(bias * bias)} = ${one}$.`, `For $\\bar X$ it is ${v}, which is ${one < v ? 'more' : 'less'}.`],
        steps: ['Whether pulling an estimate towards 0 pays depends on the true value, which nobody knows.'],
        not: ['The bias must be added as it is, without squaring it.', 'A biased estimator always has the larger mean squared error, so the comparison must be wrong.', 'A factor changes the variance by the factor and not by its square.', 'The mean squared error of $\\bar X$ is its squared bias, which is 0.'], d: { c, th, v } };
    },
  },

  'worth-of-a-prior#3': {
    'flat-everywhere': (r) => {
      const u = int(r, 5, 95) / 100, x = tidy(u * u);
      return { bad: 1, claim: `You know nothing about the chance $p$ of a coin, so your prior for $p$ is uniform on $(0, 1)$. Then $p^2$, the chance of two heads in a row, is at most ${x} with probability ${x}.`,
        lines: ['The uniform prior says $P(p \\le u) = u$ for every $u$ between 0 and 1.', 'Whoever knows nothing about $p$ knows nothing about $p^2$ either, so $p^2$ is uniform on $(0, 1)$ too.', `So $P(p^2 \\le ${x}) = ${x}$.`],
        why: 'A distribution that is flat for $p$ is not flat for $p^2$. “Knowing nothing” does not pick out one distribution.', fix: `$p^2 \\le ${x}$ means $p \\le ${u}$, and that has probability ${u}.`,
        not: ['A uniform prior says that all values up to $u$ have the same probability $u$.', 'The chance of two heads in a row is $2p$ and not $p^2$.', 'A prior may be used only after the first data have been seen.'], d: { u } };
    },
    'shut-out': (r) => {
      const c = 5 * int(r, 8, 17), t = Math.min(97, c + int(r, 3, 12)), n = 100 * int(r, 2, 40);
      return { bad: 1, claim: `Your prior for the chance $p$ of a coin is uniform between 0 and ${c / 100}. In truth $p = ${t / 100}$. After ${n} tosses and more, your opinion gathers around ${t / 100}.`,
        lines: [`The prior gives the same density to every $p$ between 0 and ${c / 100}, and none to larger values.`, 'With enough data the likelihood outweighs any prior.', `So your opinion gathers where the likelihood is highest, and in the long run that is at ${t / 100}.`],
        why: `The posterior is the prior times the likelihood. Where the prior is 0 it stays 0, whatever the data say.`, fix: `Your opinion gathers just below ${c / 100}, the allowed value nearest to the truth.`,
        not: ['A uniform prior has to reach from 0 to 1, or it is not a distribution.', `In the long run the likelihood is highest at ${c / 100} and not at the true value.`, 'The likelihood depends on the prior, so it can’t outweigh it.'], d: { c, t, n } };
    },
    'prior-twice': (r) => {
      const a = int(r, 2, 15), b = int(r, 2, 15), k = int(r, 1, 30), l = int(r, 1, 30), n = k + int(r, 1, 30), m = l + int(r, 1, 30);
      return { bad: 2, claim: `Two labs start from the same prior $\\text{Beta}(${a}, ${b})$. One sees ${k} successes in ${n} trials, the other ${l} in ${m}. Together they should believe $\\text{Beta}(${2 * a + k + l}, ${2 * b + n - k + m - l})$.`,
        lines: [`The first lab ends with $\\text{Beta}(${a + k}, ${b + n - k})$.`, `The second lab ends with $\\text{Beta}(${a + l}, ${b + m - l})$.`, `Independent evidence adds up, so add the numbers of the two results: $\\text{Beta}(${2 * a + k + l}, ${2 * b + n - k + m - l})$.`],
        why: 'The trials are independent evidence, but both results also contain the shared prior. Adding them counts it twice.', fix: `One prior and all the trials give $\\text{Beta}(${a + k + l}, ${b + n - k + m - l})$.`,
        not: ['A lab must add its trials to both numbers of the prior and not its successes to the first.', 'Two labs with different data can’t start from the same prior.', 'The results of two labs may be combined only when both made equally many trials.'], d: { a, b, k, l, n, m } };
    },
    'next-two': (r) => {
      const a = int(r, 1, 30), b = int(r, 1, 30), s = a + b, p = Q(a * (a + 1), s * (s + 1));
      return { bad: -1, claim: `Your opinion about the chance $p$ is $\\text{Beta}(${a}, ${b})$. Then the next two trials are both successes with probability $${T(p)}$, which is more than the square of the chance for one success.`,
        lines: [`The next trial is a success with probability $E[p] = \\frac{${a}}{${a} + ${b}} = ${T(Q(a, s))}$.`, `After it your opinion is $\\text{Beta}(${a + 1}, ${b})$, so the second is a success with probability $${T(Q(a + 1, s + 1))}$.`, `So both have probability $${T(Q(a, s))} \\cdot ${T(Q(a + 1, s + 1))} = ${T(p)}$.`, `The second factor is larger than the first, so this is more than $\\left(${T(Q(a, s))}\\right)^2$.`],
        steps: ['Given $p$ the trials are independent, but for you the first says something about the second.'],
        not: ['The trials are independent, so both chances have to be the same.', 'After a success your opinion must not change, because the coin has not changed.', 'The chance of the next success is the most likely value of $p$ and not its mean.', 'The two chances have to be added.'], d: { a, b } };
    },
  },

  'evidence-against-chance#4': {
    'tiny-but-sure': (r) => {
      const n = pick(r, [250000, 1000000, 4000000, 16000000, 25000000]), s = 10 * int(r, 2, 30), root = Math.sqrt(n), se = s / root, z = tenth(r, 40, 90), d = tidy(z * se);
      return { bad: 2, claim: `A new route was tried on ${n} trips. Trips now take ${d} seconds less on average, while single trips have standard deviation ${s} seconds. So the new route saves a lot of time.`,
        lines: [`The average has standard error $\\frac{${s}}{\\sqrt{${n}}} = ${tidy(se)}$ seconds.`, `So the change is $\\frac{${d}}{${tidy(se)}} = ${z}$ standard errors, and chance alone would almost never bring this.`, 'The evidence is overwhelming, so the effect must be a large one.'],
        why: 'The number of standard errors says how sure the change is, not how large. With so many trips even a tiny change is sure.', fix: `The change is ${round(d / s, 4)} standard deviations of a trip. Whether ${d} seconds matter is not a question for a test.`,
        not: ['The standard error of an average does not get smaller with the number of trips.', 'A change can be measured in standard errors only when single trips are normal.', 'Chance alone brings a change like this quite often when so many trips are made.'], d: { n, s, z, dd: d } };
    },
    'not-ruled-out': (r) => {
      const se = int(r, 2, 40), z = tenth(r, 4, 17), d = tidy(z * se), hi = tidy(d + 1.96 * se), lo = tidy(d - 1.96 * se), D = Math.floor(hi - 0.2 * se);
      return { bad: -1, claim: `A treatment raises a value by ${d} on average, with standard error ${se}. The test at 5% does not reject “no effect”. But it would not reject an effect of ${D} either.`,
        lines: [`${d} is ${z} standard errors, which is less than 1.96, so “no effect” is not rejected.`, `The 95% interval is $${d} \\pm 1.96 \\cdot ${se}$, from ${lo} to ${hi}.`, `${D} lies in this interval, so a test of “the effect is ${D}” would not reject that.`],
        steps: ['“Not significant” means that the data leave the question open. It is no proof of “no effect”.'],
        not: ['A test that does not reject has shown that there is no effect, so no other effect is possible.', 'The interval has to be drawn around 0 and not around the result.', 'An effect can be tested only if it was found to be significant before.', 'The interval reaches one standard error to each side.'], d: { se, z, D } };
    },
  },

  'evidence-against-chance#1': {
    'last-step': (r) => {
      const root = int(r, 3, 15), n = root * root, s = int(r, 1, 9) * root, m = int(r, 20, 300), se = s / root, z = tenth(r, 5, 14), x = tidy(m + z * se), p = tidy(1 - Phi(z)), what = pick(r, ['bags of rice', 'light bulbs', 'pupils', 'batteries', 'seedlings']);
      return { bad: 3, claim: `$H_0$ says that ${what} have mean ${m}, and the alternative says more. The standard deviation ${s} is known. ${n} independent ones average ${x}. This shows that the mean is ${m}.`,
        lines: [`If $H_0$ is true, the average has mean ${m} and standard deviation $\\frac{${s}}{\\sqrt{${n}}} = ${se}$.`, `The result lies $\\frac{${tidy(x - m)}}{${se}} = ${z}$ of these above the mean.`, `If $H_0$ is true, an average this large or larger has probability ${p}. That is not rare.`, `So $H_0$ is not rejected, and this shows that the mean is ${m}.`],
        why: `The result also fits many other means, such as ${x}. A test that does not reject proves nothing.`, fix: 'It only says that these data are no strong evidence against $H_0$.',
        not: [`The spread of the average is ${s}, because the standard deviation is known.`, 'The chance of exactly this average has to be used, not that of a larger one too.', 'The result lies below the mean, so the other side of the table is needed.'], d: { n, s, m, x, z } };
    },
  },

  'shared-information#3': {
    'both-together': (r) => {
      const n = int(r, 2, 900);
      return { bad: 2, claim: `$X$ and $Y$ are independent and uniform on $0, 1, \\ldots, ${n - 1}$. $Z$ is the remainder of $X + Y$ divided by ${n}. Then the pair $(X, Y)$ tells nothing about $Z$.`,
        lines: ['Whatever $X$ is, $Z$ is uniform, because $Y$ is. So $X$ tells nothing about $Z$.', 'In the same way $Y$ tells nothing about $Z$.', 'Two sources that each tell nothing tell nothing together.'],
        why: 'What two sources tell together can be more than the sum of what each tells alone. Here both together fix $Z$.', fix: `The pair tells $\\log_2 ${n} \\approx ${round(lb(n), 2)}$ bits, all there is to know.`,
        not: ['$X$ does tell something about $Z$, because $Z$ is computed from $X$, so the first line is already false.', '$Z$ is not uniform, because sums of uniform numbers gather in the middle and are rare at the two ends.', 'Shared information is defined only for variables that are not independent.'], d: { n } };
    },
    'nothing-lost': (r) => {
      const n = int(r, 2, 90), m = int(r, 2, 90);
      return { bad: 1, claim: `$X$ is uniform on ${n} whole numbers in a row, $Y$ is uniform on ${m} in a row, and they are independent. Then $H(X + Y) = \\log_2 ${n * m}$.`,
        lines: [`$X$ and $Y$ are independent, so the pair has entropy $\\log_2 ${n} + \\log_2 ${m} = \\log_2 ${n * m}$.`, '$X + Y$ is worked out from the pair, so it has the same entropy as the pair.', `So $H(X + Y) = \\log_2 ${n * m}$.`],
        why: 'Different pairs give the same sum, and the sum doesn’t tell which it was. Working something out can lose information.', fix: `The sum has only ${n + m - 1} values, so its entropy is at most $\\log_2 ${n + m - 1}$.`,
        not: ['Entropies of independent variables have to be multiplied and not added.', 'A uniform variable has entropy 0, because no value of it is any more special than the others.', '$X + Y$ can’t be worked out from the pair, because both of its parts are random.'], d: { n, m } };
    },
    'yes-or-no': (r) => {
      const n = int(r, 3, 5000), k = Math.ceil(lb(n) - 1e-9);
      return { bad: -1, claim: `One of ${n} equally likely things is to be found by yes or no questions. If the answers always settle it, at least ${k} questions are needed in the worst case.`,
        lines: ['An answer has two values, so it carries at most 1 bit, however clever the question is.', '$q$ answers together carry at most $q$ bits.', `To settle it, the answers have to carry the whole entropy, which is $\\log_2 ${n} \\approx ${round(lb(n), 2)}$ bits.`, `So $q$ is at least that, and as a whole number at least ${k}.`],
        steps: ['Questions that halve what is left come closest to this limit.'],
        not: ['An answer can carry more than 1 bit when a yes is very surprising, so the first line is false.', 'The entropies of several answers may never be added.', 'The entropy of equally likely things is their number and not its logarithm.', 'A good order of the questions can beat this number in the worst case.'], d: { n, k } };
    },
    'less-less': (r) => {
      const n = int(r, 2, 60), m = int(r, 2, 60);
      return { bad: 2, claim: `$X$ has ${n} possible values and $Y$ has ${m}. Learning a third thing $Z$ first can only make smaller what $Y$ then tells about $X$: $H(X \\mid Z) - H(X \\mid Y, Z) \\le H(X) - H(X \\mid Y)$.`,
        lines: ['Knowing more lowers the uncertainty on average, so $H(X \\mid Z) \\le H(X)$.', 'For the same reason $H(X \\mid Y, Z) \\le H(X \\mid Y)$.', 'Take the second inequality from the first: $H(X \\mid Z) - H(X \\mid Y, Z) \\le H(X) - H(X \\mid Y)$.'],
        why: 'Inequalities may be added but not subtracted. The larger the second gap is, the larger is the left side.', fix: 'It can go up from nothing. $Z$ may be the key that makes the message $Y$ readable.',
        not: ['Learning $Z$ can raise the uncertainty about $X$ on average, so the first line is false.', 'The second line holds only when $Y$ and $Z$ are independent.', 'What $Y$ tells about $X$ is the sum of two entropies and not their difference.'], d: { n, m } };
    },
  },

  'training-as-climbing#3': {
    'always-no': (r) => {
      const p = tenth(r, 5, 90), acc = tidy(100 - p - tenth(r, 1, 30)), [what, one] = pick(r, [['payments', 'a fraud'], ['scans', 'a tumour'], ['parts', 'a fault'], ['messages', 'a threat']]);
      return { bad: 1, claim: `In ${p}% of the ${what} there is ${one}. A model says yes or no for each, and on new ${what} it is right in ${acc}% of the cases. So it has learned to tell which ones have ${one}.`,
        lines: [`The ${what} were new, so ${acc}% is an honest estimate of how often the model is right.`, 'A model that has learned nothing is right in about 50% of the cases.', `${acc}% is far more, so the model has learned to tell them apart.`],
        why: `With one class as rare as this, always saying no is right in ${tidy(100 - p)}% of the cases. That needs no learning.`, fix: `The model is even below that. Ask how many of the cases with ${one} it finds.`,
        not: ['How often a model is right can’t be estimated from new cases, because it was not trained on them.', 'A model that is right this often on new cases must have seen them in training.', 'A model must be right in every case before one can say that it has learned anything.'], d: { p, acc } };
    },
    'more-is-better': (r) => {
      const n = 10 * int(r, 3, 60), k = int(r, 2, 9), m = k + int(r, 2, Math.min(18, n - k - 4));
      return { bad: 2, claim: `A linear model with ${k} inputs is trained on ${n} points. Then more inputs are added, ${m} in all, and it is trained again on the same points. So it now predicts new points better.`,
        lines: [`With the new weights set to 0 the larger model does what the smaller one did, so its best fit to the ${n} points is at least as good.`, 'So its error on the training points can’t go up.', 'A model that fits its data better has found more of the rule behind them, so its error on new points goes down as well.'],
        why: 'Part of the better fit is to the noise of these very points. New points have other noise, so their error can go up.', fix: `If the new inputs are useless, the mean squared error on new points grows: each input costs about $\\frac{1}{${n}}$ of the noise variance.`,
        not: ['The larger model can’t copy the smaller one, because it has other inputs.', 'The error on the training points goes up with every input, because there is more to learn.', 'Weights of 0 are not allowed in a model that is trained.'], d: { n, k, m } };
    },
    'other-units': (r) => {
      const c = pick(r, [10, 100, 1000, 60, 24, 12, 7]), w = tenth(r, 1, 90), n = int(r, 10, 900);
      return { bad: -1, claim: `A logistic model without any prior is trained on ${n} points, and its best weight for the input $x$ is ${tidy(w * c)}. If $x$ is written in other units, so that its values are ${c} times as large, the best weight becomes ${w} and all predictions stay the same.`,
        lines: [`For each weight $w$ on the old values the weight $\\frac{w}{${c}}$ on the new ones gives the same product, since $\\frac{w}{${c}} \\cdot ${c}x = wx$.`, 'So the two sets of possible models make the same predictions, one for one.', 'The likelihood depends only on the predictions, so the best ones are the same.', `So the best weight is $\\frac{${tidy(w * c)}}{${c}} = ${w}$.`],
        steps: ['With a prior on the weights this is no longer true, because a prior does see the units.'],
        not: ['Larger values of an input need a larger weight, so the weight has to be multiplied.', 'The likelihood changes with the units, so other weights are best.', 'A model without a prior has no best weights.', 'A change of units makes the points depend on each other.'], d: { c, w, n } };
    },
    'odds-not-chance': (r) => {
      const k = int(r, 2, 6), p = cent(r, 5, 95); if (k * p >= 0.98) return null; const o = (k * p) / (1 - p);
      return { bad: 2, claim: `In a logistic model the weight of $x$ is $\\ln ${k}$, and for some $x$ the model gives probability ${p}. If $x$ grows by 1, it gives probability ${tidy(k * p)}.`,
        lines: [`When $x$ grows by 1, the log-odds grow by $\\ln ${k}$.`, `So the odds are multiplied by $e^{\\ln ${k}} = ${k}$.`, `So the probability becomes ${k} times as large, $${k} \\cdot ${p} = ${tidy(k * p)}$.`],
        why: 'The odds $\\frac{p}{1 - p}$ are multiplied, not the probability. For probabilities that are not small this differs a lot.', fix: `The odds go from $\\frac{${p}}{${tidy(1 - p)}} \\approx ${round(p / (1 - p), 3)}$ to about ${round(o, 3)}, so the probability becomes about ${round(o / (1 + o), 3)}.`,
        not: ['The weight acts on the probability directly, and the log-odds play no part in the model.', 'Growing log-odds make the odds smaller, because of the logarithm.', 'The effect of one unit of $x$ on the odds depends on where $x$ stands.'], d: { k, p } };
    },
  },

  'walks-that-sample#3': {
    'lopsided-steps': (r) => {
      const p = int(r, 55, 95) / 100, c = int(r, 2, 40);
      return { bad: 2, claim: `A walk on the numbers 1 to ${c + 2} should visit $x$ with a share in proportion to $\\pi(x)$. It proposes $x + 1$ with probability ${p} and $x - 1$ otherwise, and accepts $y$ with probability $\\min\\left(1, \\frac{\\pi(y)}{\\pi(x)}\\right)$. Then it does.`,
        lines: ['In balance the walk is at $x$ with probability $\\pi(x)$, if as much flows from $x$ to $y$ as back.', `From $x$ to $x + 1$ flows $\\pi(x) \\cdot ${p} \\cdot \\min\\left(1, \\frac{\\pi(x+1)}{\\pi(x)}\\right)$, which is ${p} times the smaller of $\\pi(x)$ and $\\pi(x + 1)$.`, 'The smaller of the two is the same seen from the other side, so just as much flows back.'],
        why: `Back it is proposed only with probability ${tidy(1 - p)}, so less flows back. The rule needs proposals that are equally likely both ways.`, fix: 'The ratio has to be multiplied by the chance to propose the way back over the chance to propose the way there.',
        not: ['Balance between two places is not enough for the right shares.', 'A proposal to a lower place must always be refused, because it is less likely.', 'The walk may use only the heights themselves and not their ratio.'], d: { p, c } };
    },
    'as-if-new': (r) => {
      const n = 100 * int(r, 4, 100), s = int(r, 1, 40), rho = tenth(r, 3, 9), A = s / Math.sqrt(n);
      return { bad: 1, claim: `A Markov chain has settled. Its values have standard deviation ${s}, and values $k$ steps apart have correlation $${rho}^k$. The average of ${n} values in a row has standard error of about ${round(A, 3)}.`,
        lines: [`The chain has settled, so each value has variance $${s}^2 = ${s * s}$.`, `The variances add up to $${n} \\cdot ${s * s} = ${n * s * s}$, and this is the variance of the sum.`, `So the average has standard error $\\frac{\\sqrt{${n * s * s}}}{${n}} \\approx ${round(A, 3)}$.`],
        why: 'Neighbouring values are correlated, so their covariances are part of the variance of the sum. They are all positive.', fix: `They make the variance about $\\frac{1 + ${rho}}{1 - ${rho}} = ${round((1 + rho) / (1 - rho), 2)}$ times as large. The ${n} values are worth about ${Math.round((n * (1 - rho)) / (1 + rho))} independent ones.`,
        not: ['A chain that has settled does not move any more, so its values have variance 0.', 'The average has the same standard error as a single value, because the chain has settled.', 'The standard error grows with the number of values, because errors add up.'], d: { n, s, rho } };
    },
    'two-heights': (r) => {
      const a = int(r, 1, 40), b = a + int(r, 1, 40), c = int(r, 2, 60);
      return { bad: -1, claim: `A target has height ${a * c} at one place and ${b * c} at another. A walk always proposes the other place. It accepts the way up always, and the way down with probability $${T(Q(a, b))}$. In the long run it is at the higher place for the share $${T(Q(b, a + b))}$ of the time.`,
        lines: [`Try the shares $${T(Q(a, a + b))}$ and $${T(Q(b, a + b))}$ for the lower and the higher place.`, `Then $${T(Q(a, a + b))}$ flows up in a step, since every proposal upwards is accepted.`, `Down flows $${T(Q(b, a + b))} \\cdot ${T(Q(a, b))} = ${T(Q(a, a + b))}$, which is the same.`, 'So the shares stay as they are. They are the only ones that do, and the shares of time tend to them.'],
        steps: ['The common factor of the heights was never needed.'],
        not: ['The walk is always at the higher place in the end, because it accepts every way up.', 'The two heights do not add up to 1, so no shares can be found from them.', 'The way down must be refused always, or the walk does not climb.', 'The two flows need not agree for the shares to stay the same.'], d: { a, b, c } };
    },
    'from-the-start': (r) => {
      const x0 = 10 * int(r, 3, 90), n = 100 * int(r, 1, 40), m = int(r, 1, 9);
      return { bad: 1, claim: `A Metropolis walk for a target around ${m} starts at ${x0}, far out where the target is almost 0. All of its first ${n} values may be used, because each of them has the distribution of the target.`,
        lines: ['Each step leaves the target as it is: if $X_n$ has this distribution, then so has $X_{n+1}$.', 'So $X_1$ has it, then $X_2$, and so on through the whole walk.', 'So the average of all values is a fair estimate, from the first step on.'],
        why: `The rule helps only a value that already has the target’s distribution. The start is the fixed number ${x0}, so $X_1$ does not have it.`, fix: 'The distribution only comes closer with every step. That is why the first part of a walk is thrown away.',
        not: ['A step of the walk changes the target a little, so the first line holds only roughly.', 'A walk can never have the distribution of its target, not even in the long run.', 'The values of a walk may never be averaged, because they depend on each other.'], d: { x0, n, m } };
    },
  },

  'what-you-can-tell#3': {
    'nowhere': (r) => {
      const a = int(r, 0, 60), b = a + int(r, 1, 40);
      return { bad: 2, claim: `$X$ is uniform on the interval $[${a}, ${b}]$. Then with probability 1 it takes no value in $[${a}, ${b}]$ at all.`,
        lines: ['For each single number $x$ the event $X = x$ has probability 0.', 'So for each $x$ the event $X \\ne x$ has probability 1.', `Events of probability 1 happen all together with probability 1, so $X$ differs from every number in $[${a}, ${b}]$.`],
        why: 'This step is right only for countably many events. The numbers of an interval can’t be put in a list, so nothing follows for all of them.', fix: 'For the rational numbers alone it is right: with probability 1 $X$ is none of them.',
        not: ['A single number has a small probability above 0, or $X$ could take no value.', 'An event has probability 1 only if it happens always.', 'Even two events of probability 1 may fail to happen together with positive probability.'], d: { a, b } };
    },
    'none-in-the-list': (r) => {
      const a = int(r, 0, 60), b = a + int(r, 1, 40);
      return { bad: -1, claim: `$X$ is uniform on the interval $[${a}, ${b}]$. Then with probability 1 the number $X$ is not rational, although every short interval in $[${a}, ${b}]$ holds rational numbers.`,
        lines: [`The rational numbers in $[${a}, ${b}]$ can be put in a list $q_1, q_2, q_3, \\ldots$`, 'For each of them $P(X = q_n) = 0$.', '$X$ is rational when one of these events happens, so its probability is at most $0 + 0 + 0 + \\cdots = 0$.', 'And between any two different numbers there is a rational one, so every interval holds some.'],
        steps: ['A set can be everywhere and still have probability 0.'],
        not: ['The rational numbers can’t be put in a list, because between any two there is another.', 'A sum of endlessly many zeros can be anything, so nothing follows.', 'A set that meets every short interval must have positive probability.', '$P(X = q_n)$ is not 0, because $X$ takes some value.'], d: { a, b } };
    },
    'too-coarse': (r) => {
      const n = 2 * int(r, 3, 60), c = 2 * int(r, 1, n / 2 - 1) + 1;
      return { bad: 1, claim: `A die with ${n} faces is rolled. $\\mathcal G$ holds the events that can be decided when one knows only whether the result is even. Then “the result is at most ${c}” is an event in $\\mathcal G$.`,
        lines: [`The result is at most ${c} exactly when it is one of the numbers 1 to ${c}.`, `“The result is $k$” is in $\\mathcal G$ for each number $k$, and unions of events in $\\mathcal G$ are in $\\mathcal G$.`, `So the union over $k = 1$ to ${c} is in $\\mathcal G$, and that is the event in question.`],
        why: 'Whether the result is even does not decide a single number. So these events are not in $\\mathcal G$.', fix: '$\\mathcal G$ has only four events: nothing, “even”, “odd” and everything.',
        not: ['A union of events of a σ-algebra need not belong to it, not even for two events.', `“At most ${c}” is not an event at all, because it speaks of several results.`, 'A σ-algebra has to hold every set of results.'], d: { n, c } };
    },
  },

  'sizes-and-limits#0': {
    'shrinking-to-a-lump': (r) => {
      const w = Q(...pick(r, [[1, 2], [1, 3], [1, 4], [2, 5], [3, 10], [1, 5], [2, 3], [3, 4]])), L = int(r, 6, 40), b = int(r, 1, L - 2), c = int(r, 1, 9);
      return { bad: 1, claim: `$X$ is exactly ${b} with probability $${T(w)}$, and otherwise uniform between 0 and ${L}. Let $I_n = \\left[${b}, ${b} + \\frac{${c}}{n}\\right]$. Then $P(X \\in I_n) \\to 0$.`,
        lines: [`The intervals shrink, and the only number that lies in all of them is ${b}. So the limit is $P(X = ${b})$.`, 'This is a single number, and it has length 0, so it has probability 0.', 'So $P(X \\in I_n) \\to 0$.'],
        why: `A length of 0 gives probability 0 only for the spread-out part. This variable has a lump at ${b}.`, fix: `The limit is $${T(w)}$.`,
        not: ['For shrinking events the probabilities need not tend to the probability of what they have in common.', `No number lies in all of the intervals, because they shrink to nothing.`, 'The probabilities of the intervals grow, because $n$ does.'], d: { w: w[0] / w[1], L, b, c } };
    },
  },

  'where-area-escapes#3': {
    'tall-but-finite': (r) => {
      const c = int(r, 1, 60), d = int(r, 1, 20) ** 2;
      return { bad: 1, claim: `$\\int_0^{${d}} \\frac{${c}}{\\sqrt x}\\,dx = \\infty$.`,
        lines: [`$\\frac{${c}}{\\sqrt x}$ grows without limit as $x$ comes near 0.`, 'A region that is endlessly high has an endlessly large area.', 'So the integral is infinite.'],
        why: 'The region also gets thinner on the way up. What counts is how fast, and here the strips add up to a finite area.', fix: `The integral is $2 \\cdot ${c} \\cdot \\sqrt{${d}} = ${2 * c * Math.sqrt(d)}$.`,
        not: ['The function stays below some ceiling near 0, because the interval is finite.', 'The function is not defined at 0, so it has no integral of any kind.', 'The integral is negative, because the function falls.'], d: { c, d } };
    },
    'powers-die-out': (r) => {
      const c = int(r, 1, 90), g = cent(r, 1, 90), n = Math.ceil(c / g);
      return { bad: -1, claim: `Let $f_n(x) = ${co(c)}x^n$ on $[0, 1]$. Then $\\int f_n \\to 0$, and from $n = ${n}$ on the integral is below ${g}.`,
        lines: ['$f_n(x) \\to 0$ for every $x$ below 1. The point $x = 1$ has length 0, so it does not matter.', `$0 \\le f_n(x) \\le ${c}$, and this ceiling has the finite integral ${c} on $[0, 1]$. So by dominated convergence $\\int f_n \\to \\int 0 = 0$.`, `For the second part, $\\int_0^1 ${co(c)}x^n\\,dx = \\frac{${c}}{n + 1}$.`, `For $n \\ge ${n}$ this is at most $\\frac{${c}}{${n + 1}}$, which is below ${g}.`],
        steps: ['A ceiling on an interval of finite length is always good enough.'],
        not: [`$f_n(1) = ${c}$ for every $n$, so the integrals can’t tend to 0.`, 'A constant can never serve as a ceiling in dominated convergence.', `The functions grow with $n$, so they have no common ceiling.`, 'The limit may go inside only when the functions tend to 0 equally fast everywhere.'], d: { c, g, n } };
    },
    'growing-heights': (r) => {
      const c = int(r, 1, 90), k = int(r, 1, 9);
      return { bad: 1, claim: `Let $f_n(x) = ${co(c)}n\\,x^{${co(k)}n - 1}$ for $0 \\le x < 1$. Then $\\int_0^1 f_n \\to 0$.`,
        lines: ['$f_n(x) \\to 0$ for every such $x$, because the power falls faster than the factor $n$ grows.', 'Each $f_n$ stays below a fixed number, and the interval is finite, so there is a ceiling as in dominated convergence.', 'So the limit may go inside, and $\\int f_n \\to \\int 0 = 0$.'],
        why: 'One ceiling must serve all $n$ at once. Here each $f_n$ needs its own, and these grow with $n$.', fix: `$\\int_0^1 f_n = ${T(Q(c, k))}$ for every $n$. The area gathers close to $x = 1$.`,
        not: ['$f_n(x)$ does not tend to 0, because the factor $n$ grows without limit.', 'A finite interval never helps, because a ceiling must tend to 0 as well.', 'The functions have no integral, because they are not defined at 1.'], d: { c, k } };
    },
  },

  'limit-swap#0': {
    'sliding-away': (r) => {
      const c = int(r, 1, 90), d = int(r, 1, 30);
      return { bad: 2, claim: `Let $f_n(x) = ${c}$ for $x \\ge ${co(d)}n$ and $f_n(x) = 0$ for smaller $x$. Then $\\int_0^\\infty f_n \\to 0$.`,
        lines: [`For each fixed $x$, $f_n(x) = 0$ as soon as $${co(d)}n > x$. So $f_n \\to 0$ at every point.`, '$f_1 \\ge f_2 \\ge f_3 \\ge \\cdots$, and none of them is negative.', 'So the sequence is monotone, and by monotone convergence $\\int f_n \\to \\int 0 = 0$.'],
        why: 'Monotone convergence is for functions that grow. For falling ones the integral of the first has to be finite, and here it is not.', fix: 'Every $f_n$ has an infinite integral, so there is nothing that tends to 0.',
        not: ['The functions do not tend to 0, because each of them is positive somewhere.', 'The sequence is not monotone, because the step moves to the right.', 'Two functions can’t be compared at every point when they are not continuous.'], d: { c, d } };
    },
    'term-by-term': (r) => {
      const n = int(r, 2, 90), k = int(r, 1, n - 1), a = Q(k, n), b = Q(n, n - k);
      return { bad: -1, claim: `$\\int_0^{${T(a)}} (1 + x + x^2 + x^3 + \\cdots)\\,dx$ may be found term by term, and it is $\\ln ${T(b)[0] === '\\' ? `\\left(${T(b)}\\right)` : T(b)}$.`,
        lines: ['The partial sums are measurable, and they grow with every term, because no $x^k$ is negative here.', 'So by monotone convergence the integral of the endless sum is the sum of the integrals.', `The endless sum is $\\frac{1}{1 - x}$, as $0 \\le x \\le ${T(a)} < 1$.`, `Its integral is $-\\ln\\left(1 - ${T(a)}\\right) = \\ln ${T(b)[0] === '\\' ? `\\left(${T(b)}\\right)` : T(b)}$.`],
        steps: [`Term by term this gives $\\ln\\frac{1}{1 - a} = a + \\frac{a^2}{2} + \\frac{a^3}{3} + \\cdots$ with $a = ${T(a)}$.`],
        not: ['For an endless sum a ceiling with a finite integral must be known first.', 'The terms do not tend to 0, so the endless sum has no value.', 'Monotone convergence is for falling sequences of functions.', 'The integral of a sum is never the sum of the integrals when there are infinitely many terms.'], d: { k, n } };
    },
    'spike-on-the-half-line': (r) => {
      const c = int(r, 1, 90), a = int(r, 1, 20);
      return { bad: 1, claim: `Let $f_n(x) = ${co(c)}n\\,e^{-${co(a)}nx}$ for $x > 0$. Then $\\int_0^\\infty f_n \\to 0$.`,
        lines: ['For each fixed $x > 0$ the exponential beats the factor $n$, so $f_n(x) \\to 0$.', `$f_n(x) \\le ${co(c)}n\\,e^{-${co(a)}x}$, which has a finite integral, so the sequence has an integrable ceiling.`, 'By dominated convergence $\\int f_n \\to \\int 0 = 0$.'],
        why: 'The bound contains $n$, so it is a different one for each function. A ceiling must hold for all of them at once.', fix: `$\\int_0^\\infty f_n = ${T(Q(c, a))}$ for every $n$. The lowest common ceiling grows like $\\frac{1}{x}$ near 0, and that has no finite integral.`,
        not: ['The functions do not tend to 0 at every point, because their height at 0 grows.', `$e^{-${co(a)}x}$ has an infinite integral over the half-line.`, 'The functions are not measurable, because they grow without limit near 0.'], d: { c, a } };
    },
  },

  'conditions-with-care#3': {
    'whole-not-rest': (r) => {
      const m = int(r, 1, 90), a = int(r, 1, 90);
      return { bad: 0, claim: `A wait $X$ is exponential with mean ${m}. Then $E[X \\mid X > ${a}] = ${m}$.`,
        lines: [`An exponential wait does not age. So given $X > ${a}$, $X$ has the same distribution as at the start.`, `So its mean given $X > ${a}$ is that at the start.`, `That is ${m}.`],
        why: `Not ageing is about the rest of the wait, $X - ${a}$. The wait itself is already longer than ${a}.`, fix: `$E[X \\mid X > ${a}] = ${a} + ${m} = ${a + m}$.`,
        not: ['Two variables with the same distribution can have different means.', 'An exponential wait does age, because long waits are rarer than short ones.', `The event $X > ${a}$ has probability 0, so nothing can be given it.`], d: { m, a } };
    },
    'pythagoras': (r) => {
      const v = int(r, 2, 90), w = int(r, 1, v), m = int(r, 1, 30);
      return { bad: -1, claim: `$Z = E[Y \\mid \\mathcal G]$. $Y$ has mean ${m} and variance ${v}, and $Z$ has variance ${w}. Then $E[(Y - Z)^2] = ${v - w}$.`,
        lines: ['A factor known to $\\mathcal G$ comes out of the conditional mean, so $E[YZ \\mid \\mathcal G] = Z \\cdot E[Y \\mid \\mathcal G] = Z^2$.', 'Taking the mean of both sides, $E[YZ] = E[Z^2]$.', 'So $E[(Y - Z)^2] = E[Y^2] - 2E[YZ] + E[Z^2] = E[Y^2] - E[Z^2]$.', `Both variables have mean ${m}, so this is $${v} - ${w} = ${v - w}$.`],
        steps: ['The error of the best guess and the guess itself share out the variance.'],
        not: ['$Z$ is random, so it may not be taken out of a conditional mean.', `$Z$ need not have the mean ${m}, so the squares of the means do not cancel.`, 'The variances have to be added, because $Y$ and $Z$ are different variables.', '$E[YZ]$ is the product of the means of $Y$ and $Z$.'], d: { v, w, m } };
    },
    'more-is-closer': (r) => {
      const n = 2 * int(r, 3, 40), c = int(r, 2, n - 2), off = Q(n / 2 <= c ? n - c : c, 2);
      return { bad: 1, claim: `A fair die with ${n} faces shows $Y$, so its mean is $${T(Q(n + 1, 2))}$. Ann knows only whether $Y \\le ${c}$, and Ben knows $Y$. Then on every outcome Ann’s best guess is no further from the mean than Ben’s.`,
        lines: ['Ann’s guess is the average of Ben’s guesses over what she can’t tell apart.', 'An average lies closer to the mean than each of the numbers that go into it.', 'So on every outcome Ann’s guess is no further from the mean than Ben’s.'],
        why: 'It is closer only on the whole: its variance is smaller. Single numbers that go into an average can lie nearer to the mean.', fix: `If $Y = ${n / 2}$, Ben’s guess is $\\frac12$ away from the mean, but Ann’s is $${T(off)}$ away.`,
        not: ['Ann’s guess is not an average of Ben’s guesses, because she does not know them.', 'Ben has no best guess, because he already knows the number.', 'The two guesses have different means, so they can’t be compared.'], d: { n, c } };
    },
  },

  'count-it-twice#3': {
    'by-the-last-one': (r) => {
      const n = int(r, 5, 40), k = int(r, 1, 6); if (choose(n + 1, k + 1) > 1e9) return null;
      return { bad: -1, claim: `$\\binom{${k}}{${k}} + \\binom{${k + 1}}{${k}} + \\cdots + \\binom{${n}}{${k}} = ${choose(n + 1, k + 1)}$`,
        lines: [`Choose ${k + 1} of the numbers 1 to ${n + 1}. There are $\\binom{${n + 1}}{${k + 1}} = ${choose(n + 1, k + 1)}$ ways.`, `Sort the choices by their largest number, $j + 1$. The other ${k} come from the numbers 1 to $j$, in $\\binom{j}{${k}}$ ways.`, `The largest number is at least ${k + 1} and at most ${n + 1}, so $j$ runs from ${k} to ${n}.`, 'Every choice has exactly one largest number, so the sum counts each choice once.'],
        steps: ['The same sum can be read off Pascal’s triangle: a slanted line adds up to the entry beside its end.'],
        not: ['A choice can have several largest numbers, so some are counted more than once.', `The other numbers may be larger than $j$, so there are more ways.`, `The largest number can be smaller than ${k + 1}, so terms are missing.`, 'A sum over cases is right only when the cases have equally many members.'], d: { n, k } };
    },
    'teams-without-names': (r) => {
      const g = int(r, 2, 6), m = int(r, 2, 12), all = range(0, g - 1).reduce((s, i) => s * choose((g - i) * m, m), 1), fg = [1, 1, 2, 6, 24, 120, 720][g], who = pick(r, ['people', 'pupils', 'players', 'dancers', 'singers', 'runners', 'guests']); if (all > 1e12) return null;
      return { bad: 2, claim: `${g * m} ${who} can be split into ${g} teams of ${m}, which have no names and no order, in ${all} ways.`,
        lines: [`Choose ${m} ${who} for a first team: $\\binom{${g * m}}{${m}} = ${choose(g * m, m)}$ ways.`, `Then choose ${m} of those who are left, and so on, until nobody is left.`, `The numbers are multiplied, which gives ${all}, and each split has been counted once.`],
        why: `Nothing marks a team as the first. Each split is found once for every order of its ${g} teams.`, fix: `Divide by $${g}! = ${fg}$: there are ${all / fg} splits.`,
        not: ['The numbers of ways must be added, because the teams are chosen one after the other.', 'The order of the people inside a team has been counted, so the number is far too large for that reason.', 'The later choices do not depend on the first, so they have to be left out.'], d: { g, m } };
    },
  },

  'matrices-at-work#4': {
    'two-eigenvalues': (r) => {
      const a = int(r, 2, 40), b = int(r, 2, 40);
      return { bad: 1, claim: `${a} is an eigenvalue of the matrix $A$, and ${b} is an eigenvalue of $B$. Then ${a * b} is an eigenvalue of $AB$.`,
        lines: [`There is a vector $v \\ne 0$ with $Bv = ${b}v$.`, `${a} is an eigenvalue of $A$, so $A$ stretches this vector by ${a}: $Av = ${a}v$.`, `So $ABv = A(${b}v) = ${b}Av = ${a * b}v$.`],
        why: `$A$ has some vector that it stretches by ${a}, but that need not be the vector of $B$.`, fix: 'With a shared vector the claim is true, for instance when $B$ is a power of $A$.',
        not: ['A number may not be taken out of a matrix product.', 'An eigenvalue does not have to belong to a vector, so the first line is false.', 'The eigenvalues of a product of two matrices are the sums of their eigenvalues and never the products.'], d: { a, b } };
    },
    'trace-and-determinant': (r) => {
      const a = int(r, 1, 40), c = int(r, 1, 40), b = int(r, 1, 20), det = a * c - b * b; if (det <= 0) return null;
      return { bad: -1, claim: `$${`\\begin{pmatrix} ${a} & ${b} \\\\ ${b} & ${c} \\end{pmatrix}`}$ is a covariance matrix.`,
        lines: ['It is symmetric, so it has two real eigenvalues, with orthogonal eigenvectors.', `Their product is the determinant, $${a} \\cdot ${c} - ${b}^2 = ${det}$, so they have the same sign.`, `Their sum is $${a} + ${c} = ${a + c}$, so both are positive.`, 'So $w^\\top \\Sigma w > 0$ for every $w \\ne 0$, and every such matrix is a covariance matrix.'],
        steps: ['For larger matrices the determinant alone is not enough: every corner determinant has to be positive.'],
        not: ['Two numbers with a positive product can have different signs.', 'A symmetric matrix can have eigenvalues that are not real.', 'The sum of the eigenvalues is the sum of all four entries.', 'Positive eigenvalues do not stop a combination from having a negative variance.'], d: { a, b, c } };
    },
    'level-in-two-ways': (r) => {
      const a = int(r, 1, 12), b = int(r, 1, 12), c = 2 * int(r, Math.floor(Math.sqrt(a * b)) + 1, 24); if (c * c <= 4 * a * b) return null;
      return { bad: 2, claim: `$f(x, y) = ${co(a)}x^2 + ${co(b)}y^2 - ${c}xy$ has its lowest value at $(0, 0)$.`,
        lines: ['Both partial slopes are 0 at $(0, 0)$, so the surface is level there.', `Along the $x$-axis it is $${co(a)}x^2$ and along the $y$-axis $${co(b)}y^2$, so in both directions it rises.`, 'A surface that is level and rises in both directions has its lowest value there.'],
        why: 'Two directions are not all directions. The mixed term can make the surface fall along a slanted line.', fix: `The determinant $4 \\cdot ${a} \\cdot ${b} - ${c}^2 = ${4 * a * b - c * c}$ is negative, so $(0, 0)$ is a saddle.`,
        not: [`The slopes are not 0 at $(0, 0)$, because the mixed term has the factor ${c}.`, 'Along the $x$-axis the surface falls, because of the term with the minus sign.', 'A surface that is level at a point always has a highest or a lowest value there.'], d: { a, b, c } };
    },
  },
};
