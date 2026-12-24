// Chapter 15, second pass: notation, training against test error, honest splits, bias and variance of models, penalties, confusion tables, ROC and calibration, error bars on metrics, minibatches, covariance matrices.
import { int, pick, shuffle, sample, round, P, X, gb, sum, mean, asc, range, list, num, nums, table, pickOf, fixed, plot, order, verdict, gauss, binomUpTo, MOVES, WHAT } from './kit.js';

export const film = { 'precision-recall': '15', 'auc-as-pairs': '15', 'ridge-lasso': '15.2' };

const pc = (x, d = 1) => `${P(100 * x, d)}%`, L4 = ['A', 'B', 'C', 'D'];
/** A detector: what it is, the cases, the positive kind, the rest. */
const DET = [['spam filter', 'emails', 'spam emails', 'good emails'], ['fraud model', 'payments', 'fraudulent payments', 'honest payments'], ['screening test', 'people', 'ill people', 'healthy people'], ['fault detector', 'parts', 'faulty parts', 'sound parts'], ['bot detector', 'accounts', 'bots', 'real users'], ['leak alarm', 'pipes', 'leaking pipes', 'dry pipes'], ['forgery detector', 'signatures', 'forgeries', 'genuine signatures'], ['defect camera', 'tiles', 'cracked tiles', 'whole tiles']];
const TASK = ['house prices', 'daily demand', 'arrival times', 'crop yields', 'power use', 'repair costs', 'river levels', 'rents'];
const CLS = ['customer churn', 'card fraud', 'ad clicks', 'heart disease', 'loan defaults', 'machine faults', 'crop disease', 'late deliveries'];
const cap15 = (s) => `Kept, ${s}`;
const M2 = (a, b, c, d) => `$\\begin{pmatrix} ${X(a)} & ${X(b)} \\\\ ${X(c)} & ${X(d)} \\end{pmatrix}$`;
/** The path of the ROC curve for labels in order of falling score. */
const path = (y) => { const p = y.filter(Boolean).length, n = y.length - p; let u = 0, f = 0; return [[0, 0], ...y.map((v) => { if (v) u++; else f++; return [round(f / n, 4), round(u / p, 4)]; })]; };
const signs = (y) => y.map((v) => (v ? '+' : '−')).join(' ');
const labels = (r, p, n) => shuffle(r, [...Array(p).fill(1), ...Array(n).fill(0)]);

