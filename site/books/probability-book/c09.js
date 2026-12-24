// Chapter 9, second pass: what shifts and scales do to spread, which moments are possible, standard units, sums and averages
// with and without independence, how sharp Chebyshev is, the shape moments, and the Jensen gap.
import { int, pick, nonzero, sample, shuffle, gcd } from '../kit.js';
import { Q, T, val, add, mul, sub, div, tidy, num, nums, exact, chance, claims, truths, proof, faulty, S, cap, co, par, pr } from './tools.js';

const lin = (a, v, b) => `${co(a)}${v}${b ? ` ${b < 0 ? '-' : '+'} ${Math.abs(b)}` : ''}`;

const rules = [
  [1250, 80, (r) => {
    const m = int(r, -6, 12), s = int(r, 2, 9), a = -int(r, 2, 5), b = nonzero(r, -9, 9), c = int(r, 2, 5), k = int(r, 2, 6);
    return claims(r, `$X$ has mean ${m} and standard deviation ${s}. $X'$ is an independent copy of $X$. Which statements are true?`, [
      ['varlin', (v) => `$\\operatorname{Var}(${lin(a, 'X', b)}) = ${v}$`, a * a * s * s, [a * a * s * s + b, Math.abs(a) * s * s], `The shift does nothing, and the factor is squared: $${a * a} \\times ${s * s} = ${a * a * s * s}$.`],
      ['sdlin', (v) => `$\\operatorname{SD}(${lin(a, 'X', b)}) = ${v}$`, -a * s, [a * s, a * a * s], `A standard deviation is a length: $|{${a}}| \\times ${s} = ${-a * s}$. It is never negative.`],
      ['second', (v) => `$E[X^2] = ${v}$`, m * m + s * s, m ? [m * m, s * s] : [s], `$E[X^2] = \\operatorname{Var}(X) + (E[X])^2 = ${s * s} + ${m * m} = ${m * m + s * s}$.`],
      ['same', (v) => `$\\operatorname{Var}(X + X) = ${v}$`, 4 * s * s, [2 * s * s], `$X + X$ is $2X$, so the variance is $4 \\times ${s * s} = ${4 * s * s}$. A variable is not independent of itself.`],
      ['copy', (v) => `$\\operatorname{Var}(X - X') = ${v}$`, 2 * s * s, [0], `Subtracting independent noise still adds spread: $${s * s} + ${s * s} = ${2 * s * s}$.`],
      ['off', (v) => `$E[(X - ${par(m + c)})^2] = ${v}$`, s * s + c * c, [s * s], `Measured from a point ${c} away from the mean, the average square is the variance plus $${c}^2$: ${s * s + c * c}. It is least at the mean.`],
      ['avg', (v) => `The average of ${k * k} independent copies has standard deviation $${v}$`, Q(s, k), [Q(s, k * k)], `Divide by the square root of ${k * k}: $${T(Q(s, k))}$.`],
    ], { data: { m, s, a, b, c, k } });
  }],
  [1600, 110, (r) => {
    const fine = () => { const m = int(r, -5, 9), v = int(r, 1, 12); return [`$E[X] = ${m}$, $E[X^2] = ${m * m + v}$`, true, `The variance would be ${v}, and for instance $${m} \\pm \\sqrt{${v}}$ with equal chances gives exactly this.`, [m, m * m + v, null, null]]; };
    const neg = () => { const m = nonzero(r, -9, 9); if (Math.abs(m) < 2) return neg(); const e = m * m - int(r, 1, 2 * Math.abs(m) - 1); return [`$E[X] = ${m}$, $E[X^2] = ${e}$`, false, `The variance would be $${e} - ${m * m} = ${e - m * m}$, and an average of squares cannot be negative.`, [m, e, null, null]]; };
    const box = (ok) => { const a = int(r, 0, 5), b = a + int(r, 4, 10), m = int(r, a + 1, b - 1), top = (m - a) * (b - m), v = ok ? int(r, Math.ceil(top / 2), top) : top + int(r, 1, Math.max(1, Math.ceil(top / 3))); return [`$${a} \\le X \\le ${b}$, $E[X] = ${m}$, $\\operatorname{Var}(X) = ${v}$`, ok, ok ? `With all the mass at the two ends, ${a} and ${b}, the variance is $(${m} - ${a})(${b} - ${m}) = ${top}$. Anything from 0 up to that is possible.` : `Since $(X - ${a})(${b} - X) \\ge 0$, its mean shows that the variance is at most $(${m} - ${a})(${b} - ${m}) = ${top}$.`, [m, m * m + v, a, b]]; };
    const two = () => { const a = int(r, 2, 9), b = int(r, 2, 9), c = pick(r, [int(r, Math.max(1, Math.abs(a - b)), a + b), a + b + int(r, 1, 4), Math.abs(a - b) - int(r, 1, 3)]), ok = c >= Math.abs(a - b) && c <= a + b; return c > 0 ? [`$\\operatorname{SD}(X) = ${a}$, $\\operatorname{SD}(Y) = ${b}$, $\\operatorname{SD}(X + Y) = ${c}$`, ok, `Standard deviations behave like the sides of a triangle: the third lies between $${Math.abs(a - b)}$ and $${a + b}$.`, ['two', a, b, c]] : two(); };
    const size = () => { const s = int(r, 2, 12), d = r() < 0.5 ? int(r, 1, s) : s + int(r, 1, 5); return [`$E[X] = 0$, $\\operatorname{SD}(X) = ${s}$, $E|X| = ${d}$`, d <= s, `The variance of $|X|$ can’t be negative, so $(E|X|)^2 \\le E[X^2]$. The average size is at most the standard deviation.`, ['size', s, d]]; };
    const tail = () => { const m = int(r, 1, 9), k = int(r, 2, 6), p = r() < 0.5 ? int(r, 1, Math.floor(20 / k)) * 5 : (Math.floor(20 / k) + int(r, 1, 3)) * 5; return [`$X \\ge 0$, $E[X] = ${m}$, $P(X \\ge ${k * m}) = ${p / 100}$`, p * k <= 100, `These values alone would bring at least $${k * m} \\cdot ${p / 100} = ${tidy((k * m * p) / 100)}$ to the mean. That is ${p * k <= 100 ? 'not too much' : 'more than all of it'}.`, ['tail', m, k * m, p / 100]]; };
    const it = shuffle(r, [fine, neg, () => box(true), () => box(false), two, two, size, tail]).slice(0, 4).map((f) => f());
    return truths(r, 'Which of these descriptions are possible?', it, { head: 'Description', yes: 'is possible', no: 'is impossible', end: 'A spread can’t be negative, and neither can the mean of a square. That rules out all the impossible ones.', data: { cases: it.map((x) => x[3]) } });
  }],
];

