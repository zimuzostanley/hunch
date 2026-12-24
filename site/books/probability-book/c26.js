// Chapter 26, second pass: where a walk is, whether it comes home, and what an edge does over many bets.
import { int, pick, round, choose } from '../kit.js';
import { Q, T, val, add, div, sub, mul, pow, tidy, num, nums, exact, dp, claims, faulty, S, plural } from './tools.js';

const where = [
  [1350, 100, (r) => {
    const n = 4 * int(r, 1, 100), p = pick(r, [0.5, 0.5, 0.55, 0.6, 0.65, 0.7, 0.75, 0.8, 0.9, 0.4, 0.3, 0.2]), mu = tidy(n * (2 * p - 1)), v = tidy(4 * n * p * (1 - p)), odd = 2 * int(r, 0, Math.min(20, n / 2)) + 1, c = int(r, 2, 6), up = int(r, 1, Math.min(9, n)), alt = (a, ...x) => x.map(tidy).filter((y) => y !== a);
    return claims(r, `A walk starts at 0. Each of its ${n} independent steps is $+1$ with probability ${p} and $-1$ otherwise. $S$ is where it ends. Which statements are true?`, [
      ['mean', (x) => `$E[S] = ${x}$`, mu, alt(mu, n * p, -mu || n / 2), `Each step has mean $${p} - ${tidy(1 - p)} = ${tidy(2 * p - 1)}$.`],
      ['var', (x) => `$\\mathrm{Var}(S) = ${x}$`, v, alt(v, n * p * (1 - p), n + 1), `Each step has variance $1 - (${tidy(2 * p - 1)})^2 = ${tidy(4 * p * (1 - p))}$, and they add.`],
      ['odd', `$S$ can be ${odd}`, false, 'After an even number of steps the walk stands on an even number.'],
      ['far', (x) => `To double the standard deviation, take ${x} times as many steps`, 4, [2], 'The spread grows with the root of the number of steps.'],
      ['less', (x) => `If the steps were $\\pm ${c}$ instead, the variance would be ${x} times as large`, c * c, [c], `Every position is multiplied by ${c}.`],
      ['drop', `If the first ${up === 1 ? 'step is' : `${up} steps are all`} up, the expected end rises by ${up}`, p === 0.5, `${up === 1 ? 'That step was' : 'Those steps were'} expected to bring ${tidy(up * (2 * p - 1))} anyway. The rise is $${up} - (${tidy(up * (2 * p - 1))}) = ${tidy(up * (2 - 2 * p))}$.`],
    ], { data: { n, p, odd, c, up } });
  }],
  [1550, 110, (r) => {
    const n = int(r, 5, 14), m = int(r, 2, n - 2), u = int(r, 1, n - 1), k = 2 * u - n, i = int(r, Math.max(0, u - (n - m)), Math.min(m, u)), j = 2 * i - m, ans = Q(choose(m, i) * choose(n - m, u - i), choose(n, u)); if (val(ans) >= 1) return null;
    return exact(`A walk starts at 0 and takes ${n} independent steps, up 1 with an unknown probability $p$ and down 1 otherwise. After ${n} steps it is at ${k}. What is the probability that it was at ${j} after ${m} steps?`, ans, [`Ending at ${k} means ${u} up and ${n - u} down. Every order of these has the same chance, whatever $p$ is.`, `Being at ${j} after ${m} steps means ${i} up among the first ${m}.`, `$\\frac{\\binom{${m}}{${i}}\\binom{${n - m}}{${u - i}}}{\\binom{${n}}{${u}}} = ${T(ans)}$`, 'Once the end is known, the drift tells you nothing more about the route.'], { data: { n, m, k, j } });
  }],
  [1700, 110, (r) => {
    const p = tidy(0.5 + int(r, 1, 80) / 200), z = pick(r, [1, 1.5, 2, 2.5, 3, 4]), mu = 2 * p - 1, x = (z * z * (1 - mu * mu)) / (mu * mu), n = Math.ceil(x - 1e-9), [who] = pick(r, [['A gambler wins £1'], ['A price rises by £1'], ['A walker steps up 1']]);
    if (n < 2) return null; // drift that beats the noise at once is no question
    return num(`${who} with probability ${p} at each step and otherwise ${{ A: '' }[0] ?? (who.includes('gambler') ? 'loses £1' : who.includes('price') ? 'falls by £1' : 'steps down 1')}, independently. After how many steps is the expected change first at least ${z} times its standard deviation?`, n, [`After $n$ steps the mean is $${tidy(mu)}n$ and the standard deviation is $\\sqrt{${tidy(1 - mu * mu)}n}$.`, `$${tidy(mu)}n \\ge ${z}\\sqrt{${tidy(1 - mu * mu)}n}$ means $n \\ge \\frac{${tidy(z * z)} \\times ${tidy(1 - mu * mu)}}{${tidy(mu * mu)}} = ${round(x, 3)}$.`, 'Drift grows like $n$ and noise like $\\sqrt n$. The drift always wins in the end, but a small edge stays hidden for a long time.'], { near: n > 2000 ? 1 : 0, data: { p, z } });
  }],
];