export default [
  { id: 'read-ml-notation', name: 'Reading machine learning notation', lesson: '15.16', rungs: [
    [1200, 45, (r) => {
      const a = int(r, -9, 9), b = int(r, -20, 40), k = int(r, 1, 9), w = r() < 0.5, g = `${k === 1 ? '' : k}(\\theta ${a < 0 ? '+' : '-'} ${Math.abs(a)})^2 ${b < 0 ? '-' : '+'} ${Math.abs(b)}`;
      if (!a || !b || a === b) return null;
      return pickOf(r, `A loss is $g(\\theta) = ${g}$. What is $${w ? '\\operatorname{argmin}' : '\\min'}_\\theta\\, g(\\theta)$?`, P(w ? a : b), [w ? b : a, -a, a * a * k + b, 0].map((v) => P(v)), [
        `The square is never negative and is 0 at $\\theta = ${a}$, so that is where $g$ is smallest.`,
        `The smallest value is ${P(b)}. "Min" asks for that value. "Argmin" asks for the place, ${P(a)}.`,
        'Training is an argmin: what you keep is the parameter, not the loss it reached.',
      ]);
    }],
    [1350, 55, (r) => {
      const n = int(r, 2, 40) * 50, k = int(r, 5, Math.floor(n / 4)), v = P(k / n, 3), pct = pc(k / n), task = pick(r, CLS), [forms, why] = pick(r, [
        [[[`$\\frac{1}{${n}}\\sum_{i=1}^{${n}} \\mathbf{1}[\\hat y_i \\ne y_i] = ${v}$`, `${gb(k)} of the ${gb(n)} predictions were wrong`], [`$\\frac{1}{${n}}\\sum_{i=1}^{${n}} \\mathbf{1}[\\hat y_i = y_i] = ${v}$`, `${gb(k)} of the ${gb(n)} predictions were right`], [`$P(\\hat y \\ne y) = ${v}$`, `A new case is predicted wrongly with probability ${v}`], [`$P(\\hat y = y) = ${v}$`, `A new case is predicted rightly with probability ${v}`]], 'The symbol $\\mathbf{1}[\\cdot]$ is 1 when the statement in brackets is true, and 0 when it is not. Its sum counts cases in hand. $P$ speaks of a new case, and the sum only estimates it.'],
        [[[`$E_{(x, y) \\sim p}\\,[L(f(x), y)] = ${v}$`, `Over all the cases the world could send, the average loss is ${v}`], [`$E_{(x, y) \\sim \\hat p}\\,[L(f(x), y)] = ${v}$`, `Over the training cases, the average loss is ${v}`], [`$\\max_i L(f(x_i), y_i) = ${v}$`, `No training case has a loss above ${v}`], [`$\\min_i L(f(x_i), y_i) = ${v}$`, `No training case has a loss below ${v}`]], 'The small print under $E$ says which distribution to average over: $p$ is the true one, and $\\hat p$, with a hat, is the training data. An index $i$ runs over training cases.'],
        [[[`$P(y = 1 \\mid x) = ${v}$`, `Of cases that look like $x$, ${pct} are positive`], [`$P(y = 1) = ${v}$`, `Of all cases, ${pct} are positive`], [`$P(\\hat y = 1 \\mid y = 1) = ${v}$`, `Of positive cases, ${pct} are called positive`], [`$P(y = 1 \\mid \\hat y = 1) = ${v}$`, `Of cases called positive, ${pct} are positive`]], 'Read the bar as “among”. What stands to the right of it is given, so the share is taken among those cases. A hat marks what the model says.']]), i = int(r, 0, 3);
      return pickOf(r, `In notes on a model for ${task}, with ${gb(n)} training cases, you read ${forms[i][0]}. What does it say?`, forms[i][1], forms.filter((_, j) => j !== i).map((f) => f[1]), [why, `So ${forms[i][0]} says: ${forms[i][1][0].toLowerCase() + forms[i][1].slice(1)}.`]);
    }],
    [1450, 90, (r) => {
      const v = asc(sample(r, range(9), 3)), w = pick(r, [[0.5, 0.3, 0.2], [0.2, 0.5, 0.3], [0.6, 0.3, 0.1], [0.25, 0.5, 0.25], [0.1, 0.3, 0.6], [0.4, 0.4, 0.2]]), n = pick(r, [4, 5, 8, 10]), x = range(n, () => pick(r, v)), sq = r() < 0.5, f = (u) => (sq ? u * u : u), A = sum(v.map((u, i) => f(u) * w[i])), B = mean(x.map(f)), nm = sq ? 'x^2' : 'x';
      if (Math.abs(A - B) < 0.05) return null;
      return nums(`The true distribution $p$ gives ${v.map((u, i) => `${u} with probability ${w[i]}`).join(', ')}. The data drawn from it are ${x.join(', ')}, and $\\hat p$ puts weight $1/${n}$ on each. Find $E_{x \\sim p}[${nm}]$ and $E_{x \\sim \\hat p}[${nm}]$ (3 decimal places).`, [['Under p', A, 0.0011], ['Under p-hat', B, 0.0011]], [
        `Under $p$: ${v.map((u, i) => `$${w[i]} \\times ${f(u)}$`).join(' + ')} = ${P(A)}.`,
        `Under $\\hat p$ it is the plain average over the data: $${X(sum(x.map(f)))}/${n} = ${X(B)}$.`,
        'A hat marks something computed from data. Training minimises an average under $\\hat p$ and hopes for a small one under $p$, which is never seen.',
      ]);
    }],
    [1550, 70, (r) => {
      const b = int(r, 10, 90) / 10, h = round(b + pick(r, [-1, 1]) * int(r, 2, 9) / 10, 1), n = int(r, 3, 90) * 10, task = pick(r, TASK), m = int(r, 1, 9) / 10;
      if (h <= 0) return null;
      return verdict(r, `In a simulated world for ${task}, the average loss under the true $p$ is smallest at $\\theta = ${b}$. On a sample of ${gb(n)} cases, it is smallest at $\\theta = ${h}$. Write $\\theta^\\star$ for the best value under $p$ and $\\hat\\theta$ for the best on the sample. Which statement is right?`, [
        [`Fitted on ten times as many cases, $\\hat\\theta$ would tend to land nearer ${b}`, true, 'With more cases the average loss on the sample comes closer to the average loss under $p$, and so does the place where it is smallest.'],
        [`A new sample would change $\\hat\\theta$, but not $\\theta^\\star$`, true, 'The best value depends only on $p$. The fitted one depends on which cases happened to be drawn.'],
        [`On this sample, $\\theta = ${b}$ has a higher average loss than $\\theta = ${h}$`, true, 'The fitted value is the best for the sample, so even the truly best value does worse there.'],
        [`With ten times as many cases, $\\theta^\\star$ would move towards ${h}`, false, 'The star is set by $p$ alone. More data moves only the hat.'],
        [`On new cases, $\\theta = ${h}$ can be expected to do better than $\\theta = ${b}$`, false, `New cases come from $p$, and there ${b} is the best there is.`],
        [`With real data one would simply use $\\theta^\\star$`, false, 'With real data $p$ is unknown, and so is the best value. Only the hat can be computed.'],
      ], { flip: true });
    }],
  ] },
  { id: 'training-risk', name: 'Training error and the gap', lesson: '15.9', rungs: [
    [1350, 100, (r) => {
      const n = int(r, 4, 5), x = range(n, (i) => i + 1), t = int(r, 1, 6), e = x.map(() => int(r, -3, 3)), y = x.map((v, i) => t * v + e[i]), S = (a) => sum(x.map((v, i) => (y[i] - a * v) ** 2)), xy = sum(x.map((v, i) => v * y[i])), xx = sum(x.map((v) => v * v)), b = xy / xx;
      if (!S(t) || Math.abs(b - t) < 0.02) return null;
      return nums(`The model $\\hat y = \\theta x$ is fitted to the data. Find its training error, the mean squared loss, at $\\theta = ${t}$. Then find the $\\theta$ with the smallest training error, $\\sum xy / \\sum x^2$. Give 3 decimal places.`, [['Training error', S(t) / n, 0.0011], ['Best theta', b, 0.0011]], [
        `Errors $y - ${t}x$: ${list(e)}. Squared and averaged: $${S(t)}/${n} = ${X(S(t) / n)}$.`,
        `$\\sum xy = ${xy}$ and $\\sum x^2 = ${xx}$, so the best is ${P(b, 3)}, where the training error is ${P(S(b) / n, 3)}.`,
        'The best $\\theta$ was picked to suit these points, noise included. On new points its error will usually be larger.',
      ], table(['x', 'y'], x.map((v, i) => [v, y[i]])));
    }],
    [1450, 60, (r) => {
      const lo = int(r, 6, 14) / 10, best = int(r, 1, 3), T = range(5, (i) => round(lo * (3 - 0.62 * i) + 0.05 * int(r, 0, 3), 2)), E = range(5, (i) => round(T[Math.min(i, 4)] + lo * (0.15 + 0.12 * i * i * (3 / (best + 1.5)) / 1.4), 2)), q = r() < 0.5, gap = E.map((e, i) => e - T[i]), at = E.indexOf(Math.min(...E)), d = asc(E), nm = [1, 2, 3, 5, 9], task = pick(r, TASK);
      if (d[1] - d[0] < 0.05 || at === 0 || at === 4 || T.some((t, i) => i && t >= T[i - 1])) return null;
      return pickOf(r, `Five models for ${task} have growing flexibility. Test error is measured on fresh data. ${q ? 'Which model should be expected to do best on new cases' : 'You choose the one that should do best on new cases. What is its generalisation gap (test error minus training error)'}?`, q ? `Degree ${nm[at]}` : P(gap[at], 2), q ? [...new Set([4, 0, E.indexOf(d[1]), 2, 1, 3])].filter((i) => i !== at).slice(0, 3).map((i) => `Degree ${nm[i]}`) : [gap[4], E[at], gap[0], T[at]].map((v) => P(v, 2)), [
        `New cases are what the test column stands for. Its smallest entry is ${P(E[at])}, at degree ${nm[at]}.`, ...(q ? [] : [`The gap is test error minus training error: $${X(E[at])} - ${X(T[at])} = ${X(gap[at], 2)}$.`]),
        'Training error only falls as a model gets more flexible, since it can bend to the noise. It always votes for the last row.',
        q ? 'Too stiff and it misses the pattern. Too flexible and it learns the noise.' : `A small gap is not the aim in itself: degree 1 has a gap of ${P(gap[0], 2)} and predicts worse.`,
      ], table(['Degree', 'Training error', 'Test error'], nm.map((v, i) => [v, T[i], E[i]])));
    }],
    [1750, 110, (r) => {
      const n = int(r, 20, 900), t = pick(r, TASK), k = int(r, 3, 60);
      return order('Put the argument in order.', `From ${k} fixed rules for ${t}, $\\hat f$ is the one with the smallest average loss on ${n} random cases. On average over samples, that training loss is no larger than the loss of $\\hat f$ on new cases.`, [
        `Let $f^*$ be the rule, among the ${k}, that is truly best on new cases. It does not depend on the sample.`,
        `On every sample the training loss of $\\hat f$ is at most that of $f^*$, because $\\hat f$ was chosen as the smallest.`,
        'So the same holds for the averages over samples.',
        `Now turn to the larger side, the average training loss of $f^*$. As $f^*$ was fixed in advance, this equals its true loss.`,
        `That true loss is at most the true loss of $\\hat f$, since $f^*$ is the best of the ${k}. Chain the two together.`,
      ], [
        'The fixed rule $f^*$ is a stepping stone: honest to measure, and better than the winner in truth.',
        'The argument uses only that the winner was picked by its score. The same optimism affects a best validation score.',
      ]);
    }],
  ] },
  { id: 'honest-splits', name: 'Splits that keep a score honest', lesson: '15.7', rungs: [
    [1350, 50, (r) => {
      const m = int(r, 10, 200), v = int(r, 780, 950) / 10, t = round(v - int(r, 8, 45) / 10, 1), tr = round(v + int(r, 10, 45) / 10, 1), task = pick(r, CLS), n = int(r, 2, 40) * 100;
      return verdict(r, `${m} settings of a model for ${task} were trained on one set and scored on a validation set. The winner scored ${P(tr)}% in training and ${P(v)}% in validation. It was then scored once on ${gb(n)} test cases: ${P(t)}%. Which statement is right?`, [
        [`${P(t)}% is the figure to report for new cases`, true, 'Nothing about the model was chosen by looking at the test set, so only its score is a fair sample of new cases.'],
        [`${P(v)}% is likely to be too high, because it is the best of ${m}`, true, `The winner of ${m} contests was partly lucky on that validation set. The luck does not carry over.`],
        ['The test score stays honest only if nothing is changed because of it', true, 'As soon as a choice is made by looking at it, the test set has become another validation set.'],
        [`${P(v)}% should be reported, since the model never trained on that set`, false, `It was not fitted there, but it was chosen there. The best of ${m} noisy scores is too good.`],
        [`${P(tr)}% should be reported, since it uses the most data`, false, 'Training accuracy measures how well the model remembers, noise included.'],
        ['Since the test score is lower, go back and pick the setting that does best on the test set', false, 'Then the test set becomes one more validation set, and no honest score is left.'],
        [`The average of the three scores is the fairest summary`, false, 'Two of the three are too high for known reasons. Averaging only hides that.'],
      ], { flip: true });
    }],
    [1450, 70, (r) => {
      const n = int(r, 4, 60) * 100, k = pick(r, [5, 10, 4, 20]), m = int(r, 3, 40), size = (n * (k - 1)) / k, F = (a, b) => `${gb(a)} fits, each on ${gb(b)} cases`, task = pick(r, TASK);
      if (!Number.isInteger(size)) return null;
      return pickOf(r, `${gb(n)} cases are used to choose among ${m} settings of a model for ${task} by ${k}-fold cross-validation: the cases are cut into ${k} equal parts, and each part is held out once for scoring. The chosen setting is then fitted once more on all the cases. Before that last fit, how many fits are needed, and on how many cases each?`, F(k * m, size), [F(m, size), F(k * m, n / k), F(k + m, size), F(k * m, n)], [
        `For one setting, each of the ${k} folds is held out once: ${k} fits. For ${m} settings, $${k} \\times ${m} = ${k * m}$.`,
        `Each fit uses the other ${k - 1} folds: $${n} \\times ${k - 1}/${k} = ${size}$ cases.`,
        'Every case is used for fitting and for scoring, but never both in the same round.',
      ]);
    }],
    [1550, 90, (r) => {
      const n = int(r, 5, 90) * 100, k = pick(r, [5, 10]), m = int(r, 3, 60), h = pick(r, [10, 15, 20, 25]), task = pick(r, TASK);
      return order('Put the steps in order.', `${gb(n)} cases, a model for ${task} with ${m} possible settings, ${k}-fold cross-validation, and an honest final score.`, [
        `Set aside ${h}% of the cases at random as the test set, and do not look at them.`,
        `Cut the remaining cases into ${k} folds.`,
        `For each held-out fold, work out the scaling and choose the features on the other ${k - 1} folds only.`,
        `Fit all ${m} settings on those ${k - 1} folds and score them on the held-out one.`,
        'Pick the setting with the best average score, and refit it on all cases except the test set.',
        'Score that one model on the test set, once.',
      ], [
        'Whatever learns from data, scaling included, must happen after the split and inside each round.',
        'The test set comes first and last: first to be locked away, last to be used.',
      ]);
    }],
    [1600, 80, (r) => {
      const k = pick(r, [4, 5, 6]), n = int(r, 3, 60) * 60, c = int(r, 74, 92), f = range(k, () => round(c + (r() - 0.5) * 7, 1)), m = mean(f), share = pc((k - 2) / (k - 1), 0), task = pick(r, CLS);
      if (new Set(f).size < k || Math.abs(m - Math.max(...f)) < 1) return null;
      return verdict(r, `A model for ${task} is scored by ${k}-fold cross-validation on ${gb(n)} cases. The folds give accuracies of ${f.join(', ')}%. Which statement is right?`, [
        [`The estimate is ${P(m, 1)}%, and the SD of the folds over $\\sqrt{${k}}$ is only a rough error for it`, true, `The folds are not independent: any two of the training sets share ${share} of their cases. The usual standard error tends to come out too small.`],
        [`Any two of the ${k} models were trained on sets with ${share} of their cases in common`, true, `Each training set is ${k - 1} folds, and two of them share ${k - 2}. So the ${k} scores are related, and count for less than ${k} separate studies.`],
        [`The usual last step is to refit the recipe on all ${gb(n)} cases`, true, 'The folds judge the recipe. The model you keep should be fitted to everything you have.'],
        [`The estimate is ${P(Math.max(...f))}%, the best fold`, false, `The best fold was the luckiest one. The estimate is the average, ${P(m, 1)}%.`],
        [`The ${k} scores are independent, since no case is held out twice`, false, 'The held-out sets do not overlap, but the training sets do, heavily.'],
        [`The model from the best fold is the one to use`, false, 'The folds judge the recipe, not one fitted model. Refit the recipe on all the cases.'],
        [`With one fold for every case, only one fit would be needed`, false, `Leaving out one case at a time takes ${gb(n)} fits, one for each case.`],
      ], { flip: true });
    }],
    [1700, 80, (r) => {
      const [m, c] = pick(r, [[5, 1.16], [10, 1.54], [20, 1.87], [50, 2.25], [100, 2.51], [200, 2.75]]), a = pick(r, [0.5, 0.6, 0.7, 0.75, 0.8, 0.85, 0.9]), n = pick(r, [100, 200, 250, 400, 500, 1000, 2500]), se = Math.sqrt((a * (1 - a)) / n), task = pick(r, CLS), S = (x) => pc(x, 1);
      if (new Set([a, a + c * se, a + c * se * 2, a + (c * se) / Math.sqrt(m)].map(S)).size < 4 || a + 2 * c * se > 1) return null;
      return pickOf(r, `${m} settings of a model for ${task} are all equally good: true accuracy ${pc(a, 0)}. Each is scored on the same number of validation cases, ${gb(n)}. The best of ${m} independent Normal values lies about ${c} SDs above their mean. About what accuracy should the winner show?`, S(a + c * se), [S(a), S(a + c * se * 2), S(a + (c * se) / Math.sqrt(m))], [
        `One score has standard error $\\sqrt{${a} \\times ${X(1 - a)}/${n}} = ${X(se, 4)}$.`,
        `The best of ${m} is about ${c} of those above ${pc(a, 0)}: ${S(a + c * se)}.`,
        'All of the extra is luck, and it vanishes on new cases. Picking a winner is a multiple comparison, even with nothing to find.',
      ]);
    }],
  ] },
  { id: 'where-is-the-leak', name: 'Finding the leak', lesson: '15.8', rungs: [
    [1500, 60, (r) => {
      const n = int(r, 3, 90) * 100, f = int(r, 1, 50) * 100, k = pick(r, [5, 10]), which = int(r, 0, 7), task = CLS[which], [who, after] = [['customer', 'date the account was closed'], ['card holder', 'refund paid to the card holder'], ['user', 'time spent on the page behind the ad'], ['patient', 'heart drugs prescribed'], ['borrower', 'date passed to debt collectors'], ['machine', 'cost of the repair'], ['field', 'amount of cure sprayed'], ['courier', 'apology sent for the delay']][which], at = int(r, 0, 3), theme = int(r, 0, 5), leak = [
        [`Keep the 20 of ${gb(f)} features that go best with the label over all cases, then cross-validate`, 'Every held-out fold had already voted on which features to keep. With enough noise features this gives high scores on labels that are coin flips.'],
        ['Standardise each feature with the mean and SD of all cases, then split', 'The scaling has already seen the held-out cases. It is a mild leak, but a leak.'],
        [`Rows of the same ${who} are split at random between training and test`, `The model can learn to recognise the ${who} instead of the pattern. That will not work for a new ${who}.`],
        ['Daily records are split at random, so that later days train a model tested on earlier ones', 'In use the future is not available. Split by time instead.'],
        [`One feature, "${after}", is filled in only after the outcome is known`, 'It is a consequence of the label, and will be empty when the prediction is needed.'],
        ['Missing values are filled in with averages over all cases, then the data are split', 'The averages were computed with the held-out cases. Work them out on the training part only.']][theme];
      const ok = sample(r, [`Choose features afresh inside each of the ${k} folds, using the other folds only`, 'Split first, then work out the scaling on the training part and apply it to both', `All rows of one ${who} are kept on the same side of the split`, 'Train on the first ten months and test on the last two', 'Pick the setting by cross-validation, then score once on cases locked away at the start', 'Fill missing values with the training averages, on both sides of the split'].filter((_, i) => i !== theme), 3); ok.splice(at, 0, leak[0]);
      return fixed(`Four teams predict ${task} from ${gb(n)} cases. Which team's test score cannot be trusted?`, L4, at, [leak[1], 'Ask of every step: could this have been done if the held-out cases did not exist yet?'], table(['Team', 'Plan'], ok.map((t, i) => [L4[i], t])));
    }],
    [1700, 70, (r) => {
      const f = int(r, 10, 90) * 100, n = int(r, 3, 12) * 10, k = pick(r, [5, 10]), p = pick(r, [10, 20, 30]), acc = int(r, 74, 92), task = pick(r, ['which patients relapse', 'which firms fail', 'which seeds sprout', 'who leaves', 'which welds crack']);
      if (p >= n) return null;
      return verdict(r, `To predict ${task}, a team takes ${gb(f)} measurements on ${n} cases, keeps the ${p} that go best with the label, and gets ${acc}% by ${k}-fold cross-validation on those ${p}. Half the labels are "yes". Which statement is right?`, [
        [`The same steps could give a score well above 50% even if every measurement were noise`, true, `Among ${gb(f)} noise features, some match ${n} labels by luck, in every fold at once. Choosing them first hands that luck to the held-out folds.`],
        [`The choice of the ${p} must be repeated inside each fold, without the held-out cases`, true, 'Anything that looks at the labels is part of the training and belongs inside the loop.'],
        ['Shuffling the labels and repeating every step would show how much of the score is luck', true, 'With shuffled labels there is nothing to learn, so whatever the steps still score above 50% is made by the steps themselves.'],
        [`The score is honest, because each fold was held out while the model was fitted`, false, 'The held-out labels were already used to choose the features. Leaving them out of the last step is too late.'],
        [`Raising ${k} folds to ${n}, so that one case is held out at a time, would remove the problem`, false, 'More folds do not help, since the features were chosen before any fold was held out.'],
        [`Standardising the features before the split would have done as much harm`, false, 'Scaling leaks only a mean and an SD, which hardly change. Choosing by the label leaks the label.'],
        [`The score is trustworthy since ${p} features are fewer than ${n} cases`, false, `The search went through ${gb(f)} features, not ${p}. That is the number that counts.`],
      ], { flip: true });
    }],
  ] },
  { id: 'bias-variance-models', name: 'Bias and variance of a model', lesson: '15.17', rungs: [
    [1450, 60, (r) => {
      const s = int(r, 2, 12), rowsOf = [[int(r, 9, 30), int(r, 1, 4)], [int(r, 4, 9), int(r, 3, 7)], [int(r, 1, 4), int(r, 5, 11)], [int(r, 0, 1), int(r, 11, 30)]], e = rowsOf.map(([b, v]) => b + v + s), at = e.indexOf(Math.min(...e)), d = asc(e), task = pick(r, TASK), q = r() < 0.5, nm = [1, 3, 5, 9];
      if (d[1] === d[0]) return null;
      if (q) return pickOf(r, `A simulation of ${task} gives bias² and variance for four fitted curves. The noise in a new observation has variance ${s}. What is the lowest expected squared error on new data among the four?`, String(d[0]), [String(d[0] - s), String(s), String(Math.min(...rowsOf.map((x) => x[1])) + s), String(d[1])], [`Error on a new case is noise + bias² + variance: ${e.map((v, i) => `degree ${nm[i]} ${v}`).join(', ')}.`, `The least is ${d[0]}. No model can get below the noise, ${s}, because that part of a new observation cannot be known.`, 'Bias falls and variance rises with flexibility. The best model balances the two.'], table(['Degree', 'Bias²', 'Variance'], rowsOf.map((v, i) => [nm[i], ...v])));
      return fixed(`A simulation of ${task} gives bias² and variance for four fitted curves, with noise variance ${s}. Which will predict new observations best?`, nm.map((v) => `Degree ${v}`), at, [`Bias² plus variance: ${e.map((v, i) => `degree ${nm[i]} ${v - s}`).join(', ')}. The noise, ${s}, is added to all alike.`, 'The stiffest curve misses the pattern in the same way every time. The most flexible one follows the noise of whichever sample it was given.'], table(['Degree', 'Bias²', 'Variance'], rowsOf.map((v, i) => [nm[i], ...v])));
    }],
    [1550, 60, (r) => {
      const nz = int(r, 2, 9), k = int(r, 0, 2), tr = k === 0 ? nz + int(r, 8, 18) : k === 1 ? Math.max(0, nz - int(r, 2, 8)) : nz - int(r, 0, 1), va = k === 0 ? tr + int(r, 0, 2) : k === 1 ? nz + int(r, 10, 25) : nz + 1 + int(r, 0, 1) * (nz > 5 ? 1 : 0), task = pick(r, CLS), n = int(r, 3, 80) * 100;
      return fixed(`A model for ${task} is trained on ${gb(n)} cases. Its error is ${tr}% in training and ${va}% in validation. Careful people doing the same task by hand still get ${nz}% wrong. What is most likely to help?`, ['A more flexible model, or better features', 'More training data, or a stronger penalty', 'Little: the model is close to the limit', 'A larger test set'], k, [
        [`Training error is far above ${nz}%, and validation error is about the same. The model cannot even fit what it has seen: that is bias, and more data will not cure it.`, 'Training error is low and validation error is high. The model has learned the noise in its sample: that is variance.', `Both errors are close to ${nz}%, which looks like the noise in the task itself.`][k],
        'Compare training error with the best possible for bias, and validation error with training error for variance.',
      ]);
    }],
    [1700, 110, (r) => {
      const f = int(r, 10, 60), b = int(r, 1, 6) * pick(r, [-1, 1]), v = int(r, 1, 20), s = int(r, 1, 20), task = pick(r, WHAT)[0], bs = b < 0 ? `(${b})` : b;
      return order('Put the argument in order.', `At one input the true mean ${task} is ${f}. Fits from different samples average ${f + b} there, with variance ${v}. New observations have noise variance ${s}. The expected squared error of a prediction is $${s} + ${bs}^2 + ${v} = ${s + b * b + v}$.`, [
        `Write the new observation as ${f} plus noise, and the fit as ${f + b} plus its own wobble.`,
        `So the error is noise, minus ${P(b)}, minus wobble.`.replace('minus −', 'plus '),
        'Square it: three squares and three cross terms. Then average over new noise and new samples.',
        'Every cross term averages to 0, because noise and wobble each average to 0 and are independent.',
        `That leaves the three squares. They average to ${s}, ${b * b} and ${v}, which add up to ${s + b * b + v}.`,
      ], [
        'Name the parts first, then square, then average. The parts only separate because the noise in a new case knows nothing of the sample used for the fit.',
        `The noise part, ${s}, is a floor that no model gets under.`,
      ]);
    }],
    [1950, 120, (r) => {
      const V = int(r, 1, 40), D = int(r, 20, 900) * 5, e = (k) => (k * k) / D + V / k, best = range(60, (i) => i + 1).reduce((a, k) => (e(k) < e(a) ? k : a), 1), [what] = pick(r, WHAT);
      if (best < 2 || best > 40 || Math.min(e(best - 1), e(best + 1)) - e(best) < e(best) * 2e-4) return null;
      return num(`Mean ${what} at a point is predicted by averaging the $k$ nearest observations. Farther neighbours are less relevant: the squared bias is $k^2/${D}$. The variance is $${V}/k$. Which whole number $k$ gives the least expected squared error?`, best, [
        `Total: $k^2/${D} + ${V}/k$. Its slope, $2k/${D} - ${V}/k^2$, is zero when $k^3 = ${V} \\times ${D}/2 = ${X((V * D) / 2)}$.`,
        `The cube root is ${P(Math.cbrt((V * D) / 2), 2)}, so compare whole numbers on each side: ${[Math.floor(Math.cbrt((V * D) / 2)), Math.floor(Math.cbrt((V * D) / 2)) + 1].filter((k) => k > 0).map((k) => `$k = ${k}$ gives ${P(e(k), 4)}`).join(', ')}.`,
        'A small $k$ is flexible and noisy, a large one is steady and blunt. In practice the bias is unknown, and cross-validation finds the balance.',
      ]);
    }],
  ] },
  { id: 'penalty-shapes', name: 'Penalties, budgets and corners', lesson: '15.2', rungs: [
    [1400, 45, (r) => {
      const l1 = int(r, 1, 20) / 2, l2 = round(l1 * int(r, 2, 10), 1), up = r() < 0.6, k = int(r, 0, 4), task = pick(r, TASK), kind = r() < 0.5 ? 'ridge' : 'lasso', [q, d, why] = [
        ['the training error', 0, 'A heavier penalty pulls the fit away from the one that suits the training data best, so its training error can only rise.'],
        ['the total size of the coefficients, as the penalty measures it', 1, 'Size has become dearer, so less of it is bought.'],
        ['the spread of the fitted coefficients from sample to sample', 1, 'Coefficients held close to zero have less room to follow the noise of each sample.'],
        ['the bias of the predictions', 0, 'The coefficients are pulled further from where the data alone would put them, on every sample in the same direction.'],
        ['the noise variance of a new observation', 2, 'Noise in new cases belongs to the world, not to the model.']][k], ans = up || d === 2 ? d : 1 - d;
      return fixed(`In a ${kind} regression for ${task}, the penalty weight $\\lambda$ goes from ${P(up ? l1 : l2)} to ${P(up ? l2 : l1)}. What typically happens to ${q}?`, MOVES, ans, [why, up ? 'A larger $\\lambda$ trades bias for variance. Whether the test error falls depends on which of the two was the problem.' : 'Here $\\lambda$ goes down, so the move is the other way round: a lighter penalty is closer to plain least squares.'].slice(0, d === 2 ? 1 : 2));
    }],
    [1600, 80, (r) => {
      const l = pick(r, [0.5, 1, 1.5, 2, 3, 4]), ls = [int(r, 20, 60) / 10, -int(r, 8, 30) / 10, int(r, 1, 9) / 10], ridge = ls.map((b) => round(b / (1 + l), 2)), lasso = ls.map((b) => round(Math.sign(b) * Math.max(0, Math.abs(b) - l / 2), 2)), isL = r() < 0.5, out = isL ? lasso : ridge, [k, o] = isL ? ['Lasso', 'Ridge'] : ['Ridge', 'Lasso'], S = (n, v) => `${n}, $\\lambda = ${v}$`;
      if (Math.abs(ls[0]) <= l || out[0] < 0.2 || Math.abs(out[1]) < 0.05) return null;
      return pickOf(r, `With uncorrelated features of unit length, least squares gives coefficients ${list(ls)}. After adding a penalty $\\lambda\\sum\\beta^2$ (ridge) or $\\lambda\\sum|\\beta|$ (lasso) to the sum of squares, they are ${list(out)}. Which penalty was used?`, S(k, l), [S(o, l), S(k, 2 * l), S(o, 2 * l), S(k, l / 2)], [
        `Ridge divides every coefficient by $1 + \\lambda$. Lasso moves every coefficient $\\lambda/2$ towards zero and stops there.`,
        isL ? `The first two each moved by ${P(l / 2)}, so $\\lambda = ${l}$. ${out[2] === 0 ? 'The third was closer to zero than that, so it is gone.' : 'So did the third.'}` : `Each was divided by ${P(1 + l)}, so $\\lambda = ${l}$. All keep their share, and none is exactly zero.`,
        'The same factor means ridge, the same step means lasso.',
      ]);
    }],
    [1750, 90, (r) => {
      const lap = r() < 0.5, t = int(r, 1, 6) / 2, a = int(r, 3, 12) / 2, b = int(r, 1, 8) / 2, task = pick(r, TASK);
      if (lap ? a + b <= t : a * a + b * b <= t * t) return null;
      return verdict(r, `A regression for ${task} has two coefficients. Least squares puts them at (${P(a)}, ${P(b)}). ${lap ? 'The lasso' : 'Ridge'} is the same as least squares with a budget: ${lap ? `$|\\beta_1| + |\\beta_2| \\le ${t}$` : `$\\beta_1^2 + \\beta_2^2 \\le ${X(t * t)}$`}. Loss contours are ellipses round the least-squares point, which lies outside the budget. Which is true?`, [
        [lap ? 'The budget is a diamond, and the solution can sit exactly on one of its corners' : 'The budget is a disc, and the solution is almost never exactly on an axis', true, lap ? 'A corner sticks out and lies on an axis, so a growing ellipse often meets it first. There one coefficient is exactly zero.' : 'A disc is smooth all round. For the ellipse to touch it exactly on an axis would be a coincidence.'],
        ['The solution lies on the edge of the budget region, not inside it', true, 'If it were inside, a small step towards the least-squares point would lower the loss and still be allowed.'],
        ['No point of the budget region lies on a loss contour closer to the least-squares point', true, 'The ellipses grow outwards, and the solution is where they first touch the region.'],
        [`A smaller budget corresponds to a smaller penalty weight $\\lambda$`, false, 'It is the other way round: a dear price and a small budget both hold the coefficients down.'],
        ['The solution is the least-squares point with both coefficients scaled down equally', false, 'That happens only for ridge with round contours. In general the ellipse decides where it touches.'],
        [lap ? 'The lasso always sets at least one coefficient to zero' : 'Ridge sets the smaller coefficient to zero when the budget is small enough', false, lap ? 'With a generous budget the ellipse can touch a flat side of the diamond, and both survive.' : 'Ridge can pass through zero at one particular budget, when the features are correlated. It does not stay there as the budget shrinks further. The lasso does.'],
        ['The solution is the point of the region with the smallest coefficients', false, 'That point is the origin. The solution is the allowed point with the smallest loss.'],
      ], { flip: true });
    }],
    [1900, 120, (r) => {
      const a = int(r, 4, 30) / 2, b = int(r, 1, 20) / 2, t = int(r, 1, 24) / 2, th = (a + b - t) / 2, s = [a - th, b - th], sol = s[1] < 0 ? [t, 0] : s[0] < 0 ? [0, t] : s, O = (v) => `(${v.map((u) => P(u, 2)).join(', ')})`, tr = (a * t) / (a + b);
      if (t >= a + b - 0.4 || a === b || Math.abs(s[1]) < 0.2) return null;
      const w = [[tr, t - tr], [t / 2, t / 2], s[1] < 0 ? [t * 0.75, t * 0.25] : [t, 0], [Math.max(0, a - (a + b - t)), Math.max(0, b - (a + b - t))]].map(O);
      return pickOf(r, `The loss is $(\\beta_1 - ${X(a)})^2 + (\\beta_2 - ${X(b)})^2$, so its contours are circles. Minimise it subject to the lasso budget $|\\beta_1| + |\\beta_2| \\le ${X(t)}$. Where is the minimum?`, O(sol), [...new Set(w)].filter((x) => x !== O(sol)).slice(0, 3), [
        `The centre (${P(a)}, ${P(b)}) is outside the diamond. Head straight for the edge $\\beta_1 + \\beta_2 = ${X(t)}$: both coordinates lose the same amount, $(${X(a + b)} - ${X(t)})/2 = ${X(th)}$, giving ${O(s)}.`,
        s[1] < 0 || s[0] < 0 ? `That is beyond the end of the edge, where a coefficient would change sign. The nearest allowed point is the corner ${O(sol)}.` : 'Both are still positive, so this point is on the edge, and it is the answer.',
        'Equal subtraction, then a stop at zero: soft thresholding, seen as geometry.',
      ]);
    }],
  ] },
  { id: 'four-counts', name: 'Four counts and what to ask of them', lesson: '15.10', rungs: [
    [1200, 60, (r) => {
      const [d, cases, pos, neg] = pick(r, DET), tp = int(r, 20, 90), fn = int(r, 3, 40), fp = int(r, 5, 80), tn = int(r, 200, 900), all = tp + fn + fp + tn, k = int(r, 0, 4), Q = [[`Of the ${cases} it flagged, what share really were ${pos}?`, tp / (tp + fp), 'precision', `${tp} of the ${tp + fp} flagged`], [`Of all the ${pos}, what share did it catch?`, tp / (tp + fn), 'recall', `${tp} of the ${tp + fn} ${pos}`], [`Of the ${neg}, what share was flagged by mistake?`, fp / (fp + tn), 'the false positive rate', `${fp} of the ${gb(fp + tn)} ${neg}`], [`Of the ${neg}, what share was rightly left alone?`, tn / (fp + tn), 'specificity', `${tn} of the ${gb(fp + tn)} ${neg}`], [`What share of all its decisions was right?`, (tp + tn) / all, 'accuracy', `${gb(tp + tn)} of all ${gb(all)}`]], a = pc(Q[k][1]);
      return pickOf(r, `A ${d} was run on ${gb(all)} ${cases}. ${Q[k][0]}`, a, [...new Set(Q.map((q) => pc(q[1])))].filter((v) => v !== a).slice(0, 3), [`The words after "of" choose the bottom of the fraction. Here that is ${Q[k][3]}, so ${a}.`, `This number is called ${Q[k][2]}.`], table(['', 'Flagged', 'Not flagged'], [[pos[0].toUpperCase() + pos.slice(1), tp, fn], [neg[0].toUpperCase() + neg.slice(1), fp, tn]]));
    }],
    [1400, 60, (r) => {
      const [d, cases, pos] = pick(r, DET), N = int(r, 5, 40) * 100, base = pick(r, [0.01, 0.02, 0.03, 0.04, 0.05, 0.08]), P0 = Math.round(N * base), tp = Math.round(P0 * (0.3 + 0.5 * r())), better = r() < 0.4, fp = better ? int(r, 1, Math.max(1, tp - 2)) : tp + int(r, 2, 40), acc = (N - (P0 - tp) - fp) / N, never = 1 - P0 / N;
      if (tp < 3 || Math.abs(acc - never) < 0.0011 || fp < 1) return null;
      const f = (x) => pc(x, 2);
      return fixed(`A test set of ${gb(N)} ${cases} holds ${P0} ${pos}. A ${d} flags ${tp + fp}, and ${tp} of the flags are right. How does its accuracy compare with a rule that never flags anything?`, [`Better: ${f(acc)} against ${f(never)}`, `Worse: ${f(acc)} against ${f(never)}`, `Better: ${f(acc)} against 50%`, `Better: ${f(tp / P0)} against 0%`], better ? 0 : 1, [
        `Never flagging is wrong only on the ${P0} ${pos}: accuracy ${f(never)}.`,
        `The ${d} misses ${P0 - tp}, and its false alarms number ${fp}: ${P0 - tp + fp} errors in all, accuracy ${f(acc)}.`,
        `${better ? 'It wins, though the figures look alike.' : `Yet it catches ${tp} ${pos}, and the lazy rule none.`} When the thing sought is rare, accuracy hides what matters. Look at precision and recall.`,
      ]);
    }],
    [1600, 80, (r) => {
      const [d, cases, pos, neg] = pick(r, DET), pi = pick(r, [0.5, 1, 2, 4, 5, 10]), t = pick(r, [60, 70, 80, 90, 95]), f = pick(r, [1, 2, 3, 4, 5, 8, 10]), v = (a) => (a * t) / (a * t + (100 - a) * f), a = v(pi);
      return pickOf(r, `A ${d} catches ${t}% of ${pos} and wrongly flags ${f}% of ${neg}. In use, ${pos} make up ${pi}% of all ${cases}. What share of its flags is right?`, pc(a), [pc(t / 100), pc(t / (t + f)), pc(1 - f / 100), pc((pi * t) / 1e4, 2)], [
        `Take 10,000 ${cases}: ${gb(pi * 100)} ${pos}, ${gb(10000 - pi * 100)} ${neg}.`,
        `Right flags: ${P(pi * t)}. Wrong flags: ${P((100 - pi) * f)}. Share right: $${X(pi * t)}/${X(pi * t + (100 - pi) * f)} = ${X(a, 3)}$.`,
        `The two rates did not change, but the ${neg} are so many that even ${f}% of them ${a < 0.5 ? 'outnumber' : 'weigh against'} the catch. A precision means little without its base rate.`,
      ]);
    }],
    [1850, 110, (r) => {
      const [d, cases, pos, neg] = pick(r, DET), pi = pick(r, [0.2, 0.5, 1, 2, 3, 4, 5]), t = int(r, 50, 95), g = pick(r, [50, 60, 70, 75, 80, 90]), f = (pi * t * (100 - g)) / (g * (100 - pi));
      return num(`In use, ${pos} make up ${pi}% of all ${cases}, and a ${d} catches ${t}% of them. At least ${g}% of its flags must be right. What is the largest share of ${neg} it may flag by mistake? Give a percentage to 3 decimal places.`, f, [
        `Per 10,000 ${cases}: $${X(pi * 100)} \\times ${t / 100} = ${X(pi * t)}$ right flags.`,
        `They must be at least ${g}% of all flags, so wrong flags may be at most $${X(pi * t)} \\times ${100 - g}/${g} = ${X((pi * t * (100 - g)) / g, 2)}$.`,
        `There are ${gb(10000 - pi * 100)} ${neg}, so the share is ${P(f, 3)}%.`,
        'For rare targets the demand falls almost entirely on the false positive rate, not on catching more.',
      ], { near: Math.max(0.0011, f * 0.004), unit: '%' });
    }],
  ] },
  { id: 'roc-path', name: 'Walking along the ROC curve', lesson: '15', rungs: [
    [1350, 60, (r) => {
      const p = int(r, 3, 6), n = int(r, 3, 6), y = labels(r, p, n), k = int(r, 2, p + n - 2), u = sum(y.slice(0, k)), f = k - u, [d, cases] = pick(r, DET), O = (a, b) => `(${P(a, 2)}, ${P(b, 2)})`;
      return pickOf(r, `A ${d} scored ${p + n} ${cases}. From the highest score down, the truth is ${signs(y)}, where + is positive. The threshold is set to flag the top ${k}. Which point (false positive rate, true positive rate) does that give?`, O(f / n, u / p), [O(u / p, f / n), O(f / k, u / k), O(f / (p + n), u / (p + n)), O(1 - f / n, u / p)], [
        `The top ${k} hold ${u} positive${u === 1 ? '' : 's'} and ${f} negative${f === 1 ? '' : 's'}.`,
        `True positive rate: ${u} of ${p} positives, ${P(u / p, 2)}. False positive rate: ${f} of ${n} negatives, ${P(f / n, 2)}.`,
        'Each rate is counted within its own class, so the curve does not depend on how common positives are.',
      ]);
    }],
    [1550, 70, (r) => {
      const [d, cases] = pick(r, DET), p = int(r, 3, 5), n = int(r, 3, 5), y = labels(r, p, n), i = y.findIndex((v, j) => j && v !== y[j - 1]), near = [...y]; [near[i - 1], near[i]] = [near[i], near[i - 1]]; const w = [near, [...y].reverse(), y.map((v) => 1 - v), labels(r, p, n), labels(r, p, n)].map(signs).filter((s) => s !== signs(y));
      return pickOf(r, `A ${d} scored ${p + n} ${cases}. Its ROC curve is drawn from the lower left, with ${n} negatives across and ${p} positives up. Which order of true labels, from the highest score down, gives this curve?`, signs(y), [...new Set(w)].slice(0, 3), [
        'Lower the threshold past one case at a time. A positive moves the curve up, a negative moves it to the right.',
        `Read the steps from (0, 0): ${y.map((v) => (v ? 'up' : 'right')).join(', ')}.`,
        `The area under it is the share of positive-negative pairs in the right order, ${P(sum(y.flatMap((v, a) => y.slice(a + 1).map((u) => (v && !u ? 1 : 0)))) / (p * n), 3)}.`,
      ], plot([0, 1], [0, 1.05], [path(y), [[0, 0], [1, 1]]]));
    }],
    [1600, 60, (r) => {
      const a = int(r, 62, 95) / 100, [d, cases, pos] = pick(r, DET), k = pick(r, [2, 3, 10, 100]), n = int(r, 4, 60) * 100, b = int(r, 2, 30);
      return verdict(r, `A ${d} gives each of ${gb(n)} test ${cases} a score between 0 and 1. ${b}% of them are positive, and the AUC is ${a}. Which statement is true?`, [
        [`Scores drawn at random would give a precision-recall curve that is about flat, at ${b}%`, true, `Random flags catch positives at the rate they occur, so precision is about ${b}% at every recall. That, not one half, is the bar to beat.`],
        [`Replacing every score by its ${k === 3 ? 'cube' : 'square'} leaves the AUC at ${a}`, true, 'Only the order of the scores counts, and on 0 to 1 this change keeps the order. It does ruin them as probabilities.'],
        [`Subtracting every score from 1 gives an AUC of ${P(1 - a)}`, true, 'Every pair that was in the right order is now in the wrong one, and the other way round.'],
        [`A positive picked at random outscores a negative picked at random ${pc(a, 0)} of the time, counting a tie as half`, true, 'That is what the area means: the share of positive-negative pairs in the right order.'],
        [`${pc(a, 0)} of its decisions are right`, false, 'No threshold has been set, so there are no decisions yet. AUC judges the order, not the choices.'],
        [`Dividing every score by ${k} divides the AUC by ${k}`, false, 'Dividing keeps the order, so nothing changes.'],
        [`Giving every case the same score would give an AUC of 0`, false, 'Every pair would be a tie, and ties count one half: 0.5.'],
        [`If ${pos} became ten times rarer, the AUC would fall`, false, 'It compares one of each kind, so how many there are of each does not matter. Precision would fall.'],
      ], { flip: true });
    }],
    [1700, 70, (r) => {
      const [d, cases] = pick(r, DET), F = int(r, 8, 80), tp = int(r, 4, F - 3), Pn = tp + int(r, 5, 60), add = r() < 0.5, hit = r() < 0.5, e = add ? 1 : -1, tp2 = tp + (hit ? e : 0), F2 = F + e, one = tp / F, two = tp2 / F2;
      return fixed(`A ${d} flags its ${F} highest-scoring ${cases}, and ${tp} of them are right. There are ${Pn} positives in all. The threshold is ${add ? `lowered to flag one more, and that one is ${hit ? 'right' : 'wrong'}` : `raised so that the last one is no longer flagged. That one was ${hit ? 'right' : 'wrong'}`}. What happens?`, ['Precision and recall both rise', 'Precision and recall both fall', 'Precision falls, recall stays', 'Precision rises, recall stays'], add ? (hit ? 0 : 2) : hit ? 1 : 3, [
        `Recall is a share of the ${Pn} positives: ${hit ? `${tp2} instead of ${tp} are caught, so it ${add ? 'rises' : 'falls'}` : `still ${tp}, so it stays`}.`,
        `Precision is a share of the flags: from $${tp}/${F} = ${X(one, 4)}$ to $${tp2}/${F2} = ${X(two, 4)}$.`,
        'That is why a precision-recall curve zigzags as the threshold is lowered: up and to the right for a hit, straight down for a false alarm.',
      ]);
    }],
  ] },
  { id: 'calibration', name: 'Do the probabilities mean it?', lesson: '15.4', rungs: [
    [1400, 60, (r) => {
      const pr = [0.1, 0.3, 0.5, 0.7, 0.9], k = int(r, 0, 3), s = k === 0 ? 0.4 + 0.25 * r() : k === 1 ? 1.25 : 1, sh = k === 2 ? 0.1 + 0.05 * r() : k === 3 ? -0.1 - 0.05 * r() : 0, ob = pr.map((p) => Math.min(0.99, Math.max(0.01, round(0.5 + (p - 0.5) * s + sh * 4 * p * (1 - p) + (k > 1 ? sh * 0.3 : 0) + 0.02 * (r() - 0.5), 2)))), [d, cases] = pick(r, DET), n = int(r, 5, 40) * 100;
      return fixed(`A ${d} gives each of ${gb(n)} test ${cases} a probability of being positive. The table groups them by the probability given. How are the probabilities wrong?`, ['Too extreme at both ends', 'Too timid at both ends', 'Too low throughout', 'Too high throughout'], k, [
        `Compare the columns. At 0.9 the truth was ${P(ob[4])}, at 0.1 it was ${P(ob[0])}.`,
        ['The outcomes are closer to one half than the claims, on both sides: the model is overconfident.', 'The outcomes are further from one half than the claims, on both sides: the model hedges.', 'More positives turned up than was claimed in every group.', 'Fewer positives turned up than was claimed in every group.'][k],
        'A calibrated model has the two columns equal. That is a different virtue from ranking the cases well.',
      ], table(['Probability given', 'Share positive'], pr.map((p, i) => [p, ob[i]])));
    }],
    [1550, 90, (r) => {
      const n = range(4, () => int(r, 1, 12) * 50), T = sum(n), p = [0.1, 0.4, 0.6, 0.9], o = p.map((v) => round(Math.min(0.98, Math.max(0.01, v + (r() - 0.5) * 0.3)), 2)), g = p.map((v, i) => Math.abs(v - o[i])), e = sum(g.map((v, i) => v * n[i])) / T, [d] = pick(r, DET);
      return num(`The probabilities of a ${d} are checked in four groups. The expected calibration error is the average gap between the claimed and the observed share, weighted by group size. Find it to 4 decimal places.`, e, [
        `Gaps, without sign: ${list(g)}.`,
        `Weighted: $(${n.map((v, i) => `${v} \\times ${X(g[i])}`).join(' + ')})/${T} = ${X(e, 4)}$.`,
        'Groups with few cases should count for little, and a plain average of the gaps would give them full weight.',
      ], { ...table(['Cases', 'Claimed', 'Observed'], n.map((v, i) => [v, p[i], o[i]])), near: 0.00011 });
    }],
    [1700, 60, (r) => {
      const [d, cases, pos] = pick(r, DET), b = pick(r, [5, 10, 15, 20, 25, 30, 40]), a = int(r, 70, 95) / 100, n = int(r, 5, 60) * 100;
      return verdict(r, `In a test set of ${gb(n)} ${cases}, ${pos} make up ${b}%. Model A gives every case the probability ${b / 100}. Model B has AUC ${a}, but its probabilities are badly overconfident. Which statement is true?`, [
        [`A is calibrated and useless for ranking`, true, `Among cases given ${b / 100}, ${b}% are positive, so A is calibrated. All its scores tie, so its AUC is 0.5.`],
        [`B can be repaired by an increasing rescaling of its scores, and its AUC stays ${a}`, true, 'Rescaling fitted on validation data moves the probabilities and keeps the order. A has no order to keep.'],
        ['A puts every positive level with every negative, so its AUC is 0.5', true, 'All its scores are equal. Each pair of a positive and a negative is a tie, which counts one half.'],
        [`B must have the lower cross-entropy, as its AUC is higher`, false, 'Cross-entropy punishes confident mistakes. Badly overconfident probabilities can cost more than a flat, honest one.'],
        [`A has the higher AUC, as its probabilities are right`, false, 'AUC looks only at the order of the scores, and A puts all cases level.'],
        [`Raising the threshold would make B calibrated`, false, 'A threshold turns scores into decisions. It does not change what a score of 0.9 is worth.'],
        ['An AUC near 1 guarantees that a score of 0.7 means 70%', false, 'Any increasing change of the scores keeps the AUC, so it cannot vouch for their values.'],
      ], { flip: true });
    }],
  ] },
  { id: 'metric-error-bars', name: 'Error bars on a test score', lesson: '15.11', rungs: [
    [1400, 70, (r) => {
      const n = pick(r, [100, 200, 250, 300, 400, 500, 800, 1000, 2000]), k = Math.round(n * (0.6 + 0.35 * r())), a = k / n, se = Math.sqrt((a * (1 - a)) / n), task = pick(r, CLS), I = (h) => `${pc(a - h)} to ${pc(a + h)}`;
      return pickOf(r, `A classifier for ${task} gets ${gb(k)} of ${gb(n)} test cases right. Which is the 95% interval for its accuracy on new cases of the same kind?`, I(1.96 * se), [I(se), I(1.96 * se / 2 / 2), I(1.96 * Math.sqrt(a * (1 - a)) / Math.sqrt(n) * 2)], [
        `Each case is right or wrong, so accuracy is a proportion: ${pc(a)}, with standard error $\\sqrt{${X(a, 4)} \\times ${X(1 - a, 4)}/${n}} = ${X(se, 4)}$.`,
        `$1.96 \\times ${X(se, 4)} = ${X(1.96 * se, 4)}$ each way: ${I(1.96 * se)}.`,
        'A test score is an estimate from a sample. Rankings that hang on smaller gaps than this are mostly noise.',
      ]);
    }],
    [1550, 70, (r) => {
      const a = int(r, 55, 98), h = pick(r, [0.5, 1, 1.5, 2, 2.5, 3, 4, 5]), n = (1.96 ** 2 * (a / 100) * (1 - a / 100)) / (h / 100) ** 2, need = Math.ceil(n - 1e-9), task = pick(r, CLS);
      return num(`A model for ${task} is thought to be about ${a}% accurate. How many test cases are needed for a 95% interval of ± ${h} percentage point${h === 1 ? '' : 's'}? Use 1.96 standard errors. Within 1% is fine.`, need, [
        `The half-width is $1.96\\sqrt{${a / 100} \\times ${X(1 - a / 100)}/n} = ${X(h / 100)}$.`,
        `So $n = 1.96^2 \\times ${X((a / 100) * (1 - a / 100))}/${X(h / 100)}^2 = ${X(n, 1)}$, about ${gb(need)}.`,
        'Halving the width takes four times the cases. A test set of a few hundred cannot settle a one-point gap.',
      ], { near: Math.max(1, need * 0.0101) });
    }],
    [1650, 80, (r) => {
      const p = int(r, 20, 90), n = int(r, 20, 300), a = int(r, 70, 90) / 100, d = int(r, 1, 4) / 100, [, cases] = pick(r, DET), B = pick(r, [1000, 2000, 5000]), k = int(r, 0, 2);
      const o = ['Draw cases with replacement, and score both models on them', 'Draw cases with replacement for A, and separately for B', 'Keep the cases, and swap A’s and B’s scores on each by a coin toss', `Draw from the ${gb(p * n)} pairs of a positive and a negative, with replacement`];
      return pickOf(r, `Model A has AUC ${P(a + d)} and model B has ${a}, ${k === 1 ? `each on its own ${p + n} ${cases}, no case shared` : `on the same ${p + n} ${cases}`}: ${p} positive, ${n} negative${k === 1 ? ' for each' : ''}. ${k === 2 ? 'You want to know how large a difference turns up by luck when the two models are equally good.' : 'You want a 95% interval for the difference.'} What should each of ${gb(B)} rounds do?`, o[[0, 1, 2][k]], o.filter((_, i) => i !== k), [
        ['Both models were judged on the same cases. A hard case hurts both, and that shared luck cancels in the difference only if both see it.', 'The two sets of cases were drawn separately, so each has its own luck. The rounds must copy that.', 'If the models are equally good, it doesn’t matter which score came from which. Swapping by coin builds that world, on the same cases.'][k],
        `The ${gb(p * n)} pairs are no independent cases, since each case is in many of them. Resampling pairs gives much too small an error.`,
        k === 2 ? 'Then see what share of the rounds has a difference as large as the real one: a p-value.' : 'Draw positives and negatives separately, to keep the balance. Then read off the middle 95% of the differences.',
      ]);
    }],
    [1800, 100, (r) => {
      const [d, cases] = pick(r, DET), A = int(r, 66, 92) / 100, p = int(r, 25, 120), n = int(r, 25, 120), s = Math.sqrt((A * (1 - A)) * (1 / p + 1 / n) / 2.2), lean = s * 0.12, zs = [-2.326, -1.96, -1.645, 1.645, 1.96, 2.326], q = zs.map((z) => round(Math.min(0.999, A + z * s - lean), 3)), claim = round(A + pick(r, [-1, 1]) * s * pick(r, [1.2, 1.4, 2.6, 3]), 2), lo = q[1], hi = q[4], out = claim < lo || claim > hi, S = (a, b, o) => `${P(a)} to ${P(b)}, which ${o ? 'rules out' : 'does not rule out'} ${claim}`, B = pick(r, [1000, 2000, 5000, 10000]);
      if (claim >= 0.99 || claim <= 0.52 || Math.abs(claim - lo) < 0.006 || Math.abs(claim - hi) < 0.006) return null;
      return pickOf(r, `A ${d} has AUC ${A} on ${p} positive and ${n} negative ${cases}. Both groups were resampled ${gb(B)} times, and the AUC was worked out each time. The table gives points of those ${gb(B)} values. What is the 95% percentile interval, and what does it say about a true AUC of ${claim}?`, S(lo, hi, out), [S(lo, hi, !out), S(q[2], q[3], claim < q[2] || claim > q[3]), S(q[0], q[5], claim < q[0] || claim > q[5])], [
        `The middle 95% leaves out 2.5% on each side: ${P(lo)} to ${P(hi)}.`,
        `${claim} is ${out ? 'outside, so the data speak against it' : 'inside, so the data are compatible with it'}.`,
        `The interval is ${P(hi - lo, 3)} wide. With only ${p} positives and ${n} negatives, the third decimal of an AUC means nothing.`,
      ], table(['Share of values below', 'AUC'], [1, 2.5, 5, 95, 97.5, 99].map((x, i) => [`${x}%`, q[i]])));
    }],
  ] },
  { id: 'same-test-set', name: 'Two models on the same cases', lesson: '15.11', rungs: [
    [1500, 80, (r) => {
      const both = int(r, 100, 900), wrong = int(r, 10, 90), b = int(r, 8, 60), c = int(r, 5, 60), x = (b - c) ** 2 / (b + c), rej = x > 3.84, S = (v, y) => `${P(v, 2)}, ${y ? 'a real difference' : 'no clear difference'}`, task = pick(r, CLS);
      if (b === c || Math.abs(x - 3.84) < 0.25 || x < 0.05 || x > 25) return null;
      return pickOf(r, `Two models for ${task} are run on the same test cases. McNemar's statistic is (difference)² / (sum), taken over the two cells where the models disagree, with 5% cut-off 3.84. What does it give?`, S(x, rej), [S(x, !rej), S((both - wrong) ** 2 / (both + wrong), true), S(Math.abs(b - c) / (b + c), false), S(((b - c) ** 2 * 2) / (b + c), (2 * x) > 3.84)], [
        `The models disagree on ${b} + ${c} = ${b + c} cases: ${b} won by A, ${c} by B.`,
        `$(${b} - ${c})^2/${b + c} = ${X(x, 2)}$, ${rej ? 'above' : 'below'} 3.84.`,
        `If they were equally good, each disagreement would be a fair coin. The ${gb(both + wrong)} cases where they agree say nothing about which is better.`,
      ], table(['', 'B right', 'B wrong'], [['A right', both, b], ['A wrong', c, wrong]]));
    }],
    [1700, 70, (r) => {
      const n = int(r, 4, 20) * 100, b = int(r, 30, 60), c = int(r, 8, b - 18), both = Math.round(n * 0.8), w = n - both - b - c, a1 = (both + b) / n, a2 = (both + c) / n, h = (a) => 1.96 * Math.sqrt((a * (1 - a)) / n), x = (b - c) ** 2 / (b + c), task = pick(r, CLS);
      if (w < 5 || x < 5 || a1 - h(a1) > a2 + h(a2)) return null;
      return verdict(r, `On the same ${gb(n)} test cases of ${task}, model A is right on ${pc(a1)} (interval ${pc(a1 - h(a1))} to ${pc(a1 + h(a1))}) and B on ${pc(a2)} (${pc(a2 - h(a2))} to ${pc(a2 + h(a2))}). A alone is right on ${b} cases, B alone on ${c}. Which conclusion is sound?`, [
        [`A split of ${b} to ${c} would be rare for ${b + c} fair coins, so A is probably better`, true, `The disagreements are the evidence, and McNemar's statistic, ${P(x, 2)}, is past 3.84.`],
        ['The intervals overlap, but they ignore that both models saw the same cases', true, 'Each interval includes the luck of which cases were drawn. That luck is shared, and cancels in the comparison.'],
        ['The cases where both are right or both are wrong do not help to choose between them', true, 'Those cases would come out the same whichever model were better. Only the disagreements carry information.'],
        ['The intervals overlap, so nothing can be said', false, 'Overlap is a poor test even for separate samples, and here the samples are not separate.'],
        [`A is better on ${b} of ${gb(n)} cases only, too few to matter`, false, `The right comparison is ${b} against ${c}. Cases where both succeed or both fail cannot tell them apart.`],
        [`The two scores should be compared as if each came from its own ${gb(n)} cases`, false, 'That counts the shared luck twice as noise and hides a real difference.'],
        [`A is better by exactly ${P(100 * (a1 - a2), 1)} percentage points on new cases`, false, 'That is an estimate, and it has an error bar of its own.'],
      ], { flip: true });
    }],
    [1900, 120, (r) => {
      const m = int(r, 6, 20), b = int(r, Math.ceil(m / 2) + 1, m), c = m - b, p = 200 * binomUpTo(m, c, 0.5), n = int(r, 1, 30) * 100, task = pick(r, CLS), row = range(Math.min(c + 1, 4), (i) => c - i);
      if (p > 90) return null;
      const C = (k) => { let v = 1; for (let i = 1; i <= k; i++) v = (v * (m - k + i)) / i; return Math.round(v); };
      return num(`Two models for ${task} agree on all but ${m} of ${gb(n)} test cases. On those ${m}, A is right ${b} times and B ${c}. If they are equally good, each is a fair coin toss. What is the exact two-sided p-value, in percent to 2 decimal places?`, p, [
        `A split at least as uneven as ${b} to ${c}: B wins ${c} or fewer, or A does.`,
        `Ways for B to win ${c} or fewer: ${row.map((k) => gb(C(k))).join(' + ')}${c > 3 ? ' + ...' : ''} = ${gb(sum(range(c + 1, C)))}, out of $2^{${m}} = ${gb(2 ** m)}$.`,
        `Doubled: ${P(p, 2)}%.`,
        `The other ${gb(n - m)} cases do not enter. With so few disagreements the chi-square curve is rough, and this count is exact.`,
      ], { near: 0.011, unit: '%' });
    }],
  ] },
  { id: 'minibatch', name: 'A gradient from a few examples', lesson: '15.15', rungs: [
    [1400, 110, (r) => {
      const x = [1, 2, 3, 4], t = int(r, 1, 4), e = x.map(() => int(r, -4, 6)), y = x.map((v, i) => t * v + e[i]), g = x.map((v, i) => -2 * v * e[i]), pr = asc(sample(r, [0, 1, 2, 3], 2)), G = mean(g), b = (g[pr[0]] + g[pr[1]]) / 2;
      if (y.some((v) => v < 0) || e.filter((v) => v === 0).length > 1 || G === b) return null;
      return nums(`The model $\\hat y = \\theta x$ with squared loss stands at $\\theta = ${t}$. The slope of one example's loss is $-2x(y - \\theta x)$. Find the slope of the average loss over all four examples, and the estimate from a minibatch of examples ${pr[0] + 1} and ${pr[1] + 1}.`, [['All four', G, 0.0006], ['Minibatch', b, 0.0006]], [
        `Errors $y - ${t}x$: ${list(e)}. Slopes: ${list(g)}.`,
        `All four: ${P(G)}. Minibatch: $(${g[pr[0]]} ${g[pr[1]] < 0 ? '-' : '+'} ${Math.abs(g[pr[1]])})/2 = ${X(b)}$.`,
        'The slope of an average is the average of the slopes, so a minibatch gives a sample mean of the full gradient: cheap, and right on average.',
      ], table(['Example', 'x', 'y'], x.map((v, i) => [i + 1, v, y[i]])));
    }],
    [1450, 60, (r) => {
      const B = pick(r, [8, 16, 32, 64, 128]), k = pick(r, [4, 9, 16, 25]), q = Math.sqrt(k), se = int(r, 10, 90) / 10, S = (s, c) => `Standard error ${P(s, 3)}, cost ${c} times`, task = pick(r, TASK);
      return pickOf(r, `Training a model for ${task}, one slope is estimated from random minibatches of ${B} examples, with standard error ${P(se)}. The batch size is raised to ${gb(B * k)}, still a tiny part of the data. What happens to the standard error, and to the computing cost of one step?`, S(se / q, k), [S(se / k, k), S(se / q, q), S(se, k)], [
        `A minibatch slope is a sample mean, so its standard error falls like $1/\\sqrt B$: by $\\sqrt{${k}} = ${q}$, to ${P(se / q, 3)}.`,
        `The cost grows in step with $B$: ${k} times.`,
        `${k} small steps cost the same as one big one. That is why small, noisy batches are used at all.`,
      ]);
    }],
    [1700, 100, (r) => {
      const n = int(r, 2, 90) * 1000, B = pick(r, [8, 10, 16, 20, 32, 50, 64, 100, 128]), g = int(r, -40, 40) / 2, v = int(r, 4, 300);
      return order('Put the argument in order.', `${gb(n)} examples have slopes with mean ${P(g)} and variance ${v}. A minibatch averages ${B} of them, drawn at random with replacement. Its average has mean ${P(g)} and variance ${P(v / B, 3)}.`, [
        `Each draw is equally likely to be any of the ${gb(n)} examples.`,
        `So one drawn slope has mean ${P(g)} and variance ${v}, those of the whole set.`,
        `The minibatch average is the sum of ${B} such draws divided by ${B}, so its mean is also ${P(g)}.`,
        `With the mean settled, turn to the spread. The draws are independent, so the variance of the sum is $${B} \\times ${v}$.`,
        `Dividing by ${B} divides the variance by $${B}^2$, which leaves $${v}/${B} = ${X(v / B, 3)}$.`,
      ], [
        'One draw first, then the sum, then the average. This is the standard error of a mean again.',
        `The number of examples, ${gb(n)}, does not appear in the variance. That is what makes huge data sets affordable.`,
      ]);
    }],
    [1900, 130, (r) => {
      const n = int(r, 4, 6), g = range(n, () => int(r, -20, 20)), m = mean(g), v = sum(g.map((x) => (x - m) ** 2)) / n, B = int(r, 2, n - 1), w = (v / B) * ((n - B) / (n - 1));
      if (!Number.isInteger(m) || v < 4) return null;
      return nums(`The slopes of ${n} examples are ${list(g)}. A minibatch is ${B} different examples chosen at random. Find the variance of the minibatch average if the draws were made with replacement, and the true variance, which is smaller by the factor $(n - B)/(n - 1)$. Give 2 decimal places.`, [['With replacement', v / B, 0.0061], ['Without', w, 0.0061]], [
        `Mean ${P(m)}. The variance over all ${n}, dividing by ${n}, is ${P(v, 3)}.`,
        `With replacement: $${X(v, 3)}/${B} = ${X(v / B, 3)}$.`,
        `Without: times $${n - B}/${n - 1}$, so ${P(w, 3)}.`,
        'Drawing without replacement cannot repeat an example, so it does slightly better. For a large data set the factor is almost 1, and at $B = n$ it is 0: the full gradient has no sampling error.',
      ]);
    }],
  ] },
  { id: 'covariance-matrix', name: 'Covariance matrices and principal components', lesson: '15.12', rungs: [
    [1450, 60, (r) => {
      const big = pick(r, [4, 9]), sx = r() < 0.5 ? big : 1, sy = sx === 1 ? big : 1, rho = pick(r, [-0.9, -0.85, -0.8, 0.8, 0.85, 0.9]), c = round(rho * Math.sqrt(sx * sy), 1), n = 40, z = () => { const a = range(n, () => gauss(r)), m = mean(a); return a.map((v) => v - m); }, u = z(), w0 = z(), uu = sum(u.map((v) => v * v)), k = sum(u.map((v, i) => v * w0[i])) / uu, w = w0.map((v, i) => v - k * u[i]), N = (a) => { const s = Math.sqrt(sum(a.map((v) => v * v)) / (n - 1)); return a.map((v) => v / s); }, U = N(u), W = N(w), rr = c / Math.sqrt(sx * sy), pts = U.map((v, i) => [round(v * Math.sqrt(sx), 2), round((rr * v + Math.sqrt(1 - rr * rr) * W[i]) * Math.sqrt(sy), 2)]), top = Math.ceil(Math.max(...pts.flat().map(Math.abs)) + 0.5);
      return pickOf(r, `The plot shows 40 cases with two features, both on the same scale. Which is their covariance matrix?`, M2(sx, c, c, sy), [M2(sy, c, c, sx), M2(sx, -c, -c, sy), M2(sx, 0, 0, sy)], [
        `The first feature runs across. It has SD about ${P(Math.sqrt(sx))}, the second ${P(Math.sqrt(sy))}, so the diagonal is ${sx}, ${sy}.`,
        `The cloud ${c > 0 ? 'rises' : 'falls'} to the right, so the covariance off the diagonal is ${c > 0 ? 'positive' : 'negative'}.`,
        `Divide it by both SDs for the correlation: $${c}/\\sqrt{${sx} \\times ${sy}} = ${X(rr, 2)}$.`,
      ], plot([-top, top], [-top, top], [], pts));
    }],
    [1550, 70, (r) => {
      const a = int(r, 2, 20), b = int(r, 1, a - 1), s = pick(r, [-1, 1]), diag = r() < 0.3, d = int(r, 1, 20), [l1, l2, dir, other] = diag ? [Math.max(a, d), Math.min(a, d), a > d ? '(1, 0)' : '(0, 1)', a > d ? '(0, 1)' : '(1, 0)'] : [a + b, a - b, s > 0 ? '(1, 1)' : '(1, −1)', s > 0 ? '(1, −1)' : '(1, 1)'], sh = l1 / (l1 + l2), O = (v, x) => `Along ${v}, ${pc(x)}`, task = pick(r, TASK);
      if (l1 === l2) return null;
      return pickOf(r, `Two standardised features of a model for ${task} have covariance matrix ${diag ? M2(a, 0, 0, d) : M2(a, s * b, s * b, a)}. Which way does the first principal component point, and what share of the total variance does it carry?`.replace('Two standardised features', 'Two features'), O(dir, sh), [O(other, sh), O(dir, l1 / (l1 + l2 + (diag ? 5 : b))), O(other, 1 - sh), O(dir, 0.5)], [
        diag ? 'With no covariance the axes themselves are the principal directions. Their variances are on the diagonal.' : `Equal variances and covariance $${s * b}$: the matrix sends ${s > 0 ? '$(1, 1)$' : '$(1, -1)$'} to $${a + b}$ times itself, and the other diagonal to $${a - b}$ times itself.`,
        `The variances along the two directions are ${l1} and ${l2}, total ${l1 + l2}. The first carries ${l1} of it, ${pc(sh)}.`,
        'Dropping the second direction turns two numbers per case into one, and loses only the rest.',
      ]);
    }],
    [1650, 100, (r) => {
      const a = int(r, 1, 20), d = int(r, 1, 20), b = int(r, -Math.floor(Math.sqrt(a * d) * 0.95), Math.floor(Math.sqrt(a * d) * 0.95)), u = int(r, -3, 4), v = int(r, -3, 4), V = u * u * a + 2 * u * v * b + v * v * d;
      if (!b || !u || !v || V <= 0) return null;
      const C = (k, s) => `${k === 1 ? '' : k === -1 ? '-' : k}${s}`;
      return nums(`Features $x_1$ and $x_2$ have covariance matrix ${M2(a, b, b, d)}. Find their correlation (3 decimal places), and the variance of the combination $${C(u, 'x_1')} ${v < 0 ? '-' : '+'} ${C(Math.abs(v), 'x_2')}$.`, [['Correlation', b / Math.sqrt(a * d), 0.0011], ['Variance', V]], [
        `Correlation: $${b}/\\sqrt{${a} \\times ${d}} = ${X(b / Math.sqrt(a * d), 3)}$.`,
        `Variance: $(${u})^2 \\times ${a} + (${v})^2 \\times ${d} + 2 \\times (${u}) \\times (${v}) \\times (${b}) = ${V}$.`,
        'The matrix holds the variance of every weighted sum of the features. That is what makes it the right description of the spread of a vector.',
      ]);
    }],
    [1800, 90, (r) => {
      const rho = pick(r, [0.7, 0.75, 0.8, 0.85, 0.9]) * pick(r, [-1, 1]), s = Math.sign(rho), q = () => int(r, 10, 26) / 10, a = q(), pts = shuffle(r, [[1.2 + 0.1 * int(r, 0, 4), -s * (1 + 0.1 * int(r, 0, 5))], [a, s * round(a * 0.9, 1)], [round(1 + a / 2, 1), round(s * 0.8 * (1 + a / 2), 1)], [0.1 * int(r, 1, 8), s * 0.1 * int(r, 1, 9)]]).map((p) => p.map((v) => round(v, 1))), D = pts.map(([x, y]) => (x * x - 2 * rho * x * y + y * y) / (1 - rho * rho)), at = D.indexOf(Math.max(...D)), o = asc(D), eu = pts.map(([x, y]) => x * x + y * y);
      if (o[3] < 1.3 * o[2] || eu.indexOf(Math.max(...eu)) === at) return null;
      return fixed(`Two measurements, standardised to mean 0 and SD 1, are jointly Normal with correlation ${P(rho)}. Four new cases arrive. Which lies on the outermost contour of the joint bell, and so is the most unusual?`, L4, at, [
        `Contours are ellipses stretched along the direction where the features ${s > 0 ? 'rise together' : 'move oppositely'}. A case that goes against the correlation is far out even if both of its values are ordinary.`,
        `The squared distance is $(x^2 - 2\\rho xy + y^2)/(1 - \\rho^2)$: ${D.map((v, i) => `${L4[i]} ${P(v, 2)}`).join(', ')}.`,
        `Ordinary distance from the centre would have picked ${L4[eu.indexOf(Math.max(...eu))]}. The covariance matrix measures each direction in its own SDs.`,
      ], table(['Case', 'x', 'y'], pts.map((p, i) => [L4[i], ...p])));
    }],
    [2000, 140, (r) => {
      const a = int(r, 2, 20), d = int(r, 1, 20), b = int(r, 1, Math.floor(Math.sqrt(a * d) * 0.95)) * pick(r, [-1, 1]), R = Math.sqrt((a - d) ** 2 + 4 * b * b), l = (a + d + R) / 2;
      if (a === d || !b || a * d <= b * b) return null;
      return num(`Two features have covariance matrix ${M2(a, b, b, d)}. The variances along its principal directions have sum $${a} + ${d}$ and product $${a} \\times ${d} - ${b < 0 ? `(${b})` : b}^2$. What percentage of the total variance does the first principal component keep (1 decimal place)?`, (100 * l) / (a + d), [
        `The sum is ${a + d} and the product ${a * d - b * b}, so both solve $\\lambda^2 - ${a + d}\\lambda + ${a * d - b * b} = 0$.`,
        `$\\lambda = \\frac{${a + d} \\pm \\sqrt{${(a - d) ** 2 + 4 * b * b}}}{2}$: ${P(l, 3)} and ${P(a + d - l, 3)}.`,
        `Share: $${X(l, 3)}/${a + d} = ${X(l / (a + d), 4)}$.`,
        `The larger variance is above ${Math.max(a, d)}, the best single feature. Turning the axis to follow the cloud always finds at least as much spread as either feature alone.`,
      ], { near: 0.06, unit: '%' });
    }],
  ] },
  { id: 'repeated-fits', name: 'Bias and variance from repeated fits', lesson: '15.1', rungs: [
    [1400, 80, (r) => {
      const n = pick(r, [4, 5]), f = int(r, 10, 60), m = f + int(r, 1, 6) * pick(r, [-1, 1]), e = range(n - 1, () => int(r, -5, 5)), last = -sum(e), x = shuffle(r, [...e, last]).map((v) => m + v), v = sum(x.map((u) => (u - m) ** 2)) / n, [what, unit] = pick(r, WHAT);
      if (Math.abs(last) > 6 || v < 1) return null;
      return nums(`In a simulation the true mean ${what} at one input is ${f} ${unit}. The same kind of model was fitted to ${n} fresh samples, and its predictions there were ${list(x)}. Find the squared bias, and the variance of the predictions (divide by ${n}).`, [['Squared bias', (m - f) ** 2], ['Variance', v, 0.0051]], [
        `The predictions average ${m}, and the truth is ${f}. The bias is ${P(m - f)}, squared ${(m - f) ** 2}.`,
        `Distances from their own average: ${list(x.map((u) => u - m))}. Squared and averaged: $${sum(x.map((u) => (u - m) ** 2))}/${n} = ${X(v, 2)}$.`,
        'Bias compares the average fit with the truth. Variance compares the fits with each other, and needs no truth at all.',
      ]);
    }],
    [1550, 70, (r) => {
      const f = int(r, 20, 80), make = (b, w) => { const s = pick(r, [-1, 1]); return shuffle(r, [-w, -Math.ceil(w / 2), 0, Math.ceil(w / 2), w]).map((v) => f + s * b + v); }, k = int(r, 0, 3), small = [int(r, 0, 1), int(r, 1, 2)], large = [int(r, 5, 9), int(r, 6, 11)], [ba, bb] = k < 2 ? [large[0], small[0]] : [small[0], large[0]], [wa, wb] = k % 2 === 0 ? [large[1], small[1]] : [small[1], large[1]], A = make(ba, wa), B = make(bb, wb), va = sum(A.map((u) => (u - mean(A)) ** 2)) / 5, vb = sum(B.map((u) => (u - mean(B)) ** 2)) / 5, [what] = pick(r, WHAT); if (Math.abs(ba * ba + va - bb * bb - vb) < 0.01) return null;
      return fixed(`Two kinds of model were each fitted to the same five fresh samples. The table shows what they predict for the mean ${what} at one input, where the truth is ${f}. How does A compare with B there?`, ['More bias, more variance', 'More bias, less variance', 'Less bias, more variance', 'Less bias, less variance'], k, [
        `Averages: A ${P(mean(A))}, B ${P(mean(B))}, against the truth, ${f}. A is off by ${ba}, B by ${bb}.`,
        `Spread of the five: A runs from ${Math.min(...A)} to ${Math.max(...A)}, B from ${Math.min(...B)} to ${Math.max(...B)}.`,
        `Bias² plus variance: A $${ba * ba} + ${X(va, 2)}$, B $${bb * bb} + ${X(vb, 2)}$. ${ba * ba + va < bb * bb + vb ? 'A' : 'B'} is closer to the truth on the whole.`,
      ], table(['Sample', 'A', 'B'], A.map((v, i) => [i + 1, v, B[i]])));
    }],
    [1750, 110, (r) => {
      const n = pick(r, [4, 5]), f = int(r, 10, 60), m = f + int(r, 0, 5) * pick(r, [-1, 1]), e = range(n - 1, () => int(r, -5, 5)), last = -sum(e), x = shuffle(r, [...e, last]).map((v) => m + v), v = sum(x.map((u) => (u - m) ** 2)) / n, s = int(r, 1, 6), [what, unit] = pick(r, WHAT);
      if (Math.abs(last) > 6 || v < 1) return null;
      return num(`At one input the true mean ${what} is ${f} ${unit}, and single observations scatter around it with SD ${s}. Fits to ${n} fresh samples predict ${list(x)}. Take these as typical fits. What is the expected squared error when such a fit predicts a new observation there?`, s * s + (m - f) ** 2 + v, [
        `Bias: the fits average ${m}, off by ${P(m - f)}. Squared: ${(m - f) ** 2}.`,
        `Variance of the fits around ${m}: $${sum(x.map((u) => (u - m) ** 2))}/${n} = ${X(v, 2)}$.`,
        `Noise in the new observation: $${s}^2 = ${s * s}$. Total: ${P(s * s + (m - f) ** 2 + v, 2)}.`,
        'The same number comes from averaging the squared distances of the fits from the truth, then adding the noise.',
      ], { near: 0.0051 });
    }],
  ] },
  { id: 'gradient-step', name: 'Stepping downhill', lesson: '15.6', rungs: [
    [1250, 45, (r) => {
      const t = int(r, -40, 60) / 10, g = int(r, 2, 60) * pick(r, [-1, 1]), e = pick(r, [0.01, 0.02, 0.05, 0.1, 0.2]), task = pick(r, TASK);
      return pickOf(r, `A model for ${task} has one parameter, now at $\\theta = ${X(t)}$. The slope of the training loss there is ${P(g)}, and the learning rate is ${e}. Where does one step of gradient descent take $\\theta$?`, P(t - e * g), [P(t + e * g), P(t - g), P(-e * g)], [
        `The step is the learning rate times the slope, taken downhill: $\\theta - \\eta \\times \\text{slope}$.`,
        `$${X(t)} - ${e} \\times ${g < 0 ? `(${g})` : g} = ${X(t - e * g)}$.`,
        `A ${g > 0 ? 'positive' : 'negative'} slope means the loss rises to the ${g > 0 ? 'right, so the step goes left' : 'left, so the step goes right'}.`,
      ]);
    }],
    [1500, 120, (r) => {
      const x = [1, 2, 3, 4], t = int(r, 1, 4), e = x.map(() => int(r, -4, 6)), y = x.map((v, i) => t * v + e[i]), g = x.map((v, i) => -2 * v * e[i]), [i, j] = asc(sample(r, [0, 1, 2, 3], 2)), G = mean(g), b = (g[i] + g[j]) / 2, h = pick(r, [0.01, 0.02, 0.05]);
      if (y.some((v) => v < 0) || G === b || !G || !b) return null;
      return nums(`The model $\\hat y = \\theta x$ with squared loss stands at $\\theta = ${t}$, and the learning rate is ${h}. One example's slope is $-2x(y - \\theta x)$. Where does one step lead if the slope is averaged over all four examples? Where if it is averaged over a minibatch of examples ${i + 1} and ${j + 1}?`, [['All four', t - h * G, 0.0006], ['Minibatch', t - h * b, 0.0006]], [
        `Slopes: ${list(g)}. Average of all four: ${P(G)}. Of the two: ${P(b)}.`,
        `All four: $${t} - ${h} \\times (${X(G)}) = ${X(t - h * G)}$. Minibatch: $${t} - ${h} \\times (${X(b)}) = ${X(t - h * b)}$.`,
        `${G * b < 0 ? 'Here the minibatch even steps the wrong way.' : 'The minibatch steps the right way, but by a different amount.'} Averaged over all possible minibatches the step is the full one. Each costs half as much here, and far less with millions of examples.`,
      ], table(['Example', 'x', 'y'], x.map((v, q) => [q + 1, v, y[q]])));
    }],
    [1650, 70, (r) => {
      const k = int(r, 0, 3), f = pick(r, [[0.2, 0.4, 0.5, 0.6, 0.8], [-0.2, -0.4, -0.5, -0.6, -0.8], [-1], [-1.2, -1.4, -1.5, -2, -3]][k]), c = pick(r, [1, 2, 4, 5, 8, 10, 20]), h = (1 - f) / (2 * c), m = int(r, -9, 20), d = int(r, 1, 9) * pick(r, [-1, 1]);
      if (Math.abs(h * 1e4 - Math.round(h * 1e4)) > 1e-7 || !m) return null;
      return fixed(`The training loss is $${c === 1 ? '' : c}(\\theta ${m < 0 ? '+' : '-'} ${Math.abs(m)})^2$, with slope $${2 * c}(\\theta ${m < 0 ? '+' : '-'} ${Math.abs(m)})$. Gradient descent starts at $\\theta = ${m + d}$ with learning rate ${X(h)}. How do the steps behave?`, ['They close in from one side', 'They jump across the minimum, and close in', 'They jump across, for ever at the same distance', 'They jump across, further away each time'], k, [
        `One step takes the distance from ${P(m)} and multiplies it by $1 - ${X(h)} \\times ${2 * c} = ${X(f)}$.`,
        `From ${P(m + d)} the steps lead to ${P(m + d * f)}, then ${P(m + d * f * f)}.`,
        ['The factor is between 0 and 1: safe, and slower the closer it is to 1.', 'The factor is negative but smaller than 1 in size: each step goes too far, yet the misses shrink.', 'The factor is exactly −1: the steps never settle.', 'The factor is beyond −1: the learning rate is too large, and the loss grows.'][k],
      ]);
    }],
    [1750, 80, (r) => {
      const n = int(r, 5, 90) * 1000, B = pick(r, [8, 16, 32, 64]), h = pick(r, [0.01, 0.02, 0.05, 0.1]), task = pick(r, TASK), k = pick(r, [4, 9, 16]);
      return verdict(r, `A model for ${task} is trained on ${gb(n)} examples with minibatches of ${B} and a fixed learning rate of ${h}. After many steps the parameters jitter around the minimum instead of settling. Which statement is right?`, [
        [`With batches of ${B * k}, the random part of each step would be about ${Math.sqrt(k)} times smaller`, true, `The slope is a sample mean, and its standard error falls like $1/\\sqrt B$. The price is ${k} times the work per step.`],
        ['Letting the learning rate shrink as training goes on would let the path settle', true, 'Small steps at the end average over many minibatches, so their errors cancel. Large steps at the start still cover the ground quickly.'],
        ['At the minimum the full slope is zero, but the slope of a single minibatch usually is not', true, 'So the steps never stop by themselves. Each minibatch has its own idea of where the minimum is.'],
        ['The jitter shows that minibatch slopes are wrong on average, and pull the path to one side', false, 'They are right on average. The jitter is their variance, not a bias.'],
        ['A larger learning rate would damp the jitter, because the path would get to the minimum sooner', false, 'It multiplies every random error in the slope, so the jitter grows.'],
        [`Ten times as many examples, still in batches of ${B}, would remove it`, false, 'The standard error of a minibatch slope depends on the size of the batch, not on the size of the data set.'],
        ['Steps on the full training set would jitter just as much', false, 'With all examples in every step there is no sampling error. The path is smooth.'],
      ], { flip: true });
    }],
    [1900, 110, (r) => {
      const c = pick(r, [1, 2, 3, 4, 5]), h = pick(r, [0.01, 0.02, 0.03, 0.04, 0.05]), f = round(1 - 2 * c * h, 4), d = int(r, 2, 40), e = pick(r, [0.01, 0.02, 0.05, 0.1, 0.2, 0.5]), x = Math.log(e / d) / Math.log(f), k = Math.ceil(x), m = int(r, 1, 30);
      if (Math.abs(x - Math.round(x)) < 0.02 || k > 400) return null;
      return num(`The training loss is $${c === 1 ? '' : c}(\\theta - ${m})^2$. Gradient descent on the full data starts at $\\theta = ${m + d}$ with learning rate ${h}. After how many steps is $\\theta$ first within ${e} of the minimum?`, k, [
        `The slope is $${2 * c}(\\theta - ${m})$, so a step multiplies the distance from ${m} by $1 - ${h} \\times ${2 * c} = ${X(f)}$.`,
        `After $k$ steps it is $${d} \\times ${X(f)}^k$. This must be at most ${e}: $k \\ge \\ln(${X(e / d, 6)})/\\ln ${X(f)} = ${X(x, 2)}$.`,
        `So ${k} steps.`,
        'Each step removes the same share of the distance. Ten times the accuracy costs a fixed number of extra steps, not ten times as many.',
      ]);
    }],
  ] },
  { id: 'which-yardstick', name: 'Choosing the yardstick for a classifier', lesson: '15.18', rungs: [
    [1400, 60, (r) => {
      const [d, cases, pos] = pick(r, DET), a = pick(r, [0.1, 0.2, 0.3, 0.5]), b = pick(r, [20, 30, 40, 60]), c = int(r, 2, 90), k = int(r, 0, 3), n = int(r, 5, 90) * 100;
      const [text, why] = [
        [`will be used in many places, where ${pos} make up anything from ${a}% to ${b}% of ${cases}. One figure should say how well it ranks them, whatever that share is`, 'The ROC curve and its area compare one positive with one negative. How many there are of each does not enter.'],
        [`works where only ${a}% of ${cases} are positive, and every flag costs £${c} to check by hand. You want to see, for each share caught, how many of the flags are worth checking`, 'Checking costs money per flag, and precision is the share of flags that are right. With few positives a false positive rate that looks tiny on the ROC curve can still bury the true flags.'],
        [`gives probabilities, and each is multiplied by £${gb(c * 100)} to decide how much money to set aside`, 'The size of the probability is used, not only the order. So 0.2 must mean one in five, and that is what a reliability diagram shows.'],
        [`has a fixed threshold. Half of the ${cases} are positive, and both kinds of mistake cost £${c}`, 'Decisions are fixed, the classes are balanced and the mistakes cost the same. Then the share of right decisions is what counts.']][k];
      return fixed(`A ${d}, tested on ${gb(n)} ${cases}, ${text}. What should you look at first?`, ['The ROC curve and its area', 'The precision-recall curve', 'A reliability diagram', 'The accuracy'], k, [why, 'Ask what the scores will be used for: ranking in general, a list of flags to check, a probability to calculate with, or plain decisions.']);
    }],
    [1650, 90, (r) => {
      const [d, cases, pos, neg] = pick(r, DET), pi = pick(r, [0.2, 0.5, 1, 2]), t = pick(r, [60, 70, 80, 90]), fa = pick(r, [0.5, 1, 1.5, 2]), fb = fa * pick(r, [2, 3, 4]), v = (f) => (pi * t) / (pi * t + (100 - pi) * f), S = (x, y) => `Precision ${pc(x)} for A, ${pc(y)} for B`;
      return pickOf(r, `In use, ${pos} make up ${pi}% of all ${cases}. At the thresholds chosen, two versions of a ${d} both catch ${t}% of them. A wrongly flags ${P(fa)}% of ${neg}, B ${P(fb)}%. On the ROC curve the two points lie close together. What does the precision-recall curve show there?`, S(v(fa), v(fb)), [S(v(fb), v(fa)), S(1 - fa / 100, 1 - fb / 100), S(t / (t + fa), t / (t + fb))], [
        `Per 10,000 ${cases}: ${P(pi * t)} right flags for each. Wrong flags: ${P((100 - pi) * fa)} for A, ${P((100 - pi) * fb)} for B.`,
        `Precision: A $${X(pi * t)}/${X(pi * t + (100 - pi) * fa)} = ${X(v(fa), 3)}$, B $${X(pi * t)}/${X(pi * t + (100 - pi) * fb)} = ${X(v(fb), 3)}$.`,
        `On the ROC curve they differ by ${P(fb - fa)} points out of 100. For whoever checks the flags, B is much more work. With rare positives, look at precision and recall.`,
      ]);
    }],
  ] },
  { id: 'scale-then-penalise', name: 'Standardise before you penalise', lesson: '15.13', rungs: [
    [1450, 60, (r) => {
      const [f, big, small, c] = pick(r, [['distance to the station', 'km', 'metres', 1000], ['ceiling height', 'metres', 'cm', 100], ['walk to the shops', 'hours', 'minutes', 60], ['area of the plot', 'hectares', 'square metres', 10000], ['age of the building', 'years', 'months', 12]]), down = r() < 0.5, k = int(r, 0, 3), task = pick(r, ['house prices', 'rents', 'repair costs', 'power use']), l = int(r, 1, 99), [from, to] = down ? [big, small] : [small, big], kind = k < 2 ? 'ridge regression' : k === 2 ? 'ridge regression' : 'ordinary least squares', ans = k < 2 ? (down ? 0 : 1) : 2;
      return fixed(`A model for ${task} is fitted to ${gb(10 * int(r, 5, 200))} buildings by ${kind}${k === 3 ? ', with no penalty' : ` with $\\lambda = ${l}$`}. ${k === 2 ? 'Every feature is standardised to SD 1 before the fit. The' : k === 3 ? 'The' : 'The features are used as they come. The'} ${f}, measured in ${from}, is now recorded in ${to}. What happens to how strongly its effect is shrunk?`, ['It is shrunk less', 'It is shrunk more', 'Nothing changes'], ans, k < 2 ? [
        `The numbers get ${gb(c)} times ${down ? 'larger' : 'smaller'}, so the same effect needs a coefficient ${gb(c)} times ${down ? 'smaller' : 'larger'}.`,
        `The penalty looks only at the size of the coefficient. A ${down ? 'small' : 'large'} one is ${down ? 'almost free' : 'very dear'}, so it is shrunk ${down ? 'less' : 'more'}.`,
        'A choice of unit should not decide that. Standardise the features first, and size means the same for each.',
      ] : [
        k === 2 ? 'Dividing by the SD removes the unit: the standardised numbers are the same in both.' : 'Without a penalty the coefficient simply changes by the opposite factor, and the predictions are the same.',
        'Only a penalty on raw coefficients cares about units. That is why features are standardised before ridge or lasso.',
      ]);
    }],
    [1700, 100, (r) => {
      const [f, big, small, c] = pick(r, [['distance to the station', 'km', 'hundreds of metres', 10], ['walk to the shops', 'hours', 'minutes', 60], ['age of the building', 'years', 'months', 12], ['width of the door', 'cm', 'mm', 10], ['length of the garden', 'yards', 'feet', 3], ['ceiling height', 'feet', 'inches', 12]]), S = int(r, 1, 60), l = int(r, 1, 90), k = (s) => (100 * s) / (s + l), task = pick(r, ['house prices', 'rents', 'repair costs', 'power use']);
      return nums(`A model for ${task} has one centred feature, the ${f}. In ${big}, its sum of squares $\\sum x^2$ is ${S}. Ridge with $\\lambda = ${l}$ keeps the share $\\sum x^2/(\\sum x^2 + \\lambda)$ of the least-squares effect. What percentage is kept in ${big}, and in ${small}, where $x$ is ${c} times as large?`, [[cap15(big), k(S), 0.06], [cap15(small), k(S * c * c), 0.06]], [
        `In ${big}: $${S}/(${S} + ${l}) = ${X(k(S) / 100, 4)}$, so ${P(k(S), 1)}%.`,
        `In ${small} the squares are $${c}^2 = ${c * c}$ times as large: $${S * c * c}/(${S * c * c} + ${l}) = ${X(k(S * c * c) / 100, 4)}$, so ${P(k(S * c * c), 1)}%.`,
        'The same data and the same penalty give two different models. Standardising first gives one answer whatever the unit.',
      ]);
    }],
  ] },
  { id: 'points-to-components', name: 'From points to principal components', lesson: '15.19', rungs: [
    [1500, 120, (r) => {
      const n = pick(r, [4, 5]), dev = () => { const e = range(n - 1, () => int(r, -3, 3)); return [...e, -sum(e)]; }, a = dev(), b = shuffle(r, dev()), mx = int(r, 4, 12), my = int(r, 4, 12), S = (u, v) => sum(u.map((x, i) => x * v[i])), s = [S(a, a), S(b, b), S(a, b)];
      if (Math.abs(a.at(-1)) > 4 || Math.max(...b.map(Math.abs)) > 4 || s.some((v) => !v)) return null;
      return nums(`Find the sample covariance matrix of these ${n} points: the two variances and the covariance, each divided by $n - 1 = ${n - 1}$.`, [['Variance of x', s[0] / (n - 1), 0.0051], ['Variance of y', s[1] / (n - 1), 0.0051], ['Covariance', s[2] / (n - 1), 0.0051]], [
        `The means are ${mx} and ${my}. Deviations in x: ${list(a)}. In y: ${list(b)}.`,
        `Sums of squares: ${s[0]} and ${s[1]}. Sum of products: ${P(s[2])}.`,
        `Divided by ${n - 1}: $\\begin{pmatrix} ${X(s[0] / (n - 1), 2)} & ${X(s[2] / (n - 1), 2)} \\\\ ${X(s[2] / (n - 1), 2)} & ${X(s[1] / (n - 1), 2)} \\end{pmatrix}$. The covariance stands in both corners off the diagonal.`,
      ], table(['x', 'y'], a.map((v, i) => [mx + v, my + b[i]])));
    }],
    [1600, 60, (r) => {
      const q = pick(r, [2, 3, 4, 5, 1.5, 2.5]), l2 = int(r, 1, 24), l1 = round(l2 * q * q, 2), c = round((l1 - l2) / 2, 3), a = round((l1 + l2) / 2, 3), s = pick(r, [-1, 1]), [what] = pick(r, WHAT), O = (d, v) => `${P(v)} times as long along ${d}`, D = s > 0 ? ['(1, 1)', '(1, −1)'] : ['(1, −1)', '(1, 1)'];
      return pickOf(r, `Two measurements of ${what} are jointly Normal with covariance matrix ${M2(a, s * c, s * c, a)}. Its eigenvalues are ${P(l1)}, along ${D[0]}, and ${P(l2)}, along ${D[1]}. What shape are the contours of the bell? Compare the two axes of the ellipse.`, O(D[0], q), [O(D[0], q * q), O(D[1], q), O(D[1], q * q)], [
        `An eigenvalue is the variance along its direction. The SDs are $\\sqrt{${X(l1)}}$ and $\\sqrt{${l2}}$.`,
        `A contour reaches equally many SDs each way, so its axes go as the SDs: $\\sqrt{${X(l1)}/${l2}} = ${q}$.`,
        'Lengths go as the square root of the eigenvalues, because variances are in squared units.',
      ]);
    }],
    [1700, 80, (r) => {
      const [u, v, h] = pick(r, [[0.6, 0.8, 1], [0.8, 0.6, 1], [0.6, -0.8, 1], [0.8, -0.6, 1], [0.28, 0.96, 1], [0.96, 0.28, 1]]), mx = int(r, 5, 40), my = int(r, 5, 40), dx = int(r, -9, 9), dy = int(r, -9, 9), t = u * dx + v * dy, [what] = pick(r, WHAT);
      if (!dx || !dy || Math.abs(t) < 0.5) return null;
      return num(`Two measurements of ${what} have means ${mx} and ${my}. The first principal component points along (${u}, ${P(v)}), a direction of length 1. A case has the values (${mx + dx}, ${my + dy}). What is its score on the first component?`, t, [
        `Take away the means: (${P(dx)}, ${P(dy)}).`,
        `Multiply by the direction and add: $${u} \\times ${dx < 0 ? `(${dx})` : dx} + ${v < 0 ? `(${v})` : v} \\times ${dy < 0 ? `(${dy})` : dy} = ${X(t)}$.`,
        'The score is the place of the case along the new axis, counted from the centre of the cloud. It replaces two numbers by one.',
      ], { near: 0.0051 });
    }],
    [1850, 110, (r) => {
      const [u, v] = pick(r, [[0.6, 0.8], [0.8, 0.6], [0.6, -0.8], [0.8, -0.6]]), mx = int(r, 5, 40), my = int(r, 5, 40), dx = int(r, -9, 9), dy = int(r, -9, 9), t = u * dx + v * dy, gap = Math.abs(-v * dx + u * dy), [what] = pick(r, WHAT);
      if (!dx || !dy || Math.abs(t) < 0.5 || gap < 0.3) return null;
      return nums(`Two measurements of ${what} have means ${mx} and ${my}. Each case is stored only as its score on the first principal component, along (${u}, ${P(v)}), a direction of length 1. The case (${mx + dx}, ${my + dy}) is rebuilt from its score. Which point comes out? Give 2 decimal places.`, [['First value', mx + t * u, 0.0061], ['Second value', my + t * v, 0.0061]], [
        `Score: $${u} \\times (${dx}) + (${v}) \\times (${dy}) = ${X(t)}$.`,
        `Go that far from the means along the direction: $${mx} + ${t < 0 ? `(${X(t)})` : X(t)} \\times ${u} = ${X(mx + t * u, 2)}$ and $${my} + ${t < 0 ? `(${X(t)})` : X(t)} \\times (${v}) = ${X(my + t * v, 2)}$.`,
        `This is ${P(gap, 2)} away from the true case. That distance lies along the second component, which was thrown away.`,
      ]);
    }],
    [1950, 120, (r) => {
      const a = int(r, 3, 40), b = int(r, 1, a - 1), s = pick(r, [-1, 1]), k = [[90, 4.61], [95, 5.99], [99, 9.21]][int(r, 0, 2)], [what] = pick(r, WHAT), L = Math.sqrt(k[1] * (a + b)), M = Math.sqrt(k[1] * (a - b));
      return nums(`Two measurements of ${what} are jointly Normal with covariance matrix ${M2(a, s * b, s * b, a)}. The contour that holds ${k[0]}% of cases reaches $\\sqrt{${k[1]}\\,\\lambda}$ from the centre along each eigenvector, where $\\lambda$ is its eigenvalue. Find the longer and the shorter reach, to 2 decimal places.`, [['Longer', L, 0.011], ['Shorter', M, 0.011]], [
        `With equal variances the eigenvectors are $(1, 1)$ and $(1, -1)$, and the eigenvalues are $${a} + ${b} = ${a + b}$ and $${a} - ${b} = ${a - b}$. The larger belongs to $${s > 0 ? '(1, 1)' : '(1, -1)'}$.`,
        `$\\sqrt{${k[1]} \\times ${a + b}} = ${X(L, 2)}$ and $\\sqrt{${k[1]} \\times ${a - b}} = ${X(M, 2)}$.`,
        `${k[1]} is the ${k[0]}% point of the chi-square distribution with 2 degrees of freedom: a squared distance made of two independent squared Normals.`,
      ]);
    }],
  ] },
];