const units = [
  [1250, 60],
  [1650, 110],
];

const adding = [
  [1450, 80, (r) => {
    const a = nonzero(r, -4, 5), b = nonzero(r, -4, 5), vx = int(r, 1, 16), vy = int(r, 1, 16), lim = Math.floor(Math.sqrt(vx * vy)), c = nonzero(r, -Math.max(1, lim), Math.max(1, lim)), v = a * a * vx + b * b * vy + 2 * a * b * c; if (Math.abs(c) > lim || v <= 0) return null; const back = r() < 0.4;
    if (back) return num(`$\\operatorname{Var}(X) = ${vx}$, $\\operatorname{Var}(Y) = ${vy}$ and $\\operatorname{Var}(${lin(a, 'X', 0)} ${b < 0 ? '-' : '+'} ${co(Math.abs(b))}Y) = ${v}$. What is $\\operatorname{Cov}(X, Y)$?`, c, [`$\\operatorname{Var}(aX + bY) = a^2\\operatorname{Var}(X) + b^2\\operatorname{Var}(Y) + 2ab\\operatorname{Cov}(X, Y)$`, `$${a * a} \\times ${vx} + ${b * b} \\times ${vy} = ${a * a * vx + b * b * vy}$, so the cross term is $${v} - ${a * a * vx + b * b * vy} = ${2 * a * b * c}$.`, `The covariance is $${2 * a * b * c} \\div ${par(2 * a * b)} = ${c}$.`], { data: { a, b, vx, vy, c, v, back } });
    return num(`$\\operatorname{Var}(X) = ${vx}$, $\\operatorname{Var}(Y) = ${vy}$ and $\\operatorname{Cov}(X, Y) = ${c}$. What is $\\operatorname{Var}(${lin(a, 'X', 0)} ${b < 0 ? '-' : '+'} ${co(Math.abs(b))}Y)$?`, v, ['Expand it like a square of a sum.', `$a^2\\operatorname{Var}(X) + b^2\\operatorname{Var}(Y) + 2ab\\operatorname{Cov}(X, Y) = ${a * a * vx} + ${b * b * vy} + ${par(2 * a * b)} \\times ${par(c)}$`, `$= ${v}$. The signs of $a$ and $b$ disappear from the squares but not from the cross term.`], { data: { a, b, vx, vy, c, v, back } });
  }],
  [1650, 100, (r) => {
    const n = int(r, 3, 30), s2 = int(r, 2, 20), cov = Q(int(r, 1, 2 * s2 - 1), pick(r, [1, 2, 4])); if (val(cov) >= s2) return null; const good = add(mul(n, s2), mul(n * (n - 1), cov)), bad1 = mul(n, s2), bad2 = add(mul(n, s2), mul(n * (n - 1) / 2, cov)), avg = div(good, n * n), what = pick(r, ['policies', 'loans', 'sensors', 'farms', 'shops', 'stations']);
    const claim = (v) => `${n} ${what} have losses with variance ${s2} each, and any two have covariance $${T(cov)}$. The variance of the average loss is $${T(v)}$.`, A = 'The variance of the total is the sum of all covariances $\\operatorname{Cov}(X_i, X_j)$, over every ordered pair $(i, j)$, including $i = j$.', B = (k) => `There are ${n} pairs with $i = j$, each giving ${s2}, and ${k} with $i \\ne j$, each giving $${T(cov)}$.`, D = (v) => `So the total has variance $${T(v)}$.`, E = (v, k) => `Dividing the total by ${n} divides its variance by ${k}, which gives $${T(v)}$.`;
    return faulty(r, [
      { bad: -1, claim: claim(avg), lines: [A, B(n * (n - 1)), D(good), E(avg, `$${n}^2$`)], steps: [`However many are pooled, the variance of the average stays above the covariance $${T(cov)}$. Pooling removes only what is not shared.`], says: [null, ['pairs', n * (n - 1)], ['total', val(good)], ['avg', val(avg)]] },
      { bad: 1, claim: claim(div(bad2, n * n)), lines: [A, B(n * (n - 1) / 2), D(bad2), E(div(bad2, n * n), `$${n}^2$`)], why: `Ordered pairs with $i \\ne j$ number $${n} \\times ${n - 1} = ${n * (n - 1)}$. Half of them have been missed.`, fix: `The variance of the average is $${T(avg)}$.`, says: [null, ['pairs', n * (n - 1) / 2], ['total', val(bad2)], ['avg', val(div(bad2, n * n))]] },
      { bad: 1, claim: claim(div(bad1, n * n)), lines: [A, `The terms with $i \\ne j$ are small and cancel on average, so only the ${n} terms with $i = j$ matter, each giving ${s2}.`, D(bad1), E(div(bad1, n * n), `$${n}^2$`)], why: `Every one of those terms is $${T(cov)}$, all of the same sign, and there are ${n * (n - 1)} of them. They do not cancel; they dominate.`, fix: `The variance of the average is $${T(avg)}$.`, says: [null, ['pairs', 0], ['total', val(bad1)], ['avg', val(div(bad1, n * n))]] },
      { bad: 3, claim: claim(div(good, n)), lines: [A, B(n * (n - 1)), D(good), E(div(good, n), n)], why: `Scaling by $\\frac{1}{${n}}$ multiplies a variance by $\\frac{1}{${n}^2}$, not $\\frac{1}{${n}}$.`, fix: `It is $${T(avg)}$.`, says: [null, ['pairs', n * (n - 1)], ['total', val(good)], ['avg', val(div(good, n))]] },
    ], ['Variances can only be found for independent variables.', 'The covariance of a variable with itself is 0, not its variance.', 'The average of the losses is not random.', 'All the losses have the same variance, so the terms with $i = j$ are as large as those with $i \\ne j$, and every pair may be counted only once.'], { data: { n, s2, cov: val(cov) } });
  }],
  [1800, 110, (r) => {
    const a = int(r, 1, 9), b = int(r, 1, 9), t = int(r, 1, 6); if (a === b) return null; const V1 = a * t, V2 = b * t, w = Q(V2, V1 + V2), v = Q(V1 * V2, V1 + V2), ctx = pick(r, [['Two scales weigh the same parcel', 'scale'], ['Two labs measure the same constant', 'lab'], ['Two clocks time the same race', 'clock'], ['Two surveys estimate the same share', 'survey'], ['Two sensors read the same temperature', 'sensor']]);
    return r() < 0.5 ? exact(`${ctx[0]}. Each reading is right on average, with independent errors of variance ${V1} for the first ${ctx[1]} and ${V2} for the second. They are combined as $wX + (1 - w)Y$. Which $w$ gives the smallest variance?`, w, [`The variance is $${V1}w^2 + ${V2}(1 - w)^2$.`, `Its slope is $${2 * V1}w - ${2 * V2}(1 - w)$, which is zero when $${V1}w = ${V2}(1 - w)$.`, `$w = \\frac{${V2}}{${V1 + V2}}$${gcd(V2, V1 + V2) > 1 ? ` $= ${T(w)}$` : ''}: weights go as one over the variance.`, 'The worse reading still gets some weight. Throwing it away would lose information.'], { data: { V1, V2, want: 'w' } })
      : exact(`${ctx[0]}. Each reading is right on average, with independent errors of variance ${V1} for the first ${ctx[1]} and ${V2} for the second. What is the smallest variance that a weighted average $wX + (1 - w)Y$ can have?`, v, [`$${V1}w^2 + ${V2}(1 - w)^2$ is least when $${V1}w = ${V2}(1 - w)$, so $w = ${T(w)}$.`, `Put it back: $${T(v)}$.`, `In short, one over the variance adds up: $\\frac{1}{${V1}} + \\frac{1}{${V2}} = ${T(div(1, v))}$.`, `That is below both ${V1} and ${V2}: even a poor second reading helps.`], { data: { V1, V2, want: 'v' } });
  }],
];

