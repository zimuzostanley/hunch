// Chapter 14, second pass: the rules covariance obeys, what a correlation can and cannot be, zero covariance without independence,
// covariance matrices, hidden causes and mixed groups, and correlation from data.
import { int, pick, sample, shuffle, gcd, round, texMatrix } from '../kit.js';
import { Q, T, val, add, mul, sub, div, tidy, num, dp, nums, exact, claims, truths, faulty, S, chance, co, par, range, pr } from './tools.js';

const nz = (r, a, b) => int(r, a, b) || 1, lin = (a, x, b, y) => `${co(a)}${x} ${b < 0 ? '-' : '+'} ${co(Math.abs(b))}${y}`, shift = (k) => (k ? ` ${k < 0 ? '-' : '+'} ${Math.abs(k)}` : '');

const algebra = [
  [1250, 90, (r) => {
    const sx = int(r, 1, 6), sy = int(r, 1, 6), c = int(r, -sx * sy + 1, sx * sy - 1), a = nz(r, -4, 4), b = nz(r, -4, 4), d = int(r, -9, 9), X = sx * sx, Y = sy * sy; if (!c || a === 1) return null;
    return claims(r, `$\\operatorname{Var}(X) = ${X}$, $\\operatorname{Var}(Y) = ${Y}$ and $\\operatorname{Cov}(X, Y) = ${c}$. Which statements are true?`, [
      ['lin', (v) => `$\\operatorname{Cov}(${co(a)}X${shift(d)}, ${co(b)}Y) = ${v}$`, a * b * c, [a * b * c + d, (a + b) * c, Math.abs(a * b) * c], `Shifts drop out and factors come through: $${par(a)} \\times ${par(b)} \\times ${par(c)} = ${a * b * c}$.`],
      ['sum', (v) => `$\\operatorname{Var}(X + Y) = ${v}$`, X + Y + 2 * c, [X + Y, X + Y + c], `$${X} + ${Y} + 2 \\times ${par(c)} = ${X + Y + 2 * c}$. The cross term counts twice.`],
      ['diff', (v) => `$\\operatorname{Var}(X - Y) = ${v}$`, X + Y - 2 * c, [X - Y, X + Y, X + Y + 2 * c], `$${X} + ${Y} - 2 \\times ${par(c)} = ${X + Y - 2 * c}$. The variances still add.`],
      ['with', (v) => `$\\operatorname{Cov}(X, X + Y) = ${v}$`, X + c, [c, X + Y + c, X], `$\\operatorname{Cov}(X, X) + \\operatorname{Cov}(X, Y) = ${X} + ${par(c)} = ${X + c}$.`],
      ['cross', (v) => `$\\operatorname{Cov}(X + Y, X - Y) = ${v}$`, X - Y, [0, X - Y - 2 * c, X + Y], `The two cross terms cancel: $${X} - ${Y} = ${X - Y}$.`],
      ['corr', (v) => `The correlation of $X$ and $Y$ is $${v}$`, Q(c, sx * sy), [Q(c, X * Y), Q(-c, sx * sy)], `Divide by both standard deviations: $\\frac{${c}}{${sx} \\times ${sy}} = ${T(Q(c, sx * sy))}$.`],
    ], { data: { X, Y, c, a, b, d } });
  }],
  [1500, 100],
  [1700, 110, (r) => {
    const X = int(r, 2, 30), Y = int(r, 2, 30), c = int(r, -15, 15), kind = pick(r, ['c', 'c', 'var']); if (!c || c * c >= X * Y) return null; const t = Q(c, Y), pre = `$\\operatorname{Var}(X) = ${X}$, $\\operatorname{Var}(Y) = ${Y}$ and $\\operatorname{Cov}(X, Y) = ${c}$.`;
    if (kind === 'c') return exact(`${pre} For which $c$ is $X - cY$ uncorrelated with $Y$?`, t, [`$\\operatorname{Cov}(X - cY, Y) = ${c} - ${Y}c$`, `This is 0 when $c = ${T(t)}$.`, 'Taking away $cY$ removes everything in $X$ that a straight line in $Y$ can explain.'], { data: { X, Y, c, kind } });
    return exact(`${pre} The number $c$ is chosen to make $\\operatorname{Var}(X - cY)$ as small as possible. What is that smallest variance?`, sub(X, Q(c * c, Y)), [`$\\operatorname{Var}(X - cY) = ${X} ${c < 0 ? '+' : '-'} ${Math.abs(2 * c)}c + ${Y}c^2$, a parabola in $c$.`, `Its lowest point is at $c = ${T(t)}$, the covariance over $\\operatorname{Var}(Y)$.`, `There it is $${X} - \\frac{${par(c)}^2}{${Y}} = ${T(sub(X, Q(c * c, Y)))}$.`, 'A variance is never negative, so the square of the covariance can never exceed the product of the variances: Cauchy–Schwarz.'], { data: { X, Y, c, kind } });
  }],
  [1900, 130, (r) => {
    const kind = pick(r, ['hand', 'draw', 'multi']);
    if (kind === 'multi') { const n = int(r, 5, 120), ps = pick(r, [[2, 3, 5], [1, 4, 5], [1, 2, 3], [1, 1, 4], [3, 4, 5], [1, 3, 8], [2, 5, 5], [1, 2, 7]]), t = ps[0] + ps[1] + ps[2], [p, q] = shuffle(r, ps).map((k) => Q(k, t)); return exact(`${n} visitors each choose tea, coffee or water, independently, with probabilities $${T(p)}$ for tea and $${T(q)}$ for coffee. What is the covariance of the number who choose tea and the number who choose coffee?`, mul(-n, mul(p, q)), ['Write each count as a sum of indicators, one for each visitor.', 'Different visitors are independent, so only pairs from the same visitor count.', `One visitor cannot choose both, so the covariance there is $0 - ${T(p)} \\times ${T(q)} = ${T(mul(-1, mul(p, q)))}$.`, `Times ${n}: $${T(mul(-n, mul(p, q)))}$. The counts compete for the same people.`], { data: { kind, n, p: val(p), q: val(q) } }); }
    const n = int(r, 3, 30), v = int(r, 2, 40), k = int(r, 2, n - 1);
    if (kind === 'hand') return exact(`${n} players share a fixed prize at random, all treated alike. Each share has variance ${v}. What is the covariance of two players’ shares?`, Q(-v, n - 1), ['The shares add up to a constant, so the variance of their total is 0.', `That variance is also ${n} variances plus ${n * (n - 1)} equal covariances: $${n} \\times ${v} + ${n * (n - 1)}c = 0$.`, `So $c = ${T(Q(-v, n - 1))}$.`, 'No details of the sharing were needed: a fixed total and equal treatment settle it.'], { data: { kind, n, v } });
    return exact(`A box holds ${n} numbered tickets whose numbers have variance ${v}. You draw ${k} without putting any back. What is the variance of the total of your ${k}?`, mul(mul(k, v), Q(n - k, n - 1)), [`If you drew all ${n}, the total would be fixed: $${n} \\times ${v} + ${n * (n - 1)}c = 0$, so each pair has covariance $c = ${T(Q(-v, n - 1))}$.`, `For ${k} draws: $${k} \\times ${v} + ${k * (k - 1)} \\times ${pr(Q(-v, n - 1))} = ${T(mul(mul(k, v), Q(n - k, n - 1)))}$.`, `With replacement it would be ${k * v}. Each draw uses up some of the spread.`], { data: { kind, n, v, k } });
  }],
];