const home = [
  [1650, 90],
  [1850, 120, (r) => {
    const back = r() < 0.4, n = back ? 2 * int(r, 1, 8) : int(r, 1, 15), b = back ? 0 : int(r, 1, Math.min(n, 7)), st = int(r, -40, 40), up = r() < 0.5; if (n < 4 || (!back && ((n - b) % 2 || n === b))) return null;
    const c = back ? Q(choose(n, n / 2), (n - 1) * 2 ** n) : mul(Q(b, n), Q(choose(n, (n + b) / 2), 2 ** n)); if (val(c) >= 1) return null;
    return exact(`A fair walk starts at ${st} and moves 1 up or 1 down at each step. What is the probability that it is ${back ? `back at ${st}` : `at ${up ? st + b : st - b}`} for the first time after exactly ${plural(n, 'step')}?`, c, back ? [`It must come home from 1 away. That is a first passage over distance 1 in ${n - 1} steps.`, `For a first passage over distance $b$ in $n$ steps the chance is $\\frac{b}{n}$ times the chance of being there then: $\\frac{1}{${n - 1}} \\cdot \\frac{\\binom{${n - 1}}{${n / 2}}}{2^{${n - 1}}}$.`, `$${T(c)}$`, 'These chances add up to 1, but they shrink so slowly that the mean return time is infinite.'] : [`It is ${b} away then with probability $\\frac{\\binom{${n}}{${(n + b) / 2}}}{2^{${n}}}$.`, `Of the paths that end there, read backwards, the ones that arrive for the first time never return to their end. By the ballot theorem that is a share $\\frac{${b}}{${n}}$.`, `$\\frac{${b}}{${n}} \\cdot \\frac{${choose(n, (n + b) / 2)}}{${2 ** n}} = ${T(c)}$`], { data: { n, b, back } }, 40000);
  }],
  [2050, 130, (r) => {
    const k = int(r, 1, 200), m = int(r, 1, 60), g = int(r, 2, 400), p = int(r, 505, 900) / 1000;
    return faulty(r, [
      { bad: 2, claim: `A fair walk starts at 0. The mean time until it first reaches ${k} is finite.`, lines: [`The walk reaches ${k} with probability 1.`, `So the time $\\tau$ until it reaches ${k} is a finite number with probability 1.`, 'A random time that is always finite has a finite mean, so $E[\\tau]$ is finite.'], why: 'Finite values can still average to infinity when long ones are common enough. Here $P(\\tau > n)$ falls only like $\\frac{1}{\\sqrt n}$.', fix: 'Certain to arrive, yet with infinite mean waiting time: both hold for the fair walk.' },
      { bad: 1, claim: `You bet £1 a time on a fair coin and stop as soon as you are £${k} ahead. With at most £${m * 10} to lose, you still leave £${k} ahead with probability 1.`, lines: [`Without a limit, a fair walk reaches ${k} with probability 1.`, `So with £${m * 10} to lose it also reaches ${k} with probability 1.`, `So you leave £${k} ahead with probability 1.`], why: `The certain arrival needs unlimited credit. With a limit the walk may hit $-${m * 10}$ first, and it does so with probability $${T(Q(k, k + m * 10))}$.`, fix: `The chance of leaving ahead is $${T(Q(m * 10, k + m * 10))}$, just enough to keep the game fair.` },
      { bad: 2, claim: `Three independent fair walks start at 0 and step together. With probability 1 all three are at 0 together at some later time, and again at least ${g} times.`, lines: ['Each walk by itself is back at 0 infinitely often, with probability 1.', 'So with probability 1 all three walks are back at 0 infinitely often.', 'So there are infinitely many times when all three are at 0 together.'], why: 'Each returns infinitely often, but at different times. At step $2m$ all three are home with a chance of order $m^{-3/2}$.', fix: 'Those chances have a finite sum, so they meet at 0 only finitely often. Two walks do meet there for ever.' },
      { bad: -1, claim: `A walk goes up 1 with probability ${p} and down 1 otherwise. Then with probability 1 it is at 0 only finitely often.`, lines: [`By the law of large numbers $\\frac{S_n}{n}$ tends to $${tidy(2 * p - 1)}$ with probability 1.`, `So from some $n$ on, $S_n > ${tidy(p - 0.5)}\\,n$.`, 'So from then on $S_n > 0$, and the walk is never at 0 again.'], steps: ['Any drift, however small, beats the noise in the end.'] },
    ], ['The walk can’t reach a level with probability 1.', 'The steps are not independent of the position.', 'Every walk has a finite mean return time.'], { data: { k, m, g, p } });
  }],
];

