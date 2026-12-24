// Chapter 9, second pass: drawing the line in advance, which null, one side or two, shuffling to fit the design, choosing a t-test, power, tests as intervals, and what a p-value is.
import { int, pick, sample, shuffle, round, P, X, gb, sum, range, fixed, num, nums, table, pickOf, square, plot, order, flawed, verdict, Phi, invPhi, binomUpTo, choose, MOVES, WHAT } from './kit.js';

export const film = { power: '9.1', 'test-argument': '9' };

const p2 = (z) => 2 * (1 - Phi(Math.abs(z))), pc = (x, d = 1) => `${P(100 * x, d)}%`;
const CLAIMS = [['A friend claims to predict coin tosses', 'calls'], ['A taster claims to tell two colas apart', 'cups'], ['A dowser claims to know which of two pipes holds water', 'trials'], ['A tipster claims to pick winners of evenly matched games', 'games'], ['A model claims to spot which of two photos is edited', 'pairs'], ['A dog is said to choose the box with the sample', 'trials'], ['A trader claims to call tomorrow\'s up or down', 'days'], ['A listener claims to tell two violins apart', 'clips']];
const DEAL = [['old and new code', 'page loads'], ['plain and coated seeds', 'plots'], ['drug and placebo', 'patients'], ['short and long forms', 'visitors'], ['two teaching plans', 'pupils'], ['two glues', 'joints'], ['two running shoes', 'runners'], ['two tyre rubbers', 'cars']];
const TRIALS = [['old and new code', 'page loads', 'load time', 'ms'], ['plain and coated seeds', 'plots', 'yield', 'kg'], ['drug and placebo', 'patients', 'recovery time', 'days'], ['short and long forms', 'visitors', 'time on the page', 'seconds'], ['two teaching plans', 'pupils', 'test score', 'points'], ['two glues', 'joints', 'breaking force', 'newtons'], ['two running shoes', 'runners', 'race time', 'seconds'], ['two tyre rubbers', 'cars', 'braking distance', 'metres']];
const cap = (s) => s[0].toUpperCase() + s.slice(1);