const limits = [
  [1450, 80, (r) => {
    const rho = int(r, 1, 9) / 10 * pick(r, [1, -1]), a = nz(r, -9, 9), b = int(r, -20, 20), c = nz(r, -9, 9), d = int(r, -20, 20), v = Math.sign(a * c) * rho, k = pick(r, [10, 100, 1000]), f = (m, x, e) => `${co(m)}${x}${shift(e)}`;
    return claims(r, `$X$ and $Y$ have correlation ${rho}. Which statements must be true?`, [
      ['ab', (u) => `$${f(a, 'X', b)}$ and $${f(c, 'Y', d)}$ have correlation $${u}$`, v, [-v, tidy(rho / 10), tidy(-rho / 10)], `Shifts and sizes of factors do nothing. ${a * c < 0 ? 'Exactly one factor is negative, so the sign flips' : 'The signs of the factors agree, so nothing changes'}: $${v}$.`],
      ['swap', (u) => `$Y$ and $X$ have correlation $${u}$`, rho, [-rho, tidy(round(1 / rho, 3))], `The definition treats both alike: $${rho}$.`],
      ['units', `Measuring $X$ in units ${k} times smaller multiplies the correlation by ${k}`, false, 'That happens to the covariance. In the correlation the standard deviation grows by the same factor.'],
      ['cov', `Measuring $X$ in units ${k} times smaller multiplies the covariance by ${k}`, true, `Every deviation of $X$ becomes ${k} times as large.`],
      ['line', `The best line for $Y$ in terms of $X$ has slope $${rho}$`, false, 'Only if both have the same standard deviation. Correlation says how tightly the points follow a line, not how steep it is.'],
      ['share', `Adding ${Math.abs(b) + 1} to every value of $X$ and of $Y$ leaves the correlation at $${rho}$`, true, 'Adding a constant does not change any deviation from the mean.'],
      ['self', (u) => `$X$ and $${f(a, 'X', b)}$ have correlation $${u}$`, Math.sign(a), [a, tidy(rho * Math.sign(a))], `An exact straight line, ${a > 0 ? 'rising' : 'falling'}: the correlation is $${Math.sign(a)}$, whatever the slope.`],
    ], { data: { rho, a, b, c, d, k } });
  }],
  [1600, 100, (r) => {
    const s = int(r, 1, 12), t = int(r, 1, 12), a = int(r, 1, 4), b = int(r, 1, 4), kind = pick(r, ['range', 'range', 'hit']), pre = `$X$ has standard deviation ${s} and $Y$ has standard deviation ${t}.`, A = a * s, B = b * t, L = lin(a, 'X', b, 'Y'); if (A === B) return null;
    if (kind === 'range') return nums(`${pre} Nothing is known about how they are related. What are the smallest and largest possible standard deviations of $${L}$?`, [['Smallest', Math.abs(A - B)], ['Largest', A + B]], [`$${co(a)}X$ has standard deviation ${A} and $${co(b)}Y$ has ${B}.`, `The variance is $${A * A} + ${B * B} + 2\\rho \\times ${A} \\times ${B}$, with $\\rho$ anywhere from $-1$ to 1.`, `At $\\rho = 1$ it is $(${A} + ${B})^2$; at $\\rho = -1$ it is $(${A} - ${B})^2$.`, 'Spreads behave like the lengths of two arrows laid end to end: this is the triangle inequality.'], { data: { kind, A, B } });
    const S2 = int(r, Math.abs(A - B) + 1, A + B - 1), rho = Q(S2 * S2 - A * A - B * B, 2 * A * B); return exact(`${pre} The standard deviation of $${L}$ is ${S2}. What is the correlation of $X$ and $Y$?`, rho, [`$${S2}^2 = ${A}^2 + ${B}^2 + 2\\rho \\times ${A} \\times ${B}$`, `$${S2 * S2} - ${A * A + B * B} = ${2 * A * B}\\rho$, so $\\rho = ${T(rho)}$.`, 'It is the cosine rule for a triangle: a correlation is the cosine of an angle.'], { data: { kind, A, B, S2 } });
  }],
  [1800, 130, (r) => {
    const a = int(r, -19, 19) / 20, b = int(r, -19, 19) / 20, w = Math.sqrt((1 - a * a) * (1 - b * b)); if (!a || !b) return null; const [x, y, z] = pick(r, [['height', 'arm length', 'reach'], ['maths marks', 'physics marks', 'music marks'], ['share A', 'the market', 'share B'], ['rainfall', 'river level', 'crop yield'], ['speed', 'fuel use', 'noise']]);
    return nums(`The correlation of ${x} with ${y} is ${a}. The correlation of ${y} with ${z} is ${b}. Between which two values must the correlation of ${x} with ${z} lie? Give 3 decimal places.`, [['Lowest', a * b - w, 0.0015], ['Highest', a * b + w, 0.0015]], ['Standardise all three. They act as arrows of length 1, and a correlation is the cosine of the angle between two of them.', `The angles are $\\alpha = ${round((Math.acos(a) * 180) / Math.PI, 1)}°$ and $\\beta = ${round((Math.acos(b) * 180) / Math.PI, 1)}°$.`, 'Swing the third arrow round the middle one. The extremes come when all three lie in one plane: $\\cos(\\alpha + \\beta)$ and $\\cos(\\alpha - \\beta)$.', `$${tidy(a * b)} \\pm \\sqrt{(1 - ${round(a * a, 4)})(1 - ${round(b * b, 4)})}$, so from ${round(a * b - w, 3)} to ${round(a * b + w, 3)}.`, a * b - w < 0 && a * b + w > 0 ? 'Even the sign is not settled: correlation does not pass along a chain.' : 'Here both links are strong enough to fix the sign.'], { data: { a, b } });
  }],
  [1950, 140, (r) => {
    const kind = pick(r, ['low', 'low', 'max', 'mean']), n = int(r, 3, 60);
    if (kind === 'max') { const d = int(r, 3, 60), k = int(r, 1, d - 1); if (gcd(k, d) > 1 || Math.floor(d / k) < 2 || d > 9 * k + 30) return null; const m = Math.floor(d / k) + 1; return num(`Every two of a set of variables have correlation $-\\frac{${k}}{${d}}$. What is the largest number of variables there can be?`, m, ['Standardise them, so each variance is 1, and add up all $n$.', `The variance of the total is $n - n(n - 1)\\frac{${k}}{${d}}$, and no variance is negative.`, `So $n - 1 \\le \\frac{${d}}{${k}}$, which gives $n \\le ${m}$.`, 'Two variables can be opposites. Many cannot all be opposed to one another.'], { data: { kind, k, d } }); }
    if (kind === 'mean') { const p = int(r, 1, 9), v = int(r, 1, 40), R = Q(p, 10); return exact(`${n} measurements each have variance ${v}, and every two have correlation $${T(R)}$. What is the variance of their mean?`, mul(v, add(Q(1, n), mul(R, Q(n - 1, n)))), [`The total has variance $${n} \\times ${v} + ${n * (n - 1)} \\times ${T(R)} \\times ${v}$.`, `Divide by $${n}^2$: $${T(mul(v, add(Q(1, n), mul(R, Q(n - 1, n)))))}$`, `However many you take, it never falls below $${T(mul(v, R))}$: averaging removes only what is not shared.`], { data: { kind, n, v, R: val(R) } }); }
    const v = int(r, 1, 20); return exact(`${n} variables each have variance ${v}, and every two have the same correlation $\\rho$. What is the lowest possible value of $\\rho$?`, Q(-1, n - 1), ['Look at the variance of the total, which cannot be negative.', `It is $${n} \\times ${v} + ${n * (n - 1)} \\times ${v}\\rho$.`, `So $\\rho \\ge -\\frac{1}{${n - 1}}$. It is reached when the total is constant.`, `The bound is $-1$ only for two variables. With ${n}, they cannot all oppose one another.`], { data: { kind, n, v } });
  }],
];

