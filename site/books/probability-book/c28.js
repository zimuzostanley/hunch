// Chapter 28, second pass: fair games under a betting system, rules for stopping, and where martingales settle.
import { int, pick, round, sample, choose } from '../kit.js';
import { Q, T, val, add, div, sub, mul, pow, tidy, nums, exact, claims, truths, faulty, proof, S, plural, range, chance } from './tools.js';

const fair = [
  [1400, 100, (r) => {
    const s = int(r, -6, 9), m = Math.max(0, s) + int(r, 0, 2) * int(r, 0, 2), n0 = int(r, 10, 60), n = n0 + ((n0 + s) % 2 === 0 ? 0 : 1), k = int(r, 2, 9), me = (x) => (x < 0 ? `£${-x} down` : x ? `£${x} up` : 'level');
    return claims(r, `You bet £1 a round on a fair coin. After ${n} rounds you are ${me(s)}, and your best so far was ${me(m)}. Write $S$ for your winnings. Which statements are true?`, [
      ['later', (x) => `The expected value of $S$ after ${k} more rounds is ${x}`, s, [0, s + 1], 'A fair game goes on from where it stands. It doesn’t pull you back to 0.'],
      ['square', (x) => `The expected value of $S^2$ after ${k} more rounds is ${x}`, s * s + k, [s * s], 'Each round adds 1 to the expected square: $\\frac{(s + 1)^2 + (s - 1)^2}{2} = s^2 + 1$.'],
      ['abs', (x) => `The expected value of $|S|$ after 1 more round is ${x}`, s ? Math.abs(s) : 1, s ? [Math.abs(s) + 1] : [0], s ? 'Away from 0 the two changes of $|S|$ cancel. It only grows on average at 0.' : 'From 0 both steps lead to $|S| = 1$.'],
      ['best', (x) => `The expected value of your best so far after 1 more round is $${x}$`, s === m ? Q(2 * m + 1, 2) : m, s === m ? [m] : [Q(2 * m + 1, 2)], s === m ? 'You are at your best now, so half the time it rises by 1.' : 'You are below your best, so one round can’t change it.'],
      ['pow', (x) => `The expected value of $2^S$ after 1 more round is $${x}$ times what it is now`, Q(5, 4), [1, 2], '$\\frac12 \\cdot 2 + \\frac12 \\cdot \\frac12 = \\frac54$. A curve bent upwards gains on average.'],
      ['back', `Over the next ${2 * k} rounds you are more likely to ${s > 0 ? 'lose' : 'win'} than to ${s > 0 ? 'win' : 'lose'} overall`, false, 'The coin does not remember. The next rounds are fair.'],
    ], { data: { s, m, k } });
  }],
  [1600, 110, (r) => {
    const p = pick(r, [[1, 2], [1, 2], [2, 5], [9, 20], [12, 25], [3, 5]]), x = int(r, 1, 6), y = int(r, 1, 12), n = int(r, 5, 40), isFair = p[0] * 2 === p[1], after = pick(r, ['loss', 'win']), pl = after === 'loss' ? sub(1, p) : p; if (x === y) return null;
    const st = add(x, mul(n - 1, add(mul(pl, y), mul(sub(1, pl), x)))), ask = `You bet at even money, winning each round with probability $${T(p)}$. You stake £${x} in the first round. After that you stake £${y} if the round before was a ${after}, and £${x} if not. You play ${n} rounds.`;
    if (isFair) return nums(`${ask} What are the expected value and the variance of your total profit?`, [['Expected value', 0], ['Variance', x * x + ((n - 1) * (x * x + y * y)) / 2]], ['Each stake is chosen before the coin falls, so every round has expected gain 0, whatever happened before.', 'The rounds are not independent, but their gains are uncorrelated: given the past, the next gain has mean 0. So the variances add.', `A round with stake $c$ has variance $c^2$. The first gives ${x * x}, each of the others $\\frac{${x * x} + ${y * y}}{2} = ${tidy((x * x + y * y) / 2)}$ on average.`, 'A system can change how the results spread, never where they balance.'], { data: { p, x, y, n, after } });
    return exact(`${ask} What is your expected total profit in pounds?`, mul(st, sub(mul(2, p), 1)), [`Given the past, a round with stake $c$ has expected gain $c\\left(${T(p)} - ${T(sub(1, p))}\\right) = ${T(sub(mul(2, p), 1))}c$.`, `So add up the expected stakes. After the first round each is $${T(add(mul(pl, y), mul(sub(1, pl), x)))}$ on average.`, `Total staked: $${x} + ${n - 1} \\times ${T(add(mul(pl, y), mul(sub(1, pl), x)))} = ${T(st)}$.`, `$${T(sub(mul(2, p), 1))} \\times ${T(st)} = ${T(mul(st, sub(mul(2, p), 1)))}$. The system only decides how much you put at risk.`], { data: { p, x, y, n, after } }, 9999999);
  }],
  [1750, 110, (r) => {
    const p = r() < 0.2 ? 0.5 : int(r, 380, 560) / 1000, s = pick(r, [1, 2, 5, 10, 20, 25, 50]), k = int(r, 3, 9), q = tidy(1 - p), L = q ** k, E = s * (1 - (2 * q) ** k);
    return nums(`You bet £${s} at even money and double the stake after every loss. You stop at the first win. The table limit allows ${k} bets in a row, and after ${k} losses you have to stop. You win each bet with probability ${p}. What is the probability that you end with a loss? And your expected profit in pounds?`, [['P(loss)', L, 0.0006], ['Expected profit', E, Math.max(0.006, Math.abs(E) * 0.002)]], [`You lose only if all ${k} bets fail: $${q}^{${k}} \\approx ${round(L, 5)}$.`, `Then you are down $${s}(2^{${k}} - 1) = £${s * (2 ** k - 1)}$. Otherwise you are up £${s}.`, `$${s}(1 - ${q}^{${k}}) - ${s * (2 ** k - 1)} \\times ${q}^{${k}} = ${s}\\left(1 - ${tidy(2 * q)}^{${k}}\\right) \\approx ${round(E, 3)}$`, p === 0.5 ? 'The many small wins and the one big loss balance exactly, for any limit.' : p < 0.5 ? 'A longer limit makes a loss rarer and the expected loss larger, because more money is at risk.' : 'Here the game is in your favour, and larger stakes bring more.'], { data: { p, s, k } });
  }],
  [1950, 120, (r) => {
    const s = int(r, 1, 300), a = int(r, 2, 40), b = a * int(r, 2, 9) + int(r, 0, 5), c = int(r, 1, 15), d = int(r, 1, 15), share = T(Q(c, c + d));
    return faulty(r, [
      { bad: 2, claim: `You bet £${s} on a fair coin, double after each loss and stop at the first win. With unlimited credit your expected profit when you stop is £0.`, lines: ['Your profit after each round is a martingale, starting at 0.', 'You stop after finitely many rounds with probability 1.', 'The expected value of a martingale at such a time is its starting value, so here it is £0.'], why: `Being finite is not enough. The losses before the stop have no bound. At the stop you are always £${s} up.`, fix: 'With any limit on the number of bets the expected profit is 0 again.' },
      { bad: 2, claim: `You win or lose £${s} a round on a fair coin and leave just before your first loss. Your expected winnings are £0.`, lines: ['Your winnings are a martingale, starting at 0.', 'So after any fixed number of rounds their expected value is 0.', 'So it is also 0 at the moment just before the first loss.'], why: 'To leave just before a loss you must know the next toss. That is not a stopping time.', fix: `Such a prophet wins £${s} a round until then, which is £${s} on average.` },
      { bad: 2, claim: `In an urn the numbers of red and blue balls are ${c} and ${d}. Each turn a ball is drawn at random and put back with another of its colour. The fraction of red tends to $${share}$ with probability 1.`, lines: ['Given the past, the expected fraction after the next draw is the present one, so it is a martingale.', 'It lies between 0 and 1, so it converges with probability 1.', `Its expected value stays $${share}$, so its limit is $${share}$.`], why: `The limit has mean $${share}$, but it may differ from run to run.`, fix: 'An early lead of one colour lasts. Every run settles at its own random fraction.' },
      { bad: -1, claim: `You play fair games with £${a} and never borrow. The probability that you ever hold £${b} or more is at most $${T(Q(a, b))}$.`, lines: [`Plan to stop on reaching £${b}, or after $n$ rounds if you have not got there.`, `That is a stopping time of at most $n$, so your expected money when you stop is £${a}.`, `It is at least ${b} times the chance of having reached £${b}, so that chance is at most $${T(Q(a, b))}$. This holds for every $n$.`], steps: ['Any system of stakes is covered, as long as it uses only the past.'] },
      ...(b === 2 * a ? [] : [{ bad: 1, claim: `You start with £${a}, bet £1 a round on a fair coin and stop on reaching £0 or £${b}. You reach £${b} with probability $\\frac12$.`, lines: [`Your money is a martingale, starting at £${a}.`, `When you stop, its expected value is halfway between the two ends, at £${b / 2}.`, `With probability $P$ you then hold £${b}, and otherwise nothing. So $${b}P = ${b / 2}$ and $P = \\frac12$.`], why: 'The expected value at the stop is the money you started with, not the middle of the two ends.', fix: `So $${b}P = ${a}$ and $P = ${T(Q(a, b))}$.` }]),
    ], ['Independent rounds are needed, and these are not.', 'A martingale can’t change once it is positive.', 'The stakes would have to be equal in every round.'], { data: { s, a, b, c } });
  }],
];

