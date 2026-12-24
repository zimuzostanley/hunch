// Chapter 4, second pass: two-way tables, scatter plots read by eye, covariance, what r responds to, ranks, causal stories, and whose correlation it is.
import { int, pick, sample, round, P, X, sum, mean, clean, range, distinct, list, num, nums, table, pickOf, fixed, flawed, order, plot, gauss, either } from './kit.js';

const dev = (a) => { const m = mean(a); return a.map((v) => v - m); };
const dot = (a, b) => sum(a.map((v, i) => v * b[i]));
const unit = (a) => { const d = dev(a), s = Math.sqrt(dot(d, d) / (a.length - 1)); return d.map((v) => v / s); };
/** n points in standard units whose sample correlation is exactly rho. */
const pair = (r, n, rho) => { const u = unit(range(n, () => gauss(r))), w0 = dev(range(n, () => gauss(r))), k = dot(w0, u) / (n - 1), w = unit(w0.map((v, i) => v - k * u[i])); return u.map((v, i) => [v, rho * v + Math.sqrt(1 - rho * rho) * w[i]]); };
const corr = (pts) => { const x = dev(pts.map((p) => p[0])), y = dev(pts.map((p) => p[1])); return dot(x, y) / Math.sqrt(dot(x, x) * dot(y, y)); };
const ranks = (a) => a.map((v) => a.filter((w) => w < v).length + 1);
const TABLES = [[['Chat', 'Email', 'Phone'], ['Same day', '1 to 3 days', 'Longer'], 'tickets', 'Channel'], [['Desktop', 'Mobile', 'Tablet'], ['Bought', 'Browsed', 'Left at once'], 'visits', 'Device'], [['North', 'Midlands', 'South'], ['On time', 'Late', 'Lost'], 'parcels', 'Depot'], [['Day', 'Evening', 'Night'], ['Passed', 'Reworked', 'Scrapped'], 'units', 'Shift']];
const grid = (r) => {
  const [rows, cols, items, head] = pick(r, TABLES), tot = range(3, () => pick(r, [100, 200, 300, 400, 500])), cells = tot.map((t) => { const a = 5 * int(r, 2, 14), b = 5 * int(r, 1, Math.floor((95 - a) / 5) - 1); return [a, b, 100 - a - b].map((p) => (p * t) / 100); });
  return { rows, cols, items, cells, tot, n: sum(tot), col: range(3, (j) => sum(cells.map((c) => c[j]))), i: int(r, 0, 2), j: int(r, 0, 2), show: table([head, ...cols], rows.map((nm, i) => [nm, ...cells[i]])) };
};
const AXES = [['payload (KB)', 'latency (ms)', 50, 15, 200, 40, 'requests'], ['hours of study', 'exam score', 20, 5, 60, 10, 'students'], ['temperature (°C)', 'sales (units)', 18, 5, 300, 60, 'days'], ['age (years)', 'reaction time (ms)', 45, 12, 320, 50, 'volunteers'], ['load (requests/s)', 'CPU (%)', 400, 100, 50, 12, 'servers']];
const FORMS = ['Rising, roughly linear', 'Falling, roughly linear', 'Curved, with no overall rise or fall', 'No visible association', 'Linear, with one point far off the pattern'];
const PAIRS = [['payload', 'latency', 'requests'], ['hours of study', 'exam score', 'students'], ['advertising spend', 'weekly sales', 'weeks'], ['outside temperature', 'energy use', 'days'], ['queue length', 'waiting time', 'visits']];
const CONV = [['KB to bytes', 1000], ['ms to seconds', 0.001], ['minutes to seconds', 60], ['km to metres', 1000], ['pounds to pence', 100], ['hours to minutes', 60], ['grams to kg', 0.001]];

