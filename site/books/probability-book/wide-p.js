// More proofs to put in order, by level and name. `uses` lists for each line the lines it rests on, counted from 1: "- | 1 | 1 | 2 3" says that
// lines 2 and 3 use line 1 and line 4 uses lines 2 and 3. The test has its own list, written from reading the proofs.
import { int, pick, round } from '../kit.js';
import { Q, T, add, tidy, co } from './wide-tools.js';

const tenth = (r, a, b) => int(r, a, b) / 10, cent = (r, a, b) => int(r, a, b) / 100, lb = Math.log2;

export default {
  'forced-by-rules#3': {
    'union-bound': (r) => {
      const a = cent(r, 2, 30), b = cent(r, 2, 30), c = cent(r, 2, 30), s = tidy(a + b + c);
      return { claim: `Events $A$, $B$ and $C$ have probabilities ${a}, ${b} and ${c}. Nothing is known about how they overlap. Then at least one of them happens with probability at most ${s}.`,
        lines: ['Let $B\'$ be the part of $B$ outside $A$, and $C\'$ the part of $C$ outside $A$ and $B$.', '$A$, $B\'$ and $C\'$ exclude each other, and together they are the same event as $A \\cup B \\cup C$.', 'So by the rule for separate events $P(A \\cup B \\cup C) = P(A) + P(B\') + P(C\')$.', `$B'$ is a part of $B$ and $C'$ a part of $C$, so $P(B') \\le ${b}$ and $P(C') \\le ${c}$.`, `Put these two bounds into the sum: $P(A \\cup B \\cup C) \\le ${a} + ${b} + ${c} = ${s}$.`],
        uses: '- | 1 | 2 | 1 | 3 4', steps: ['The bounds for the parts need only the definition of the parts, so that line may stand anywhere between the first and the last.'], d: { a, b, c } };
    },
    'endless-zeros': (r) => {
      const c = tenth(r, 1, 999);
      return { claim: `$P(X = x) = 0$ for every single number $x$. Then with probability 1, $X$ is not a multiple ${c}, ${tidy(2 * c)}, ${tidy(3 * c)}, … of ${c}.`,
        lines: [`Let $A_n$ be the event $X = ${co(c)}n$, for $n = 1, 2, 3, \\ldots$`, 'The events $A_1, A_2, \\ldots$ exclude each other, because $X$ has only one value.', 'Each $A_n$ asks for a single number, so $P(A_n) = 0$.', 'By the rule for endless lists of separate events, one of the $A_n$ happens with probability $0 + 0 + 0 + \\cdots = 0$.', `So with probability 1 none of them happens, and $X$ is not a multiple of ${c}.`],
        uses: '- | 1 | 1 | 2 3 | 4', steps: ['The rule for endless lists needs two things: that the events exclude each other, and what each of them has as its probability.'], d: { c } };
    },
    'part-of': (r) => {
      const a = cent(r, 2, 50), b = tidy(a + cent(r, 1, 48));
      return { claim: `Whenever $A$ happens, $B$ happens too. $P(A) = ${a}$ and $P(B) = ${b}$. Then every event $C$ that lies in $B$ and outside $A$ has probability at most ${tidy(b - a)}.`,
        lines: ['Let $D$ be the part of $B$ outside $A$. Then $A$ and $D$ exclude each other, and together they are $B$.', 'So by the rule for separate events $P(A) + P(D) = P(B)$.', `So $P(D) = ${b} - ${a} = ${tidy(b - a)}$.`, '$C$ is a part of $D$. Let $E$ be the rest of $D$.', 'By the rule for separate events again, $P(C) + P(E) = P(D)$.', `$P(E)$ is not negative, so $P(C) \\le P(D) = ${tidy(b - a)}$.`],
        uses: '- | 1 | 2 | 1 | 4 | 3 5', steps: ['Two chains start from the first line: one finds $P(D)$, the other compares $C$ with $D$.'], d: { a, b } };
    },
  },

  'round-hill#2': {
    'any-direction': (r) => {
      const [a, b, c] = pick(r, [[3, 4, 5], [4, 3, 5], [5, 12, 13], [12, 5, 13], [8, 15, 17], [15, 8, 17], [7, 24, 25], [20, 21, 29]]), v = int(r, 1, 90);
      return { claim: `$X$ and $Y$ are independent and normal with mean 0 and variance ${v}. Then $V = \\frac{${a}X + ${b}Y}{${c}}$ has the same distribution as $X$.`,
        lines: [`The joint density of $X$ and $Y$ is $\\frac{1}{${2 * v}\\pi}e^{-(x^2 + y^2)/${2 * v}}$.`, 'It depends only on the distance from the centre, so turning the plane about the centre changes nothing.', `The point $\\left(\\frac{${a}}{${c}}, \\frac{${b}}{${c}}\\right)$ is at distance 1 from the centre, because $${a}^2 + ${b}^2 = ${c}^2$.`, 'So some turn carries the point $(1, 0)$ to it. $V$ is the first coordinate, measured along the turned axis.', 'So $V$ has the distribution of the first coordinate before the turn, and that is $X$.'],
        uses: '- | 1 | - | 3 | 2 4', steps: ['One thought is about the density, the other about the direction. They meet in the last line.'], d: { a, b, c, v } };
    },
    'squared-radius': (r) => {
      const v = int(r, 1, 40), q0 = int(r, 1, 60);
      return { claim: `$X$ and $Y$ are independent and normal with mean 0 and variance ${v}, and $R$ is the distance of $(X, Y)$ from the centre. Then $P(R^2 > ${q0}) = e^{-${T(Q(q0, 2 * v)).replace(/^\\frac\{(\d+)\}\{(\d+)\}$/, '$1/$2')}}$.`,
        lines: [`The joint density of $X$ and $Y$ is $\\frac{1}{${2 * v}\\pi}e^{-(x^2 + y^2)/${2 * v}}$.`, `In polar coordinates $P(R > a) = \\int_0^{2\\pi}\\int_a^\\infty \\frac{1}{${2 * v}\\pi}e^{-s^2/${2 * v}}\\,s\\,ds\\,d\\theta$.`, `Nothing depends on the angle, so going round gives a factor $2\\pi$, and $\\int_a^\\infty \\frac{s}{${v}}e^{-s^2/${2 * v}}\\,ds$ is left.`, `The integrand is the slope of $-e^{-s^2/${2 * v}}$. So $P(R > a) = e^{-a^2/${2 * v}}$.`, `$R^2 > ${q0}$ means $R > \\sqrt{${q0}}$. Put $a^2 = ${q0}$.`],
        uses: '- | 1 | 2 | 3 | 4', steps: [`So $R^2$ is exponential with mean ${2 * v}.`], d: { v, q: q0 } };
    },
  },

  'spinning-average#3': {
    'cauchy-average': (r) => {
      const c = int(r, 1, 60), n = int(r, 2, 90);
      return { claim: `$X_1, \\ldots, X_{${n}}$ are independent, each with characteristic function $e^{-${co(c)}|t|}$. Then their average has the same distribution as $X_1$.`,
        lines: [`The function of a sum of independent variables is the product of their functions, so the sum has $e^{-${c * n}|t|}$.`, `Dividing any variable by ${n} puts $\\frac{t}{${n}}$ in the place of $t$ in its function.`, `So the average has the function $e^{-${c * n}|t|/${n}} = e^{-${co(c)}|t|}$, just like $X_1$.`, 'A characteristic function belongs to one distribution only. So the two distributions are the same.'],
        uses: '- | - | 1 2 | 3', steps: ['The first two lines are two separate rules, so either can come first.'], d: { c, n } };
    },
    'weak-law': (r) => {
      const m = int(r, 1, 300) * pick(r, [1, -1]), it = m < 0 ? `-${co(-m)}` : co(m);
      return { claim: `$X_1, X_2, \\ldots$ are independent copies of a variable with mean ${m} and characteristic function $\\varphi$. Then $P(|\\bar X_n - (${m})| \\ge \\varepsilon) \\to 0$ for every $\\varepsilon > 0$.`.replace(/\((\d+)\)\|/, '$1|'),
        lines: [`The mean exists, so $\\varphi(u) = 1 + ${it}iu + o(u)$ near 0.`.replace('+ -', '- '), 'The average $\\bar X_n$ has the function $\\varphi\\left(\\frac tn\\right)^n$, because the terms are independent and all are divided by $n$.', `Put $u = \\frac tn$ into the expansion: the function of $\\bar X_n$ is $\\left(1 + \\frac{${it}it}{n} + o\\left(\\frac1n\\right)\\right)^n$.`, `For each fixed $t$ this tends to $e^{${it}it}$, the function of the constant ${m}.`, `By the continuity theorem $\\bar X_n$ tends in distribution to the constant ${m}.`, 'When the limit is a constant, this is convergence in probability, which is the claim.'],
        uses: '- | - | 1 2 | 3 | 4 | 5', steps: ['The expansion speaks of one variable, the power of the average. They are joined in the third line.'], d: { m } };
    },
    'no-difference': (r) => {
      const c = int(r, 1, 400);
      return { claim: `$X$ is ${c} or $-${c}$, each with probability $\\frac12$. Then $X$ is not distributed like $U - U'$ for any two independent variables $U$ and $U'$ with a common distribution.`,
        lines: ['Let $\\varphi$ be the characteristic function of $U$. Then $-U\'$ has the function $\\varphi(-t)$, the complex conjugate of $\\varphi(t)$.', 'By independence $U - U\'$ has the function $\\varphi(t) \\cdot \\overline{\\varphi(t)} = |\\varphi(t)|^2$, which is never negative.', `$X$ has the function $\\frac12e^{${co(c)}it} + \\frac12e^{-${co(c)}it} = \\cos ${co(c)}t$.`, `At $t = ${c === 1 ? '\\pi' : `\\frac{\\pi}{${c}}`}$ this is $-1$.`, 'So the two functions are not the same, and neither are the distributions.'],
        uses: '- | 1 | - | 3 | 2 4', steps: ['One pair of lines is about $U - U\'$, the other about $X$. The last line compares them.'], d: { c } };
    },
  },

  'best-exponential-bound#3': {
    'poisson-tail': (r) => {
      const l = int(r, 1, 40), k = l + int(r, 1, 40);
      return { claim: `$X$ is Poisson with mean ${l}. Then $P(X \\ge ${k}) \\le e^{${k - l}}\\left(\\frac{${l}}{${k}}\\right)^{${k}}$.`,
        lines: [`For any $t > 0$, $X \\ge ${k}$ means the same as $e^{tX} \\ge e^{${k}t}$.`, `So by Markov’s inequality $P(X \\ge ${k}) \\le e^{-${k}t}E[e^{tX}]$.`, `Add up the Poisson probabilities: $E[e^{tX}] = \\sum_j e^{-${l}}\\frac{${l}^j}{j!}e^{tj} = e^{${co(l)}(e^t - 1)}$.`, `Put this into the bound: $P(X \\ge ${k}) \\le e^{${co(l)}(e^t - 1) - ${k}t}$ for every $t > 0$.`, `The exponent is least where $${co(l)}e^t = ${k}$. There $e^{-${k}t} = \\left(\\frac{${l}}{${k}}\\right)^{${k}}$ and $${co(l)}(e^t - 1) = ${k - l}$.`],
        uses: '- | 1 | - | 2 3 | 4', steps: ['The mean of $e^{tX}$ is a separate calculation, so it may stand before or after the use of Markov’s inequality.'], d: { l, k } };
    },
    'two-values': (r) => {
      const c = int(r, 1, 400);
      return { claim: `$X$ is ${c} or $-${c}$, each with probability $\\frac12$. Then $E[e^{tX}] \\le e^{${c * c}t^2/2}$ for every $t$.`,
        lines: [`$E[e^{tX}] = \\frac12\\left(e^{${co(c)}t} + e^{-${co(c)}t}\\right)$. In the two power series the odd terms cancel, and $\\sum_k \\frac{(${co(c)}t)^{2k}}{(2k)!}$ is left.`, '$(2k)! \\ge 2^k\\,k!$, because $(2k)!$ is $k!$ times $k$ further factors, each at least 2.', `So $E[e^{tX}] \\le \\sum_k \\frac{(${co(c)}t)^{2k}}{2^k\\,k!} = \\sum_k \\frac{1}{k!}\\left(\\frac{${c * c}t^2}{2}\\right)^k$.`, `This is the power series of $e^{${c * c}t^2/2}$.`],
        uses: '- | - | 1 2 | 3', steps: ['The inequality for factorials has nothing to do with $X$, so it may come first.'], d: { c } };
    },
    'finitely-often': (r) => {
      const u = cent(r, 5, 95), L = int(r, 2, 30), e = tidy(u * L), x = tidy(2 * u * u);
      return { claim: `The $X_i$ are independent, lie in $[0, ${L}]$ and have mean $\\mu$. Then with probability 1 only finitely many of the averages $\\bar X_n$ are ${e} or more away from $\\mu$.`,
        lines: [`By Hoeffding’s inequality the $n$th average is that far away with probability at most $2e^{-2n \\cdot ${e}^2/${L}^2} = 2e^{-${x}n}$.`, `These bounds form a geometric series with ratio $e^{-${x}} < 1$, so their sum is finite.`, 'Let $N$ count the $n$ with such an average. $E[N]$ is the sum of the probabilities, so it is finite.', 'A variable with a finite mean is infinite only with probability 0. So $N$ is finite with probability 1.'],
        uses: '- | 1 | 2 | 3', steps: ['This is the first Borel-Cantelli lemma, with its short proof written out.'], d: { e, L, x } };
    },
  },

  'close-for-good#3': {
    'never-the-last': (r) => {
      const c = tenth(r, 1, 300);
      return { claim: `$A_1, A_2, \\ldots$ are independent events with $P(A_n) = \\frac{${c}}{n + ${c}}$. Then with probability 1 infinitely many of them happen.`,
        lines: ['Fix a number $N$. By independence, none of $A_N, \\ldots, A_M$ happens with probability $(1 - P(A_N)) \\cdots (1 - P(A_M))$.', 'For every number $x$, $1 - x \\le e^{-x}$.', 'So that probability is at most $e^{-(P(A_N) + \\cdots + P(A_M))}$.', `As $M$ grows, the sum in the exponent grows without limit, like $\\sum \\frac{${c}}{n}$. So the chance that no event happens from $N$ on is 0.`, 'There are countably many numbers $N$. So with probability 1 there is none after which nothing happens.'],
        uses: '- | - | 1 2 | 3 | 4', steps: ['The inequality for $e^{-x}$ is a fact by itself, so it may stand first or second.'], d: { c } };
    },
    'last-over-n': (r) => {
      const m = tenth(r, 1, 900);
      return { claim: `$X_1, X_2, \\ldots$ are independent copies of a variable with mean ${m}. Then with probability 1, $\\frac{X_n}{n} \\to 0$.`,
        lines: [`By the strong law, with probability 1 $\\bar X_n \\to ${m}$.`, `Along the same outcomes $\\bar X_{n-1} \\to ${m}$ as well, because it is the same sequence, one place later.`, 'The last term is a difference of two totals: $X_n = n\\bar X_n - (n - 1)\\bar X_{n-1}$.', 'Divide by $n$: $\\frac{X_n}{n} = \\bar X_n - \\left(1 - \\frac1n\\right)\\bar X_{n-1}$.', `So with probability 1, $\\frac{X_n}{n} \\to ${m} - 1 \\cdot ${m} = 0$.`],
        uses: '- | 1 | - | 3 | 2 4', steps: ['Two lines are about limits and two are plain algebra. The last line puts them together.'], d: { m } };
    },
    'share-below': (r) => {
      const x = int(r, 1, 90), p = cent(r, 5, 95);
      return { claim: `$X_1, X_2, \\ldots$ are independent copies of $X$, and $P(X \\le ${x}) = ${p}$. Then with probability 1 the share of the first $n$ values that are at most ${x} tends to ${p}.`,
        lines: [`Let $I_i$ be 1 if $X_i \\le ${x}$, and 0 if not.`, `The $I_i$ are independent copies of each other, with mean $P(X \\le ${x}) = ${p}$.`, `The share of the first $n$ values that are at most ${x} is the average of $I_1, \\ldots, I_n$.`, `By the strong law, this average tends to ${p} with probability 1.`],
        uses: '- | 1 | 1 | 2 3', steps: ['So no variance of $X$ is needed, and not even a mean: the $I_i$ always have both.'], d: { x, p } };
    },
  },

  'where-it-settles#3': {
    'urn-share': (r) => {
      const c = int(r, 1, 40), d = int(r, 1, 40), N = c + d;
      return { claim: `An urn holds ${c} red and ${d} blue balls. Again and again a ball is drawn at random and put back with one more of its colour. Then the share of red tends to a limit with probability 1, and this limit has mean $${T(Q(c, N))}$.`,
        lines: ['Suppose that $R$ of the $N$ balls are red. Then the next ball is red with probability $\\frac RN$.', 'So after it there are $R + \\frac RN = \\frac{R(N + 1)}{N}$ red balls on average.', 'There are then $N + 1$ balls, so the expected share is $\\frac RN$ again. The share is a martingale.', 'It stays between 0 and 1, and such a martingale tends to a limit with probability 1.', `All values lie between 0 and 1, so the mean of the limit is the limit of the means. These all are the share at the start, $${T(Q(c, N))}$.`],
        uses: '- | 1 | 2 | 3 | 4', steps: ['The limit itself is random: each run settles at a share of its own.'], d: { c, d } };
    },
    'wald': (r) => {
      const n = int(r, 3, 60), j = int(r, 1, n);
      return { claim: `A fair die with ${n} faces is rolled until it shows ${j} for the first time. Then the results, with the last one, add up to $${T(Q(n * (n + 1), 2))}$ on average.`,
        lines: [`Let $S_k$ be the total after $k$ rolls. One roll has mean $${T(Q(n + 1, 2))}$, so $S_k - ${T(Q(n + 1, 2))}k$ is a martingale.`, `Let $T$ be the number of rolls. It is a stopping time, and $\\min(T, k)$ is a bounded one.`, `So optional stopping gives $E[S_{\\min(T, k)}] = ${T(Q(n + 1, 2))}\\,E[\\min(T, k)]$ for every $k$.`, `$T$ has mean ${n}, because each roll shows ${j} with probability $\\frac{1}{${n}}$.`, `As $k$ grows, both sides grow to $E[S_T]$ and $${T(Q(n + 1, 2))}\\,E[T] = ${T(Q(n + 1, 2))} \\cdot ${n} = ${T(Q(n * (n + 1), 2))}$.`],
        uses: '- | - | 1 2 | 2 | 3 4', steps: ['The mean of $T$ is found by itself. It is used only when $k$ has gone to infinity.'], d: { n, j } };
    },
  },

  'where-it-settles#4': {
    'broke-is-broke': (r) => {
      const a = int(r, 1, 90), k = int(r, 1, 60), n = k + int(r, 1, 90);
      return { claim: `$M_0, M_1, M_2, \\ldots$ is a martingale that is never negative, with $M_0 = ${a}$. Suppose that $M_{${k}} = 0$ with positive probability. Then in nearly every such case $M_{${n}} = 0$ too.`,
        lines: [`Let $A$ be the event $M_{${k}} = 0$. At time ${k} one knows whether it has happened.`, `So the martingale rule may be used over $A$: $E[M_{${n}}\\mathbf 1_A] = E[M_{${k}}\\mathbf 1_A]$.`, `On $A$ the value $M_{${k}}$ is 0, so both sides are 0.`, `$M_{${n}}\\mathbf 1_A$ is never negative, because the martingale is not.`, `A variable that is never negative and has mean 0 is 0 with probability 1. So $M_{${n}} = 0$ on $A$, except with probability 0.`],
        uses: '- | 1 | 2 | 1 | 3 4', steps: ['The last line needs two things of the same variable: its mean and its sign.'], d: { a, k, n } };
    },
    'squares-add': (r) => {
      const a = int(r, 1, 60), n = int(r, 3, 90), v = int(r, 1, 30);
      return { claim: `$M_0, M_1, \\ldots, M_{${n}}$ is a martingale with $M_0 = ${a}$. Each step $D_k = M_k - M_{k-1}$ has $E[D_k^2] = ${v}$. Then $M_{${n}}$ has variance ${n * v}, although the steps may depend on each other.`,
        lines: [`$M_{${n}} - ${a} = D_1 + \\cdots + D_{${n}}$, and its mean is 0, as each step has mean 0.`, `So the variance of $M_{${n}}$ is the mean of $(D_1 + \\cdots + D_{${n}})^2$: all $E[D_k^2]$ and all $2E[D_jD_k]$ with $j < k$.`, 'Take $j < k$. When $D_j$ is known, $D_k$ still has mean 0, because the martingale is fair given the past.', 'So $E[D_jD_k \\mid \\text{past}] = D_j \\cdot 0 = 0$, and $E[D_jD_k] = 0$.', `Only the squares are left: $${n} \\cdot ${v} = ${n * v}$.`],
        uses: '- | 1 | - | 3 | 2 4', steps: ['Being fair given the past is weaker than independence, but it is enough for variances to add.'], d: { a, n, v } };
    },
  },

  'information-kept#3': {
    'nothing-more': (r) => {
      const n = int(r, 2, 40), s = int(r, 2, 90);
      return { claim: `$X_1, \\ldots, X_{${n}}$ are independent Poisson counts with mean $\\lambda$. If their total is known to be ${s}, the single counts say nothing more about $\\lambda$.`,
        lines: [`A list $x_1, \\ldots, x_{${n}}$ with total ${s} has probability $\\prod e^{-\\lambda}\\frac{\\lambda^{x_i}}{x_i!} = \\frac{e^{-${n}\\lambda}\\lambda^{${s}}}{x_1! \\cdots x_{${n}}!}$.`, `The total is Poisson with mean $${n}\\lambda$, so it is ${s} with probability $e^{-${n}\\lambda}\\frac{(${n}\\lambda)^{${s}}}{${s}!}$.`, `Divide: given the total, the list has probability $\\frac{${s}!}{x_1! \\cdots x_{${n}}!\\,${n}^{${s}}}$.`, 'There is no $\\lambda$ in this. So however large $\\lambda$ is, a known total leaves the same chances for the single counts.'],
        uses: '- | - | 1 2 | 3', steps: ['A conditional probability is a quotient, so its top and its bottom can be found in either order.'], d: { n, s } };
    },
    'averaging-helps': (r) => {
      const v = int(r, 2, 300);
      return { claim: `$T$ is an unbiased estimator of $\\theta$ with variance ${v}, and $S$ is a sufficient statistic. Then $T^* = E[T \\mid S]$ is an unbiased estimator too, with variance at most ${v}.`,
        lines: ['Given $S$, the distribution of the data does not contain $\\theta$. So $T^*$ can be worked out without knowing $\\theta$.', 'So it is an estimator, and by the tower rule it is unbiased: $E[T^*] = E[E[T \\mid S]] = E[T] = \\theta$.', '$\\operatorname{Var}(T) = E[\\operatorname{Var}(T \\mid S)] + \\operatorname{Var}(E[T \\mid S])$, the rule of total variance.', `The first part is not negative, so $\\operatorname{Var}(T^*) \\le \\operatorname{Var}(T) = ${v}$.`, `So $T^*$ is an unbiased estimator, and its variance is at most ${v}.`],
        uses: '- | 1 | - | 3 | 2 4', steps: ['That it is an estimator at all needs sufficiency. That its variance is no larger needs only total variance.'], d: { v } };
    },
    'information-adds': (r) => {
      const n = int(r, 2, 400), I = tenth(r, 1, 90);
      return { claim: `One observation carries the information $I(\\theta) = ${I}$. Then ${n} independent observations carry the information ${tidy(n * I)}.`,
        lines: [`The likelihood of ${n} independent observations is the product of the single ones. So the log-likelihood is a sum of ${n} terms.`, `Take the slope in $\\theta$: the score is $U = U_1 + \\cdots + U_{${n}}$, one part for each observation.`, `The parts are independent, because the observations are. So $\\operatorname{Var}(U) = \\operatorname{Var}(U_1) + \\cdots + \\operatorname{Var}(U_{${n}})$.`, `Each part has variance ${I}, the information of one observation. So $\\operatorname{Var}(U) = ${n} \\cdot ${I} = ${tidy(n * I)}$.`],
        uses: '- | 1 | 2 | 3', steps: ['Product, sum, slope, variance: each step rests on the one before.'], d: { n, I } };
    },
  },

  'bias-that-pays#3': {
    'variance-and-bias': (r) => {
      const th = int(r, 1, 60), m = th + int(r, 1, 9) * pick(r, [1, -1]), v = int(r, 1, 60); if (m < 1) return null;
      return { claim: `The true value is ${th}. An estimator $T$ has mean ${m} and variance ${v}. Then its mean squared error is ${v + (m - th) ** 2}.`,
        lines: [`Split the error: $T - ${th} = (T - ${m}) + (${m} - ${th})$.`, `Square it: $(T - ${m})^2 + 2(T - ${m})(${m} - ${th}) + (${m} - ${th})^2$.`, `In the mean the middle part vanishes, because ${m} is the mean of $T$ and the other factor is a fixed number.`, `What is left is $\\operatorname{Var}(T) + (${m} - ${th})^2 = ${v} + ${(m - th) ** 2} = ${v + (m - th) ** 2}$.`],
        uses: '- | 1 | 2 | 3', steps: ['Variance plus squared bias, for every estimator.'], d: { th, m, v } };
    },
    'largest-of-all': (r) => {
      const n = int(r, 2, 400);
      return { claim: `$M$ is the largest of ${n} independent observations, uniform between 0 and $\\theta$. Then $\\frac{${n + 1}}{${n}}M$ is an unbiased estimator of $\\theta$.`,
        lines: [`$M \\le x$ happens when all ${n} observations are at most $x$, so $P(M \\le x) = \\left(\\frac{x}{\\theta}\\right)^{${n}}$ for $0 \\le x \\le \\theta$.`, `So $P(M > x) = 1 - \\left(\\frac{x}{\\theta}\\right)^{${n}}$ there, and 0 beyond $\\theta$.`, 'For a variable that is never negative, the mean is the integral of $P(M > x)$ from 0 on.', `So $E[M] = \\int_0^\\theta \\left(1 - \\left(\\frac{x}{\\theta}\\right)^{${n}}\\right)dx = \\theta - \\frac{\\theta}{${n + 1}} = \\frac{${n}}{${n + 1}}\\theta$.`, `Multiply by $\\frac{${n + 1}}{${n}}$, and the mean is $\\theta$.`],
        uses: '- | 1 | - | 2 3 | 4', steps: ['The rule for the mean of a variable that is never negative is general, so it may come first.'], d: { n } };
    },
    'never-enough': (r) => {
      const k = int(r, 2, 12), s = int(r, 1, 60);
      return { claim: `Each object has its own unknown weight and is weighed ${k} times, with independent normal errors of variance ${s}. As more and more objects are weighed, the maximum likelihood estimate of this variance tends to $${T(Q((k - 1) * s, k))}$, not to ${s}.`,
        lines: [`The most likely weight of an object is the average of its ${k} readings.`, `So the most likely variance is the average of $\\frac{1}{${k}}\\sum_j (X_{ij} - \\bar X_i)^2$ over all objects $i$.`, `For one object the ${k} squared distances from their own average add up to $${k - 1} \\cdot ${s}$ in the mean, whatever its weight is.`, `So each object’s term has mean $\\frac{${k - 1}}{${k}} \\cdot ${s} = ${T(Q((k - 1) * s, k))}$.`, 'The terms are independent copies, so by the law of large numbers their average tends to this mean.'],
        uses: '- | 1 | - | 2 3 | 4', steps: ['Every new object brings a new unknown, so the errors in the weights never die out. This is the example of Neyman and Scott.'], d: { k, s } };
    },
  },

  'built-to-detect#3': {
    'uniform-p': (r) => {
      const a = tenth(r, 1, 200);
      return { claim: `Under $H_0$ the statistic $T$ has a continuous distribution function $F$. Large values speak against $H_0$, so the p-value is $p = 1 - F(T)$. Then under $H_0$ the p-value is ${a}% or less with probability ${a}%.`,
        lines: [`$p \\le ${tidy(a / 100)}$ means the same as $F(T) \\ge ${tidy(1 - a / 100)}$.`, 'Because $F$ is continuous, $F(T)$ is uniform between 0 and 1 under $H_0$.', `A uniform number is at least ${tidy(1 - a / 100)} with probability ${tidy(a / 100)}, so $F(T)$ is.`, `So under $H_0$ the event $p \\le ${tidy(a / 100)}$ has probability ${tidy(a / 100)}, which is ${a}%.`],
        uses: '- | - | 2 | 1 3', steps: ['Rewriting the event and finding the distribution are two separate tasks.'], d: { a } };
    },
    'one-test-for-all': (r) => {
      const n = int(r, 4, 200), v = int(r, 1, 60), cut = round(1.645 * Math.sqrt(v / n), 3);
      return { claim: `${n} independent normal readings have variance ${v}. To test “the mean is 0” at 5% against a mean $m > 0$, the test that rejects when $\\bar x \\ge ${cut}$ has the most power, for every $m > 0$ at once.`,
        lines: [`Fix some $m > 0$. The likelihood ratio of $m$ to 0 is $e^{${n}m\\bar x/${v} - ${n}m^2/${2 * v}}$.`, 'For $m > 0$ it grows with $\\bar x$. So “the ratio is at least $c$” is the same as “$\\bar x$ is at least $k$”, for some $k$.', `If the mean is 0, $\\bar x$ has standard deviation $\\sqrt{\\frac{${v}}{${n}}}$, so “$\\bar x$ is at least $k$” has level 5% for $k = 1.645\\sqrt{\\frac{${v}}{${n}}} \\approx ${cut}$.`, `So the test with the largest ratios at level 5% is “$\\bar x \\ge ${cut}$”, and by the Neyman-Pearson lemma it has the most power against this $m$.`, 'This rule does not contain $m$. So it is the best one against every $m > 0$.'],
        uses: '- | 1 | - | 2 3 | 4', steps: ['The number where the test begins to reject comes from $H_0$ alone, so that line does not need the ratio.'], d: { n, v, cut } };
    },
    'better-than-a-coin': (r) => {
      const a = tenth(r, 1, 200), n = int(r, 5, 300);
      return { claim: `Of all tests with level ${a}% that decide between $H_0$ and $H_1$ from ${n} readings, take the one with the most power. Its power is at least ${a}%.`,
        lines: [`Take a rival that does not look at the readings: it rejects $H_0$ by a random number, with probability ${a}%.`, `Under $H_0$ the rival rejects with probability ${a}%, so it is one of the tests with level ${a}%.`, `Under $H_1$ the rival also rejects with probability ${a}%, so its power is ${a}%.`, `The best test has at least the power of each test with level ${a}%, so at least ${a}%.`],
        uses: '- | 1 | 1 | 2 3', steps: ['A bound is often found by comparing with something very simple.'], d: { a, n } };
    },
  },

  'price-of-a-wrong-model#4': {
    'flat-is-largest': (r) => {
      const n = int(r, 3, 900);
      return { claim: `No distribution $p$ on ${n} values has a larger entropy than $\\log_2 ${n} \\approx ${round(lb(n), 3)}$ bits, and the uniform one reaches it.`,
        lines: [`Let $q$ be uniform: $q(k) = \\frac{1}{${n}}$. Then $-\\sum p(k)\\log_2 q(k) = \\log_2 ${n}$ for every $p$, as the $p(k)$ add up to 1.`, 'For any two distributions $D(p \\,\\|\\, q) = -\\sum p(k)\\log_2 q(k) - H(p)$, by the definition of a divergence.', `So $D(p \\,\\|\\, q) = \\log_2 ${n} - H(p)$.`, `A divergence is never negative, so $H(p) \\le \\log_2 ${n}$.`, 'It is 0 exactly when $p = q$, so the uniform distribution reaches the bound.'],
        uses: '- | - | 1 2 | 3 | 3', steps: ['The last two lines both read off something from the same equation, so either can come first.'], d: { n } };
    },
    'knowing-helps': (r) => {
      const h = tenth(r, 5, 90), n = Math.ceil(2 ** h) + int(r, 0, 40);
      return { claim: `$X$ has ${n} possible values and entropy ${h} bits. Whatever $Y$ is, $H(X \\mid Y) \\le ${h}$ bits.`,
        lines: ['Let $I = \\sum p(x, y)\\log_2\\frac{p(x, y)}{p(x)p(y)}$.', 'The products $p(x)p(y)$ add up to 1, so they form a distribution of pairs, and $I$ is a divergence between two distributions.', 'So $I \\ge 0$.', 'Write $\\frac{p(x, y)}{p(y)} = p(x \\mid y)$ in the logarithm: $I = H(X) - H(X \\mid Y)$.', `So $H(X \\mid Y) = H(X) - I \\le H(X) = ${h}$ bits.`],
        uses: '- | 1 | 2 | 1 | 3 4', steps: ['The number $I$ is read in two ways: as a divergence and as a difference of entropies.'], d: { h, n } };
    },
    'no-shorter-code': (r) => {
      const w = pick(r, [[1, 2, 3, 3], [2, 2, 2, 3, 3], [1, 3, 3, 3], [2, 2, 3, 3, 3], [1, 2, 4, 4, 4], [2, 2, 2, 2]]), h = tenth(r, 5, Math.floor(10 * lb(w.length)) - 1), n = w.length;
      return { claim: `${n} messages have the probabilities $p(k)$, and their entropy is ${h} bits. A code gives them words of ${w.join(', ')} bits, and no word begins another. Then the mean length is at least ${h} bits.`,
        lines: ['Let $l_k$ be the length of word $k$, and $Z = \\sum 2^{-l_k}$. No word begins another, so $Z \\le 1$ by Kraft’s inequality.', 'The numbers $q(k) = 2^{-l_k}/Z$ form a distribution, and $l_k = -\\log_2 q(k) - \\log_2 Z$.', 'As $\\log_2 Z \\le 0$, this gives $l_k \\ge -\\log_2 q(k)$.', 'So the mean length is at least $-\\sum p(k)\\log_2 q(k) = H(p) + D(p \\,\\|\\, q)$.', `A divergence is never negative, so the mean length is at least $H(p) = ${h}$ bits.`],
        uses: '- | 1 | 2 | 3 | 4', steps: ['The code is treated as a model, and a model that is wrong costs extra bits.'], d: { h, w } };
    },
  },

  'hidden-groups#3': {
    'no-highest-point': (r) => {
      const n = int(r, 3, 400), m = tenth(r, 1, 90), w = cent(r, 20, 80);
      return { claim: `${n} different points are fitted by a mixture of two bells with weights ${w} and ${tidy(1 - w)}, with free means and variances. One of the points is ${m}. Then the likelihood has no largest value.`,
        lines: [`Put the mean of the first bell on the point ${m}, and give it the standard deviation $s$. Leave the second bell as it is, with standard deviation 1.`, `At ${m} the first bell alone gives a density of at least $\\frac{${w}}{s\\sqrt{2\\pi}}$, which grows without limit as $s \\to 0$.`, `At each of the other ${n - 1} points the second bell gives a density above some fixed positive number, whatever $s$ is.`, `The likelihood is the product of the ${n} densities, so it grows without limit as $s \\to 0$.`, 'So no choice of the means and variances is the most likely one.'],
        uses: '- | 1 | 1 | 2 3 | 4', steps: ['A bell that shrinks onto a single point is a useless model, and yet maximum likelihood runs after it. A lower limit for $s$ or a prior prevents this.'], d: { n, m, w } };
    },
    'weighted-average': (r) => {
      const n = int(r, 3, 600), s = int(r, 1, 30);
      return { claim: `${n} points $x_i$ have fixed weights $w_i > 0$ for one group. Then $-\\sum w_i\\frac{(x_i - \\mu)^2}{${2 * s}}$ is largest when $\\mu$ is the weighted average of the points.`,
        lines: ['Call this function $g(\\mu)$. All $w_i$ are positive, so it is a parabola in $\\mu$ that opens downwards.', 'So it has one highest point, and that is where its slope is 0.', `The slope is $g'(\\mu) = \\sum w_i\\frac{x_i - \\mu}{${s}}$.`, 'It is 0 when $\\sum w_ix_i = \\mu\\sum w_i$, so for $\\mu = \\frac{\\sum w_ix_i}{\\sum w_i}$.', 'So the highest point is at the weighted average.'],
        uses: '- | 1 | 1 | 3 | 2 4', steps: ['One pair of lines shows where to look for the top, the other finds the place.'], d: { n, s } };
    },
  },

  'best-allowed-guess#2': {
    'shared-out': (r) => {
      const m = int(r, 1, 60), a = int(r, 1, 90), b = int(r, 1, 90);
      return { claim: `$Z = E[Y \\mid \\mathcal G]$, and $Y$ has mean ${m}. The conditional variance of $Y$ given $\\mathcal G$ is ${a} on average, and $Z$ has variance ${b}. Then $Y$ has variance ${a + b}.`,
        lines: ['Given $\\mathcal G$, a variance is a mean square less a squared mean: $\\operatorname{Var}(Y \\mid \\mathcal G) = E[Y^2 \\mid \\mathcal G] - Z^2$.', `Average over everything: $${a} = E[Y^2] - E[Z^2]$.`, `$Z$ has the same mean as $Y$, so $E[Z] = ${m}$.`, `So $E[Z^2] = ${b} + ${m}^2$.`, `Put this in: $E[Y^2] = ${a} + ${b} + ${m}^2$, so $\\operatorname{Var}(Y) = ${a} + ${b} = ${a + b}$.`],
        uses: '- | 1 | - | 3 | 2 4', steps: ['One pair of lines works inside the slices, the other with the slice means.'], d: { m, a, b } };
    },
    'earlier-times-later': (r) => {
      const c = int(r, 2, 400);
      return { claim: `$Z_1 = E[Y \\mid \\mathcal F_1]$ and $Z_2 = E[Y \\mid \\mathcal F_2]$, where everything in $\\mathcal F_1$ is in $\\mathcal F_2$. If $E[Z_1^2] = ${c}$, then $E[Z_1Z_2] = ${c}$ as well.`,
        lines: ['$Z_1$ is known to $\\mathcal F_1$, so $E[Z_1Z_2 \\mid \\mathcal F_1] = Z_1 \\cdot E[Z_2 \\mid \\mathcal F_1]$.', 'By the tower rule $E[Z_2 \\mid \\mathcal F_1] = E[Y \\mid \\mathcal F_1] = Z_1$, because $\\mathcal F_1$ knows less.', 'So $E[Z_1Z_2 \\mid \\mathcal F_1] = Z_1^2$.', `Take the mean of both sides: $E[Z_1Z_2] = E[Z_1^2] = ${c}$.`],
        uses: '- | - | 1 2 | 3', steps: ['Two rules are used, one for what is known and one for less knowledge. Neither needs the other.'], d: { c } };
    },
  },

  'best-allowed-guess#4': {
    'smaller-in-size': (r) => {
      const c = int(r, 1, 900);
      return { claim: `$Z = E[Y \\mid \\mathcal G]$, and $E|Y| = ${c}$. Then $E|Z| \\le ${c}$.`,
        lines: ['On every outcome $-|Y| \\le Y \\le |Y|$.', 'Conditional means keep an order, so $-E[|Y| \\mid \\mathcal G] \\le Z \\le E[|Y| \\mid \\mathcal G]$.', 'So $|Z| \\le E[|Y| \\mid \\mathcal G]$, and the same holds for the means of the two sides.', `By the tower rule the mean of $E[|Y| \\mid \\mathcal G]$ is $E|Y| = ${c}$.`, `So $E|Z| \\le ${c}$.`],
        uses: '- | 1 | 2 | - | 3 4', steps: ['The tower rule for $|Y|$ is a fact by itself, so its line may stand anywhere before the last.'], d: { c } };
    },
    'keeps-a-floor': (r) => {
      const c = int(r, 1, 300), e = cent(r, 1, 90);
      return { claim: `$Y \\ge ${c}$ always, and $Z = E[Y \\mid \\mathcal G]$. Then $Z \\le ${tidy(c - e)}$ happens only with probability 0.`,
        lines: [`Let $A$ be the event $Z \\le ${tidy(c - e)}$. $Z$ is computed from $\\mathcal G$, so $A$ is an event of $\\mathcal G$.`, 'So by the averaging test for $Z$, $E[Z\\mathbf 1_A] = E[Y\\mathbf 1_A]$.', `On $A$ the variable $Z$ is at most ${tidy(c - e)}, so $E[Z\\mathbf 1_A] \\le ${tidy(c - e)}\\,P(A)$.`, `$Y$ is at least ${c} on $A$ as everywhere, so $E[Y\\mathbf 1_A] \\ge ${c}\\,P(A)$.`, `So $${c}\\,P(A) \\le ${tidy(c - e)}\\,P(A)$, and that is possible only if $P(A) = 0$.`],
        uses: '- | 1 | 1 | 1 | 2 3 4', steps: ['Three lines each say something about the event $A$. The last one puts them against each other.'], d: { c, e } };
    },
    'nothing-to-learn': (r) => {
      const m = int(r, 1, 900);
      return { claim: `$Y$ has mean ${m} and is independent of everything in $\\mathcal G$. Then $E[Y \\mid \\mathcal G]$ is the constant ${m}.`,
        lines: [`The constant ${m} can be computed from $\\mathcal G$, as it needs no knowledge at all.`, 'Take any event $A$ in $\\mathcal G$. $Y$ is independent of $\\mathbf 1_A$, so $E[Y\\mathbf 1_A] = E[Y]\\,P(A)$.', `This is $${m}\\,P(A)$, which is also the mean of $${m} \\cdot \\mathbf 1_A$. So over $A$ the constant and $Y$ have the same mean.`, `So the constant ${m} passes both tests for a conditional mean, and only one variable does, up to probability 0.`],
        uses: '- | - | 2 | 1 3', steps: ['There are two tests: computed from $\\mathcal G$, and right means over its events. They can be checked in either order.'], d: { m } };
    },
  },

  'waits-that-age#3': {
    'growing-risk': (r) => {
      const c = tenth(r, 1, 90), t = int(r, 2, 9);
      return { claim: `A part of age $t$ fails with rate $h(t) = ${tidy(2 * c)}t$. Then it lives longer than ${t} with probability $e^{-${tidy(c * t * t)}}$.`,
        lines: ['Let $G(t)$ be the chance to live longer than $t$. The density of the lifetime is $-G\'(t)$, and $G(0) = 1$.', 'The failure rate is the density over the chance to be still alive: $h(t) = -\\frac{G\'(t)}{G(t)}$.', 'That is the slope of $-\\ln G(t)$.', `So $-\\ln G(t) = \\int_0^t ${tidy(2 * c)}s\\,ds = ${co(c)}t^2$, as $-\\ln G(0) = 0$.`, `So $G(t) = e^{-${co(c)}t^2}$, and $G(${t}) = e^{-${c} \\cdot ${t * t}} = e^{-${tidy(c * t * t)}}$.`],
        uses: '- | 1 | 2 | 3 | 4', steps: ['A constant rate would give the exponential distribution in the same way.'], d: { c, t } };
    },
    'first-of-several': (r) => {
      const a = tenth(r, 1, 60), b = tenth(r, 1, 60), c = tenth(r, 1, 60), s = tidy(a + b + c);
      return { claim: `Three parts fail independently after exponential times with rates ${a}, ${b} and ${c}. The first failure among them comes after an exponential time with rate ${s}.`,
        lines: ['The first failure comes later than $t$ exactly when all three parts live longer than $t$.', `Each part lives longer than $t$ with probability $e^{-${co(a)}t}$, $e^{-${co(b)}t}$ and $e^{-${co(c)}t}$.`, `The parts are independent, so all three live longer than $t$ with probability $e^{-${co(a)}t}e^{-${co(b)}t}e^{-${co(c)}t} = e^{-${co(s)}t}$.`, `So the first failure comes later than $t$ with probability $e^{-${co(s)}t}$, for every $t \\ge 0$. That is the exponential distribution with rate ${s}.`],
        uses: '- | - | 2 | 1 3', steps: ['Turning the first failure into “all live” and finding the single chances are two separate tasks.'], d: { a, b, c } };
    },
  },

  'best-guess#2': {
    'best-line': (r) => {
      const vx = int(r, 2, 9), c = int(r, 2, 12), left = int(r, 1, 30), vy = add(Q(c * c, vx), left), mx = int(r, 1, 20), my = int(r, 1, 40);
      return { claim: `$X$ and $Y$ have means ${mx} and ${my}, variances ${vx} and $${T(vy)}$, and covariance ${c}. Then no guess $a + bX$ for $Y$ has a mean squared error below ${left}.`,
        lines: [`Fix the slope $b$. The error $Y - a - bX$ has variance $${T(vy)} - ${co(2 * c)}b + ${co(vx)}b^2$, whatever $a$ is.`, 'A mean square is the variance plus the square of the mean, so it is at least the variance.', `So the mean squared error of $a + bX$ is at least $${T(vy)} - ${co(2 * c)}b + ${co(vx)}b^2$.`, `This parabola in $b$ is lowest at $b = ${T(Q(c, vx))}$.`, `There it is $${T(vy)} - \\frac{${c}^2}{${vx}} = ${left}$.`],
        uses: '- | - | 1 2 | 1 | 3 4', steps: [`The bound is reached by $b = ${T(Q(c, vx))}$ and the $a$ that makes the mean of the error 0.`], d: { vx, c, left, vy: vy[0] / vy[1] } };
    },
  },

  'sorted-samples#3': {
    'smallest-by-areas': (r) => {
      const n = int(r, 2, 40), L = int(r, 2, 60);
      return { claim: `$M$ is the smallest of ${n} independent numbers, uniform between 0 and ${L}. Then $E[M] = ${T(Q(L, n + 1))}$.`,
        lines: [`$M > x$ happens when all ${n} numbers are above $x$. So $P(M > x) = \\left(1 - \\frac{x}{${L}}\\right)^{${n}}$ for $0 \\le x \\le ${L}$.`, 'For a variable that is never negative, the mean is the area under $P(M > x)$.', `So $E[M] = \\int_0^{${L}} \\left(1 - \\frac{x}{${L}}\\right)^{${n}}dx$.`, `Put $u = 1 - \\frac{x}{${L}}$: this is $${L}\\int_0^1 u^{${n}}\\,du = ${T(Q(L, n + 1))}$.`],
        uses: '- | - | 1 2 | 3', steps: ['The chance for $M$ and the rule for means are found apart from each other.'], d: { n, L } };
    },
  },

  'split-the-total#2': {
    'thinned-count': (r) => {
      const m = int(r, 2, 60), p = (5 * int(r, 1, 19)) / 100, a = tidy(m * p), b = tidy(m * (1 - p));
      return { claim: `The number of visitors is Poisson with mean ${m}, and each buys with probability ${p}, independently. Then the number of buyers is Poisson with mean ${a}.`,
        lines: [`$k$ buyers mean $n$ visitors for some $n \\ge k$, of whom exactly $k$ buy: $P(K = k) = \\sum_{n \\ge k} e^{-${m}}\\frac{${m}^n}{n!}\\binom nk ${p}^k\\,${tidy(1 - p)}^{n-k}$.`, `Cancel $n!$ and put $n = k + j$: $P(K = k) = e^{-${m}}\\frac{${a}^k}{k!}\\sum_{j \\ge 0}\\frac{${b}^j}{j!}$.`, `The sum is the series of $e^{${b}}$.`, `So $P(K = k) = e^{-${m} + ${b}}\\frac{${a}^k}{k!} = e^{-${a}}\\frac{${a}^k}{k!}$, the Poisson probability with mean ${a}.`],
        uses: '- | 1 | 2 | 3', steps: ['The other factor is the Poisson count of those who do not buy.'], d: { m, p } };
    },
  },

  'below-a-line#1': {
    'who-is-first': (r) => {
      const a = int(r, 1, 30), b = int(r, 1, 30);
      return { claim: `Two waits $X$ and $Y$ are independent and exponential with rates ${a} and ${b}. Then $P(X < Y) = ${T(Q(a, a + b))}$.`,
        lines: [`Fix $Y = y$. Then $X < y$ has probability $1 - e^{-${co(a)}y}$, because $X$ is independent of $Y$.`, `Average this over $y$: $P(X < Y) = \\int_0^\\infty ${co(b)}e^{-${co(b)}y}\\left(1 - e^{-${co(a)}y}\\right)dy$.`, `Multiply out. The first part has integral 1, and the second is $\\int_0^\\infty ${co(b)}e^{-${co(a + b)}y}\\,dy = ${T(Q(b, a + b))}$.`, `So $P(X < Y) = 1 - ${T(Q(b, a + b))} = ${T(Q(a, a + b))}$.`],
        uses: '- | 1 | 2 | 3', steps: ['The line $x = y$ cuts the plane, and the average adds up strips on one side of it.'], d: { a, b } };
    },
  },

  'limits-through-functions#1': {
    'sum-of-limits': (r) => {
      const a = int(r, 1, 60), b = int(r, 1, 60), e = cent(r, 2, 90);
      return { claim: `$X_n \\to ${a}$ and $Y_n \\to ${b}$ in probability. Then $P(|X_n + Y_n - ${a + b}| \\ge ${e}) \\to 0$.`,
        lines: [`$|X_n + Y_n - ${a + b}| \\le |X_n - ${a}| + |Y_n - ${b}|$, because $${a} + ${b} = ${a + b}$.`, `So if the sum is ${e} or more off, at least one of the two is ${tidy(e / 2)} or more off.`, `So the probability in question is at most $P(|X_n - ${a}| \\ge ${tidy(e / 2)}) + P(|Y_n - ${b}| \\ge ${tidy(e / 2)})$.`, `By assumption $P(|X_n - ${a}| \\ge ${tidy(e / 2)}) \\to 0$ and $P(|Y_n - ${b}| \\ge ${tidy(e / 2)}) \\to 0$.`, 'So the bound tends to 0, and the probability with it.'],
        uses: '- | 1 | 2 | - | 3 4', steps: ['The assumption can be written down at any time before the last line.'], d: { a, b, e } };
    },
  },

  'brownian#1': {
    'shared-start': (r) => {
      const s = int(r, 1, 60), t = s + int(r, 1, 60);
      return { claim: `W is a standard Brownian motion from 0. Then $W(${s})$ and $W(${t})$ have covariance ${s}.`,
        lines: [`Let $D = W(${t}) - W(${s})$, so $W(${t}) = W(${s}) + D$.`, `$D$ is a change over a later stretch of time, so it is independent of $W(${s})$, and their covariance is 0.`, `$W(${s})$ is normal with mean 0 and variance ${s}.`, `Covariances add: $\\operatorname{Cov}(W(${s}), W(${t})) = \\operatorname{Var}(W(${s})) + \\operatorname{Cov}(W(${s}), D)$.`, `So the covariance is $${s} + 0 = ${s}$.`],
        uses: '- | 1 | - | 1 | 2 3 4', steps: ['Two paths of the argument give the two numbers, and the last line adds them.'], d: { s, t } };
    },
  },

  'out-of-the-bracket#1': {
    'error-unrelated': (r) => {
      const m = int(r, 1, 90), v = int(r, 1, 30);
      return { claim: `$M = E[X \\mid \\mathcal G]$, where $X$ has mean ${m}, and $V$ is computed from $\\mathcal G$ and has variance ${v}. Then the error $X - M$ and $V$ have covariance 0.`,
        lines: ['Given $\\mathcal G$, $V$ is known, so it comes out: $E[(X - M)V \\mid \\mathcal G] = V \\cdot E[X - M \\mid \\mathcal G]$.', '$M$ is known too, so $E[X - M \\mid \\mathcal G] = E[X \\mid \\mathcal G] - M = 0$.', 'So $E[(X - M)V \\mid \\mathcal G] = 0$, and the average over everything gives $E[(X - M)V] = 0$.', `The error itself has mean $${m} - ${m} = 0$.`, 'So the covariance, $E[(X - M)V] - E[X - M]\\,E[V]$, is 0.'],
        uses: '- | - | 1 2 | - | 3 4', steps: ['Whatever one can compute from $\\mathcal G$, the error of the best guess has nothing to do with it.'], d: { m, v } };
    },
  },
};