const RULES = {
  first: [(a) => `the first time you are £${a} up`, true, 'You notice it when it happens.'],
  after: [(a, k) => `${plural(k, 'round')} after you are first £${a} up`, true, 'Once you have been there, you only need to count.'],
  run: [(a, k) => `as soon as you have lost ${k + 1} rounds in a row`, true, 'The past rounds show it.'],
  drop: [(a) => `as soon as you are £${a} below your best so far`, true, 'Both your money and your best so far are known at every moment.'],
  wins: [(a, k) => `right after win number ${k + 1}`, true, 'You can count your wins as you play.'],
  even: [(a, k) => `the ${['', 'first', 'second', 'third'][Math.min(k, 3)]} time you are level again`, true, 'You notice it when it happens.'],
  peak: [(a, k, n) => `when your winnings are at their highest of all ${n} rounds`, false, 'You would have to know that no later round goes higher.'],
  before: [(a) => `one round before you are first £${a} down`, false, 'You would have to know the next toss.'],
  last: [(a, k, n) => `the last time in the ${n} rounds that you are level`, false, 'You would have to know that you will not come back.'],
  prewin: [(a, k) => `just before win number ${k}`, false, 'You would have to know the next toss.'],
  fixed: [(a, k, n) => `${plural(3 * k, 'round')} before round ${n}`, true, 'That is a fixed moment, known from the start.'],
  sure: [(a, k, n) => `as soon as it is certain that you can’t be £${a} up after round ${n}`, true, 'Your money now and the number of rounds left decide it.'],
  trough: [(a, k, n) => `when your winnings are at their lowest of all ${n} rounds`, false, 'You would have to know that no later round goes lower.'],
  streak: [(a, k) => `just before your first run of ${k + 1} losses begins`, false, 'You would have to know the next tosses.'],
  final: [(a, k, n) => `the first time you hold what you will hold after round ${n}`, false, 'You would have to know how it ends.'],
};
const stop = [
  [1350, 90, (r) => {
    const n = int(r, 12, 60), picks = sample(r, Object.keys(RULES), 4).map((id) => [id, int(r, 1, 3), int(r, 1, 3)]);
    return truths(r, `You bet £1 a round on a coin, for at most ${n} rounds, starting level. You want a rule for when to leave. If its moment never comes, you leave after round ${n}. Which rules can you really follow, without knowing the future?`, picks.map(([id, a, k]) => [`Leave ${RULES[id][0](a, k, n)}`, RULES[id][1], RULES[id][2]]), { head: 'Rule', yes: 'can be followed', no: 'can’t be followed', end: 'A rule that needs only the past is called a stopping time.', data: { picks } });
  }],
  [1550, 90, (r) => {
    const d = int(r, 4, 30), k = int(r, 2, d), m = int(r, 1, 4), hit = Q(d - k + 1, d), mean = Q(d + 1, 2), E = div(m, hit), less = m === 1 && r() < 0.5, ans = less ? sub(mul(E, mean), Q(k + d, 2)) : mul(E, mean); if (d - k + 1 === d) return null;
    const what = k === d ? `a ${d}` : `${k} or more`;
    return exact(`A spinner shows each of the numbers 1 to ${d} with the same probability. You spin until ${m === 1 ? `it first shows ${what}` : `it has shown ${what} ${['', '', 'twice', 'three times', 'four times'][m]}`}. What is the expected total of ${less ? 'all the spins before the last one' : 'all your spins, the last one included'}?`, ans, [`On average you spin ${m === 1 ? '' : `$${m} \\times ${T(div(1, hit))} = `}${m === 1 ? '$' : ''}${T(E)}$ times.`, `The total minus $${T(mean)}$ per spin is a martingale, and the rule to stop uses only the past. So the expected total is $${T(E)} \\times ${T(mean)} = ${T(mul(E, mean))}$ (Wald).`, ...(less ? [`The last spin is ${k === d ? d : `one of ${k} to ${d}, on average $${T(Q(k + d, 2))}$`}. Take it off: $${T(ans)}$.`] : []), less ? 'The spins before the last are low ones, which is why their total is smaller than you might guess.' : 'You need not treat the high last spin and the low ones before it separately.'], { data: { d, k, m, less } });
  }],
  [1850, 130, (r) => {
    const L = pick(r, [4, 5, 5, 6, 6]), p = r() < 0.12 ? Q(1, 2) : chance(r, [3, 4, 5, 6, 7, 8, 9, 10, 11]), w = Array.from({ length: L }, () => (r() < 0.55 ? 'H' : 'T')).join(''), pr = (t) => [...t].reduce((x, c) => mul(x, c === 'H' ? p : sub(1, p)), Q(1)), ov = range(1, L).filter((i) => w.slice(0, i) === w.slice(L - i)), E = ov.reduce((x, i) => add(x, div(1, pr(w.slice(0, i)))), Q(0));
    return exact(`A coin lands heads with probability $${T(p)}$. You flip it until the last ${L} flips read ${w}. What is the expected number of flips?`, E, ['Before each flip a new player arrives with £1, bets it on the first letter at fair odds, then all the money on the second, and so on, until a letter is wrong.', 'Total money won minus the number of flips is a martingale. So on average the flips equal what the players hold at the end.', `Only those whose letters so far match the end of ${w} still hold money: matches of length ${ov.join(', ')}.`, `They hold $${ov.map((i) => T(div(1, pr(w.slice(0, i))))).join(' + ')}${ov.length > 1 ? ` = ${T(E)}` : ''}$.`, ov.length > 1 ? 'A word that overlaps itself comes in clusters, so you wait longer for the first one.' : 'This word can’t overlap itself, so the answer is just 1 over its probability.'], { data: { w, p } }, 9999999);
  }],
];