const rootN = [
  [1350, 60, (r) => {
    const a = int(r, 2, 12), k = int(r, 2, 6), n0 = int(r, 2, 40), form = pick(r, ['more', 'first']), [thing, unit] = pick(r, [['length measurements', 'mm'], ['weighings', 'g'], ['timings', 'ms'], ['voltage readings', 'mV'], ['depth soundings', 'cm']]);
    if (form === 'more') return num(`Averaging ${n0} independent ${thing} gives an error with standard deviation ${a * k} ${unit}. How many ${thing} in all are needed to bring it down to ${a} ${unit}?`, n0 * k * k, [`The error of an average goes as one over the square root of the number.`, `It must shrink by a factor ${k}, so ${k * k} times as many are needed.`, `$${n0} \\times ${k * k} = ${n0 * k * k}$`], { data: { kind: form, a, k, n0 } });
    const s = int(r, 5, 60), t = int(r, 1, 6); if (s <= 2 * t) return null; const n = Math.ceil((s * s) / (t * t) - 1e-9); return num(`One of these ${thing} has an error with standard deviation ${s} ${unit}. What is the smallest number of independent ones whose average has an error of standard deviation at most ${t} ${unit}?`, n, [`$\\frac{${s}}{\\sqrt n} \\le ${t}$ means $n \\ge \\left(\\frac{${s}}{${t}}\\right)^2 = ${T(Q(s * s, t * t))}$.`, `So $n = ${n}$. Halving the error always costs four times the data.`], { data: { kind: form, s, t } });
  }],
  [1750, 110],
];