export default [
  { id: 'line-in-advance', name: 'Drawing the line in advance', lesson: '9.1', rungs: [
    [1300, 60, (r) => {
      const n = int(r, 12, 70), a = pick(r, [0.1, 0.05, 0.025, 0.02, 0.01]), [who, un] = pick(r, CLAIMS), tail = (k) => 1 - binomUpTo(n, k - 1, 0.5); let k = 0; while (tail(k) > a) k++;
      return pickOf(r, `${who}. Before testing ${n} ${un} you fix a rule: reject "just guessing" if the score is $c$ or more, with a false-alarm rate of at most ${pc(a)}. Which is the smallest $c$ you may use?`, String(k), [k - 1, k + 1, k - 2].map(String), [
        `A guesser reaches ${k - 1} with probability ${P(tail(k - 1), 4)}, which is over ${a}. A guesser reaches ${k} with probability ${P(tail(k), 4)}, which is under it.`,
        `So the line is ${k}. Scores are whole numbers, so the true false-alarm rate is ${pc(tail(k), 2)}, not ${pc(a)} exactly.`,
        'A lower line would break the promise. A higher one keeps it, but misses more real talent than it needs to.',
      ], table(['Score c', 'P(c or more), guessing'], range(5, (i) => k - 2 + i).map((c) => [c, tail(c).toFixed(4)])));
    }],
    [1550, 90, (r) => {
      const n = int(r, 12, 40), a = pick(r, [0.1, 0.05, 0.01]), q = pick(r, [0.6, 0.65, 0.7, 0.75, 0.8, 0.9]), [who, un] = pick(r, CLAIMS), t = (k, p) => 1 - binomUpTo(n, k - 1, p); let k = 0; while (t(k, 0.5) > a) k++;
      return nums(`${who}. The test uses ${n} ${un}, and "guessing" is rejected at a level of at most ${pc(a)}. Suppose the true skill is ${pc(q)} right. From the table, find the smallest allowed cut-off and the power, in percent to 1 decimal place.`, [['Cut-off score', k], ['Power, %', 100 * t(k, q), 0.06]], [
        `Choose the line in the guessing column: ${k} is the first score with probability ${a} or less.`,
        `Then read the skill column at the same line: ${pc(t(k, q))}. That is how often real skill of this size gets past.`,
        `So a truly skilled person fails the test ${pc(1 - t(k, q))} of the time. The line protects against false alarms; only more ${un} protect against misses.`,
      ], table(['Score c', 'c or more, guessing', `c or more, ${pc(q)} skill`], range(5, (i) => k - 2 + i).map((c) => [c, t(c, 0.5).toFixed(4), t(c, q).toFixed(4)])));
    }],
  ] },
  { id: 'which-null', name: 'Stating the hypotheses', lesson: '9.3', rungs: [
    [1200, 50, (r) => {
      const [what, unit, things] = pick(r, WHAT), m = int(r, 20, 200), n = int(r, 2, 20) * 5, x = m + int(r, 2, 9) * pick(r, [-1, 1]), at = int(r, 0, 2), S = ['\\ne', '>', '<'][at], H = (a, b) => `$H_0: ${a}$, $H_1: ${b}$`;
      const why = [`You want to know whether the mean ${what} is still ${m} ${unit}, and a change either way matters`, `A rise in mean ${what} above ${m} ${unit} would call for action; a fall would be treated just like no change`, `Only a fall in mean ${what} below ${m} ${unit} would lead you to act; a rise would be treated like no change`][at];
      return square(r, `${why}. A sample of ${n} ${things} has mean ${x}. With $\\mu$ the population mean and $\\bar x$ the sample mean, which hypotheses fit?`, ([s, v], c) => H(`${s} = ${v}`, `${s} ${c} ${v}`), [['\\mu', m], [['\\bar x', m], ['\\mu', x]]], [S, at ? ['\\ne', ['<', '>'][at - 1]] : [x > m ? '>' : '<']], [
        `Hypotheses are about the population, so about $\\mu$. The sample mean is known, ${x}; there is nothing to test about it.`,
        `$H_0$ must be definite enough to compute with: $\\mu = ${m}$ gives one distribution. "$\\mu$ is not ${m}" gives none.`,
        at ? 'The side is set by which results would change what you do, and it is fixed before the data are seen.' : `Either direction matters, so $H_1$ is two-sided. That the sample came out ${x > m ? 'higher' : 'lower'} must not be used to choose a side.`,
      ]);
    }],
  ] },
  { id: 'one-side-or-two', name: 'One side or two', lesson: '9.3', rungs: [
    [1400, 80, (r) => {
      const [what, unit, things] = pick(r, WHAT), m = int(r, 40, 200), n = pick(r, [16, 25, 36, 49, 64, 100]), se = pick(r, [1, 2, 2.5, 4, 5]), s = se * Math.sqrt(n), z = pick(r, [-2.4, -2.1, -1.8, -1.5, -1.2, -0.8, 0.6, 0.9, 1.1, 1.4, 1.6, 1.7, 1.8, 2, 2.2, 2.5]), x = round(m + z * se, 2), f = Phi(Math.abs(z)), one = 1 - Phi(z);
      return nums(`${cap(what)} has long had mean ${m} ${unit} and SD ${P(s)}. After a change, ${n} ${things} average ${P(x)}. Find the $z$ statistic, the one-sided p-value for "the mean has risen", and the two-sided p-value. Use $\\Phi(${P(Math.abs(z))}) = ${X(f, 4)}$.`, [['z', z, 0.006], ['One-sided p', one, 0.0011], ['Two-sided p', 2 * (1 - f), 0.0011]], [
        `Standard error: $${X(s)}/\\sqrt{${n}} = ${X(se)}$. So $z = (${X(x)} - ${m})/${X(se)} = ${X(z)}$.`,
        z > 0 ? `One side, the area to the right: $1 - ${X(f, 4)} = ${X(one, 4)}$.` : `The mean fell, so the area to the right of ${P(z)} is the large part: ${P(one, 4)}. A fall is no evidence of a rise.`,
        `Two sides: $2 \\times (1 - ${X(f, 4)}) = ${X(2 * (1 - f), 4)}$, since an equal move the other way would have been as surprising.`,
      ]);
    }],
    [1550, 50, (r) => {
      const p = pick(r, [0.01, 0.02, 0.03, 0.04, 0.06, 0.07, 0.08, 0.09, 0.1, 0.12, 0.14, 0.16, 0.2, 0.24, 0.3]), up = r() < 0.5, claim = r() < 0.5, d = int(r, 11, 60) / 10, [what, unit] = pick(r, WHAT), ok = up === claim, ans = ok ? p / 2 : 1 - p / 2;
      return pickOf(r, `Before the study, the only claim registered was that a change would ${claim ? 'raise' : 'lower'} mean ${what}. The software reports a ${up ? 'rise' : 'fall'} of ${P(d)} ${unit}, $t = ${X(up ? round(invPhi(1 - p / 2), 2) : -round(invPhi(1 - p / 2), 2))}$, two-sided $p = ${p}$. What is the one-sided p-value for the registered claim?`, P(ans, 3), [P(ok ? 1 - p / 2 : p / 2, 3), P(1 - p, 3), P(2 * p, 3), P(p, 3)], [
        `The two-sided value puts ${P(p / 2, 3)} in each tail.`,
        ok ? `The result points the way the claim said, so its p-value is that one tail: ${P(p / 2, 3)}.` : `The result points the other way. A result at least as favourable to the claim includes nearly everything: $1 - ${X(p / 2, 3)} = ${X(ans, 3)}$.`,
        'Halving is allowed only when the side was fixed in advance. Halving after a look is a way of using a 10% test and calling it 5%.',
      ]);
    }],
    [1800, 80, (r) => {
      const a = pick(r, [1, 2, 3, 4, 5, 6, 8, 10]), b = pick(r, [1, 1.5, 2, 2.5, 3, 4, 5, 6]), N = pick(r, [200, 400, 500, 1000, 2000]), tot = 2 * b, [what] = pick(r, WHAT); if (2 * b <= a) return null;
      return num(`A team tests changes to ${what}. It first runs a two-sided test at ${a}%. If that fails, it looks at which way the result points and runs a one-sided test in that direction at ${P(b)}%. Of ${gb(N)} changes that in truth do nothing, how many will it call significant on average?`, (N * tot) / 100, [
        `The follow-up test rejects when the result is among the top ${P(b)}% on the side it landed on. Either side will do, so that is ${P(2 * b)}% of all results when nothing is going on.`,
        `The first test rejects the most extreme ${P(a / 2)}% on each side. These are all inside the second region, so the second region alone counts: ${P(tot)}% in all.`,
        `${P(tot)}% of ${gb(N)} is ${gb((N * tot) / 100)}. Choosing the side after looking doubles the level of the one-sided test.`,
      ]);
    }],
  ] },
  { id: 'not-significant', name: 'What "not significant" means', lesson: '9.5', rungs: [
    [1350, 60, (r) => {
      const n = int(r, 10, 70), k = Math.round(n * (0.55 + 0.1 * r())), p = Math.min(1, 2 * (1 - binomUpTo(n, k - 1, 0.5))), [who, un] = pick(r, CLAIMS), up = round(Math.min(0.95, k / n + 1.96 * Math.sqrt(0.24 / n)), 2);
      if (p < 0.1 || k * 2 <= n) return null;
      return verdict(r, `${who}. In ${n} ${un} the score is ${k} right, two-sided $p = ${X(p, 2)}$. Which conclusion is justified?`, [
        [`${gb(n)} ${un} are too few to tell guessing from a fair amount of skill`, true, `The data fit a true rate of a half. They also fit a rate of ${pc(k / n, 0)}, and rates well above it. Failing to rule out one value does not single it out.`],
        ['The data are compatible with guessing, and with many other rates', true, 'A test that fails to reject has only failed to rule one value out. An interval would show how many other values are left standing.'],
        [`A true rate of ${pc(k / n, 0)} would fit these results better than guessing does`, true, 'The observed share is the rate that fits best of all. The test only says that a half fits well enough not to be ruled out.'],
        ['The score is close enough to what guessing gives, so there is no skill behind it', false, 'Absence of evidence is not evidence of absence. A real but modest skill would often give this same score.'],
        [`There is a ${pc(p, 0)} chance that it is all guesswork`, false, 'The p-value assumes guessing. It cannot also be the probability of guessing.'],
        ['Guessing is accepted at the 5% level, so a half is the rate to use from now on', false, 'Tests reject or fail to reject. If this score "accepted" 50%, it would equally accept 60%.'],
        [`The study shows that any skill is at most ${pc(k / n, 0)}`, false, `${pc(k / n, 0)} is the estimate, not a ceiling. Rates up to around ${pc(up, 0)} are still in play.`],
      ], { flip: true });
    }],
    [1600, 70, (r) => {
      const n = int(r, 20, 90), k = int(r, Math.ceil(n * 0.3), Math.floor(n * 0.7)), t = [0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9], up = (q) => 1 - binomUpTo(n, k - 1, q), dn = (q) => binomUpTo(n, k, q), pv = (q) => Math.min(1, 2 * Math.min(up(q), dn(q))), a = pick(r, [0.05, 0.1, 0.01]);
      const near = t.filter((q) => pv(q) < 0.6).sort((u, v) => Math.abs(Math.log(pv(u) / a)) - Math.abs(Math.log(pv(v) / a))).slice(0, 6), row = t.filter((q) => near.includes(q) || Math.abs(q - k / n) < 0.06).slice(0, 6), keep = row.filter((q) => pv(q) >= a), say = (s) => (s.length ? s.join(', ') : 'none');
      if (keep.length < 1 || keep.length === row.length || row.some((q) => Math.abs(pv(q) - a) < a / 25)) return null;
      const w = [say(row.filter((q) => pv(q) < a)), say(keep.slice(1)), say(row.filter((q) => pv(q) >= (a === 0.05 ? 0.1 : 0.05) && !(pv(q) >= a && keep.length === row.length))), say(keep.slice(0, -1)), say(row)];
      return pickOf(r, `${k} of ${n} trials succeeded. Each candidate success rate was tested two-sided against these data. At the ${pc(a)} level, which candidates in the table are still standing?`, say(keep), w.filter((x) => x !== 'none' || keep.length === 1), [
        `A candidate survives if its p-value is ${a} or more: ${say(keep)}.`,
        'Together the survivors sketch a confidence interval: the values the data have not ruled out.',
        'No survivor has been proved. They cannot all be the true rate.',
      ], table(['Candidate rate', 'Two-sided p'], row.map((q) => [q, pv(q) < 0.0001 ? 'under 0.0001' : pv(q).toFixed(4)])));
    }],
  ] },
  { id: 'shuffle-by-design', name: 'Shuffling to fit the design', lesson: '8.8', rungs: [
    [1450, 70, (r) => {
      const a = int(r, 2, 16), al = pick(r, [0.1, 0.08, 0.05, 0.04, 0.03, 0.025, 0.02, 0.015, 0.01, 0.0075, 0.005, 0.004, 0.003, 0.002, 0.001]), [l, things] = pick(r, DEAL), s = 1; let b = 1; while (s / choose(a + b, a) > al) b++;
      if (b > 60 || (b < 4 && r() < [0, 0.95, 0.85, 0.6][b])) return null;
      return num(`${cap(l)} are compared by shuffling labels. One group will have ${a} ${things}. How many must the other have, at least, before a one-sided permutation p-value of ${al} or less is even possible?`, b, [
        `The most extreme labelling is one of all $\\binom{${a}+b}{${a}}$, so the smallest one-sided p-value is one over that number.`,
        `$b = ${b}$ gives $${s}/${choose(a + b, a)} = ${X(s / choose(a + b, a), 5)}$${b > 1 ? `, while $b = ${b - 1}$ gives ${P(s / choose(a + b - 1, a), 5)}` : ''}.`,
        'With fewer, the test cannot reject however large the effect. That is a fact to check before the experiment, not after.',
      ]);
    }],
    [1600, 65, (r) => {
      const n = 2 * int(r, 3, 15), m = 2 * int(r, 2, 6), k = int(r, 0, 3), [box, inner] = pick(r, [['schools', 'pupils'], ['wards', 'patients'], ['fields', 'plants'], ['servers', 'requests'], ['shops', 'customers']]), all = n * m;
      const text = [`All ${all} ${inner} of ${n} ${box} were split at random between A and B, no matter which of the ${box} they belong to`, `${n} ${box} were split at random between A and B. All ${m} ${inner} in one of the ${box} got the same`, `Within each of ${n} ${box}, the ${m} ${inner} were split at random between A and B, ${m / 2} each`, `Each of the ${all} ${inner} in ${n} ${box} got A and B one after the other, in an order set by a coin`][k];
      const o = [`Deal A and B afresh over all ${all} ${inner} at once`, `Deal A and B afresh over the ${n} ${box}, each kept whole`, `Deal A and B afresh inside each of the ${box}`, `Swap A and B, or not, by a coin for each of the ${inner}`];
      return pickOf(r, `${text}. Null hypothesis: A or B makes no difference to anyone. Which reshuffling shows what luck alone would do?`, o[k], o.filter((_, i) => i !== k), [
        'If the choice makes no difference, each measurement would have been the same under any other assignment. So repeat the lottery that was really held, and only that one.',
        [`Every split of the ${all} ${inner} was equally likely, so every split is dealt.`, `The lottery was over ${box}. Shuffling single ${inner} pretends there were ${all} separate draws, and gives p-values that are far too small.`, `The lottery was held inside each of the ${box}. Shuffling across them would let differences between ${box} pass for luck.`, 'The coin only chose which came first. Mixing values of different ones would bring back the differences between them that this design removed.'][k],
      ]);
    }],
    [1700, 90, (r) => {
      const a = int(r, 4, 8), b = int(r, 4, 8), C = choose(a + b, a), k = int(r, 1, Math.max(2, Math.floor(C * 0.03))), [l, things] = pick(r, DEAL), d = int(r, 11, 90) / 10;
      return order('Put the argument in order.', `${a} and ${b} ${things} were assigned to ${l} at random. The means differ by ${P(d)}. The one-sided p-value is $${k}/${C}$.`, [
        `Suppose the choice between ${l} makes no difference at all.`,
        `Then each of the ${a + b} ${things} would have given the same number under the other label.`,
        `So only the labels were random, and all $\\binom{${a + b}}{${a}} = ${C}$ ways to deal them were equally likely.`,
        `So the ${C} differences in means, one for each deal, were equally likely to be the one observed.`,
        `${k} of them ${k === 1 ? 'is' : 'are'} ${P(d)} or more, so a gap this large had probability $${k}/${C}$.`,
      ], [
        'The supposition comes first, because everything after it describes the world in which it is true.',
        'The random assignment is what makes the deals equally likely. No bell curve and no standard error is used anywhere.',
      ]);
    }],
    [1950, 140, (r) => {
      const n = int(r, 6, 8), v = sample(r, range(16, (i) => i + 1), n), neg = pick(r, [0, 1, 1, 2]), d = shuffle(r, v.sort((x, y) => x - y).map((x, i) => (i < neg ? -x : x))), s = sum(d.filter((x) => x < 0).map((x) => -x)), ways = range(2 ** n).filter((m) => sum(v.filter((_, i) => (m >> i) & 1)) <= s).length, [, unit] = pick(r, WHAT);
      if (ways > 20) return null;
      return nums(`${n} people tried two methods each, in random order. The differences (${unit}) are ${d.map((x) => P(x)).join(', ')}. If the methods are the same, each sign is a fair coin. How many of the ${2 ** n} sign patterns give a total at least as large as this one, and what is the one-sided p-value (4 decimal places)?`, [['Patterns', ways], ['p-value', ways / 2 ** n, 0.00011]], [
        `All plus would give ${sum(v)}. Making a set of values negative lowers the total by twice their sum. Observed: the negatives sum to ${s}.`,
        `So count the sets of sizes from ${v.join(', ')} whose sum is at most ${s}, including the empty set: ${ways}.`,
        `$${ways}/2^{${n}} = ${X(ways / 2 ** n, 4)}$. The coins flip whole pairs, so differences between people never enter.`,
      ]);
    }],
  ] },
  { id: 'which-t-test', name: 'Choosing the t-test', lesson: '9.4', rungs: [
    [1450, 50, (r) => {
      const n = int(r, 5, 40), m = int(r, 5, 40), [what, unit, things] = pick(r, WHAT), c = int(r, 20, 200), k = int(r, 0, 3), OP = ['One-sample t-test against the claimed value', 'Paired t-test: a one-sample test on differences', 'Welch two-sample t-test', 'z-test with the known SD'];
      const text = [`A supplier claims a mean ${what} of ${c} ${unit}. You measure ${n} ${things} and work out their mean and SD`, `Mean ${what} is measured on ${n} machines, once under the old setting and once under the new`, `Mean ${what} is compared between ${n} ${things} from one site and ${m} others from another, with visibly different spreads`, `Years of records put the SD of ${what} at ${P(c / 5)} ${unit}. After a change that should shift only the mean from ${c}, you measure ${n} ${things}. Single values are close to Normal`][k];
      return fixed(`${text}. Which test fits?`, OP, k, [
        ['One sample, one fixed number to compare with, and an SD estimated from the same few values: that is the $t$ case.', 'Each machine gives two linked values. Taking differences removes the machine, and one sample of differences is left.', 'Different units in the two groups, so nothing to pair. The spreads differ, and Welch gives each mean its own variance.', 'The SD comes from outside the sample, so nothing has to be estimated from these few values and no $t$ is needed.'][k],
        k === 1 ? 'A two-sample test here would let differences between machines swamp the change.' : 'Ask three things: how many groups, are values linked in pairs, and is the SD known from elsewhere?',
      ]);
    }],
    [1650, 80, (r) => {
      const n = int(r, 6, 14), k = int(r, 0, 2), unit = pick(r, ['seconds', 'ms', 'minutes', 'points', 'mm']), gap = int(r, 10, 60) / 10, sig = r() < 0.7, tp = (sig ? 2.8 + 3 * r() : 0.6 + r()), tw = tp * (0.15 + 0.2 * r()), pp = Math.max(0.0004, 2 * (1 - Phi(tp * 0.9))), pw = 2 * (1 - Phi(tw)), [pa, wa] = k ? [pw, pp] : [pp, pw], who = pick(r, ['machine', 'runner', 'server', 'patient', 'student']), Y = (nm, p) => `${nm}: ${p < 0.05 ? 'a difference is shown' : 'no difference shown'}, p = ${P(p, 4)}`;
      if (Math.abs(pp - 0.05) < 0.008) return null;
      const o = [Y('Paired', pa), Y('Welch', wa), `Neither: it could be the two ${who}s that differ`, 'Whichever of the two gives the smaller p-value'], right = [0, 1, 2][k];
      return pickOf(r, `${[`Each of ${n} ${who}s was timed under both A and B`, `${2 * n} different ${who}s were split at random, ${n} to A and ${n} to B`, `One ${who} was timed ${n} times under A, and another one ${n} times under B`][k]}. The means differ by ${P(gap)} ${unit}. Someone ran two tests on the same numbers. Which should be reported about A and B, at the 5% level?`, o[right], o.filter((_, i) => i !== right), [
        [`The two values of one ${who} share everything about that ${who}. Welch treats them as unrelated, and the spread between ${who}s hides the change.`, `No ${who} appears twice, so row 1 of A has nothing to do with row 1 of B. Pairing them invents a link.`, `A and B were given to one ${who} each. Timing it ${n} times shows how steady this one is, not how ${who}s differ. The sample size is 1 against 1.`][k],
        'The design settles the test before any p-value is seen. Taking the smaller of two gives more than 5% false alarms.',
      ], table(['Test', 'p-value'], [['Paired t-test', pa.toFixed(4)], ['Welch t-test', wa.toFixed(4)]]));
    }],
  ] },
  { id: 'pooling-trap', name: 'When pooling misleads', lesson: '9.4', rungs: [
    [1600, 60, (r) => {
      const kind = int(r, 0, 2), a = int(r, 5, 15), b = a * int(r, 3, 8), s = int(r, 1, 9), S = s * int(r, 3, 6), [what, unit] = pick(r, WHAT), [n1, n2, s1, s2] = kind === 0 ? [a, b, S, s] : kind === 1 ? [a, b, s, S] : [b, b, S, s], sw = r() < 0.5, rows = [['A', n1, s1], ['B', n2, s2]], pv = ((n1 - 1) * s1 ** 2 + (n2 - 1) * s2 ** 2) / (n1 + n2 - 2), q = Math.sqrt((s1 ** 2 / n1 + s2 ** 2 / n2) / (pv * (1 / n1 + 1 / n2)));
      return fixed(`Two groups truly have the same mean ${what}, but SDs that differ as shown (${unit}). A pooled t-test, which assumes equal SDs, is run at the 5% level. How often does it give a false alarm?`, ['Far more than 5% of the time', 'Far less than 5% of the time', 'About 5% of the time'], kind, [
        ['The large quiet group dominates the pooled SD, so the wide wobble of the small noisy group is hidden. The standard error comes out too small and $t$ too large.', 'The large noisy group dominates the pooled SD, and its spread is wrongly charged to the small quiet group too. The standard error comes out too large and $t$ too small.', 'With equal group sizes the pooled and separate formulas give the same standard error. Only the degrees of freedom are off, which matters little here.'][kind],
        kind === 2 ? 'Welch gives the same $t$ here, with fewer degrees of freedom.' : `The true standard error is ${P(q, 2)} times the pooled one.`,
        'Welch uses each group\'s own variance and is right in all three cases, so make it the default.',
      ], table(['Group', 'n', 'True SD'], sw ? rows.reverse() : rows));
    }],
    [1950, 140, (r) => {
      const a = int(r, 6, 20), b = a * int(r, 2, 6), s = pick(r, [1, 2, 3, 4, 5]), S = s * int(r, 2, 5), small = r() < 0.6, [n1, n2, s1, s2] = small ? [a, b, S, s] : [a, b, s, S], pv = ((n1 - 1) * s1 ** 2 + (n2 - 1) * s2 ** 2) / (n1 + n2 - 2), eP = Math.sqrt(pv * (1 / n1 + 1 / n2)), eT = Math.sqrt(s1 ** 2 / n1 + s2 ** 2 / n2), q = round(eP / eT, 2), fa = p2(1.96 * q);
      return nums(`Groups of ${n1} and ${n2} have true SDs ${s1} and ${s2}, and equal means. Using these SDs, find the standard error the pooled formula settles at and the true one (3 decimal places).`, [['Pooled', eP, 0.0021], ['True', eT, 0.0021]], [
        `Pooled variance: $(${n1 - 1} \\times ${s1 ** 2} + ${n2 - 1} \\times ${s2 ** 2})/${n1 + n2 - 2} = ${X(pv, 3)}$. Standard error: $\\sqrt{${X(pv, 3)}(1/${n1} + 1/${n2})} = ${X(eP, 3)}$.`,
        `True: $\\sqrt{${s1 ** 2}/${n1} + ${s2 ** 2}/${n2}} = ${X(eT, 3)}$.`,
        `So the pooled $t$ is ${P(1 / q, 2)} times what it should be. Its 5% cut-off, 1.96, really sits at about ${P(1.96 * q, 2)} true standard errors, and false alarms come ${fa < 0.01 ? 'less than 1%' : `roughly ${pc(fa, 0)}`} of the time.`,
        small ? 'The small group is the noisy one, and the big quiet group outvotes it in the pooled SD.' : 'The large group is the noisy one, and its variance is charged to the small quiet group too.',
      ]);
    }],
  ] },
  { id: 'pairing-pays', name: 'What pairing buys', lesson: '5.7', rungs: [
    [1700, 120, (r) => {
      const n = pick(r, [8, 9, 10, 12, 16, 20, 25]), s = int(r, 4, 20), rr = pick(r, [0.5, 0.6, 0.7, 0.8, 0.9, 0.95]), d = round(s * (0.2 + 0.4 * r()), 1), sd = Math.sqrt(2 * s * s * (1 - rr)), t1 = d / (s * Math.sqrt(2 / n)), t2 = d / (sd / Math.sqrt(n)), who = pick(r, ['machines', 'runners', 'servers', 'patients', 'students', 'routes']);
      return nums(`${n} ${who} were measured before and after a change. Both sets have SD ${s}, their correlation is ${rr}, and the mean change is ${P(d)}. Find $t$ if the link is ignored (standard error $${s}\\sqrt{2/${n}}$), and the paired $t$. Give 2 decimal places.`, [['Ignoring the link', t1, 0.011], ['Paired', t2, 0.011]], [
        `Ignoring the link: $${X(d)}/(${s}\\sqrt{2/${n}}) = ${X(t1, 2)}$.`,
        `The variance of a difference is $${s * s} + ${s * s} - 2 \\times ${rr} \\times ${s * s} = ${X(sd * sd, 1)}$, so its SD is ${P(sd, 3)}.`,
        `Paired: $${X(d)}/(${X(sd, 3)}/\\sqrt{${n}}) = ${X(t2, 2)}$, larger by $1/\\sqrt{1 - ${rr}} = ${X(1 / Math.sqrt(1 - rr), 2)}$.`,
        'Same data, same mean change. What differs is whether the spread between units is counted as noise.',
      ]);
    }],
    [1800, 70, (r) => {
      const rr = pick(r, [0.36, 0.64, 0.75, 0.84, 0.91, 0.96, 0.98, 0.99]), n = int(r, 5, 40), [what] = pick(r, WHAT), ans = Math.ceil(n / (1 - rr) - 1e-6);
      return square(r, `A paired study of ${what} uses ${n} people, each measured under both conditions. The two values of a person correlate at ${rr}, with equal SDs. About how many people per group would a study with two separate groups need for the same standard error?`, (v, k) => gb(Math.ceil(v * k - 1e-6)), [n / (1 - rr), [n, n / Math.sqrt(1 - rr), n * (1 + rr), n / (1 - rr * rr), n / rr].filter((v) => Math.abs(v / (n / (1 - rr)) - 1) > 0.12)], [1, [2]], [
        `Paired: variance of the mean difference is $2\\sigma^2(1 - ${rr})/${n}$. Separate groups of $m$: $2\\sigma^2/m$.`,
        `Equal when $m = ${n}/(1 - ${rr}) = ${X(n / (1 - rr), 1)}$ per group, so ${gb(2 * ans)} people in place of ${n}.`,
        'Pairing removes the part of the variance that belongs to the person. With no correlation it would remove nothing.',
      ]);
    }],
  ] },
  { id: 'power-moves', name: 'What moves power', lesson: '9.1', rungs: [
    [1350, 45, (r) => {
      const n = int(r, 2, 40) * 10, d = pick(r, [0.2, 0.3, 0.4, 0.5, 0.6]), a = pick(r, [1, 5, 10]), [what] = pick(r, WHAT), k = int(r, 0, 7), C = [
        [`the groups grow from ${n} to ${2 * n}`, 0, 'The standard error shrinks, so the same true effect stands more standard errors from zero.'],
        [`the level is tightened from ${a}% to ${a / 5}%`, 1, 'The cut-off moves out, so fewer real effects get past it. Fewer false alarms are paid for with more misses.'],
        ['the true effect is half as big as assumed', 1, 'The bell of the real world slides towards the no-effect one, and more of it falls short of the cut-off.'],
        ['the measurements are made less noisy', 0, 'A smaller SD gives a smaller standard error, just as more data would.'],
        ['the units are changed, say from minutes to seconds', 2, 'Effect and standard error are multiplied by the same number, and their ratio is all that counts.'],
        [`the observed effect in the finished study turns out larger than expected`, 2, 'Power belongs to the design and the true effect. What one sample happened to show does not change it.'],
        ['a one-sided test in the right direction, fixed in advance, replaces the two-sided one', 0, 'All of the level is spent on one side, so the cut-off on that side moves in.'],
        ['the groups are made very unequal, with the same total', 1, 'The smaller group\'s variance over $n$ grows by more than the other\'s falls, so the standard error rises.']][k];
      return fixed(`A two-group study of ${what} plans ${n} per group and a two-sided ${a}% test, for a true effect of ${d} SDs. What happens to the power if ${C[0]}?`, MOVES, C[1], [C[2], 'Power is the chance of passing the cut-off when the effect is real. It depends on the effect in standard errors, and on where the cut-off is.']);
    }],
    [1550, 60, (r) => {
      const d = pick(r, [0.25, 0.3, 0.35, 0.4, 0.45, 0.5, 0.6, 0.7, 0.8]), e = d * pick(r, [0.5, 0.6]), w = pick(r, [50, 60, 70, 80, 90]), f = (n, x) => 100 * (Phi(x * Math.sqrt(n / 2) - 1.96) + Phi(-x * Math.sqrt(n / 2) - 1.96)), need = (x) => 2 * ((1.96 + invPhi(w / 100)) / x) ** 2, top = Math.ceil(need(d) * 2.2 / 20) * 20, n = need(d), nice = (v) => (v > 100 ? Math.round(v / 10) * 10 : v > 40 ? Math.round(v / 5) * 5 : Math.round(v)), xs = range(41, (i) => Math.max(1, (i * top) / 40)), [what] = pick(r, WHAT), upper = r() < 0.7;
      const ansN = nice(n), at = f(top, e);
      if (upper) return pickOf(r, `The two curves show the power, in percent, of a test on mean ${what} as the size of each group grows. The upper one is for a true effect of ${d} SDs. About how many per group give ${w}% power for that effect?`, String(ansN), [nice(n * 0.55), nice(n * 1.5), nice(n * 2)].map(String), [`Go across at ${w}% to the upper curve, then down: about ${ansN}.`, `Check: ${P(d)} SDs with ${ansN} per group is ${P(d * Math.sqrt(ansN / 2), 2)} standard errors, and power is about $\\Phi(${X(d * Math.sqrt(ansN / 2), 2)} - 1.96) = ${X(Phi(d * Math.sqrt(ansN / 2) - 1.96), 2)}$.`, 'Each further step in power costs more than the last, since the curve flattens near 100%.'], plot([0, top], [0, 100], [xs.map((x) => [x, f(x, d)]), xs.map((x) => [x, f(x, e)])]));
      const g = Math.round(at / 5) * 5; return pickOf(r, `The two curves show the power, in percent, of a test on mean ${what} as the size of each group grows, up to ${top}. The lower one is for a true effect of ${P(e, 3)} SDs. With ${top} per group, about how often would such an effect be missed?`, `${100 - g}% of the time`, [g, Math.round((100 - f(top, d)) / 5) * 5, 5, Math.min(95, 100 - g + 20)].filter((v) => v !== 100 - g).map((v) => `${v}% of the time`), [`At the right edge the lower curve stands at about ${g}%.`, `That is the chance of finding the effect, so it is missed about ${100 - g}% of the time.`, 'The 5% level limits false alarms. It says nothing about misses.'], plot([0, top], [0, 100], [xs.map((x) => [x, f(x, d)]), xs.map((x) => [x, f(x, e)])]));
    }],
    [1850, 100, (r) => {
      const se = int(r, 10, 60) / 10, q = pick(r, [0.5, 0.6, 0.7, 0.8, 0.9, 1, 1.1, 1.2, 1.3, 1.4, 1.5]), d = round(se * q, 2), [what, unit] = pick(r, WHAT);
      return nums(`A study has standard error ${P(se)} ${unit}; the true rise in mean ${what} is ${P(d)}. Significant means beyond 1.96 standard errors. Find the smallest significant rise, how many times the truth it is (2 decimal places), and the chance of one, in percent (1 decimal place). Use $\\Phi(${P(1.96 - d / se, 3)}) = ${X(Phi(round(1.96 - d / se, 3)), 4)}$.`, [['Smallest rise', 1.96 * se, 0.011], ['Times the truth', (1.96 * se) / d, 0.011], ['Chance, %', 100 * (1 - Phi(1.96 - d / se)), 0.06]], [
        `Smallest rise that counts: $1.96 \\times ${X(se)} = ${X(1.96 * se, 3)}$, which is ${P((1.96 * se) / d, 2)} times the true ${P(d)}.`,
        `The truth sits at ${P(d / se, 3)} standard errors, so the chance is $1 - \\Phi(1.96 - ${X(d / se, 3)}) = ${X(1 - Phi(1.96 - d / se), 4)}$.`,
        'So the study usually finds nothing, and when it does find something it must exaggerate. Weak studies produce inflated effects even when every step is honest.',
      ]);
    }],
  ] },
  { id: 'users-needed', name: 'How many users for an A/B test', lesson: '9.6', rungs: [
    [1600, 100, (r) => {
      const p = int(r, 2, 40), l = pick(r, [0.5, 1, 1.5, 2, 2.5, 3, 4, 5]), pw = pick(r, [[80, 7.85], [90, 10.51]]), q = p + l, v = (p * (100 - p) + q * (100 - q)) / 1e4, n = (pw[1] * v) / (l / 100) ** 2, act = pick(r, ['buy', 'sign up', 'click', 'renew', 'finish the form', 'open the email']);
      if (q > 45) return null;
      return num(`${p}% of visitors ${act}. You want ${pw[0]}% power to detect a rise to ${P(q)}%, at the two-sided 5% level. The rise must be ${P(Math.sqrt(pw[1]), 2)} standard errors, whose square is ${pw[1]}. How many visitors does each version need? Within 1% is fine.`, Math.round(n), [
        `With $n$ each, the variance of the difference is $(${P(p / 100)} \\times ${P(1 - p / 100)} + ${P(q / 100, 3)} \\times ${P(1 - q / 100, 3)})/n = ${X(v, 5)}/n$.`,
        `Set $${P(l / 100, 3)}^2 = ${pw[1]} \\times ${X(v, 5)}/n$, so $n = ${pw[1]} \\times ${X(v, 5)}/${P((l / 100) ** 2, 6)} \\approx ${Math.round(n)}$.`,
        'The rise to be detected enters squared, and that is what makes small improvements so expensive to prove.',
      ], { near: n * 0.0101 });
    }],
    [1750, 80, (r) => {
      const Z = { 50: 0, 80: 0.842, 90: 1.282, 95: 1.645 }, [u, w] = sample(r, [50, 80, 90, 95], 2), k = pick(r, [2, 3, 0.5, 1 / 3]), f = ((1.96 + Z[w]) / (1.96 + Z[u])) ** 2 / (k * k), n = int(r, 4, 80) * 500, W = k === 2 ? 'twice the size' : k === 3 ? 'three times the size' : k === 0.5 ? 'half the size' : 'a third of the size', nice = (v) => gb(Number(v.toPrecision(2)));
      return pickOf(r, `An A/B test planned for ${u}% power needs ${gb(n)} users per version, at the two-sided 5% level. The plan changes: ${w}% power, and an effect ${W}. About how many users per version now? The cut-offs in standard errors are 1.96, plus ${P(Z[u])} for ${u}% power or ${P(Z[w])} for ${w}%.`, nice(n * f), [nice((n * f * k * k) / k), nice(n / (k * k)), nice(n * f * k * k * k * k), nice((n * (1.96 + Z[w])) / (1.96 + Z[u]) / (k * k)), nice(n * f * k * k)], [
        `The distance needed changes from ${P(1.96 + Z[u])} to ${P(1.96 + Z[w])} standard errors. Squared, that is a factor ${P(((1.96 + Z[w]) / (1.96 + Z[u])) ** 2, 3)}.`,
        `An effect ${W} multiplies $n$ by ${k < 1 ? `$${Math.round(1 / k)}^2 = ${Math.round(1 / (k * k))}$` : `$1/${k}^2 = ${X(1 / (k * k), 3)}$`}.`,
        `Together: about ${nice(n * f)}. Power is fairly cheap. Small effects are not.`,
      ]);
    }],
  ] },
  { id: 'test-is-interval', name: 'A test and an interval are one thing', lesson: '9.2', rungs: [
    [1300, 60, (r) => {
      const c = int(r, -40, 90) / 10, h = int(r, 12, 60) / 10, lo = round(c - h, 1), hi = round(c + h, 1), q = [round(lo - 0.2 - 2 * r(), 1), round(lo + 0.2 + h * r() * 0.6, 1), round(hi - 0.2 - h * r() * 0.6, 1), round(hi + 0.2 + 2 * r(), 1)], use = sample(r, q, 3).sort((a, b) => a - b), out = use.filter((v) => v < lo || v > hi), say = (s) => (s.length ? s.map((v) => P(v)).join(' and ') : 'None of them'), [what, unit] = pick(r, WHAT);
      return pickOf(r, `The 95% interval for a change in mean ${what} is ${P(lo)} to ${P(hi)} ${unit}. Three claims for the true change are ${use.map((v) => P(v)).join(', ')}. Which would a two-sided 5% test, built from the same statistic, reject?`, say(out), [say(use.filter((v) => !out.includes(v))), say(use.slice(0, 2)), say(use.slice(1)), say([]), say([use[0]]), say([use[2]])], [
        'The test rejects a claim when it lies more than $t^*$ standard errors from the estimate. The interval ends exactly there.',
        `So claims outside ${P(lo)} to ${P(hi)} are rejected: ${out.length ? say(out) : 'none'}.`,
        'An interval answers the test for every possible claim at once, and also shows the size of the change.',
      ]);
    }],
    [1500, 80, (r) => {
      const n = int(r, 8, 90), [what, unit, things] = pick(r, WHAT), t = pick(r, [2, 2.1, 1.98, 2.05]), x = int(r, 30, 200), se = int(r, 10, 60) / 10;
      return order('Put the argument in order, starting from the test.', `From ${n} ${things}, mean ${what} is ${x} ${unit} with standard error ${P(se)}. The claims $\\mu_0$ that a two-sided test does not reject are those from ${P(x - t * se)} to ${P(x + t * se)}.`, [
        `The test does not reject $\\mu_0$ when $|${x} - \\mu_0|/${X(se)} \\le ${X(t)}$.`,
        `Multiply by the standard error: $|${x} - \\mu_0| \\le ${X(t * se)}$.`,
        `Without the bars: $-${X(t * se)} \\le ${x} - \\mu_0 \\le ${X(t * se)}$.`,
        `Take ${x} from all three parts, and change signs, which turns the inequalities round.`,
        `So ${P(x - t * se)} $\\le \\mu_0 \\le$ ${P(x + t * se)}: the confidence interval.`,
      ], [
        'One inequality, solved for a different letter. The test asks how far the data are from a claim, the interval asks which claims are near the data.',
        'Each line follows from the one before by a step that can be undone, so the two statements are equivalent.',
      ]);
    }],
    [1750, 90, (r) => {
      const c = int(r, 30, 120), se = int(r, 10, 40) / 10, u = r() < 0.5 ? 1 : -1, at = (z) => P(round(c + z * se, 1)), z = [u * (2.1 + 0.32 * r()), (u > 0 ? -1 : 1) * (2.8 + r()), u * (0.5 + 1.1 * r()), u * (2.75 + r())], [what, unit] = pick(r, WHAT), lo = round(c - 1.96 * se, 2), hi = round(c + 1.96 * se, 2);
      return pickOf(r, `A 95% interval for mean ${what}, built as estimate ± 1.96 standard errors, is ${P(lo)} to ${P(hi)} ${unit}. Which claimed mean is rejected at the 5% level but not at the 1% level? The 1% cut-off is 2.576.`, at(z[0]), [at(z[1]), at(z[2]), at(z[3])], [
        `The middle is ${c}, and the half-width is ${P(1.96 * se, 2)}, so the standard error is ${P(se, 2)}.`,
        `The 99% interval is therefore ${c} ± ${P(2.576 * se, 2)}: ${P(c - 2.576 * se, 2)} to ${P(c + 2.576 * se, 2)}.`,
        `${at(z[0])} is outside the 95% interval but inside the wider 99% one. The stricter test needs more distance before it rejects.`,
      ]);
    }],
  ] },
  { id: 'p-value-means', name: 'What a p-value is and is not', lesson: '9.5', rungs: [
    [1400, 60, (r) => {
      const p = int(r, 1, 48) / 1000, d = int(r, 11, 90) / 10, n = int(r, 3, 60) * 10, [l, things, what, unit] = pick(r, TRIALS);
      return verdict(r, `In a randomised comparison of ${l} on ${n} ${things}, mean ${what} differs by ${P(d)} ${unit}, two-sided $p = ${p}$. Which statement is correct?`, [
        [`If the choice made no difference, a gap of ${P(d)} or more either way would arise in about ${pc(p)} of such studies`, true, 'That is the definition: a probability worked out as if nothing were going on, about data at least this extreme.'],
        [`The data would be surprising in a world where the choice makes no difference`, true, 'The p-value measures surprise in the no-effect world and nothing else.'],
        ['The p-value alone does not say how likely it is that the choice makes no difference', true, 'For that you would also need to know how plausible an effect was before the study.'],
        [`There is a ${pc(p)} chance that the choice makes no difference`, false, 'That is the probability of the hypothesis given the data. The p-value is about the data given the hypothesis.'],
        [`There is a ${pc(1 - p)} chance that the difference is real, rather than a product of luck`, false, 'The same mistake turned round. It would need to know how plausible an effect was beforehand.'],
        [`A repeat of the study with as many ${things} has a ${pc(1 - p)} chance of being significant again`, false, 'The chance of repeating depends on the true effect. For a result right at 5% it is only about a half.'],
        [`Since $p$ is small, a difference of ${P(d)} ${unit} is large enough to matter in practice`, false, `A tiny difference gives a small p-value if the study is big. Whether ${P(d)} ${unit} matters is a separate question.`],
      ], { flip: true });
    }],
    [1550, 60, (r) => {
      const N = int(r, 5, 100) * 40, a = int(r, 0, 14) * 5, w = int(r, 1, 6) * 5 / (r() < 0.4 ? 5 : 1), b = a + w, [what] = pick(r, WHAT);
      return num(`${gb(N)} studies each test a change to ${what} that in truth does nothing. The statistic is continuous and all assumptions hold. How many of the p-values should fall between ${P(a / 100)} and ${P(b / 100)}, on average?`, (N * w) / 100, [
        'When $H_0$ is true, a p-value is as likely to fall in one place between 0 and 1 as another: exactly 5% are under 0.05, 10% under 0.1, and so on.',
        `So the share in the band is its width, ${P(w / 100)}. That gives $${P(w / 100)} \\times ${N} = ${P((N * w) / 100)}$.`,
        'A p-value of 0.9 is no stronger sign of "nothing there" than one of 0.4. When $H_0$ is true they are all just noise.',
      ]);
    }],
    [1750, 90, (r) => {
      const u = int(r, 1, 60) / 100, [what] = pick(r, WHAT), k = pick(r, ['$T$', '$Z$', '$W$', '$D$']), v = k.replaceAll('$', '');
      return order('Put the proof in order.', `Null hypothesis $H_0$, about ${what}, is true. Under it the statistic ${k} has a continuous, increasing CDF $F$. For a right-tailed test, $P(p \\le ${u}) = ${u}$.`, [
        `The p-value is the probability under $H_0$ of a result beyond the one seen: $p = 1 - F(${v})$.`,
        `So $p \\le ${u}$ says the same as $F(${v}) \\ge ${P(1 - u)}$.`,
        `Since $F$ is increasing, that says ${k} is at or beyond the point $c$ with $F(c) = ${P(1 - u)}$.`,
        `$H_0$ holds, so ${k} really has CDF $F$, and $P(${v} \\ge c) = 1 - F(c)$.`,
        `That is $1 - ${P(1 - u)} = ${u}$.`,
      ], [
        'The same works for any number between 0 and 1, so when $H_0$ is true the p-value is uniform.',
        `$H_0$ is used only once, where ${k} is given the distribution $F$. If it is false, that step fails and small p-values become more common.`,
      ]);
    }],
    [1850, 80, (r) => {
      const z = pick(r, [1.7, 1.8, 1.96, 2.05, 2.1, 2.2, 2.3, 2.4, 2.5, 2.6, 2.7, 2.8, 2.9, 3, 3.1, 3.2]), k = pick(r, [1, 1, 2, 4]), zz = z * Math.sqrt(k), ans = 100 * Phi(zz - 1.96), n = int(r, 3, 60) * 10, [what] = pick(r, WHAT), g = round(Math.abs(zz - 1.96), 3);
      return num(`A study of ${what} with ${n} per group finds $z = ${X(z)}$, two-sided $p = ${X(p2(z), 3)}$. Suppose the true effect is exactly the one observed. A new study has ${k === 1 ? 'the same size' : `${k === 2 ? 'twice' : 'four times'} as many per group`}. What is the chance that it finds a significant effect in the same direction, $z > 1.96$? Give a percentage to 1 decimal place. $\\Phi(${P(g, 3)}) = ${X(Phi(g), 4)}$.`, ans, [
        `The new $z$ is Normal with SD 1 around the true effect in standard errors: ${k === 1 ? P(z) : `$${X(z)} \\times \\sqrt{${k}} = ${X(zz, 3)}$`}.`,
        `So the chance is $\\Phi(${X(zz, 3)} - 1.96) = ${X(ans / 100, 4)}$.`,
        k === 1 ? (z < 2.15 ? 'A result at the edge of significance is a coin toss to repeat, even if the effect is real and just as large as it looked.' : 'Even a clear result may fail to repeat. In practice the true effect is usually smaller than a striking first result, so the real chance is lower still.') : 'A larger repeat is worth far more than an identical one. In practice the true effect is usually smaller than a striking first result, so the real chance is lower.',
      ], { near: 0.06, unit: '%' });
    }],
    [2200, 160, (r) => {
      const z = int(r, 200, 340) / 100, k = pick(r, [1, 1, 2, 4]), zz = z * Math.sqrt(k), g = round((zz - 1.96) / Math.sqrt(1 + k), 2), ans = 100 * Phi(g), wr = [zz - 1.96, (zz - 1.96) / (1 + k), zz / Math.sqrt(1 + k), z - 1.96].map((v) => round(v, 2)), cells = [...new Set([g, ...wr])].sort((u, v) => u - v), n = int(r, 3, 60) * 10, [what] = pick(r, WHAT);
      if (cells.length < 4 || cells.some((v) => v <= 0 || (v !== g && Math.abs(v - g) < 0.05))) return null;
      return num(`A study of ${what} with ${n} per group finds $z = ${X(z)}$. Before it, every size of effect, up or down, seemed equally plausible. It is repeated with ${k === 1 ? 'the same number' : `${k === 2 ? 'twice' : 'four times'} as many`} per group. Allow for the error in both estimates. What is the chance that the new study finds $z > 1.96$? Give a percentage to 1 decimal place.`, ans, [
        'Measure effects in standard errors of the first study. With a flat prior the true effect is Normal around the estimate, with SD 1.',
        `${k === 1 ? 'The new $z$ scatters around that true effect' : `In the larger study a true effect counts $\\sqrt{${k}}$ times as many standard errors, and the new $z$ scatters around that`} with SD 1 more.`,
        `So the new $z$ is centred at ${P(zz, 3)} with variance ${k === 1 ? '$1 + 1 = 2$' : `$${k} \\times 1 + 1 = ${k + 1}$`}, not 1.`,
        `The chance is $\\Phi\\left(\\frac{${X(zz, 3)} - 1.96}{\\sqrt{${k + 1}}}\\right) \\approx \\Phi(${g}) = ${X(Phi(g), 4)}$.`,
        `Taking the estimate for the truth would give ${P(100 * Phi(zz - 1.96), 1)}%, which is too hopeful. Selection for striking results lowers it further.`,
      ], { near: 0.26, unit: '%', ...table(['x', 'Φ(x)'], cells.map((v) => [v.toFixed(2), Phi(v).toFixed(4)])) });
    }],
  ] },
  { id: 't-assumptions', name: 'Which assumptions matter', lesson: '9.7', rungs: [
    [1550, 60, (r) => {
      const n = r() < 0.5 ? int(r, 8, 20) : int(r, 10, 80) * 100, m = int(r, 20, 200), small = n < 100, [what, unit, things] = pick(r, WHAT), ag = int(r, 5, 15);
      return verdict(r, `A t-test asks whether mean ${what} is ${m} ${unit}, using ${gb(n)} ${things}. The values have a long tail to the right. Which statement is true?`, [
        [small ? `With only ${n} values and strong skew, the false-alarm rate can be well above 5%` : `With ${gb(n)} independent values the sample mean is close to Normal, so the skew does little harm`, true, small ? 'The mean of a few skewed values is still skewed, and the estimated SD tends to be small exactly when the mean is low.' : 'What must be near Normal is the mean, not the single values, and averaging thousands takes care of it.'],
        [`If the ${gb(n)} come from only ${ag > n / 2 ? Math.max(2, Math.floor(n / 4)) : ag} sources, the standard error is probably too small`, true, 'Values from one source are alike, so there is less information than the count suggests. No sample size repairs this.'],
        [`What has to be close to Normal is the sample mean, not the single ${things}`, true, 'The test rests on how the mean varies from one sample to the next. Single values may have any shape, if there are enough of them.'],
        ['A larger sample would cure any dependence between the values', false, 'Dependence stays however many are collected in the same way. It has to be handled in the design or the analysis.'],
        [`The test needs the ${things} themselves to be Normal, whatever their number`, false, 'The test needs the sample mean to be near Normal. The central limit theorem supplies that when $n$ is large.'],
        ['The same test can be read as a test of the median', false, 'With a long tail the mean and the median differ. For a median use order statistics, a bootstrap, or a permutation test.'],
        [small ? `A Normality test that does not reject on ${n} values shows the t-test is safe` : `The t-test is invalid, because the values fail a Normality test`, false, small ? `With ${n} values such a test has little power, so passing it shows little.` : `With ${gb(n)} values a Normality test rejects for tiny departures that do the t-test no harm.`],
      ], { flip: true });
    }],
    [1900, 110, (r) => {
      const m = int(r, 2, 16), u = int(r, 30, 150), rho = pick(r, [1, 1, 0.5, 0.25, 0.2, 0.1, 0.05]), k = 1 + (m - 1) * rho, g = round(1.96 / Math.sqrt(k), 3), [who, what] = pick(r, [['users', 'sessions'], ['patients', 'readings'], ['schools', 'pupils'], ['sensors', 'readings'], ['drivers', 'trips']]);
      return num(`${u} ${who} give ${m} ${what} each. ${rho === 1 ? `Those from the same source are identical` : `Those from the same source correlate at ${rho}, so the variance of the mean is $1 + ${m - 1} \\times ${rho}$ times larger`}. A test treats all ${gb(u * m)} as independent and rejects beyond 1.96 of its own standard errors. With no real effect, how often does it reject (percent, 1 decimal place)? $\\Phi(${P(g, 3)}) = ${X(Phi(g), 4)}$.`, 100 * 2 * (1 - Phi(g)), [
        rho === 1 ? `Really there are ${u} independent values, not ${gb(u * m)}. The true standard error is $\\sqrt{${m}}$ times the one used.` : `The true variance is ${P(k)} times the one used, so the true standard error is $\\sqrt{${X(k)}} = ${X(Math.sqrt(k), 3)}$ times larger.`,
        `The cut-off is therefore at $1.96/\\sqrt{${X(k)}} = ${X(g, 3)}$ true standard errors, and both tails beyond it hold $2(1 - ${X(Phi(g), 4)}) = ${X(2 * (1 - Phi(g)), 4)}$.`,
        `The 5% level is gone, and collecting more ${what} from the same ${who} makes it worse. Average within each of the ${who} first, then test the ${u} averages.`,
      ], { near: 0.06, unit: '%' });
    }],
    [1700, 90, (r) => {
      const n = int(r, 20, 60), [what, unit, things] = pick(r, WHAT), m = int(r, 40, 150), s = pick(r, [6, 8, 10, 12, 15]), se = s / Math.sqrt(n), t = 2.3 + 0.9 * r(), x = round(m + t * se, 1), T = (x - m) / se, half = 2.05 * se;
      return flawed(r, 'Which line is the first that is wrong? If every line is sound, say so.', `A report on whether mean ${what} is still ${m} ${unit}, from ${n} independent ${things} with mean ${P(x)} and SD ${s}. The two-sided 5% cut-off for $t$ is close to 2.05.`, [
        [`Null hypothesis: the population mean is ${m}.`, [`Null hypothesis: the sample mean is ${m}.`, `Null hypothesis: the population mean is ${P(x)}.`], ['Hypotheses are about the population. The sample mean is known.', `${P(x)} is what the sample gave. The hypothesis is the claim under test, ${m}.`]],
        [`The standard error is $${s}/\\sqrt{${n}} \\approx ${X(se, 3)}$.`, [`The standard error is ${s}, the SD of the ${things}.`, `The standard error is $${s}/${n} \\approx ${X(s / n, 3)}$.`], ['The SD describes single values. The mean of many wobbles less, by $\\sqrt n$.', 'The SD is divided by the square root of $n$, not by $n$.']],
        [`So $t = (${X(x)} - ${m})/${X(se, 3)} \\approx ${X(T, 2)}$, on ${n - 1} degrees of freedom.`, `So $t = (${X(x)} - ${m})/${X(se, 3)} \\approx ${X(T, 2)}$, on ${n} degrees of freedom.`, 'One degree of freedom goes on estimating the mean before the SD can be found.'],
        ['This is past the cut-off, so the claim is rejected at the 5% level.', [`This is past the cut-off, so there is at most a 5% chance that the claim is true.`, `This is past the cut-off, so 95% of the ${things} have changed.`], ['The level is about how the test behaves when the claim is true, not about the probability of the claim.', 'The test is about the mean. It says nothing on how many single values changed.']],
        [`The change is estimated at ${P(x - m)} ${unit}, give or take ${P(half, 1)}.`, [`Since the result is significant, the change must be large.`, `The change is ${P(x - m)} ${unit}, and since the result is significant, this figure is exact.`], ['Significance says the change is distinguishable from zero. Its size is read from the estimate and the interval.', 'The estimate still wobbles by its standard error. Significance doesn’t remove that.']],
      ], ['A t-test may only be used with fewer than 30 values.', 'The p-value should have been halved, since the mean rose.']);
    }],
  ] },
].map((s) => (s.id === 't-assumptions' ? { ...s, rungs: [s.rungs[0], s.rungs[2], s.rungs[1]] } : s));
