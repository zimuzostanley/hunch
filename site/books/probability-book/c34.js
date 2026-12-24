// Chapter 34, second pass: training as climbing a likelihood, groups nobody labelled, and probabilities that mean what they say.
import { int, pick, round, shuffle, nonzero } from '../kit.js';
import { Q, T, val, div, sub, tidy, dp, nums, exact, faulty, proof, S, range, split, list } from './tools.js';

const sig = (z) => 1 / (1 + Math.exp(-z)), logit = (p) => Math.log(p / (1 - p));

const train = [
  [1500, 100],
  [1650, 100, (r) => {
    const m = int(r, 5, 80), n = int(r, 5, 80), a = int(r, 1, m - 1), c = int(r, 1, n - 1), x = div(Q(a, m - a), Q(c, n - c)); if (x[0] === x[1]) return null; const [who, f, y] = pick(r, [['customers', 'had a voucher', 'bought'], ['messages', 'held the word “free”', 'were spam'], ['patients', 'smoked', 'fell ill'], ['students', 'took the course', 'passed']]);
    return exact(`Of ${m} ${who} ${who === 'messages' ? 'that' : 'who'} ${f}, ${a} ${y}. Of ${n} others, ${c} ${y}. A logistic model with this one yes/no feature is trained by maximum likelihood. By what factor does the feature multiply the odds in the trained model?`, x, ['The model has two free numbers, one for each of the two groups. So it can match both groups exactly.', `Each group’s best probability is its share: $\\frac{${a}}{${m}}$ and $\\frac{${c}}{${n}}$.`, `The odds are $\\frac{${a}}{${m - a}}$ and $\\frac{${c}}{${n - c}}$.`, `Factor: $${T(x)}$, which is $e^w$. A weight is the logarithm of a ratio of odds.`], { data: { a, m, c, n } }, 9999);
  }],
  [1800, 110],
  [1950, 120, (r) => {
    const c = int(r, 2, 90), n = int(r, 6, 400), k = int(r, 1, 9), m = int(r, 2, 12);
    return faulty(r, [
      { bad: 1, claim: `In ${n} training points every $y$ is 1 when $x > ${c}$ and 0 when $x < ${c}$. A logistic model has best weights $w$ and $b$ for these data.`, lines: ['The log-likelihood is concave in $w$ and $b$, so it has no false tops.', 'So there are values of $w$ and $b$ at which it is greatest.', 'Climbing uphill will reach them.'], why: 'A concave function need not have a top. Here a steeper curve is always better, and $w$ grows without end.', fix: 'A penalty on large weights, which is a prior, gives a finite best value.' },
      { bad: 2, claim: `You copy each of your ${n} training points ${m} times and train again. The new estimates have a standard error smaller by $\\sqrt{${m}}$.`, lines: [`The log-likelihood is now ${m} times as large everywhere.`, 'So the best weights stay the same.', `There are ${m} times as many independent points, so the standard error falls by $\\sqrt{${m}}$.`], why: 'Copies are not independent. They bring no new information, although the formula believes they do.', fix: 'The formula for the standard error stands on independence, and the data must earn it.' },
      { bad: 2, claim: `The word “invoice” is in none of ${n} spam messages. A new message with it can’t be spam, whatever else it says.`, lines: [`The best estimate of $P(\\text{invoice} \\mid \\text{spam})$ is $\\frac{0}{${n}} = 0$.`, 'Naive Bayes multiplies the probabilities of all words.', 'So the probability of spam really is 0.'], why: 'An estimate of 0 only says that the word was not seen yet. It is not a proof that it never happens.', fix: `Adding ${k} to each count keeps one word from vetoing all the others.` },
      { bad: -1, claim: `A model trained by maximum likelihood on ${n} yes/no labels has a constant $b$. Then its probabilities for the training points add up to the number of yes labels.`, lines: ['At the best weights the slope in the direction of $b$ is 0.', 'That slope is the sum of all $y_i - \\hat p_i$.', 'So $\\sum \\hat p_i = \\sum y_i$, the number of yes labels.'], steps: ['On average a trained logistic model is honest about its own training data.'] },
    ], ['The log-likelihood is not concave here.', 'The labels have to be equally common.', 'The points must lie on a line.'], { data: { c, n, k, m } });
  }],
];