const zero = [
  [1450, 110, (r) => {
    const a = int(r, 1, 6), h = int(r, 1, 7), k = int(r, 2, 5), b = int(r, 1, 6), x0 = int(r, -9, 4), mid = x0 + 2 * a, m = r() < 0.5 ? mid : mid + pick(r, [-1, 1]) * int(r, 1, a + 1), lo = int(r, 1, 6), hi = r() < 0.5 ? lo : int(r, 1, 7), j = r() < 0.5 ? k : int(r, 2, 5), P = r() < 0.5 ? Q(1, 2) : pick(r, [Q(1, 3), Q(2, 3), Q(1, 4), Q(3, 4), Q(2, 5), Q(3, 5)]), half = P[1] === 2, all = [
      ['sq', `$X$ uniform on $\\{${[0, 1, 2, 3, 4].map((i) => x0 + i * a).join(', ')}\\}$, $Y = ${m ? `(X ${m < 0 ? '+' : '-'} ${Math.abs(m)})` : 'X'}^2 + ${b}$`, m === mid ? 'zero' : 'cov', m === mid ? `The parabola is centred at the middle value ${mid}, so its two halves cancel. Yet $X$ fixes $Y$.` : `The parabola is centred at ${m}, but the values of $X$ at ${mid}. One side outweighs the other.`, [x0, a, m, b]],
      ['cube', `$X$ uniform on $\\{${-a}, 0, ${a}\\}$, $Y = X^3 + ${b}$`, 'cov', 'The two always deviate in the same direction, so the covariance is positive.', [a, b]],
      ['abs', `$X$ uniform on $(${-lo}, ${hi})$, $Y = ${co(k)}|X|$`, lo === hi ? 'zero' : 'cov', lo === hi ? 'The falling half of the V cancels the rising half, yet $X$ fixes $Y$.' : 'The two arms of the V are not equally long, so they don’t cancel.', [lo, hi, k]],
      ['circle', `$(X, Y)$ uniform on the circle $x^2 + y^2 = ${a * a}$`, 'zero', 'By symmetry the covariance is 0, but $X^2 + Y^2$ is fixed.', [a]],
      ['sumdiff', `$X$ the sum and $Y$ the difference (first minus second) of a fair ${2 * k}-sided die and a fair ${2 * j}-sided one`, j === k ? 'zero' : 'cov', j === k ? `$\\operatorname{Var}(D_1) - \\operatorname{Var}(D_2) = 0$. But a sum of ${4 * k} forces the difference to be 0.` : 'The covariance is $\\operatorname{Var}(D_1) - \\operatorname{Var}(D_2)$, and the dice have different variances.', [2 * k, 2 * j]],
      ['indep', `$X$ and $Y$ two separate rolls of a fair ${2 * k}-sided die`, 'ind', 'Separate rolls are independent, and that makes the covariance 0 as well.', [2 * k]],
      ['part', `$X$ the first and $Y$ the sum of two fair ${2 * k}-sided dice`, 'cov', 'The covariance is the variance of the first die.', [2 * k]],
      ['heads', `$X$ the heads and $Y$ the tails in ${h + 1} fair flips`, 'cov', `$Y = ${h + 1} - X$ exactly, so the covariance is $-\\operatorname{Var}(X)$.`, [h + 1]],
      ['sign', `$X$ uniform on $\\{${-a}, ${a}\\}$, $Y = X \\cdot Z$ where $Z$ is a separate fair choice of $\\pm 1$`, 'ind', `$Y$ is $\\pm ${a}$ with equal chances whichever value $X$ takes.`, [a]],
      ['size', `$X$ uniform on $\\{${-2 * a}, ${-a}, ${a}, ${2 * a}\\}$, $Y = X \\cdot Z$ where $Z$, separate from $X$, is 1 with probability $${T(P)}$ and otherwise $-1$`, half ? 'zero' : 'cov', half ? 'The fair sign kills the covariance, but the sizes of $X$ and $Y$ are always equal.' : `The covariance is $E[Z]E[X^2]$, and $E[Z] = 2 \\cdot ${T(P)} - 1$ is not 0.`, [a, P[0] / P[1]]],
    ];
    const it = sample(r, all, 4); return truths(r, 'In which cases is the covariance of $X$ and $Y$ zero although the two are dependent?', it.map((c) => [c[1], c[2] === 'zero', c[3]]), { head: 'Case', yes: 'fits', no: 'does not', data: { cases: it.map((c) => [c[0], ...c[4]]) } });
  }],
  [1650, 120, (r) => {
    const n = int(r, 3, 5), xs = sample(r, range(-6, 9), n).sort((x, y) => x - y), avg = (f) => Q(xs.reduce((t, x) => t + f(x), 0), n), m1 = avg((x) => x), m2 = avg((x) => x * x), m3 = avg((x) => x ** 3), v = sub(m2, mul(m1, m1)), c2 = sub(m3, mul(m1, m2)), c = div(c2, mul(2, v));
    return exact(`$X$ is equally likely to be any of $${xs.join(', ')}$. For which $c$ is $X$ uncorrelated with $(X - c)^2$?`, c, ['Expand: $(X - c)^2 = X^2 - 2cX + c^2$, and the constant does not count.', `So the covariance is $\\operatorname{Cov}(X, X^2) - 2c\\operatorname{Var}(X)$.`, `$\\operatorname{Var}(X) = ${T(v)}$ and $\\operatorname{Cov}(X, X^2) = E[X^3] - E[X]E[X^2] = ${T(c2)}$.`, `$c = ${T(c2)} \\div ${pr(mul(2, v))} = ${T(c)}$`, 'Some parabola always hides from covariance, although it is a function of $X$.'], { data: { xs } }, 999);
  }],
  [1800, 120, (r) => {
    const p = chance(r, [3, 4, 5, 6, 7, 8, 9, 10, 12]), q = chance(r, [3, 4, 5, 6, 7, 8, 9, 10, 12]), a = int(r, 2, 30), b = int(r, 2, 30), pq = mul(p, q), [A, B] = pick(r, [['A', 'B'], ['C', 'D'], ['E', 'F'], ['G', 'H']]), I = `1_${A}`, J = `1_${B}`;
    return faulty(r, [
      { bad: -1, claim: `$X$ takes only the values 0 and ${a}, $Y$ only 0 and ${b}, with $P(X = ${a}) = ${T(p)}$ and $P(Y = ${b}) = ${T(q)}$. If their covariance is 0, they are independent.`, lines: [`Write $X = ${a}I$ and $Y = ${b}J$, where $I$ and $J$ take the values 0 and 1.`, `$\\operatorname{Cov}(X, Y) = ${a * b}\\operatorname{Cov}(I, J)$, so $\\operatorname{Cov}(I, J) = 0$.`, `That says $P(I = 1, J = 1) = P(I = 1)P(J = 1) = ${T(pq)}$.`, 'With two values each, this one cell and the margins fix the whole table, and every cell is a product. So they are independent.'], steps: ['With only two values each, zero covariance is enough.', 'With three or more values it is not: one number cannot fix every cell.'] },
      { bad: 2, claim: `$P(${A}) = ${T(p)}$ and $P(${B}) = ${T(q)}$, and the indicators $${I}$ and $${J}$ have covariance 0. Then $${A}$ and $${B}$ cannot both happen.`, lines: [`$${I} ${J}$ is the indicator that both happen, so its mean is $P(${A} \\cap ${B})$.`, `$\\operatorname{Cov}(${I}, ${J}) = P(${A} \\cap ${B}) - ${T(p)} \\times ${T(q)}$.`, `The covariance is 0, so $P(${A} \\cap ${B}) = 0$.`, 'So the two cannot both happen.'], why: `Zero covariance makes $P(${A} \\cap ${B})$ equal to $${T(pq)}$, not to 0.`, fix: 'Zero covariance here means independence, which is the opposite of excluding each other.' },
      { bad: 1, claim: `$X$ is uniform on $(${-a}, ${a})$ and $Y = ${b}X^2$. Then $X$ and $Y$ are independent.`, lines: [`$E[X] = 0$ and $E[XY] = ${b}E[X^3] = 0$, so $\\operatorname{Cov}(X, Y) = 0$.`, 'Zero covariance means that neither variable tells us anything about the other.', 'So $X$ and $Y$ are independent.'], why: `Zero covariance rules out only a straight-line trend. If $X = ${a - 1}$ then $Y$ is exactly ${b * (a - 1) ** 2}.`, fix: '$X$ fixes $Y$ completely, so they are as dependent as can be.' },
      { bad: 2, claim: `$\\operatorname{Cov}(X, Y) = 0$, $\\operatorname{Var}(X) = ${a}$ and $\\operatorname{Var}(Y) = ${b}$. Then $\\operatorname{Var}(XY) = ${a * b}$ whenever both means are 0.`, lines: ['$E[XY] = \\operatorname{Cov}(X, Y) + E[X]E[Y] = 0$.', 'So $\\operatorname{Var}(XY) = E[X^2Y^2]$.', `This is $E[X^2]E[Y^2] = ${a} \\times ${b}$, as the covariance is 0.`, `So $\\operatorname{Var}(XY) = ${a * b}$.`], why: 'Zero covariance splits $E[XY]$, not $E[X^2Y^2]$. The squares can still move together.', fix: 'Independence would allow it. Zero covariance does not.' },
    ], ['A mean of a product never equals the product of the means.', 'Covariance is defined only for variables with mean 0.', 'An indicator has no variance.', 'A covariance of 0 is only possible when one of the two variables is constant, so the argument starts from something that can’t happen.'], { data: { p: val(p), q: val(q), a, b } });
  }],
];