const edge = [
  [1600, 100],
  [1750, 110, (r) => {
    const L = Array.from({ length: pick(r, [3, 3, 4]) }, () => int(r, 1, 9)), i = int(r, 0, L.length - 1), s = L.map((x) => Q(1, x)).reduce((a, b) => add(a, b)), w = div(Q(1, L[i]), s), name = ['first', 'second', 'third', 'fourth']; if (new Set(L).size === 1) return null;
    return exact(`From a crossroads run ${L.length} roads, of ${L.slice(0, -1).join(', ')} and ${L.at(-1)} blocks. At the end of each is a café. You start at the crossroads and at each corner choose one of the possible directions at random, a block at a time. What is the probability that the café on the ${name[i]} road is the first you reach?`, w, ['Think of trips out of the crossroads. On a road of length $L$, a trip reaches the far end before it comes back with probability $\\frac{1}{L}$, as in a fair game.', `Each trip picks a road at random, so the chances of success on the roads are in the ratio $${L.map((x) => (x === 1 ? '1' : `\\frac{1}{${x}}`)).join(' : ')}$.`, `Failed trips just start again. So the ${name[i]} road wins with probability $${T(Q(1, L[i]))} \\div ${T(s)} = ${T(w)}$.`, 'These are the currents through wires of these lengths. Fair walks and electricity obey the same averaging rule.'], { data: { L, i } });
  }],
  [1900, 110, (r) => {
    const d = int(r, 3, 60), n = int(r, 1, d - 1), k = pick(r, [2, 2, 3, 3, 4]), s = Q(n, d), lo = sub(1, s), w = div(pow(s, k), add(pow(s, k), pow(lo, k))), a = int(r, 2, 40), kk = ['', '', 'twice', 'three times', 'four times'][k]; if (n * 2 === d || s[1] < 3) return null;
    return exact(`In a game at even money you always bet £1. Starting with £${a}, you reach £${2 * a} before £0 with probability $${T(s)}$. What is the probability of reaching £${2 * a * k} before £0 if you start with £${a * k}?`, w, [`From the middle the chance is $\\frac{1}{1 + \\rho^{m}}$, where $m$ is the number of bets to either end and $\\rho = \\frac{1 - p}{p}$. So the odds of success are $\\rho^{-m}$ to 1.`, `Now the ends are ${kk} as far, so the odds are raised to the power ${k}: $\\left(${T(div(s, lo))}\\right)^{${k}} = ${T(pow(div(s, lo), k))}$.`, `As a probability: $${T(w)}$.`, `Neither $p$ nor ${a} was needed. ${val(s) < 0.5 ? 'A longer game makes a bad game worse.' : 'A longer game makes a good game better.'}`], { data: { n, d, k, a } }, 99999);
  }],
];

export default [
  S('where-the-walk-is', 'Drift, spread and parity', where, 26),
  S('coming-home', 'Coming home, and when', home, '26.1'),
  S('stakes-and-edges', 'Stakes, roads and a small edge', edge, '26.2'),
];
