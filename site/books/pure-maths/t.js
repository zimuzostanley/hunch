// More flawed proofs for chapters 25, 28, 30 and 32, in the same form as in s.js.
import { int } from './lib.js';

const R = String.raw, times = (n) => (n === 1 ? '' : n), PLAIN = R`Let $f$ be a homomorphism from a group $G$ to a group $H$. `;

// ---------- 25: the usual gaps, one of each
export const B25 = (r) => { const a = int(r, 2, 30), c = int(r, 1, 40); return [
  { v: { stuvwxyz: 'xst' }, claim: `Exactly one real number $x$ satisfies $${a}x + ${c} = 0$.`, rows: [
    [`Put $x = -\\frac{${c}}{${a}}$. Then $${a}x + ${c} = 0$, so there is at least one.`, [`Let $x$ be the solution of $${a}x + ${c} = 0$. So there is at least one.`, 'That there is a solution was put in, not shown', 'Name the number and check that it works. Calling something “the solution” doesn’t make it exist.']],
    `Now let $s$ and $t$ both be solutions: $${a}s + ${c} = 0$ and $${a}t + ${c} = 0$.`,
    [`Subtract the two equations: $${a}(s - t) = 0$.`, [`Subtract the two equations: $${a}(s - t) = ${2 * c}$.`, 'The constant drops out in the subtraction', `$(${a}s + ${c}) - (${a}t + ${c}) = ${a}s - ${a}t$.`]],
    [`As $${a} \\ne 0$, $s - t = 0$. So there is only one solution.`, [`As $${a} \\ne 0$, $s = 0$ and $t = 0$. So there is only one solution.`, 'Only the difference was shown to be zero', `$${a}(s - t) = 0$ gives $s - t = 0$, that is, $s = t$. The number $0$ is no solution at all.`]]],
    extra: ['Two letters may not stand for one number'], steps: ['“Exactly one” asks for two proofs: that there is one, and that two are always equal.'] },
  { v: { uvwxyz: 'xy' }, claim: R`If $x$ and $y$ are real and $x^3 = y^3$, then $x = y$.`, rows: [
    [R`Factor the difference: $(x - y)(x^2 + xy + y^2) = 0$. So one of the two factors is $0$.`, [R`Factor the difference and divide by $x - y$: $x^2 + xy + y^2 = 0$.`, 'The number that was divided by may be zero', R`If $x = y$, the first factor is $0$. Keep both factors, and look at each.`]],
    R`If the first one is $0$, then $x = y$.`,
    [R`If the second one is $0$, write it as two squares: $\left(x + \frac{y}{2}\right)^2 + \frac{3y^2}{4} = 0$.`, [R`If the second one is $0$, write it as a square: $(x + y)^2 = 0$.`, 'The square has a larger term in the middle', R`$(x + y)^2 = x^2 + 2xy + y^2$. Complete the square with $\frac{y}{2}$.`]],
    [R`A sum of two squares is $0$ only if both are. So $y = 0$ and then $x = 0$, and again $x = y$.`, [R`A sum of two squares is never $0$. So this case is impossible, and $x = y$ always comes from the first factor.`, 'Two squares can both be zero', R`For $x = y = 0$ both factors are $0$. The case exists, and it also ends in $x = y$.`]]],
    extra: ['A cube root can have two values'], steps: ['A product is $0$: that gives two cases, not a permission to cancel.'] },
  { v: { n: 'nm', stxyz: 'xy' }, claim: R`Between any two real numbers $x < y$ there is a rational number.`, rows: [
    [R`Choose an integer $n > \frac{1}{y - x}$. So $n \ge 1$ and $n(y - x) > 1$.`, [R`Choose the integer $n = \frac{1}{y - x}$. So $n \ge 1$ and $n(y - x) = 1$.`, 'This quotient need not be an integer', R`For $x = 0$ and $y = \frac{2}{3}$ it is $1.5$. Take an integer above it.`]],
    [R`Let $m$ be the smallest integer with $m > nx$.`, [R`Let $m$ be the largest integer with $m \le nx$.`, 'Then the fraction lies at or below the lower end', R`From $m \le nx$ comes $\frac{m}{n} \le x$. It has to be the next integer above $nx$.`, 3]],
    [R`Then $m - 1 \le nx$, so $m \le nx + 1 < ny$.`, [R`Then $m = nx + 1$, because $m$ is the next integer. So $m < ny$.`, 'The step up to the next integer can be shorter', R`$nx$ need not be an integer itself. All you know is $m \le nx + 1$.`]],
    R`So $nx < m < ny$, and $x < \frac{m}{n} < y$.`],
    extra: ['The number $n$ may depend on the wanted fraction'], steps: ['Existence is shown by naming the number. Here the denominator comes first, then the numerator.'] },
  { v: { stuvwxyz: 'xy', abcdpqrm: 'abcd' }, claim: R`If $x + y$ is irrational, then $x$ or $y$ is irrational.`, rows: [
    [R`We show the contrapositive: if $x$ and $y$ are both rational, then so is $x + y$.`, [R`We show the contrapositive: if $x$ or $y$ is rational, then so is $x + y$.`, 'The opposite of “or” was formed wrongly', R`“$x$ or $y$ is irrational” fails only if both are rational. The word “or” becomes “and”.`], [R`We show the contrapositive: if $x + y$ is rational, then so are $x$ and $y$.`, 'This statement is not the contrapositive', R`The contrapositive goes from “not B” to “not A”. This one goes from “not A” to “not B”, and it is false: $\sqrt2 + (-\sqrt2) = 0$.`]],
    R`Let $x = \frac{a}{b}$ and $y = \frac{c}{d}$ with integers, and $b, d \ne 0$.`,
    [R`Then $x + y = \frac{ad + bc}{bd}$.`, [R`Then $x + y = \frac{a + c}{b + d}$.`, 'Fractions were added top to top and bottom to bottom', R`Bring them to one denominator first. Besides, $b + d$ may be $0$.`]],
    R`Above and below stand integers, and $bd \ne 0$. So $x + y$ is rational.`],
    extra: ['A direct proof was needed here'], steps: ['“Irrational” says that something does not exist. The contrapositive gives you fractions to work with.'] },
  { v: { stuvwxyz: 'xy' }, claim: R`The larger of two real numbers $x$ and $y$ is $\frac{x + y + |x - y|}{2}$. (If they are equal, both count as the larger.)`, rows: [
    [R`If $x \ge y$, then $|x - y| = x - y$, and the formula gives $x$.`, [R`If $x > y$, then $|x - y| = x - y$, and the formula gives $x$.`, 'Equal numbers do not appear in either case', R`The cases $x > y$ and $x < y$ leave out $x = y$. The claim holds there, but it has to be checked.`, 2], [R`If $x \ge 0$, then $|x - y| = x - y$, and the formula gives $x$.`, 'The sign of the difference is what matters', R`For $x = 1$ and $y = 5$, $|x - y| = 4$, but $x - y = -4$.`]],
    [R`If $x < y$, then $|x - y| = y - x$, and the formula gives $y$.`, [R`If $x < y$, then $|x - y| = x - y$, and the formula gives $x$.`, 'An absolute value came out negative', R`Here $x - y < 0$, so $|x - y| = -(x - y) = y - x$.`]],
    R`These cases cover all pairs, so the formula is right.`],
    extra: ['The fraction may fail to be an integer'], steps: ['Cases have to be right one by one, and together they have to leave nothing out.'] },
  { v: { n: 'nk', uvwxyz: 'x' }, claim: R`From $n \ge 1$ people you can form $\frac{n(n - 1)}{2}$ pairs.`, rows: [
    R`For $n = 1$ there are no pairs, and the formula gives $0$.`,
    [R`Suppose that the formula holds for some $k \ge 1$, and take $k + 1$ people. Let $x$ be one of them.`, [R`Suppose that the formula holds for every $k \ge 1$, and take $k + 1$ people. Let $x$ be one of them.`, 'This supposition is already the whole claim', R`The step may use one value of $k$, not all of them. Otherwise nothing is left to prove.`]],
    R`Without $x$ there are $\frac{k(k - 1)}{2}$ pairs.`,
    [R`With $x$ there are $k$ pairs, one for each of the other people.`, [R`With $x$ there are $k + 1$ pairs, one for each person.`, 'One person was paired with himself', R`$x$ has only $k$ others to go with.`], [R`With $x$ there are $2k$ pairs, as $x$ can come first or second.`, 'Every pair with this person was counted twice', R`A pair has no order. Without $x$ no order was counted either.`]],
    R`Together these are $\frac{k(k - 1)}{2} + k = \frac{(k + 1)k}{2}$, the formula for $k + 1$.`],
    extra: ['The first case has to be $n = 2$'], steps: ['The new person is the whole difference between $k$ and $k + 1$.'] },
  { v: { abcstu: 'ab', dkpq: 'd', mnj: 'mn' }, claim: R`If $d$ divides $a$ but not $b$, then $d$ doesn’t divide $a + b$.`, rows: [
    [R`Suppose that $d$ divides $a + b$ after all.`, [R`Suppose that $d$ divides $b$ after all.`, 'This denies the assumption and not the claim', R`That $d$ doesn’t divide $b$ is given. What may be supposed is the opposite of the conclusion.`]],
    [R`Then $a = dm$ and $a + b = dn$ with integers $m$ and $n$.`, [R`Then $a = dm$ and $a + b = dm$ with an integer $m$.`, 'One letter was given two meanings', R`Then $b$ would be $0$. The two quotients are different numbers, so they need different letters.`], [R`Then $a = dm$ and $b = dn$ with integers $m$ and $n$.`, 'Nothing makes the second number a multiple', R`Given is that $d$ does not divide $b$. The multiple is $a + b$.`]],
    R`So $b = (a + b) - a = dn - dm = d(n - m)$.`,
    R`So $d$ divides $b$. This contradicts what is given.`],
    extra: ['The difference of two integers might not be an integer'], steps: ['Write down the opposite of the conclusion, word for word, and keep every assumption.'] },
  { v: { f: 'f', n: 'kmn' }, claim: `The map $f(m, n) = ${a}m + ${2 * a - 1}n$ from pairs of integers to integers is surjective.`, rows: [
    [`Let $k$ be any integer.`, [`Let $k$ be any value of $f$.`, 'The target was taken from among the values', `Only values of $f$ were looked at, so $k$ was not any integer. That $k$ is a value has to come out at the end.`, 3]],
    [`Put $m = 2k$ and $n = -k$. These are integers.`, [`Put $m = k$ and $n = -k$. These are integers.`, 'With these two numbers another value comes out', `$${a}k - ${2 * a - 1}k = -${times(a - 1)}k$, and not $k$.`, 2], [`Put $m = \\frac{k}{${a}}$ and $n = 0$. These are integers.`, 'The first number need not be an integer', `For $k = 1$ it is $\\frac{1}{${a}}$. The witness has to lie in the domain.`]],
    `Then $f(m, n) = ${2 * a}k - ${2 * a - 1}k = k$.`,
    [`As $k$ was any integer, every integer is a value of $f$.`, [`As $k$ was any integer, every integer is a value of $f$, for exactly one pair.`, 'That no other pair gives the value was not shown', `The pair $(m + ${2 * a - 1}, n - ${a})$ has the same value.`]]],
    extra: ['A map with two inputs can’t be surjective'], steps: ['For “surjective” the target is given and the input is your answer.'] },
  { v: { stuvwxyz: 'xy', abcdpqrm: 'abcd' }, claim: R`If $x \ne 0$ is rational and $xy$ is rational, then $y$ is rational.`, rows: [
    [R`Let $x = \frac{a}{b}$ and $xy = \frac{c}{d}$ with integers, and $b, d \ne 0$.`, [R`Let $x = \frac{a}{b}$ and $y = \frac{c}{d}$ with integers, and $b, d \ne 0$.`, 'The wanted result was written into the assumption', R`That $y$ is a fraction is the claim. Given is a fraction for $xy$.`]],
    [R`As $x \ne 0$, also $a \ne 0$.`, [R`As $b \ne 0$, also $a \ne 0$.`, 'The lower number says nothing about the upper one', R`$\frac{0}{5}$ is a fraction, too. That $a \ne 0$ comes from $x \ne 0$.`]],
    [R`So we may divide by $x$: $y = \frac{c}{d} \cdot \frac{b}{a} = \frac{bc}{ad}$.`, [R`So we may divide by $x$: $y = \frac{c}{d} \cdot \frac{a}{b} = \frac{ac}{bd}$.`, 'The fraction was not turned over when dividing', R`Dividing by $\frac{a}{b}$ means multiplying by $\frac{b}{a}$.`]],
    R`Here $ad \ne 0$, so $y$ is a quotient of integers.`],
    extra: ['A product of rational numbers can be irrational'], steps: ['The condition $x \\ne 0$ has to be used somewhere. For $x = 0$ the claim is false.'] },
  { v: { FHGTUV: 'UV', stuvwxyz: 'x' }, claim: `If $U$ and $V$ are open sets of real numbers, then so is $U \\cap V$.`, rows: [
    [R`Let $x \in U \cap V$.`, [R`Let $x \in U$ and $y \in V$.`, 'One point has to lie in both sets', R`Two points give two intervals in different places. The argument needs one $x$ from $U \cap V$.`, 2]],
    R`Some $r > 0$ has $(x - r, x + r) \subseteq U$.`,
    [R`Some $s > 0$ has $(x - s, x + s) \subseteq V$.`, [R`For the same reason $(x - r, x + r) \subseteq V$.`, 'The other set may leave less room', `The number $r$ was chosen for $U$. For $V$ you get a number of its own.`]],
    [R`Let $d$ be the smaller of $r$ and $s$. Then $(x - d, x + d)$ lies in both sets, so $U \cap V$ is open.`, [R`Let $d$ be the larger of $r$ and $s$. Then $(x - d, x + d)$ lies in both sets, so $U \cap V$ is open.`, 'The wider interval can stick out of one of them', `It fits only into the set that leaves more room. Take the smaller number.`]]],
    extra: [`An intersection of open sets is always empty`], steps: ['Two promises, two numbers. The smaller one keeps both.'] },
]; };

