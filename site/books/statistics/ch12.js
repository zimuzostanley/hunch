// Chapter 12, second pass: what the model claims, residuals, the proofs, reading slopes and R squared, two regression lines, diagnostics, leverage, inference for the slope, bands, logs, and least squares as maximum likelihood.
import { int, pick, sample, shuffle, round, P, X, gb, sum, mean, ss, range, list, num, nums, table, pickOf, square, fixed, order, verdict, plot, gauss, Phi, tc, either, rising } from './kit.js';

export const film = { 'regression-to-the-mean': '12.1', 'prediction-intervals': '12.3' };

const XY = [['file size', 'MB', 'upload time', 'seconds', 'uploads'], ['floor area', 'm²', 'rent', 'pounds', 'flats'], ['load', 'kg', 'spring length', 'mm', 'springs'], ['rainfall', 'cm', 'yield', 'kg', 'plots'], ['distance', 'km', 'fare', 'pounds', 'trips'], ['practice', 'hours', 'score', 'points', 'students'], ['payload', 'KB', 'latency', 'ms', 'requests'], ['age', 'years', 'repair cost', 'pounds', 'vans']];
const TWICE = [['midterm score', 'final score', 'student'], ['first race time', 'second race time', 'runner'], ['January rating', 'June rating', 'shop'], ['first reading', 'second reading', 'patient'], ['parent height', 'child height', 'family'], ['first-year sales', 'second-year sales', 'branch']];
/** One of a unit: 3 points per hour, not per hours. */
const per = (u) => (u.length > 3 ? u.replace(/s$/, '') : u);
/** Pairs that are only ever observed. Loading a spring or driving further does change the outcome, so those would make a claim about cause true. */
const SEEN = XY.filter(([x]) => ['floor area', 'rainfall', 'practice', 'age'].includes(x));
const cross = (x, y) => { const a = mean(x), b = mean(y); return sum(x.map((v, i) => (v - a) * (y[i] - b))); };
const slopeOf = (x, y) => cross(x, y) / ss(x);
const signed = (b, v = 'x') => `${b < 0 ? '-' : '+'} ${X(Math.abs(b))}${v}`;
const line = (b0, b1) => `\\hat y = ${X(b0)} ${signed(b1)}`;
/** n points whose correlation is exactly rho, x within lo..hi, y centred on 0 with SD 1. */
const cloud = (r, n, rho) => { const x = range(n, (i) => (i + 0.15 + 0.7 * r()) / n), e = range(n, () => gauss(r)), b = slopeOf(x, e), mx = mean(x), me = mean(e), rest = e.map((v, i) => v - me - b * (x[i] - mx)), sr = Math.sqrt(ss(rest)), sx = Math.sqrt(ss(x)); return x.map((v, i) => [v, Math.sqrt(n) * ((rho * (v - mx)) / sx + (Math.sqrt(1 - rho * rho) * rest[i]) / sr)]); };