const groups = [
  [1550, 100],
  [1750, 110, (r) => {
    const n = int(r, 4, 5), xs = range(1, n).map(() => int(r, 0, 20)), w = xs.map(() => int(r, 0, 10) / 10), W = tidy(w.reduce((x, y) => x + y, 0)), mA = w.reduce((s, y, i) => s + y * xs[i], 0) / W, mB = w.reduce((s, y, i) => s + (1 - y) * xs[i], 0) / (n - W); if (W < 0.5 || W > n - 0.5 || new Set(xs).size < n) return null;
    return nums(`The table shows ${n} data points and the probability that each belongs to group A rather than B, worked out in the first half of a step of the EM algorithm. What does the second half give for the share of A and for the two means?`, [['Share', W / n, 0.0011], ['Mean A', mA, 0.006], ['Mean B', mB, 0.006]], ['The second half treats these probabilities as parts of points and takes ordinary averages.', `A holds $${w.join(' + ')} = ${W}$ points out of ${n}: share ${round(W / n, 3)}.`, `Mean of A: $\\frac{${w.map((y, i) => `${y} \\cdot ${xs[i]}`).join(' + ')}}{${W}} \\approx ${round(mA, 3)}$`, `Mean of B, with the parts that are left: about ${round(mB, 3)}. Then the probabilities are worked out again, and so on.`], { data: { xs, w }, show: { table: { head: ['Point', ...xs.map(String)], rows: [['In A', ...w.map(String)]] } } });
  }],
  [1900, 120, (r) => {
    const n = int(r, 6, 7), xs = [int(r, 0, 4)]; while (xs.length < n) xs.push(xs.at(-1) + int(r, 1, 7)); let c = shuffle(r, xs).slice(0, 2).sort((a, b) => a - b); const from = [...c]; let steps = [], ok = false; for (let i = 0; i < 12; i++) { const cut = (c[0] + c[1]) / 2; if (xs.some((x) => x === cut)) return null; const L = xs.filter((x) => x < cut), R = xs.filter((x) => x > cut), d = [L, R].map((g) => g.reduce((s, x) => s + x, 0) / g.length); steps.push(`${list(L)} | ${list(R)}: means ${round(d[0], 3)} and ${round(d[1], 3)}`); if (Math.abs(d[0] - c[0]) + Math.abs(d[1] - c[1]) < 1e-9) { ok = true; break; } c = d; } if (!ok || steps.length < 3 || steps.length > 5) return null; steps = steps.slice(0, -1);
    return nums(`Group the points ${list(xs)} into two clusters. Start with centres at ${from[0]} and ${from[1]}. Give each point to the nearer centre, then move each centre to the mean of its points, and repeat until nothing changes. Where do the centres end?`, [['Lower', c[0], 0.006], ['Upper', c[1], 0.006]], [`Rounds: ${steps.join('. ')}.`, 'After that no point changes sides.', 'This is EM with hard choices in place of probabilities.', 'Each round makes the squared distances smaller, so it has to stop. But another start may end elsewhere.'], { data: { xs, from } });
  }],
  [2050, 130, (r) => {
    const n = int(r, 10, 900), k = int(r, 2, 9);
    return proof(`${k} hidden groups are fitted to ${n} points by EM. One step from $\\theta$ to $\\theta'$ never makes the log-likelihood $\\ell$ smaller.`, ['For any probabilities $q$ for the hidden labels, let $B(q, \\theta) = \\sum_z q(z)\\ln\\frac{p(x, z \\mid \\theta)}{q(z)}$.', 'Then $B(q, \\theta) = \\ell(\\theta) - D(q \\,\\|\\, p(z \\mid x, \\theta)) \\le \\ell(\\theta)$, for every $q$ and $\\theta$.', 'The first half of the step takes $q = p(z \\mid x, \\theta)$. That makes $D = 0$, so $B(q, \\theta) = \\ell(\\theta)$.', 'The second half picks $\\theta\'$ to make $B(q, \\cdot)$ greatest, with this $q$ fixed. So $B(q, \\theta\') \\ge B(q, \\theta)$.', 'Together $\\ell(\\theta\') \\ge B(q, \\theta\') \\ge B(q, \\theta) = \\ell(\\theta)$.'], ['A floor is raised under the curve until it touches. Then you climb the floor, and the curve lies above it.', 'It never goes down, but it may stop at a top that is not the highest.'], { data: { n, k } });
  }],
];