// ---------- 28: which comes first, and what it may depend on
export const B28 = (r) => { const m = int(r, 2, 30); return [
  { v: { DEKM: 'D', f: 'f', rst: 'r', uvwxyz: 'xy' }, claim: R`Let $D$ be a finite set of at least two real numbers. Then every $f: D \to \mathbb{R}$ is uniformly continuous.`, rows: [
    [R`Let $r$ be the smallest distance between two different points of $D$. As $D$ is finite, there is one, and $r > 0$.`, [R`Let $r$ be the largest distance between two different points of $D$. As $D$ is finite, there is one, and $r > 0$.`, 'This number does not separate the points', R`Different points may be closer than the largest distance. Only the smallest one keeps all of them apart.`, 2]],
    [R`Let $\varepsilon > 0$ be given, and put $\delta = r$.`, [R`Let $\varepsilon > 0$ and $x \in D$, and let $\delta$ be the distance from $x$ to the nearest other point.`, 'The distance changes with the point', R`For “uniformly” one $\delta$ has to serve all $x$. Here it is chosen after $x$.`, 3]],
    R`If $|x - y| < \delta$ for points of $D$, then $x = y$, and $|f(x) - f(y)| = 0 < \varepsilon$.`,
    [R`The number $\delta$ was chosen before $x$ and $y$. So $f$ is uniformly continuous.`, [R`The number $\delta$ was chosen before $x$ and $y$. So $f$ is constant.`, 'The values at different points were never compared', R`They may be anything. The proof shows only that points closer than $\delta$ are equal.`]]],
    extra: ['A map on a finite set can’t be continuous'], steps: ['Finitely many positive numbers have a smallest one. That is what makes one $\\delta$ enough.'] },
  { v: { DEKM: 'D', f: 'f', uvwxyz: 'xy' }, bad: 1, claim: R`Let $D$ be the set of all $\frac{${m}}{n}$ with $n \ge 1$. Then every $f: D \to \mathbb{R}$ is uniformly continuous.`, rows: [
    R`Let $\varepsilon > 0$. Any two different points of $D$ have a positive distance.`,
    ['', [R`So choose a $\delta > 0$ that is smaller than all these distances.`, 'Infinitely many distances can come close to zero', R`Each pair has a positive distance, but neighbours in $D$ get closer and closer. No $\delta > 0$ lies below all of them.`]],
    R`If $|x - y| < \delta$ for points of $D$, then $x = y$.`,
    R`So $|f(x) - f(y)| = 0 < \varepsilon$, and $\delta$ did not depend on $x$ or $y$.`],
    extra: ['Two different points of the set can have distance $0$', 'The number $\\delta$ was chosen after the points', 'Equal points can have different values'],
    also: [{ rows: [
      R`Let $\varepsilon > 0$. Each $x \in D$ has a $\delta_x > 0$ such that no other point of $D$ is closer to $x$ than $\delta_x$.`,
      R`For $y \in D$ with $|x - y| < \delta_x$ we get $y = x$, and so $|f(x) - f(y)| = 0 < \varepsilon$.`,
      ['', [R`Let $\delta$ be the smallest of all the numbers $\delta_x$ with $x \in D$.`, 'Infinitely many numbers need not have a smallest one', R`Neighbours in $D$ get closer and closer, so the $\delta_x$ come close to $0$. No $\delta > 0$ lies below all of them.`]],
      R`This one $\delta > 0$ serves every $x$, so $f$ is uniformly continuous.`], extra: ['Two different points of the set can have distance $0$', 'Equal points can have different values', 'Such a number $\\delta_x$ exists only for the largest point of the set'] }, { rows: [
      R`Let $x \in D$ and $\varepsilon > 0$. Some $\delta > 0$ is so small that no other point of $D$ is closer to $x$ than $\delta$.`,
      R`For $y \in D$ with $|x - y| < \delta$ we get $y = x$, and so $|f(x) - f(y)| = 0 < \varepsilon$.`,
      R`So $f$ is continuous at $x$, and $x$ was any point of $D$.`,
      ['', [R`A map that is continuous at every point is uniformly continuous. So $f$ is.`, 'This rule needs a compact set, and here there is none', R`The points of $D$ come close to $0$, and $0 \notin D$. Give the points the values $0$ and $1$ in turns: neighbours are as close as you like, and their values stay $1$ apart.`]]], extra: ['Two different points of the set can have distance $0$', 'Equal points can have different values', 'A map with these properties is not continuous at the largest point'] }] },
  { v: { f: 'fg', uvwxyz: 'xy' }, claim: R`If $f$ and $g$ are uniformly continuous on $\mathbb{R}$, then so is $f + g$.`, rows: [
    [R`Let $\varepsilon > 0$. Some $\delta_1 > 0$ gives $|f(x) - f(y)| < \frac{\varepsilon}{2}$ for all $x, y$ with $|x - y| < \delta_1$.`, [R`Let $\varepsilon > 0$ and let $x$ be given. Some $\delta_1 > 0$ gives $|f(x) - f(y)| < \frac{\varepsilon}{2}$ for all $y$ with $|x - y| < \delta_1$.`, 'The point came first, so the distance belongs to it', R`This is only continuity at $x$. In the last line one $\delta$ is needed for all $x$.`, 3]],
    [R`In the same way some $\delta_2 > 0$ gives $|g(x) - g(y)| < \frac{\varepsilon}{2}$ whenever $|x - y| < \delta_2$.`, [R`For the same $\delta_1$ we have $|g(x) - g(y)| < \frac{\varepsilon}{2}$, so put $\delta_2 = \delta_1$.`, 'The second function needs a distance of its own', R`$\delta_1$ was made for $f$. A steeper $g$ may need a much smaller one.`]],
    [R`Let $\delta$ be the smaller of $\delta_1$ and $\delta_2$.`, [R`Let $\delta$ be the larger of $\delta_1$ and $\delta_2$.`, 'For one of the two functions this is too generous', R`With $|x - y|$ between $\delta_1$ and $\delta_2$ only one of the two promises holds.`, 3]],
    R`If $|x - y| < \delta$, the values of $f + g$ differ by less than $\frac{\varepsilon}{2} + \frac{\varepsilon}{2} = \varepsilon$, and this $\delta$ serves all $x$ and $y$.`],
    extra: ['The number $\\varepsilon$ may not be cut in two halves'], steps: ['Order of play: $\\varepsilon$, then $\\delta$, then the points.'] },
  { v: { f: 'f', uvwxyz: 'xy', nkmj: 'nk' }, claim: R`If $f$ is uniformly continuous on $(0, 1)$, then $f$ is bounded there.`, rows: [
    [R`For $\varepsilon = 1$ some $\delta > 0$ gives $|f(x) - f(y)| < 1$ for all $x, y$ in $(0, 1)$ with $|x - y| < \delta$.`, [R`Each $x$ has its own $\delta_x > 0$ with $|f(x) - f(y)| < 1$ whenever $|x - y| < \delta_x$. Let $\delta$ be the smallest $\delta_x$.`, 'Infinitely many distances need not have a smallest', R`For $\frac{1}{x}$ the numbers $\delta_x$ go to $0$. Uniform continuity gives one $\delta$ at once.`]],
    R`Choose an integer $n \ge 2$ with $\frac{1}{n} < \delta$. Every $x$ in $(0, 1)$ is closer than $\delta$ to one of $\frac{1}{n}, \frac{2}{n}, \dots, \frac{n-1}{n}$.`,
    [R`If $\frac{k}{n}$ is such a point, then $|f(x)| < |f(\frac{k}{n})| + 1$.`, [R`If $\frac{k}{n}$ is such a point, then $|f(x)| < 1$.`, 'The value is close to another value, not to zero', R`The distance between $f(x)$ and $f(\frac{k}{n})$ is below $1$. How large $f(\frac{k}{n})$ is, nobody said.`]],
    [R`The largest of the $n - 1$ numbers $|f(\frac{k}{n})| + 1$ is one bound for every $x$.`, [R`So every $x$ has a bound $|f(\frac{k}{n})| + 1$, and any function with a bound at every $x$ is bounded.`, 'A bound that changes with the point is no bound', R`Every function has $|f(x)| + 1$ as a bound at $x$. What helps is that there are only $n - 1$ numbers, so one is the largest.`]]],
    extra: ['The interval has no smallest point'], steps: ['One $\\delta$ for all points turns an infinite set into finitely many checks.'] },
  { v: { f: 'f', uvwxyz: 'x', CKLM: 'C' }, bad: 1, claim: R`Let $f_n(x) \to f(x)$ for each real $x$, and let each $f_n$ be bounded. Then $f$ is bounded.`, rows: [
    ['', [R`Choose $N$ with $|f_N(x) - f(x)| < 1$ for every $x$.`, 'Each point may need its own place in the sequence', R`Convergence at each $x$ gives an $N$ that depends on $x$. For $f_n(x) = \min(|x|, n)$ no $N$ serves all $x$, and $f(x) = |x|$ is not bounded.`]],
    R`As $f_N$ is bounded, some $C$ has $|f_N(x)| \le C$ for every $x$.`,
    R`So $|f(x)| \le |f(x) - f_N(x)| + |f_N(x)| < 1 + C$ for every $x$.`,
    R`So $f$ is bounded.`],
    extra: ['The number $C$ may depend on $x$', 'The triangle inequality was used the wrong way round', 'A bounded function need not have a bound $C$'],
    also: [{ rows: [
      R`Each $f_n$ is bounded. So for each $n$ some $C_n$ has $|f_n(x)| \le C_n$ for every $x$.`,
      ['', [R`Let $C$ be the largest of the numbers $C_1, C_2, C_3, \dots$`, 'Infinitely many bounds need not have a largest one', R`For $f_n(x) = \min(|x|, n)$ the least bound is $n$. These bounds grow beyond every number, and $f(x) = |x|$ is not bounded.`]],
      R`Then $|f_n(x)| \le C$ for every $n$ and every $x$.`,
      R`As $f_n(x) \to f(x)$, also $|f(x)| \le C$ for every $x$. So $f$ is bounded.`], extra: ['A limit can be larger than a bound for all the terms', 'A bounded function need not have a bound $C$', 'A sequence of bounded functions can’t have a limit at every point'] }, { rows: [
      R`Let $x$ be real. As $f_n(x) \to f(x)$, some $N$ has $|f_N(x) - f(x)| < 1$.`,
      R`As $f_N$ is bounded, some $C$ has $|f_N(t)| \le C$ for every real $t$.`,
      R`So $|f(x)| \le |f(x) - f_N(x)| + |f_N(x)| < 1 + C$.`,
      ['', [R`As $x$ was any real number, $f$ is bounded by the number $1 + C$.`, 'This bound was found for one point only', R`$N$ came after $x$, and $C$ after $N$. Another $x$ may need a larger $C$: for $f_n(x) = \min(|x|, n)$ it does.`]]], extra: ['The triangle inequality was used the wrong way round', 'A bounded function need not have a bound $C$', 'A sequence of bounded functions can’t have a limit at every point'] }] },
  { v: { f: 'f', uvwxyz: 'x', CKLM: 'C' }, claim: R`Let $f_n \to f$ uniformly on $\mathbb{R}$, and let each $f_n$ be bounded. Then $f$ is bounded.`, rows: [
    R`By uniform convergence some $N$ has $|f_N(x) - f(x)| < 1$ for every $x$.`,
    [R`As $f_N$ is bounded, some $C$ has $|f_N(x)| \le C$ for every $x$.`, [R`As $f_N$ is bounded, every $C > 0$ has $|f_N(x)| \le C$ for every $x$.`, 'Not every number is a bound for this function', R`“Bounded” says that there is such a $C$. If $f_N(x) = 5$ for every $x$, then $C = 1$ fails.`]],
    [R`So $|f(x)| \le |f(x) - f_N(x)| + |f_N(x)| < 1 + C$ for every $x$.`, [R`So $|f(x)| \le |f_N(x)| \le C$ for every $x$.`, 'The limit may be a little larger than this function', R`$f$ is within $1$ of $f_N$, on either side. The bound is $1 + C$.`]],
    [R`One number bounds $f$ everywhere, so $f$ is bounded.`, [R`One number bounds $f$ everywhere, and it bounds every $f_n$ as well.`, 'The other functions were never compared with it', R`Only $f_N$ and $f$ were looked at. The first functions of the list may be much larger.`]]],
    extra: ['The number $N$ may depend on $x$'], steps: ['Uniform convergence gives one $N$ for all $x$. With that single $f_N$ the proof is over.'] },
  { v: { abcuvw: 'a', xyzst: 'xy' }, claim: R`A finite table has the number $a(x, y)$ in row $x$ and column $y$. The largest of the row minima is at most the smallest of the column maxima.`, rows: [
    [R`Let $x$ be any row and $y$ any column.`, [R`Let $x$ be any row, and $y$ a column in which that row has its smallest number.`, 'The column was tied to the row', R`Now $y$ depends on $x$, and nothing is known about the other columns.`, 2]],
    [R`The minimum of row $x$ is at most $a(x, y)$, and this is at most the maximum of column $y$.`, [R`The minimum of row $x$ is at most the minimum of column $y$, and this is at most the maximum of column $y$.`, 'A row and a column meet in only one number', R`They share just $a(x, y)$. The other numbers of the column may be smaller than all of row $x$.`]],
    R`So every row minimum is at most every column maximum.`,
    [R`This holds for the largest row minimum and the smallest column maximum, too.`, [R`So the largest row minimum is equal to the smallest column maximum.`, 'Only one of the two inequalities was shown', R`With the rows $0, 1$ and $1, 0$ the row minima are $0$ and the column maxima are $1$.`]]],
    extra: ['The largest row minimum might not exist'], steps: ['The row minimum depends only on $x$, the column maximum only on $y$. So the two may be compared for every pair.'] },
  { v: { abcs: 'a' }, bad: 1, claim: R`If $a_n \to 0$, then $a_n = 0$ from some place on.`, rows: [
    R`For every $\varepsilon > 0$ there is an $N$ such that $|a_n| < \varepsilon$ for all $n \ge N$.`,
    ['', [R`So for $n \ge N$ we have $|a_n| < \varepsilon$ for every $\varepsilon > 0$.`, 'The place was found for one tolerance only', R`$N$ comes after $\varepsilon$. A smaller $\varepsilon$ needs a new $N$: look at $\frac{1}{n}$.`]],
    R`A number with $|a_n| < \varepsilon$ for every $\varepsilon > 0$ is $0$.`,
    R`So $a_n = 0$ for all $n \ge N$.`],
    extra: ['A number can be below every $\\varepsilon$ without being $0$', 'The first line leaves out negative terms', 'The place $N$ might not be an integer'],
    also: [{ rows: [
      R`For each $k \ge 1$ choose $N_k$ with $|a_n| < \frac{1}{k}$ for all $n \ge N_k$.`,
      R`A number with $|a_n| < \frac{1}{k}$ for every $k \ge 1$ is $0$.`,
      ['', [R`Let $N$ be larger than all the numbers $N_1, N_2, N_3, \dots$`, 'Infinitely many integers can grow beyond every bound', R`For $a_n = \frac{1}{n}$, $N_k$ is at least $k + 1$. There is no $N$ above all of them.`]],
      R`For $n \ge N$ we have $|a_n| < \frac{1}{k}$ for every $k$. So $a_n = 0$ from $N$ on.`] }, { rows: [
      R`Suppose that $a_n \ne 0$ for infinitely many $n$. Take one of them.`,
      R`Let $\varepsilon = \frac{|a_n|}{2}$. So $\varepsilon > 0$.`,
      R`For this $n$ we have $|a_n| > \varepsilon$.`,
      ['', [R`So the sequence does not tend to $0$. This is a contradiction.`, 'One term outside does not refute a limit', R`The later terms may all be below $\varepsilon$. For $\frac{1}{n}$ each term is larger than half of itself, and the limit is $0$.`]]] }] },
  { v: { f: 'f', DEKM: 'D', uvwxyz: 'x' }, claim: R`Let $f_n \to f$ uniformly on each of the sets $D_1, \dots, D_k$. Then $f_n \to f$ uniformly on their union.`, rows: [
    [R`Let $\varepsilon > 0$. For each $i$ choose $N_i$ with $|f_n(x) - f(x)| < \varepsilon$ for all $n \ge N_i$ and all $x \in D_i$.`, [R`Let $\varepsilon > 0$. For each $i$ choose $N_i$ with $|f_n(x) - f(x)| < \varepsilon$ for all $n \ge N_i$ and all $x$ in the union.`, 'Each promise is good only on its own set', R`What is known for $D_i$ says nothing about $x \in D_j$. That $N_i$ serves the whole union would already be the claim.`]],
    [R`Let $N$ be the largest of the $k$ numbers $N_1, \dots, N_k$.`, [R`Let $N$ be the smallest of the $k$ numbers $N_1, \dots, N_k$.`, 'On some of the sets this is too early', R`On $D_i$ you have to wait until $N_i$. Only the largest number is late enough for all.`, 2]],
    R`Let $n \ge N$ and let $x$ be in the union, say $x \in D_i$. As $n \ge N_i$, $|f_n(x) - f(x)| < \varepsilon$.`,
    [R`As $N$ was chosen before $x$, the convergence on the union is uniform.`, [R`As $N$ was chosen before $x$, the same proof works for infinitely many sets.`, 'Infinitely many numbers may have no largest one', R`The second line uses that there are only $k$ numbers. For $x^n$ and the sets $[0, 1 - \frac{1}{i}]$ it breaks down.`]]],
    extra: ['The sets might have points in common'], steps: ['Finitely many places have a last one. That is the whole proof.'] },
  { v: { f: 'f', uvwxyz: 'xy', LCKM: 'L' }, claim: R`Let $f$ be differentiable on $\mathbb{R}$ with $|f'(x)| \le ${m}$ for every $x$. Then $f$ is uniformly continuous.`, rows: [
    [`Let $\\varepsilon > 0$ be given, and put $\\delta = \\frac{\\varepsilon}{${m}}$.`, [`Let $\\varepsilon > 0$ and $x$ be given with $f'(x) \\ne 0$, and put $\\delta = \\frac{\\varepsilon}{|f'(x)|}$.`, 'The slope at one point decides nothing nearby', R`$\delta$ depends on $x$, and at the points between $x$ and $y$ the slope may be larger.`, 2]],
    [`Let $|x - y| < \\delta$ and $x \\ne y$. By the mean value theorem $f(x) - f(y) = f'(c)(x - y)$ for some $c$ between them.`, [`By the mean value theorem some $c$ has $f(x) - f(y) = f'(c)(x - y)$ for all $x$ and $y$.`, 'The theorem finds a new number for each pair', R`One $c$ for all pairs would make $f$ a straight line. $c$ depends on $x$ and $y$.`]],
    `So $|f(x) - f(y)| \\le ${m}|x - y| < \\varepsilon$.`,
    [`This $\\delta$ serves all $x$ and $y$, so $f$ is uniformly continuous.`, [`This $\\delta$ serves all $x$ and $y$, so $f$ is uniformly continuous and bounded.`, 'The values can still grow without end', `$${m}x$ satisfies the condition, and it is not bounded.`]]],
    extra: ['The number $c$ might lie outside the interval'], steps: ['The theorem says: for all $x$ and $y$ there is a $c$. The bound on the slope makes it unimportant which $c$.'] },
]; };

