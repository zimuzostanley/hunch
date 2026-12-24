// Chapter 13, second pass: the design matrix, least squares as a projection, what holding fixed means, dummies, interactions, overfitting, collinearity, the output table, and logistic regression from odds to decisions.
import { int, pick, sample, shuffle, round, P, X, gb, sum, range, num, nums, table, pickOf, square, fixed, order, verdict, plot, tCdf, tc, either } from './kit.js';

export const film = { 'normal-equations': '13.1', 'extra-predictors': '13.3' };

// response, unit, first predictor, unit, second predictor, unit, cases
const M = [['price', 'thousand pounds', 'size', 'm²', 'age', 'years', 'houses'], ['latency', 'ms', 'payload', 'KB', 'queue length', 'jobs', 'requests'], ['yield', 'kg', 'rainfall', 'cm', 'fertiliser', 'g', 'plots'], ['salary', 'thousand pounds', 'experience', 'years', 'schooling', 'years', 'workers'], ['repair cost', 'pounds', 'age', 'years', 'mileage', 'thousand km', 'vans'], ['exam score', 'points', 'study time', 'hours', 'sleep', 'hours', 'students'], ['fuel use', 'litres', 'distance', 'km', 'load', 'tonnes', 'lorries'], ['heating bill', 'pounds', 'floor area', 'm²', 'insulation', 'cm', 'flats']];
const YES = [['a visitor buys', 'minutes on the page'], ['a customer leaves', 'complaints made'], ['a patient recovers', 'days of treatment'], ['a loan defaults', 'missed bills'], ['a student passes', 'hours of study'], ['a part fails', 'years in use'], ['an email is opened', 'words in the title'], ['a seed sprouts', 'days of rain']];
/** What d = 1 and d = 0 mean for one case of each topic. */
const TWO = { price: ['has a garden', 'has no garden'], latency: ['goes to the new server', 'goes to the old server'], yield: ['is under glass', 'is in the open'], salary: ['works in the capital', 'works elsewhere'], 'repair cost': ['is electric', 'is diesel'], 'exam score': ['has a tutor', 'has no tutor'], 'fuel use': ['pulls a trailer', 'pulls no trailer'], 'heating bill': ['is on the top floor', 'is on a lower floor'] };
const oneOf = (things) => things.replace(/ies$/, 'ys').replace(/s$/, '');
const Cap = (s) => s[0].toUpperCase() + s.slice(1);
const pm = (b, v = '') => `${b < 0 ? '-' : '+'} ${X(Math.abs(b))}${v}`;
const vec = (a) => `(${a.map((v) => P(v)).join(', ')})`;
const mat = (a, b, c, d) => `\\begin{pmatrix}${X(a)} & ${X(b)} \\\\ ${X(c)} & ${X(d)}\\end{pmatrix}`;
const sig = (z) => 1 / (1 + Math.exp(-z));