export default [
  { id: 'regression-model', name: 'What the straight-line model says', lesson: '12.4', rungs: [
    [1300, 60, (r) => {
      const [xn, xu, yn, yu, things] = pick(r, XY), b0 = int(r, 5, 60), b1 = int(r, 3, 60) / 10, s = int(r, 2, 12), x = int(r, 5, 30), m = round(b0 + b1 * x, 1), x2 = x * 2, Yn = yn[0].toUpperCase() + yn.slice(1);
      return either(r, `In truth ${yn} in ${yu} follows $y = ${b0} + ${X(b1)}x + \\varepsilon$, where $x$ is ${xn} in ${xu} and $\\varepsilon$ is Normal with mean 0 and SD ${s}. Which statement is true?`, [
        [`Among ${things} with $x = ${x}$, ${yn} averages ${P(m)}`, `Among ${things} with $x = ${x}$, ${yn} averages ${P(round(b1 * x, 1))}`, `At one value of $x$ the response has a whole distribution, with its centre on the line: $${b0} + ${X(b1)} \\times ${x} = ${X(m)}$.`],
        [`${Yn} is as spread out at $x = ${x}$ as at $x = ${x2}$`, `${Yn} is twice as spread out at $x = ${x2}$ as at $x = ${x}$`, 'The model has one $\\varepsilon$ for all $x$. The line moves the centre, never the spread.'],
        [`Two ${things} that both have $x = ${x}$ may differ in ${yn}`, `Two ${things} that both have $x = ${x}$ have the same ${yn}`, 'They share the same average, not the same value. Each gets its own $\\varepsilon$.'],
        [`Over all ${things}, whatever their $x$, the SD of ${yn} is more than ${s}`, `Over all ${things}, whatever their $x$, the SD of ${yn} is ${s}`, `${s} is the spread at a fixed $x$. Across different $x$ the line itself adds more spread.`],
        [`About two thirds of the ${things} lie within ${s} of the line`, `About 95% of the ${things} lie within ${s} of the line`, `${s} is one SD of a Normal distribution, and one SD either way holds about 68%.`],
        [`A line fitted to a sample would have a slope near ${P(b1)}, but not equal to it`, `A line fitted to a sample would have slope ${P(b1)} exactly`, `${P(b1)} is the true slope. A sample gives an estimate that differs from it by luck.`],
      ]);
    }],
    [1500, 80, (r) => {
      const [xn, xu, yn, yu] = pick(r, XY), b0 = int(r, 5, 60), b1 = int(r, 2, 12) / 2, s = pick(r, [2, 4, 5, 8, 10]), x = int(r, 4, 20), z = pick(r, [-1.5, -1.2, -1, -0.8, -0.5, 0.5, 0.8, 1, 1.2, 1.5, 2]), m = b0 + b1 * x, c = round(m + z * s, 2);
      return num(`Suppose ${yn} is $${b0} + ${X(b1)}x$ on average, where $x$ is ${xn} in ${xu}, with Normal errors of SD ${s} ${yu}. At $x = ${x}$, what percentage of cases have $y$ above ${P(c)}? Use $\\Phi(${P(Math.abs(z))}) = ${X(Phi(Math.abs(z)), 4)}$ and give 1 decimal place.`, 100 * (1 - Phi(z)), [
        `At $x = ${x}$ the average is $${b0} + ${X(b1)} \\times ${x} = ${X(m)}$.`,
        `${P(c)} is $(${X(c)} - ${X(m)})/${s} = ${X(z)}$ SDs from it.`,
        z > 0 ? `So the share above is $1 - ${X(Phi(z), 4)}$, or ${P(100 * (1 - Phi(z)), 1)}%.` : `It lies below the average, so the share above is $\\Phi(${P(-z)})$, or ${P(100 * Phi(-z), 1)}%.`,
      ], { near: 0.06, unit: '%' });
    }],
  ] },
  { id: 'residuals', name: 'Residuals and least squares', lesson: '12', rungs: [
    [1200, 45, (r) => {
      const [xn, xu, yn, yu, things] = pick(r, XY), b0 = int(r, 2, 40), b1 = int(r, 3, 40) / 10, x = int(r, 2, 20), f = round(b0 + b1 * x, 1), e = pick(r, [-1, 1]) * int(r, 4, 60) / 10, y = round(f + e, 1), say = (v, up) => `${P(v, 1)}, and the point is ${up ? 'above' : 'below'} the line`;
      return pickOf(r, `The line $${line(b0, b1)}$ predicts ${yn} (${yu}) from ${xn} (${xu}). One of the ${things} has $x = ${x}$ and $y = ${X(y)}$. What is its residual, and where does the point lie?`, say(e, e > 0), [say(-e, e > 0), say(e, e < 0), say(-e, e < 0)], [
        `Prediction: $${b0} + ${X(b1)} \\times ${x} = ${X(f)}$.`,
        `Residual is observed minus predicted: $${X(y)} - ${X(f)} = ${X(e)}$.`,
        `${e > 0 ? 'Positive: the point is above the line, and the model guessed too low.' : 'Negative: the point is below the line, and the model guessed too high.'} It is measured straight up or down, because $y$ is what we predict.`,
      ]);
    }],
    [1500, 90, (r) => {
      const k = pick(r, [0.1, 0.2, 0.3, 0.5]), c = range(3, () => int(r, -4, 4)), base = [[1, -2, 1, 0, 0], [0, 1, -2, 1, 0], [0, 0, 1, -2, 1]], mk = (a) => range(5, (i) => round(k * sum(base.map((b, j) => a[j] * b[i])), 1)), good = mk(c), ok = (e) => [sum(e), sum(e.map((v, i) => v * (i + 1)))].every((v) => Math.abs(v) < 1e-9);
      const from = int(r, 0, 90), step = int(r, 1, 6);
      if (new Set(good).size < 4) return null;
      const bump = (d) => good.map((v, i) => round(v + k * d[i], 1)), wrong = [bump([-1, 0, 0, 0, 1]), bump([1, 1, 1, 1, 1]), bump([2, -1, 0, 0, 0]), bump([0, 1, 0, -1, 0])];
      if (wrong.some(ok) || !ok(good)) return null; const [xn] = pick(r, XY);
      return pickOf(r, `A least squares line with an intercept is fitted to five points with ${xn} ${list(range(5, (i) => from + i * step))}. Which list could be its residuals, in that order?`, list(good), sample(r, wrong, 3).map((w) => list(w)), [
        'At the lowest total of squares both slopes of the bowl are zero. That gives two rules: $\\sum e_i = 0$ and $\\sum x_ie_i = 0$. The values of $x$ are evenly spaced, so you may use 1 to 5 in the second.',
        `The list ${list(good)} passes both.`,
        'If the plain sum were not zero, sliding the line up or down would help. If $\\sum x_ie_i$ were not zero, tilting it would help.',
      ]);
    }],
    [1700, 100, (r) => {
      const b = int(r, -30, 60) / 10, h = int(r, 2, 15) / 10, sxx = int(r, 2, 40) * 5, best = int(r, 20, 400), S = round(best + sxx * h * h, 2), [xn, , yn] = pick(r, XY);
      return nums(`Two lines for ${yn} against ${xn} both pass through the average point. One has slope ${P(b - h)}, the other ${P(b + h)}, and both leave a sum of squared residuals of ${P(S)}. If $S_{xx} = ${sxx}$, find the least squares slope and the smallest possible sum of squares.`, [['Slope', b, 0.006], ['Smallest sum', best, 0.02]], [
        'Through the average point, the sum is a parabola in the slope: $S_{yy} - 2bS_{xy} + b^2S_{xx}$.',
        `A parabola is symmetric about its lowest point, so equal heights at ${P(b - h)} and ${P(b + h)} put the bottom halfway, at ${P(b)}.`,
        `Moving ${P(h)} from the bottom costs $S_{xx} \\times ${X(h)}^2 = ${X(sxx * h * h)}$. So the smallest sum is $${X(S)} - ${X(sxx * h * h)} = ${best}$.`,
        'Tilting too much costs exactly as much as tilting too little.',
      ]);
    }],
  ] },
  { id: 'line-proofs', name: 'Proving the least squares facts', lesson: '12.10', rungs: [
    [1700, 110, (r) => {
      const [xn, , yn, , things] = pick(r, XY), n = int(r, 6, 60), a = int(r, 4, 60) / 2, b = int(r, 20, 160) / 2, A = X(a), B = X(b);
      return order('Put the derivation in order.', `For ${n} ${things} with mean ${xn} ${P(a)} and mean ${yn} ${P(b)}, the least squares slope is $b_1 = S_{xy}/S_{xx}$.`, [
        'The sum of squared residuals is a bowl in $b_0$ and $b_1$, so at its lowest point both partial derivatives are zero.',
        `The one in $b_0$ gives $\\sum(y_i - b_0 - b_1x_i) = 0$, so $b_0 = ${B} - ${A}b_1$.`,
        `With this $b_0$ each residual becomes $(y_i - ${B}) - b_1(x_i - ${A})$.`,
        `The derivative in $b_1$ then gives $\\sum x_i[(y_i - ${B}) - b_1(x_i - ${A})] = 0$.`,
        `The brackets add up to zero, so the leading $x_i$ may be replaced by $x_i - ${A}$.`,
        'That reads $S_{xy} - b_1S_{xx} = 0$, and dividing gives the slope.',
      ], [
        'First the intercept is removed, which pins the line to the average point. Then only the tilt is left to choose.',
        `Swapping $x_i$ for $x_i - ${A}$ subtracts ${P(a)} times a sum that is zero, so nothing changes. It turns raw sums into $S_{xy}$ and $S_{xx}$.`,
      ]);
    }],
    [1800, 80, (r) => {
      const [xn, , yn, , things] = pick(r, XY), n = int(r, 6, 80), b0 = int(r, 2, 60), b1 = int(r, 2, 60) / 10;
      return order('Put the proof in order, starting from the sum in question.', `The least squares line for ${yn} against ${xn}, from ${n} ${things}, is $${line(b0, b1)}$. Its residuals satisfy $\\sum\\hat y_ie_i = 0$.`, [
        `Write out each fitted value: $\\sum\\hat y_ie_i = \\sum(${b0} + ${X(b1)}x_i)e_i$.`,
        `Split the sum and take the constants out: $${b0}\\sum e_i + ${X(b1)}\\sum x_ie_i$.`,
        `The first normal equation is $\\sum e_i = 0$, so this leaves $${X(b1)}\\sum x_ie_i$.`,
        'The second normal equation, $\\sum x_ie_i = 0$, removes what is left.',
        'So the residuals are at right angles to the fitted values.',
      ], [
        'A fitted value is a mixture of a constant and $x$. The residuals are at right angles to both, so to any mixture of them.',
        'This is why a residual plot of a sound fit shows no tilt.',
      ]);
    }],
    [1950, 120, (r) => {
      const [xn, , yn, , things] = pick(r, XY), n = int(r, 6, 60), a = int(r, 4, 60) / 2, b = int(r, 20, 160) / 2, A = X(a), B = X(b);
      return order('Put the proof in order.', `For a least squares line of ${yn} on ${xn}, from ${n} ${things} with means $\\bar x = ${A}$ and $\\bar y = ${B}$, SST = SSR + SSE and $R^2 = r^2$.`, [
        `Split each deviation: $y_i - ${B} = (\\hat y_i - ${B}) + e_i$.`,
        `Square and add over all ${n}: SST = SSR + SSE $+ 2\\sum(\\hat y_i - ${B})e_i$.`,
        `The line passes through $(${A}, ${B})$, so $\\hat y_i - ${B} = b_1(x_i - ${A})$, and the last sum is $b_1(\\sum x_ie_i - ${A}\\sum e_i)$.`,
        'Both of those sums are zero by the normal equations, which proves the first claim.',
        `Now the second claim. That form of $\\hat y_i - ${B}$ gives SSR $= b_1^2S_{xx} = S_{xy}^2/S_{xx}$.`,
        'Divide by SST $= S_{yy}$: $R^2 = S_{xy}^2/(S_{xx}S_{yy}) = r^2$.',
      ], [
        'The cross term is the whole difficulty. It vanishes only because the line is the least squares one, with an intercept.',
        'It is Pythagoras: the explained part and the residuals are at right angles, so their squared lengths add.',
      ]);
    }],
  ] },
  { id: 'slope-in-words', name: 'Saying what a line means', lesson: '12.7', rungs: [
    [1300, 60, (r) => {
      const [xn, xu, yn, yu, things] = pick(r, SEEN), b0 = int(r, 5, 60), b1 = int(r, 4, 60) / 10, lo = int(r, 5, 15), hi = lo + int(r, 10, 40), k = int(r, 2, 6), n = int(r, 3, 30) * 10, xm = int(r, lo + 1, hi - 1), T = things[0].toUpperCase() + things.slice(1);
      return either(r, `From ${n} ${things} picked as they came, with ${xn} from ${lo} to ${hi} ${xu}, the fitted line for ${yn} (${yu}) is $${line(b0, b1)}$. Which statement is justified?`, [
        [`${T} ${k} ${xu} apart in ${xn} differ by about ${P(k * b1)} ${yu} on average`, `${T} ${k} ${xu} apart in ${xn} differ by about ${P(b1)} ${yu} on average`, `The slope is ${P(b1)} ${yu} per ${per(xu)}, on average. So it is ${P(k * b1)} for ${k}.`],
        [`Whether adding ${k} ${xu} to one of them would change its ${yn} is not shown`, `Adding ${k} ${xu} to one of them would change its ${yn} by ${P(k * b1)} ${yu}`, 'A change made to one case is a matter of cause. The data only show how averages differ between cases that were already different.'],
        [`${T} with ${xn} ${xm} average about ${P(b0 + b1 * xm)} ${yu}`, `${T} with ${xn} 0 have been seen to average ${b0} ${yu}`, `Observations run from ${lo} to ${hi} ${xu}. The intercept places the line. It is no finding about $x = 0$.`],
        [`The slope is in ${yu} per ${per(xu)}, and could be any size`, `The slope of ${P(b1)} is also the correlation of ${xn} and ${yn}`, 'A slope has units and can be any size. A correlation has none and stays between −1 and 1.'],
        [`Single ${things} may lie well above or below the line`, `Each of the ${n} ${things} lies on the line, give or take rounding`, 'The line gives averages. Single cases scatter around it.'],
        [`Measured in units ten times as large, ${xn} would have a slope of ${P(10 * b1)}`, `Measured in units ten times as large, ${xn} would still have a slope of ${P(b1)}`, 'A slope is a rise per unit. Make the unit of $x$ ten times as large, and the rise per unit is ten times as large.'],
      ]);
    }],
    [1500, 70, (r) => {
      const [[x1, x2, kx, xn], [y1, y2, ky, yn]] = [pick(r, [['MB', 'KB', 1000, 'file size'], ['km', 'm', 1000, 'distance'], ['hours', 'minutes', 60, 'practice time'], ['kg', 'g', 1000, 'load'], ['m', 'cm', 100, 'height'], ['years', 'months', 12, 'age']]), pick(r, [['seconds', 'milliseconds', 1000, 'time taken'], ['pounds', 'pence', 100, 'cost'], ['minutes', 'seconds', 60, 'waiting time'], ['kg', 'g', 1000, 'yield']])], b0 = int(r, 2, 40), b1 = int(r, 2, 60) / 10, both = r() < 0.6, k = both ? ky : 1, f = (a, b) => `Intercept ${P(a, 5)}, slope ${P(b, 5)}`;
      if (Math.abs(((b1 * k) / kx) * 1e5 - Math.round(((b1 * k) / kx) * 1e5)) > 1e-6) return null;
      return square(r, `For ${yn} in ${y1} against ${xn} in ${x1}, the fit is $${line(b0, b1)}$. The same data are refitted with $x$ in ${x2}${both ? ` and $y$ in ${y2}` : ''}. What are the new coefficients?`, f, [b0 * k, [(b0 * k) / kx, b0 * kx, b0]], [(b1 * k) / kx, [b1 * k * kx, b1 * k]], [
        `The slope is an amount of $y$ per unit of $x$. The new unit of $x$ is $1/${kx}$ of the old one, so the slope is divided by ${gb(kx)}${both ? ` and, for the new unit of $y$, multiplied by ${gb(ky)}` : ''}: ${P((b1 * k) / kx, 6)}.`,
        `The intercept is a value of $y$, so only the unit of $y$ matters to it: ${P(b0 * k)}.`,
        'The points, the line and $R^2$ are the same as before. Only the labels on the axes changed.',
      ]);
    }],
    [1650, 60, (r) => {
      const [xn, xu, yn, yu] = pick(r, XY), n = int(r, 8, 90), k = int(r, 2, 50), b0 = int(r, 5, 60), b1 = int(r, 3, 60) / 10, at = int(r, 0, 3), OPT = ['Only the slope', 'Only the intercept', 'The slope and the intercept', 'All four of them'];
      const [text, right, why] = [
        [`every ${xn} is multiplied by ${k}`, 0, `The slope is divided by ${k}. At $x = 0$ nothing has moved, so the intercept stays.`],
        [`${k} is added to every ${xn}`, 1, `The points slide sideways, so the tilt is the same but the line meets $x = 0$ elsewhere.`],
        [`${k} is added to every ${yn}`, 1, `The line rises by ${k}. Deviations from the mean are the same, so the tilt is too.`],
        [`every ${yn} is multiplied by ${k}`, 2, `Every height on the line is multiplied by ${k}, and so is the tilt.`],
      ][at];
      return fixed(`A fit to ${n} points gives $${line(b0, b1)}$ for ${yn} (${yu}) against ${xn} (${xu}). Then ${text}. Which of these change: the slope, the intercept, $R^2$, and the $t$ statistic of the slope?`, OPT, right, [
        why, '$R^2$ and $t$ are ratios in which units and shifts cancel, so neither can change.',
        'A fit describes the shape of the cloud. Relabelling the axes changes the numbers that describe the line, never how well it fits.',
      ]);
    }],
  ] },
  { id: 'r-squared', name: 'What R squared tells you', lesson: '12.4', rungs: [
    [1300, 50, (r) => {
      const [xn, , yn, , things] = pick(r, XY), sst = int(r, 4, 60) * 10, q = pick(r, [0.1, 0.2, 0.25, 0.3, 0.4, 0.6, 0.7, 0.75, 0.8, 0.9]), sse = round(sst * (1 - q), 1), n = int(r, 8, 60);
      return square(r, `For ${n} ${things}, guessing the mean ${yn} every time leaves a sum of squared errors of ${sst}. Guessing from the least squares line on ${xn} leaves ${P(sse)}. What is $R^2$, and what does it say?`, (v, s) => `${P(v, 3)}: ${s}`, [q, [1 - q, Math.sqrt(q)]], ['the line removes that share of the squared error', [`that share of the ${things} lie on the line`, `${xn} causes that share of ${yn}`]], [
        `The line removes $${sst} - ${X(sse)} = ${X(sst - sse)}$ of the ${sst}.`,
        `$R^2 = ${X(sst - sse)}/${sst} = ${X(q)}$.`,
        'It compares two ways of guessing. It counts no points on the line and says nothing about cause.',
      ]);
    }],
    [1500, 45, (r) => {
      const O = [0.1, 0.4, 0.7, 0.95], at = int(r, 0, 3), up = r() < 0.5 ? 1 : -1, rho = up * Math.sqrt(O[at]), n = int(r, 16, 24), pts = cloud(r, n, rho).map(([x, y]) => [round(10 * x, 2), round(10 + 2 * y, 2)]), xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]), b = slopeOf(xs, ys), a = mean(ys) - b * mean(xs), lo = Math.min(...ys, 5) - 0.5, hi = Math.max(...ys, 15) + 0.5;
      return fixed('A least squares line is drawn through the points. Which is closest to its $R^2$?', O.map(String), at, [
        `Compare the spread of the points about the line with their spread about a flat line at the mean height, ${P(mean(ys), 1)}.`,
        `The line leaves ${P(100 * (1 - O[at]), 0)}% of the squared error, so $R^2$ is about ${O[at]}. The correlation is about ${P(rho, 2)}.`,
        O[at] < 0.5 ? 'Points can straddle a line loosely and still show a real trend. A low $R^2$ is about scatter, not about whether the trend exists.' : '$R^2$ is the square of the correlation, so it drops quickly as points leave the line.',
      ], plot([0, 10], [round(lo, 1), round(hi, 1)], [[[0, round(a, 3)], [10, round(a + 10 * b, 3)]]], pts));
    }],
    [1700, 70, (r) => {
      const [xn, xu, yn, , things] = pick(r, SEEN), q = pick(r, [0.04, 0.06, 0.08, 0.1, 0.12]), Q = pick(r, [0.9, 0.92, 0.94, 0.96]), n = int(r, 4, 40) * 100, low = r() < 0.5, k = int(r, 2, 5);
      return verdict(r, low ? `A line for ${yn} on ${xn}, from ${gb(n)} ${things}, has $R^2 = ${q}$. Which statement is right?` : `A line for ${yn} on ${xn}, from ${gb(n)} ${things}, has $R^2 = ${Q}$. Which statement is right?`, low ? [
        [`The slope may still be known precisely and matter in practice`, true, `With ${gb(n)} cases even a modest slope stands many standard errors from zero. $R^2$ is about how much single cases scatter.`],
        [`Sampling a ${k} times wider range of ${xn} would probably raise $R^2$`, true, 'More spread in $x$ means more spread in $y$ that the line accounts for, while the noise about the line stays as it was.'],
        [`The line leaves most of the variation in ${yn} unaccounted for`, true, `$1 - R^2 = ${X(1 - q)}$ of the squared variation is still in the residuals.`],
        [`The slope cannot be told from zero`, false, `$t = r\\sqrt{n-2}/\\sqrt{1-r^2}$, which is about ${P(Math.sqrt((q * (n - 2)) / (1 - q)), 0)} here.`],
        [`A straight line must be the wrong shape`, false, 'Wide scatter about a perfectly straight trend also gives a low $R^2$. Shape is judged from a residual plot.'],
        [`Doubling the number of ${things} would raise $R^2$ a good deal`, false, 'More cases steady the estimate of $R^2$. They do not reduce the scatter it measures.'],
        [`${xn[0].toUpperCase() + xn.slice(1)} has no effect on ${yn}`, false, 'A low share of explained variation is not a zero effect, and effects cannot be read from a fit alone.'],
      ] : [
        ['The true relationship may still be curved', true, 'A line can follow a gentle curve closely enough to give a high $R^2$, while the residuals show a clear U.'],
        [`The same line over a narrower range of ${xn} would have a lower $R^2$`, true, 'Less spread in $x$ leaves less for the line to explain, while the noise is unchanged.'],
        [`The line removes most of the squared error made by always guessing the average ${yn}`, true, 'That is the definition of $R^2$: the share of the squared error about the average that the line takes away.'],
        [`The model has passed its checks`, false, '$R^2$ is not a grade. A curve, a fan or one extreme point can all hide behind a high value.'],
        [`Raising ${xn} by one ${xu.replace(/s$/, '')} would raise ${yn}`, false, 'That is a claim about cause. A confounder can produce a high $R^2$ just as well.'],
        [`About ${P(100 * Q)}% of predictions will be correct`, false, '$R^2$ is a share of squared error removed, not a rate of correct guesses.'],
        [`Predictions far outside the observed range will be about ${P(100 * Q)}% accurate`, false, 'Nothing in the fit describes what happens beyond the data.'],
      ], { flip: true });
    }],
  ] },
  { id: 'two-lines', name: 'Two lines for one cloud', lesson: '12.1', rungs: [
    [1500, 55, (r) => {
      const [a, b, who] = pick(r, TWICE), rho = int(r, 4, 18) / 20, z = pick(r, [-1, 1]) * pick(r, [1, 1.2, 1.5, 1.6, 1.8, 2, 2.2, 2.5, 3]), side = z > 0 ? 'above' : 'below', A = Math.abs(z), f = (u, v) => `${P(u, 3)} and ${P(v, 3)}`, w = pick(r, [A, A / rho]);
      return square(r, `The correlation between ${a} and ${b} is ${rho}. One ${who} is ${P(A)} SDs ${side} the mean on ${a}; another is ${P(A)} SDs ${side} on ${b}. How many SDs ${side} the mean are the predictions of their other values, in that order?`, f, [rho * A, [w]], [rho * A, [w]], [
        `In SD units the prediction is $r$ times the known value: $${rho} \\times ${X(A)} = ${X(rho * A, 3)}$.`,
        'That holds in both directions. Predicting backwards is a separate regression, not the first one turned round.',
        'An extreme value is partly luck, and the luck does not carry over, whichever of the two you start from.',
      ]);
    }],
    [1750, 80, (r) => {
      const [a, b] = pick(r, TWICE), rho = pick(r, [0.4, 0.5, 0.6, 0.7, 0.75, 0.8]), sx = int(r, 1, 10) * 2, k = pick(r, [0.25, 0.4, 0.5, 0.75, 0.8, 1.25, 1.5, 2, 2.5, 3]), sy = sx * k, F = (u, v) => P(u * v, 3);
      return square(r,`Let $x$ be ${a} and $y$ be ${b}. The SDs are $s_x = ${sx}$ and $s_y = ${X(sy)}$, and $r = ${rho}$. Both regression lines are drawn on the same graph, $x$ across and $y$ up. What slope does the line that predicts $x$ from $y$ have on this graph?`, F, [k, [1 / k]], [1 / rho, [rho]], [
        `Predicting $x$: its slope is $r\\,s_x/s_y = ${X(rho / k, 3)}$, in units of $x$ per unit of $y$.`,
        `On this graph slope means $y$ per $x$, so turn it over: $1/${X(rho / k, 3)} = ${X(k / rho, 3)}$.`,
        `The line that predicts $y$ has slope $r\\,s_y/s_x = ${X(k * rho, 3)}$. The two lie on either side of $s_y/s_x = ${X(k)}$ and would agree only if $r$ were 1.`,
      ]);
    }],
    [1900, 100, (r) => {
      const [a, b, who] = pick(r, TWICE), rho = pick(r, [0.4, 0.5, 0.6, 0.8]), mx = int(r, 8, 30) * 5, my = int(r, 8, 30) * 5, sx = pick(r, [5, 10, 20]), sy = pick(r, [5, 10, 20]), z = pick(r, [-2, -1.5, -1, 1, 1.5, 2]), y = my + z * sy, b1 = (rho * sy) / sx, b0 = my - b1 * mx, ans = mx + rho * z * sx;
      return pickOf(r, `Predicting ${b} from ${a} gave $${line(b0, b1)}$. The means are $\\bar x = ${mx}$ and $\\bar y = ${my}$, the SDs ${sx} and ${sy}, and $r = ${rho}$. What is the best straight-line prediction of the ${a} of a ${who} whose ${b} is ${P(y)}?`, P(ans), [P(mx + (z * sx) / rho, 2), P(mx + z * sx), P(mx), P(b0 + b1 * y, 2)], [
        `Predicting $x$ from $y$ needs its own line, with slope $r\\,s_x/s_y = ${X((rho * sx) / sy)}$ through the same average point.`,
        `${P(y)} is ${P(Math.abs(z))} SDs ${z > 0 ? 'above' : 'below'} its mean, so the prediction is $${mx} ${z > 0 ? '+' : '-'} ${rho} \\times ${Math.abs(z)} \\times ${sx} = ${X(ans)}$.`,
        `Solving the given line for $x$ gives ${P(mx + (z * sx) / rho, 2)}, which is ${P(Math.abs(z / rho), 2)} SDs from the mean, further out than the ${b}. That line keeps vertical misses small, and here the miss is horizontal.`,
      ]);
    }],
  ] },
  { id: 'residual-plots', name: 'Reading a residual plot', lesson: '12.12', rungs: [
    [1350, 45, (r) => {
      const kind = int(r, 0, 3), n = 26, u = range(n, (i) => (i + 0.2 + 0.6 * r()) / n), s = int(r, 4, 30) / 10, sg = r() < 0.5 ? 1 : -1, at = int(r, 9, 16), noise = range(n, (i) => (i % 2 ? 1 : -1) * (0.15 + 0.85 * r())), wide = sum(noise.slice(-9).map(Math.abs)) / sum(noise.slice(0, 9).map(Math.abs));
      if (kind === 0 && (wide > 1.3 || wide < 0.75)) return null;
      const e = u.map((t, i) => s * (kind === 0 ? noise[i] : kind === 1 ? sg * (6 * (t - 0.5) ** 2 - 0.5) * 1.6 + 0.18 * noise[i] : kind === 2 ? noise[i] * (0.08 + 1.4 * t) : i === at ? sg * 3.4 : 0.35 * noise[i])), lo = int(r, 1, 30), w = int(r, 6, 40), top = Math.max(...e.map(Math.abs)) * 1.15;
      return fixed('Residuals of a straight-line fit are plotted against the fitted values. What does the plot show?', ['Nothing wrong: an even band around zero', 'The average of $y$ does not follow a straight line', 'The spread of $y$ grows with its level', 'One case lies far from the line that fits the rest'], kind, [
        ['The residuals look like noise: no bend, the same width all along.', `They run ${sg > 0 ? 'above zero, below, then above again' : 'below zero, above, then below again'}. The line misses in a regular way, so something other than noise is left over.`, 'The width of the band grows from left to right. The line may still be right on average, but one $\\sigma$ cannot describe the noise.', 'All but one of the residuals sit in a narrow band. The one that does not deserves a look before anything else is done.'][kind],
        'Plotting what the line leaves behind removes the trend, so a pattern that hides in the original plot becomes plain.',
      ], plot([lo, round(lo + w * 1.02, 2)], [round(-top, 2), round(top, 2)], [[[lo, 0], [round(lo + w * 1.02, 2), 0]]], u.map((t, i) => [round(lo + w * t, 2), round(e[i], 3)])));
    }],
    [1550, 60, (r) => {
      const [xn, , yn, , things] = pick(r, XY), n = int(r, 30, 200), q = int(r, 70, 96) / 100, k = int(r, 0, 3), OPT = ['Add an $x^2$ column', 'Use standard errors that allow unequal spread, or weighted least squares', 'Find out how that case arose, and report the fit with and without it', `Compute one average per source, or allow for the grouping`];
      const text = ['The residuals are positive at both ends and negative in the middle, all about the same width', 'The residuals are centred on zero throughout, and four times as wide at the right as at the left', `One residual is nine times the size of the next, and it belongs to the case with the largest ${xn}`, `Residuals are evenly spread, but each source supplied several ${things} and residuals from one source share a sign`][k];
      return fixed(`A line for ${yn} on ${xn}, from ${n} ${things}, has $R^2 = ${q}$. ${text}. What should be done?`, OPT, k, [
        ['A bend in the residuals says the mean is not a straight line. No standard error can repair that; the model needs a curve.', 'The line is right on average, but the usual standard errors assume one spread everywhere. Weighted least squares lets the noisier cases count for less.', 'A case far out in $x$ and off the line can set the slope on its own. It may be a slip, another population, or the most informative case of all, so do not simply delete it.', `Residuals that go together mean the errors are not independent. The ${n} cases hold less information than they appear to, and the standard errors are too small.`][k],
        `$R^2 = ${q}$ does not help to decide. All four troubles can occur with a high $R^2$.`,
      ]);
    }],
  ] },
  { id: 'leverage', name: 'Outliers, leverage and influence', lesson: '12.2', rungs: [
    [1400, 50, (r) => {
      const n = 9, b = pick(r, [-1, 1]) * int(r, 5, 10) / 10, b0 = b > 0 ? int(r, 2, 4) : int(r, 14, 16), side = r() < 0.5 ? 1 : -1, base = range(n, (i) => [4.5 + i * 0.75, 0]).map(([x]) => [round(x, 2), round(b0 + b * x + (r() - 0.5) * 0.8, 2)]), sg = r() < 0.5 ? 1 : -1, off = side * b > 0 ? -1 : 1, mid = [round(7 + r(), 2), 0]; mid[1] = round(b0 + b * mid[0] + sg * 3, 2);
      const far = [round(7.5 - side * (5 + 1.4 * r()), 2), 0]; far[1] = round(b0 + b * far[0] + (r() - 0.5) * 0.6, 2); const bad = [round(7.5 + side * (5 + 1.4 * r()), 2), 0]; bad[1] = round(b0 + b * bad[0] + off * (4 + 2 * r()), 2);
      const names = shuffle(r, ['A', 'B', 'C']), extra = [mid, far, bad].map((p, i) => [...p, names[i]]), all = [...base, ...extra], sl = (skip) => { let k = 0, x = 0, y = 0, xx = 0, xy = 0; for (const p of all) if (p !== skip) { k++; x += p[0]; y += p[1]; xx += p[0] * p[0]; xy += p[0] * p[1]; } return (k * xy - x * y) / (k * xx - x * x); }, whole = sl(null), move = extra.map((p) => Math.abs(sl(p) - whole));
      if (move[2] < 1.6 * Math.max(move[0], move[1])) return null; const ys = all.map((p) => p[1]);
      return fixed('A line is fitted to all the points shown, including A, B and C. Leaving out which one would change its slope the most?', ['A', 'B', 'C'], ['A', 'B', 'C'].indexOf(names[2]), [
        `${names[0]} is an outlier near the middle of the $x$ values. It lifts or lowers the line but has hardly any lever to tilt it.`,
        `${names[1]} is far out, so it has a long lever, but it agrees with the rest.`,
        `${names[2]} is far out and off the trend. Without it the slope changes by ${P(move[2], 2)}, against ${P(move[0], 2)} for ${names[0]} and ${P(move[1], 2)} for ${names[1]}. Influence needs both.`,
      ], plot([0, 15], [Math.floor(Math.min(...ys, 0)) - 1, Math.ceil(Math.max(...ys)) + 1], [], all));
    }],
    [1700, 90, (r) => {
      const n = int(r, 4, 6), x = sample(r, range(16, (i) => i), n).sort((a, b) => a - b), far = int(r, 0, 1) ? x[n - 1] : x[0], [xn] = pick(r, XY), S = ss(x), m = mean(x), h = 1 / n + (far - m) ** 2 / S;
      if (Math.abs(m * 2 - Math.round(m * 2)) > 1e-9) return null;
      return num(`A line is fitted to ${n} points whose ${xn} values are ${list(x)}. The leverage of a point is $\\dfrac1n + \\dfrac{(x_i - \\bar x)^2}{S_{xx}}$. Find the leverage of the point at $x = ${far}$. Give 3 decimal places.`, h, [
        `$\\bar x = ${X(m)}$ and $S_{xx} = ${X(S)}$.`,
        `$1/${n} + ${X((far - m) ** 2)}/${X(S)} = ${X(h, 3)}$.`,
        `Moving this point up by 1 would drag its own fitted value up by ${P(h, 3)}. The leverages of all ${n} points add up to 2, so an average one is ${P(2 / n, 3)}.`,
        'Leverage uses only $x$. Whether the point does any harm depends on its $y$ as well.',
      ], { near: 0.0011 });
    }],
    [1850, 80, (r) => {
      const [xn, xu, yn, yu, things] = pick(r, XY), n = int(r, 6, 40), m = int(r, 10, 40), S = int(r, 4, 40) * 25, d = pick(r, [-1, 1]) * int(r, 2, 9), k = int(r, 2, 20), up = r() < 0.6 ? 1 : -1, ch = (up * k * d) / S;
      return pickOf(r, `A line for ${yn} on ${xn} is fitted to ${n} ${things} with $\\bar x = ${m}$ and $S_{xx} = ${S}$. One of them, at ${xn} ${m + d} ${xu}, was recorded ${k} ${yu} too ${up > 0 ? 'low' : 'high'}. Correcting it changes the slope by how much?`, P(ch, 4), [P(-ch, 4), P((up * k) / S, 4), P((up * k * d * d) / S, 4), P((up * k) / n, 4)], [
        '$S_{xy}$ is $\\sum(x_i - \\bar x)y_i$, so each $y$ enters the slope with weight $(x_i - \\bar x)/S_{xx}$.',
        `This point has weight $${d}/${S}$, and its $y$ goes ${up > 0 ? 'up' : 'down'} by ${k}: $${up * k} \\times ${d < 0 ? `(${d})` : d}/${S} = ${X(ch, 4)}$.`,
        `A correction at the average, $x = ${m}$, would not tilt the line at all. Twice as far out, it would tilt it twice as much.`,
      ]);
    }],
    [2100, 170, (r) => {
      const [xn, xu, yn, yu, things] = pick(r, XY), u = pick(r, [[-3, -1, 1, 3], [-2, -1, 0, 1, 2], [-3, -1, 0, 1, 3]]), n = u.length, S = sum(u.map((v) => v * v)), y = u.map(() => int(r, 0, 9)), m = mean(y), b = sum(u.map((v, i) => v * y[i])) / S, e = u.map((v, i) => round(y[i] - m - b * v, 2)), h = u.map((v) => round(1 / n + (v * v) / S, 2)), sse = sum(e.map((v) => v * v)), d = e.map((v, i) => v / (1 - h[i])), ans = sum(d.map((v) => v * v));
      if (sse < 1 || e.filter((v) => v === 0).length > 1) return null;
      return num(`A line for ${yn} (${yu}) on ${xn} (${xu}) is fitted to ${n} ${things}. The table gives each residual and each leverage. Now leave out each case in turn, fit the line to the others, and predict the case left out. What is the sum of the ${n} squared prediction errors? Give 2 decimal places.`, ans, [
        `Leave out case $i$, and call the prediction for it $p_i$. Put a made-up point exactly at $p_i$ in its place: it costs nothing, so the line doesn’t move.`,
        'Now slide that point up to the real $y_i$. Its fitted value follows by the leverage times the move: $\\hat y_i - p_i = h_i(y_i - p_i)$.',
        'So the residual is $y_i - \\hat y_i = (1 - h_i)(y_i - p_i)$, and the prediction error is $e_i/(1 - h_i)$. No line has to be fitted again.',
        `The errors are ${list(d, 2)}. Their squares add to ${P(ans, 2)}.`,
        `The squared residuals add to only ${P(sse, 2)}. A case far out drags the line towards itself, so its residual flatters the line most.`,
      ], { near: Math.max(0.011, 0.004 * ans), ...table(['Case', 'Residual', 'Leverage'], e.map((v, i) => ['ABCDE'[i], P(v), P(h[i])])) });
    }],
  ] },
  { id: 'cooks-distance', name: 'Cook’s distance', lesson: '12.11', rungs: [
    [1500, 60, (r) => {
      const [xn, , yn, , things] = pick(r, XY), n = int(r, 12, 60), big = r() < 0.5, D = big ? int(r, 105, 240) / 100 : int(r, 1, 9) / 1000;
      return verdict(r, `In a line for ${yn} on ${xn}, fitted to ${n} ${things}, one case has Cook's distance ${P(D, 3)}. Which conclusion is right?`, big ? [
        ['Leaving this case out would move the fitted values a good deal', true, 'That is what the number measures: how far all the fitted values move, taken together, when the case is deleted.'],
        ['The case deserves a look: how did it arise, and is it like the rest?', true, 'Values near or above 1 are worth looking into. They mark cases on which the whole line depends.'],
        ['The number alone does not say whether the case is a mistake', true, 'A slip, a case of another kind and an honest extreme can all have the same influence. Only the source of the data can tell them apart.'],
        ['The case is a recording slip', false, 'It may be a slip, a different kind of case, or the most informative one of all. The number cannot say which.'],
        ['The case should be deleted before the line is reported', false, 'Influence is no reason to delete. Find out why the case differs, and report the fit with and without it.'],
        ['The case must have the largest residual of all', false, 'A point far out in $x$ pulls the line towards itself, so an influential case may have quite a small residual.'],
        [`The leverage of the case is ${P(D, 3)}`, false, 'Leverage is never more than 1. It uses only $x$, while Cook\'s distance also depends on how far off the trend the case is.'],
      ] : [
        ['Leaving this case out would hardly move the fitted values', true, 'Cook\'s distance measures how far all the fitted values move when the case is deleted.'],
        ['The case may still lie well off the line', true, `Near the average ${xn} a point has little lever, so it can miss the line widely and barely move it.`],
        ['Without this case the slope and the intercept would come out much the same', true, 'If no fitted value moves much, the line has not moved much.'],
        ['The case must lie almost exactly on the line', false, 'A case near the middle can have a large residual and still have little influence.'],
        ['The case must be close to the average of $x$', false, 'A point far out that agrees with the trend of the others also changes little when it goes.'],
        [`The leverage of the case is ${P(D, 3)}`, false, `With an intercept no leverage is below $1/n$, here ${P(1 / n, 3)}.`],
        ['A straight line is the right shape for these data', false, 'The number is about one case. A bend shows in a plot of all the residuals.'],
      ], { flip: true });
    }],
    [1700, 90, (r) => {
      // At x = 1 to 5, dropping case i moves the fits in proportion to its row of the hat matrix, and by no more than its share of SSE allows.
      const n = 5, s2 = int(r, 2, 90), a = int(r, 12, 60), b = int(r, 1, 8), i0 = pick(r, [0, 0, 0, 1, 2, 3, 4, 4, 4]), c = pick(r, [-1, 1]) * int(r, 1, 4), x = range(n, (i) => i + 1), one = x.map((v) => a + b * v), d = [[3, 2, 1, 0, -1], [4, 3, 2, 1, 0], [1, 1, 1, 1, 1], [0, 1, 2, 3, 4], [-1, 0, 1, 2, 3]][i0].map((v) => v * c), two = one.map((v, i) => v + d[i]), S = sum(d.map((v) => v * v)), D = S / (2 * s2), h = 0.2 + (i0 - 2) ** 2 / 10, [, , yn, yu] = pick(r, XY), who = 'ABCDE'[i0];
      if (D < 0.1 || D > (1.5 * h) / (1 - h) || (D > 0.6 && D < 0.95) || Math.min(...two) < 1) return null;
      const f = (v) => `${P(v, 2)}: ${v >= 0.9 ? 'worth a look' : 'little influence'}`;
      return pickOf(r, `Case ${who} is left out and the line for ${yn} (${yu}) refitted. The table shows the fitted values at all five $x$ before and after. Cook's distance adds the squared moves and divides by $2s^2$, where 2 counts the coefficients and $s^2 = ${s2}$ is the residual variance. What is it for case ${who}?`, f(D), [f(S / s2), f(sum(d) ** 2 / (2 * s2)), f(S / (2 * s2 * s2)), f(S / (2 * n * s2)), f(sum(d.map(Math.abs)) / (2 * s2))].filter((v) => !v.startsWith('0:')), [
        `The moves are ${list(d)}. Their squares add up to ${S}.`,
        `$${S}/(2 \\times ${s2}) = ${X(D, 2)}$. ${D >= 0.9 ? 'Near or above 1, a case deserves a look.' : 'That is well below 1, so this case is not steering the line.'}`,
        'All five fitted values count, not only the one at the deleted case. Dividing by $s^2$ measures the moves against the ordinary scatter.',
      ], table(['Case', 'Fitted, all cases', `Fitted, without ${who}`], x.map((_, i) => ['ABCDE'[i], one[i], two[i]])));
    }],
  ] },
  { id: 'slope-precision', name: 'How well the slope is known', lesson: '12.9', rungs: [
    [1500, 65, (r) => {
      const [xn, xu, yn] = pick(r, XY), lo = int(r, 1, 10), w = int(r, 5, 20) * 4, hi = lo + w, n = pick(r, [12, 16, 20, 24, 28, 32]), mid = lo + w / 2, q = lo + w / 4, v = hi - w / 4, S = (pts) => { const N = sum(pts.map((p) => p[0])), m = sum(pts.map(([c, x]) => c * x)) / N; return sum(pts.map(([c, x]) => c * (x - m) ** 2)); };
      const two = (a, x, z) => [`${a} at ${x} and ${n - a} at ${z}`, S([[a, x], [n - a, z]])], few = n / 4, all = [two(n / 2, lo, hi), two(few, lo, hi), two(n / 2, lo, mid), two(n / 2, q, v), two(n / 2, q, hi), two(2, lo, hi), two(few, lo, v), [`${n} spread evenly from ${lo} to ${hi}`, S(range(n, (i) => [1, lo + (w * i) / (n - 1)]))], [`${few} at ${lo}, ${n - 2 * few} at ${mid} and ${few} at ${hi}`, S([[few, lo], [n - 2 * few, mid], [few, hi]])]];
      const o = sample(r, r() < 0.35 ? all : all.slice(1), 4), s = o.map((x) => x[1]), top = Math.max(...s); if (s.filter((x) => x > 0.88 * top).length > 1) return null;
      return fixed(`You may choose ${n} values of ${xn} between ${lo} and ${hi} ${xu}, then measure ${yn} at each. You are sure the relation is a straight line with even noise. Which of these choices pins down the slope best?`, o.map((x) => x[0]), s.indexOf(top), [
        'The SD of the slope is $\\sigma/\\sqrt{S_{xx}}$, so look for the largest $S_{xx} = \\sum(x_i - \\bar x)^2$.',
        `In the order given, $S_{xx}$ is about ${list(s, 0)}.`,
        'Values far apart help, and so does an even split between the two ends: with few on one side, $\\bar x$ moves over to the many.',
        'The price of using two values only: you could never see a bend. If you weren’t sure of the straight line, you would put some in between.',
      ]);
    }],
    [1700, 90, (r) => {
      const n = int(r, 6, 40), b = pick(r, [-1, 1]) * int(r, 4, 60) / 10, t = int(r, 8, 60) / 10, se = round(Math.abs(b) / t, 2), T = Math.abs(b) / se, k = tc(95, n - 2), sig = T > k, lo = b - k * se, hi = b + k * se, [xn, xu, yn, yu] = pick(r, XY);
      if (Math.abs(T - k) < 0.15 || se < 0.05) return null; const f = (h, s) => `${P(b - h, 2)} to ${P(b + h, 2)}; ${s ? 'zero is ruled out' : 'zero is not ruled out'}`;
      return square(r,`From ${n} cases, the slope of ${yn} on ${xn} is ${P(b)} ${yu} per ${per(xu)}, with standard error ${se} and $t^* = ${k}$ for 95% on ${n - 2} degrees of freedom. What is the 95% interval, and does it rule out a slope of zero?`, f, [k * se, [se, (k * se) / Math.sqrt(n)]], [sig, [!sig]], [
        `$${X(b)} \\pm ${k} \\times ${se}$ is ${P(lo, 2)} to ${P(hi, 2)}.`,
        `Zero is ${sig ? 'outside' : 'inside'}, which agrees with $|t| = ${X(Math.abs(b))}/${se} = ${X(T, 2)}$ being ${sig ? 'more' : 'less'} than ${k}.`,
        'The standard error of a slope is already the SD of the estimate. Dividing it by $\\sqrt n$ again would be a mistake.',
      ]);
    }],
    [1800, 80, (r) => {
      const rho = pick(r, [0.2, 0.25, 0.3, 0.4, 0.5, 0.6, 0.8]), k = int(r, 5, 25), n = k * k + 2, t = (rho * k) / Math.sqrt(1 - rho * rho), [xn, , yn, , things] = pick(r, XY);
      return square(r, `A report gives only $r = ${rho}$ between ${xn} and ${yn}, from ${n} ${things}. What is the $t$ statistic for a zero slope?`, (a, b) => P(a * b, 2), [rho * k, [rho * rho * k, rho * k * k]], [1 / Math.sqrt(1 - rho * rho), [1, 1 / (1 - rho * rho)]], [
        'The slope is zero exactly when the correlation is, and the two tests are the same: $t = r\\sqrt{n-2}/\\sqrt{1 - r^2}$.',
        `$${rho} \\times ${k}/\\sqrt{${X(1 - rho * rho)}} = ${X(t, 2)}$.`,
        `The same $r$ from ${k * k * 4 + 2} ${things} would give twice this. A $t$ mixes the strength of a relation with the amount of data; $r$ does not.`,
      ]);
    }],
    [1950, 120, (r) => {
      const [xn, , yn] = pick(r, XY), n = int(r, 6, 60), m = int(r, 4, 60) / 2, s = int(r, 1, 12), k = int(r, 2, 15), S = k * k;
      return order('Put the proof in order.', `${yn[0].toUpperCase() + yn.slice(1)} follows $y_i = \\beta_0 + \\beta_1x_i + \\varepsilon_i$ at ${n} fixed values of ${xn} with $\\bar x = ${X(m)}$ and $S_{xx} = ${S}$. The errors are independent with mean 0 and SD ${s}. Then $b_1$ has SD ${P(s / k, 3)}.`, [
        `Deviations from ${P(m)} add to zero, so $b_1 = S_{xy}/S_{xx}$ can be written $\\sum w_iy_i$ with $w_i = (x_i - ${X(m)})/${S}$.`,
        'Put in the model for $y_i$: $b_1 = \\beta_0\\sum w_i + \\beta_1\\sum w_ix_i + \\sum w_i\\varepsilon_i$.',
        'These weights have $\\sum w_i = 0$ and $\\sum w_ix_i = 1$, so $b_1 = \\beta_1 + \\sum w_i\\varepsilon_i$.',
        `Only the last sum is random, and the errors are independent, so $\\text{Var}(b_1) = ${s * s}\\sum w_i^2$.`,
        `Finally $\\sum w_i^2 = ${S}/${S}^2 = 1/${S}$, so the SD is $${s}/\\sqrt{${S}} = ${X(s / k, 3)}$.`,
      ], [
        'A slope is a weighted sum of the responses. Once it is written that way, the rules for sums do the rest.',
        'The third line also shows that $b_1$ is right on average, since the errors have mean 0. Normal errors were never needed.',
      ]);
    }],
    [2000, 130, (r) => {
      const [xn, xu, yn, yu, things] = pick(r, XY), n = int(r, 5, 30), b = pick(r, [-1, 1]) * int(r, 20, 95) / 100, se = round(Math.abs(b) / (1.2 + 2 * r()), 2), f = Math.sqrt((n - 2) / (2 * n - 2));
      if (se < 0.1) return null;
      return nums(`A line for ${yn} (${yu}) on ${xn} (${xu}) is fitted to ${n} ${things}. The slope is ${P(b)}, with standard error ${P(se)}. By mistake every row had been entered twice in the file, and the program is run on all ${2 * n} rows. What standard error and what $t$ does it print for the slope? Give 3 decimal places for the first and 2 for the second.`, [['Standard error', se * f, 0.0011], ['t', b / (se * f), 0.021]], [
        'Every point pulls twice as hard in the same way, so the line and its slope stay where they are.',
        `The residual sum of squares and $S_{xx}$ both double. The degrees of freedom go from $${n} - 2 = ${n - 2}$ to $${2 * n} - 2 = ${2 * n - 2}$.`,
        `So $SE^2 = \\dfrac{SSE/df}{S_{xx}}$ is multiplied by $${n - 2}/${2 * n - 2}$: the SE becomes $${X(se)} \\times \\sqrt{${n - 2}/${2 * n - 2}} = ${X(se * f, 4)}$.`,
        `$t = ${X(b)}/${X(se * f, 4)} \\approx ${X(b / (se * f), 2)}$, where it was about ${P(b / se, 2)}. Nothing new was learned: the formula took copies for independent cases.`,
      ]);
    }],
  ] },
  { id: 'mean-or-new', name: 'The average case or the next one', lesson: '12.13', rungs: [
    [1400, 45, (r) => {
      const [xn, xu, yn, , things] = pick(r, XY), lo = int(r, 2, 10), hi = lo + int(r, 10, 40), at = int(r, 0, 3), x0 = at === 3 ? hi + int(r, 20, 90) : int(r, lo + 1, hi - 1), n = int(r, 12, 90), one = things.replace(/s$/, '').replace(/^bu$/, 'bus');
      const text = [`the average ${yn} of all ${things} with ${xn} ${x0} ${xu}`, `the ${yn} of the next single ${one} with ${xn} ${x0} ${xu}`, `how much ${yn} differs, on average, per extra ${xu.replace(/s$/, '')}`, `the average ${yn} at ${xn} ${x0} ${xu}`][at];
      return fixed(`A line was fitted to ${n} ${things} with ${xn} from ${lo} to ${hi} ${xu}. You want a 95% range for ${text}. Which tool gives it?`, ['Confidence interval for the mean response', 'Prediction interval', 'Confidence interval for the slope', 'None of these can be relied on here'], at, [
        ['The question is where the line is at this $x$. The only uncertainty is in the line.', `One new ${one} brings its own noise on top of the uncertainty in the line, so the range must be wider.`, 'A difference per unit is the slope itself.', `${x0} is far outside ${lo} to ${hi}. The formulas would give numbers, but only on the assumption that the line carries on, which the data cannot show.`][at],
        'Mixing up the first two is the commonest slip in reporting forecasts: the narrow band is shown, and single cases then fall outside it all the time.',
      ]);
    }],
    [1600, 60, (r) => {
      const [xn, xu, yn, , things] = pick(r, XY), n = int(r, 10, 60), m = int(r, 10, 40), k = int(r, 0, 2), big = pick(r, [50, 100, 200, 500]), d = int(r, 5, 9), OPT = ['The interval for the average nearly vanishes; the one for a new case hardly shrinks', 'Both shrink, in the same proportion', 'Both widen, the one for the average by the larger factor', 'Neither changes'];
      const text = [`the number of ${things} rises from ${n} to ${gb(n * big)}, with the same mix of ${xn}`, `better instruments halve the noise about the line, with everything else the same`, `the prediction is wanted at ${m + d} ${xu} instead`][k], right = [0, 1, 2][k];
      return fixed(`A line for ${yn} on ${xn}, fitted to ${n} ${things} with mean ${xn} ${m} ${xu}, gives a 95% interval for the average response there and one for a single new case. What happens to the two widths if ${text}?`, OPT, right, [
        ['The interval for the average measures how well the line is known, which goes like $1/\\sqrt n$. A new case has its own noise, which no amount of data removes.', 'Both half-widths are $t^*s$ times a root that does not involve the noise, so both halve.', 'The term $(x_0 - \\bar x)^2/S_{xx}$ grows in both. In the interval for a new case it is added to 1, so it makes less difference there.'][k],
        'Under the roots: $1/n + (x_0 - \\bar x)^2/S_{xx}$ for the average, and the same plus 1 for a new case.',
      ]);
    }],
    [1800, 70, (r) => {
      const [xn, xu, yn, yu, things] = pick(r, XY), s = int(r, 2, 40) / 2, n = int(r, 10, 80), y = int(r, 60, 200), x = int(r, 3, 40), f = (a, b) => `Average ± ${P(a, 2)}, new case ± ${P(b, 2)}`;
      return square(r, `A line for ${yn} (${yu}) on ${xn} fitted to ${n} ${things} has Normal errors with SD ${P(s)}. As the number of ${things} grows without limit, what do the 95% half-widths at ${xn} ${x} ${xu}, where the line stands at ${y}, approach?`, f, [0, [1.96 * s, (1.96 * s) / Math.sqrt(n)]], [1.96 * s, [0, s]], [
        'With endless data the line is known exactly, so nothing is left to doubt about the average.',
        `A new case still has its own error, SD ${P(s)}. Its interval settles at $1.96 \\times ${X(s)} = ${X(1.96 * s, 2)}$ each way.`,
        'More data can tell you where the middle is. It cannot tell you what one case will do.',
      ]);
    }],
  ] },
  { id: 'line-assumptions', name: 'The four assumptions', lesson: '12.5', rungs: [
    [1450, 50, (r) => {
      const [xn, , yn, , things] = pick(r, XY), n = int(r, 4, 40) * 10, k = int(r, 0, 3), m = int(r, 3, 12);
      const text = [`${yn} rises steeply at first and then levels off as ${xn} grows`, `the ${n} ${things} come from only ${m} sources, and those from one source tend to miss the line on the same side`, `at large ${xn} the values of ${yn} are scattered far more widely than at small ${xn}`, `the residuals have mean zero and an even spread, but a long tail to the right`][k];
      return fixed(`A straight line is fitted to ${yn} against ${xn} for ${n} ${things}. In fact ${text}. Which assumption fails?`, ['Linearity', 'Independence', 'Equal spread', 'Normal errors'], k, [
        ['The average of $y$ is a curve, so no straight line describes it, and the slope estimates nothing definite.', 'The errors come in families. There is less information than the count suggests, and the reported standard errors are too small. A scatter plot will not show this.', 'One $\\sigma$ cannot serve everywhere. Intervals are too narrow where the scatter is wide and too wide where it is narrow.', 'Skewed errors break only the Normal assumption. For the slope this matters little, unless the sample is small.'][k],
        'Linearity is about the line. The other three are about the error bars.',
      ]);
    }],
    [1700, 70, (r) => {
      const [xn, , yn, , things] = pick(r, XY), n = int(r, 3, 40) * 100, sk = pick(r, ['a long tail to the right', 'a long tail to the left', 'heavy tails on both sides']);
      return verdict(r, `A line for ${yn} on ${xn} is fitted to ${gb(n)} independent ${things}. The average is a straight line and the spread is even, but the errors have ${sk}. Which statement is true?`, [
        ['The 95% interval for the slope is about right', true, 'The slope is a weighted sum of many errors, so the central limit theorem makes it nearly Normal.'],
        ['The 95% prediction interval for one new case may be badly placed', true, 'A single new case brings one raw error, and nothing averages its shape away.'],
        ['The least squares slope is right on average, whatever shape the errors have', true, 'That needs only errors that average zero at every $x$, which a straight average guarantees here.'],
        ['The least squares slope is biased', false, 'Being right on average needs only errors with mean zero. Their shape does not matter.'],
        [`A larger sample would make the errors themselves Normal`, false, 'More data make averages Normal, never the single errors.'],
        ['The slope should be tested only after deleting cases until the errors look Normal', false, 'That throws away real data to please a diagnostic, and makes the noise look smaller than it is.'],
        ['The interval for the average response is useless', false, 'The height of the line is a weighted average of the data, so it is nearly Normal here, like the slope.'],
      ], { flip: true });
    }],
    [1900, 110, (r) => {
      const [xn, xu, yn, yu, things] = pick(r, XY), s = int(r, 4, 20), e = int(r, 1, 12), b = int(r, 4, 60) / 10, k = (s * s) / (s * s + e * e), found = b * k, back = r() < 0.5, g = round(found, 2);
      if (k > 0.96 || k < 0.4) return null;
      return num(`Among ${things} the true ${xn} has SD ${s} ${xu}. It is recorded with an independent random error of SD ${e} ${xu}. A line for ${yn} on the recorded values is fitted to a very large sample. ${back ? `Its slope is ${P(g)} ${yu} per ${per(xu)}. What would the slope be on the true ${xn}` : `On the true ${xn} the slope would be ${P(b)} ${yu} per ${per(xu)}. What slope is found`}? Give 2 decimal places.`, back ? g / k : found, [
        `The slope is $\\text{Cov}(x, y)/\\text{Var}(x)$. An error that has nothing to do with $y$ leaves the covariance alone.`,
        `But it widens the recorded values: their variance is $${s}^2 + ${e}^2 = ${s * s + e * e}$ in place of ${s * s}.`,
        `So the slope on the recorded values is $${s * s}/${s * s + e * e} \\approx ${X(k, 3)}$ of the true one: ${back ? `$${X(g)}/${X(k, 3)} \\approx ${X(g / k, 2)}$` : `$${X(b)} \\times ${X(k, 3)} \\approx ${X(found, 2)}$`}.`,
        `Noise in $y$ only scatters the points about the line. Noise in $x$ also flattens it, and more data doesn’t help.`,
      ], { near: Math.max(0.0101, 0.004 * (back ? g / k : found)) });
    }],
  ] },
  { id: 'log-scales', name: 'Lines on log scales', lesson: '12.8', rungs: [
    [1500, 60, (r) => {
      const k = int(r, 0, 2), [xn, , yn] = pick(r, XY), b = k === 0 ? int(r, 3, 24) / 10 : k === 1 ? pick(r, [-1, 1]) * int(r, 2, 9) / 100 : int(r, 2, 60), a = int(r, 1, 9) / 2;
      if (b === 1) return null;
      if (k === 0) return square(r, `A fit gives $\\ln\\hat y = ${X(a)} + ${X(b)}\\ln x$ for ${yn} and ${xn}. If $x$ is 1% larger, how does the predicted $y$ differ?`, (v, u) => `About ${P(v, 1)}${u} larger`, [b, [100 * b, 100 * (Math.exp(b) - 1), 1]], ['%', [' units']], [`$\\hat y$ is a constant times $x^{${X(b)}}$. Multiplying $x$ by 1.01 multiplies $\\hat y$ by $1.01^{${X(b)}} = ${X(1.01 ** b, 4)}$.`, 'With logs on both sides the slope is an elasticity: percent for percent.', 'Units have disappeared. The slope would be the same in any units of $x$ and $y$.']);
      if (k === 1) return square(r, `A fit gives $\\ln\\hat y = ${X(a)} ${signed(b)}$ for ${yn} and ${xn}. If $x$ is one unit larger, how does the predicted $y$ differ?`, (v, u) => `About ${P(v, 2)}${u} ${b > 0 ? 'larger' : 'smaller'}`, [100 * Math.abs(b), [Math.abs(b)]], ['%', [' units']], [`One more unit adds ${P(b)} to the log, which multiplies $\\hat y$ by $e^{${X(b)}} = ${X(Math.exp(b), 4)}$.`, `For a small slope that is close to a change of ${P(100 * b)}%.`, 'A log on $y$ alone turns equal steps in $x$ into equal percentages of $y$: steady growth or decay.']);
      return square(r, `A fit gives $\\hat y = ${X(a)} + ${b}\\log_{10}x$ for ${yn} and ${xn}. If $x$ is ten times larger, how does the predicted $y$ differ?`, (v, u) => `About ${P(v, 1)}${u} larger`, [b, [10 * b, b / 10]], [' units', ['%']], [`Ten times larger adds 1 to $\\log_{10}x$, so $\\hat y$ rises by the slope, ${b}.`, 'A log on $x$ alone turns equal ratios of $x$ into equal steps of $y$: diminishing returns.', `Going from 1 to 10 adds as much as going from 100 to 1,000.`]);
    }],
    [1600, 70, (r) => {
      const b = pick(r, [0.25, 0.3, 0.4, 0.5, 0.6, 0.7, 0.75, 0.8, 0.9, 1.2, 1.25, 1.5]), k = pick(r, [1.05, 1.1, 1.2, 1.25, 1.3, 1.4, 1.5, 1.6, 1.75, 2, 2.5, 3, 4, 5, 6, 8, 10]), [xn, , yn, , things] = pick(r, XY), f = k ** b;
      return num(`On log-log axes, ${yn} against ${xn} for a set of ${things} is a straight line of slope ${b}. By what factor does the predicted ${yn} change when ${xn} is multiplied by ${k}? Give 3 decimal places.`, f, [
        `A slope of ${b} on log-log axes means $\\hat y = a x^{${b}}$.`,
        `Multiplying $x$ by ${k} multiplies $\\hat y$ by $${k}^{${b}} = ${X(f, 3)}$, whatever $a$ and the starting $x$.`,
        b < 1 ? 'An exponent under 1 means $y$ grows, but less than in proportion.' : 'An exponent over 1 means $y$ grows more than in proportion.',
      ], { near: 0.0021 });
    }],
    [1700, 60, (r) => {
      const O = [0.33, 0.5, 0.75, 1, 1.5, 2], b = pick(r, O), a = int(r, -4, 12) / 10, n = int(r, 12, 18), lo = int(r, 0, 2), pts = range(n, (i) => lo + (3 * (i + 0.2 + 0.6 * r())) / n).map((u) => [round(u, 2), round(a + b * u + (r() - 0.5) * 0.16, 2)]), top = a + b * (lo + 3);
      const co = (v) => (v === 1 ? '' : v), rule = (v, how) => ({ power: `$y$ is proportional to $x^{${v}}$`, growth: `$y$ is proportional to $10^{${co(v)}x}$`, line: `$y$ is a constant plus $${co(v)}x$` })[how];
      return square(r, 'Both axes show $\\log_{10}$ of the measured values, and the points fall close to a line. Which rule describes the measurements themselves?', rule, [b, O.filter((v) => Math.abs(v - b) >= 0.25)], ['power', b === 1 ? ['growth'] : ['growth', 'line']], [
        `Across the plot, 3 units to the right take the points up by about ${P(3 * b, 1)}. The slope is about ${b}.`,
        `$\\log y = c + ${b}\\log x$ is the same as $y = 10^c x^{${b}}$.`,
        'A straight line on log-log axes is a power law. An exponential would be straight with a log on $y$ only.',
      ], plot([lo, lo + 3], [Math.floor(Math.min(...pts.map((p) => p[1]), 0)), Math.ceil(top + 0.2)], [], pts));
    }],
    [1800, 90, (r) => {
      const [xn, xu, yn, yu] = pick(r, XY), m = int(r, 10, 30) / 10, x0 = int(r, 5, 80), s = int(r, 1, 4) / 10, v = 10 ** m, f = 10 ** s;
      return either(r, `A line was fitted to $\\log_{10}$ of ${yn} against ${xn}, with Normal noise of SD ${s} on the log scale. At ${xn} ${x0} ${xu} it predicts ${P(m)}. Which statement about such cases is true?`, [
        [`About half have ${yn} above ${P(v, 0)} ${yu}`, `About half have ${yn} above ${P(v * f, 0)} ${yu}`, `$10^{${X(m)}} \\approx ${X(v, 0)}$. Half the logs lie above ${P(m)}, and powers of 10 keep the order, so this is the median.`],
        [`Their average ${yn} is above ${P(v, 0)} ${yu}`, `Their average ${yn} is ${pick(r, ['below', 'exactly'])} ${P(v, 0)} ${yu}`, `${P(v, 0)} is the median. On the raw scale ups are larger than downs, so the long right tail pulls the mean above it.`],
        [`About two thirds lie between ${P(v / f, 0)} and ${P(v * f, 0)} ${yu}`, `About two thirds lie between ${P(v - f, 0)} and ${P(v + f, 0)} ${yu}`, `One SD of ${s} on the log scale is a factor of $10^{${s}} = ${X(f, 2)}$, not a distance.`],
        [`About 1 in 6 exceed ${P(v * f, 0)} ${yu}`, `About 1 in 6 exceed ${P(v * f * f, 0)} ${yu}`, `One SD up is a log of ${P(m + s)}, which is ${P(v * f, 0)}. About 16% of a Normal distribution lie beyond one SD.`],
        [`Going one SD up or down is a matter of multiplying or dividing by ${P(f, 2)}`, `Going one SD up or down is a matter of adding or taking away ${P(f, 2)}`, 'Adding on the log scale is multiplying on the raw one.'],
      ]);
    }],
  ] },
  { id: 'extrapolation', name: 'Beyond the data', lesson: '12.7', rungs: [
    [1450, 65, (r) => {
      const [xn, xu, yn, yu, things] = pick(r, XY), lo = int(r, 1, 10), hi = lo + int(r, 8, 40), k = int(r, 3, 6), x0 = hi * k, n = int(r, 10, 90), b0 = int(r, 5, 40), b1 = int(r, 5, 50) / 10, q = int(r, 88, 98) / 100, w = int(r, 4, 20), xin = Math.round((lo + hi) / 2);
      return either(r, `A line fitted to ${n} ${things} with ${xn} between ${lo} and ${hi} ${xu} has $R^2 = ${q}$. At ${xn} ${x0} it predicts ${P(b0 + b1 * x0)} ${yu}, with a 95% prediction interval of ± ${w}. Which statement is right?`, [
        [`The interval holds only if the line carries on as far as ${x0} ${xu}`, `The interval holds whether or not the line carries on as far as ${x0} ${xu}`, 'The formula measures doubt about the slope and the noise. It takes the straight line itself for granted.'],
        [`These data can’t show whether the relation is still straight at ${x0} ${xu}`, `$R^2 = ${q}$ shows that the relation is still straight at ${x0} ${xu}`, `All the evidence lies between ${lo} and ${hi}. $R^2$ describes the fit there and says nothing about elsewhere.`],
        [`The ± ${w} allows for doubt about the slope`, `The ± ${w} allows for a bend beyond ${hi} ${xu}`, 'It does widen with distance from $\\bar x$, but only for doubt about the slope, never for the line having the wrong shape.'],
        [`More ${things} between ${lo} and ${hi} ${xu} would leave open what happens at ${x0}`, `More ${things} between ${lo} and ${hi} ${xu} would settle what happens at ${x0}`, 'More data in the same range make the slope surer. They still show nothing about what lies beyond it.'],
        [`A prediction at ${xin} ${xu} would stand on firmer ground`, `A prediction at ${xin} ${xu} would stand on the same ground`, `${xin} lies in the middle of the data, where the line has been checked.`],
        [`A curve that levels off after ${hi} ${xu} could fit these data as well`, `A curve that levels off after ${hi} ${xu} is ruled out by these data`, 'Two curves that agree where there are data can part anywhere else.'],
      ]);
    }],
  ] },
  { id: 'fitted-mean-error', name: 'How well the average is known', lesson: '12.13', rungs: [
    [1600, 80, (r) => {
      const [xn, xu, yn, yu, things] = pick(r, XY), n = pick(r, [4, 5, 8, 10, 16, 20, 25, 40]), m = int(r, 10, 40), d = pick(r, [-1, 1]) * int(r, 2, 9), S = int(r, 4, 40) * 10, s = int(r, 2, 12), V = s * s * (1 / n + (d * d) / S), f = (v) => P(Math.sqrt(v), 2);
      return pickOf(r, `A line for ${yn} (${yu}) is fitted to ${n} ${things} with mean ${xn} ${m} ${xu}, $S_{xx} = ${S}$ and noise SD ${s}. What is the SD of the fitted average at ${xn} ${m + d} ${xu}?`, f(V), [f((s * s) / n), f(s * s * (1 + 1 / n + (d * d) / S)), f((s * s * d * d) / S), P(s / Math.sqrt(n) + (s * Math.abs(d)) / Math.sqrt(S), 2)], [
        `Two things can be off: the height of the line at the average, with variance $${s * s}/${n} = ${X((s * s) / n, 3)}$, and its tilt.`,
        `The tilt has variance $${s * s}/${S}$, and at a distance of ${Math.abs(d)} it counts $${Math.abs(d)}^2$ times: ${P((s * s * d * d) / S, 3)}.`,
        `The two are uncorrelated, so their variances add: ${P(V, 3)}, and the SD is ${f(V)}. Adding the SDs would be too much.`,
      ]);
    }],
    [1900, 120, (r) => {
      const [xn, , yn, , things] = pick(r, XY), n = pick(r, [4, 5, 8, 10, 20, 25, 40]), m = int(r, 10, 40), d = int(r, 2, 9), S = int(r, 4, 40) * 10, s = int(r, 2, 12), V = s * s * (1 / n + (d * d) / S);
      return order('Put the proof in order.', `A line for ${yn} on ${xn} is fitted to ${n} ${things} with $\\bar x = ${m}$ and $S_{xx} = ${S}$. The errors are independent with SD ${s}. Then the fitted value $\\hat y_0$ at $x_0 = ${m + d}$ has variance ${P(V, 3)}.`, [
        `The line passes through the average point, so $\\hat y_0 = \\bar y + ${d}b_1$.`,
        `Write both parts as sums: $\\bar y = \\sum y_i/${n}$ and $b_1 = \\sum w_iy_i$ with $w_i = (x_i - ${m})/${S}$.`,
        `The $y_i$ are independent, so the covariance of these two sums is $\\dfrac{${s * s}}{${n}}\\sum w_i$.`,
        `Deviations from the mean add up to 0, so $\\sum w_i = 0$ and that covariance vanishes.`,
        `With no covariance the variances add: $\\text{Var}(\\hat y_0) = \\text{Var}(\\bar y) + ${d}^2\\,\\text{Var}(b_1)$.`,
        `This is $\\dfrac{${s * s}}{${n}} + ${d * d} \\times \\dfrac{${s * s}}{${S}} = ${X(V, 3)}$.`,
      ], [
        'The height of the line at its centre and its tilt err independently of each other in this sense, which is why the band is narrowest at the average and flares on both sides.',
        `A single new case would add its own ${s * s} to this variance.`,
      ]);
    }],
  ] },
  { id: 'likelihood-line', name: 'Why squares: the likelihood view', lesson: '14.4', rungs: [
    [1700, 60, (r) => {
      const [xn, , yn, , things] = pick(r, XY), k = int(r, 0, 3), n = int(r, 20, 400), s = int(r, 2, 30), ALL = ['The sum of squared residuals', 'The sum of absolute residuals', 'The sum of squared residuals, each divided by its own case\'s variance', 'The log loss: $-\\log p$ for each yes and $-\\log(1-p)$ for each no'];
      // With one SD for all, dividing by it changes nothing, so that option would be right as well.
      const OPT = ALL.filter((_, i) => k !== 0 || i !== 2), text = [`the errors are Normal with one unknown SD`, `the errors have density proportional to $e^{-|\\varepsilon|/${s}}$, with a sharp peak and heavy tails`, `the errors are Normal, and case $i$ has a known SD $\\sigma_i$ of its own`, `the response is only yes or no, and the model gives the chance of yes`][k];
      return fixed(`You model ${yn} against ${xn} for ${n} independent ${things} and assume ${text}. Maximum likelihood then amounts to minimising what?`, OPT, OPT.indexOf(ALL[k]), [
        ['The log of a Normal density is a constant minus $e^2/(2\\sigma^2)$. Adding over cases leaves the sum of squares.', `The log of that density is a constant minus $|e|/${s}$, so absolute residuals are added. The fit is then less swayed by outliers, as a median is.`, 'The log density of case $i$ is a constant minus $e_i^2/(2\\sigma_i^2)$, and the divisor no longer comes out as a common factor. Noisy cases count for less.', 'The likelihood is the product of the probabilities given to the outcomes. Its log with the sign changed is the log loss.'][k],
        'A loss function is an assumption about noise in disguise.',
      ]);
    }],
    [1850, 100, (r) => {
      const [xn, , yn, , things] = pick(r, XY), n = int(r, 5, 60), v = int(r, 2, 40) / 2, S = round(n * v, 2);
      return order('Put the derivation in order.', `A line for ${yn} on ${xn} is fitted to ${n} ${things} with independent Normal errors, and its least squares fit has SSE = ${P(S)}. The maximum likelihood estimate of $\\sigma^2$ is ${P(v)}.`, [
        `The likelihood is a product of ${n} Normal densities, one for each residual.`,
        `Take logs: $\\log L = -\\dfrac{${n}}{2}\\log(2\\pi\\sigma^2) - \\dfrac{${X(S)}}{2\\sigma^2}$.`,
        `Differentiate with respect to $\\sigma^2$: $-\\dfrac{${n}}{2\\sigma^2} + \\dfrac{${X(S)}}{2\\sigma^4}$.`,
        `Set this to zero and multiply by $2\\sigma^4$: $-${n}\\sigma^2 + ${X(S)} = 0$.`,
        `So $\\sigma^2 = ${X(S)}/${n} = ${X(v)}$.`,
      ], [
        'The product of densities becomes a sum, and the squares gather into SSE. After that it is one line of calculus.',
        `The estimate divides by ${n}. The unbiased one divides by ${n - 2}, because the residuals are measured from a line that was fitted to the same points and so are a little too small.`,
      ]);
    }],
    [1750, 120, (r) => {
      const s = pick(r, [1, 2, 3, 4, 5]), k = pick(r, [1, 2, 3, 4, 5, 6, 7, 8]), a = int(r, 10, 200), b = a + k * s * s, n = int(r, 8, 60), [xn, , yn] = pick(r, XY), ans = Math.exp(k / 2);
      return num(`Two candidate lines for ${yn} on ${xn} leave sums of squared residuals ${a} and ${b} on the same ${n} points. The errors are independent and Normal with known SD ${s}. How many times more likely are the data under the first line than under the second? Give 3 significant figures or more.`, ans, [
        `For known $\\sigma$, $\\log L$ is a constant minus $\\text{SSE}/(2\\sigma^2)$, and the constant is the same for both lines.`,
        `The logs differ by $(${b} - ${a})/(2 \\times ${s * s}) = ${X(k / 2)}$.`,
        `So the likelihoods differ by the factor $e^{${X(k / 2)}} = ${X(ans, 3)}$.`,
        `The number of points, ${n}, does not matter by itself. What counts is the gap in squared error, in units of the noise variance.`,
      ], { near: ans * 0.005 });
    }],
  ] },
].map(rising);