const matrices = [
  [1500, 100, (r) => {
    const L = [[int(r, 1, 3), 0, 0], [int(r, -2, 2), int(r, 1, 3), 0], [int(r, -2, 2), int(r, -2, 2), int(r, 1, 3)]], M = L.map((a) => L.map((b) => a.reduce((t, x, i) => t + x * b[i], 0))), a = [nz(r, -3, 3), nz(r, -3, 3), int(r, -2, 2)], kind = pick(r, ['var', 'var', 'cov']), t = (k, x) => (k ? `${k < 0 ? '-' : '+'} ${co(Math.abs(k))}${x}` : ''), comb = `${co(a[0])}X_1 ${t(a[1], 'X_2')} ${t(a[2], 'X_3')}`.trim(), Ma = M.map((row) => row.reduce((s, x, j) => s + x * a[j], 0)), pre = `$(X_1, X_2, X_3)$ has covariance matrix $${texMatrix(M)}$.`;
    if (kind === 'var') return num(`${pre} What is $\\operatorname{Var}(${comb})$?`, a.reduce((s, x, i) => s + x * Ma[i], 0), ['Every pair of terms gives its two coefficients times its entry in the matrix. Off the diagonal each pair appears twice.', `Matrix times coefficients: $(${Ma.join(', ')})$.`, `Then coefficients times that: $${a.map((x, i) => `${par(x)} \\times ${par(Ma[i])}`).join(' + ')} = ${a.reduce((s, x, i) => s + x * Ma[i], 0)}$.`], { data: { M, a, kind } });
    const j = int(r, 1, 3); return num(`${pre} What is $\\operatorname{Cov}(${comb}, X_${j})$?`, Ma[j - 1], [`Covariance is linear in each slot, so combine the entries of row ${j}.`, `$${a.map((x, i) => `${par(x)} \\times ${par(M[j - 1][i])}`).join(' + ')} = ${Ma[j - 1]}$`], { data: { M, a, kind, j } });
  }],
  [1700, 120, (r) => {
    const s = range(1, 3).map(() => int(r, 1, 5)), made = shuffle(r, range(0, 5)).slice(0, 4).map((k) => {
      const a = int(r, 1, 9), b = int(r, 1, 9), m = Math.floor(Math.sqrt(a * b - 0.01)), c = int(r, 1, Math.max(1, m)) * pick(r, [1, -1]), big = (m + int(r, 1, 3)) * pick(r, [1, -1]);
      if (k === 0) return c * c <= a * b ? [[[a, c], [c, b]], true, `$${par(c)}^2 = ${c * c}$ is at most $${a} \\times ${b} = ${a * b}$, so the correlation is allowed.`] : null; if (k === 1) return big * big > a * b ? [[[a, big], [big, b]], false, `$${par(big)}^2 = ${big * big}$ is more than $${a} \\times ${b} = ${a * b}$: the correlation would be beyond 1.`] : null;
      if (k === 2) return [[[a, c], [-c, b]], false, 'It is not symmetric, and the covariance of $X$ with $Y$ is that of $Y$ with $X$.']; if (k === 3) return [[[a, c], [c, -b]], false, `A variance of $${-b}$ is impossible.`];
      if (k === 4) { const v = int(r, 2, 9), e = int(r, 1, v - 1), sum3 = 3 * v - 6 * e; return [[[v, -e, -e], [-e, v, -e], [-e, -e, v]], sum3 >= 0, sum3 >= 0 ? `The hardest test is the variance of the total, $3 \\times ${v} - 6 \\times ${e} = ${sum3}$, and it passes.` : `Each pair is fine alone, but the total would have variance $3 \\times ${v} - 6 \\times ${e} = ${sum3}$.`]; }
      const A = int(r, 1, 3), B = int(r, 1, 3) * pick(r, [1, -1]); return [[[A * A, A * B], [A * B, B * B]], true, `This is a variable together with a multiple of itself: correlation $${Math.sign(B)}$, which is allowed.`];
    });
    if (made.some((x) => !x)) return null; return truths(r, 'Which of these could be covariance matrices?', made.map((x) => [`$${texMatrix(x[0])}$`, x[1], x[2]]), { head: 'Matrix', yes: 'is possible', no: 'is not', data: { Ms: made.map((x) => x[0]) } });
  }],
  [1850, 130, (r) => {
    const s = int(r, 1, 12), t = int(r, 1, 12), k = nz(r, -8, 8), c = Q(k * s * t, 10), den = sub(s * s + t * t, mul(2, c)), w = div(sub(t * t, c), den), kind = pick(r, ['w', 'w', 'v']); if (s === t || val(w) <= 0 || val(w) >= 1) return null; const [A, B, unit] = pick(r, [['share A', 'share B', 'return'], ['fund P', 'fund Q', 'return'], ['one gauge', 'another gauge', 'error'], ['crop one', 'crop two', 'yield']]), v = sub(t * t, div(mul(sub(t * t, c), sub(t * t, c)), den));
    const pre = `The ${unit} of ${A} has standard deviation ${s} and that of ${B} has ${t}. Their correlation is ${k / 10}. A mixture puts a share $w$ on the first and $1 - w$ on the second.`, parab = [`$\\operatorname{Cov} = ${k / 10} \\times ${s} \\times ${t} = ${T(c)}$`, `The variance is $${s * s}w^2 + ${t * t}(1 - w)^2 + 2 \\times ${pr(c)}w(1 - w)$.`, `Its slope is 0 when $w = ${T(sub(t * t, c))} \\div ${pr(den)} = ${T(w)}$.`];
    return kind === 'w' ? exact(`${pre} Which $w$ gives the smallest variance?`, w, [...parab, `The first gets ${val(w) > 0.5 ? 'more' : 'less'} because it is the ${s < t ? 'steadier' : 'wilder'} one, but neither is left out.`], { data: { s, t, k, kind } }, 99999) : exact(`${pre} What is the smallest variance it can have?`, v, [...parab, `There the variance is $${T(v)}$, below both ${s * s} and ${t * t}.`, 'Mixing beats the better of the two, unless they move too closely together.'], { data: { s, t, k, kind } }, 99999);
  }],
  [2000, 140, (r) => {
    const [p, q] = pick(r, [[1, 1], [1, 2], [2, 1], [1, 3], [3, 1], [2, 3], [3, 2], [1, -1], [1, -2], [2, -1], [3, -1], [1, -3]]), n = p * p + q * q, lo = int(r, 0, 6) * n + int(r, 0, 4), hi = lo + n * int(r, 1, 5), g = (hi - lo) / n, a = lo + g * p * p, b = lo + g * q * q, c = g * p * q, kind = pick(r, ['both', 'share']), pre = `$(X, Y)$ has covariance matrix $${texMatrix([[a, c], [c, b]])}$. For each direction, take the variance along it, that is, of $uX + vY$ with $u^2 + v^2 = 1$.`; if (a > 99 || b > 99) return null;
    const how = ['The variance along $(u, v)$ is the quadratic form of the matrix, and its extremes are the eigenvalues.', `They add to $${a} + ${b} = ${a + b}$ and multiply to $${a} \\times ${b} - ${par(c)}^2 = ${a * b - c * c}$.`, `So they are ${lo} and ${hi}. The larger belongs to the direction $(${p}, ${q})$, the long axis of the cloud.`];
    return kind === 'both' ? nums(`${pre} What are the smallest and largest?`, [['Smallest', lo], ['Largest', hi]], how, { data: { a, b, c, kind } }) : exact(`${pre} What share of the total variance $\\operatorname{Var}(X) + \\operatorname{Var}(Y)$ lies along the best direction?`, Q(hi, a + b), [...how, `Share: $${T(Q(hi, a + b))}$. This is what is kept when two columns of data are squeezed into one.`], { data: { a, b, c, kind } });
  }],
];