export default [
  { id: 'design-matrix', name: 'The design matrix', lesson: '13.4', rungs: [
    [1300, 50, (r) => {
      const [y, , , , , , things] = pick(r, M), n = int(r, 12, 400), p = int(r, 1, 6), k = int(r, 3, 7), q = 1 + p + k - 1, f = (a, b, c) => `$X$ is ${a} × ${b}, $X^\\top X$ is ${c} × ${c}`;
      return pickOf(r, `${Cap(y)} is fitted for ${n} ${things} with an intercept, ${p} numerical predictor${p > 1 ? 's' : ''}, and one label that takes ${k} values, coded with 0/1 columns against a baseline. What shapes are $X$ and $X^\\top X$?`, f(n, q, q), [f(n, q + 1, q + 1), f(n, q - 1, q - 1), f(q, n, n), f(n, q, n)], [
        `One row for each of the ${n} ${things}.`,
        `Columns: 1 for the intercept, ${p} for the number${p > 1 ? 's' : ''}, and ${k - 1} for the label, since the baseline needs none. That is ${q}.`,
        `$X^\\top X$ holds the dot product of every column with every column, so it is ${q} × ${q} however many ${things} there are.`,
      ]);
    }],
    [1450, 60, (r) => {
      const [y, , x, u, , , things] = pick(r, M), one = oneOf(things), v = int(r, 2, 30), k = int(r, 0, 2), d = int(r, 0, 1), [L, at] = [pick(r, [['A', 'B', 'C'], ['north', 'south', 'west'], ['old', 'new', 'trial']]), int(r, 0, 2)], tn = ['1, x, d, xd', '1, x, x^2, d', '1, x, d_1, d_2'][k];
      const row = [[1, v, d, v * d], [1, v, v * v, d], [1, v, at === 1 ? 1 : 0, at === 2 ? 1 : 0]][k], W = [[[v, d, v * d], [1, v, d, v + d], [0, v, d, v * d], [1, v, 1 - d, v * (1 - d)]], [[v, v * v, d], [1, v, 2 * v, d], [1, v, v * v, 1 - d], [0, v, v * v, d]], [[1, v, at], [1, v, at === 0 ? 1 : 0, at === 2 ? 0 : 1], [v, at === 1 ? 1 : 0, at === 2 ? 1 : 0], [1, v, 1, at === 2 ? 1 : at === 1 ? 1 : 0]]][k];
      const text = k === 2 ? `where $x$ is ${x} in ${u}, $d_1$ marks group ${L[1]} and $d_2$ marks group ${L[2]}, with ${L[0]} as the baseline. One ${one} has $x = ${v}$ and is in group ${L[at]}` : `where $x$ is ${x} in ${u}, and $d$ is 1 if the ${one} ${TWO[y][0]}, otherwise 0. One ${one} has $x = ${v}$ and ${TWO[y][1 - d]}`;
      return pickOf(r, `A model of ${y} has the columns $${tn}$, ${text}. What is its row of the design matrix?`, vec(row), W.map(vec), [
        `Work out each column for this case, in order: ${vec(row)}.`,
        'The first entry is always 1. It multiplies the intercept, so that every case receives it.',
        k === 0 ? 'The last column is a product made from two others. Least squares treats it like any other column.' : k === 1 ? 'The square is one more column of numbers. The model bends in $x$ but is still a weighted sum of columns.' : `A case in the baseline group has 0 in both dummy columns. A single column holding ${vec([0, 1, 2])} would force the three groups to be evenly spaced.`,
      ]);
    }],
    [1650, 80, (r) => {
      const n = pick(r, [4, 5, 8, 10, 20, 25]), m = int(r, 2, 15), S = n * int(r, 2, 30), my = int(r, 3, 40), b = pick(r, [-3, -2, -1, 1, 2, 3, 4]), a = n * m, c = S + n * m * m, F = (s, t) => `$S_{xx} = ${X(s)}$, $S_{xy} = ${X(t)}$`, xy = b * S + n * m * my;
      if (c > 9000) return null;
      return pickOf(r, `For a straight-line fit, $X^\\top X = ${mat(n, a, a, c)}$ and $X^\\top y = \\begin{pmatrix}${n * my} \\\\ ${xy}\\end{pmatrix}$, with the column of ones first. What are the centred sums $S_{xx} = \\sum(x_i - \\bar x)^2$ and $S_{xy} = \\sum(x_i - \\bar x)(y_i - \\bar y)$?`, F(S, b * S), [F(c, xy), F(c - a, xy - n * my), F(S / n, (b * S) / n)], [
        `Read the entries: $n = ${n}$, $\\sum x = ${a}$, $\\sum x^2 = ${c}$, $\\sum y = ${n * my}$, $\\sum xy = ${xy}$. So $\\bar x = ${m}$ and $\\bar y = ${my}$.`,
        `$S_{xx} = ${c} - ${n} \\times ${m}^2 = ${S}$ and $S_{xy} = ${xy} - ${n} \\times ${m} \\times ${my} = ${b * S}$.`,
        `The slope is $S_{xy}/S_{xx} = ${b}$, just as in the last chapter. The matrix form is the same two equations, stacked.`,
      ]);
    }],
  ] },
  { id: 'cross-products', name: 'Building the normal equations', lesson: '13.4', rungs: [
    [1500, 90, (r) => {
      const n = int(r, 3, 5), x = range(n, () => int(r, 0, 7)), y = range(n, () => int(r, 1, 15)), a = sum(x), c = sum(x.map((v) => v * v)), u = sum(y), v = sum(x.map((w, i) => w * y[i])); if (new Set(x).size < n || a === n || c === a) return null;
      const F = (m, p, q) => `$X^\\top X = ${m}$, $X^\\top y = \\begin{pmatrix}${p} \\\\ ${q}\\end{pmatrix}$`;
      return pickOf(r, 'A line with an intercept is fitted to these points. The column of ones comes first in $X$. What are $X^\\top X$ and $X^\\top y$?', F(mat(n, a, a, c), u, v), [F(mat(n, a, a, a * a), u, a * u), F(mat(n, a, a, c), u, a * u), F(mat(c, a, a, n), u, v), F(mat(1, a, a, c), u, v)], [
        `Each entry is a dot product of two columns. Ones with ones gives $n = ${n}$, ones with $x$ gives $\\sum x = ${a}$, and $x$ with $x$ gives $\\sum x^2 = ${x.map((w) => `${w}^2`).join(' + ')} = ${c}$.`,
        `$X^\\top y$ holds each column with $y$: $\\sum y = ${u}$ and $\\sum xy = ${x.map((w, i) => `${w} \\times ${y[i]}`).join(' + ')} = ${v}$.`,
        'Square or multiply first and add afterwards. The square of a sum is not the sum of the squares.',
      ], table(['x', 'y'], x.map((w, i) => [w, y[i]])));
    }],
  ] },
  { id: 'least-squares-slopes', name: 'Normal equations by calculus', lesson: '13.12', rungs: [
    [1650, 90, (r) => {
      const n = int(r, 3, 12), a = int(r, 2, 30), c = Math.ceil((a * a) / n) + int(r, 2, 30), u = int(r, 5, 60), v = int(r, 5, 90), t0 = int(r, -3, 5), t1 = int(r, -2, 4), p = n * t0 + a * t1, q = a * t0 + c * t1, G = (s, w) => `$\\begin{pmatrix}${s} \\\\ ${w}\\end{pmatrix}$`; if ((!t0 && !t1) || p === u || q === v) return null;
      return pickOf(r, `A line is fitted by making $S(\\beta) = \\|y - X\\beta\\|^2$ small. Here $X^\\top X = ${mat(n, a, a, c)}$ and $X^\\top y = \\begin{pmatrix}${u} \\\\ ${v}\\end{pmatrix}$. What is the gradient of $S$ at $\\beta = \\begin{pmatrix}${t0} \\\\ ${t1}\\end{pmatrix}$?`, G(2 * (p - u), 2 * (q - v)), [G(2 * (u - p), 2 * (v - q)), G(p - u, q - v), G(2 * p, 2 * q), G(2 * p - u, 2 * q - v)], [
        'Expand: $S = y^\\top y - 2\\beta^\\top X^\\top y + \\beta^\\top X^\\top X\\beta$. Its slopes are $-2X^\\top y + 2X^\\top X\\beta$.',
        `$X^\\top X\\beta$ has entries $${p}$ and $${q}$. Take away $${u}$ and $${v}$, then double.`,
        `The first entry is ${p > u ? 'positive, so a smaller' : 'negative, so a larger'} intercept would lower $S$. At the best fit both entries are 0, and that is the normal equations.`,
      ]);
    }],
    [1850, 100, (r) => {
      const q = int(r, 2, 9), n = int(r, q + 3, 300), [y, , , , , , things] = pick(r, M);
      return order('Put the derivation in order.', `${Cap(y)} of ${n} ${things} is fitted on ${q} independent columns. The coefficients that make $S(\\beta) = \\|y - X\\beta\\|^2$ least are $\\hat\\beta = (X^\\top X)^{-1}X^\\top y$.`, [
        `Multiply out the sum of ${n} squares: $S = y^\\top y - 2\\beta^\\top X^\\top y + \\beta^\\top X^\\top X\\beta$.`,
        `Take the slope of this in each of the ${q} coefficients: $\\nabla S = -2X^\\top y + 2X^\\top X\\beta$.`,
        '$S$ is a bowl, so it is least where all those slopes are zero.',
        'Setting them to zero and halving gives $X^\\top X\\hat\\beta = X^\\top y$.',
        `The columns are independent, so the ${q} × ${q} matrix on the left can be inverted, which gives the claim.`,
      ], [
        'The two middle terms of the product, $y^\\top X\\beta$ and $\\beta^\\top X^\\top y$, are the same number, hence the 2.',
        'The picture of the perpendicular gives the same equations: $X^\\top(y - X\\hat\\beta) = 0$.',
      ]);
    }],
  ] },
  { id: 'projection', name: 'Least squares as a projection', lesson: '13.13', rungs: [
    [1500, 80, (r) => {
      const s = int(r, 0, 9), [y, , xn, xu, , , things] = pick(r, M), x = [s + int(r, 0, 3), s + int(r, 4, 7), s + 8, s + 9], e1 = int(r, -3, 3), e2 = int(r, -3, 3), A = -(e1 + e2), B = -(x[0] * e1 + x[1] * e2), e4 = B - x[2] * A, e3 = A - e4, e = [e1, e2, e3, e4];
      if (e.some((v) => Math.abs(v) > 12) || e.filter((v) => v === 0).length > 1) return null;
      const dot = (u, w) => sum(u.map((v, i) => v * w[i])), ok = (v) => sum(v) === 0 && dot(v, x) === 0, wr = [e.map((v, i) => v + [1, 0, 0, -1][i]), e.map((v, i) => v + [0, 1, -1, 0][i]), e.map((v, i) => v + [0, 0, 0, 1][i]), e.map((v, i) => v + 1)].filter((v) => !ok(v));
      return pickOf(r, `Four ${things} have ${xn} ${vec(x)} in ${xu}. A line for ${y}, with an intercept, is fitted by least squares, so the columns of $X$ are ${vec([1, 1, 1, 1])} and the ${xn}. Which could be the residual vector?`, vec(e), sample(r, wr, 3).map(vec), [
        'The fitted vector is the foot of the perpendicular from $y$ to the plane of the two columns. So the residual is at right angles to both columns.',
        `Check ${vec(e)}: its entries add up to 0, and $${e.map((v, i) => `${v < 0 ? `(${v})` : v} \\times ${x[i]}`).join(' + ')} = 0$.`,
        'Together these say $X^\\top e = 0$, which is the normal equations without any calculus.',
      ]);
    }],
    [1700, 80, (r) => {
      const n = int(r, 6, 200), q = int(r, 2, 9), [y, , , , , , things] = pick(r, M);
      return order('Put the proof in order.', `${Cap(y)} of ${n} ${things} is fitted with a design matrix $X$ that has ${q} independent columns. Let $H = X(X^\\top X)^{-1}X^\\top$, the ${n} × ${n} hat matrix. Then $HH = H$, and fitting the fitted values changes nothing.`, [
        'Write the product out: $HH = X(X^\\top X)^{-1}X^\\top X(X^\\top X)^{-1}X^\\top$.',
        `In the middle, $(X^\\top X)^{-1}X^\\top X$ is the ${q} × ${q} identity matrix.`,
        `What remains is $X(X^\\top X)^{-1}X^\\top$, which is the ${n} × ${n} matrix $H$ again.`,
        'Apply both sides to the responses: $H(Hy) = Hy$.',
        'Since $Hy = \\hat y$, this says $H\\hat y = \\hat y$.',
      ], [
        'The picture says it at once: $\\hat y$ already lies in the plane of the columns, so its nearest point in the plane is itself.',
        'Independent columns are needed for the inverse to exist. The plane and the projection would still make sense without it, but this formula would not.',
      ]);
    }],
    [1800, 80, (r) => {
      const n = int(r, 5, 7), p = int(r, 1, 3), q = p + 1, h = range(n - 1, () => int(r, 20, 95) / 100), last = round(q - sum(h), 2), [y, , , , , , things] = pick(r, M);
      if (last < 0.2 || last > 0.97 || h.some((v) => v < 1 / n)) return null;
      return num(`${Cap(y)} of ${n} ${things} is fitted with an intercept and ${p} predictor${p > 1 ? 's' : ''}. All but one of the leverages, the diagonal entries of $H$, are ${h.map((v) => P(v)).join(', ')}. What is the missing one?`, last, [
        `The leverages add up to the number of columns of $X$, here ${q}. The diagonal of $X(X^\\top X)^{-1}X^\\top$ has the same sum as that of $X^\\top X(X^\\top X)^{-1}$, which is an identity matrix of that size.`,
        `The others add up to ${P(sum(h))}, so the missing one is $${q} - ${X(sum(h))} = ${X(last)}$.`,
        `The average leverage is $${q}/${n} = ${X(q / n, 2)}$. A leverage near 1 means the fit is pinned to that one response.`,
      ], { near: 0.0011 });
    }],
    [1950, 110, (r) => {
      const n = int(r, 6, 80), q = int(r, 2, 6), S = int(r, 5, 900), [y, , , , , , things] = pick(r, M);
      return order('Put the proof in order.', `The fit of ${y} for ${n} ${things} on ${q} columns solves $X^\\top(y - \\hat y) = 0$ and leaves $\\|e\\|^2 = ${S}$, where $e = y - \\hat y$. No other coefficients $b$ leave less than ${S}.`, [
        `The equation says that $e$ is at right angles to each of the ${q} columns.`,
        'For any coefficients $b$, the vector $\\hat y - Xb$ is a weighted sum of those same columns.',
        'So $e$ is at right angles to $\\hat y - Xb$ too.',
        'Since $y - Xb = e + (\\hat y - Xb)$, Pythagoras gives $\\|y - Xb\\|^2 = \\|e\\|^2 + \\|\\hat y - Xb\\|^2$.',
        `The last term is a square, so $\\|y - Xb\\|^2 \\ge ${S}$, with equality only if $Xb = \\hat y$.`,
      ], [
        'The shortest way from a point to a plane is the perpendicular. Every other point of the plane is the end of a hypotenuse.',
        'No derivative is used. With independent columns, $Xb = \\hat y$ holds for just one $b$.',
      ]);
    }],
  ] },
  { id: 'angles-and-leftovers', name: 'R squared as an angle, and what is left', lesson: '13.1', rungs: [
    [1600, 60, (r) => {
      const c = pick(r, [0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9]), T = int(r, 2, 90) * 10, [y, , , , , , things] = pick(r, M), n = int(r, 10, 90), F = (a, b) => `$R^2 = ${X(a)}$, SSE ${P(b)}`;
      return square(r, `${Cap(y)} of ${n} ${things} is centred and drawn as one arrow, of squared length ${T}. Its angle with the plane of the centred predictors is ${P((Math.acos(c) * 180) / Math.PI, 1)}°, whose cosine is ${c}. What are $R^2$ and the sum of squared residuals?`, F, [c * c, [c, 1 - c * c]], [T * (1 - c * c), [T * (1 - c), T * c * c]], [
        `The fit is the shadow of the arrow on the plane. Its length is the cosine times that of the arrow, so its squared length is $${c}^2 \\times ${T} = ${X(c * c * T)}$.`,
        `$R^2$ is that share of ${T}: $${c}^2 = ${X(c * c)}$. The residual is the other side of the right angle: $${T} - ${X(c * c * T)} = ${X(T * (1 - c * c))}$.`,
        'An angle of 0° is a perfect fit. At 90° the predictors explain nothing.',
      ]);
    }],
    [1750, 75, (r) => {
      const n = int(r, 12, 200), p = int(r, 1, 7), [y, , , , , , things] = pick(r, M); if (n === 2 * p + 2) return null;
      return either(r, `${Cap(y)} of ${n} ${things} is fitted on an intercept and ${p} predictor${p > 1 ? 's' : ''}, with hat matrix $H$. The residuals are $e = (I - H)y$. Which statement is true?`, [
        ['Applying $I - H$ to $e$ gives $e$ again', 'Applying $I - H$ to $e$ gives zeros', 'The residual is already at right angles to the columns. So removing its shadow on their plane removes nothing.'],
        ['$(I - H)X$ is a matrix of zeros', '$(I - H)X$ is $X$ itself', 'Each column of $X$ lies in the plane, so it is its own shadow and nothing is left over.'],
        [`The diagonal entries of $I - H$ add up to ${n - p - 1}`, `The diagonal entries of $I - H$ add up to ${p + 1}`, `The leverages, on the diagonal of $H$, add up to ${p + 1}, one for each column. The rest, ${n} less ${p + 1}, are the degrees of freedom of the residuals.`],
        ['Applying $H$ to $e$ gives zeros', 'Applying $H$ to $e$ gives $\\hat y$', '$H$ takes the shadow of $e$ on the plane. The residual stands straight up from it, so its shadow is 0.'],
        ['Two different $y$ can leave the same $e$', 'Two different $y$ always leave different $e$', 'Everything in the plane is thrown away. Add any combination of the columns to $y$, and $e$ stays as it was.'],
        ['Applying $H$ to $\\hat y$ gives $\\hat y$ again', 'Applying $H$ to $\\hat y$ gives $y$', '$\\hat y$ lies in the plane already. Projecting twice changes nothing: $HH = H$.'],
        ['$e$ is at right angles to $\\hat y$', '$e$ is at right angles to $y$', '$e$ is at right angles to the whole plane, and $\\hat y$ lies in it. $y$ leans out of the plane by just $e$.'],
      ]);
    }],
  ] },
  { id: 'holding-fixed', name: 'Holding the others fixed', lesson: '13.14', rungs: [
    [1350, 65, (r) => {
      const [y, yu, a, au, b, bu, things] = pick(r, M), b0 = int(r, 10, 90), b1 = int(r, 5, 40) / 10, b2 = -int(r, 5, 40) / 10, n = int(r, 4, 60) * 10, k = int(r, 2, 6), x1 = int(r, 4, 20), x2 = int(r, 2, 9); if (b1 === -b2) return null;
      const big = b1 > -b2 ? a : b, small = b1 > -b2 ? b : a, fit = round(b0 + b1 * x1 + b2 * x2, 1);
      return either(r, `For ${n} ${things}, $\\hat y = ${b0} + ${X(b1)}x_1 ${pm(b2, 'x_2')}$, where $y$ is ${y} (${yu}), $x_1$ is ${a} (${au}) and $x_2$ is ${b} (${bu}). Which statement is right?`, [
        [`Between ${things} with equal ${a}, ${k} more ${bu} of ${b} goes with a prediction ${P(-k * b2)} lower`, `Between any two ${things}, ${k} more ${bu} of ${b} goes with a prediction ${P(-k * b2)} lower`, `Only with $x_1$ the same does the $x_2$ term alone change: $${k} \\times (${X(b2)}) = ${X(k * b2)}$.`],
        [`At $x_1 = ${x1}$ and $x_2 = ${x2}$ the prediction is ${P(fit)}`, `At $x_1 = ${x1}$ and $x_2 = ${x2}$ the prediction is ${P(round(b0 + b1 * x1 - b2 * x2, 1))}`, `$${b0} + ${X(b1)} \\times ${x1} ${pm(b2)} \\times ${x2} = ${X(fit)}$.`],
        [`Fitted on ${b} alone, the slope could be quite different from ${P(b2)}`, `Fitted on ${b} alone, the slope would be ${P(b2)} as well`, `Alone, $x_2$ also gets credit or blame for whatever goes along with it, such as ${a}. The two slopes agree only if the predictors are uncorrelated.`],
        [`The coefficients don’t show which of ${a} and ${b} matters more`, `The coefficients show that ${big} matters more than ${small}`, 'Coefficients are per unit, and the units differ. Measured in other units the comparison could reverse.'],
        [`Things that affect ${y} but are not in the model may still tilt both coefficients`, `Everything else that affects ${y} has been held fixed by the model`, 'Only the predictors in the model are adjusted for. Anything left out still casts its shadow.'],
        [`The model compares ${things} that differ in ${b}. It didn’t change any`, `Raising ${b} on one case by 1 would lower its ${y} by ${P(-b2)}`, 'A change made to one case is a matter of cause. The model compares different cases.'],
      ]);
    }],
    [1600, 80, (r) => {
      const [y, , a, , b, , things] = pick(r, M), b1 = int(r, -20, 30) / 10, b2 = pick(r, [-1, 1]) * pick(r, [0.5, 1, 1.5, 2, 2.5, 4]), d = pick(r, [-1, 1]) * int(r, 2, 16) / 4, s = round(b1 + b2 * d, 3), say = (v) => `${Cap(b)} ${v > 0 ? 'rises' : 'falls'} by ${P(Math.abs(v), 3)} per unit of ${a}`;
      if (b1 === 0 || Math.abs(s) < 0.05) return null;
      return pickOf(r, `For some ${things}, the slope of ${y} on ${a} alone is ${P(s)}. With ${b} added, the coefficient of ${a} becomes ${P(b1)} and that of ${b} is ${P(b2)}. What must be true of ${b} and ${a} in these data, on average?`, say(d), [say(-d), say(s - b1), say(-(s - b1)), say(s / b1)].filter((v, i, z) => z.indexOf(v) === i), [
        `The simple slope is the direct coefficient plus a detour: $${X(s)} = ${X(b1)} + (${X(b2)}) \\times \\delta$, where $\\delta$ is the slope of ${b} on ${a}.`,
        `So $\\delta = (${X(s)} - ${b1 < 0 ? `(${X(b1)})` : X(b1)})/(${X(b2)}) = ${X(d)}$.`,
        `The coefficient moved only because the two predictors move together. With $\\delta = 0$ it would have stayed at ${P(s)}.`,
      ]);
    }],
    [1750, 60, (r) => {
      const [y, , a, , b, , things] = pick(r, M), zero = r() < 0.2, s1 = pick(r, [-1, 1]), s2 = zero ? 0 : pick(r, [-1, 1]), n = int(r, 4, 90) * 10, up = s1 * s2, rr = zero ? 0 : s2 * int(r, 3, 8) / 10;
      return fixed(`Among ${n} ${things}, more ${b} goes with ${s1 > 0 ? 'higher' : 'lower'} ${y} at any given ${a}. The correlation between ${b} and ${a} is ${P(rr)}. A study leaves ${b} out and regresses ${y} on ${a} alone. How does the slope of ${a} compare with its coefficient when ${b} is included?`, ['Higher', 'Lower', 'The same', 'It depends on whether the slope is positive'], up > 0 ? 0 : up < 0 ? 1 : 2, [
        `The slope shifts by (coefficient of ${b}) × (slope of ${b} on ${a}).`,
        zero ? `The second factor is zero, so nothing shifts. Leaving out a predictor does no harm to the slope if it is unrelated to the one kept, though the noise grows.` : `The first is ${s1 > 0 ? 'positive' : 'negative'} and the second ${s2 > 0 ? 'positive' : 'negative'}, so the shift is ${up > 0 ? 'positive' : 'negative'}: ${a} takes ${up > 0 ? 'credit' : 'blame'} that belongs to ${b}.`,
        'Higher and lower are meant with sign: a slope moved from −3 to −1 has come out higher.',
      ]);
    }],
    [1900, 110, (r) => {
      const [y, , a, , b, , things] = pick(r, M), n = int(r, 10, 200), S = int(r, 3, 60), d = int(r, 2, 12) / 4, b1 = -int(r, 1, 20), b2 = int(r, 1, 20), S12 = S * d;
      return order('Put the derivation in order.', `For ${n} ${things}, ${y} $y$, ${a} $x_1$ and ${b} $x_2$ are centred, with $\\sum x_1^2 = ${S}$ and $\\sum x_1x_2 = ${X(S12)}$. The fit on both is $\\hat y = ${b1}x_1 + ${b2}x_2$. Then the slope of $y$ on $x_1$ alone is ${P(b1 + b2 * d)}.`, [
        `Each response is $y = ${b1}x_1 + ${b2}x_2 + e$, where $e$ is its residual.`,
        `Multiply by $x_1$ and add over all cases: $\\sum x_1y = ${b1}\\sum x_1^2 + ${b2}\\sum x_1x_2 + \\sum x_1e$.`,
        'The last sum is zero, because residuals are at right angles to every predictor in the fit.',
        `Divide by $\\sum x_1^2$: $\\sum x_1y/${S} = ${b1} + ${b2} \\times ${X(S12)}/${S}$.`,
        `The left side is the slope on $x_1$ alone, so that slope is $${b1} + ${b2} \\times ${X(d)} = ${X(b1 + b2 * d)}$.`,
      ], [
        `The factor ${P(d)} is the slope of ${b} on ${a}. The detour through the left-out variable is its coefficient times that slope.`,
        'This is exact arithmetic for any data, not an approximation. The sign of a coefficient can flip with nothing going wrong.',
      ]);
    }],
  ] },
  { id: 'dummy-coding', name: 'Labels as columns of 0 and 1', lesson: '13.5', rungs: [
    [1350, 60, (r) => {
      const [y, yu, , , , , things] = pick(r, M), G = pick(r, [['north', 'south', 'west'], ['basic', 'plus', 'pro'], ['clay', 'loam', 'sand'], ['morning', 'noon', 'night'], ['brand A', 'brand B', 'brand C']]), m = sample(r, range(60, (i) => i + 20), 3), base = int(r, 0, 2), o = [0, 1, 2].filter((i) => i !== base), F = (a, b, c) => [a, b, c].map((v) => P(v, 1)).join(', ');
      return pickOf(r, `Mean ${y} (${yu}) in equal groups of ${things} is ${m[0]} for ${G[0]}, ${m[1]} for ${G[1]} and ${m[2]} for ${G[2]}. The model $\\hat y = b_0 + b_1d_1 + b_2d_2$ has ${G[base]} as baseline, $d_1$ for ${G[o[0]]} and $d_2$ for ${G[o[1]]}. What are $b_0, b_1, b_2$?`, F(m[base], m[o[0]] - m[base], m[o[1]] - m[base]), [F(m[base], m[o[0]], m[o[1]]), F(sum(m) / 3, m[o[0]] - sum(m) / 3, m[o[1]] - sum(m) / 3), F(m[base], m[base] - m[o[0]], m[base] - m[o[1]]), F(0, m[o[0]], m[o[1]])], [
        `Both dummies are 0 for ${G[base]}, so $b_0$ is its own mean, ${m[base]}.`,
        `For ${G[o[0]]} the prediction is $b_0 + b_1 = ${m[o[0]]}$, so $b_1 = ${X(m[o[0]] - m[base])}$. In the same way $b_2 = ${X(m[o[1]] - m[base])}$.`,
        'A dummy coefficient is a jump from the baseline, not a level.',
      ]);
    }],
    [1550, 70, (r) => {
      const [y, yu] = pick(r, M), G = pick(r, [['north', 'south', 'west'], ['basic', 'plus', 'pro'], ['clay', 'loam', 'sand'], ['spring', 'summer', 'winter']]), a = int(r, 20, 90), [p, q] = sample(r, range(41, (i) => i - 20).filter((v) => v), 2), F = (u, v, w) => `Intercept ${P(u)}, ${G[0]} ${P(v)}, ${G[2]} ${P(w)}`;
      const part = int(r, 0, 2), is = [a + p, -p, q - p], off = [[a, a - p], [p], [q, p - q]], [i, j] = [[0, 1], [0, 2], [1, 2]][part];
      return square(r, `A model of ${y} (${yu}) with ${G[0]} as baseline has intercept ${a}, coefficient ${P(p)} for ${G[1]} and ${P(q)} for ${G[2]}. The same data are refitted with ${G[1]} as baseline. What are the new coefficients?`, (u, v) => F(...is.map((x, k) => (k === i ? u : k === j ? v : x))), [is[i], off[i]], [is[j], off[j]], [
        `The group means do not change: ${G[0]} ${a}, ${G[1]} ${P(a + p)}, ${G[2]} ${P(a + q)}.`,
        `Measured from ${G[1]}: ${G[0]} is $${a} - ${X(a + p)} = ${X(-p)}$ and ${G[2]} is $${X(a + q)} - ${X(a + p)} = ${X(q - p)}$.`,
        'Changing the baseline changes every coefficient and its $t$ test, yet no prediction. A test on a dummy is a comparison with whichever group was chosen.',
      ]);
    }],
    [1650, 70, (r) => {
      const [y, , , , , , things] = pick(r, M), [w, k] = pick(r, [['day of the week', 7], ['month', 12], ['region', 5], ['shift', 3], ['season', 4], ['size class', 6], ['supplier', 8], ['floor', 9]]), n = int(r, 5, 60) * 20;
      return verdict(r, `A model of ${y} for ${gb(n)} ${things} has an intercept and a label, ${w}, with ${k} values. Someone adds ${k} dummy columns, one for each value. Which statement is true?`, [
        [`The ${k} dummy columns add up to the intercept column`, true, 'Each case is in exactly one group, so the dummies add up to 1 in every row.'],
        ['Many different sets of coefficients give exactly the same predictions', true, `Add 5 to the intercept and take 5 from each of the ${k} dummies: no prediction moves. Least squares cannot choose between them.`],
        [`${k - 1} dummy columns would describe the ${k} groups fully`, true, 'The group with no column of its own is described by the intercept.'],
        [`The fit fails because ${gb(n)} ${things} are too few`, false, 'The columns are dependent however many rows there are.'],
        [`$X^\\top X$ has an inverse, but a very large one`, false, 'That is what near-copies do. Here one column is exactly a sum of others, so there is no inverse at all.'],
        [`A single column with the codes 1 to ${k} would be a safe replacement`, false, 'That would force the groups to be evenly spaced and in that order.'],
        ['The predictions are not defined either', false, 'The plane spanned by the columns is still there, and so is the nearest point in it. Only the way of reaching it is not unique.'],
      ], { flip: true });
    }],
  ] },
  { id: 'dummy-t-test', name: 'A two-sample test as a regression', lesson: '13.5', rungs: [
    [1650, 90, (r) => {
      const [y, yu, , , , , things] = pick(r, M), one = oneOf(things), n1 = int(r, 4, 40), n0 = int(r, 4, 40), m0 = int(r, 20, 90), D = pick(r, [-1, 1]) * int(r, 2, 15), s = int(r, 3, 20), se = s * Math.sqrt(1 / n1 + 1 / n0), f = (v) => P(v, 2);
      if (Math.abs(D / se) > 8 || n1 === n0) return null;
      return square(r, `Mean ${y} (${yu}) is ${m0 + D} for ${n1} ${things} and ${m0} for ${n0} others, with pooled SD ${s}. The model $\\hat y = b_0 + b_1d$ is fitted, where $d$ is 1 for each ${one} in the first group and 0 in the second. What $t$ value does the output show for $b_1$?`, (v, k) => f(v * k), [D / se, [D / s, D / (s / Math.sqrt(n1 + n0)), D / (s * s * (1 / n1 + 1 / n0))]], [1, [-1]], [
        `$b_1$ is the difference between the group means, ${P(D)}. The residuals are deviations from each group's own mean, so $s$ is the pooled SD, ${s}.`,
        `Its standard error is $${s}\\sqrt{1/${n1} + 1/${n0}} = ${X(se, 3)}$, and $t = ${X(D)}/${X(se, 3)} = ${X(D / se, 2)}$.`,
        `This is the pooled two-sample $t$ test, on $${n1} + ${n0} - 2 = ${n1 + n0 - 2}$ degrees of freedom. The old test is a regression on one dummy.`,
      ]);
    }],
    [1750, 70, (r) => {
      const [y, , , , , , things] = pick(r, M), G = pick(r, [['north', 'south', 'west'], ['basic', 'plus', 'pro'], ['spring', 'summer', 'winter']]), n = int(r, 6, 40), t = pick(r, [-1, 1]) * int(r, 21, 60) / 10;
      return verdict(r, `${Cap(y)} is regressed on dummies for ${G[1]} and ${G[2]}, with ${G[0]} as baseline and ${n} ${things} in each of the three groups. The dummy for ${G[1]} has $t = ${X(t)}$. Which statement is right?`, [
        [`It tests whether ${G[1]} and ${G[0]} have the same mean`, true, 'A dummy coefficient is a difference from the baseline, so its test compares those two groups.'],
        [`Its standard error uses the spread within all three groups`, true, `The residuals of every group go into $s$, on $3 \\times ${n} - 3 = ${3 * n - 3}$ degrees of freedom. A two-sample test would use only two groups.`],
        [`Its sign would turn round if ${G[1]} became the baseline and ${G[0]} got the dummy`, true, 'It would then be the same difference, taken the other way.'],
        [`It tests whether the mean for ${G[1]} is zero`, false, 'With an intercept in the model, zero for this coefficient means no difference from the baseline.'],
        [`It shows that ${G[1]} differs from ${G[2]}`, false, 'Neither dummy compares those two. For that, change the baseline or test the difference of the two coefficients.'],
        [`It tests whether the three groups have equal means`, false, 'That needs both dummies at once, which is an F test.'],
        [`Its degrees of freedom are ${2 * n - 2}`, false, `That is for a test on two groups alone. Here all ${3 * n} cases and three coefficients count: ${3 * n - 3}.`],
      ], { flip: true });
    }],
  ] },
  { id: 'interaction-reading', name: 'Reading an interaction', lesson: '13.17', rungs: [
    [1450, 60, (r) => {
      const [y, yu, x, xu, , , things] = pick(r, M), one = oneOf(things), a = int(r, 5, 60), b = int(r, 2, 20) / 2, c = pick(r, [-1, 1]) * int(r, 2, 20), e = pick(r, [-1, 1]) * int(r, 1, 12) / 2, F = (u, v, t) => `$${X(u)} ${pm(v, 'x')}$: ${t}`;
      if (Math.abs(b + e) < 0.1) return null;
      return pickOf(r, `A model of ${y} (${yu}) is $\\hat y = ${a} + ${X(b)}x ${pm(c, 'd')} ${pm(e, 'xd')}$, where $x$ is ${x} (${xu}) and $d$ is 1 if the ${one} ${TWO[y][0]}, otherwise 0. What line does the model give for $d = 1$, and is it parallel to the line for $d = 0$?`, F(a + c, b + e, 'not parallel'), [F(a + c, b, 'parallel'), F(a, b + e, 'not parallel'), F(a + c + e, b, 'parallel'), F(a + c, e, 'not parallel')], [
        `Put $d = 1$: $${a} ${pm(c)} = ${X(a + c)}$ for the intercept, and $${X(b)} ${pm(e)} = ${X(b + e)}$ for the slope.`,
        `The line for $d = 0$, when the ${one} ${TWO[y][1]}, has slope ${P(b)}. The coefficient of $xd$ is the difference between the slopes, so the lines are parallel only when it is zero.`,
      ]);
    }],
    [1600, 55, (r) => {
      const top = pick(r, [10, 20, 50, 100]), b0 = int(r, 20, 40), b1 = (int(r, 4, 16) / top), s2 = pick(r, [-1, 0, 1]), s3 = s2 === 0 ? pick(r, [-1, 1]) : pick(r, [-1, 0, 1]), c = s2 * int(r, 6, 14), e = (s3 * int(r, 8, 20)) / top, f = (x, d) => b0 + b1 * x + d * (c + e * x), ys = [f(0, 0), f(0, 1), f(top, 0), f(top, 1)], W = ['negative', 'zero', 'positive'], say = (u, v) => `$b_2$ ${W[u + 1]}, $b_3$ ${W[v + 1]}`;
      const right = say(s2, s3); if ([0.4, 0.75].some((t) => Math.abs(f(t * top, 1) - f(t * top, 0)) < 3)) return null;
      const all = [-1, 0, 1].flatMap((u) => [-1, 0, 1].map((v) => say(u, v))).filter((v) => v !== right && v !== say(0, 0)), near = [say(s3, s2), say(-s2, s3), say(s2, -s3), say(s2, 0)].filter((v) => v !== right && v !== say(0, 0));
      return pickOf(r, 'The two lines show a model $\\hat y = b_0 + b_1x + b_2d + b_3xd$ for $d = 0$ and $d = 1$. What are the signs of $b_2$ and $b_3$?', right, [...new Set([...near, ...shuffle(r, all)])].slice(0, 3), [
        `At $x = 0$ the gap between the lines is $b_2$: the line for $d = 1$ starts ${s2 > 0 ? 'above, so it is positive' : s2 < 0 ? 'below, so it is negative' : 'at the same height, so it is zero'}.`,
        `The difference in slopes is $b_3$: the line for $d = 1$ is ${s3 > 0 ? 'steeper, so it is positive' : s3 < 0 ? 'less steep, so it is negative' : 'parallel, so it is zero'}.`,
        '$b_2$ is a statement about $x = 0$ only. Elsewhere the gap is $b_2 + b_3x$.',
      ], plot([0, top], [Math.floor(Math.min(...ys, 0)), Math.ceil(Math.max(...ys)) + 3], [0, 1].map((d) => [[0, round(f(0, d), 3)], [top, round(f(top, d), 3)]]), [[round(top * 0.75, 2), round(f(top * 0.75, 0), 3), 'd = 0'], [round(top * 0.4, 2), round(f(top * 0.4, 1), 3), 'd = 1']]));
    }],
    [1800, 80, (r) => {
      const [y, yu, x, xu, , , things] = pick(r, M), m = int(r, 3, 60), a = int(r, 10, 60), b = int(r, 2, 12) / 2, c = pick(r, [-1, 1]) * int(r, 2, 30), e = pick(r, [-1, 1]) * int(r, 1, 9) / 10, n = int(r, 5, 60) * 10, F = (u, v) => `Coefficient of $d$: ${P(u)}. Coefficient of the product: ${P(v)}`;
      return pickOf(r, `For ${n} ${things}, ${y} (${yu}) is modelled as $\\hat y = ${a} + ${X(b)}x ${pm(c, 'd')} ${pm(e, 'xd')}$, with $x$ the ${x} (${xu}) and $d = 1$ if the ${oneOf(things)} ${TWO[y][0]}, otherwise 0. Mean ${x} is ${m}. If $x$ is replaced everywhere by $x - ${m}$ and the model refitted, what are the new coefficients of $d$ and of the product?`, F(c + e * m, e), [F(c, e), F(c, e * m), F(c - e * m, e), F(c + e * m, e * m)], [
        `Write $x = (x - ${m}) + ${m}$. Then $${X(c)}d ${pm(e, 'xd')} = (${X(c)} ${pm(e)} \\times ${m})d ${pm(e, '')}(x - ${m})d$.`,
        `So the coefficient of $d$ becomes ${P(c + e * m)}: the gap between the two groups at the average ${x}. The product keeps ${P(e)}, since shifting $x$ does not alter slopes.`,
        `Before centring, ${P(c)} was the gap at ${x} 0, a place that may have no ${things} at all. The model is the same; the number now answers a useful question.`,
      ]);
    }],
  ] },
  { id: 'polynomial-fit', name: 'Curves, degrees and overfitting', lesson: '15.1', rungs: [
    [1400, 55, (r) => {
      const best = int(r, 2, 5), top = 7, s = int(r, 5, 40) / 10, n = int(r, 9, 40), tr = [], te = []; for (let d = 1; d <= top; d++) { tr.push(round(s * (d < best ? 1.25 + 0.7 * (best - d) : 0.95 - 0.1 * (d - best)) + 0.02 * r(), 2)); te.push(round(s * (d < best ? 1.55 + 0.75 * (best - d) : d === best ? 1.2 : 1.2 + 0.18 * (d - best) ** 1.3) + 0.04 * r(), 2)); }
      const rows = range(6, (i) => i + (best > 4 ? 2 : 1)).map((d) => [d, tr[d - 1].toFixed(2), te[d - 1].toFixed(2)]), last = rows.at(-1)[0];
      return pickOf(r, `Polynomials of several degrees are fitted to ${n} points, and each is then tried on 200 fresh points. Which degree would you use to predict new cases?`, String(best), [last, best + 1, best - 1].map(String), [
        `The error on fresh points is least at degree ${best}.`,
        'The training error keeps falling, since a higher degree contains every lower one. It cannot warn you.',
        `Below degree ${best} the curve cannot bend enough. Above it, the extra freedom goes into copying the noise of these ${n} points.`,
      ], table(['Degree', 'Training error', 'Error on fresh points'], rows));
    }],
    [1600, 70, (r) => {
      const n = int(r, 6, 14), [y, , x] = pick(r, M), d = int(r, 2, 4), s = int(r, 11, 99) / 10;
      return verdict(r, `${Cap(y)} is fitted against ${x} at ${n} distinct points, first by a polynomial of degree ${d}, which leaves an SSE of ${s}, then by one of degree ${n - 1}. Which statement is true?`, [
        [`The one of degree ${n - 1} passes through every point`, true, `It has ${n} coefficients for ${n} points, enough to match them all.`],
        [`Both are linear models, solved by the same normal equations`, true, '"Linear" means linear in the coefficients. Powers of $x$ are just more columns of $X$.'],
        [`The higher degree cannot have the larger training error`, true, `Setting the extra coefficients to zero gives back degree ${d}, so the best choice is at least as good.`],
        [`The one of degree ${n - 1} has no error, so it predicts best`, false, 'No error on the points it was fitted to. Between and beyond them it swings to follow the noise.'],
        [`Least squares cannot be used, because the curves are not straight`, false, 'The curve bends in $x$, but the prediction is a weighted sum of the columns $1, x, x^2, \\dots$'],
        [`Its $R^2$ of 1 shows that degree ${n - 1} is the true shape`, false, `Any ${n} points at all, even pure noise, would give it $R^2 = 1$.`],
        ['A higher degree always lowers the error on new cases', false, 'It lowers it only while the extra bends follow the true shape. After that it adds noise.'],
      ], { flip: true });
    }],
  ] },
  { id: 'collinearity', name: 'When predictors copy each other', lesson: '13.15', rungs: [
    [1500, 70, (r) => {
      const [y, , x, , x2, , things] = pick(r, M), rho = pick(r, [0.95, 0.96, 0.97, 0.98, 0.99]), plus = r() < 0.5, se = int(r, 5, 40) / 100, big = se / Math.sqrt(1 - rho * rho), n = int(r, 4, 50) * 10, R = int(r, 85, 95) / 100, good = big * Math.sqrt(2 * (1 - rho)), bad = big * Math.sqrt(2 * (1 + rho));
      const well = (what) => `The data say little about each alone, but the errors of the two estimates ${plus ? 'pull in opposite directions' : 'go up and down together'} and cancel in the ${what}: its standard error is about ${P(good, 2)}.`, ill = (what) => `The errors of the two estimates ${plus ? 'pull in opposite directions' : 'go up and down together'}, so they add up in the ${what}: its standard error is about ${P(bad, 2)}.`;
      return verdict(r, `${Cap(y)} for ${n} ${things} is modelled on ${x} and ${x2}, both standardised. In these data the two correlate at ${P(plus ? rho : -rho)}. Each coefficient has standard error ${P(big, 2)}; without that correlation it would be ${P(se)}. $R^2$ is ${R}. Which statement is right?`, [
        ['Predictions for cases like these are about as good as without the correlation', true, 'Correlated columns still span a plane, and the fit in that plane is no worse. The trouble is in telling the two effects apart.'],
        ['The sum of the two coefficients is still known well', plus, plus ? well('sum') : ill('sum')],
        ['The difference of the two coefficients is still known well', !plus, plus ? ill('difference') : well('difference')],
        ['Dropping either predictor would give the other a much smaller standard error', true, 'A predictor without its near-copy has nothing to be told apart from, so its standard error falls. But the coefficient left would then stand for both.'],
        [`The wide intervals show that neither ${x} nor ${x2} matters`, false, 'Each is judged with the other held fixed, and here one hardly ever moves without the other. Together they may matter a great deal.'],
        [`The least squares coefficients are biased`, false, 'They are right on average, only very variable. If the model holds, collinearity costs precision and nothing else.'],
        [`Rounding errors in the computer caused it`, false, 'The variance formula predicts it exactly. No better arithmetic would help.'],
        [`A larger $R^2$ would have shown the problem`, false, `$R^2$ describes the fit as a whole, and the fit is fine. The trouble is in the split.`],
      ], { flip: true });
    }],
    [1550, 70, (r) => {
      const [y, , x, , , , things] = pick(r, M), b = int(r, 10, 40) / 10, se = int(r, 5, 12) / 100, k = int(r, 15, 40), n = int(r, 4, 50) * 10, R = int(r, 85, 95) / 100;
      return verdict(r, `In a model of ${y} for ${n} ${things}, ${x} has coefficient ${P(b)} with standard error ${se}. A second, slightly noisy measurement of ${x} is added. The standard error becomes ${P(se * k, 2)}, and $R^2$ stays at ${R}. Which statement is right?`, [
        ['Predictions are about as good as before', true, 'The two columns span nearly the same directions as one did, so the fitted values hardly move. $R^2$ shows it.'],
        [`The sum of the two coefficients is still known well`, true, `The data fix the total effect of ${x}. What they cannot settle is how to share it between two copies.`],
        [`Without the second measurement the standard error would be ${se} again`, true, 'Nothing about the cases has changed. The coefficient is vague only because it is judged with a near-copy held fixed.'],
        [`${Cap(x)} turns out not to matter after all`, false, `Its interval is wide because each copy is judged with the other held fixed, and the copies hardly ever differ. Drop one and the old precision returns.`],
        [`The least squares coefficients are now biased`, false, 'They are right on average, only very variable. If the model holds, collinearity costs precision and nothing else.'],
        [`Rounding errors in the computer caused it`, false, 'The variance formula predicts it exactly. No better arithmetic would help.'],
        [`A larger $R^2$ would have shown the problem`, false, `$R^2$ describes the fit as a whole, and the fit is fine. The trouble is in the split.`],
        [`Two measurements of ${x} pin its effect down better than one`, false, 'Their average might. As two separate predictors they compete for the same effect.'],
      ], { flip: true });
    }],
    [1650, 60, (r) => {
      const [y, , x, , , , things] = pick(r, M), R = pick(r, [0.36, 0.5, 0.51, 0.64, 0.75, 0.8, 0.84, 0.9, 0.91, 0.95, 0.96, 0.98, 0.99]), v = 1 / (1 - R), n = int(r, 3, 60) * 10, F = (u) => `${P(u, 2)} times as wide`, w = int(r, 5, 40) / 10;
      return square(r, `In a regression of ${y} on several predictors for ${n} ${things}, the 95% interval for ${x} is ± ${P(w)}. Regressing ${x} on the other predictors gives $R_j^2 = ${R}$. How wide is that interval, compared with one from equally noisy data in which ${x} was unrelated to the others?`, (u, k) => F(u ** k), [Math.sqrt(v), [v]], [1, [-1]], [
        `The variance inflation factor is $1/(1 - ${R}) = ${X(v, 2)}$. It multiplies the variance.`,
        `Widths go with the standard error, so take the root: ${P(Math.sqrt(v), 2)}.`,
        `Only the part of ${x} that the others cannot predict tells us about its own effect, and that part is ${P(100 * (1 - R), 0)}% of its variation.`,
      ]);
    }],
    [1800, 80, (r) => {
      const [y, , , , , , things] = pick(r, M), [a, b, k, what] = pick(r, [['metre', 'feet', 3.28, 'height'], ['kilometre', 'miles', 0.62, 'distance'], ['kilogram', 'pounds', 2.2, 'weight'], ['litre', 'pints', 1.76, 'volume'], ['hour', 'minutes', 60, 'time taken']]), b1 = pick(r, [-1, 1]) * int(r, 5, 90) / 10, b2 = pick(r, [-1, 1]) * int(r, 5, 50) / 10, T = b1 + k * b2, n = int(r, 4, 50) * 10;
      return pickOf(r, `By mistake a model of ${y} for ${n} ${things} contains ${what} twice: in ${a}s, coefficient ${P(b1)}, and in ${b}, coefficient ${P(b2)}. The two columns agree except for rounding, and 1 ${a} is ${k} ${b}. How much does the prediction change when ${what} rises by 1 ${a}?`, P(T, 3), [P(b1), P(b1 + b2, 3), P(b1 + b2 / k, 3), P(k * b2, 3)], [
        `The two columns rise together: 1 in the first and ${k} in the second.`,
        `So the prediction changes by $${X(b1)} + ${k} \\times ${b2 < 0 ? `(${X(b2)})` : X(b2)} = ${X(T, 3)}$.`,
        '"Holding the other fixed" is impossible here: no case can grow in one unit and not in the other. Only the combination has a meaning, and it is the part the data know well.',
      ]);
    }],
  ] },
  { id: 'regression-table', name: 'Reading a regression table', lesson: '13.7', rungs: [
    [1500, 70, (r) => {
      const [y, yu, a, au, b, bu, things] = pick(r, M), n = int(r, 25, 90), df = n - 4, c = [int(r, 40, 90), int(r, 10, 40) / 10, -int(r, 8, 30) / 10, pick(r, [-1, 1]) * int(r, 2, 8) / 10], t = [4 + 3 * r(), 5 + 8 * r(), -(3 + 4 * r()), (c[3] > 0 ? 1 : -1) * (0.3 + 0.9 * r())], se = c.map((v, i) => round(v / t[i], 3)), T = c.map((v, i) => v / se[i]), p = T.map((v) => 2 * (1 - tCdf(Math.abs(v), df))), rows = ['intercept', a, b, 'noise level'].map((nm, i) => [nm, P(c[i]), se[i].toFixed(3), P(T[i], 2), p[i] < 0.0005 ? '0.000' : p[i].toFixed(3)]);
      return verdict(r, `${Cap(y)} (${yu}) for ${n} ${things} is fitted on ${a} (${au}), ${b} (${bu}) and noise level (dB). Which reading of the output is right?`, [
        [`The data do not settle whether noise level goes with higher or lower ${y}`, true, `Its $t$ is only ${P(T[3], 2)}, so its interval has zero well inside, with values of both signs.`],
        [`At equal ${b} and noise level, one more unit of ${a} goes with a prediction ${P(c[1])} higher`, true, 'A coefficient compares cases that agree on all the other predictors in the model.'],
        [`The 95% interval for the coefficient of ${b} lies wholly below zero`, true, `Its $t$ is ${P(T[2], 2)}, further from zero than the critical value of about 2.`],
        [`Noise level has been shown to have no effect on ${y}, and can safely be left out`, false, `$p = ${X(p[3], 2)}$ is a failure to rule out zero. The interval also contains effects that might matter.`],
        [`There is a ${P(100 * p[3], 0)}% chance that the coefficient of noise level is zero`, false, 'A p-value is worked out assuming the coefficient is zero. It cannot be the probability of that.'],
        [`${Cap(a)} matters most, because its $t$ is ${P(T[1], 1)}`, false, 'A large $t$ means the coefficient is far from zero in standard errors. That is about precision, not importance.'],
        [`A case with every predictor at 0 has been seen, with ${y} ${c[0]}`, false, 'The intercept is where the fitted plane meets zero. Such a case may be impossible.'],
        [`The p-value 0.000 means that the effect of ${a} is certain, with no chance of a mistake`, false, 'It is rounded: below 0.0005, not zero.'],
      ], { ...table(['', 'coef', 'std err', 't', 'p'], rows), flip: true });
    }],
    [1650, 90, (r) => {
      const [y, , a, , b, , things] = pick(r, M), n = int(r, 15, 60), p = int(r, 2, 6), df = n - p - 1, t = tc(95, df), se = int(r, 5, 90) / 100, c = pick(r, [-1, 1]) * int(r, 5, 60) / 10, lo = c - t * se;
      return nums(`A model of ${y} for ${n} ${things} has an intercept and ${p} predictors. The row for ${a} shows coefficient ${P(c)} and standard error ${se}. Find the residual degrees of freedom, the $t$ value, and the lower end of the 95% interval, with $t^* = ${t}$. Give 2 decimal places.`, [['Degrees of freedom', df], ['t', c / se, 0.011], ['Lower end', lo, 0.011]], [
        `Each fitted coefficient uses up one: $${n} - ${p} - 1 = ${df}$.`,
        `$t = ${X(c)}/${se} = ${X(c / se, 2)}$, the distance from zero in standard errors.`,
        `Lower end: $${X(c)} - ${t} \\times ${se} = ${X(lo, 2)}$. The interval ${lo * (c + t * se) > 0 ? 'leaves out' : 'contains'} zero, which matches $|t|$ being ${Math.abs(c / se) > t ? 'above' : 'below'} ${t}.`,
      ]);
    }],
    [1850, 90, (r) => {
      const p = int(r, 2, 6), df = pick(r, [20, 24, 30, 36, 40, 45, 50, 60]), n = df + p + 1, R = int(r, 5, 90) / 100, F = (R / p) / ((1 - R) / df), [y, , , , , , things] = pick(r, M);
      return num(`A model of ${y} for ${n} ${things}, with an intercept and ${p} predictors, has $R^2 = ${R}$. The F statistic compares the explained variation per predictor with the unexplained variation per residual degree of freedom. Find it to 2 decimal places.`, F, [
        `Call the total variation 1. The model explains ${R} with ${p} predictors: ${P(R / p, 4)} each.`,
        `It leaves ${P(1 - R)} over $${n} - ${p} - 1 = ${df}$ degrees of freedom: ${P((1 - R) / df, 5)} each.`,
        `$F = ${X(F, 2)}$. If no predictor mattered, both would estimate the same noise and $F$ would be near 1.`,
        'It tests all the slopes at once. A large $F$ does not say which of them is not zero.',
      ], { near: 0.011 + F * 0.002 });
    }],
  ] },
  { id: 'adjusted-r2', name: 'Paying for extra predictors', lesson: '13.6', rungs: [
    [1500, 60, (r) => {
      const n = pick(r, [21, 26, 31, 41, 51, 61, 81, 101]), p = int(r, 1, 6), R = int(r, 20, 95) / 100, A = 1 - ((1 - R) * (n - 1)) / (n - p - 1), [y, , , , , , things] = pick(r, M), f = (v) => P(v, 3), off = [1 - ((1 - R) * n) / (n - p - 1), 1 - ((1 - R) * (n - p - 1)) / (n - 1), (R * (n - p - 1)) / (n - 1), 1 - ((1 - R) * (n - 1)) / (n - p - 3), R - p / n, R].filter((v) => Math.abs(v - A) > 0.012 && v < 1);
      if (new Set(off.map(f)).size < 3) return null;
      return pickOf(r, `A model of ${y} for ${n} ${things}, with an intercept and ${p} predictor${p > 1 ? 's' : ''}, has $R^2 = ${R}$. What is its adjusted $R^2$?`, f(A), [...new Set(off.map(f))], [
        'Adjusted $R^2$ compares two variances: the residuals over $n - p - 1$, and the total over $n - 1$.',
        `$1 - ${X(1 - R)} \\times ${n - 1}/${n - p - 1} = ${X(A, 3)}$.`,
        'It is below $R^2$, since each coefficient bends the fit towards these particular data: slightly when $n$ is large, far below when $n$ is small. It can even be negative.',
      ]);
    }],
    [1700, 90, (r) => {
      const want = int(r, 0, 3), n = pick(r, [21, 25, 31, 41, 51]), a = (R, p) => 1 - ((1 - R) * (n - 1)) / (n - p - 1), R1 = int(r, 40, 80) / 100, g = [0, ...range(3, (i) => (i < want ? 0.03 + 0.09 * r() : 0.001 + 0.05 * r()))], Rs = g.reduce((s, d) => [...s, round((s.at(-1) ?? R1) + d * (1 - R1) * 1.6, 3)], []), ps = [1, 2, 4, 7], ad = Rs.map((R, i) => a(R, ps[i])), at = ad.indexOf(Math.max(...ad)), so = [...ad].sort((u, v) => v - u), [y, , , , , , things] = pick(r, M);
      if (so[0] - so[1] < 0.004 || at !== want) return null;
      return fixed(`Four models of ${y} are fitted to the same ${n} ${things}, each containing the ones before it. Which has the highest adjusted $R^2$, $1 - (1 - R^2)\\dfrac{n-1}{n-p-1}$?`, ['A', 'B', 'C', 'D'], at, [
        `Work out $(1 - R^2)/(${n - 1} - p)$ for each and take the smallest: ${Rs.map((R, i) => `${'ABCD'[i]} ${P((1 - R) / (n - 1 - ps[i]), 5)}`).join(', ')}.`,
        `The adjusted values are ${ad.map((v) => P(v, 3)).join(', ')}.`,
        `Plain $R^2$ can only rise as predictors are added, so D is always best on it, even if its extra columns are random numbers. ${at === 3 ? 'Here the extra columns earn their place.' : 'Here they add less than they cost.'}`,
      ], table(['Model', 'Predictors p', 'R²'], Rs.map((R, i) => ['ABCD'[i], ps[i], R.toFixed(3)])));
    }],
    [1950, 120, (r) => {
      const [y, , , , , , things] = pick(r, M), p = int(r, 1, 6), n = int(r, 15, 90), R0 = int(r, 20, 85) / 100, R1 = round(R0 + int(r, 1, 9) / 100, 2), df = n - p - 2, F = (R1 - R0) / ((1 - R1) / df), t = Math.sqrt(F);
      if (R1 > 0.95 || t > 6 || t < 0.5) return null;
      return num(`A model of ${y} for ${n} ${things}, with an intercept and ${p} predictor${p > 1 ? 's' : ''}, has $R^2 = ${R0}$. With one more predictor $R^2$ is ${R1}. How large is $|t|$ for the new predictor's coefficient? Give 2 decimal places.`, t, [
        `Take the total variation as 1. The new column removes $${R1} - ${R0} = ${X(R1 - R0, 2)}$ of it, with one degree of freedom.`,
        `What is left is ${P(1 - R1, 2)}, on $${n} - ${p + 2} = ${df}$ degrees of freedom: ${P((1 - R1) / df, 5)} for each.`,
        `So $F = ${X(R1 - R0, 2)}/(${X(1 - R1, 2)}/${df}) \\approx ${X(F, 3)}$.`,
        `For one added column $F = t^2$, so $|t| \\approx ${X(t, 2)}$. The two printed values of $R^2$ and the sample size were enough.`,
      ], { near: Math.max(0.0101, 0.004 * t) });
    }],
  ] },
  { id: 'aic-and-bic', name: 'Choosing a model by AIC or BIC', lesson: '13.6', rungs: [
    [1500, 70, (r) => {
      const [y, , , , , , things] = pick(r, M), n = int(r, 40, 400), ks = [int(r, 2, 3), int(r, 4, 5), int(r, 6, 8), int(r, 9, 12)], L0 = -int(r, 1000, 4000) / 10, gain = [0, r() * 6, r() * 6, r() * 5], Ls = gain.map((_, i) => round(L0 + sum(gain.slice(0, i + 1)), 1)), A = ks.map((k, i) => round(2 * k - 2 * Ls[i], 1)), at = A.indexOf(Math.min(...A)), so = [...A].sort((a, b) => a - b); if (so[1] - so[0] < 0.6 || (at === 3 && r() < 0.7)) return null;
      return fixed(`Four models of ${y} are fitted to the same ${n} ${things}. Which does AIC prefer? $\\text{AIC} = 2k - 2\\log L$, where $k$ counts the parameters.`, ['A', 'B', 'C', 'D'], at, [
        `The AICs are ${A.map((v, i) => `${'ABCD'[i]} ${P(v)}`).join(', ')}. Lower is better.`,
        'A larger model nearly always has the higher log-likelihood. Each extra parameter must raise it by more than 1 to pay for itself.',
      ], table(['Model', 'Parameters k', 'log L'], ks.map((k, i) => ['ABCD'[i], k, P(Ls[i], 1)])));
    }],
    [1600, 60, (r) => {
      const [y, , , , , , things] = pick(r, M), n = int(r, 30, 600), a = int(r, 2000, 9000) / 10, d = int(r, 50, 200) / 10, [hi, lo] = r() < 0.5 ? ['A', 'B'] : ['B', 'A'], v = { [hi]: round(a + d, 1), [lo]: a };
      if (r() < 0.45) {
        const m = int(r, 5, Math.floor(n / 4)), vb = round((a * (n - m)) / n + (r() - 0.6) * d, 1), gap = Math.abs(a - vb), low = vb < a ? 'B' : 'A';
        if (gap < 3) return null;
        return verdict(r, `Model A of ${y} is fitted to ${n} ${things} and has AIC ${P(a)}. Model B needs a value that is missing for ${m} of them, so it is fitted to the other ${n - m} and has AIC ${P(vb)}. Which conclusion is right?`, [
          ['Neither model can be preferred on the strength of these two numbers', true, 'The log-likelihood adds up over the cases. Two sums over different cases cannot be set against each other.'],
          [`Refitting A to the ${n - m} ${things} that B used would make the numbers comparable`, true, 'On the same cases the two sums have the same terms, and the difference is about the models again.'],
          ['Part of the gap comes from the number of cases, not from the models', true, `B's sum has ${m} terms fewer, whatever the model.`],
          [`AIC prefers ${low}`, false, 'Lower is better only when both models are fitted to the same data.'],
          [`What counts is the gap of ${P(gap, 1)}, not the size of either number`, false, `That holds on the same data. Here the gap mixes the models with the ${m} cases that B left out.`],
          ['Dividing each AIC by its number of cases would settle the choice', false, 'The cases left out may be easier or harder to predict than the rest. Only the same cases give a fair comparison.'],
          [`A is to be preferred, since it was fitted to more ${things}`, false, 'More cases make the estimates steadier. They say nothing about which model describes the data better.'],
        ], { flip: true });
      }
      return verdict(r, `Two models of ${y} are fitted to the same ${n} ${things}. Model A has AIC ${P(v.A)} and model B has AIC ${P(v.B)}. Which conclusion is right?`, [
        [`AIC prefers ${lo}`, true, 'Lower is better: AIC is a penalty for extra parameters minus twice the log-likelihood.'],
        [`What counts is the gap of ${P(d)}, not the size of either number`, true, 'A single AIC depends on the units of the response and on the number of cases. Only differences on the same data carry meaning.'],
        ['Adding the same amount to both values would not change the choice', true, 'Only the difference counts, and it would stay as it is.'],
        [`AIC prefers ${hi}, since it has the higher value`, false, 'The likelihood enters with a minus sign, so a better fit makes AIC smaller.'],
        [`${lo} must have the higher likelihood`, false, `${lo} may fit slightly worse and win by using fewer parameters.`],
        [`${lo} must have fewer parameters`, false, 'It may have more and still win, if they raise the likelihood enough.'],
        [`${hi} would win if it were refitted to half the ${things} and got a lower AIC`, false, 'With fewer cases almost any model has a lower AIC. Comparisons are fair only on the same data.'],
        [`An AIC near ${P(a, 0)} shows that neither model fits well`, false, 'The size on its own says nothing. Measuring the response in other units would shift both numbers.'],
      ], { flip: true });
    }],
    [1750, 80, (r) => {
      const [y, , , , , , things] = pick(r, M), n = pick(r, [50, 100, 200, 500, 1000, 2000]), ln = round(Math.log(n), 2), k1 = int(r, 2, 6), dk = int(r, 1, 5), k2 = k1 + dk, g = round(dk * (0.4 + r() * (ln / 2 + 0.8)), 1), L1 = -int(r, 1000, 6000) / 10, L2 = round(L1 + g, 1), a = 2 * dk - 2 * g, b = dk * ln - 2 * g; if (Math.abs(a) < 0.4 || Math.abs(b) < 0.4) return null;
      const O = ['Both prefer the small model', 'Both prefer the large model', 'AIC the large model, BIC the small one', 'AIC the small model, BIC the large one'];
      return fixed(`For ${gb(n)} ${things}, a model of ${y} with ${k1} parameters has $\\log L = ${X(L1)}$. One with ${k2} has $\\log L = ${X(L2)}$. AIC is $2k - 2\\log L$ and BIC is $k\\ln n - 2\\log L$, with $\\ln n = ${ln}$. Which model does each prefer?`, O, a > 0 && b > 0 ? 0 : a < 0 && b < 0 ? 1 : 2, [
        `The ${dk} extra parameter${dk > 1 ? 's' : ''} lower${dk > 1 ? '' : 's'} $-2\\log L$ by ${P(2 * g, 1)}.`,
        `AIC charges $2 \\times ${dk} = ${2 * dk}$ for that, and BIC $${ln} \\times ${dk} = ${X(dk * ln, 2)}$. The large model wins when the gain exceeds the charge.`,
        'From 8 cases upwards BIC charges more per parameter than AIC. So it never picks a larger model than AIC does.',
      ]);
    }],
  ] },
  { id: 'coefficient-errors', name: 'How coefficients err together', lesson: '13.16', rungs: [
    [1600, 60, (r) => {
      const [y, , x, xu, , , things] = pick(r, M), k = int(r, 0, 2), [xn, m] = [[`${x} (${xu})`, int(r, 10, 60)], ['outdoor temperature in a cold winter (°C)', -int(r, 4, 25)], [`${x}, measured from its own mean`, 0]][k], n = int(r, 3, 60) * 5, b = int(r, 5, 60) / 10;
      return fixed(`A line for ${y} is fitted to ${n} ${things}, with $x$ the ${xn}. The mean of $x$ is ${P(m)}. Suppose the fitted slope, ${P(b)}, happens to be higher than the true one. Is the fitted intercept then likely to be too high or too low?`, ['Too low', 'Too high', 'Neither is more likely'], k, [
        `The line must pass through the average point, at $x = ${X(m)}$. A slope that is too high makes it pivot there.`,
        ['Zero is to the left of the pivot, where a steeper line is lower.', 'Zero is to the right of the pivot, where a steeper line is higher.', 'Zero is the pivot itself, so tilting the line does not move the intercept.'][k],
        'In $\\sigma^2(X^\\top X)^{-1}$ this is the off-diagonal entry, whose sign is opposite to that of $\\bar x$.',
      ]);
    }],
    [1800, 120, (r) => {
      const n = pick(r, [6, 7, 8, 10, 12, 14, 18]), m = int(r, 1, 8), S = int(r, 2, 40) * 2, a = n * m, c = S + n * m * m, s2 = pick(r, [1, 2, 3, 4, 5, 6, 9]), sse = s2 * (n - 2), D = n * c - a * a, e0 = Math.sqrt((s2 * c) / D), e1 = Math.sqrt((s2 * n) / D), [y, , , , , , things] = pick(r, M);
      return nums(`A line for ${y} is fitted to ${n} ${things}. $X^\\top X = ${mat(n, a, a, c)}$, with the ones first, and SSE = ${sse}. Find the standard errors of the intercept and of the slope, to 3 decimal places.`, [['Intercept', e0, 0.0021], ['Slope', e1, 0.0021]], [
        `$s^2 = ${sse}/(${n} - 2) = ${s2}$.`,
        `The determinant is $${n} \\times ${c} - ${a}^2 = ${D}$, so $(X^\\top X)^{-1} = \\dfrac{1}{${D}}${mat(c, -a, -a, n)}$.`,
        `Intercept: $\\sqrt{${s2} \\times ${c}/${D}} = ${X(e0, 3)}$. Slope: $\\sqrt{${s2} \\times ${n}/${D}} = ${X(e1, 3)}$.`,
        `The slope agrees with $s/\\sqrt{S_{xx}}$, where $S_{xx} = ${S}$. The entries change places in the inverse, which is easy to forget.`,
      ]);
    }],
    [2000, 120, (r) => {
      const n = int(r, 10, 300), q = int(r, 2, 8), s = int(r, 2, 15), [y, , , , , , things] = pick(r, M);
      return order('Put the proof in order.', `${Cap(y)} of ${n} ${things} follows $y = X\\beta + \\varepsilon$, with ${q} independent columns and uncorrelated errors of mean 0 and SD ${s}. Then the least squares $\\hat\\beta$ has covariance matrix $${s * s}(X^\\top X)^{-1}$.`, [
        `Write the estimate as $\\hat\\beta = Ay$, where $A = (X^\\top X)^{-1}X^\\top$ has ${q} rows and ${n} columns.`,
        'Put in the model for $y$: $\\hat\\beta = AX\\beta + A\\varepsilon$.',
        `Here $AX$ is the ${q} × ${q} identity, so $\\hat\\beta - \\beta = A\\varepsilon$.`,
        `So the covariance matrix is $A\\,\\text{Cov}(\\varepsilon)A^\\top = ${s * s}AA^\\top$.`,
        '$AA^\\top = (X^\\top X)^{-1}X^\\top X(X^\\top X)^{-1} = (X^\\top X)^{-1}$, which gives the claim.',
      ], [
        'The estimate is the truth plus a fixed mixture of the errors. All the randomness is in $A\\varepsilon$, and its mean is zero, so the estimate is also unbiased.',
        'The errors need not be Normal. They must be uncorrelated and equally spread, or their covariance would not be a number times the identity.',
      ]);
    }],
  ] },
  { id: 'line-for-yes-no', name: 'Why a straight line fails for yes or no', lesson: '13', rungs: [
    [1300, 55, (r) => {
      const [ev, x] = pick(r, YES), w = pick(r, [4, 5, 8, 10, 12.5, 20, 25, 40]), lo = int(r, 1, 15), hi = lo + w, up = r() < 0.6, n = int(r, 3, 60) * 10, say = (a, b) => `Below ${P(a)} and above ${P(b)}`; if (w <= lo) return null;
      return square(r,`For ${n} cases, 1 is recorded when ${ev} and 0 when not. Least squares gives the straight line $\\hat p = ${up ? X(-lo / w, 3) : X(hi / w, 3)} ${up ? '+' : '-'} ${X(1 / w, 3)}x$, where $x$ is ${x}. For which $x$ is its answer impossible as a chance?`, say, [lo, [w, lo + w / 2]], [hi, [hi + w, hi + w / 2]], [
        `Find where the line meets 0 and where it meets 1. ${up ? `$${X(1 / w, 3)}x = ${X(lo / w, 3)}$ gives $x = ${lo}$ for 0` : `$${X(1 / w, 3)}x = ${X(hi / w, 3)}$ gives $x = ${X(hi)}$ for 0`}.`,
        `From there to 1 takes a run of $1/${X(1 / w, 3)} = ${X(w)}$, so it reaches 1 at $x = ${up ? X(hi) : lo}$.`,
        'Outside those two values it gives negative chances on one side and chances over 100% on the other. Any line that is not flat does that somewhere.',
      ]);
    }],
    [1350, 55, (r) => {
      const [ev, x] = pick(r, YES), w = pick(r, [4, 5, 8, 10, 12.5, 20, 25]), up = r() < 0.6, lo = int(r, 3, 12), hi = lo + w, n = int(r, 3, 60) * 10, low = r() < 0.5, high = r() < 0.5, a = low ? int(r, 0, lo - 2) : Math.ceil(lo + 0.05 * w), b = high ? Math.ceil(hi) + int(r, 1, 9) : Math.floor(hi - 0.05 * w), b1 = (up ? 1 : -1) / w, b0 = up ? -lo / w : hi / w, at = (v) => b0 + b1 * v; if (b - a < 2) return null;
      return fixed(`For ${n} cases, 1 is recorded when ${ev} and 0 when not. Least squares gives the straight line $\\hat p = ${X(b0, 3)} ${up ? '+' : '-'} ${X(1 / w, 3)}x$, where $x$ is ${x}, between ${a} and ${b}. For which cases is its answer impossible as a chance?`, ['For none of them', `Only for some near $x = ${a}$`, `Only for some near $x = ${b}$`, 'For some at both ends'], (low ? 1 : 0) + (high ? 2 : 0), [
        `At $x = ${a}$ the line gives ${P(at(a), 2)}, at $x = ${b}$ it gives ${P(at(b), 2)}. A chance lies between 0 and 1.`,
        `It runs from ${up ? '0 to 1' : '1 to 0'} between $x = ${lo}$ and $x = ${X(hi)}$, and leaves the allowed strip outside.`,
        'Any line that is not flat must leave the strip somewhere. So bend it: model the log-odds by a line, not the chance.',
      ]);
    }],
    [1500, 65, (r) => {
      const [ev, x] = pick(r, YES), p = int(r, 11, 39) / 100, v = int(r, 2, 30), n = int(r, 10, 90) * 10;
      return verdict(r, `A straight line for the chance that ${ev} is fitted by least squares to ${n} outcomes, each 0 or 1. At ${v} ${x} it gives ${P(p)}. Which statement is true?`, [
        [`At ${v}, a residual can only be ${P(1 - p)} or ${P(-p)}`, true, `The outcome is 1 or 0, so outcome minus fit is $1 - ${p}$ or $0 - ${p}$.`],
        ['Outcomes vary most where the true chance is near one half', true, 'The variance of a yes or no is $p(1 - p)$, which is largest at one half and shrinks to zero at both ends.'],
        ['Followed far enough, the line gives chances below 0 or above 1', true, 'A line that slopes at all passes 0 on one side and 1 on the other, and goes on.'],
        ['The errors have the same spread at every $x$', false, 'Their variance is $p(1 - p)$, which changes along with the chance.'],
        ['The residuals are Normal if the sample is large enough', false, 'At any given $x$ they take only two values, whatever the sample size.'],
        ['Cutting the line off at 0 and 1 gives the logistic curve', false, 'That gives a line with two sharp corners, which claims complete certainty beyond them. The logistic curve bends smoothly and never reaches 0 or 1.'],
        ['One more unit has less effect near the ends of the line', false, 'On a line every unit adds the same. Levelling off near 0 and 1 is just what a line cannot do.'],
      ], { flip: true });
    }],
  ] },
  { id: 'sigmoid-chance', name: 'From a line to a chance: the sigmoid', lesson: '13', rungs: [
    [1300, 60, (r) => {
      const [ev, x] = pick(r, YES), b = pick(r, [-1, 1]) * int(r, 2, 20) / 10, a = int(r, -40, 40) / 10, v = int(r, 1, 12), z = round(a + b * v, 2), E = Math.exp(-z), f = (u) => P(u, 3); if (Math.abs(z) < 0.3 || Math.abs(z) > 3.5) return null;
      return pickOf(r, `A logistic model gives the log-odds that ${ev} as $z = ${X(a)} ${pm(b, 'x')}$, where $x$ is ${x}. What chance does it give at $x = ${v}$? Use $p = \\dfrac{1}{1 + e^{-z}}$ and $e^{${X(-z)}} = ${X(E, 3)}$.`, f(1 / (1 + E)), [f(1 - 1 / (1 + E)), E < 1 ? f(E) : f(1 / E), f(Math.abs(z) / (1 + Math.abs(z))), f(1 / (2 + E))], [
        `The line comes first: $z = ${X(a)} ${pm(b)} \\times ${v} = ${X(z)}$.`,
        `Then $p = 1/(1 + ${X(E, 3)}) = ${X(1 / (1 + E), 3)}$.`,
        `The log-odds are ${z > 0 ? 'positive, so the chance is above' : 'negative, so the chance is below'} one half. That is a quick check on the sign.`,
      ]);
    }],
    [1550, 75, (r) => {
      const [ev, x] = pick(r, YES), b = pick(r, [0.2, 0.4, 0.6, 0.8, 1, 1.2, 1.6, 2]), c = int(r, 8, 60), k = int(r, 1, 6);
      return either(r, `A logistic model gives the log-odds that ${ev} as $${b === 1 ? '' : b}(x - ${c})$, where $x$ is ${x}. Which statement about the chance $p$ is true?`, [
        [`The chances at ${c - k} and at ${c + k} add up to 1`, `The chances at ${c - k} and at ${c + k} are equal`, 'Their log-odds are equal with opposite signs, and changing the sign swaps yes and no.'],
        [`Near $x = ${c}$, $p$ rises by about ${P(b / 4, 3)} per unit`, `Near $x = ${c}$, $p$ rises by about ${P(b, 3)} per unit`, `The slope of the curve is $b\\,p(1 - p)$, which at $p = 1/2$ is $${b}/4 = ${X(b / 4, 3)}$. ${P(b)} is the rise of the log-odds.`],
        [`$p$ at ${c + 2 * k} is less than twice $p$ at ${c + k}`, `$p$ at ${c + 2 * k} is twice $p$ at ${c + k}`, 'Both are over one half already, so doubling would pass 1.'],
        ['$p$ stays below 1 however large $x$ is', '$p$ is exactly 1 once $x$ is large enough', '$1/(1 + e^{-z})$ comes as close to 1 as you like but never gets there.'],
        [`With ${P(2 * b)} in place of ${b}, one half would be reached at the same $x$`, `With ${P(2 * b)} in place of ${b}, one half would be reached at a smaller $x$`, `The log-odds would still be 0 at ${c}. Only the steepness changes.`],
        [`One more unit of $x$ multiplies the odds by ${P(Math.exp(b), 2)}, wherever it is added`, `One more unit of $x$ adds the same to $p$, wherever it is added`, `The log-odds rise by ${P(b)} per unit everywhere, so the odds are multiplied by $e^{${b}} = ${X(Math.exp(b), 2)}$. The chance itself rises most in the middle.`],
      ]);
    }],
  ] },
  { id: 'odds-language', name: 'Odds, log-odds and odds ratios', lesson: '13', rungs: [
    [1250, 45, (r) => {
      const [ev] = pick(r, YES), o = pick(r, [0.25, 1 / 3, 0.5, 2 / 3, 1, 1.5, 2, 3, 4, 9]), p = o / (1 + o), k = int(r, 1, 9) / 10, z = Math.log(o), n = int(r, 1, 40) * 60;
      return pickOf(r, `Of ${gb(n)} cases, the share in which ${ev} is ${P(100 * p, 1)}%. What are the odds and the log-odds?`, `Odds ${P(o, 3)}, log-odds ${P(z, 2)}`, [`Odds ${P(p, 3)}, log-odds ${P(Math.log(p), 2)}`, `Odds ${P(1 / o, 3)}, log-odds ${P(-z, 2)}`, `Odds ${P(o, 3)}, log-odds ${P(Math.log(p), 2)}`, `Odds ${P(1 / p, 3)}, log-odds ${P(-Math.log(p), 2)}`, `Odds ${P(o + k, 3)}, log-odds ${P(Math.log(o + k), 2)}`], [
        `Odds are yes against no: $${X(p, 3)}/${X(1 - p, 3)} = ${X(o, 3)}$.`,
        `The log-odds are the natural log of that: $\\ln ${X(o, 3)} = ${X(z, 2)}$.`,
        o === 1 ? 'Even chances are odds of 1 and log-odds of 0, the middle of the scale.' : `Swapping yes and no turns the odds over and changes the sign of the log-odds. That scale has no walls, so a straight line can live on it.`,
      ]);
    }],
    [1450, 60, (r) => {
      const [ev, x] = pick(r, YES), OR = pick(r, [1.2, 1.5, 1.8, 2, 2.5, 3, 0.5, 0.4, 0.8]), b = Math.log(OR), k = int(r, OR === 2 ? 3 : 2, 4), n = int(r, 5, 90) * 20, up = OR > 1, pc = P(Math.abs(100 * (OR - 1)), 0);
      return either(r, `A logistic regression on ${gb(n)} cases models the chance that ${ev}. The coefficient of ${x} is ${P(b, 3)}, so the odds ratio is ${OR}. Which statement is right?`, [
        [`One more unit multiplies the odds by ${OR}, wherever it starts`, `One more unit multiplies the probability by ${OR}, wherever it starts`, `Adding ${P(b, 3)} to the log-odds multiplies the odds by $e^{${X(b, 3)}} = ${OR}$, at any starting point. A probability multiplied like that could pass 1.`],
        [`${k} more units multiply the odds by ${P(OR ** k, 3)}`, `${k} more units multiply the odds by ${P(OR * k, 3)}`, `Each unit multiplies again: $${OR}^{${k}} = ${X(OR ** k, 3)}$. Factors multiply; they do not add.`],
        [`One more unit makes the odds ${pc}% ${up ? 'larger' : 'smaller'}`, `One more unit makes the event ${pc}% ${up ? 'more' : 'less'} likely`, `The odds change by ${pc}%, not the probability. The two are close only when the event is rare.`],
        [`One more unit ${up ? 'adds' : 'removes'} ${P(Math.abs(b), 3)} ${up ? 'to' : 'from'} the log-odds`, `One more unit ${up ? 'adds' : 'removes'} ${P(Math.abs(b), 3)} ${up ? 'to' : 'from'} the probability`, 'The coefficient is added to the log-odds. How far the probability moves depends on where it starts.'],
        [`One unit less divides the odds by ${OR}`, `One unit less divides the probability by ${OR}`, `Going back undoes the multiplication: the odds are divided by ${OR}.`],
      ]);
    }],
    [1600, 70, (r) => {
      const [ev, x] = pick(r, YES), p = int(r, 1, 18) / 20, OR = pick(r, [0.25, 0.4, 0.5, 0.6, 0.75, 1.25, 1.5, 2, 2.5, 3, 4]), o = (p / (1 - p)) * OR, q = o / (1 + o), f = (v) => `${P(100 * v, 1)}%`;
      const w = [p * OR, o, p + (OR > 1 ? p * (OR - 1) / 2 : -p * (1 - OR) / 2), (p / (1 - p)) / OR / (1 + p / (1 - p) / OR)].filter((v) => v > 0 && v < 1);
      return pickOf(r, `The chance that ${ev} is ${f(p)}. One more unit of ${x} has odds ratio ${OR}. What is the chance after that?`, f(q), [...w.map(f), f((p + q) / 2), f(Math.min(0.99, q + 0.08))].slice(0, 4), [
        `Odds before: $${X(p)}/${X(1 - p)} \\approx ${X(p / (1 - p), 4)}$. Times ${OR}, after: ${P(o, 4)}.`,
        `Back to a probability: $${X(o, 4)}/(1 + ${X(o, 4)}) \\approx ${X(q, 3)}$.`,
        `Multiplying ${f(p)} itself by ${OR} would give ${f(p * OR)}${p * OR > 1 ? ', which is not a probability at all' : ''}. The factor belongs to the odds.`,
      ]);
    }],
    [1700, 60, (r) => {
      const [ev, x] = pick(r, YES), OR = pick(r, [1.5, 2, 2.5, 3, 4]), ps = sample(r, [0.02, 0.05, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 0.95, 0.98], 4).sort((a, b) => a - b), g = ps.map((p) => { const o = (p / (1 - p)) * OR; return o / (1 + o) - p; }), at = g.indexOf(Math.max(...g)), so = [...g].sort((a, b) => b - a);
      if (so[0] - so[1] < 0.012) return null;
      return fixed(`A logistic model says one more unit of ${x} multiplies the odds that ${ev} by ${OR}. Four cases start with chances of ${ps.slice(0, 3).map((p) => P(100 * p)).join(', ')} and ${P(100 * ps[3])}%. Which chance rises by the most percentage points?`, ps.map((p) => `The one at ${P(100 * p)}%`), at, [
        'All four have their log-odds raised by the same amount. The S-shaped curve turns that into different steps.',
        `The rises are ${g.map((v) => P(100 * v, 1)).join(', ')} points, in that order.`,
        `The curve is steepest at 50% and flat near both ends. A step up from just below the middle crosses the steepest part.`,
      ]);
    }],
    [1850, 100, (r) => {
      const [ev, x] = pick(r, YES), b = pick(r, [-1, 1]) * int(r, 20, 90) / 100, se = int(r, 8, 40) / 100, lo = Math.exp(b - 1.96 * se), hi = Math.exp(b + 1.96 * se), n = int(r, 5, 90) * 10;
      return nums(`For ${n} cases, a logistic model of whether ${ev} gives ${x} a coefficient of ${P(b)} with standard error ${se}. Find the odds ratio and its 95% interval, using 1.96 standard errors on the log-odds scale. Give 2 decimal places.`, [['Odds ratio', Math.exp(b), 0.011], ['Lower', lo, 0.011], ['Upper', hi, 0.011]], [
        `Odds ratio: $e^{${X(b)}} = ${X(Math.exp(b), 2)}$.`,
        `On the log scale: $${X(b)} \\pm 1.96 \\times ${se}$, from ${P(b - 1.96 * se, 3)} to ${P(b + 1.96 * se, 3)}. Take $e$ to the power of each end: ${P(lo, 2)} to ${P(hi, 2)}.`,
        `Compare with 1, not 0: an odds ratio of 1 means no difference. Here 1 is ${lo < 1 && hi > 1 ? 'inside' : 'outside'}.`,
        'The interval is lopsided about the odds ratio, because it was symmetric about its logarithm.',
      ]);
    }],
  ] },
  { id: 'log-loss', name: 'Likelihood and log loss', lesson: '13.8', rungs: [
    [1450, 60, (r) => {
      const [ev] = pick(r, YES), n = 4, y = shuffle(r, [1, 1, 0, r() < 0.5 ? 1 : 0]), mk = (lo, hi) => y.map((v) => { const c = lo + (hi - lo) * r(); return round(v ? c : 1 - c, 2); }), good = mk(0.65, 0.9), meek = y.map((v) => round(v ? 0.52 + 0.06 * r() : 0.48 - 0.06 * r(), 2)), bold = mk(0.95, 0.98), w = int(r, 0, n - 1); bold[w] = y[w] ? int(r, 1, 3) / 100 : 1 - int(r, 1, 3) / 100; bold[w] = round(bold[w], 2);
      const L = (p) => -sum(p.map((v, i) => Math.log(y[i] ? v : 1 - v))) / n, set = shuffle(r, [good, meek, bold]), ls = set.map(L), at = ls.indexOf(Math.min(...ls));
      if ([...ls].sort((a, b) => a - b)[1] - ls[at] < 0.08) return null;
      return fixed(`Three models give a chance that ${ev} for the same ${n} cases. The last column says what happened. Which model has the lowest average log loss?`, ['A', 'B', 'C'], at, [
        'Each case costs $-\\ln$ of the probability given to what happened: little if that was near 1, a great deal if it was near 0.',
        `The averages are ${ls.map((v, i) => `${'ABC'[i]} ${P(v, 2)}`).join(', ')}.`,
        `${'ABC'[set.indexOf(bold)]} is nearly right three times and confidently wrong once, and that one case costs ${P(-Math.log(y[w] ? bold[w] : 1 - bold[w]), 1)}. Hedging every time costs about 0.6 each.`,
      ], table(['Case', 'A', 'B', 'C', 'Happened'], y.map((v, i) => [i + 1, ...set.map((p) => p[i].toFixed(2)), v ? 'yes' : 'no'])));
    }],
    [1600, 80, (r) => {
      const [ev] = pick(r, YES), a = int(r, 5, 95) / 100, b = int(r, 5, 95) / 100; if (Math.abs(a + b - 1) < 0.045 || Math.abs(a - b) < 0.045 || a === 0.5 || b === 0.5) return null;
      const L = (u) => -Math.log(u), v = (L(a) + L(1 - b)) / 2, f = (x, k) => P(x / k, 3);
      return square(r,`A model gives chances ${a} and ${b} that ${ev} in two cases. It happened in the first and not in the second. What is the average log loss? Use $\\ln ${a} = ${X(Math.log(a), 3)}$, $\\ln ${b} = ${X(Math.log(b), 3)}$, $\\ln ${X(1 - a)} = ${X(Math.log(1 - a), 3)}$ and $\\ln ${X(1 - b)} = ${X(Math.log(1 - b), 3)}$.`, f, [2 * v, [L(a) + L(b), L(1 - a) + L(1 - b), L(1 - a) + L(b)]], [2, [1]], [
        `Each case costs $-\\ln$ of the probability given to what really happened: ${a} for the first, $1 - ${b} = ${X(1 - b)}$ for the second.`,
        `$(${X(L(a), 3)} + ${X(L(1 - b), 3)})/2 = ${X(v, 3)}$.`,
        'For a "no" the model is judged on one minus its number. Adding logs is multiplying probabilities, so a small loss is a high likelihood. Guessing one half every time would cost 0.693.',
      ]);
    }],
    [1750, 70, (r) => {
      const [ev, x] = pick(r, YES), c = int(r, 3, 30), n = int(r, 10, 60), k = int(r, 3, n - 3);
      return verdict(r, `Among ${n} cases, it turns out that ${ev} in all ${k} with ${x} above ${c} and in none of the others. A logistic regression on ${x} is fitted by maximum likelihood. Which statement is right?`, [
        ['The slope has no best value: making it larger always raises the likelihood', true, 'A steeper S pushes every predicted chance closer to what happened, without end.'],
        ['The program reports a huge coefficient with a huge standard error', true, 'It climbs until its step limit stops it. The likelihood is nearly flat out there, so the standard error is huge as well.'],
        [`The slope would have a finite best value if yes and no overlapped in ${x}`, true, 'With an overlap, too steep a curve is badly wrong about the cases on the far side, and that stops the climb.'],
        [`The slope is estimated very precisely, since the separation is perfect`, false, 'The data say the slope is large, but not how large. Very steep curves fit almost equally well.'],
        ['The coefficient is zero, because there is no overlap to learn from', false, 'Zero would give every case the same chance. Any curve that climbs near the divide fits better.'],
        [`The fit fails because ${n} is too small a sample for any logistic regression`, false, 'Size is not the cause. One case on the wrong side of the divide would be enough to give a finite answer.'],
        ['Least squares would be used instead, giving the same curve', false, 'There is no switch, and least squares on 0s and 1s gives a straight line that leaves the range from 0 to 1.'],
      ], { flip: true });
    }],
    [1950, 120, (r) => {
      const [ev] = pick(r, YES), n = int(r, 10, 900), q = int(r, 2, 9), j = int(r, 1, q), c = `${ev}`;
      return order('Put the derivation in order.', `A logistic model of whether ${c} has ${q} predictors and ${gb(n)} cases, with $p = 1/(1 + e^{-z})$ and $z = \\beta_0 + \\beta_1x_1 + \\dots + \\beta_{${q}}x_{${q}}$. The total log loss has slope $\\sum(p - y)x_{${j}}$ in the direction of $\\beta_{${j}}$.`, [
        'One case adds $-y\\ln p - (1 - y)\\ln(1 - p)$ to the loss.',
        'To differentiate this, use $dp/dz = p(1 - p)$: $d\\ln p/dz = 1 - p$ and $d\\ln(1 - p)/dz = -p$.',
        'So the slope of the one-case loss in $z$ is $-y(1 - p) + (1 - y)p$.',
        'Multiply out: the terms with $yp$ cancel and $p - y$ is left.',
        `Raising $\\beta_{${j}}$ by a little raises $z$ by $x_{${j}}$ times as much, which gives $(p - y)x_{${j}}$.`,
        `Add this up over the ${gb(n)} cases.`,
      ], [
        'The answer has the same shape as in least squares, with a predicted probability in place of a predicted value.',
        'At the best fit every one of these sums is zero: the residuals $y - p$ are again at right angles to each column.',
      ]);
    }],
  ] },
  { id: 'fitting-logistic', name: 'How a logistic model is fitted', lesson: '13.8', rungs: [
    [1500, 60, (r) => {
      const [ev, x] = pick(r, YES), n = int(r, 4, 90) * 10, s = int(r, 1, 9), it = int(r, 5, 12);
      return verdict(r, `A logistic model of whether ${ev}, on ${x}, is fitted to ${n} cases in which yes and no overlap. The program starts from a slope of ${s} and stops after ${it} steps, when nothing changes any more. Which statement is right?`, [
        ['Started from another slope, it would end at the same fit', true, 'The log loss is a single bowl with no false bottoms, so every way down leads to the same lowest point.'],
        ['Each step uses the current chances to decide how to move', true, 'The slope of the loss is made of the gaps between predicted chances and outcomes. When these balance, the steps stop.'],
        ['Once the steps stop, the predicted chances add up to the number of yes cases', true, 'At the lowest point the gaps between outcome and predicted chance cancel, which is the condition for the intercept.'],
        ['Solving $X^\\top X\\beta = X^\\top y$ with the 0s and 1s would give the same fit at once', false, 'That is the least squares straight line. The logistic conditions have the coefficients inside $1/(1 + e^{-z})$ and cannot be solved like that.'],
        ['It may be stuck in a false minimum, so several starts are needed', false, 'There are no false minima here. Neural networks have that worry; this model does not.'],
        ['The steps are random trials, so another run may give another answer', false, 'Each step is worked out from the slope of the loss. The same start always gives the same path.'],
        [`More steps would keep improving the fit`, false, 'At the bottom of the bowl the slope of the loss is zero, and further steps go nowhere.'],
      ], { flip: true });
    }],
    [1700, 100, (r) => {
      const n = int(r, 4, 5), x = range(n, () => int(r, 1, 9)), y = range(n, () => int(r, 0, 1)), h = pick(r, [0.01, 0.02, 0.05, 0.1, 0.2]), g = sum(x.map((v, i) => (0.5 - y[i]) * v)), [ev, xn] = pick(r, YES), f = (v) => P(v, 3); const yes = x.filter((_, i) => y[i]), no = x.filter((_, i) => !y[i]); if (new Set(x).size < n || !sum(y) || sum(y) === n || Math.abs(g) < 1 || Math.max(...no) < Math.min(...yes) || Math.max(...yes) < Math.min(...no)) return null;
      return pickOf(r, `The table shows ${xn} $x$, and $y = 1$ if ${ev}. A logistic model is fitted by gradient descent. It starts from intercept 0 and slope 0, and each step takes ${h} times the gradient $\\sum(p - y)x$ off the slope. What is the slope after one step?`, f(-h * g), [f(h * g), f(h * sum(x.map((v, i) => v * y[i]))), f(-h * sum(x.map((v, i) => (0 - y[i]) * v)) / n), f(-h * sum(y.map((v) => 0.5 - v))), f(-g)], [
        'With both coefficients 0 the log-odds are 0, so every case starts with $p = 0.5$.',
        `The gradient is $${x.map((v, i) => `${y[i] ? '(-0.5)' : '0.5'} \\times ${v}`).join(' + ')} = ${X(g)}$.`,
        `One step: $0 - ${h} \\times ${g < 0 ? `(${X(g)})` : X(g)} = ${X(-h * g, 3)}$. The slope moves ${g < 0 ? 'up, because the yes cases have more of $x$ in total' : 'down, because the no cases have more of $x$ in total'}.`,
        'Then the chances are worked out afresh and the step repeated until the gradient is 0. No formula gives the end point directly.',
      ], table(['x', 'y'], x.map((v, i) => [v, y[i]])));
    }],
    [1900, 130, (r) => {
      const n = int(r, 4, 6), x = range(n, () => pick(r, [-1, 1]) * int(r, 1, 9)), y = range(n, () => int(r, 0, 1)), [ev, xn] = pick(r, YES), g = sum(x.map((v, i) => (y[i] - 0.5) * v)), S = sum(x.map((v) => v * v)), b = g / (S / 4), fit = x.filter((v, i) => (v > 0) === !!y[i]).length;
      if (Math.abs(g) < 1 || !fit || fit === n) return null; // yes and no must overlap, or the slope would grow for ever
      return num(`The table gives $x$, the ${xn} less a fixed value, and $y = 1$ if ${ev}. The log-odds are $\\beta x$. Newton’s method goes to the top of the parabola that shares the log-likelihood’s slope and bend at the present $\\beta$. Where does its first step from $\\beta = 0$ land? Give 3 decimal places.`, b, [
        `At $\\beta = 0$ every chance is 0.5. The log-likelihood has slope $\\sum(y - p)x = ${X(g)}$ there.`,
        `Its bend is $-\\sum p(1 - p)x^2 = -0.25 \\times ${S} = ${X(-S / 4)}$.`,
        `The top of the matching parabola is at slope over size of bend: $${X(g)}/${X(S / 4)} ${Math.abs(b - round(b, 4)) < 1e-9 ? '=' : '\\approx'} ${X(b, 4)}$.`,
        `This is also a weighted least squares fit: each case has weight $p(1 - p)$ and the made-up response $\\beta x + \\frac{y - p}{p(1 - p)}$, here 2 or −2.`,
        'Work out new chances, new weights and new responses, and fit again. A few such rounds are enough: this is how most programs fit a logistic model.',
      ], { near: 0.0011, ...table(['x', 'y'], x.map((v, i) => [P(v), y[i]])) });
    }],
  ] },
  { id: 'decision-line', name: 'From a probability to a decision', lesson: '13.9', rungs: [
    [1450, 50, (r) => {
      const [ev, x] = pick(r, YES), b = pick(r, [-1, 1]) * int(r, 2, 15) / 10, c = int(r, 4, 60) / 2, a = round(-b * c, 2), f = (v) => P(v, 2), side = b > 0 ? 'above' : 'below', other = b > 0 ? 'below' : 'above';
      return square(r,`The log-odds that ${ev} are $${X(a)} ${pm(b, 'x')}$, where $x$ is ${x}. The rule is to predict "yes" when the chance is at least one half. For which $x$ is that?`, (s, v) => `${Cap(s)} ${f(v)}`, [side, [other]], [c, [Math.abs((0.5 - a) / b), Math.abs(a)]], [
        'A chance of one half is odds of 1, or log-odds of 0.',
        `Solve $${X(a)} ${pm(b, 'x')} = 0$: $x = ${X(c)}$.`,
        b > 0 ? 'The coefficient is positive, so the chance rises with $x$ and "yes" lies above.' : 'The coefficient is negative, so the chance falls as $x$ grows and "yes" lies below.',
      ]);
    }],
    [1650, 60, (r) => {
      const [ev] = pick(r, YES), b1 = int(r, 4, 20) / 10, b2 = pick(r, [-1, 1]) * int(r, 4, 20) / 10, m = [5 + (r() - 0.5) * 2, 5 + (r() - 0.5) * 2], a = round(-(b1 * m[0] + b2 * m[1]), 1), z = ([u, v]) => a + b1 * u + b2 * v, L = Math.hypot(b1, b2), dirs = shuffle(r, [2.8, 1, -1, -2.6]), slide = shuffle(r, [-3, -1, 1.2, 3]);
      const pts = dirs.map((d, i) => [round(m[0] + (b1 / L) * d - (b2 / L) * slide[i], 1), round(m[1] + (b2 / L) * d + (b1 / L) * slide[i], 1)]);
      if (pts.some((p) => p[0] < 0.3 || p[0] > 9.3 || p[1] < 0.3 || p[1] > 9.3 || Math.abs(z([p[0] + 0.55, p[1] + 0.65])) < 0.5 * L)) return null; // room for the letters, off the line
      const zs = pts.map(z), so = [...zs].sort((u, v) => v - u); if (so[0] - so[1] < 0.6) return null; const at = zs.indexOf(so[0]), y = (u) => -(a + b1 * u) / b2, ends = [[0, y(0)], [10, y(10)], [-a / b1, 0], [-(a + 10 * b2) / b1, 10]].filter(([u, v]) => u >= -1e-9 && u <= 10 + 1e-9 && v >= -1e-9 && v <= 10 + 1e-9).sort((p, q) => p[0] - q[0]);
      return fixed(`The log-odds that ${ev} are $${X(a)} + ${X(b1)}x_1 ${pm(b2, 'x_2')}$. The plot has $x_1$ across and $x_2$ up, with the line where the chance is one half. Which of the four cases has the highest predicted chance?`, ['A', 'B', 'C', 'D'], at, [
        `On the line the log-odds are 0. They grow in the direction in which $x_1$ rises${b2 > 0 ? ' and $x_2$ rises' : ' and $x_2$ falls'}.`,
        `The log-odds are ${zs.map((v, i) => `${'ABCD'[i]} ${P(v, 1)}`).join(', ')}, so the chances are ${zs.map((v) => `${P(100 * sig(v), 0)}%`).join(', ')}.`,
        'Cases on a parallel line share the same chance, so what counts is the distance from the boundary and the side, not the place along it.',
      ], plot([0, 10], [0, 10], [[ends[0], ends.at(-1)].map((p) => p.map((v) => round(v, 3)))], pts.map((p, i) => [...p, 'ABCD'[i]])));
    }],
    [1750, 80, (r) => {
      const [ev, x] = pick(r, YES), t = pick(r, [0.1, 0.2, 0.25, 0.75, 0.8, 0.9]), b = int(r, 2, 20) / 10, a = -int(r, 28, 90) / 10, lt = Math.log(t / (1 - t)), f = (v) => P(v, 2);
      return pickOf(r, `The log-odds that ${ev} are $${X(a)} + ${X(b)}x$, where $x$ is ${x}. You will act only when the chance is at least ${P(100 * t)}%. From what $x$ is that? Use $\\ln ${X(t / (1 - t), 4)} = ${X(lt, 3)}$.`, f((lt - a) / b), [f(-a / b), f((t - a) / b), f((-lt - a) / b), f((lt + a) / -b + 1 / b)], [
        `A chance of ${P(100 * t)}% is odds of $${t}/${X(1 - t)} = ${X(t / (1 - t), 4)}$, so log-odds of ${P(lt, 3)}.`,
        `Solve $${X(a)} + ${X(b)}x = ${X(lt, 3)}$: $x = ${X((lt - a) / b, 2)}$.`,
        `The halfway point is ${f(-a / b)}. A ${t > 0.5 ? 'stricter' : 'looser'} threshold slides the cut along; the fitted curve is untouched. One half is a habit, not a law.`,
      ]);
    }],
  ] },
  { id: 'softmax', name: 'More than two classes', lesson: '13.11', rungs: [
    [1550, 70, (r) => {
      const z = range(3, () => int(r, -10, 30) / 10), E = z.map(Math.exp), T = sum(E), names = pick(r, [['cat', 'dog', 'bird'], ['bus', 'train', 'car'], ['basic', 'plus', 'pro'], ['rain', 'snow', 'dry'], ['red', 'white', 'rosé']]), at = int(r, 0, 2), f = (v) => P(v, 3), u = sum(z);
      if (new Set(z).size < 3 || E[at] / T < 0.04 || E[at] / T > 0.95) return null;
      const w = [z[at] / u, 1 / (1 + Math.exp(-z[at])), E[at] / (T - E[at]), 1 / 3, E[(at + 1) % 3] / T].filter((v) => v > 0 && v < 1);
      return pickOf(r, `A classifier gives the three scores below, each a weighted sum of the predictors. Softmax raises $e$ to each score and divides by the total. What chance does it give to "${names[at]}", whose score is ${P(z[at])}?`, f(E[at] / T), w.map(f), [
        `The total is $${E.map((v) => X(v, 4)).join(' + ')} \\approx ${X(T, 4)}$.`,
        `$${X(E[at], 4)}/${X(T, 4)} \\approx ${X(E[at] / T, 3)}$. The three chances are all positive and add up to 1.`,
        'With two classes, one of them with score 0, the other gets $1/(1 + e^{-z})$ for its score $z$, the same as in logistic regression. Adding the same number to every score changes nothing, so only differences count.',
      ], table(['Class', 'Score', 'e to the score'], names.map((s, i) => [s, P(z[i]), E[i].toFixed(4)])));
    }],
    [1700, 60, (r) => {
      const z = [int(r, -20, 30) / 10, int(r, -20, 30) / 10, int(r, -20, 30) / 10], d = int(r, 3, 20) / 10, [A, B, C] = pick(r, [['cat', 'dog', 'bird'], ['bus', 'train', 'car'], ['basic', 'plus', 'pro'], ['rain', 'snow', 'dry']]);
      return pickOf(r, `A softmax classifier gives scores ${P(z[0])} to "${A}", ${P(z[1])} to "${B}" and ${P(z[2])} to "${C}". Then only the score of "${A}" is raised, by ${P(d)}. What happens to the ratio of the chance of "${A}" to that of "${B}"?`, `It is multiplied by ${P(Math.exp(d), 2)}`, [`It rises by ${P(d)}`, `It is multiplied by ${P(1 + d, 2)}`, `It depends on the score of "${C}"`, 'It stays the same'], [
        'Both chances are divided by the same total, so it cancels in the ratio.',
        `The ratio is $e^{z_A}/e^{z_B} = e^{z_A - z_B}$. Raising $z_A$ by ${P(d)} multiplies it by $e^{${X(d)}} = ${X(Math.exp(d), 2)}$.`,
        `This is the odds ratio again. The chances of "${B}" and "${C}" both shrink, by the same factor.`,
      ]);
    }],
  ] },
  { id: 'glm-choice', name: 'Choosing the kind of regression', lesson: '13.10', rungs: [
    [1400, 50, (r) => {
      const k = int(r, 0, 3), n = int(r, 5, 90) * 10, [what, unit] = [pick(r, [['the weight of a parcel', 'kg'], ['the length of a fish', 'cm'], ['the voltage of a cell', 'volts'], ['body temperature', 'degrees']]), pick(r, [['whether a visitor buys', 'visitors'], ['whether a loan is repaid', 'loans'], ['whether a seed sprouts', 'seeds'], ['whether a parcel arrives late', 'parcels']]), pick(r, [['the number of errors in an hour', 'hours'], ['the number of calls in a day', 'days'], ['the number of goals in a match', 'matches'], ['the number of faults in a roll of cloth', 'rolls']]), pick(r, [['which of four plans a customer picks', 'customers'], ['which of three routes a driver takes', 'drivers'], ['which of five species a flower is', 'flowers']])][k], x = pick(r, ['age', 'price', 'temperature', 'distance', 'time of day']);
      return fixed(`You want to model ${what} from ${x} and other predictors, using ${n} independent ${k === 0 ? 'measurements' : unit}. Which kind of regression fits the response best?`, ['Normal errors, with the mean itself a weighted sum', 'Bernoulli response, with the log-odds a weighted sum', 'Poisson response, with the log of the mean a weighted sum', 'Softmax: one weighted sum for each class'], k, [
        ['The response is a measurement on a continuous scale with even scatter: ordinary linear regression.', 'The response is yes or no. Its mean is a probability, and the log-odds keep that between 0 and 1.', 'The response is a count: 0, 1, 2 and so on. A log link keeps its mean positive, and a Poisson spread grows with the mean.', 'The response is one of several classes with no order. Softmax turns several sums into probabilities that add up to 1.'][k],
        'The right-hand side is always a weighted sum of columns. What changes is the link to the mean and the distribution about it.',
      ]);
    }],
    [1600, 60, (r) => {
      const k = int(r, 0, 2), b = int(r, 5, 90) / 100, [x] = pick(r, [['promotion'], ['training'], ['a new layout'], ['an extra reviewer'], ['a weekend'], ['a discount']]), E = P(Math.exp(b), 2), F = [`The mean is ${P(b)} higher`, `The odds are ${E} times as large`, `The expected count is ${E} times as large`], text = [['the average waiting time in minutes', 'identity', 'Normal'], ['the chance that a customer returns', 'logit', 'Bernoulli'], ['the number of errors per page', 'log', 'Poisson']][k], n = int(r, 5, 90) * 10;
      return pickOf(r, `A generalised linear model of ${text[0]}, with ${text[1]} link and ${text[2]} response, is fitted to ${n} cases. The coefficient of ${x} (1 if present, 0 if not) is ${b}. What does it say, all else equal?`, F[k], [...F.filter((_, i) => i !== k), `The chance is ${P(100 * b)} percentage points higher`], [
        `The coefficient adds ${b} to the weighted sum. The link says what that sum is.`,
        ['With the identity link the sum is the mean itself, so the mean rises by that much.', `With the logit link the sum is the log-odds, so the odds are multiplied by $e^{${b}} = ${E}$.`, `With a log link the sum is the log of the expected count, so the count is multiplied by $e^{${b}} = ${E}$.`][k],
        'The three models share one right-hand side. Reading a coefficient always starts from the link.',
      ]);
    }],
    [1700, 90, (r) => {
      const b = pick(r, [-1, 1]) * int(r, 5, 60) / 100, a = int(r, 5, 30) / 10, x = int(r, 1, 6), k = int(r, 1, 4), [what, per] = pick(r, [['errors', 'load in thousands of requests'], ['calls', 'number of campaigns running'], ['faults', 'age in years'], ['goals', 'number of training sessions'], ['accidents', 'traffic in thousands of vehicles']]), m = Math.exp(a + b * x), f = (v) => P(v, 2);
      if (Math.abs(b * k) < 0.2 || m > 150 || m < 0.5 || m * Math.exp(b * k) > 400 || m * Math.exp(b * k) < 0.1) return null;
      return pickOf(r, `A Poisson regression for the expected number of ${what} has $\\ln(\\text{mean}) = ${X(a)} ${pm(b, 'x')}$, where $x$ is the ${per}. At $x = ${x}$ the expected number is ${f(m)}. What is it at $x = ${x + k}$?`, f(m * Math.exp(b * k)), [f(m + b * k), f(m * (1 + b * k)), f(m * Math.exp(-b * k)), f(m + Math.exp(b * k)), f(Math.log(m) + b * k)].filter((v) => !v.startsWith('−') && v !== '0'), [
        `${k === 1 ? 'One step adds' : `${k} steps add`} $${X(b * k)}$ to the log of the mean.`,
        `That multiplies the mean by $e^{${X(b * k)}} \\approx ${X(Math.exp(b * k), 4)}$: $${X(m, 3)} \\times ${X(Math.exp(b * k), 4)} \\approx ${X(m * Math.exp(b * k), 2)}$.`,
        'Equal steps in $x$ give equal ratios of the mean. However far you go, the prediction never drops below zero.',
      ]);
    }],
  ] },
];
