// More arguments for the find-the-fault levels of chapters 6 to 26, by level and name. Each has its own numbers, its own mistake (or none:
// bad -1) and three or four reproaches (`not`) that this very argument does not deserve. `d` holds the numbers for the test.
import { int, pick, round, gcd } from '../kit.js';
import { Q, T, val, mul, sub, div, add, tidy, choose, range, co, Phi, sg } from './wide-tools.js';

const tenth = (r, a, b) => int(r, a, b) / 10, cent = (r, a, b) => int(r, a, b) / 100;

export default {
  'when-bells-appear#1': {
    couples: (r) => {
      const N = 10 * int(r, 5, 90), p = cent(r, 10, 90), v = tidy(p * (1 - p)), t = tidy(2 * N * v);
      return { bad: 1, claim: `${N} couples answer a question. Both partners of a couple always give the same answer, and each person says yes with probability ${p}. Then the number of yes answers is roughly normal with standard deviation $\\sqrt{${t}} \\approx ${round(Math.sqrt(t), 2)}$.`,
        lines: [`There are ${2 * N} answers, each a yes with probability ${p}, so on average $${2 * N} \\cdot ${p} = ${tidy(2 * N * p)}$ say yes.`, `One answer has variance $${p} \\cdot ${tidy(1 - p)} = ${v}$, so the number of yes answers has variance $${2 * N} \\cdot ${v} = ${t}$.`, `The number is a sum of many terms, so it is roughly normal, with standard deviation $\\sqrt{${t}} \\approx ${round(Math.sqrt(t), 2)}$.`],
        why: 'Variances add only for independent answers, and here every answer has an exact copy.', fix: `It is twice the number of couples who say yes, so its variance is $4 \\cdot ${N} \\cdot ${v} = ${tidy(4 * N * v)}$.`,
        not: ['The mean is wrong already, because the two partners of a couple do not answer independently of each other.', 'A sum of answers that are only yes or no can’t come close to a normal.', 'The theorem needs the chance of a yes to be near one half.'], d: { N, p } };
    },
    'far-tail': (r) => {
      const n = int(r, 20, 60), p = pick(r, [0.2, 0.25, 0.4, 0.5, 0.6, 0.7]), z = Math.sqrt((n * (1 - p)) / p);
      return { bad: 2, claim: `A coin shows heads with probability ${p}. It is tossed ${n} times. Then the chance of heads every time differs from $1 - \\Phi(${round(z, 2)})$ by at most a tenth of that number.`,
        lines: [`The number of heads has mean ${tidy(n * p)} and variance ${tidy(n * p * (1 - p))}.`, `So ${n} heads lie about ${round(z, 2)} standard deviations above the mean.`, `The number of heads is close to normal, so its chance to get this high differs from $1 - \\Phi(${round(z, 2)})$ by at most a tenth of that number.`, `So $${p}^{${n}}$ differs from $1 - \\Phi(${round(z, 2)})$ by at most a tenth of it.`],
        why: 'The theorem makes the difference of the two chances small, not the ratio. Far out both are tiny, and one can be many times the other.', fix: `Such tails need an exponential bound. Here $${p}^{${n}}$ can be worked out exactly.`,
        not: ['The standard deviation of a count of heads grows like the number of tosses, not like its root.', 'A coin that is not fair has no normal approximation, however long it is tossed, so the table can’t be used here at all.', 'The mean of the count is not the number of tosses times the chance of heads.'], d: { n, p } };
    },
    'halving-terms': (r) => {
      const c = tenth(r, 1, 999), v = tidy(c * c);
      return { bad: 2, claim: `$X_1, X_2, \\ldots$ are independent, each ${c} or $-${c}$ with probability $\\frac12$. Then $S = \\frac{X_1}{2} + \\frac{X_2}{4} + \\frac{X_3}{8} + \\cdots$ is normal.`,
        lines: ['The terms are independent, each with mean 0 and a finite variance.', `The variances add up to $${v}\\left(\\frac14 + \\frac1{16} + \\cdots\\right) = ${round(v / 3, 4)}$, which is finite and above 0.`, 'So $S$ is a sum of endlessly many independent terms, and by the central limit theorem it is normal.'],
        why: 'Every single term has to be small beside the whole. Here the first one alone carries three quarters of the variance.', fix: `$S$ is uniform between $-${c}$ and ${c}: the signs are the digits of a number written in base 2.`,
        not: ['The variances of the terms add up to infinity, so the sum has no spread to speak of.', 'The terms are not independent, because each of them is half as large as the one before.', 'A sum of endlessly many random terms can never be finite.'], d: { c } };
    },
    'uniform-total': (r) => {
      const m = int(r, 4, 12), L = 2 * int(r, 2, 40), n = 3 * m * m, sd = (m * L) / 2, z = pick(r, [1.5, 2, 2.5]), x = (n * L) / 2 + z * sd;
      return { bad: -1, claim: `${n} independent numbers are uniform between 0 and ${L}. Then their total exceeds ${x} with probability about ${tidy(1 - Phi(z))}.`,
        lines: [`Each number has mean ${L / 2} and variance $\\frac{${L}^2}{12}$.`, `So the total has mean $${n} \\cdot ${L / 2} = ${(n * L) / 2}$ and variance $\\frac{${n} \\cdot ${L}^2}{12} = ${sd * sd}$.`, `Its standard deviation is ${sd}, so ${x} is ${z} of these above the mean.`, `The total is close to normal, so the chance is about $1 - \\Phi(${z}) \\approx ${tidy(1 - Phi(z))}$.`],
        steps: ['Not one of the numbers is normal, but the total nearly is.'],
        not: ['The single numbers are not normal, so no table of the normal can say anything about their total.', 'The variance of a total grows with the square of the number of terms.', 'The variance of a uniform number is its length divided by 12.', 'The total can’t be larger than its mean.'], d: { m, L, n, x, z } };
    },
  },

  'visits-and-returns#3': {
    'hidden-state': (r) => {
      const p = int(r, 50, 950) / 1000;
      return { bad: 2, claim: `A chain goes from 1 to 2 for sure and from 2 to 3 for sure. From 3 it goes to 1 with probability ${p} and otherwise stays. Let $Y_n = 1$ if the chain is in 1 at time $n$, and $Y_n = 0$ if not. Then $Y$ is a Markov chain too.`,
        lines: ['Given the present state of the chain, its future does not depend on its past.', '$Y_n$ is worked out from the present state alone.', 'So given $Y_n$, the future of $Y$ does not depend on its past.'],
        why: '$Y_n = 0$ does not say whether the chain is in 2 or in 3. How long ago it left 1 decides that, so the past still helps.', fix: `Just after a 1, the chance of a 1 two steps on is 0. After several zeros the chance for the next step is ${p}.`,
        not: ['The first line is false, because where the chain has been always matters for where it goes next.', '$Y_n$ can’t be worked out from the present state, because it needs the state before as well.', 'The chain never comes back to 1, so $Y$ stays at 0 in the end.'], d: { p } };
    },
    'sure-to-go-on': (r) => {
      const c = tenth(r, 5, 300);
      return { bad: 2, claim: `From state $k = 1, 2, 3, \\ldots$ a chain goes up to $k + 1$ with probability $\\frac{k}{k + ${c}}$, and otherwise falls back to 1. Then with positive probability it goes up for ever.`,
        lines: [`The chance to fall from $k$ is $\\frac{${c}}{k + ${c}}$, which tends to 0.`, 'So the higher the chain is, the more surely it goes on up.', 'Chances to go on that tend to 1 have a positive product, so it goes up for ever with positive probability.'],
        why: `The small chances to fall add up to infinity, like $\\sum \\frac{${c}}{k}$. So the product of the chances to go on is 0.`, fix: 'The chain falls back to 1 again and again: state 1 is recurrent.',
        not: ['The chance to fall from $k$ does not tend to 0, because it is the same number for every $k$.', 'A chain with infinitely many states can’t be recurrent, so the claim is true for another reason.', 'The two chances at a state do not add up to 1.'], d: { c } };
    },
    'odd-ring': (r) => {
      const n = 2 * int(r, 1, 60) + 1, p = cent(r, 5, 95);
      return { bad: 0, claim: `${n} places form a ring. Each step goes one place to the right with probability ${p}, and otherwise one place to the left. Then every place has period 2.`,
        lines: ['Every step to one side must be undone by a step to the other, so each return takes an even number of steps.', 'A return in 2 steps is possible: one place to the right and then back to the left.', 'So the greatest common divisor of the possible return times is 2, and that is the period.'],
        why: `A walk can also come home by going once round the ring, and that takes ${n} steps, an odd number.`, fix: `Returns in 2 and in ${n} steps are possible, so the period is $\\gcd(2, ${n}) = 1$.`,
        not: ['A return in 2 steps is impossible, because left and right have different chances.', 'The period depends on the chance to go right, and it is 2 only when the two sides are equally likely.', 'The period is the largest of the possible return times and not their common divisor.'], d: { n, p } };
    },
    'way-out': (r) => {
      const a = int(r, 1, 9), b = int(r, 1, 9), k = int(r, 2, 4), f = Q(a * b, 100), m = div(1, sub(1, f));
      return { bad: -1, claim: `From 1 a chain goes to 2 with probability ${a / 10}, from 2 back to 1 with probability ${b / 10}. Otherwise it goes to 3, which is never left. Started in 1, it is in 1 at least ${k + 1} times with probability $${T([(a * b) ** k, 100 ** k])}$, and on average $${T(m)}$ times.`,
        lines: [`The chain comes back to 1 exactly when it goes to 2 and then back, with probability $${a / 10} \\cdot ${b / 10} = ${tidy((a * b) / 100)}$.`, `Each return is a fresh start, so ${k} or more returns have probability $${tidy((a * b) / 100)}^{${k}}$.`, `Counting the start, the mean number of visits is $\\sum_{j \\ge 0} ${tidy((a * b) / 100)}^j = \\frac{1}{1 - ${tidy((a * b) / 100)}}$.`, `That is $${T(m)}$.`],
        steps: ['A finite mean number of visits marks a transient state.'],
        not: ['The returns are not independent of each other, because the chain remembers how often it has been in 1.', 'The mean number of visits must be infinite, because 1 and 2 can reach each other.', 'State 3 has to be counted among the visits.', 'The chances of the two steps must be added and not multiplied.'], d: { a, b, k } };
    },
  },

  'settling-or-not#2': {
    'way-back': (r) => {
      const a = int(r, 1, 19), b = int(r, 1, 19), A = Q(a, 20), B = Q(b, 20), pi = Q(b, a + b), back = Q(a + b, b);
      return { bad: -1, claim: `A chain goes from 1 to 2 with probability $${T(A)}$ and from 2 to 1 with probability $${T(B)}$, and otherwise stays. In the long run it spends the share $${T(pi)}$ of the time in 1, and from 1 it takes $${T(back)}$ steps on average until it is in 1 again.`,
        lines: [`In balance the flows agree: $\\pi_1 \\cdot ${T(A)} = \\pi_2 \\cdot ${T(B)}$. With $\\pi_1 + \\pi_2 = 1$ this gives $\\pi_1 = ${T(pi)}$.`, `From 1 the next step already ends in 1, unless the chain goes to 2. It then waits there $${T(div(1, B))}$ steps on average until it comes back.`, `So the mean time is $1 + ${T(A)} \\cdot ${T(div(1, B))} = ${T(back)}$, which is just $\\frac{1}{\\pi_1}$.`],
        steps: ['The rarer the visits, the longer the way back: share of time and mean return time are always reciprocal.'],
        not: ['The two flows can’t be compared, because the chain is in only one state at a time.', 'The mean wait in 2 must be divided by the chance to leave 1.', 'A mean return time has nothing to do with the share of time, so the last remark is false.', 'The chain has period 2, so it has no long-run share of time.'], d: { a, b } };
    },
    'rows-and-columns': (r) => {
      const m = int(r, 3, 90), p = cent(r, 5, 95);
      return { bad: 1, claim: `A chain on ${m} states goes from 1 to 2 with probability ${p}. Every row of its matrix adds up to 1. So the equal shares $\\frac{1}{${m}}$ are stationary, whatever the other entries are.`,
        lines: [`Start with the share $\\frac{1}{${m}}$ in every state.`, `After one step state $j$ holds $\\frac{1}{${m}}$ times the sum of row $j$, which is $\\frac{1}{${m}}$ again.`, 'So no share has changed, and the equal shares are stationary.'],
        why: 'What flows into state $j$ is the sum of column $j$, not of row $j$. Only the rows have to add up to 1.', fix: 'Equal shares are stationary exactly when the columns add up to 1 as well.',
        not: ['The rows of a transition matrix need not add up to 1, so the start is already wrong.', 'Shares that do not change in one step may still change in the second step.', 'A chain can’t start in every state at once, so shares at the start make no sense.'], d: { m, p } };
    },
    'equal-for-ever': (r) => {
      const k = int(r, 1, 40), s = cent(r, 5, 90);
      return { bad: 1, claim: `A walk on all whole numbers stays where it is with probability ${s}. Otherwise it goes ${k} up or ${k} down, equally likely. Then it has a stationary distribution, with all places equally likely.`,
        lines: ['Give every place the same weight $w$. In each step a place loses as much weight as it gets from its two neighbours in the walk, so nothing changes.', 'Now choose $w$ so that all the weights add up to 1.', 'Then the weights are probabilities that a step leaves alone, so they form a stationary distribution.'],
        why: 'There are infinitely many places, so equal weights can’t add up to 1. The total is infinite if $w > 0$ and 0 if $w = 0$.', fix: 'The walk spreads out for ever: the chance of each place tends to 0.',
        not: ['Equal weights do change in a step, because a place gets weight from only one side.', 'Weights that a step leaves alone need not be stationary, as later steps can still change them.', 'The walk is not a Markov chain, because it may stay where it is.'], d: { k, s } };
    },
    'mix-of-two': (r) => {
      const c = int(r, 3, 60), t = cent(r, 5, 95), u = tidy(1 - t);
      return { bad: -1, claim: `A chain on ${c} states has two different stationary distributions $\\pi$ and $\\rho$. Then $\\sigma = ${t}\\pi + ${u}\\rho$ is stationary too, and some state can’t be reached from some other.`,
        lines: [`The entries of $\\sigma$ are not negative, and they add up to $${t} + ${u} = 1$.`, `One step takes $\\sigma$ to $\\sigma P = ${t}\\pi P + ${u}\\rho P = ${t}\\pi + ${u}\\rho = \\sigma$.`, 'A finite chain in which every state can reach every other has only one stationary distribution.', 'This chain has at least two, so some state can’t be reached from some other.'],
        steps: ['A finite chain has either exactly one stationary distribution or infinitely many.'],
        not: ['A mix of two distributions is not a distribution, because its entries add up to more than 1.', 'A step of the chain may not be applied to the two parts one by one.', 'A finite chain always has exactly one stationary distribution, so the claim speaks of nothing.', 'The mix is stationary only with equal weights.'], d: { c, t } };
    },
  },

  'count-or-wait#4': {
    'known-count': (r) => {
      const h = int(r, 2, 12), l = tenth(r, 5, 60), n = int(r, 2, 9), x = tidy(int(r, 1, 5 * h - 1) / 5), A = 1 - Math.exp(-l * x), B = 1 - (1 - x / h) ** n; if (Math.abs(A - B) < 0.02) return null;
      return { bad: 1, claim: `Events form a Poisson process at ${l} an hour. You learn that exactly ${n} came in the first ${h} hours. Then the first of them came within ${x} hours with probability $1 - e^{-${tidy(l * x)}}$.`,
        lines: [`The wait for the first event is exponential with rate ${l}.`, 'How many events came in all does not change how long the first one takes.', `So the chance that the wait is at most ${x} is $1 - e^{-${l} \\cdot ${x}} = 1 - e^{-${tidy(l * x)}}$.`],
        why: 'The count does tell about the wait: many events in the time make an early first one more likely.', fix: `Given the count, the ${n} times are independent and uniform over the ${h} hours. So the chance is $1 - \\left(1 - \\frac{${x}}{${h}}\\right)^{${n}}$.`,
        not: ['Before anything is known the wait for the first event is not exponential but uniform.', 'An exponential wait has no chance to be over within a fixed time.', `The chance of a wait of at most ${x} hours is $e^{-${tidy(l * x)}}$ and not 1 minus that.`], d: { h, l, n, x } };
    },
    'groups-arrive': (r) => {
      const m = tenth(r, 10, 200), k = int(r, 2, 9);
      return { bad: 2, claim: `Groups of exactly ${k} people come to a museum as a Poisson process, on average ${m} groups an hour. Then the number of people who come in an hour is Poisson with mean ${tidy(m * k)}.`,
        lines: [`The number of groups in an hour is Poisson with mean ${m}.`, `Each group brings ${k} people, so on average $${m} \\cdot ${k} = ${tidy(m * k)}$ people come in an hour.`, `The people come at random times too, so their number is Poisson, with mean ${tidy(m * k)}.`],
        why: `The people come ${k} at a time, so their number is always a multiple of ${k}. A Poisson process has single arrivals.`, fix: `The variance shows it as well: it is $${k}^2 \\cdot ${m} = ${tidy(k * k * m)}$, not ${tidy(m * k)}.`,
        not: ['The mean number of people can’t be found by multiplying, because the number of groups is random.', 'The number of groups in an hour is not Poisson, as groups are not single events.', 'A Poisson variable can’t have a mean as large as this.'], d: { m, k } };
    },
    'two-speeds': (r) => {
      const a = int(r, 1, 30), b = int(r, 1, 30); if (a === b) return null;
      return { bad: 1, claim: `Calls come as a Poisson process, at ${a} an hour in the first hour and at ${b} an hour in the second. In the two hours together exactly one call came. Then it came in the first hour with probability $\\frac12$.`,
        lines: [`The number of calls in the two hours is Poisson with mean $${a} + ${b} = ${a + b}$.`, 'Given that there was exactly one call, its time is uniform over the two hours.', 'The first hour is half of this time, so the probability is $\\frac12$.'],
        why: 'The time of a single event is uniform only while the rate stays the same. Here more of the chance lies in the busier hour.', fix: `It came in the first hour with probability $${T(Q(a, a + b))}$, the share of the expected calls.`,
        not: ['Counts with two different rates may not be added to a Poisson count.', 'Exactly one call in two hours has probability 0 at these rates, so nothing can be said about it.', 'One hour is not half of two hours in a Poisson process, because time runs at random.'], d: { a, b } };
    },
    'next-ones': (r) => {
      const a = int(r, 1, 20), b = int(r, 1, 20), k = int(r, 2, 4), f = Q(a, a + b), all = [f[0] ** k, f[1] ** k];
      return { bad: -1, claim: `Cars pass at ${a} a minute and bikes at ${b} a minute, as independent Poisson processes. Then the next ${k} vehicles are all cars with probability $${T(all)}$.`,
        lines: ['The waits for the next car and for the next bike are independent and exponential.', `The car wins this race with probability $\\frac{${a}}{${a} + ${b}} = ${T(f)}$.`, 'When a vehicle has passed, both waits start afresh, because exponential waits do not age.', `So the ${k} races are independent, and cars win them all with probability $\\left(${T(f)}\\right)^{${k}} = ${T(all)}$.`],
        steps: ['The types of the vehicles in a merged stream are like tosses of a biased coin.'],
        not: ['The races are not independent, because a long wait for a bike makes the next bike more likely to come soon.', 'The chance to win a race depends on the time that has already passed.', 'The rates must be turned into mean waits first, so that the slower stream wins more often.', 'The two streams can’t be merged, because cars and bikes are not the same.'], d: { a, b, k } };
    },
  },

  'coming-home#2': {
    'half-the-time': (r) => {
      const n = 10 * int(r, 2, 400);
      return { bad: 2, claim: `A fair walk of ${2 * n} steps is watched. The share of its steps on the upper side of 0 is more likely to be near one half than near 0 or 1.`,
        lines: ['The walk is symmetric, so during each step it is as likely on the upper side of 0 as on the lower.', 'So on average it spends one half of the steps on the upper side.', 'Values near the average are the likely ones, so shares near one half are the most likely.'],
        why: 'An average of one half can also come from shares near 0 and near 1. Once ahead, a fair walk tends to stay ahead.', fix: 'Shares near 0 and 1 are the most likely, and one half is the least likely. This is the arcsine law.',
        not: ['The walk is not symmetric about 0, because it starts there.', 'The average share of steps on the upper side is close to 0, because the walk always comes back.', 'A share of steps has no average, since the places of the walk are not independent of each other.'], d: { n } };
    },
    'root-of-n': (r) => {
      const k = int(r, 4, 60), s = int(r, 1, 9);
      return { bad: 1, claim: `A fair walk takes ${k * k} steps of length ${s}. Then its mean distance from the start is ${k * s} at the end.`,
        lines: [`The steps are independent with mean 0 and variance ${s * s}, so the end point has mean 0 and variance $${k * k} \\cdot ${s * s} = ${k * k * s * s}$.`, 'The mean distance from the start is the root of this variance.', `So it is $\\sqrt{${k * k * s * s}} = ${k * s}$.`],
        why: 'The root of the variance is the root of the mean square distance. The mean distance itself is smaller.', fix: `For many steps it is about $\\sqrt{2/\\pi} \\approx 0.8$ times as much, here about ${round(k * s * Math.sqrt(2 / Math.PI), 1)}.`,
        not: ['The variances of the steps may not be added, because each step starts where the last one ended.', 'The end point does not have mean 0, because the walk moves away from the start.', 'The mean distance is 0, because steps up and down cancel on average.'], d: { k, s } };
    },
    'down-with-drift': (r) => {
      const b = int(r, 3, 12), a = int(r, Math.floor(b / 2) + 1, b - 1), k = int(r, 2, 5), rho = Q(b - a, a), all = [rho[0] ** k, rho[1] ** k]; if (gcd(a, b) > 1) return null;
      return { bad: -1, claim: `A walk goes up 1 with probability $${T([a, b])}$ and down 1 otherwise. Started at 0, it ever reaches $-${k}$ with probability $${T(all)}$.`,
        lines: [`Let $h$ be the chance that the walk ever gets one place lower than it is. The first step gives $h = ${T([b - a, b])} + ${T([a, b])}h^2$.`, `The solutions are 1 and $${T(rho)}$.`, `The walk drifts upwards, so $h$ is not 1. So $h = ${T(rho)}$.`, `To reach $-${k}$ it has to get one place lower ${k} times, each time from a fresh start. So the chance is $\\left(${T(rho)}\\right)^{${k}} = ${T(all)}$.`],
        steps: ['After a step up it must get lower twice, and that is where the square comes from.'],
        not: ['After a step up the walk needs only one step more, so $h$ stands there without the square.', 'Any walk reaches every place with probability 1, so $h$ has to be 1.', 'The chances for the single places must be added, because any of them will do.', 'The two solutions are equally good, so the chance can’t be found in this way.'], d: { a, b, k } };
    },
    'coming-back': (r) => {
      const s = int(r, 1, 400);
      return { bad: -1, claim: `A walk starts at 0, and each step is $${s}$ or $-${s}$, equally likely. Then it comes back to 0 with probability 1.`,
        lines: ['After $2m$ steps the walk is at 0 with probability about $\\frac{1}{\\sqrt{\\pi m}}$.', 'These numbers add up to infinity, so the mean number of visits to 0 is infinite.', 'Suppose that it came back with a probability $f < 1$. Each visit is a fresh start, so the mean number of visits would be $\\frac{1}{1 - f}$, which is finite.', 'That does not fit, so $f = 1$.'],
        steps: ['The same sum is finite in three dimensions, and there the walk may stay away for ever.'],
        not: ['The numbers tend to 0, so their sum is finite.', 'An infinite mean number of visits is possible even when the walk comes back with probability below 1.', 'The size of the steps matters, because larger steps lead away from 0 faster.', 'The visits are not fresh starts, because the walk remembers its earlier visits.'], d: { s } };
    },
  },

  'optional-stopping#1': {
    'not-fair': (r) => {
      const a = int(r, 2, 15), b = int(r, 2, 15), p = int(r, 52, 90) / 100;
      return { bad: 1, claim: `A walk starts at 0 and goes up 1 with probability ${p} and down 1 otherwise. It stops at ${b} or at $-${a}$. Then it ends at ${b} with probability $${T(Q(a, a + b))}$.`,
        lines: ['The stopping time $T$ is finite with probability 1, and until then the walk stays between the two ends.', 'So optional stopping holds, and $E[S_T] = S_0 = 0$.', `If $P$ is the chance to end at ${b}, then $${b}P - ${a}(1 - P) = 0$.`, `So $P = ${T(Q(a, a + b))}$.`],
        why: `Optional stopping needs a martingale, and this walk has a drift. It gains $${tidy(2 * p - 1)}$ a step on average.`, fix: `$S_n - ${tidy(2 * p - 1)}n$ and $\\left(\\frac{${tidy(1 - p)}}{${p}}\\right)^{S_n}$ are martingales. The second gives the chance.`,
        not: ['The stopping time may be infinite with positive probability, because the walk drifts upwards.', 'The walk can’t stop exactly at the two ends, since it may jump over them.', 'The mean at the end is not a mix of the two ends, as the walk visits other places on the way.', 'The mean at the end must be the point halfway between the two ends, whatever the start is, because the walk always stops at one of the two.'], d: { a, b, p } };
    },
    'before-the-last': (r) => {
      const n = int(r, 3, 60), who = pick(r, ['A die', 'A wheel']), it = who === 'A die' ? 'faces' : 'fields';
      return { bad: 1, claim: `${who} has ${n} equally likely ${it} with the numbers 1 to ${n}. It is used until ${n} comes up for the first time. Then the numbers before that one add up to $${T(Q((n - 1) * (n + 1), 2))}$ on average.`,
        lines: [`The first ${n} comes after ${n} turns on average, so on average there are ${n - 1} turns before it.`, `Each of these turns shows $${T(Q(n + 1, 2))}$ on average, the mean of 1 to ${n}.`, `So by Wald’s rule the numbers add up to $${n - 1} \\cdot ${T(Q(n + 1, 2))} = ${T(Q((n - 1) * (n + 1), 2))}$ on average.`],
        why: `These turns are known not to show ${n}. So each of them is uniform on 1 to ${n - 1}, with mean $${T(Q(n, 2))}$.`, fix: `They add up to $${n - 1} \\cdot ${T(Q(n, 2))} = ${T(Q(n * (n - 1), 2))}$ on average.`,
        not: [`The mean wait for the first ${n} is not ${n} turns, because the number can come at once.`, 'A sum with a random number of terms has no mean.', 'The turns are not independent, because the game goes on only while the number stays away.', `The number of turns before the first ${n} has no mean, because there is no upper limit for how long one may have to wait for it.`], d: { n } };
    },
    'one-sided': (r) => {
      const k = int(r, 1, 60), s = int(r, 1, 30);
      return { bad: 1, claim: `A walk starts at 0 with independent steps of ${s} or $-${s}$, equally likely. Then with positive probability it never reaches ${k * s}.`,
        lines: ['$S_n$ is a martingale that starts at 0. Let $T$ be the first time at which it is ' + k * s + '.', 'If $T$ were finite with probability 1, then by optional stopping $E[S_T] = 0$.', `But $S_T$ is always ${k * s}, so $E[S_T] = ${k * s}$.`, 'These do not agree, so $T$ is infinite with positive probability.'],
        why: 'For optional stopping a finite stopping time is not enough. Here neither $T$ nor the walk before $T$ is bounded, and then the mean at $T$ can differ from the start.', fix: `The walk does reach ${k * s} with probability 1. It only takes infinitely long on average.`,
        not: ['$S_n$ is not a martingale, because its variance grows with every step.', '$T$ is not a stopping time, because one can’t know in advance when the walk will get there.', 'The walk could jump over the level, so the value at $T$ is not known.', `The value at $T$ is ${k * s} only on average, because the walk may stop a little below the level or a little above it, depending on its last step.`], d: { k, s } };
    },
    'biased-ruin': (r) => {
      const a = int(r, 1, 5), b = int(r, 1, 5), up = int(r, 2, 4), P = Q(up ** (a + b) - up ** b, up ** (a + b) - 1), p = Q(up, up + 1), q = Q(1, up + 1);
      return { bad: -1, claim: `A walk starts at 0 and goes up 1 with probability $${T(p)}$ and down 1 with probability $${T(q)}$. It stops at ${b} or at $-${a}$. Then it ends at ${b} with probability $${T(P)}$.`,
        lines: [`Let $M_n = \\left(\\frac{1}{${up}}\\right)^{S_n}$. A step multiplies it by $\\frac{1}{${up}}$ or by ${up}, on average by $${T(p)} \\cdot \\frac{1}{${up}} + ${T(q)} \\cdot ${up} = 1$.`, 'So $M_n$ is a martingale, and it is bounded until the walk stops.', `By optional stopping $1 = P \\cdot \\frac{1}{${up}^{${b}}} + (1 - P) \\cdot ${up}^{${a}}$, where $P$ is the chance to end at ${b}.`, `Solved for $P$ this gives $${T(P)}$.`],
        steps: ['The power turns a game with a drift into a fair one.'],
        not: ['$M_n$ is not a martingale, because the walk itself has a drift.', 'Optional stopping can’t be used, because $M_n$ is not bounded before the end.', 'At the start $M_0 = 0$, so the left side of the equation has to be 0.', 'The walk may go on for ever with positive probability.'], d: { a, b, up } };
    },
  },

  'close-for-good#4': {
    'last-term': (r) => {
      const m = tenth(r, 1, 900), v = int(r, 1, 60);
      return { bad: -1, claim: `$X_1, X_2, \\ldots$ are independent copies of a variable with mean ${m} and variance ${v}. Then $\\frac{X_n}{n} \\to 0$ with probability 1.`,
        lines: [`By the strong law, with probability 1 the averages $\\bar X_n$ tend to ${m}. Then so do the averages $\\bar X_{n-1}$.`, 'The last term is a difference of totals: $X_n = n\\bar X_n - (n - 1)\\bar X_{n-1}$.', 'So $\\frac{X_n}{n} = \\bar X_n - \\frac{n-1}{n}\\bar X_{n-1}$.', `The right side tends to $${m} - 1 \\cdot ${m} = 0$.`],
        steps: ['No single term can be as large as $n$ for ever.'],
        not: ['The averages of $n - 1$ terms tend to another limit than the averages of $n$ terms.', 'A single term does not settle, so no statement about it can hold with probability 1.', 'The difference of two limits need not be the limit of the difference.', 'The strong law needs a bounded variable.'], d: { m, v } };
    },
    'growing-stake': (r) => {
      const U = int(r, 125, 190), u = U / 100, w = int(r, 202 - U, Math.floor(9800 / U)) / 100, g = u * w, mean = tidy((u + w) / 2);
      return { bad: 2, claim: `In each round your money is multiplied by ${u} or by ${w}, each with probability $\\frac12$, independently. Then with probability 1 your money grows without limit.`,
        lines: [`On average a round multiplies the money by $\\frac{${u} + ${w}}{2} = ${mean}$.`, `The factors are independent, so after $n$ rounds the expected money is $${mean}^n$ times the start, which grows without limit.`, 'By the strong law, in the long run the money does what its expected value does. So it grows without limit too.'],
        why: 'The strong law is about averages of terms that are added. Here one has to add the logarithms of the factors, and their mean is below 0.', fix: `Two typical rounds multiply the money by $${u} \\cdot ${w} = ${tidy(g)}$. With probability 1 it tends to 0.`,
        not: ['The mean of a product of independent factors is not the product of their means.', 'The expected money tends to 0, because every loss takes away a part of the money.', 'The mean factor must be weighted with the money that you hold.'], d: { u, w } };
    },
    'one-over': (r) => {
      const a = int(r, 1, 60), b = a + int(r, 1, 60), m = Q(a + b, 2), h = Q(a + b, 2 * a * b);
      return { bad: 1, claim: `$X_1, X_2, \\ldots$ are independent, each ${a} or ${b} with probability $\\frac12$. Then with probability 1 the average of $\\frac{1}{X_1}, \\ldots, \\frac{1}{X_n}$ tends to $${T(div(1, m))}$.`,
        lines: [`The mean of $X_i$ is $\\frac{${a} + ${b}}{2} = ${T(m)}$, so by the strong law $\\bar X_n \\to ${T(m)}$ with probability 1.`, `So the average of the $\\frac{1}{X_i}$ tends to 1 over the limit of the $\\bar X_n$.`, `That is $${T(div(1, m))}$.`],
        why: 'The average of the reciprocals is not the reciprocal of the average. The strong law gives $E\\left[\\frac1X\\right]$ for it.', fix: `The limit is $\\frac12\\left(${T([1, a])} + \\frac{1}{${b}}\\right) = ${T(h)}$.`,
        not: ['The strong law says nothing about $\\bar X_n$, because the two values are not normal.', 'The averages $\\bar X_n$ jump between the two values and have no limit.', 'The variables $\\frac{1}{X_i}$ are not independent, although the $X_i$ are.'], d: { a, b } };
    },
    'one-coin-of-two': (r) => {
      const a = cent(r, 5, 45), b = cent(r, 55, 95), m = tidy((a + b) / 2);
      return { bad: 1, claim: `A box holds a coin with chance ${a} of heads and one with chance ${b}. You take one at random and toss it for ever. Then with probability 1 the share of heads tends to ${m}.`,
        lines: [`Each toss shows heads with probability $\\frac{${a} + ${b}}{2} = ${m}$, as both coins are equally likely.`, `So the tosses are independent with chance ${m} of heads each.`, `By the strong law their share of heads tends to ${m}.`],
        why: 'The tosses come from the same coin, so they are not independent: early heads make the better coin likelier, and so more heads.', fix: `The share tends to ${a} or to ${b}, each with probability $\\frac12$.`,
        not: [`A single toss shows heads with probability ${a} or ${b}, but never with a number between them.`, 'The strong law gives the limit of the number of heads and not of their share.', 'A coin that is not fair has no limiting share of heads.'], d: { a, b } };
    },
  },

  'best-exponential-bound#4': {
    'any-of-many': (r) => {
      const m = int(r, 5, 90), e = cent(r, 5, 30), n = 100 * int(r, 2, 40), x = tidy(2 * n * e * e); if (x < 3 || x > 60) return null;
      return { bad: -1, claim: `${m} shares are each estimated from ${n} independent yes or no answers. The same people answer all ${m} questions. Then some estimate is off by ${e} or more with probability at most $${2 * m}e^{-${x}}$.`,
        lines: [`For one question the answers are independent and lie between 0 and 1. By Hoeffding’s inequality its estimate is off by ${e} or more with probability at most $2e^{-2 \\cdot ${n} \\cdot ${e}^2}$.`, `The exponent is $2 \\cdot ${n} \\cdot ${e}^2 = ${x}$.`, `The chance that at least one of ${m} events happens is at most the sum of their chances, however they hang together.`, `So it is at most $${m} \\cdot 2e^{-${x}} = ${2 * m}e^{-${x}}$.`],
        steps: ['The number of questions enters the exponent only through its logarithm. So many questions cost few more people.'],
        not: ['The questions are not independent, because the same people answer them, so the chances may not be added.', 'Hoeffding’s inequality needs to know the true shares before it can be used.', 'With many questions the exponent has to be divided by their number.', 'Answers that are only 0 or 1 have no upper bound of this kind.'], d: { m, e, n } };
    },
    'wrong-side': (r) => {
      const a = int(r, 1, 90), t = tenth(r, 1, 60);
      return { bad: 1, claim: `For every variable $S$ with finite means $E[e^{tS}]$ we have $P(S \\le ${a}) \\le e^{-${tidy(a * t)}}E[e^{${t}S}]$.`,
        lines: [`$S \\le ${a}$ means the same as $e^{${t}S} \\le e^{${tidy(a * t)}}$.`, `By Markov’s inequality this has probability at most $E[e^{${t}S}]$ divided by $e^{${tidy(a * t)}}$.`, `That is $e^{-${tidy(a * t)}}E[e^{${t}S}]$.`],
        why: 'Markov’s inequality bounds the chance to be large, not the chance to be small.', fix: `For this side use a number $t < 0$. Then $S \\le ${a}$ means that $e^{tS}$ is large.`,
        not: ['Taking powers turns the inequality round, so the first line is false.', 'Markov’s inequality can’t be used for $e^{tS}$, because this may be negative.', 'The division by the bound should be a multiplication.'], d: { a, t } };
    },
    'best-of-many': (r) => {
      const n = pick(r, [20, 40, 50]), m = int(r, 20, 200), h = n / 2 + int(r, Math.ceil(n * 0.15), Math.floor(n * 0.25)), e = tidy(h / n - 0.5), x = tidy(2 * n * e * e), lf = (k) => range(1, k).reduce((s, i) => s + Math.log(i), 0), one = range(h, n).reduce((s, k) => s + Math.exp(lf(n) - lf(k) - lf(n - k) - n * Math.LN2), 0), best = 1 - (1 - one) ** m; if (best < 1.3 * Math.exp(-x)) return null;
      return { bad: 2, claim: `${m} people toss a fair coin ${n} times each. The one with the most heads is picked out. Then this person has ${h} heads or more with probability at most $e^{-${x}}$.`,
        lines: [`For one person ${h} heads or more is a share that is too high by at least ${e}.`, `By Hoeffding’s inequality this has probability at most $e^{-2 \\cdot ${n} \\cdot ${e}^2} = e^{-${x}}$.`, `The person picked out is one of the ${m}, so the bound holds for this person too.`],
        why: 'The person was picked after looking at the results. It is enough that anyone of all these people has so many heads.', fix: `The chances may be added: the bound is $${m}e^{-${x}}$, if that is below 1.`,
        not: ['Hoeffding’s inequality holds only for one coin that is tossed by one person.', 'The bound for one person needs a factor 2, although only one side is asked for.', 'The number of tosses of all the people together belongs in the exponent.'], d: { n, m, h } };
    },
    'no-ceiling': (r) => {
      const m = int(r, 1, 30), k = pick(r, [4, 5, 6]), n = 10 * int(r, 5, 60), e = tidy(m * pick(r, [0.2, 0.25, 0.5]));
      return { bad: 0, claim: `${n} waits are independent and exponential with mean ${m}. By Hoeffding’s inequality their average is ${e} or more above ${m} with probability at most $e^{-2 \\cdot ${n} \\cdot ${e}^2/${k * m}^2}$.`,
        lines: [`A wait above ${k * m} has probability only $e^{-${k}}$, so Hoeffding’s inequality may treat the waits as lying between 0 and ${k * m}.`, `For values in an interval of length ${k * m} the bound for an average of ${n} is $e^{-2 \\cdot ${n} \\cdot ${e}^2/${k * m}^2}$.`, 'So this is the bound for the waits.'],
        why: 'Hoeffding’s inequality needs an interval that holds the values for sure. A small chance outside is not enough.', fix: 'For exponential waits use the moment generating function itself. It gives an exponential bound too.',
        not: ['The bound for an average has the number of terms below the line and not above it.', `The chance of a wait above ${k * m} is larger than this, because the waits are independent.`, 'Hoeffding’s inequality holds only for variables with mean 0.'], d: { m, k, n, e } };
    },
  },

  'moved-probability#3': {
    'log-of-uniform': (r) => {
      const L = int(r, 1, 60), c = int(r, 1, 30);
      return { bad: -1, claim: `$X$ is uniform on $(0, ${L})$ and $Y = -\\frac{1}{${c}}\\ln\\frac{X}{${L}}$. Then $Y$ is exponential with rate ${c}.`,
        lines: [`For $y > 0$, $Y > y$ means $\\ln\\frac{X}{${L}} < -${co(c)}y$, so $X < ${co(L)}e^{-${co(c)}y}$.`, `This has probability $\\frac{${co(L)}e^{-${co(c)}y}}{${L}} = e^{-${co(c)}y}$.`, `So $P(Y > y) = e^{-${co(c)}y}$ for every $y > 0$, and that is the exponential distribution with rate ${c}.`],
        steps: ['This is how a computer makes exponential waits from uniform numbers.'],
        not: ['Multiplying by a negative number does not turn an inequality round, so the first line is wrong.', '$Y$ takes negative values, so it can’t be exponential.', 'The probability of a uniform variable to be below a number is that number itself.', 'The density of $Y$ would have to be found before anything can be said about its distribution.'], d: { L, c } };
    },
    'moving-peak': (r) => {
      const m = int(r, 1, 9), v = tenth(r, 1, 30);
      return { bad: 2, claim: `$X$ is normal with mean ${m} and variance ${v}, and $Y = e^X$. Then the density of $Y$ is highest at $e^{${m}}$.`,
        lines: [`The density of $X$ is highest at ${m}.`, '$y = e^x$ grows with $x$, so every value of $X$ gives its own value of $Y$, in the same order.', `So the peak moves along with the values, and the density of $Y$ is highest at $e^{${m}}$.`],
        why: 'A density is also divided by the stretch, and here the stretch $e^x$ is not the same everywhere. So the peak moves.', fix: `The density of $Y$ has its peak at $e^{${tidy(m - v)}}$. It is the median that moves along, to $e^{${m}}$.`,
        not: ['The density of a normal is not highest at its mean when the variance is not 1.', 'The rule $e^x$ is not one-to-one, so two values of $X$ can give the same value of $Y$.', '$Y$ has no density, because it can’t be negative.'], d: { m, v } };
    },
    'smallest-of-all': (r) => {
      const n = int(r, 3, 12), L = int(r, 2, 40);
      return { bad: 0, claim: `$M$ is the smallest of ${n} independent numbers, uniform on $(0, ${L})$. Then $P(M \\le x) = \\left(\\frac{x}{${L}}\\right)^{${n}}$ for $0 < x < ${L}$.`,
        lines: [`The smallest number is at most $x$ exactly when all ${n} numbers are at most $x$.`, `Each number is at most $x$ with probability $\\frac{x}{${L}}$.`, `They are independent, so the ${n} probabilities are multiplied, which gives $\\left(\\frac{x}{${L}}\\right)^{${n}}$.`],
        why: 'For the smallest to be at most $x$, one such number is enough. All of them at most $x$ is about the largest.', fix: `$P(M \\le x) = 1 - \\left(1 - \\frac{x}{${L}}\\right)^{${n}}$.`,
        not: ['The probabilities would have to be added, because the numbers are different.', 'The smallest of several uniform numbers is uniform again, so no power can appear.', `A number is at most $x$ with probability $\\frac{1}{${L}}$, whatever $x$ is.`], d: { n, L } };
    },
    'steps-not-smooth': (r) => {
      const n = int(r, 3, 40), u = cent(r, 5, 95); if (Math.abs(u * n - Math.round(u * n)) < 1e-6) return null;
      return { bad: 1, claim: `$X$ is the result of a fair die with ${n} faces, and $F$ is its distribution function. Then $F(X) \\le ${u}$ has probability ${u}.`,
        lines: ['$F(x)$ is the probability of a result of at most $x$.', `For every variable $X$, $F(X)$ is uniform on $(0, 1)$.`, `A uniform variable is at most ${u} with probability ${u}, so $F(X)$ is as well.`],
        why: `This holds when $X$ is continuous. Here $F(X)$ takes only the ${n} values $\\frac{1}{${n}}, \\frac{2}{${n}}, \\ldots, 1$.`, fix: `$F(X) \\le ${u}$ has probability $${T([Math.floor(u * n), n])}$.`,
        not: ['$F$ may not be used on $X$ itself, because a distribution function takes only fixed numbers.', `A uniform variable on $(0, 1)$ is at most ${u} with probability ${tidy(1 - u)}.`, '$F$ is not a distribution function, because a die has no density.'], d: { n, u } };
    },
  },

  'known-and-unknown#2': {
    'read-backwards': (r) => {
      const a = int(r, 2, 20), k = int(r, 1, 40);
      return { bad: 1, claim: `$X$ is normal with mean 0, and $E[Y \\mid X] = ${a}X$. $Y$ also has noise that does not depend on $X$. Then $E[X \\mid Y = ${a * k}] = ${k}$.`,
        lines: [`If $X = x$, then $Y$ is $${a}x$ on average.`, `Read backwards: if $Y = y$, then $X$ is $\\frac{y}{${a}}$ on average.`, `For $y = ${a * k}$ this is $\\frac{${a * k}}{${a}} = ${k}$.`],
        why: 'An average rule can’t be read backwards. A large $Y$ is in part large noise, so $X$ is closer to its mean.', fix: `With variances 1 for $X$ and for the noise it is $\\frac{${a} \\cdot ${a * k}}{${a}^2 + 1} \\approx ${round((a * a * k) / (a * a + 1), 3)}$.`,
        not: ['Given $X = x$ the variable $Y$ is still random, so it has no average.', 'The mean of $Y$ given $X$ must be the mean of $Y$, because the noise does not depend on $X$.', 'The factor has to be squared, as variances are multiplied by squares.'], d: { a, k } };
    },
    'random-number': (r) => {
      const n = int(r, 2, 60), m = int(r, 2, 90);
      return { bad: -1, claim: `On average ${n} customers come in a day, and each spends ${m} pounds on average, however many come. Then the takings of a day are ${n * m} pounds on average.`,
        lines: [`Given that $N = n$ customers come, the takings are $n \\cdot ${m}$ on average, because means add.`, `So the mean of the takings given $N$ is $${m}N$.`, `The average of this over $N$ is $${m} \\cdot E[N] = ${m} \\cdot ${n} = ${n * m}$.`],
        steps: ['The customers need not spend independently of each other for this.'],
        not: ['The customers would have to spend independently of each other for the means to add.', '$N$ is random, so it may not stand in the result of an average.', 'The mean of a product is never the product of the means.', 'A day with no customers has no takings, so its mean is not defined.'], d: { n, m } };
    },
    'no-trend': (r) => {
      const c = int(r, 1, 80), k = int(r, 1, 30);
      return { bad: 2, claim: `$X$ is 1 or 2, equally likely. Given $X$, $Y$ is $${c} + ${co(k)}X$ or $${c} - ${co(k)}X$, equally likely. Then $X$ and $Y$ are independent.`,
        lines: [`$E[Y \\mid X] = ${c}$, whatever $X$ is.`, `So $E[XY] = E[X \\cdot ${c}] = E[X]E[Y]$, and the covariance is 0.`, '$X$ does not help to predict $Y$, so the two are independent.'],
        why: `Only the mean of $Y$ stays the same. Its spread grows with $X$, so $X$ does tell something about $Y$.`, fix: `If $Y = ${c + 2 * k}$ then $X = 2$ for sure.`,
        not: [`The mean of $Y$ given $X$ changes with $X$, because the values of $Y$ do.`, 'The covariance is not 0, because $X$ stands in the rule for $Y$.', '$E[XY]$ can’t be found, as the two are not known to be independent.'], d: { c, k } };
    },
    'mixed-groups': (r) => {
      const m = int(r, 1, 60), g = int(r, 2, 40), v = int(r, 1, 30), p = pick(r, [[1, 2], [1, 3], [1, 4], [1, 5], [2, 5]]), pq = Q(p[0] * (p[1] - p[0]), p[1] ** 2), b = mul(pq, g * g);
      return { bad: -1, claim: `A share $${T(p)}$ of the plants grow in the sun and are ${m + g} cm high on average. The others are ${m} cm high on average. In each group the variance is ${v}. Then a plant taken at random has a height with variance $${T(add(v, b))}$.`,
        lines: [`Given the group the variance is ${v}, so the average of the variances is ${v}.`, `The mean given the group is ${m + g} or ${m}. These differ by ${g}, so its variance is $${T(p)} \\cdot ${T(sub(1, p))} \\cdot ${g}^2 = ${T(b)}$.`, `The variance is the sum of both: $${v} + ${T(b)} = ${T(add(v, b))}$.`],
        steps: ['The spread inside the groups and the spread between them add up.'],
        not: ['The variance of the whole is the average of the variances, and nothing has to be added.', 'The means of the groups may not enter, because a variance does not depend on where the values lie.', 'The groups would have to be equally large for this.', 'The two parts are standard deviations, so they may not be added.'], d: { m, g, v, p: val(p) } };
    },
  },

  'fingerprints#3': {
    'cancelled-copy': (r) => {
      const l = int(r, 1, 60), n = pick(r, ['waits', 'lifetimes', 'service times', 'repair times']);
      return { bad: 1, claim: `Two ${n} $X$ and $X'$ are independent and exponential with rate ${l}. Then the function $E[e^{t(X - X')}]$ is 1 for all small $t$.`,
        lines: ['$X$ and $-X\'$ are independent, so the function of $X - X\'$ is $E[e^{tX}] \\cdot E[e^{-tX\'}]$.', 'The minus sign stands in the exponent, so $E[e^{-tX\'}] = \\frac{1}{E[e^{tX\'}]}$.', '$X$ and $X\'$ have the same function, so the product is 1.'],
        why: 'The mean of $e^{-tX}$ is not one over the mean of $e^{tX}$. It is the function of $X$ taken at $-t$.', fix: `So the function is $\\frac{${l}}{${l} - t} \\cdot \\frac{${l}}{${l} + t} = \\frac{${l * l}}{${l * l} - t^2}$. The value 1 would mean that $X - X'$ is always 0.`,
        not: ['$-X\'$ is not independent of $X$, because both have the same distribution.', 'Two variables with the same distribution can have different functions.', 'The function of a difference is the difference of the functions.'], d: { l } };
    },
    'either-or': (r) => {
      const m = int(r, 1, 30), v = int(r, 1, 12), p = cent(r, 10, 90);
      return { bad: 1, claim: `With probability ${p} a measurement $X$ is normal with mean ${m} and variance ${v}, and otherwise it is normal with mean $-${m}$ and variance ${v}. Then $X$ is normal.`,
        lines: [`The two bells have the functions $e^{${co(m)}t + ${tidy(v / 2)}t^2}$ and $e^{-${co(m)}t + ${tidy(v / 2)}t^2}$.`, `$X$ is made of both, so its function is their product, $e^{${co(v)}t^2}$.`, `This is the function of a normal with mean 0 and variance ${2 * v}, so that is what $X$ is.`],
        why: 'The product belongs to a sum of independent variables. For a choice between two, the functions are averaged with the chances.', fix: `The function of $X$ is $${p}e^{${co(m)}t + ${tidy(v / 2)}t^2} + ${tidy(1 - p)}e^{-${co(m)}t + ${tidy(v / 2)}t^2}$, which is not that of a normal.`,
        not: ['The variance stands in the exponent as it is, without the factor one half.', 'A function that is finite near 0 can belong to several distributions.', `The function $e^{${co(v)}t^2}$ belongs to no distribution at all.`], d: { m, v, p } };
    },
    'poisson-pair': (r) => {
      const a = tenth(r, 1, 90), b = tenth(r, 1, 90), s = tidy(a + b);
      return { bad: -1, claim: `$X$ and $Y$ are independent Poisson variables with means ${a} and ${b}. Then $X + Y$ is Poisson with mean ${s}.`,
        lines: [`$E[e^{tX}] = \\sum_k e^{-${a}}\\frac{${a}^k}{k!}e^{tk} = e^{${a}(e^t - 1)}$, and for $Y$ with ${b} in the place of ${a}.`, `$X$ and $Y$ are independent, so $E[e^{t(X + Y)}] = e^{${a}(e^t - 1)} \\cdot e^{${b}(e^t - 1)}$.`, `That is $e^{${s}(e^t - 1)}$, as $${a} + ${b} = ${s}$.`, `It is the function of a Poisson variable with mean ${s}. It is finite near 0, so only that distribution has it.`],
        steps: ['A finite function near 0 is a fingerprint: it belongs to one distribution only.'],
        not: ['The functions would have to be added, because the variables are added.', 'Two different distributions can have the same function even when it is finite near 0.', 'The sum over $k$ does not converge for $t > 0$.', 'The means add only when both are whole numbers.'], d: { a, b } };
    },
  },

  'how-it-converges#4': {
    'moving-window': (r) => {
      const c = tenth(r, 1, 900);
      return { bad: 2, claim: `$U$ is uniform on $[0, 1)$. In stage $k = 1, 2, 3, \\ldots$ the interval is cut into $k$ equal pieces, and one variable after the other is ${c} if $U$ lies in its piece and 0 if not. Put in one long row, these variables tend to 0 with probability 1.`,
        lines: [`In stage $k$ each variable is ${c} with probability $\\frac1k$, and otherwise 0.`, 'The stages never end, so along the row this probability tends to 0, and the variables tend to 0 in probability.', 'So for nearly every value of $U$ all the variables are 0 from some place on.'],
        why: `In every stage $U$ lies in one of the pieces. So the value ${c} comes back once in each stage, for ever.`, fix: 'So these variables tend to 0 with probability 0, though they do tend to 0 in probability and in mean.',
        not: ['The pieces of one stage overlap, so the probability in the first line is too small.', 'The variables do not tend to 0 in probability, because they are not independent.', `The probability tends to 0 only if ${c} is below 1.`], d: { c } };
    },
    'under-a-ceiling': (r) => {
      const c = tenth(r, 1, 900), e = cent(r, 1, 50);
      return { bad: -1, claim: `$X_n \\to X$ in probability, and no value of $X_n$ or $X$ is larger than ${c} in size. Then for all large $n$ the means of $X_n$ and $X$ are less than ${tidy(2 * e)} apart.`,
        lines: [`The means are at most $E|X_n - X|$ apart. Split this by whether $|X_n - X| \\le ${e}$ or not.`, `The first part gives at most ${e}.`, `In the second part $|X_n - X| \\le ${tidy(2 * c)}$, so it gives at most $${tidy(2 * c)} \\cdot P(|X_n - X| > ${e})$.`, `This probability tends to 0, so for large $n$ the second part is below ${e}, and both together are below ${tidy(2 * e)}.`],
        steps: ['The ceiling is what makes this work. Without it rare huge values can hold up the mean.'],
        not: ['Convergence in probability never says anything about means, with or without a ceiling.', 'The two parts overlap, so they may not be added.', 'The difference of two variables under a ceiling can be as large as it likes.', 'The mean of a difference is not the difference of the means.'], d: { c, e } };
    },
    'two-limits': (r) => {
      const v = int(r, 1, 300);
      return { bad: 1, claim: `$X_n$ and $Y_n$ each tend in distribution to a normal with mean 0 and variance ${v}. Then $X_n + Y_n$ tends in distribution to a normal with variance ${2 * v}.`,
        lines: ['For large $n$ the histogram of $X_n$ and that of $Y_n$ are close to the same bell.', 'So $X_n + Y_n$ behaves like the sum of two independent variables with this bell.', `Such a sum is normal with mean 0 and variance $${v} + ${v} = ${2 * v}$, so that is the limit.`],
        why: 'Nothing is known about how $X_n$ and $Y_n$ hang together. If $Y_n = -X_n$, the sum is always 0.', fix: 'With $X_n$ and $Y_n$ independent for each $n$ the claim is true.',
        not: ['Convergence in distribution says nothing about histograms, only about single values.', 'A sum of two independent normals is not normal in general.', 'The variances of independent variables may not be added.'], d: { v } };
    },
  },

  'reflection#2': {
    'on-the-line': (r) => {
      const n = int(r, 6, 26), k = n - 2 * int(r, 2, Math.floor((n - 1) / 2)), C = (m, j) => choose(m, j), at = C(n, (n + k) / 2), over = range((n + k) / 2 + 1, n).reduce((s, u) => s + C(n, u), 0);
      return { bad: 2, claim: `A fair walk of ${n} steps starts at 0. ${at + over} of its $2^{${n}}$ paths end at ${k} or higher. Then exactly ${2 * (at + over)} paths touch ${k} at some time.`,
        lines: [`Every path that ends at ${k} or higher touches ${k} on the way.`, `Mirror a path from its first touch on. This pairs the paths that end at ${k} or higher with those that touch ${k} and end at ${k} or lower.`, `Each of the two groups has ${at + over} paths, so together ${2 * (at + over)} paths touch ${k}.`],
        why: `The paths that end exactly at ${k} are in both groups, so they have been counted twice.`, fix: `${at} paths end at ${k}, so $${2 * (at + over)} - ${at} = ${2 * (at + over) - at}$ paths touch ${k}.`,
        not: [`A path that ends higher than ${k} may have jumped over ${k}, so it need not have touched it on its way up.`, 'Mirroring changes the number of steps, so the two groups can’t be compared.', 'The mirrored path has another probability, because steps up and down are exchanged.'], d: { n, k, at, over } };
    },
    'never-below': (r) => {
      const n = int(r, 6, 26), h = int(r, 0, Math.min(8, n - 2)); if ((n - h) % 2) return null; const u = (n + h) / 2, all = choose(n, u), bad = choose(n, u + 1);
      return { bad: -1, claim: `${all - bad} paths of ${n} steps, each up 1 or down 1, go from 0 to ${h} and never get below 0.`,
        lines: [`A path to ${h} has ${u} steps up, so there are $\\binom{${n}}{${u}} = ${all}$ of them.`, `Take one that gets below 0, and mirror the part before it first touches $-1$. The mirrored path starts at $-2$ and goes to ${h}.`, `Every path from $-2$ to ${h} touches $-1$, so this is a pairing. There are $\\binom{${n}}{${u + 1}} = ${bad}$ such paths.`, `So $${all} - ${bad} = ${all - bad}$ paths never get below 0.`],
        steps: ['For paths that end at 0 this gives the Catalan numbers.'],
        not: ['A path may touch $-1$ several times, so it is taken away more than once.', `A path from $-2$ to ${h} can miss $-1$, so the pairing leaves some out.`, `Mirroring the first part changes where the path ends, so it no longer goes to ${h}.`, 'The paths that get below 0 are not equally likely, so they can’t be counted.'], d: { n, h } };
    },
    'last-tie': (r) => {
      const a = int(r, 3, 40), b = int(r, 2, 40); if (a <= b) return null; const n = a + b;
      return { bad: 1, claim: `Red beats Blue by ${a} votes to ${b}, counted in random order. Then Red is ahead from the first vote to the last with probability $\\frac12$.`,
        lines: ['Mirroring an order (every vote for the other side) turns “Red is always ahead” into “Blue is always ahead”.', 'So these two events are equally likely.', 'One side or the other is ahead at the first vote, so by symmetry the chance for Red is $\\frac12$.'],
        why: `Mirroring gives Red ${b} votes and Blue ${a}, so it leaves the orders in question. Blue can’t be ahead at the end.`, fix: `The probability is $\\frac{${a} - ${b}}{${n}} = ${T(Q(a - b, n))}$.`,
        not: ['The orders of the votes are not equally likely, because Red has more votes.', 'Mirroring one order twice does not give back the first, so it is no pairing.', 'Being ahead at the first vote has nothing to do with being always ahead.'], d: { a, b } };
    },
  },

  'gathering-masses#1': {
    'one-side-only': (r) => {
      const a = int(r, 3, 6), w = range(-a, a).map(() => int(r, 1, 6)), tot = w.reduce((x, y) => x + y), k = int(r, 1, a - 1), up = w.slice(0, a + k + 1).reduce((x, y) => x + y), mid = w.slice(a - k, a + k + 1).reduce((x, y) => x + y);
      return { bad: 0, claim: `$X$ takes the whole-number values from $${-a}$ to $${a}$ with $P(X = x)$ in the table. Let $Y = |X|$. Then $P(Y \\le ${k}) = ${T(Q(up, tot))}$.`, show: { table: { head: ['$x$', ...range(-a, a).map(String)], rows: [['$P(X = x)$', ...w.map((v) => `$${T(Q(v, tot))}$`)]] } },
        lines: [`$|X| \\le ${k}$ happens exactly when $X \\le ${k}$.`, `The values of $X$ up to ${k} are different outcomes, so their probabilities may be added.`, `From the table they add up to $${T(Q(up, tot))}$.`],
        why: `Values far below 0 also satisfy $X \\le ${k}$, but their size is larger. $X$ must also be at least $-${k}$.`, fix: `Only the values from $-${k}$ to ${k} count: $${T(Q(mid, tot))}$.`,
        not: ['The probabilities may not be added, because the values of $X$ belong to the same variable.', 'The probabilities in the table do not add up to 1.', 'The size of a variable is not a random variable any more, so it has no probabilities.'], d: { a, k, w } };
    },
  },

  'chain-steps#0': {
    'both-ways': (r) => {
      const a = cent(r, 10, 60), b = cent(r, 10, 60), [x, y] = pick(r, [['dry', 'wet'], ['calm', 'windy'], ['open', 'shut'], ['quiet', 'busy']]), A = tidy(1 - a), B = tidy(1 - b), v1 = tidy(a * B), v0 = tidy(A * a);
      return { bad: 3, claim: `After a ${x} day the next is ${y} with probability ${a}. After a ${y} day the next is ${x} with probability ${b}. Today is ${x}. The day after tomorrow is ${y} with probability $${v1} \\cdot ${v0} = ${tidy(v1 * v0)}$.`,
        lines: [`Tomorrow is ${y} with probability ${a}, and ${x} with probability ${A}.`, `The way over a ${y} day has probability $${a} \\cdot ${B} = ${v1}$.`, `The way over a ${x} day has probability $${A} \\cdot ${a} = ${v0}$.`, `Both ways lead there, so together they have probability $${v1} \\cdot ${v0} = ${tidy(v1 * v0)}$.`],
        why: 'Tomorrow is one or the other, never both. The chances of ways that exclude each other are added.', fix: `So the probability is $${v1} + ${v0} = ${tidy(v1 + v0)}$.`,
        not: [`The chance to stay in a ${y} day is ${b} and not ${B}.`, `A way over a ${x} day does not count, because the chain has to leave it.`, 'The chances along one way would have to be added, one for each day.'], d: { a, b } };
    },
  },

  'uniform-variables#0': {
    'whole-length': (r) => {
      const L = int(r, 8, 60), c = int(r, 1, L - 4), d = int(r, c + 1, L - 1), [what, unit] = pick(r, [['The wait for a tram', 'minutes'], ['The length of an offcut', 'cm'], ['The time to load a page', 'seconds'], ['The age of a coin', 'years']]);
      return { bad: 2, claim: `${what} is uniform between 0 and ${L} ${unit}. If it is more than ${c}, it is also more than ${d} with probability $${T(Q(L - d, L))}$.`,
        lines: [`Given that it is more than ${c}, it is uniform between ${c} and ${L}.`, `The part above ${d} has length $${L} - ${d} = ${L - d}$.`, `So the probability is the length of this part over the length of the whole, $${T(Q(L - d, L))}$.`],
        why: `The values up to ${c} are ruled out, so the whole is now only $${L} - ${c} = ${L - c}$ long.`, fix: `The probability is $${T(Q(L - d, L - c))}$.`,
        not: ['A condition changes the shape of the density, so it is no longer uniform.', `The part above ${d} has to be measured from ${c}, since that is where the condition begins to count.`, 'A length over a length is a density and not a probability.'], d: { L, c, d } };
    },
  },

  'lln-rate#1': {
    'one-over-n': (r) => {
      const s = int(r, 2, 60), k = int(r, 3, 20), n = k * k, m = int(r, 2, 5);
      return { bad: 0, claim: `Independent readings have standard deviation ${s}. With ${m * m * n} instead of ${n} readings, the standard deviation of their average is ${m * m} times smaller.`,
        lines: [`The variance of an average of $n$ readings is $\\frac{${s}^2}{n^2}$, so its standard deviation is $\\frac{${s}}{n}$.`, `For ${n} readings this is $\\frac{${s}}{${n}}$, and for ${m * m * n} readings it is $\\frac{${s}}{${m * m * n}}$.`, `The second is ${m * m} times smaller than the first.`],
        why: `The total of $n$ readings has variance $${s * s}n$. Divided by $n^2$ this leaves $\\frac{${s * s}}{n}$ for the average.`, fix: `So the standard deviation is $\\frac{${s}}{\\sqrt n}$, and it gets only ${m} times smaller.`,
        not: ['An average of independent readings has the same standard deviation as a single one.', 'The standard deviation grows with the number of readings, because more of them can go wrong.', 'The readings would have to be normal for this.'], d: { s, n, m } };
    },
    'sure-in-the-end': (r) => {
      const p = pick(r, [0.2, 0.25, 0.4, 0.5, 0.6, 0.75]), n = 20 * int(r, 2, 40), more = 20 * int(r, 2, 40);
      return { bad: 3, claim: `A coin shows heads with probability ${p}. So after ${n + more} tosses the number of heads is closer to its mean than after ${n} tosses, as a rule.`,
        lines: [`After $n$ tosses the share of heads has standard deviation $\\sqrt{\\frac{${tidy(p * (1 - p))}}{n}}$.`, 'This falls as $n$ grows.', `So after ${n + more} tosses the share is closer to ${p} than after ${n}, as a rule.`, 'The number of heads is the share times $n$, so the number is closer to its mean as well.'],
        why: 'The factor $n$ grows faster than the error of the share falls. So the error of the number grows.', fix: `The number of heads has standard deviation $\\sqrt{${tidy(p * (1 - p))}n}$, and that grows.`,
        not: ['The standard deviation of the share grows with $n$, because more tosses bring more chance.', 'The share of heads does not come closer to the probability, it only stays near it.', 'The number of heads is not the share times the number of tosses.'], d: { p, n, more } };
    },
  },
};