const settle = [
  [1500, 100, (r) => {
    const a = int(r, 1, 4), b = int(r, 1, 4), n = int(r, 3, 12), k = int(r, 0, n), rise = (x, m) => { let y = Q(1); for (let i = 0; i < m; i++) y = mul(y, x + i); return y; }, ans = div(mul(choose(n, k), rise(a, k), rise(b, n - k)), rise(a + b, n));
    return exact(`An urn holds ${a} red and ${b} blue ${a + b > 1 ? 'balls' : 'ball'}. Each turn a ball is drawn at random and put back with one more of its colour. What is the probability that exactly ${k} of the first ${n} draws are red?`, ans, [`Take one order, all red draws first. Its chance has $${k ? range(0, Math.min(k, 3) - 1).map((i) => a + i).join(' \\cdot ') + (k > 3 ? ' \\cdots' : '') : 1}$ on top for red${n - k ? `, $${range(0, Math.min(n - k, 3) - 1).map((i) => b + i).join(' \\cdot ')}${n - k > 3 ? ' \\cdots' : ''}$ for blue` : ''}, over $${range(0, 1).map((i) => a + b + i).join(' \\cdot ')} \\cdots ${a + b + n - 1}$.`, 'Any other order has the same factors in another order, so the same chance.', `There are $\\binom{${n}}{${k}} = ${choose(n, k)}$ orders: $${T(ans)}$.`, a === 1 && b === 1 ? `From one ball of each colour every number of reds is equally likely: $\\frac{1}{${n + 1}}$. In the long run the fraction of red is uniform between 0 and 1.` : 'Early draws carry the most weight, so different runs settle at different fractions.'], { data: { a, b, n, k } }, 9999);
  }],
  [1700, 110, (r) => {
    const d = pick(r, [5, 8, 10, 20]), g = int(r, 1, d - 1), G = Q(g, d), up = mul(2, G), dn = sub(2, up), h = int(r, 1, 3), t = int(r, 1, 2), al = pick(r, [5, 10, 20, 25, 50, 100]); if (2 * g === d) return null;
    return claims(r, `A coin is fair. A rival claims that heads has probability $${T(G)}$. $M$ starts at 1. After each flip it is multiplied by the rival’s probability of the result and divided by $\\frac12$. Which statements are true?`, [
      ['value', (x) => `After ${plural(h, 'head')} and ${plural(t, 'tail')}, $M = ${x}$`, mul(pow(up, h), pow(dn, t)), [mul(pow(G, h), pow(sub(1, G), t))], `Heads multiplies by $${T(up)}$, tails by $${T(dn)}$.`],
      ['mean', (x) => `The expected value of $M$ after ${al} flips is ${x}`, 1, [0], `$\\frac12 \\cdot ${T(up)} + \\frac12 \\cdot ${T(dn)} = 1$ for each flip, so $M$ is a martingale.`],
      ['ever', (x) => `The probability that $M$ ever reaches ${al} is at most $${x}$`, Q(1, al), [Q(1, al * al)], `If you stopped at ${al}, the average would still be 1. ${Math.abs(val(up) - 1) > 0 ? 'So it can’t get there more often than that, but it comes close to it.' : ''}`],
      ['limit', '$M$ tends to 0 with probability 1', true, `One head and one tail multiply $M$ by $${T(mul(up, dn))}$, which is less than 1.`],
      ['stay', '$M$ tends to 1 with probability 1', false, 'The mean stays 1, but typical values sink to 0. Rare large values make up the mean.'],
      ['rival', (x) => `If the rival is right, the expected value of $M$ after one flip is $${x}$`, add(mul(G, up), mul(sub(1, G), dn)), [1], `$${T(G)} \\cdot ${T(up)} + ${T(sub(1, G))} \\cdot ${T(dn)}$. It is a fair game only if the coin is fair.`],
    ], { data: { G: val(G), h, t, al } });
  }],
  [1850, 120, (r) => {
    const k = int(r, 2, 9), a = int(r, 1, 7), b = int(r, 1, 7), wrong = r() < 0.55, pw = Q(k ** b - 1, k ** (a + b) - 1), ans = wrong ? pw : div(sub(mul(b, sub(1, pw)), mul(a, pw)), Q(k - 1, k + 1)), A = k ** a, B = k ** b, [no, yes] = r() < 0.5 ? ['A', 'B'] : ['B', 'A'], up = yes === 'B' ? 'Heads' : 'Tails', dn = yes === 'B' ? 'tails' : 'heads'; if (a + b < 3 || A > 1000 || B > 1000) return null;
    if (r() < 0.4) { const m = int(r, 1, 9), x = Q(m * A, m * A + 1); return exact(`Coins of type A land heads with probability $${T(Q(k, k + 1))}$, type B with $${T(Q(1, k + 1))}$. A box holds ${m === 1 ? 'equally many of both' : `${m} times as many of type ${no} as of type ${yes}`}. You flip a random one until the results favour ${no} by ${A} to 1, or ${yes} by ${B} to 1. It ends in favour of ${no}. What is the probability that it is of type ${no}?`, x, [`The odds before the flips are ${m} to 1 for ${no}.`, `The flips multiply the odds by exactly ${A}: $${m * A}$ to 1.`, `So the probability is $${T(x)}$.`, 'The rule for stopping does not matter once you see the flips. It would matter for how often you go wrong when the coin is of one known type.'], { data: { k, a, b, m, post: true } }, 9999); }
    return exact(`A coin is of type A, heads with probability $${T(Q(k, k + 1))}$, or type B, heads with probability $${T(Q(1, k + 1))}$. You flip until the results so far are ${A} times as likely under ${no} as under ${yes}, and say ${no}, or ${B} times as likely under ${yes}, and say ${yes}. The coin is of type ${yes}. What is the ${wrong ? `probability that you say ${no}` : 'expected number of flips'}?`, ans, [`Let $R$ be how many times likelier the flips are under ${no}. ${up} multiplies it by ${k}, ${dn} divides it by ${k}.`, `If ${yes} is true, $R$ is a martingale: $\\frac{1}{${k + 1}} \\cdot ${k} + \\frac{${k}}{${k + 1}} \\cdot \\frac{1}{${k}} = 1$. It stops at ${A} or $\\frac{1}{${B}}$.`, `$${A}x + \\frac{1}{${B}}(1 - x) = 1$ gives $x = ${T(pw)}$ for saying ${no}, always less than $\\frac{1}{${A}}$.`, ...(wrong ? ['The bar you set limits the errors directly, however long you look.'] : [`${up} minus ${dn} ends at ${a} or $-${b}$, on average $${T(sub(mul(a, pw), mul(b, sub(1, pw))))}$. Each flip brings $-${T(Q(k - 1, k + 1))}$.`, `Divide: $${T(ans)}$ flips.`])], { data: { k, a, b, wrong } }, 9999999);
  }],
  [1920, 200], [2000, 120, (r) => {
    const a = int(r, 1, 30), b = a * int(r, 2, 9) + int(r, 0, 9), n = int(r, 20, 500);
    return proof(`$M_0, M_1, M_2, \\ldots$ is a martingale that is never negative, and $M_0 = ${a}$. Then the probability that it reaches ${b} or more within ${n} rounds is at most $${T(Q(a, b))}$.`, [`Let $\\tau$ be the first round with $M \\ge ${b}$, or ${n} if there is no such round by then.`, `Whether $\\tau$ has come is known from the past, and $\\tau \\le ${n}$, so $\\tau$ is a bounded stopping time.`, `So $E[M_\\tau] = E[M_0] = ${a}$.`, `This average is at least $${b} \\cdot P(M_\\tau \\ge ${b})$, because $M_\\tau$ is never negative.`, `So $P(M_\\tau \\ge ${b}) \\le ${T(Q(a, b))}$, and $M_\\tau \\ge ${b}$ happens exactly when ${b} was reached.`], [`Stopping at ${b} would lock in a gain. A fair game allows that only rarely.`, `Markov’s inequality gives $${T(Q(a, b))}$ for each single round. Here it holds for all rounds together, at no extra cost.`, `The bound does not contain ${n}, so it holds for ever.`], { data: { a, b, n } });
  }],
];

export default [
  S('beat-a-fair-game', 'Trying to beat a fair game', fair, 28),
  S('when-to-stop', 'Rules for stopping', stop, 28),
  S('where-it-settles', 'Where a martingale settles', settle, '28.2'),
];