export default [
  { id: 'two-way-tables', name: 'Two-way tables', lesson: '4.3', rungs: [
    [1150, 60, (r) => {
      const g = grid(r), { i, j } = g; if (Math.abs(g.cells[i][j] / g.tot[i] - g.col[j] / g.n) < 0.02) return null;
      return nums(`A two-way table of ${g.n} ${g.items}. Of the ${g.items} in the ${g.rows[i]} row, what percentage are in the "${g.cols[j]}" column? And what percentage of all ${g.items} are in that column? Give 1 decimal place.`, [[`${g.rows[i]} row (%)`, (100 * g.cells[i][j]) / g.tot[i]], [`All ${g.items} (%)`, (100 * g.col[j]) / g.n, 0.06]],
        [`The ${g.rows[i]} row totals ${g.tot[i]}: $${g.cells[i][j]}/${g.tot[i]} = ${X((100 * g.cells[i][j]) / g.tot[i], 1)}\\%$. This is a conditional share: the row is given.`, `The "${g.cols[j]}" column totals ${g.col[j]} of ${g.n}: $${X((100 * g.col[j]) / g.n, 1)}\\%$. This is the marginal share.`, 'The two differ, so the row tells you something about the column: the variables are associated in this table.'], g.show);
    }],
    [1350, 70, (r) => {
      const g = grid(r), { i, j } = g, e = (g.tot[i] * g.col[j]) / g.n; if (Math.abs(g.cells[i][j] - e) < 3) return null;
      return nums(`A two-way table of ${g.n} ${g.items}. If the row told you nothing about the column, how many ${g.items} would you expect in the ${g.rows[i]} row and the "${g.cols[j]}" column? By how much does the observed count exceed that (negative if it falls short)? Give 1 decimal place.`, [['Expected', e, 0.06], ['Observed minus expected', g.cells[i][j] - e, 0.06]],
        [`Overall, $${g.col[j]}/${g.n}$ of the ${g.items} are in the "${g.cols[j]}" column. With no association the ${g.rows[i]} row would have the same share.`, `Expected: $${g.tot[i]} \\times ${g.col[j]}/${g.n} = ${X(e, 1)}$, which is row total times column total over $n$.`, `Observed ${g.cells[i][j]}, so the gap is ${P(g.cells[i][j] - e, 1)}. The chi-square test is built from gaps like this one.`], g.show);
    }],
    [1500, 70, (r) => {
      const g = grid(r), { i, j } = g, a = (100 * g.cells[i][j]) / g.col[j], b = (100 * g.cells[i][j]) / g.tot[i]; if (Math.abs(a - b) < 8) return null;
      return nums(`A two-way table of ${g.n} ${g.items}. (a) Of the ${g.items} in the "${g.cols[j]}" column, what percentage are in the ${g.rows[i]} row? (b) Of the ${g.items} in the ${g.rows[i]} row, what percentage are in the "${g.cols[j]}" column? Give 1 decimal place.`, [['(a) %', a, 0.06], ['(b) %', b, 0.06]],
        [`(a) conditions on the column, whose total is ${g.col[j]}: $${g.cells[i][j]}/${g.col[j]} = ${X(a, 1)}\\%$.`, `(b) conditions on the row, whose total is ${g.tot[i]}: $${g.cells[i][j]}/${g.tot[i]} = ${X(b, 1)}\\%$.`, 'Same cell, different denominators, different questions. Always say which variable was given.'], g.show);
    }],
    [1700, 90, (r) => {
      const a = 5 * int(r, 1, 8), p1 = 5 * int(r, 8, 18), p2 = 5 * int(r, 1, 7), [grp, other, what, good] = pick(r, [['phone', 'email', 'support tickets', 'resolved the same day'], ['desktop', 'mobile', 'visits', 'followed by a purchase'], ['the new depot', 'the old depot', 'parcels', 'delivered on time'], ['the night shift', 'the day shift', 'units', 'returned as faulty']]), ans = (100 * a * p1) / (a * p1 + (100 - a) * p2); if (Math.abs(ans - p1) < 10) return null;
      return num(`${a}% of ${what} come from ${grp} and the rest from ${other}. Of those from ${grp}, ${p1}% are ${good}; of those from ${other}, ${p2}%. Of all the ${what} that are ${good}, what percentage come from ${grp}? Give 1 decimal place.`, ans,
        [`Fill in a table for 10,000 ${what}: ${a * 100} from ${grp}, of which ${a * p1} are ${good}; ${(100 - a) * 100} from ${other}, of which ${(100 - a) * p2}.`, `Condition on the column: $${a * p1} / (${a * p1} + ${(100 - a) * p2}) = ${X(ans, 1)}\\%$.`, `That is far from the ${p1}% in the question, which conditions the other way. ${ans < p1 ? `Few ${what} come from ${grp}, so even its high rate fills only part of the column.` : `Those from ${other} are so rarely ${good} that they add little to the column.`}`], { near: 0.06, unit: '%' });
    }],
  ] },
  { id: 'read-scatter', name: 'Reading a scatter plot', lesson: '4.4', rungs: [
    [1200, 40, (r) => {
      const at = int(r, 0, 4), n = 30, [xn, yn, mx, sx, my, sy, who] = pick(r, AXES);
      const z = at === 0 ? pair(r, n, 0.9) : at === 1 ? pair(r, n, -0.9) : at === 2 ? range(n, (i) => { const x = -1.9 + (3.8 * (i + r())) / n; return [x, 1.2 - 0.9 * x * x + 0.3 * gauss(r)]; }) : at === 3 ? pair(r, n, 0) : [...pair(r, n - 1, 0.97), [1.3, -2.1]];
      if (at === 2 && Math.abs(corr(z)) > 0.2) return null;
      return fixed(`${n} ${who}: ${yn} against ${xn}. Which description fits the plot?`, FORMS, at,
        ['Read a scatter plot in four passes: direction, form, strength, outliers.', ['The points drift up to the right and hug a straight line.', 'The points drift down to the right and hug a straight line.', 'The points follow a clear arch: a strong relationship, but as many go up as come down, so a single "upness" number would report almost nothing.', 'The cloud is round: knowing one variable does not help to predict the other.', 'All but one point follow a tight rising line. The odd one sits far below it and deserves a look before any summary is computed.'][at]], { data: { at }, ...plot([mx - 3.2 * sx, mx + 3.2 * sx], [my - 3.2 * sy, my + 3.2 * sy], [], z.map(([a, b]) => [round(mx + sx * a, 1), round(my + sy * b, 1)])) });
    }],
    [1500, 40, (r) => {
      const R = [-0.9, -0.4, 0, 0.4, 0.9], at = int(r, 0, 4), n = 40, [xn, yn, mx, sx, my, sy, who] = pick(r, AXES), z = pair(r, n, R[at]);
      if (z.some((p) => Math.max(...p.map(Math.abs)) > 2.95)) return null;
      return fixed(`${n} ${who}: ${yn} against ${xn}, each axis running 3 standard deviations either side of its mean. Which is closest to the correlation $r$?`, R.map((v) => `About ${P(v)}`), at,
        [['Falling, and close to a line: strongly negative.', 'A falling drift inside a cloud that is still nearly round: moderate and negative.', 'A round cloud with no tilt.', 'A rising drift inside a cloud that is still nearly round: moderate and positive.', 'Rising, and close to a line: strongly positive.'][at], `Here $r = ${X(R[at])}$. Moderate correlations look weaker than most people expect: the cloud only resembles a line as $|r|$ nears 0.9.`], { data: { at }, ...plot([mx - 3 * sx, mx + 3 * sx], [my - 3 * sy, my + 3 * sy], [], z.map(([a, b]) => [round(mx + sx * a, 1), round(my + sy * b, 1)])) });
    }],
    [1700, 50, (r) => {
      const at = int(r, 0, 3), s = pick(r, [1, -1]), u = pick(r, [1, -1]), n = 20;
      const base = [pair(r, n, 0.95 * s), pair(r, n, 0).map((p) => p.map((v) => 0.7 * v)), pair(r, n, -0.75 * s).map((p) => p.map((v) => 0.6 * v)), pair(r, n, 0.85 * s)][at], far = [[1.5 * u, -1.6 * u * s], [3.6 * u, 3.6 * u * s], [4 * u, 4 * u * s], [0.3 * u, 0.25 * u * s]][at];
      const rw = corr([...base, far]), ro = corr(base); if ([Math.abs(ro) - Math.abs(rw) < 0.1, Math.abs(rw) < 0.5, rw * ro > 0 || Math.abs(rw) < 0.25, Math.abs(rw - ro) > 0.03][at]) return null;
      const pt = ([a, b]) => [round(50 + 10 * a, 1), round(50 + 10 * b, 1)];
      return fixed(`A scatter plot of ${n + 1} requests. For all ${n + 1}, $r = ${X(rw, 2)}$. What happens to $r$ if the point marked P is removed?`, ['It becomes clearly stronger, with the same sign', 'It falls to about 0', 'It changes sign', 'It barely moves'], at,
        [['P sits far off the line the other 20 follow. Its rectangle has the wrong sign and a large area, so it drags $r$ towards 0.', 'The other 20 points form a round cloud. P is far from them in both directions, so its one large rectangle supplies nearly all of the covariance: a high-leverage point.', 'The other 20 points trend one way. P is so far out, in a quadrant of the opposite sign, that its one rectangle outweighs all of theirs.', 'P sits in the middle of the pattern. Its rectangle with the point of means is tiny, so it adds almost nothing either way.'][at], `Without P, $r = ${X(ro, 2)}$.`, 'One point can make, break or reverse a correlation. Plot before you summarise.'], { data: { at }, ...plot([0, 100], [0, 100], [], [...base.map(pt), [...pt(far), 'P']]) });
    }],
  ] },
  { id: 'covariance', name: 'Covariance and the quadrant picture', lesson: '4.1', rungs: [
    [1250, 90, (r) => {
      const n = pick(r, [4, 5, 5, 6]), x = range(n, () => int(r, 1, 12)), y = range(n, () => int(r, 2, 30)), [xn, yn, who] = pick(r, PAIRS), dx = dev(x), dy = dev(y), S = dot(dx, dy); if (!clean(mean(x), 0) || !clean(mean(y), 0) || !distinct(x) || Math.abs(S) < 2) return null;
      return nums(`For ${n} ${who}, ${xn} $x$ and ${yn} $y$ are shown. Find $\\sum (x_i - \\bar x)(y_i - \\bar y)$ and the sample covariance $s_{xy}$.`, [['Sum of products', S], ['$s_{xy}$', S / (n - 1), 0.006]],
        [`$\\bar x = ${X(mean(x))}$ and $\\bar y = ${X(mean(y))}$. Deviations in $x$: ${list(dx)}; in $y$: ${list(dy)}.`, `Products: ${list(dx.map((v, i) => v * dy[i]))}, which sum to ${P(S)}.`, `$s_{xy} = ${X(S)}/${n - 1} = ${X(S / (n - 1), 3)}$. Each product is a signed rectangle from the point to the point of means: ${S > 0 ? 'the agreeing quadrants win' : 'the disagreeing quadrants win'}.`], table(['$x$', '$y$'], x.map((v, i) => [v, y[i]])));
    }],
    [1450, 80, (r) => {
      const sx = int(r, 2, 9), sy = int(r, 2, 9), rr = pick(r, [-0.8, -0.6, -0.5, -0.25, 0.2, 0.3, 0.4, 0.5, 0.6, 0.75, 0.8, 0.9]), c = rr * sx * sy, [[an, a], [bn, b]] = sample(r, CONV, 2); if (!clean(c, 2) || a * b < 0.01) return null;
      return nums(`Two variables have covariance ${P(c)}, with standard deviations ${sx} and ${sy}. Find $r$. Then the first variable is converted from ${an} and the second from ${bn}. Find the new covariance and the new $r$.`, [['$r$', rr], ['New covariance', c * a * b, Math.abs(c * a * b) * 0.002], ['New $r$', rr]],
        [`$r = s_{xy}/(s_x s_y) = ${X(c)}/(${sx} \\times ${sy}) = ${X(rr)}$.`, `The conversions multiply every deviation by ${P(a)} and by ${P(b)}, so each rectangle, and the covariance, is multiplied by $${X(a * b, 6)}$: ${P(c * a * b, 6)}.`, `The SDs are multiplied by the same factors, which cancel in $r$. Covariance depends on the rulers; $r$ does not.`]);
    }],
    [1750, 80, (r) => {
      const n = int(r, 5, 12), xb = int(r, 3, 40), S = int(r, 2, 30) * n * (n - 1) * pick(r, [1, -1]) / pick(r, [1, 2].filter((d) => (n * (n - 1)) % d === 0)), yNew = int(r, 100, 900), [xn, yn, who] = pick(r, PAIRS);
      return nums(`For ${n} ${who}, ${xn} has mean ${xb} and $\\sum (x_i - \\bar x)(y_i - \\bar y) = ${X(S)}$. One more pair is added with ${xn} exactly ${xb} and ${yn} ${yNew}, far from the rest. Find the new sum of products and the new sample covariance.`, [['Sum of products', S], ['Covariance', S / n, 0.006]],
        [`The new $x$ equals $\\bar x$, so $\\bar x$ does not move and the new point's own rectangle has zero width.`, `$\\bar y$ does move, but $\\sum (x_i - \\bar x)(y_i - \\bar y) = \\sum (x_i - \\bar x)y_i$ because the $x$ deviations sum to zero. So the sum is still ${P(S)}.`, `The divisor is now $${n + 1} - 1$: $${X(S)}/${n} = ${X(S / n, 3)}$. A point on the line $x = \\bar x$ cannot tilt the cloud, however wild its $y$. (It does inflate $s_y$, so $r$ shrinks.)`]);
    }],
  ] },
  { id: 'r-properties', name: 'What r does and does not respond to', lesson: '4.8', rungs: [
    [1300, 50, (r) => {
      const rr = round(pick(r, [1, -1]) * (0.1 + 0.85 * r()), 2), T = [['$x$ is converted from Celsius to Fahrenheit, $x\' = 32 + 1.8x$', 1], ['$x$ is replaced by $100 - x$', -1], ['$y$ is converted from ms to seconds', 1], ['both $x$ and $y$ are replaced by their negatives', 1], ['$y$ is replaced by $-2y + 7$', -1], ['the roles of $x$ and $y$ are swapped', 1], ['$x$ is measured as a shortfall, $x\' = 50 - x/2$', -1], ['every $y$ has 1000 added', 1]], [a, b] = sample(r, T, 2);
      return nums(`Two variables have correlation $r = ${X(rr)}$. Find the correlation after each change, made separately to the original data. (a) ${a[0]}. (b) ${b[0]}.`, [['(a)', a[1] * rr], ['(b)', b[1] * rr]],
        ['A change $x\' = a + bx$ multiplies every deviation and the SD by $b$ and $|b|$, so each z-score is multiplied by $b/|b| = \\pm 1$.', `(a) ${a[1] > 0 ? 'keeps' : 'flips'} the sign: ${P(a[1] * rr)}. (b) ${b[1] > 0 ? 'keeps' : 'flips'} it: ${P(b[1] * rr)}.`, 'So $r$ ignores shifts and positive rescaling of either variable, is symmetric in the two, and changes sign when one axis is reversed.']);
    }],
    [1500, 60, (r) => {
      const rr = round(0.8 + 0.17 * r(), 2), [xn, yn, who] = pick(r, PAIRS), n = int(r, 30, 900), Xn = cap0(xn);
      return either(r, `Across ${n} ${who}, ${xn} and ${yn} have $r = ${rr}$. Which statement follows from that alone?`, [
        [`On the whole, larger ${xn} goes with larger ${yn}`, `On the whole, larger ${xn} goes with smaller ${yn}`, 'The sign of $r$ gives the direction. Here it is positive.'],
        [`With ${xn} in units half as large, $r$ would still be ${rr}`, `With ${xn} in units half as large, $r$ would be ${P(rr / 2)}`, '$r$ is built from z-scores. They have no units, so a change of units leaves $r$ alone.'],
        [`With the two axes swapped, $r$ would be the same`, `With the two axes swapped, $r$ would be smaller`, '$r$ averages products of z-scores, and a product doesn’t care which factor comes first.'],
        ['The points may still follow a gentle curve', 'The points follow a straight line and not a curve', 'A smooth curve that keeps rising can score above 0.9. Only a picture shows the shape.'],
        [`How many units ${yn} rises per unit of ${xn} is left open`, `${cap0(yn)} rises by about ${rr} units per unit of ${xn}`, 'A slope has units and $r$ has none. The same $r$ fits a slope of 0.001 or of 1,000.'],
        [`A line on ${xn} accounts for about ${P(100 * rr * rr, 0)}% of the variance of ${yn}`, `A line on ${xn} accounts for about ${P(100 * rr, 0)}% of the variance of ${yn}`, `The share of variance is $r^2 = ${X(rr * rr, 2)}$, not $r$.`],
        [`Something else may be driving both ${xn} and ${yn}`, `${Xn} is what drives most of the changes in ${yn}`, 'A correlation is the same whichever causes which, and also when a third thing causes both.'],
      ]);
    }],
    [1800, 110, (r) => {
      const n = int(r, 5, 400);
      return flawed(r, 'Find the first line that does not follow, or accept the argument.', `For any ${n} pairs with $s_x > 0$ and $s_y > 0$, the correlation satisfies $-1 \\le r \\le 1$.`, [
        [`Write $z_{x,i}$ and $z_{y,i}$ for the z-scores. Since $\\sum (x_i - \\bar x)^2 = ${n - 1}\\,s_x^2$, we have $\\sum z_{x,i}^2 = ${n - 1}$, and likewise $\\sum z_{y,i}^2 = ${n - 1}$.`, [`Write $z_{x,i}$ and $z_{y,i}$ for the z-scores. Each has variance 1, so $\\sum z_{x,i}^2 = ${n}$ and $\\sum z_{y,i}^2 = ${n}$.`, `Write $z_{x,i}$ and $z_{y,i}$ for the z-scores. They balance around 0, so $\\sum z_{x,i}^2 = 0$ and $\\sum z_{y,i}^2 = 0$.`], [`The sample variance divides by $n - 1$, so the squared z-scores sum to ${n - 1}, not ${n}.`, 'The z-scores add up to 0, but their squares do not.']],
        ['A sum of squares is never negative: $0 \\le \\sum (z_{x,i} - z_{y,i})^2$.', 'A sum of squares is always positive: $0 < \\sum (z_{x,i} - z_{y,i})^2$.', 'All the differences may be 0. Then so is the sum of their squares.'],
        ['Expanding, $\\sum (z_{x,i} - z_{y,i})^2 = \\sum z_{x,i}^2 - 2\\sum z_{x,i}z_{y,i} + \\sum z_{y,i}^2$.', 'Expanding, $\\sum (z_{x,i} - z_{y,i})^2 = \\sum z_{x,i}^2 - \\sum z_{x,i}z_{y,i} + \\sum z_{y,i}^2$.', 'The cross term of a squared difference is twice the product.'],
        [`By definition $r = \\frac{1}{${n - 1}}\\sum z_{x,i}z_{y,i}$, so the right side is $${2 * (n - 1)} - ${2 * (n - 1)}\\,r$.`, `By definition $r = \\sum z_{x,i}z_{y,i}$, so the right side is $${2 * (n - 1)} - 2r$.`, `$r$ is the sum of products divided by ${n - 1}, so the sum itself is $${n - 1}\\,r$.`],
        [`So $0 \\le ${2 * (n - 1)}(1 - r)$, which gives $r \\le 1$, with equality only when every $z_{y,i} = z_{x,i}$.`, `So $0 \\le ${2 * (n - 1)}(1 - r)$, which gives $r < 1$: no data set reaches 1.`, 'Equality holds when every $z_{y,i} = z_{x,i}$, that is, when the points lie exactly on a rising line.'],
        ['The same steps with $z_{x,i} + z_{y,i}$ give $r \\ge -1$.', 'The same steps with $z_{x,i} + z_{y,i}$ give $r \\ge 0$.', `With a plus sign the last step reads $0 \\le ${2 * (n - 1)}(1 + r)$.`],
      ], ['A sum of squares can be negative when the z-scores are.', 'The argument needs the data to be normally distributed.']);
    }],
    [1900, 110, (r) => {
      const a = int(r, 1, 90), k = pick(r, [2, 3, 4, 5, 6, 7, 8, 9]);
      return order('Put the lines in order.', `If every $y_i = ${a} - ${k}x_i$ and the $x_i$ are not all equal, then $r = -1$.`, [
        `Averaging both sides, $\\bar y = ${a} - ${k}\\bar x$, so $y_i - \\bar y = -${k}(x_i - \\bar x)$.`,
        `Squaring and averaging the deviations, $s_y^2 = ${k * k}\\,s_x^2$, so $s_y = ${k}\\,s_x$: a standard deviation is never negative.`,
        `Dividing, $z_{y,i} = \\frac{-${k}(x_i - \\bar x)}{${k}\\,s_x} = -z_{x,i}$ for every $i$.`,
        '$\\sum z_{x,i} z_{y,i} = -\\sum z_{x,i}^2 = -(n - 1)$.',
        '$r = \\frac{1}{n-1}\\sum z_{x,i}z_{y,i} = -1$.',
      ], ['The deviations of $y$ are a fixed multiple of those of $x$.', `The SD picks up $|{-${k}}| = ${k}$, not $-${k}$. That lost sign is the whole proof: it makes each $z_y$ the negative of $z_x$.`, 'Then the sum of products is minus the sum of squared z-scores, which is $n - 1$ for any data.']);
    }],
  ] },
  { id: 'spearman', name: 'Rank correlation', lesson: '4.5', rungs: [
    [1350, 90, (r) => {
      const n = pick(r, [5, 6, 7]), y = sample(r, range(60, (i) => i + 5), n), [xn, yn, who] = pick(r, PAIRS), ry = ranks(y), d = ry.map((v, i) => i + 1 - v), D = dot(d, d); if (D === 0 || D === (n * (n * n - 1)) / 3) return null;
      return num(`${n} ${who}, listed in increasing order of ${xn}, have ${yn}: ${list(y)}. Find Spearman's rank correlation $r_s = 1 - \\dfrac{6\\sum d_i^2}{n(n^2 - 1)}$, to 3 decimal places.`, 1 - (6 * D) / (n * (n * n - 1)),
        [`The ranks of $x$ are $1, \\dots, ${n}$. The ranks of $y$ are ${list(ry)}.`, `Differences: ${list(d)}. Squares sum to ${D}.`, `$r_s = 1 - \\frac{6 \\times ${D}}{${n} \\times ${n * n - 1}} = ${X(1 - (6 * D) / (n * (n * n - 1)), 3)}$. This is Pearson's $r$ computed on the ranks.`], { near: 0.0011 });
    }],
    [1600, 150, (r) => {
      const y0 = int(r, 1, 9), inc = [int(r, 1, 4), int(r, 1, 4), int(r, 1, 4), int(r, 12, 90)], y = [0, 1, 2, 3, 4].map((i) => y0 + sum(inc.slice(0, i))), pts = y.map((v, i) => [i + 1, v]), dy = dev(y), Sxy = dot([-2, -1, 0, 1, 2], dy), Syy = dot(dy, dy);
      return nums(`A queue is measured at load levels 1 to 5: ${list(y)}. Find Pearson's $r$ (2 decimal places) and Spearman's $r_s$.`, [['Pearson $r$', corr(pts), 0.006], ['Spearman $r_s$', 1]],
        [`$\\bar x = 3$, $\\bar y = ${X(mean(y))}$. $\\sum (x_i - \\bar x)(y_i - \\bar y) = ${X(Sxy)}$, $\\sum (x_i - \\bar x)^2 = 10$, $\\sum (y_i - \\bar y)^2 = ${X(Syy)}$.`, `$r = ${X(Sxy)}/\\sqrt{10 \\times ${X(Syy)}} = ${X(corr(pts), 3)}$.`, `The $y$ values are already in increasing order, so the ranks match exactly: every $d_i = 0$ and $r_s = 1$.`, `"$y$ goes up whenever $x$ does" is a statement about order, and $r_s$ reports it exactly. Pearson's $r$ is pulled about by the size of the last jump.`]);
    }],
    [1750, 50, (r) => {
      const [xn, yn, who] = pick(r, PAIRS), n = int(r, 12, 90), rp = round(0.4 + 0.4 * r(), 2), rs = round(rp + 0.03 + 0.1 * r(), 2), k = int(r, 2, 60);
      const [how, at] = pick(r, [[`every value of ${yn} is replaced by its logarithm`, 1], [`every value of ${yn} is squared`, 1], [`${yn} is converted to a unit ${k} times smaller`, 0], [`${k} is added to every value of ${yn}`, 0], [`the largest value of ${yn} is re-recorded as ${k + 1} times what it was`, 1], [`every value of ${xn} is replaced by ${k * 100} minus itself`, 3], [`every value of ${yn} is replaced by its reciprocal`, 3], [`both variables are converted to ranks`, 1]]);
      return fixed(`For ${n} ${who}, ${xn} and ${yn} (all positive, no ties) have Pearson $r = ${rp}$ and Spearman $r_s = ${rs}$. Then ${how}. Which coefficients change?`, ['Neither changes', 'Only Pearson\'s $r$ changes', 'Only Spearman\'s $r_s$ changes', 'Both change'], at,
        ['Spearman\'s $r_s$ depends only on the order of the values. Pearson\'s $r$ depends on their spacing, up to a shift and a positive rescaling.', [`A shift or a positive rescaling changes neither order nor relative spacing.`, `The order of the values is kept, so the ranks and $r_s$ stay put. The spacing changes, so $r$ moves${/ranks/.test(how) ? ` (to ${rs}, since $r_s$ is Pearson's $r$ of the ranks)` : ''}.`, '', `The order is reversed, so every rank flips and $r_s$ changes sign. $r$ changes too.`][at]], { data: { at } });
    }],
  ] },
  { id: 'causal-stories', name: 'Correlation is not causation', lesson: '4.6', rungs: [
    [1300, 45, (r) => {
      const n = int(r, 40, 900), rr = round(0.3 + 0.5 * r(), 2), k = int(r, 60, 900), kind = int(r, 0, 3), top = Math.sqrt(2 * Math.log(k)) * (0.8 + 0.15 * r()), luck = (m) => round(Math.tanh(top / Math.sqrt(Math.min(n, m) - 3)), 2); // what the best of k unrelated tries usually reaches
      const text = pick(r, [[`Across ${n} servers, those with more RAM logged more crashes ($r = ${rr}$). The team had been adding RAM to machines that kept crashing.`, `Across ${n} cities, more police officers per head goes with more crime ($r = ${rr}$). Cities hire officers when crime rises.`, `Among ${n} patients, those taking more painkillers report more pain ($r = ${rr}$). Doses are raised when pain gets worse.`, `Across ${n} teams, those with more alerts configured have more outages ($r = ${rr}$). Teams add an alert after each outage.`],
        [`Across ${n} days, ice cream sales and drownings rise together ($r = ${rr}$). Both are highest in hot weather.`, `Among ${n} users, those with dark mode on are retained longer ($r = ${rr}$). The setting is buried, and heavy users are the ones who find it.`, `Among ${n} schoolchildren, shoe size and reading score rise together ($r = ${rr}$). The sample spans ages 5 to 11.`, `Across ${n} towns, the number of churches and the number of bars rise together ($r = ${rr}$). The towns differ greatly in population.`],
        [`An analyst correlates churn with each of ${k} unrelated account fields and reports the strongest: $r = ${luck(60)}$ with the day of the month the account was opened, in a sample of ${Math.min(n, 60)}.`, `A dashboard scans ${k} pairs of metrics every week and highlights the pair with the highest correlation, this week $r = ${luck(50)}$ between two unrelated services, from ${Math.min(n, 50)} readings.`, `A researcher compares ${k} foods against a health score in ${Math.min(n, 80)} people and publishes the one food that stands out ($r = ${luck(80)}$).`],
        [`Of ${2 * n} users, a coin flip gave dark mode to ${n}. Those given it were retained longer ($r = ${rr}$ between assignment and retention).`, `${n} of ${2 * n} servers were chosen by lottery for extra RAM. The chosen ones then crashed less ($r = -${rr}$ between upgrade and crashes).`, `${2 * n} patients were assigned to a drug or a placebo at random. Recovery was more common on the drug ($r = ${rr}$ between drug and recovery).`]][kind]);
      return fixed(`${text} Which reading of the association is best supported?`, ['Reverse causation: the second variable drives the first', 'Confounding: a third variable drives both', 'Chance: the winner of a wide search', 'Causation: the first variable affects the second'], kind,
        [['The arrow plausibly runs backwards: the supposed effect came first and prompted the supposed cause.', 'A third variable pushes both up together, so they move together with no arrow between them.', `With that many comparisons, some will be large by luck alone, and the largest was picked after looking. Small samples make this easier.`, 'The first variable was set by a random device, so nothing about the units could have influenced who got it. What remains, beyond chance, flows from it.'][kind], 'A correlation between $X$ and $Y$ fits several causal diagrams. Data on $X$ and $Y$ alone cannot choose between them; how the data arose can.'], { data: { kind } });
    }],
    [1500, 60, (r) => {
      const n = int(r, 80, 5000), pc = int(r, 4, 30), k = int(r, 0, 2);
      const [ask, conf, med, out] = pick(r, [[`Among ${n} adults, coffee drinkers have ${pc}% more heart disease than non-drinkers.`, 'Whether the person smokes', 'Blood pressure an hour after each coffee', 'Whether the person was later prescribed heart medication'],
        [`Among ${n} users, those who switched on dark mode were retained ${pc}% longer.`, 'How heavily each user used the app before the setting existed', 'Minutes spent in the app at night with dark mode on', 'Whether the user got the badge for a year’s stay'],
        [`Among ${n} kidney-stone patients, those given open surgery had a ${pc}% lower success rate than those given the lighter procedure.`, 'The size of the stone at diagnosis', 'Blood lost during the operation', 'Whether a second operation was needed'],
        [`Among ${n} students, those sent for tutoring scored ${pc}% lower in the final exam than the rest.`, 'Grades in the year before', 'Hours of practice done with the tutor', 'Whether the student had to resit the exam'],
        [`Across ${n} servers, those given a memory upgrade crashed ${pc}% more often afterwards than the rest.`, 'The crash rate of each server in the previous year', 'Free memory during the day’s peak, with the new memory in place', 'The number of crash tickets that were filed'],
        [`Among ${n} employees, those who took the training course had ${pc}% higher sales the next quarter.`, 'Sales in the quarter before the course', 'New techniques the employee used with customers', 'Whether the employee won that quarter’s sales award']]);
      return pickOf(r, `${ask} ${['To read this as cause and effect, within levels of which variable should the groups be compared?', 'Which variable lies on the way from cause to effect, so that holding it fixed would hide part of the effect?', 'Which variable is a result of the outcome itself, so that comparing within its levels could make up a link?'][k]}`, [conf, med, out][k], [[med, out], [conf, out], [conf, med]][k].concat(pick(r, ['The day of the week each record was entered', 'The last digit of each case number', 'The order in which the records were typed up'])),
        [`“${conf}” was settled before the treatment, and it bears on who got it and on the outcome. That is a confounder. Compare like with like on it.`, `“${med}” is changed by the treatment and carries its effect on. Holding it fixed blocks part of what is being measured.`, `“${out}” follows from the outcome. Splitting on it selects by the result, and can make up or hide an effect.`]);
    }],
  ] },
  { id: 'which-table', name: 'Simpson: split or combine', lesson: '4.10', rungs: [
    [1700, 60, (r) => {
      const pre = r() < 0.5, a1 = int(r, 90, 96), b1 = a1 - int(r, 3, 7), a2 = int(r, 55, 70), b2 = a2 - int(r, 3, 7), all = int(r, 72, 77), n = 50 * int(r, 4, 20);
      const [what, split] = pick(r, pre ? [['the success rates of two kidney-stone treatments', 'stone size at diagnosis (small or large)'], ['the survival rates of two hospitals', 'how ill each patient was on arrival (mild or severe)'], ['the share of visitors who buy under two checkout designs', 'the device each user was already on (desktop or mobile)'], ['the pass rates of two tutors', 'each student\'s grade the year before (high or low)']] : [['the share free of heart trouble ten years later under two blood-pressure drugs', 'blood pressure a week after starting (normal or high)'], ['the share still customers a year later under two welcome offers', 'whether they came back within a month (yes or no)'], ['the pass rates of two tutors', 'how many practice papers each student went on to complete (many or few)'], ['the share still active after a year under two onboarding flows', 'whether the user finished onboarding (yes or no)']]);
      return fixed(`${pre ? `Records of ${2 * n} cases` : `A trial with ${2 * n} cases, assigned at random,`} ${pre ? 'compare' : 'compares'} ${what}, A and B. Split by ${split}, A wins in both groups: ${a1}% to ${b1}%, and ${a2}% to ${b2}%. Combined, B wins: ${all + 4}% to ${all}%. Which comparison says which is better?`, ['The split tables: A is better', 'The combined table: B is better', 'Neither: the tables contradict each other, so the data must be faulty'], pre ? 0 : 1,
        [pre ? `The splitting variable is fixed before A or B is applied, and it plainly affects both who got which and how well they did. It is a confounder: compare within its levels.` : `The splitting variable is measured after A or B is applied, and is partly caused by it. It lies on the path from choice to outcome.`, pre ? 'A was given more of the hard cases, so its combined rate is mostly a hard-case rate. Within either kind of case A wins.' : 'Splitting on it compares cases that A and B have already sorted differently, and blocks part of the effect. The combined table keeps the whole effect.', 'There is no rule "always trust the split table". The numbers cannot say which table to read; the causal story can.'], { data: { pre } });
    }],
    [1900, 120, (r) => {
      const g = pick(r, [10, 15, 20, 25, 30, 40]), as = int(r, 84, 97), al = as - g, f = pick(r, [10, 20, 30, 40, 50, 60, 70, 80, 90].filter((v) => clean((v * g) / 100, 1))), B = as - (f * g) / 100, [grp, hard, easy] = pick(r, [['Treatment', 'large stones', 'small stones'], ['Hospital', 'severe cases', 'mild cases'], ['Tutor', 'weak students', 'strong students'], ['Courier', 'rural addresses', 'city addresses']]);
      return num(`${grp} A succeeds with ${as}% of ${easy} and ${al}% of ${hard}. ${grp} B is worse than A on both kinds, yet its overall rate is ${P(B)}%. A's overall rate falls below B's once the share of ${hard} among A's cases passes what percentage?`, f,
        [`A's overall rate is a weighted average: with a fraction $w$ of ${hard}, it is $${as} - ${g}w$. It slides from ${as}% down to ${al}% as $w$ goes from 0 to 1.`, `Set $${as} - ${g}w = ${X(B)}$: $w = ${X(as - B)}/${g} = ${X(f / 100)}$, that is ${f}%.`, `Past that mix A looks worse overall while being better for every single case. The weights carry the difficulty of the cases, not the quality of the ${grp.toLowerCase()}.`], { unit: '%', near: 0.06 });
    }],
  ] },
  { id: 'unit-of-analysis', name: 'Whose correlation is it?', lesson: '4.7', rungs: [
    [1450, 55, (r) => {
      const big = r() < 0.5, k = big ? int(r, 12, 60) : int(r, 40, 900), rr = round(0.4 + 0.5 * r(), 2);
      const [grp, x, y, one, u, v] = pick(r, [['schools', 'average hours of homework', 'average exam score', 'pupils', 'hours of homework', 'exam score'], ['server racks', 'average temperature', 'failures per machine', 'machines', 'temperature', 'number of failures'], ['cities', 'average income', 'cars per household', 'households', 'income', 'number of cars'], ['offices', 'average overtime', 'errors per head', 'clerks', 'overtime', 'number of errors'], ['villages', 'average use of fertiliser', 'average yield', 'fields', 'use of fertiliser', 'yield'], ['countries', 'chocolate eaten per head', 'average income', 'people', 'consumption of chocolate', 'income']]), sing = { schools: 'school', 'server racks': 'rack', cities: 'city', offices: 'office', villages: 'village', countries: 'country' }[grp];
      const G = `${cap0(grp)} with higher ${x} tend to have higher ${y}`, I = `${cap0(one)} with higher ${u} tend to have higher ${v}`;
      return pickOf(r, `Across ${k} ${big ? grp : `${one} in one ${sing}`}, ${big ? x : u} and ${big ? y : v} have $r = ${rr}$. Which statement does that support?`, big ? G : I,
        [big ? I : G, `Across ${big ? `the ${one} of one ${sing}` : grp}, the correlation is also about ${rr}`, `Raising the ${big ? x : u} of one of the ${big ? grp : one} would raise its ${big ? y : v}`],
        [`One data point here is one of the ${k} ${big ? grp : one}. So the correlation describes ${big ? grp : one}.`, big ? 'Averaging removes the scatter inside each group. So correlations between groups are often much tighter than between single cases, and may even have the opposite sign. Reading them as facts about single cases is the ecological fallacy.' : `Between ${grp} other things differ as well: wealth, size, place. The averages may go together in another way, or not at all.`, 'Before using any correlation, ask what one data point is.']);
    }],
    [1850, 200, (r) => {
      const c0 = int(r, 2, 9), c = [c0, c0 + 4, c0 + 8], d0 = int(r, 8, 14), m = int(r, 2, 4), d = [d0 + 2 * m + int(r, 0, 2), d0 + m, d0], k = int(r, 2, 5) + m, means = c.map((v, j) => [v, d[j]]), ind = means.flatMap(([a, b]) => [[a - 2, b - k], [a + 2, b + k]]), rm = corr(means), ri = corr(ind); if (rm > -0.5 || ri < 0.15 || d0 - k < 0) return null;
      const dd = dev(d), SxyM = dot([-4, 0, 4], dd), SyyM = dot(dd, dd);
      return nums(`Six people in three groups. Find the correlation of the three group means, and the correlation of the six individuals. Give 2 decimal places.`, [['Group means', rm, 0.006], ['Individuals', ri, 0.006]],
        [`Group means: ${means.map((p) => `(${p[0]}, ${P(p[1])})`).join(', ')}. About their centre $(${c0 + 4}, ${X(mean(d), 3)})$: $S_{xx} = 32$, $S_{xy} = ${X(SxyM, 3)}$, $S_{yy} = ${X(SyyM, 3)}$, so $r = ${X(rm, 3)}$.`, `Each person is 2 right and ${k} up, or 2 left and ${k} down, from the group mean. Over six people the sums are twice the group ones plus the within-group parts: $S_{xx} = 64 + 24$, $S_{xy} = ${X(2 * SxyM, 3)} + ${12 * k}$, $S_{yy} = ${X(2 * SyyM, 3)} + ${6 * k * k}$.`, `$r = ${X(2 * SxyM + 12 * k, 3)}/\\sqrt{88 \\times ${X(2 * SyyM + 6 * k * k, 3)}} = ${X(ri, 3)}$.`, 'Inside every group $y$ rises with $x$, yet the groups with larger $x$ sit lower. The group-level sign is the opposite of what holds for each person.'], table(['Group', '$x$', '$y$'], ind.map((p, i) => [['A', 'B', 'C'][Math.floor(i / 2)], p[0], p[1]])));
    }],
  ] },
  { id: 'range-restriction', name: 'Restriction of range', lesson: '4.2', rungs: [
    [1500, 50, (r) => {
      const rr = round(0.4 + 0.45 * r(), 2), n = 10 * int(r, 20, 400), c = int(r, 55, 80);
      const [how, at] = pick(r, [[`only the ${Math.round(n * (100 - c) / 100)} people who scored above the ${c}th percentile on $x$ (those hired) are kept`, 0], [`only cases whose $y$ fell below its ${c}th percentile (requests that did not time out) are kept`, 0], [`only the lowest and highest ${100 - c}% of $x$ values are kept, dropping the middle`, 1], [`$x$ is rescaled from a 0 to 100 scale to a 0 to 1 scale`, 2], [`a random ${100 - c}% of the cases is kept`, 2], [`a second batch is added whose $x$ values spread ${int(r, 2, 5)} times as widely around the same line with the same scatter`, 1], [`only cases with $x$ within ${int(r, 3, 9) / 10} SD of its mean are kept`, 0]]);
      return fixed(`Across ${n} cases, $x$ and $y$ follow a straight-line trend with even scatter, and $r = ${rr}$. Then ${how}. What happens to $r$, apart from chance?`, ['It moves towards 0', 'It moves away from 0', 'It stays the same'], at,
        ['$r$ compares the trend in $y$ across the range of $x$ with the scatter of $y$ about the trend.', ['A narrower slice leaves less trend to see, against the same scatter: $r$ shrinks towards 0. Truncating on $y$ cuts the range of both.', 'A wider spread of $x$ makes the same trend stand out more against the same scatter: $|r|$ rises.', 'Neither the spread of $x$ relative to the scatter nor the line has changed. Units and random thinning leave $r$ alone.'][at], 'So correlations from screened samples (the hired, the admitted, the survivors) cannot be compared with correlations from everyone.'], { data: { at } });
    }],
    [1950, 150, (r) => {
      const rr = pick(r, [0.5, 0.6, 0.7, 0.8, 0.9]), k = pick(r, [0.25, 0.3, 0.4, 0.5, 0.6]), n = 10 * int(r, 20, 300), [x, y, who, kept] = pick(r, [['entrance score', 'first-year grade', 'applicants', 'admitted'], ['interview score', 'job performance', 'candidates', 'hired'], ['screening score', 'later sales', 'trainees', 'kept on'], ['benchmark score', 'production throughput', 'machines', 'bought']]), ans = (rr * k) / Math.sqrt(1 - rr * rr + rr * rr * k * k);
      return num(`Across all ${n} ${who}, ${x} and ${y} have $r = ${rr}$. Among those ${kept}, the SD of ${x} is only ${k * 100}% as large. The line relating the two, and the scatter of ${y} about it, are the same as before. Find $r$ among those ${kept}, to 2 decimal places.`, ans,
        [`Take the SD of ${y} as 1. Its variance splits into the part along the line, $r^2 = ${X(rr * rr)}$, and the scatter about it, $1 - r^2 = ${X(1 - rr * rr)}$.`, `Shrinking the SD of $x$ by ${k} shrinks the part along the line to $${X(rr * rr)} \\times ${k}^2 = ${X(rr * rr * k * k)}$. The scatter is untouched.`, `$r^2 = \\frac{${X(rr * rr * k * k)}}{${X(rr * rr * k * k)} + ${X(1 - rr * rr)}} = ${X(ans * ans, 4)}$, so $r = ${X(ans, 3)}$.`, `The ${x} predicts exactly as well as before. Only the window shrank.`], { near: 0.006 });
    }],
  ] },
  { id: 'regression-preview', name: 'The line through the point of means', lesson: '4.9', rungs: [
    [1350, 80, (r) => {
      const rr = pick(r, [0.2, 0.25, 0.4, 0.5, 0.6, 0.75, 0.8, -0.5, -0.4, -0.25]), sx = pick(r, [2, 4, 5, 8, 10]), sy = sx * pick(r, [0.5, 1.5, 2, 3, 4, 6]), xb = int(r, 10, 60), yb = int(r, 40, 300), x0 = xb + sx * pick(r, [-2, -1, 1, 2, 3]), b = (rr * sy) / sx, [xn, yn] = pick(r, PAIRS); if (x0 <= 0 || yb + b * (x0 - xb) <= 0 || xb < 2 * sx || yb < 2 * sy) return null;
      return nums(`${cap0(xn)} has mean ${xb} and SD ${sx}; ${yn} has mean ${yb} and SD ${P(sy)}; their correlation is ${P(rr)}. The regression line passes through the point of means with slope $r\\,s_y/s_x$. Find the slope, and the predicted ${yn} when ${xn} is ${x0}.`, [['Slope', b], ['Prediction', yb + b * (x0 - xb)]],
        [`Slope: $${X(rr)} \\times ${X(sy)}/${sx} = ${X(b)}$.`, `${x0} is ${P((x0 - xb) / sx)} SD from the mean of ${xn}, so the prediction is $${yb} + (${X(b)}) \\times (${X(x0 - xb)}) =${X(yb + b * (x0 - xb))}$.`, `In SD units: ${P((x0 - xb) / sx)} SD in $x$ predicts only $r$ times that, ${P((rr * (x0 - xb)) / sx)} SD, in $y$.`]);
    }],
    [1700, 90, (r) => {
      const rr = pick(r, [0.4, 0.5, 0.6, 0.7, 0.8]), m = 10 * int(r, 5, 18), s = pick(r, [5, 10, 20]), z = pick(r, [-2, -1.5, 1.5, 2, 2.5]), [a, b] = pick(r, [['fathers\' heights', 'sons\' heights'], ['first-test scores', 'second-test scores'], ['sales in year one', 'sales in year two'], ['scores in round one', 'scores in round two']]), y1 = m + rr * z * s, x2 = m + rr * rr * z * s;
      return nums(`The ${a} and ${b} both have mean ${m} and SD ${s}, with $r = ${rr}$. (a) Predict the second value for a first value of ${P(m + z * s)}. (b) Now take a case whose second value is the answer to (a), and predict its first value.`, [['(a)', y1], ['(b)', x2]],
        [`${P(m + z * s)} is ${P(z)} SD from the mean. The prediction is $r$ times as many SDs out: $${m} + ${rr} \\times (${X(z * s)}) = ${X(y1)}$.`, `Going back uses the other regression line, which also shrinks by $r$: $${m} + ${rr} \\times (${X(rr * z * s)}) = ${X(x2)}$, not ${P(m + z * s)}.`, 'Predictions are always less extreme than what they are based on, in either direction. Regression to the mean is the arithmetic of $|r| < 1$, not a force pulling values back.']);
    }],
  ] },
];

function cap0(s) { return s[0].toUpperCase() + s.slice(1); }