const honest = [
  [1450, 100],
  [1600, 100, (r) => {
    const n = int(r, 3, 5), w = split(r, 20, n), ps = shuffle(r, range(0, 20)).slice(0, n).sort((a, b) => a - b), x = Q(w.reduce((s, y, i) => s + y * Math.max(ps[i], 20 - ps[i]), 0), 400), what = pick(r, ['rain tomorrow', 'a late train', 'a machine failing today', 'a customer leaving']);
    return exact(`A model’s probabilities for ${what} are exactly right: whenever it says $p$, it happens in a share $p$ of the cases. The table shows how often it says what. It guesses “yes” when $p$ is above one half and “no” when it is below. In what share of cases is its guess right?`, x, ['When it says $p$, its guess is right with probability $p$ or $1 - p$, whichever is larger.', `These are ${ps.map((p) => tidy(Math.max(p, 20 - p) / 20)).join(', ')}.`, `Weighted: $${w.map((y, i) => `${y / 20} \\cdot ${tidy(Math.max(ps[i], 20 - ps[i]) / 20)}`).join(' + ')} = ${tidy(val(x))}$`, 'So perfect honesty can go with many wrong guesses. Being honest and being right often are two different virtues.'], { data: { w, ps }, show: { table: { head: ['It says', ...ps.map((p) => `${5 * p}%`)], rows: [['Share of cases', ...w.map((y) => `${5 * y}%`)]] } } }, 9999);
  }],
  [1750, 100],
  [1850, 110, (r) => {
    const a = int(r, 2, 60), b = int(r, 2, 60), c = int(r, 1, 20), lo = Q(c, b), hi = sub(1, Q(c, a)); if (val(lo) >= val(hi) - 0.02) return null; const [bad, no, yes] = pick(r, [['a payment is fraud', 'let it pass', 'block it'], ['a part is faulty', 'ship it', 'scrap it'], ['a mole is dangerous', 'send the patient home', 'operate at once']]);
    return nums(`A model gives an honest probability $p$ that ${bad}. If you ${no} and it is, you lose £${b}. If you ${yes} and it is not, you lose £${a}. You can also ask an expert, who is always right, for £${c}. Between which two values of $p$ is asking the best choice?`, [['From', val(lo), 0.0011], ['To', val(hi), 0.0011]], [`Expected losses: $${b}p$ if you ${no}, $${a}(1 - p)$ if you ${yes}, and ${c} for the expert.`, `The expert beats the first when $p > \\frac{${c}}{${b}} \\approx ${round(val(lo), 4)}$.`, `He beats the second when $1 - p > \\frac{${c}}{${a}}$, so when $p < ${round(val(hi), 4)}$.`, 'That only works if the probabilities mean what they say. This is why honesty matters more than a good guess.'], { data: { a, b, c } });
  }],
  [2000, 110, (r) => {
    const a = int(r, 1, 30), b = int(r, 1, 30), k = int(r, 1, 40), s = a + b, vp = Q(a * b, s * s * (s + 1)), x = Q(k, s + k);
    return exact(`After some data your opinion about a success probability $p$ is $\\text{Beta}(${a}, ${b})$. You forecast the share of successes in the next ${k === 1 ? 'trial' : `${k} trials`}. Which part of the variance of that share comes from your not knowing $p$, and would vanish with enough data?`, x, [`Variance of the share = average of $\\frac{p(1 - p)}{${k}}$ (pure chance) + variance of $p$ (your ignorance).`, `$\\operatorname{Var}(p) = \\frac{${a} \\cdot ${b}}{${s}^2 \\cdot ${s + 1}}$ and $E[p(1 - p)] = \\frac{${a} \\cdot ${b}}{${s} \\cdot ${s + 1}}$.`, `Their ratio is $1 : ${s}$, and chance is divided by ${k}. So ignorance has the share $\\frac{1}{1 + ${s}/${k}} = ${T(x)}$.`, `Ignorance contributes $${T(vp)}$. More data shrink that part, but nothing shrinks the luck of the draw.`], { data: { a, b, k } }, 9999);
  }],
];

export default [
  S('training-as-climbing', 'Training is climbing a hill', train, '34.1'),
  S('hidden-groups', 'Groups nobody labelled', groups, '34.2'),
  S('honest-probabilities', 'Probabilities that mean it', honest, 34),
];