// ---------- 30: cases
export const B30 = (r) => { const a = int(r, 1, 20), b = a + int(r, 1, 20); return [
  { v: { stuvwxyz: 'xy' }, claim: R`$|xy| = |x||y|$ for all real $x$ and $y$.`, rows: [
    R`If $x \ge 0$ and $y \ge 0$, then $xy \ge 0$ and $|xy| = xy = |x||y|$.`,
    [R`If $x < 0$ and $y < 0$, then $xy > 0$ and $|xy| = xy = (-x)(-y) = |x||y|$.`, [R`If $x < 0$ and $y < 0$, then $xy < 0$ and $|xy| = -xy = |x||y|$.`, 'The sign of a product of two negatives is wrong', R`$(-2)(-3) = 6$. So $|xy| = xy$ here.`]],
    [R`If just one of them is negative, then $xy \le 0$ and $|xy| = -xy = |x||y|$.`, [R`If $x < 0$ and $y \ge 0$, then $xy \le 0$ and $|xy| = -xy = |x||y|$.`, 'The case with the other number negative is missing', R`$x \ge 0$ and $y < 0$ is not covered by any line. Either add it or say that $x$ and $y$ may be exchanged.`, 3], [R`If just one of them is negative, then $xy < 0$ and $|xy| = -xy = |x||y|$.`, 'The product may be zero in this case', R`For $x = -1$ and $y = 0$ it is. The line needs $xy \le 0$.`]],
    R`These cases cover all pairs, so the claim holds.`],
    extra: ['An absolute value may be negative'], steps: ['Two signs for each of two numbers: count the combinations.'] },
  { v: { n: 'mnjk' }, bad: 1, claim: R`If just one of the integers $m$ and $n$ is even, then $m^2 + 2n$ is odd.`, rows: [
    ['', [R`As it makes no difference which one it is, let $n$ be even and $m$ odd.`, 'The two letters play different parts in the claim', R`“Without loss of generality” needs a claim that stays the same when $m$ and $n$ change places. For $m = 2$ and $n = 1$ the number is $6$.`]],
    R`So $m = 2j + 1$ and $n = 2k$ with integers $j$ and $k$.`,
    R`Then $m^2 + 2n = 4j^2 + 4j + 1 + 4k = 2(2j^2 + 2j + 2k) + 1$.`,
    R`So $m^2 + 2n$ is odd.`],
    extra: ['The square was multiplied out wrongly', 'Two odd numbers need the same letter', 'The bracket in the last sum need not be an integer'],
    also: [{ rows: [
      R`First case: $n$ is even and $m$ is odd. Then $m^2$ is odd and $2n$ is even, so the sum is odd.`,
      R`Second case: $m$ is even and $n$ is odd. Then $m^2$ is even.`,
      ['', [R`In this second case $2n$ is odd as well as $n$.`, 'Twice an odd number is an even number', R`For $m = 2$ and $n = 1$, $2n = 2$ and $m^2 + 2n = 6$. In the second case the sum is always even.`]],
      R`So $m^2 + 2n$ is odd in this case, too.`], extra: ['The square of an odd number can be even', 'The case in which both numbers are even is missing', 'The two cases overlap'] }, { rows: [
      R`Just one of the two is even. So $m + n$ is odd.`,
      R`$m^2$ is odd exactly when $m$ is. So $m^2 + n$ is odd, too.`,
      R`And $m^2 + 2n = (m^2 + n) + n$.`,
      ['', [R`An odd number plus an integer is odd. So $m^2 + 2n$ is odd.`, 'The number that is added can be odd itself', R`$1 + 1 = 2$. For $m = 2$ and $n = 1$, $m^2 + n = 5$ is odd, and $5 + 1 = 6$ is even.`]]], extra: ['The square of an odd number can be even', 'The case in which both numbers are even is missing', 'The bracket is not equal to the sum in the line before'] }] },
  { v: { n: 'nk' }, claim: R`$n(n + 1)(n + 2)$ is a multiple of $3$ for every integer $n$.`, rows: [
    [R`On division by $3$, $n$ leaves $0$, $1$ or $2$. If $n = 3k$, the first factor is a multiple of $3$.`, [R`On division by $3$, $n$ leaves $0$ or $1$. If $n = 3k$, the first factor is a multiple of $3$.`, 'A third remainder is possible', R`$5 = 3 \cdot 1 + 2$. The remainders are $0$, $1$ and $2$.`]],
    [R`If $n = 3k + 1$, then $n + 2 = 3(k + 1)$ is one.`, [R`If $n = 3k + 1$, then $n + 1 = 3(k + 1)$ is one.`, 'In this case it is another factor that works', R`$n + 1 = 3k + 2$ is no multiple of $3$. But $n + 2 = 3k + 3$ is one.`]],
    R`If $n = 3k + 2$, then $n + 1 = 3(k + 1)$ is one.`,
    [R`In each case one factor is a multiple of $3$, and so the product is one.`, [R`In each case one factor is a multiple of $3$, and so the product is one, and of $9$ as well.`, 'Only a single factor with that divisor was found', R`$1 \cdot 2 \cdot 3 = 6$ is no multiple of $9$.`]]],
    extra: ['The three cases overlap'], steps: ['The cases come from the possible remainders, so nothing can be left out.'] },
  { v: { stuvwxyz: 'x' }, claim: `If $(x - ${a})(x - ${b}) < 0$, then $${a} < x < ${b}$.`, rows: [
    [`A product is negative only if one factor is positive and the other negative.`, [`A product is negative exactly when at least one factor is negative.`, 'With two negative factors the product is positive', `$(-2)(-3) = 6$. The two signs have to be different, so each case says something about both factors.`]],
    [`First case: $x - ${a} > 0$ and $x - ${b} < 0$. This says $${a} < x < ${b}$.`, [`First case: $x - ${a} > 0$ and $x - ${b} < 0$. This says $x > ${b}$.`, 'One of the inequalities was read the wrong way', `$x - ${b} < 0$ says $x < ${b}$.`]],
    [`Second case: $x - ${a} < 0$ and $x - ${b} > 0$. This says $x < ${a}$ and $x > ${b}$, which is impossible.`, [`Second case: $x - ${a} < 0$ and $x - ${b} > 0$. This says $x < ${a}$ or $x > ${b}$, which gives more solutions.`, 'The word “and” was changed into “or”', `Both conditions hold at once, and no number is below $${a}$ and above $${b}$.`]],
    `So only the first case can happen, and $${a} < x < ${b}$.`],
    extra: ['The product may be zero as well'], steps: ['An impossible case is not an error. It has to be named and closed.'] },
  { v: { stuvwxyz: 'xt', n: 'n' }, claim: R`Let $\lfloor x \rfloor$ be the largest integer $\le x$. Then $\lfloor 2x \rfloor = \lfloor x \rfloor + \lfloor x + \frac12 \rfloor$ for every real $x$.`, rows: [
    [R`Write $x = n + t$ with an integer $n$ and $0 \le t < 1$.`, [R`Write $x = n + t$ with an integer $n$ and $0 < t < 1$.`, 'Integers can’t be written in this way', R`For $x = 3$ the only choice is $n = 3$ and $t = 0$.`]],
    [R`If $t < \frac12$, then $0 \le 2t < 1$. Both sides are $2n$.`, [R`If $t < \frac12$, then $0 \le 2t < 1$. Both sides are $2n + 1$.`, 'Rounding down a number below one gives zero', R`$2x = 2n + 2t$, and $2t$ is still below $1$. The left side is $2n$.`]],
    [R`If $t \ge \frac12$, then $1 \le 2t < 2$. Both sides are $2n + 1$.`, [R`If $t > \frac12$, then $1 < 2t < 2$. Both sides are $2n + 1$.`, 'The number in the middle was left out', R`$t = \frac12$ belongs to neither case. It gives $2n + 1$, but that has to be checked.`, 3]],
    R`Every $t$ is in one of the two cases, so the claim holds.`],
    extra: ['The two sides are rounded in different directions'], steps: ['Where does the left side jump? At $t = \\frac12$. That is where the cases are cut.'] },
  { v: { abcxyz: 'abc', n: 'jk' }, claim: R`Among any three integers $a$, $b$, $c$ there are two whose sum is even.`, rows: [
    [R`Each is even or odd, so two of the three are of the same kind.`, [R`Each is even or odd, so $a$ and $b$ are of the same kind.`, 'Which two of them agree is not known', R`For $1, 2, 3$ it is the first and the last. Two are certain, but you can’t say which.`]],
    [R`If these two are even, they are $2j$ and $2k$, with the even sum $2(j + k)$.`, [R`If these two are even, they are both $2k$, with the even sum $4k$.`, 'Two even numbers need not be equal', R`Then $2 + 4$ would not be covered. Take a letter for each.`]],
    [R`If they are odd, they are $2j + 1$ and $2k + 1$, with the even sum $2(j + k + 1)$.`, [R`If they are odd, they are $2j + 1$ and $2k + 1$, with the sum $2(j + k) + 1$.`, 'One of the two ones was lost in the sum', R`$1 + 1 = 2$, so the sum is $2(j + k) + 2$.`]],
    R`In both cases there are two numbers with an even sum.`],
    extra: ['Three numbers can be of three different kinds'], steps: ['Three things, two kinds: two of them must share one.'] },
]; };
// ---------- 30: where a letter lives
export const S30 = (r) => { const p = int(r, 2, 20); return [
  { v: { ACDK: 'A', BEMT: 'B', acds: 'a', bmtu: 'b' }, claim: R`Let $A$ and $B$ be nonempty sets of real numbers with $a \le b$ for all $a \in A$ and $b \in B$. Then $\sup A \le \inf B$.`, rows: [
    [R`Fix one $b \in B$. As $a \le b$ for every $a \in A$, $b$ is an upper bound of $A$.`, [R`Fix one $a \in A$ and one $b \in B$. As $a \le b$, $b$ is an upper bound of $A$.`, 'Only one element of the first set was compared', R`An upper bound has to be compared with every $a \in A$. So $a$ must stay free while $b$ is fixed.`]],
    [R`The least upper bound is at most as large as any other one, so $\sup A \le b$.`, [R`The number $\sup A$ is the upper bound of $A$, so $\sup A = b$.`, 'A set has many upper bounds, not just one', R`$\sup A$ is the least of them, and $b$ is just one of them. So only $\sup A \le b$ is certain.`]],
    [R`This $b \in B$ was arbitrary. So $\sup A \le b$ for all $b \in B$, and $\sup A$ is a lower bound of $B$.`, [R`Take for $b$ the smallest element of $B$. So $\sup A \le b$ for all $b \in B$, and $\sup A$ is a lower bound of $B$.`, 'This set may have no smallest element', R`The numbers $> 1$ have none. Say instead that $b$ was arbitrary.`]],
    [R`The greatest lower bound is at least as large as any other one, so $\sup A \le \inf B$.`, [R`The greatest lower bound is larger than any other one, so $\sup A < \inf B$.`, 'The two numbers in the claim can be equal', R`For the numbers $< 1$ and the numbers $> 1$ both are $1$. $\sup A$ may itself be the greatest lower bound.`]]],
    extra: ['The two sets might have a common element'], steps: ['First $b$ is fixed and $a$ runs. Then $b$ is set free.'] },
  { v: { S: 'ABC', uvwxyz: 'x' }, claim: R`If $A \subseteq B$, then $A \cup C \subseteq B \cup C$.`, rows: [
    R`Let $x \in A \cup C$. So $x \in A$ or $x \in C$.`,
    [R`First case: $x \in A$. As $A \subseteq B$, $x \in B$, and so $x \in B \cup C$.`, [R`First case: $x \in A$. As $A \subseteq B$, $x \in C$, and so $x \in B \cup C$.`, 'The inclusion leads into a different set', R`$A \subseteq B$ gives $x \in B$. Whether $x$ is in $C$ is unknown.`]],
    [R`Second case: $x \in C$. Then $x \in B \cup C$ at once.`, [R`Second case: $x \in C$. We saw that $x \in B$, and so $x \in B \cup C$.`, 'What was found in one case is used in the other', R`That $x \in B$ was found from $x \in A$, and this is no longer assumed. Here $x \in C$ is enough by itself.`]],
    [R`So $x \in B \cup C$ in both cases, and the inclusion is shown.`, [R`So $x \in B \cup C$ in both cases, and as $x$ was arbitrary, the two sets are equal.`, 'Only elements of one of the two sets were followed', R`Shown is one inclusion. An element of $B$ may lie in neither $A$ nor $C$.`]]],
    extra: ['The two cases can’t both hold'], steps: ['A supposition lives until its case is closed. Then everything that was built on it is gone.'] },
  { v: { SKLM: 'S', ijkm: 'ij' }, claim: R`$\sum_{i=1}^{n} \sum_{j=1}^{n} ij = S^2$ with $S = 1 + 2 + \dots + n$.`, rows: [
    [R`For a fixed $i$, the inner sum is $\sum_{j=1}^{n} ij = i \sum_{j=1}^{n} j = iS$.`, [R`For a fixed $i$, the inner sum is $\sum_{j=1}^{n} ij = j \sum_{j=1}^{n} i = jni$.`, 'The running letter was taken out of its own sum', R`$j$ lives only inside $\sum_j$. What stays fixed there, and may be taken out, is $i$.`]],
    [R`So the double sum is $\sum_{i=1}^{n} iS$. As $S$ doesn’t depend on $i$, this is $S \sum_{i=1}^{n} i$.`, [R`So the double sum is $\sum_{i=1}^{n} iS$. As $iS$ doesn’t depend on $j$, this is $n \cdot iS$.`, 'The sum runs over a letter that is still inside', R`The terms $iS$ change with $i$. Only a term that stays the same is added up by multiplying with $n$.`]],
    [R`The name of the running letter makes no difference, so $\sum_{i=1}^{n} i = S$, too.`, [R`The letter is now $i$ and not $j$, so $\sum_{i=1}^{n} i = iS$.`, 'After the sum its running letter no longer exists', R`$\sum_i i$ is a number, $1 + 2 + \dots + n$. Its value can’t contain $i$.`]],
    R`So the double sum is $S \cdot S = S^2$.`],
    extra: ['The two sums may not be exchanged'], steps: ['Ask of each letter: does it run here, or is it fixed here?'] },
  { v: { S: 'ABC', uvwxyz: 'x', abcst: 'c' }, bad: 1, claim: R`If $A \times C \subseteq B \times C$, then $A \subseteq B$.`, rows: [
    R`Let $x \in A$.`,
    ['', [R`Choose some $c \in C$. Then $(x, c) \in A \times C$.`, 'There may be nothing in the set to choose', R`If $C$ is empty, both products are empty and the assumption holds for all $A$ and $B$. The claim needs $C \ne \emptyset$.`]],
    R`By the assumption $(x, c) \in B \times C$.`,
    R`So $x \in B$.`],
    extra: ['The letter $c$ stands for two different things', 'A pair in a product need not have its first entry in the first set', 'The element $x$ was given a special value'],
    also: [{ rows: [
      R`Suppose that $A \subseteq B$ is false. Then some $x$ is in $A$ and not in $B$.`,
      R`So no pair $(x, c)$ with $c \in C$ is in $B \times C$.`,
      ['', [R`But $(x, c)$ is in $A \times C$ for some $c$.`, 'There may be no pair of this form', R`If $C$ is empty, $A \times C$ is empty. Then the assumption holds for all $A$ and $B$, and the claim can fail.`]],
      R`So $A \times C \subseteq B \times C$ is false, a contradiction.`] }, { rows: [
      R`Suppose that $A \subseteq B$ is false. Then some $x$ is in $A$ and not in $B$.`,
      R`For every $c \in C$ the pair $(x, c)$ is in $A \times C$.`,
      R`For every $c \in C$ the pair $(x, c)$ is not in $B \times C$.`,
      ['', [R`So $A \times C \subseteq B \times C$ is false, too. This is a contradiction.`, 'The two lines before may speak of no pair at all', R`If $C$ is empty, “for every $c \in C$” says nothing. Both products are empty then, and the assumption holds.`]]] }] },
  { v: { f: 'f', stuvwxyz: 'xy' }, claim: R`Let $f(x + y) = f(x) + f(y)$ for all real $x$ and $y$. Then $f(-x) = -f(x)$ for all real $x$.`, rows: [
    [R`Put $0$ for both letters: $f(0) = f(0) + f(0)$, so $f(0) = 0$.`, [R`Put $0$ for both letters: $f(0) = f(0) + f(0)$. Divide by $f(0)$: $1 = 2$, so there is no such $f$.`, 'The last step divides by a number that is zero', R`Subtract $f(0)$ on both sides: $0 = f(0)$.`]],
    [R`Now let $x$ be any real number, and put $y = -x$: $f(0) = f(x) + f(-x)$.`, [R`Keep $x = 0$ from the first line, and put $y = -x$: $f(0) = f(x) + f(-x)$ for every $x$.`, 'A letter with a fixed value is treated as free', R`With $x = 0$ the equation speaks only about $f(0)$. Introduce $x$ afresh, as any real number.`]],
    [R`With $f(0) = 0$ this gives $f(-x) = -f(x)$.`, [R`With $f(0) = 0$ this gives $f(-x) = -f(x)$. So $f(x) = -x$.`, 'The rule does not fix the map itself', R`$f(x) = 5x$ satisfies the rule as well.`]]],
    extra: ['The rule may not be used for equal numbers'], steps: ['A rule “for all” may be used several times, each time with new values.'] },
  { v: { abcxyz: 'abc', ukjst: 'ujk', vwqr: 'v' }, claim: R`Let $a$ and $b$ have no common divisor except $1$ and $-1$. If $a$ divides $c$ and $b$ divides $c$, then $ab$ divides $c$.`, rows: [
    [R`For this $a$ and this $b$ there are integers $u$ and $v$ with $ua + vb = 1$.`, [R`There are integers $u$ and $v$ that have $ua + vb = 1$ for all such $a$ and $b$.`, 'The two integers change with the pair', R`$1 \cdot 3 + (-1) \cdot 2 = 1$, but $1 \cdot 5 + (-1) \cdot 2 = 3$. First the pair is given, then $u$ and $v$ are found.`]],
    [R`Let $c = aj$ and $c = bk$ with integers $j$ and $k$.`, [R`Let $c = abj$ with an integer $j$, so $k = aj$ has $c = bk$.`, 'The product was put in before it was shown', R`Given are two separate facts. That both numbers together divide $c$ is the claim.`]],
    [R`Then $c = uac + vbc = ua(bk) + vb(aj) = ab(uk + vj)$.`, [R`Then $c = uac + vbc = ua(aj) + vb(bk) = ab(uj + vk)$.`, 'Each part got the wrong one of the two forms', R`$ua \cdot aj$ has the factor $a^2$ but no $b$. Put $c = bk$ next to $a$ and $c = aj$ next to $b$.`]],
    R`The bracket is an integer, so $ab$ divides $c$.`],
    extra: ['The number $c$ might be $0$'], steps: ['The equation with $1$ is multiplied by $c$. After that each part has both factors.'] },
  { v: { uvwxyz: 'xy', srt: 's' }, claim: `There are irrational positive numbers $x$ and $y$ for which $x^y$ is rational.`, rows: [
    R`Let $s = \sqrt2^{\sqrt2}$. This number is rational or irrational.`,
    [R`If $s$ is rational, take $x = \sqrt2$ and $y = \sqrt2$. Then $x^y = s$.`, [R`If $s$ is rational, take $x = s$ and $y = \sqrt2$, both irrational. Then $x^y = 2$.`, 'In this case one of the numbers is not irrational', R`Here $s$ is supposed to be rational, so it can’t be used as $x$. Take $\sqrt2$ twice.`]],
    [R`If $s$ is irrational, take $x = s$ and $y = \sqrt2$. Then $x^y = \sqrt2^{\sqrt2 \cdot \sqrt2} = \sqrt2^2 = 2$.`, [R`If $s$ is irrational, take $x = s$ and $y = \sqrt2$. Then $x^y = \sqrt2^{\sqrt2 + \sqrt2} = \sqrt2^{2\sqrt2}$.`, 'For a power of a power the exponents are multiplied', R`$(b^m)^n = b^{mn}$. Here $\sqrt2 \cdot \sqrt2 = 2$.`]],
    [R`One of the two cases holds, so there are such numbers.`, [R`Both cases give the same pair. So $x = s$ and $y = \sqrt2$ are such numbers.`, 'This choice belongs to only one of the cases', R`It was made under the supposition that $s$ is irrational. In the other case the pair is $\sqrt2$ and $\sqrt2$.`]]],
    extra: ['The number $s$ might be neither rational nor irrational'], steps: ['The proof doesn’t say which case holds, and it needn’t: each of them ends with a pair.'] },
  { v: { f: 'f', uvwxyz: 'xy' }, claim: `Let $|f(x) - f(y)| \\le ${p}(x - y)^2$ for all real $x$ and $y$. Then $f$ is constant.`, rows: [
    [`Let $x < y$, and let $n \\ge 1$ be any integer. Cut the way from $x$ to $y$ into $n$ equal steps.`, [`Let $x < y$, and choose the integer $n$ with $\\frac{${p}(y - x)^2}{n} = 0$. Cut the way from $x$ to $y$ into $n$ equal steps.`, 'No integer has the property that is asked for', `A fraction with a positive number on top is never $0$. Keep $n$ arbitrary.`]],
    [`Each step has the length $\\frac{y - x}{n}$, so $f$ changes by at most $\\frac{${p}(y - x)^2}{n^2}$.`, [`Each step has the length $\\frac{y - x}{n}$, so $f$ changes by at most $\\frac{${p}(y - x)}{n^2}$.`, 'The length of the step was not squared completely', `$\\left(\\frac{y - x}{n}\\right)^2 = \\frac{(y - x)^2}{n^2}$. For $y - x > 1$ the smaller bound is not justified.`]],
    [`The $n$ steps together change it by at most $n \\cdot \\frac{${p}(y - x)^2}{n^2} = \\frac{${p}(y - x)^2}{n}$.`, [`The $n$ steps together change it by at most $\\frac{${p}(y - x)^2}{n^2}$ as well.`, 'The changes of all the steps have to be added', `Each of the $n$ steps may change $f$ by that much.`]],
    [`This holds for every $n$, so $|f(x) - f(y)|$ is below every positive number, and it is $0$.`, [`For a large $n$ this is very small, so for such an $n$ it is $0$.`, 'A very small number is still not zero', `For one $n$ you only get a small bound. That $|f(x) - f(y)|$ stays below all of them makes it $0$.`]]],
    extra: ['The steps might have different lengths'], steps: ['$x$ and $y$ stay fixed while $n$ grows. The left side doesn’t contain $n$.'] },
]; };