const leash = [
  [1450, 80, (r) => {
    const m = int(r, 20, 500), s = int(r, 1, 9), a = int(r, 2, 7) * s + (r() < 0.5 ? 0 : int(r, 0, s - 1)), b = a + int(r, 0, 4) * s, near = Math.min(a, b), low = r() < 0.5, lo = m - (low ? a : b), hi = m + (low ? b : a), bound = sub(1, Q(s * s, near * near)), what = pick(r, [['bags', 'g'], ['bolts', 'mm'], ['journeys', 'minutes'], ['batteries', 'hours'], ['bottles', 'ml']]);
    return exact(`${cap(what[0])} have mean ${m} ${what[1]} and standard deviation ${s} ${what[1]}; nothing else is known. What is the best lower bound that Chebyshev’s inequality gives for the share strictly between ${lo} and ${hi} ${what[1]}?`, bound, [...(a === b ? [] : [`The interval is not centred on ${m}. Chebyshev speaks of distance from the mean, so use the largest centred interval inside it: within ${near} of ${m}.`]), `That is $k = ${T(Q(near, s))}$ standard deviations.`, `At most $\\frac{1}{k^2} = ${T(Q(s * s, near * near))}$ of the mass lies that far out or further.`, `So at least $${T(bound)}$ lies inside, whatever the shape.`], { data: { m, s, lo, hi } });
  }],
  [1700, 110, (r) => {
    const m = int(r, -10, 40), s = int(r, 1, 9), k = Q(int(r, 4, 24), pick(r, [2, 3, 4])), p = div(1, mul(k, k)), out = mul(k, s); if (val(k) <= 1 || k[0] ** 2 > 400) return null; const ask = pick(r, ['values', 'mass']);
    return ask === 'mass' ? exact(`A variable with mean ${m} and standard deviation ${s} takes only the values $${m}$, $${T(sub(m, out))}$ and $${T(add(m, out))}$, the last two with equal probability. What is the probability that it differs from its mean?`, p, [`Let that probability be $p$. Every deviation that is not zero has size $${T(out)}$${s === 1 ? '' : `, which is $${T(k)}$ standard deviations`}.`, `So the variance is $p \\times ${pr(out)}^2 = ${s * s}$.`, `$p = ${T(p)} = \\frac{1}{k^2}$. Chebyshev’s bound is reached exactly, so no better bound can hold for every distribution.`], { data: { m, s, k: val(k), ask } })
      : exact(`A variable has mean ${m} and standard deviation ${s}. It is as far out as Chebyshev allows: it equals its mean with probability $${T(sub(1, p))}$, and otherwise takes one of two values, equally likely and equally far from the mean. What is the larger of the two?`, add(m, out), [`It moves away from the mean with probability $${T(p)}$, by some distance $d$.`, `The variance is $${T(p)}\\,d^2 = ${s * s}$, so $d = ${T(out)}$.`, `The larger value is $${m} + ${T(out)} = ${T(add(m, out))}$. All the spread comes from rare values at the edge: this is the shape that makes Chebyshev tight.`], { data: { m, s, k: val(k), ask } });
  }],
  [1850, 130, (r) => {
  const m = int(r, 5, 60), s = int(r, 2, 7), k = int(r, 2, 6), d = k * s, t2 = d * d, what = pick(r, ['the waiting time', 'the daily sales', 'the lifetime', 'the queue length', 'the travel time', 'the weekly demand']), b = Q(1, k * k), half = Q(1, 2 * k * k), lin1 = Q(1, k), claim = (B) => `If $X$, ${what}, has mean ${m} and standard deviation ${s}, then $P(X \\ge ${m + d}) \\le ${T(B)}$.`;
  const A = `Let $D = (X - ${m})^2$. Then $D \\ge 0$ and $E[D] = ${s * s}$.`, B = `If $X \\ge ${m + d}$ then $D \\ge ${t2}$, so $P(X \\ge ${m + d}) \\le P(D \\ge ${t2})$.`, C = `The indicator of $\\{D \\ge ${t2}\\}$ is never more than $\\frac{D}{${t2}}$, so $P(D \\ge ${t2}) \\le \\frac{${s * s}}{${t2}} = ${T(b)}$.`;
  return faulty(r, [
    { bad: -1, claim: claim(b), lines: [A, B, C, `Together, $P(X \\ge ${m + d}) \\le ${T(b)}$.`], steps: ['Markov’s inequality applied to the squared deviation: that is all Chebyshev is.', `A sharper one-sided bound, $\\frac{1}{1 + ${k * k}}$, exists, but it needs a different square.`] },
    { bad: 3, claim: claim(half), lines: [A, `$D \\ge ${t2}$ happens exactly when $X \\ge ${m + d}$ or $X \\le ${m - d}$.`, C, `Half of that probability lies on each side, so $P(X \\ge ${m + d}) \\le ${T(half)}$.`], why: 'Nothing says that the distribution is symmetric. All of the outlying mass may be on the upper side.', fix: `Only $${T(b)}$ follows (or $${T(Q(1, 1 + k * k))}$ with more care). A variable equal to ${m + d} with probability $${T(Q(1, 1 + k * k))}$ breaks the claimed bound.` },
    { bad: 2, claim: claim(Q(1, t2)), lines: [A, B, `The indicator of $\\{D \\ge ${t2}\\}$ is never more than $\\frac{D}{${t2}}$, so $P(D \\ge ${t2}) \\le \\frac{1}{${t2}}$.`, `Together, $P(X \\ge ${m + d}) \\le \\frac{1}{${t2}}$.`], why: `The mean of $\\frac{D}{${t2}}$ is $\\frac{${s * s}}{${t2}}$, not $\\frac{1}{${t2}}$. The variance has been left out.`, fix: `The bound is $${T(b)}$.` },
    { bad: 0, claim: claim(lin1), lines: [`Let $D = X - ${m}$. Then $D \\ge 0$ and its average size is ${s}.`, `If $X \\ge ${m + d}$ then $D \\ge ${d}$.`, `The indicator of $\\{D \\ge ${d}\\}$ is never more than $\\frac{D}{${d}}$, so $P(D \\ge ${d}) \\le \\frac{${s}}{${d}} = ${T(lin1)}$.`, `Together, $P(X \\ge ${m + d}) \\le ${T(lin1)}$.`], why: '$X$ can be below its mean, so $D$ can be negative, and its mean is 0. Squaring is what makes the deviation non-negative.', fix: `With $(X - ${m})^2$ the argument works and gives $${T(b)}$.` },
  ], ['An indicator can never be compared with a fraction.', 'The bound holds only when $X$ is normally distributed.', 'The probability of a larger event is smaller, so the inequality points the wrong way.', 'The square of a deviation can be smaller than the deviation itself, so a bound on the square can never say how far $X$ is from its mean.'], { data: { m, s, k } });
  }],
];