const hidden = [
  [1550, 110],
  [1750, 130, (r) => {
    const n = pick(r, [2, 2, 3]), w = nz(r, -12, 12), mx = range(1, n).map(() => int(r, 0, 9)), my = range(1, n).map(() => int(r, 0, 9)), kind = pick(r, ['tot', 'tot', 'within']), mean = (a) => Q(a.reduce((x, y) => x + y), n), between = sub(Q(mx.reduce((t, x, i) => t + x * my[i], 0), n), mul(mean(mx), mean(my))), total = add(w, between), [G, X, Y] = pick(r, [['schools', 'hours of study', 'marks'], ['age groups', 'exercise', 'blood pressure'], ['towns', 'price', 'sales'], ['departments', 'years served', 'pay']]); if (val(between) === 0 || val(total) === 0) return null;
    const centres = mx.map((x, i) => `$(${x}, ${my[i]})$`).join(n === 2 ? ' and ' : ', ').replace(/, ([^,]*)$/, (s) => s), shown = `The group means of (${X}, ${Y}) are ${centres}.`, flip = Math.sign(val(total)) !== Math.sign(w), how = [`Between the groups: the covariance of the means themselves is $${T(between)}$.`, 'Any deviation is the deviation inside the group plus that of the group’s mean, and the cross terms average to 0.'];
    if (kind === 'tot') return exact(`${['', '', 'Two', 'Three'][n]} equally large ${G} are pooled. ${shown} Inside every group the covariance of ${X} and ${Y} is ${w}. What is it for all the people together?`, total, [...how, `Total: $${w} + ${pr(between)} = ${T(total)}$`, flip ? 'The sign has flipped. The trend across everyone is not the trend inside any group.' : Math.sign(val(between)) === Math.sign(w) ? 'Both parts have the same sign, so pooling only makes the trend stronger.' : 'The two parts pull in opposite directions. The one inside the groups is larger, so its sign stays.'], { data: { n, w, mx, my, kind } });
    return exact(`${['', '', 'Two', 'Three'][n]} equally large ${G} are pooled. ${shown} For everyone together the covariance of ${X} and ${Y} is $${T(total)}$. It is the same inside every group. What is it there?`, w, [...how, `Inside: $${T(total)} - ${pr(between)} = ${w}$`, flip ? 'The sign inside is the opposite of the one seen in the pooled data.' : 'Pooling changed the size of the trend, though not its sign.'], { data: { n, w, mx, my, kind } });
  }],
];