// ---------- 32: maps that keep structure
export const B32 = [
  { v: { S: 'GH', f: 'f', abcd: 'ab', uvwxyz: 'uv' }, claim: `${PLAIN}Then the values of $f$ form a subgroup of $H$.`, rows: [
    R`The identity is a value, because $f(e) = e$.`,
    [R`Let $u$ and $v$ be values: $u = f(a)$ and $v = f(b)$ with $a, b \in G$.`, [R`Let $u$ and $v$ be values: $u = f(a)$ and $v = f(a)$ with $a \in G$.`, 'Two values come from two elements', R`With one $a$ for both you only treat $u = v$.`]],
    [R`Then $uv = f(a)f(b) = f(ab)$ is a value.`, [R`As $H$ is a group, $uv \in H$, so $uv$ is a value.`, 'Lying in the target does not make it a value', R`$f$ need not reach all of $H$. Show an element that is sent to $uv$: it is $ab$.`]],
    [R`And $u^{-1} = f(a)^{-1} = f(a^{-1})$ is a value.`, [R`And $u^{-1} = f^{-1}(a)$ is a value.`, 'The inverse of an element was taken for an inverse map', R`$u^{-1}$ is the element of $H$ that undoes $u$. $f$ need not have an inverse map at all.`]]],
    extra: ['The group $G$ might be infinite'], steps: ['To show that something is a value, name an element that is sent to it.'] },
  { v: { S: 'GH', f: 'f', abcd: 'ab', uvwxyz: 'uv' }, claim: R`Let $f: G \to H$ be a bijective homomorphism of groups. Then its inverse map $f^{-1}$ is a homomorphism, too.`, rows: [
    [R`Let $u, v \in H$, and put $a = f^{-1}(u)$ and $b = f^{-1}(v)$. So $f(a) = u$ and $f(b) = v$.`, [R`Let $u, v \in H$, and put $a = f(u)^{-1}$ and $b = f(v)^{-1}$. So $f(a) = u$ and $f(b) = v$.`, 'The map was applied to elements of its target', R`$f$ takes elements of $G$. The map $f^{-1}$ goes from $H$ to $G$, and that is what is needed.`]],
    [R`As $f$ is a homomorphism, $f(ab) = f(a)f(b) = uv$.`, [R`As $f^{-1}$ is a homomorphism, $ab = f^{-1}(uv)$, and so $f(ab) = uv$.`, 'The claim itself is used as the reason', R`What is known is that $f$ is a homomorphism. Work with $f$ and go back at the end.`]],
    [R`So $f^{-1}(uv) = ab = f^{-1}(u)f^{-1}(v)$.`, [R`So $f^{-1}(uv) = ba = f^{-1}(v)f^{-1}(u)$, as an inverse turns the order round.`, 'That rule is about elements and not about maps', R`$(ab)^{-1} = b^{-1}a^{-1}$ speaks of inverse elements. Here $f(ab) = uv$ says $f^{-1}(uv) = ab$.`]]],
    extra: ['A bijective map can have two inverses'], steps: ['Carry the question over to where the product is known to be kept, and come back.'] },
  { v: { S: 'GH', f: 'f', abcd: 'a', n: 'nm', qkt: 'q', rst: 'r' }, claim: `${PLAIN}Let $n$ be the order of $a \\in G$. Then the order $m$ of $f(a)$ divides $n$. (The order of $a$ is the least $n \\ge 1$ with $a^n = e$.)`, rows: [
    [R`We have $f(a)^n = f(a^n) = f(e) = e$.`, [R`We have $f(a)^n = f(a^n) = f(e) = e$. So the order of $f(a)$ is $n$.`, 'A smaller exponent may be enough after the map', R`$f$ can send everything to $e$, and then the order is $1$. Known is only that $n$ is one exponent that works.`]],
    [R`Divide with remainder: $n = qm + r$ with $0 \le r < m$.`, [R`Divide with remainder: $n = qm + r$ with $0 < r < m$.`, 'The remainder may be zero', R`It will turn out to be $0$. So $r = 0$ must be allowed.`]],
    R`Then $e = f(a)^n = (f(a)^m)^q f(a)^r = f(a)^r$.`,
    [R`As $m$ is the order of $f(a)$ and $r < m$, $r = 0$. So $m$ divides $n$.`, [R`As $n$ is the order of $a$ and $r < n$, $r = 0$. So $m$ divides $n$.`, 'This speaks about powers of a different element', R`$f(a)^r = e$ is about $f(a)$, and its order is $m$. From it $a^r = e$ does not follow.`]]],
    extra: ['The order of the image might be infinite'], steps: ['Division with remainder is the usual way to show that one number divides another.'] },
  { v: { f: 'f', cabd: 'c', n: 'n' }, claim: R`Let $f: \mathbb{Z} \to \mathbb{R}$ satisfy $f(j + n) = f(j) + f(n)$, and put $c = f(1)$. Then $f(n) = cn$ for every integer $n$.`, rows: [
    [R`For $n \ge 1$, $f(n) = f(1 + \dots + 1) = f(1) + \dots + f(1) = cn$.`, [R`For $n \ge 1$, $f(n) = f(1 \cdot n) = f(1)f(n) = cn$.`, 'The map keeps sums and not products', R`Nothing is known about $f$ of a product. Write $n$ as a sum of ones.`]],
    [R`For $n = 0$, $f(0) = f(0) + f(0)$ gives $f(0) = 0 = c \cdot 0$.`, [R`For $n = 0$, the first line gives $f(0) = c \cdot 0 = 0$.`, 'The first line speaks only of positive integers', R`$0$ is not a sum of one or more ones. It has to be done separately.`]],
    [R`For $n \le -1$, $0 = f(n + (-n)) = f(n) + f(-n)$, so $f(n) = -f(-n) = -c(-n) = cn$.`, [R`For $n \le -1$, $f(n) = f(1 + \dots + 1)$ with $n$ ones, and again this is $cn$.`, 'A sum can’t have a negative number of terms', R`Use the opposite number: $-n$ is positive, and $f(n) + f(-n) = f(0)$.`]],
    R`So $f(n) = cn$ holds for every integer $n$.`],
    extra: ['The number $c$ might be irrational'], steps: ['A structure map on $\\mathbb{Z}$ is fixed by its value at $1$. The three cases show why.'] },
  { v: { GKHA: 'G', f: 'f', abcd: 'a', n: 'n' }, claim: R`Let $G$ be a finite group, and let $f: G \to \mathbb{R}$ satisfy $f(xy) = f(x) + f(y)$. Then $f(a) = 0$ for every $a \in G$.`, rows: [
    [R`Let $a \in G$. As $G$ is finite, $a^n = e$ for some $n \ge 1$.`, [R`Let $a \in G$. As $G$ is finite, $a^n = e$ for every $n \ge 1$.`, 'Only certain powers are the identity', R`For $n = 1$ it would say $a = e$. A finite group gives you one such $n$.`]],
    [R`The rule gives $f(e) = 0$ and $f(a^n) = nf(a)$. So $nf(a) = f(e) = 0$.`, [R`The rule gives $f(e) = 1$ and $f(a^n) = f(a)^n$. So $f(a)^n = 1$.`, 'In the target the operation is adding', R`Products go to sums, powers to multiples, and the identity to $0$.`]],
    [R`As $n \ne 0$, $f(a) = 0$.`, [R`As $n \ne 0$, $f(a) = 0 = f(e)$, and so $a = e$.`, 'Equal values do not make the elements equal', R`Nobody said that $f$ is injective. In fact everything goes to $0$.`]]],
    extra: ['A finite group may have an element without finite order'], steps: ['On the left every element has finite order. On the right only $0$ has.'] },
  { v: { XY: 'XY', f: 'f', UVWST: 'UV', abcp: 'p' }, claim: R`Let $f: X \to Y$ be continuous and $X$ connected. Then the set $f(X)$ of all values is connected.`, rows: [
    [R`Suppose not. Then there are open $U, V \subseteq Y$ that cover $f(X)$, each with a point of $f(X)$, and no point of $f(X)$ lies in both.`, [R`Suppose not. Then there are open $U, V \subseteq Y$ that cover $Y$, are not empty, and have no point in common.`, 'The claim is about the values, not about all of $Y$', R`$Y$ may well fall into two pieces, one of which $f$ never enters. The supposition has to be about $f(X)$.`]],
    [R`As $f$ is continuous, $f^{-1}(U)$ and $f^{-1}(V)$ are open.`, [R`As $f$ is continuous, $f^{-1}(U)$ and $f^{-1}(V)$ are open and connected.`, 'A preimage can fall into several pieces', R`For $f(x) = x^2$ on the line the preimage of $(1, 4)$ has two pieces.`]],
    [R`Every $p \in X$ has $f(p)$ in exactly one of $U$ and $V$. So $p$ is in exactly one of the preimages.`, [R`No point lies in both $U$ and $V$, so $f$ is injective, and every $p \in X$ is in exactly one of the preimages.`, 'Nothing about different points was shown', R`Many points of $X$ can go to one point of $U$. What counts is only where $f(p)$ lies.`]],
    R`Neither preimage is empty. So $X$ falls into two open pieces, which contradicts the assumption.`],
    extra: ['The preimages might not be open'], steps: ['Tear the image, and the tear goes back to $X$ by preimages.'] },
  { v: { ABCMP: 'AB' }, claim: R`Let $A$ and $B$ be square matrices of one size, and let $B$ have an inverse. Then $\det(BAB^{-1}) = \det A$.`, rows: [
    [R`The determinant keeps products: $\det(BAB^{-1}) = \det B \cdot \det A \cdot \det B^{-1}$.`, [R`We may exchange $A$ and $B^{-1}$: $BAB^{-1} = BB^{-1}A = A$.`, 'Matrices may not be exchanged in a product', R`Usually $BAB^{-1} \ne A$. Exchanging is allowed only after the map, among numbers.`]],
    [R`These are numbers, so they may be exchanged: $\det B \cdot \det B^{-1} \cdot \det A$.`, [R`These are numbers, so they may be exchanged: $\det B \cdot \det B^{-1} \cdot \det A$. In the same way $BAB^{-1} = A$.`, 'What holds for the values need not hold before the map', R`Numbers commute, matrices don’t. The map forgets the difference between $BA$ and $AB$.`]],
    [R`Here $\det B \cdot \det B^{-1} = \det(BB^{-1}) = 1$, so $\det A$ is left.`, [R`Here $\det B^{-1} = -\det B$, so the two cancel and $\det A$ is left.`, 'The inverse of a number was taken for its opposite', R`$\det B^{-1}$ is $\frac{1}{\det B}$. The product of the two is $1$.`]]],
    extra: ['The determinant of a product is a sum'], steps: ['A homomorphism into a commutative group can’t see the order of the factors.'] },
  { v: { XYMN: 'XY', f: 'f', stuvwxyz: 'xy' }, claim: R`Let $f: X \to Y$ be a map between metric spaces that keeps all distances: $d(f(x), f(y)) = d(x, y)$. Then $f$ is injective.`, rows: [
    [R`Let $f(x) = f(y)$.`, [R`We want to show that $x = y$. So suppose that $x = y$.`, 'The proof starts from what it should show', R`Every map has $f(x) = f(y)$ for $x = y$. For “injective” you begin with equal values.`]],
    [R`Then $d(x, y) = d(f(x), f(y)) = 0$.`, [R`Then $x$ and $y$ have the same distance to every point, because $f$ is constant.`, 'Two equal values do not make a map constant', R`Only the values at $x$ and $y$ are known to be equal. Look at the distance of these two.`]],
    [R`In a metric space distance $0$ means equal, so $x = y$.`, [R`In a metric space distance $0$ means equal, so $x = y$. And so $f$ is bijective.`, 'That every point is reached was not shown', R`$x \mapsto x + 1$ on $[0, \infty)$ keeps all distances and never reaches $0$.`]]],
    extra: ['A distance may be negative'], steps: ['A map that keeps distances can’t bring two points together.'] },
  { v: { f: 'f', uvwxyz: 'xy', abcst: 't' }, claim: R`Let $f: \mathbb{R}^2 \to \mathbb{R}$ be linear and not $0$ everywhere. Then $f$ is surjective.`, rows: [
    [R`Choose a vector $x$ with $f(x) \ne 0$. There is one by assumption.`, [R`Choose any vector $x \ne 0$. Then $f(x) \ne 0$.`, 'Some nonzero vectors may go to zero', R`For $f(u, w) = u$ the vector $(0, 1)$ goes to $0$. The assumption promises one good vector, not that all are good.`]],
    R`Let $t$ be any real number.`,
    [R`Put $y = \frac{t}{f(x)}x$. As $f$ is linear, $f(y) = \frac{t}{f(x)} \cdot f(x) = t$.`, [R`Put $y = x + t$. As $f$ is linear, $f(y) = f(x) + t = t$.`, 'A number can’t be added to a vector', R`$t$ is a number and $x$ a vector. And even if it could be done, $f(x) \ne 0$ would be left over. Stretch $x$ instead.`]],
    [R`So every real $t$ is a value of $f$.`, [R`So every real $t$ is a value of $f$, and different vectors have different values.`, 'The second property was never looked at', R`A linear map from the plane to the line sends a whole line of vectors to $0$.`]]],
    extra: ['The number $t$ may be zero, and then the division fails'], steps: ['One value different from $0$ is enough: a linear map can stretch it to any other.'] },
];