const shape = [
  [1550, 100, (r) => {
    const b = int(r, 3, 10), a = int(r, 1, b - 1), p = Q(a, b), d = int(r, 1, 6), lo = int(r, -5, 9), q = sub(1, p), third = mul(p, q, sub(1, mul(2, p)), d ** 3); if (p[1] !== b || 2 * a === b) return null;
    return exact(`$X$ is ${lo + d} with probability $${T(p)}$ and ${lo} otherwise. What is its third central moment $E[(X - \\mu)^3]$?`, third, [`Only the gap ${d} matters, not where it sits. From the mean, the upper value is $${d} \\times ${T(q)}$ up and the lower $${d} \\times ${T(p)}$ down.`, `$${d}^3\\left[${T(p)} \\cdot \\left(${T(q)}\\right)^3 - ${T(q)} \\cdot \\left(${T(p)}\\right)^3\\right] = ${d}^3 \\cdot ${T(p)} \\cdot ${T(q)} \\cdot \\left(${T(q)} - ${T(p)}\\right)$`, `$= ${T(third)}$`, `${val(third) > 0 ? 'Positive: the rare value is the high one, so the long tail points right.' : 'Negative: the rare value is the low one, so the long tail points left.'}`], { data: { p: val(p), lo, hi: lo + d } });
  }],
  [1700, 110, (r) => {
    const sk = Q(nonzero(r, -9, 9), pick(r, [2, 4, 5])), ku = add(int(r, 3, 12), Q(int(r, 0, 3), 4)), a = -int(r, 2, 5), b = nonzero(r, -9, 9), n = pick(r, [4, 9, 16, 25]), rt = Math.sqrt(n); if (val(ku) < val(sk) ** 2 + 1) return null;
    return claims(r, `$X$ has skewness $${T(sk)}$ and kurtosis $${T(ku)}$. $S$ is the sum of ${n} independent copies of $X$. Which statements are true?`, [
      ['skneg', (v) => `$\\operatorname{Skew}(${lin(a, 'X', b)}) = ${v}$`, sub(0, sk), [sk, mul(a, sk)], 'Standardising removes the shift and the size of the factor. Only its sign survives, and a cube keeps signs.'],
      ['kuneg', (v) => `$\\operatorname{Kurt}(${lin(a, 'X', b)}) = ${v}$`, ku, [sub(0, ku), mul(a ** 4, ku)], 'Standardising removes shift and scale, and a fourth power ignores the sign.'],
      ['sksum', (v) => `$\\operatorname{Skew}(S) = ${v}$`, div(sk, rt), [sk, mul(n, sk), div(sk, n)], `Third central moments add, giving a factor ${n}, while $\\sigma^3$ grows by $${n}^{3/2} = ${n * rt}$. So the skewness is divided by ${rt}.`],
      ['kusum', (v) => `The excess kurtosis of $S$ is $${v}$`, div(sub(ku, 3), n), [sub(ku, 3), div(ku, n)], `Fourth powers of a sum: the pairs contribute exactly what a normal would, and what is left over, $${T(sub(ku, 3))}$, is divided by ${n}. Sums lose their shape and approach the bell curve.`],
      ['peak', 'A distribution with larger kurtosis than $X$ must have a sharper peak', false, 'Kurtosis is about rare large deviations. The fourth power hardly notices the middle.'],
      ['floor', '$X$ could not have kurtosis below 1', true, '$E[Z^4] \\ge (E[Z^2])^2 = 1$ for a standardised $Z$, since a variance is never negative.'],
    ], { data: { sk: val(sk), ku: val(ku), a, b, n } });
  }],
  [1850, 120, (r) => {
    const kind = pick(r, ['three', 'mix']), s = int(r, 1, 9);
    if (kind === 'three') { const b = int(r, 4, 60), a = int(r, 1, Math.floor(b / 3)), p = Q(a, b), d = int(r, 1, 30), c = int(r, -9, 20); if (p[1] !== b) return null; const back = r() < 0.5; return back ? exact(`$X$ is $${c - d}$, $${c}$ or $${c + d}$, the outer two equally likely. Its kurtosis is $${T(div(1, p))}$. What is $P(X = ${c})$?`, sub(1, p), [`Let $p$ be the total probability of the outer values. The deviations are 0 or $\\pm ${d}$.`, `Variance $${d * d}p$; fourth central moment $${d ** 4}p$.`, `The kurtosis is $\\frac{${d ** 4}p}{(${d * d}p)^2} = \\frac1p$, so $p = ${T(p)}$ and the middle has $${T(sub(1, p))}$.`, 'The rarer the outer values, the larger the kurtosis: it measures how much of the variance comes from rare events.'], { data: { kind, d, c, back, k: val(div(1, p)) } }) : exact(`$X$ is $${c - d}$ or $${c + d}$ with probability $${T(div(p, 2))}$ each, and otherwise ${c}. What is its kurtosis $E[(X - \\mu)^4] \\div \\sigma^4$?`, div(1, p), [`The mean is ${c} by symmetry, and the deviations are 0 or $\\pm ${d}$.`, `Variance: $${T(p)} \\times ${d * d}$. Fourth moment: $${T(p)} \\times ${d ** 4}$.`, `Ratio: $\\frac{p\\,d^4}{(p\\,d^2)^2} = \\frac1p = ${T(div(1, p))}$. The size ${d} cancels; only the rarity matters.`], { data: { kind, d, c, p: val(p) } }); }
    const b = pick(r, [2, 3, 4, 5, 10, 20]), a = int(r, 1, b - 1), p = Q(a, b), k = int(r, 2, 6), v = add(mul(p, k * k), sub(1, p)), m4 = mul(3, add(mul(p, k ** 4), sub(1, p))), ku = div(m4, mul(v, v)); if (p[1] !== b) return null;
    return exact(`On a share $${T(p)}$ of days a price change is normal with mean 0 and standard deviation ${k * s}; on the other days it is normal with mean 0 and standard deviation ${s}. A normal variable has $E[X^4] = 3\\sigma^4$. What is the kurtosis of the change on a random day?`, ku, [`Work in units of ${s}. Variance: $${T(p)} \\times ${k * k} + ${T(sub(1, p))} = ${T(v)}$.`, `Fourth moment: $3\\left(${T(p)} \\times ${k ** 4} + ${T(sub(1, p))}\\right) = ${T(m4)}$.`, `Kurtosis: $${T(m4)} \\div ${pr(v)}^2 = ${T(ku)}$`, 'Above 3, although every single day is normal. Changing volatility alone makes heavy tails.'], { data: { kind, p: val(p), k, s } }, 99999);
  }],
];