const data = [
  [1350, 120],
  [1650, 110, (r) => {
    const n = int(r, 4, 40), s = int(r, 1, 60), rho = int(r, 1, 9) / 10, k = int(r, 2, 9), S2 = Q(s, 1);
    return claims(r, `${n} data points have sample covariance ${s} (dividing by $n - 1$) and correlation $r = ${rho}$. Which statements must be true?`, [
      ['divn', (v) => `Dividing by $n$ would give covariance $${v}$`, Q(s * (n - 1), n), [s, Q(s * n, n - 1)], `The products add to $${n - 1} \\times ${s}$. Over ${n} that is $${T(Q(s * (n - 1), n))}$, too close to 0 on average.`],
      ['rn', (v) => `Dividing by $n$ everywhere would give $r = ${v}$`, rho, [tidy(round((rho * (n - 1)) / n, 3))], 'The divisor appears above and below and cancels.'],
      ['centre', (v) => `One more point, exactly at the two means, makes the covariance $${v}$`, Q(s * (n - 1), n), [s, 0], `Its product of deviations is 0 and the means stay. The same total $${n - 1} \\times ${s}$ is now divided by ${n}.`],
      ['centrer', (v) => `One more point, exactly at the two means, leaves $r = ${v}$`, rho, [tidy(round((rho * (n - 1)) / n, 3))], 'None of the three sums in $r$ changes.'],
      ['twice', (v) => `Listing every point twice makes the covariance $${v}$`, Q(2 * (n - 1) * s, 2 * n - 1), [s, 2 * s], `The total doubles, and the divisor goes from ${n - 1} to ${2 * n - 1}: $${T(Q(2 * (n - 1) * s, 2 * n - 1))}$.`],
      ['scale', (v) => `Multiplying every $x$ by $-${k}$ makes the covariance $${v}$`, -k * s, [k * s, -k * k * s], `Every deviation of $x$ is multiplied by $-${k}$.`],
      ['scaler', (v) => `Multiplying every $x$ by $-${k}$ makes $r = ${v}$`, -rho, [rho, tidy(round(-rho / k, 3))], 'The size of the factor cancels and its sign does not.'],
      ['far', 'Adding one far-away point cannot change the sign of $r$', false, 'One point far from the rest can outweigh all the others. Always draw the data.'],
    ], { data: { n, s, rho, k } });
  }],
];

export default [
  S('covariance-rules', 'The rules of covariance', algebra, 14),
  S('limits-of-correlation', 'What a correlation can be', limits, '14.1'),
  S('zero-but-dependent', 'Zero covariance, yet dependent', zero),
  S('covariance-matrix', 'The covariance matrix', matrices),
  S('hidden-causes', 'Hidden causes and pooled groups', hidden, '14.2'),
  S('correlation-of-data', 'Correlation from data', data),
];