const GS = { sq: ['x^2', 1], inv: ['\\frac{1}{x}', 1], root: ['\\sqrt{x}', -1], log: ['\\ln x', -1], exp: ['e^x', 1], cube: ['x^3', 1], xlogx: ['x \\ln x', 1], line: ['', 0] };
const bowl = [
  [1400, 90, (r) => {
    const a = int(r, 1, 12), b = a + int(r, 2, 14), ids = sample(r, Object.keys(GS), 4), what = `$X$ is ${a} or ${b}, each with probability $\\frac12$, so $E[X] = ${T(Q(a + b, 2))}$.`, items = ids.map((id) => { const [base, up] = GS[id], c = nonzero(r, -5, 5), d = up ? pick(r, [0, nonzero(r, -9, 9)]) : nonzero(r, -9, 9), bend = up * Math.sign(c), g = up ? `${id === 'inv' ? `${c < 0 ? '-' : ''}\\frac{${Math.abs(c)}}{x}` : `${co(c)}${base}`}${d ? ` ${d < 0 ? '-' : '+'} ${co(Math.abs(d))}x` : ''}` : lin(d, 'x', c), sign = pick(r, ['<', '>']), ok = (sign === '<' && bend > 0) || (sign === '>' && bend < 0); return [`$g(E[X]) ${sign} E[g(X)]$ for $g(x) = ${g}$`, ok, bend === 0 ? 'The graph is a straight line, so the two are equal.' : `${d ? 'The straight-line term changes both sides equally. ' : ''}The graph bends ${bend > 0 ? 'upward (convex), so its chords lie above it: the average height is larger' : 'downward (concave), so its chords lie below it: the average height is smaller'}.`, [id, sign, c, d]]; });
    return truths(r, `${what} Which are true?`, items, { data: { a, b, items: items.map((x) => x[3]) } });
  }],
  [1700, 110, (r) => {
    const v = pick(r, [[20, 60], [30, 60], [40, 60], [60, 90], [12, 60], [10, 90], [20, 80], [30, 90], [40, 120], [60, 120], [15, 60], [24, 120], [45, 90], [36, 60], [70, 105], [80, 120], [56, 84], [48, 80], [18, 90], [21, 28]]), [x, y] = r() < 0.5 ? v : [v[1], v[0]], p = chance(r, [2, 3, 4, 5]), D = int(r, 1, 6) * 60, inv = add(mul(p, Q(D, x)), mul(sub(1, p), Q(D, y))), ms = add(mul(p, x), mul(sub(1, p), y)), wrong = div(D, ms), extra = sub(inv, wrong), mode = pick(r, [['A van', 'km'], ['A train', 'km'], ['A ferry', 'miles'], ['A cyclist', 'km']]); if (mode[0] === 'A cyclist' && Math.max(x, y) > 60) return null;
    return exact(`${mode[0]} covers ${D} ${mode[1]} at one speed for the whole trip: ${x} ${mode[1]} an hour with probability $${T(p)}$, otherwise ${y}. How many hours longer is the average trip than a trip at the average speed?`, extra, [`Average time: $${T(p)} \\times \\frac{${D}}{${x}} + ${T(sub(1, p))} \\times \\frac{${D}}{${y}} = ${T(inv)}$ hours.`, `Average speed: $${T(p)} \\times ${x} + ${T(sub(1, p))} \\times ${y} = ${T(ms)}$, which would take $${T(wrong)}$ hours.`, `The difference is $${T(extra)}$.`, `It is always positive, because $\\frac{1}{x}$ bends upward: $E\\left[\\frac1X\\right] > \\frac{1}{E[X]}$ unless the speed is fixed. Slow days cost more than fast days save.`], { data: { x, y, p: val(p), D } }, 99999);
  }],
  [1800, 120, (r) => {
    const m = int(r, 1, 9), s2 = int(r, 1, 30), c = int(r, 2, 6), kind = pick(r, ['x^4', 'x^3', '1/x', 'x^2']), nm = pick(r, ['X', 'Y', 'W', 'V']), low = pick(r, ['cost', 'energy', 'damage', 'loss', 'drag']);
    const G = { 'x^4': [`${c}x^4`, c * m ** 4, `${4 * c * m ** 3}`, 'every real $x$', ''], 'x^3': [`${c}x^3`, c * m ** 3, `${3 * c * m * m}`, 'every $x \\ge 0$', 'non-negative and '], '1/x': [`\\frac{${c * m * m}}{x}`, c * m, `${-c}`, 'every $x > 0$', 'positive and '], 'x^2': [`${c}x^2`, c * m * m, `${2 * c * m}`, 'every real $x$', ''] }[kind];
    return proof(`The ${low} is $g(${nm}) = ${G[0].replace('x', nm)}$, where $${nm}$ is ${G[4]}random with mean ${m} and variance ${s2}. Then the average ${low} is more than ${G[1]}.`, [
      `$g$ bends upward, so its graph lies above each of its tangent lines.`,
      `Take the tangent at $x = ${m}$, where $g(${m}) = ${G[1]}$ and $g'(${m}) = ${G[2]}$.`,
      `So $g(x) \\ge ${G[1]} ${Number(G[2]) < 0 ? '-' : '+'} ${Math.abs(Number(G[2]))}(x - ${m})$ for ${G[3]}, with equality only at $x = ${m}$.`,
      `Put $x = ${nm}$ and average both sides. The last term averages to 0, because $E[${nm}] = ${m}$: this gives $E[g(${nm})] \\ge ${G[1]}$.`,
      `Since the variance is ${s2} and not 0, $${nm}$ is not always ${m}, so the inequality is strict.`,
    ], ['Tangent first, then the average: the slope term disappears exactly because the tangent was taken at the mean.', 'This proves Jensen’s inequality without knowing the distribution.'], { needs: [[], [], [0, 1], [2], [3]], data: { m, s2, c, kind, g: G[1] } });
  }],
];

export default [
  S('spread-rules', 'What spread does and does not feel', rules, 9),
  S('standard-units', 'Standard units and pooled groups', units),
  S('spread-of-sums', 'The spread of a sum', adding, '9.1'),
  S('root-n', 'How far averaging helps', rootN, '9.2'),
  S('chebyshev-sharp', 'The leash on a deviation', leash),
  S('skew-and-tails', 'Skewness and heavy tails', shape),
  S('jensen-gap', 'Averages through a curve', bowl, '9.3'),
];
