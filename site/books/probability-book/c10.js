// Chapter 10, second pass: reading densities, distribution functions with jumps, uniform variables, integrals for the mean,
// drawing from any distribution, and what "at random" leaves unsaid.
import { int, pick, sample, shuffle, gcd, fact, round } from '../kit.js';
import { Q, T, val, add, mul, sub, div, pow, sum, num, dp, nums, exact, choice, split, claims, truths, proof, faulty, S, co, pr, red, inUnit } from './tools.js';

const HALF = Q(1, 2), between = (a, b) => `${a} \\le x \\le ${b}`;

const reading = [
  [1200, 80, (r) => {
    const n = pick(r, [10, 12, 20]), ps = split(r, n, 3), u = pick(r, [1, 1, Q(1, 2), Q(1, 4), Q(1, 5), Q(1, 10)]), cuts = [0, ...split(r, int(r, 6, 12), 3)].map((_, i, a) => a.slice(0, i + 1).reduce((x, y) => x + y)).map((k) => mul(k, u)); if (ps.some((p) => p < 2)) return null;
    const P = ps.map((p) => Q(p, n)), h = P.map((p, i) => div(p, sub(cuts[i + 1], cuts[i]))), i = int(r, 0, 2), k = int(r, 0, 1), mid = mul(HALF, add(cuts[i], cuts[i + 1])), half = mul(HALF, P[i]), ratio = div(h[k], h[k + 1]), m1 = mul(HALF, add(cuts[k], cuts[k + 1])), m2 = mul(HALF, add(cuts[k + 1], cuts[k + 2])), far = add(cuts[2], mul(HALF, sub(cuts[3], cuts[2])));
    const p = claims(r, '$X$ has the density in the table, and density 0 elsewhere. Which statements are true?', [
      ['point', (v) => `$P(X = ${T(mid)}) = ${v}$`, 0, inUnit([h[i]]), `One point has no width, so there is no area above it. The height $${T(h[i])}$ is chance per unit of length.`],
      ['piece', (v) => `$P(${T(cuts[i])} < X \\le ${T(mid)}) = ${v}$`, half, inUnit([h[i], P[i]]), `Area is height times width: $${T(h[i])} \\times ${T(sub(mid, cuts[i]))} = ${T(half)}$.`],
      ['ratio', (v) => `$X$ is $${v}$ times as likely to fall within a tiny distance of $${T(m1)}$ as within the same distance of $${T(m2)}$`, ratio, [div(P[k], P[k + 1])], `Equal tiny widths, so the areas compare as the heights do: $${T(h[k])} \\div ${pr(h[k + 1])} = ${T(ratio)}$.`],
      ['open', `$P(X > ${T(cuts[2])}) = P(X \\ge ${T(cuts[2])})$`, true, `They differ by $P(X = ${T(cuts[2])})$, which is 0.`],
      ['tail', (v) => `$P(X \\ge ${T(far)}) = ${v}$`, mul(HALF, P[2]), inUnit([sub(1, h[2]), h[2], P[2]]), `The area to the right is $${T(h[2])} \\times ${T(sub(cuts[3], far))} = ${T(mul(HALF, P[2]))}$.`],
    ], { data: { cuts: cuts.map(val), h: h.map(val), mid: val(mid), i, m1: val(m1), m2: val(m2), far: val(far) } });
    return p && { ...p, show: { table: { head: p.show.table.head, rows: p.show.table.rows } }, ask: p.ask.replace('has the density in the table, and density 0 elsewhere', `has density ${h.map((x, j) => `$${T(x)}$ ${j ? '' : 'at every point '}of $(${T(cuts[j])}, ${T(cuts[j + 1])})$`).join(', ')}, and 0 elsewhere`) };
  }],
  [1500, 100, (r) => {
    const a = int(r, 1, 9), b = int(r, 2, 9), k = int(r, 2, 7), n = int(r, 2, 6), big = k + int(r, 1, 6), odd = pick(r, [3, 5, 7]), even = pick(r, [2, 4, 6]);
    const all = [
      ['pow', `$x^{${n}}$ on $[0, ${b}]$`, true, 'It is never negative and its area is finite.', [n, 0, b]],
      ['drop', `$${big} - x$ on $[0, ${k}]$`, true, `It stays positive up to $x = ${k}$ and its area is finite.`, [big, 0, k]],
      ['drop', `$${k} - x$ on $[0, ${big}]$`, false, `It is positive before $x = ${k}$ and negative after. No $c$ makes both parts non-negative.`, [k, 0, big]],
      ['inv', `$\\frac{1}{x}$ on $[${a}, \\infty)$`, false, 'Its area grows like $\\ln x$ without limit. No $c$ brings an infinite area down to 1.', [1, a, Infinity]],
      ['inv', `$\\frac{1}{x^{${n}}}$ on $[${a}, \\infty)$`, true, `The tail falls fast enough: the area is $\\frac{1}{${n - 1} \\cdot ${a}^{${n - 1}}}$.`, [n, a, Infinity]],
      ['inv', `$\\frac{1}{\\sqrt{x}}$ on $(0, ${b}]$`, true, `It has no greatest height near 0, but its area is $2\\sqrt{${b}}$. A density may be unbounded.`, [0.5, 0, b]],
      ['inv', `$\\frac{1}{\\sqrt{x}}$ on $[${a}, \\infty)$`, false, 'It falls towards 0, but too slowly: the area grows like $2\\sqrt x$ without limit.', [0.5, a, Infinity]],
      ['inv', `$\\frac{1}{x}$ on $(0, ${b}]$`, false, 'Near 0 the area is infinite.', [1, 0, b]],
      ['exp', `$e^{-${k}x}$ on $[0, \\infty)$`, true, `Its area is $\\frac{1}{${k}}$.`, [k, 0, Infinity]],
      ['exp', `$e^{-${k}x}$ on all of $\\mathbb R$`, false, 'It grows without limit to the left, so the area is infinite.', [k, -Infinity, Infinity]],
      ['pow', `$x^{${odd}}$ on $[-${b}, ${b}]$`, false, 'It is negative on the left half. The two halves cancel to area 0, which no $c$ can turn into 1.', [odd, -b, b]],
      ['pow', `$x^{${even}}$ on $[-${b}, ${b}]$`, true, 'An even power is never negative, and the area is finite.', [even, -b, b]],
      ['pow', `$x^{${odd}}$ on $[-${b}, 0]$`, true, 'It is negative throughout, and a negative $c$ turns it the right way up.', [odd, -b, 0]],
    ], it = sample(r, all, 4);
    return truths(r, 'Which of these become a density after multiplying by a suitable constant $c$?', it.map((x) => x.slice(1, 4)), { head: 'Function', yes: 'works', no: 'does not work', data: { cases: it.map((x) => [x[0], ...x[4].map((v) => (Number.isFinite(v) ? v : v > 0 ? 'inf' : '-inf'))]) } });
  }],
  [1700, 100, (r) => {
    const [k, s, from, to, what] = pick(r, [[60, 0, 'hours', 'minutes', 'A repair time'], [100, 0, 'metres', 'centimetres', 'A jump'], [Q(9, 5), 32, 'degrees Celsius', 'degrees Fahrenheit', 'A noon temperature'], [1000, 0, 'kilograms', 'grams', 'A catch'], [7, 0, 'weeks', 'days', 'A delivery time'], [24, 0, 'days', 'hours', 'A voyage'], [12, 0, 'years', 'months', 'A lease'], [16, 0, 'pounds', 'ounces', 'A parcel'], [Q(1, 60), 0, 'seconds', 'minutes', 'A call']]);
    const n = pick(r, [1, 2, 3]), b = int(r, 2, 12) * (from === 'degrees Celsius' ? 5 : 1), x0 = int(r, 1, b - 1), f = Q((n + 1) * x0 ** n, b ** (n + 1)), y0 = add(mul(k, x0), s), g = div(f, k), F = `\\frac{${n + 1}x${n > 1 ? `^${n}` : ''}}{${b ** (n + 1)}}`;
    return exact(`${what} in ${from} is $X$, with density $${F}$ for $0 \\le x \\le ${b}$. The same quantity in ${to} is $Y = ${co(T(k))}X${s ? ` + ${s}` : ''}$. What is the density of $Y$ at $${T(y0)}$?`, g, [`$Y = ${T(y0)}$ is $X = ${x0}$, where the density of $X$ is $${T(f)}$ per unit of $X$.`, `A short stretch of width $w$ on the $X$ scale becomes one of width $${T(k)}w$ on the $Y$ scale, holding the same probability.`, `Same area on a base $${T(k)}$ times as wide: divide the height by $${T(k)}$, giving $${T(g)}$.`, 'A probability has no units. A density does: it is probability per unit.'], { data: { k: val(k), s, n, b, y0: val(y0) } }, 1e6);
  }],
];

const ramps = [
  [1350, 90, (r) => {
    const a = int(r, 0, 5), w = int(r, 2, 6), b = a + w, m = int(r, 1, 3), j1 = int(r, 1, 6), j2 = int(r, 1, 6), n = j1 + m * w + j2, lo = int(r, a, b - 1), hi = int(r, lo + 1, b), at = (x) => (x < a ? 0 : x >= b ? n : j1 + m * (x - a)), inc = lo > a ? int(r, a + 1, lo) : null, c = j1 - m * a;
    const p = claims(r, `$X$ has distribution function $F(x) = 0$ for $x < ${a}$, $F(x) = \\frac{${co(m)}x${c ? ` ${c < 0 ? '-' : '+'} ${Math.abs(c)}` : ''}}{${n}}$ for $${a} \\le x < ${b}$, and $F(x) = 1$ for $x \\ge ${b}$. Which statements are true?`, [
      ['pa', (v) => `$P(X = ${a}) = ${v}$`, Q(j1, n), [0], `$F$ jumps from 0 to $${T(Q(j1, n))}$ at ${a}. The height of a jump is the probability of that point.`],
      ['pb', (v) => `$P(X = ${b}) = ${v}$`, Q(j2, n), [0, 1], `Just before ${b}, $F$ has reached $${T(Q(n - j2, n))}$. The jump to 1 is $${T(Q(j2, n))}$.`],
      ['half', (v) => `$P(${lo} < X \\le ${hi}) = ${v}$`, Q(at(hi) - at(lo), n), [Q(m * (hi - lo), n), Q(m * (hi - lo) + (lo === a ? j1 : 0), n)], `$F(${hi}) - F(${lo}) = ${T(Q(at(hi) - at(lo), n))}$${hi === b ? `, which includes the jump at ${b}` : lo === a ? `, which leaves out the jump at ${a}` : ''}.`],
      ['closed', (v) => `$P(${a} \\le X < ${b}) = ${v}$`, Q(j1 + m * w, n), [Q(m * w, n), 1], `Everything but the jump at ${b}: $1 - ${T(Q(j2, n))}$. The jump at ${a} counts.`],
      ['inner', (v) => `$P(${a} < X < ${b}) = ${v}$`, Q(m * w, n), [Q(j1 + m * w, n), 1], `Take both jumps away: $1 - ${T(Q(j1, n))} - ${T(Q(j2, n))} = ${T(Q(m * w, n))}$.`],
      inc && ['nojump', `$P(X \\le ${inc}) = P(X < ${inc})$`, true, `$F$ has no jump at ${inc}, so that point has probability 0.`],
      ['dens', '$X$ has a density', false, 'An area over a single point is always 0, so no density can produce the jumps.'],
    ], { data: { a, b, m, j1, j2, n, lo, hi } });
    return p;
  }],
  [1550, 90],
  [1750, 140, (r) => {
    const L = int(r, 5, 20), d = int(r, 1, L - 3), m = int(r, 1, L - d - 1), p = Q(int(r, 1, 9), 10), topP = mul(p, Q(L - d - m, L)), part = mul(p, Q(m * m, 2 * L)), mean = add(part, mul(topP, m)), pay = mul(p, Q(L - d, L)), given = r() < 0.4, ans = given ? div(mean, pay) : mean, U = pick(r, ['thousand pounds', 'hundred pounds']);
    return exact(`In any one year a policy has a claim with probability $${T(p)}$. The loss is then uniform on $[0, ${L}]$, in ${U}. The insurer pays the part above ${d}, but never more than ${m}. What is the mean payment ${given ? 'in the years when something is paid' : 'in a year'}, in ${U}?`, ans, [`The payment is 0 for losses up to ${d}, rises from 0 to ${m} for losses from ${d} to ${d + m}, and is exactly ${m} beyond that. It has two jumps and a smooth part.`, `Smooth part: probability $${T(p)} \\times \\frac{${m}}{${L}}$, average payment $\\frac{${m}}{2}$. It adds $${T(part)}$.`, `Jump at ${m}: probability $${T(topP)}$. It adds $${T(mul(topP, m))}$.`, `Mean in a year: $${T(mean)}$`, ...(given ? [`Something is paid with probability $${T(pay)}$, so divide by that: $${T(ans)}$.`] : ['The jump at 0 adds nothing to the mean, however likely it is.'])], { data: { L, d, m, p: val(p), given } });
  }],
];

const even = [
  [1300, 80],
  [1500, 100, (r) => {
    const a = int(r, 0, 8), w = 2 * int(r, 3, 10), b = a + w, c = a + int(r, 1, w - 4), t = int(r, 1, b - c - 1), e = int(r, 1, 6), V = Q(w * w, 12);
    return claims(r, `$X$ is uniform on $[${a}, ${b}]$. Which statements are true?`, [
      ['var', (v) => `$\\operatorname{Var}(X) = ${v}$`, V, [Q(w * w, 4), Q(w, 12)], `Width squared over 12: $\\frac{${w}^2}{12} = ${T(V)}$.`],
      ['later', (v) => `$P(X > ${c + t} \\mid X > ${c}) = ${v}$`, Q(b - c - t, b - c), [Q(w - t, w)], `Given $X > ${c}$, it is uniform on what is left, $(${c}, ${b}]$: $${T(Q(b - c - t, b - c))}$. So it is not memoryless; the end gets nearer.`],
      ['cond', (v) => `$E[X \\mid X > ${c}] = ${v}$`, Q(b + c, 2), [Q(a + b, 2), add(c, Q(w, 2))], `Given $X > ${c}$, it is uniform on $(${c}, ${b}]$, with the middle at $${T(Q(b + c, 2))}$.`],
      ['sq', (v) => `$E[X^2] = ${v}$`, add(V, Q((a + b) ** 2, 4)), [Q((a + b) ** 2, 4)], `$\\operatorname{Var}(X) + (E[X])^2 = ${T(V)} + ${T(Q((a + b) ** 2, 4))} = ${T(add(V, Q((a + b) ** 2, 4)))}$`],
      ['scale', `$${e + 1}X - ${e}$ is uniform`, true, `Stretching and shifting keeps a flat density flat, on $[${(e + 1) * a - e}, ${(e + 1) * b - e}]$.`],
      ['square', '$X^2$ is uniform', false, `Squaring stretches the upper part more. For instance $P(X^2 \\le ${((a + b) / 2) ** 2}) = \\frac12$, but ${((a + b) / 2) ** 2} is not half way from ${a * a} to ${b * b}.`],
    ], { data: { a, b, c, t, e } });
  }],
  [1650, 110, (r) => {
    if (r() < 0.4) { const n = pick(r, [12, 27, 48, 75, 108, 147, 192, 243, 300, 3, 432, 507]), k = Math.sqrt(n / 12), u = pick(r, [1, 10, 100, 5, 50, 2, 20, 0.1, 0.5, 0.01, 0.2, 25, 0.05, 4]), [w, un] = pick(r, [['prices', 'pence'], ['volumes', 'litres'], ['angles', 'degrees'], ['weights', 'grams'], ['times', 'seconds'], ['distances', 'metres'], ['doses', 'milligrams']]); const x = round(k * u, 6); return num(`Each of ${n} ${w} is rounded to the nearest ${u} ${un}, and the rounded values are added. Take the rounding errors as independent and uniform. What is the standard deviation of the error in the total, in ${un}?`, x, [`One error is uniform on an interval of width ${u}, with variance $\\frac{${u}^2}{12}$.`, `Independent variances add: $\\frac{${n} \\times ${u}^2}{12}$.`, `The square root is ${x}.`, `The worst case would be ${round((n * u) / 2, 4)}, but errors of both signs mostly cancel.`], { data: { kind: 'sum', n, u } }); }
    const R = int(r, 1, 60) * pick(r, [1, 5, 10]), s = pick(r, [0.001, 0.002, 0.003, 0.004, 0.005, 0.01, 0.02, 0.03, 0.04, 0.05, 0.1]), v = pick(r, ['volts', 'degrees', 'metres', 'grams']); let b = 1; while (R / 2 ** b / Math.sqrt(12) > s) b++; if (b < 3 || Math.abs(R / 2 ** b / Math.sqrt(12) / s - 1) < 0.02) return null;
    return num(`A converter splits a range of ${R} ${v} into $2^b$ equal steps and rounds each reading to the middle of its step. Take the error as uniform over a step. What is the smallest $b$ for which the error has standard deviation at most ${s} ${v}?`, b, [`A step has width $\\frac{${R}}{2^b}$, so the error has standard deviation $\\frac{${R}}{2^b\\sqrt{12}}$.`, `So $2^b \\ge \\frac{${R}}{${s}\\sqrt{12}} \\approx ${round(R / s / Math.sqrt(12), 1)}$, and $b = ${b}$.`, 'Each extra bit halves the error.'], { data: { kind: 'bits', R, s } });
  }],
];

const integrals = [
  [1400, 100, (r) => {
    const n = int(r, 1, 5), b = int(r, 1, 8), m = Q((n + 1) * b, n + 2), m2 = Q((n + 1) * b * b, n + 3), v = sub(m2, mul(m, m)), k = int(r, 2, 4), P = Q(1, k ** (n + 1)), f = `${b === 1 ? n + 1 : `\\frac{${n + 1}}{${b ** (n + 1)}}`}x${n > 1 ? `^{${n}}` : ''}`;
    return claims(r, `$X$ has density $${f}$ on $[0, ${b}]$ and 0 elsewhere. Which statements are true?`, [
      ['mean', (t) => `$E[X] = ${t}$`, m, [Q(b, 2), Q((n + 1) * b, n + 3)], `$\\int_0^{${b}} x f(x)\\,dx = ${T(m)}$. It lies right of the middle because the density rises.`],
      ['second', (t) => `$E[X^2] = ${t}$`, m2, [mul(m, m)], `$\\int_0^{${b}} x^2 f(x)\\,dx = ${T(m2)}$. It is not the square of the mean.`],
      ['var', (t) => `$\\operatorname{Var}(X) = ${t}$`, v, [m2, Q(b * b, 12)], `$E[X^2] - (E[X])^2 = ${T(m2)} - ${T(mul(m, m))} = ${T(v)}$`],
      ['low', (t) => `$P(X \\le ${T(Q(b, k))}) = ${t}$`, P, [Q(1, k), Q(1, k ** n)], `$F(x) = \\left(\\frac{x}{${b}}\\right)^{${n + 1}}$, so this is $\\left(\\frac{1}{${k}}\\right)^{${n + 1}} = ${T(P)}$.`],
      ['med', '$E[X]$ is less than the median', true, `The median is $${b} \\times 2^{-1/${n + 1}} \\approx ${round(b * 0.5 ** (1 / (n + 1)), 3)}$, and the mean is about ${round(val(m), 3)}. The thin tail on the left pulls the mean down further.`],
      ['medhi', '$P(X \\le E[X])$ is less than $\\frac{1}{2}$', true, `It is $\\left(\\frac{${n + 1}}{${n + 2}}\\right)^{${n + 1}} \\approx ${round(((n + 1) / (n + 2)) ** (n + 1), 3)}$. The mean is a balance point, not an equal split of the area.`],
    ].filter((c) => c[0] !== 'medhi' || r() < 0.5), { data: { n, b, k } });
  }],
  [1600, 110, (r) => {
    const m = int(r, 1, 15), v = int(r, 1, 20), c = pick(r, [0, 0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]); if (c === m) return null; const d = m - c, sq = c ? `(x - ${c})^2` : 'x^2', dd = `${d < 0 ? '-' : '+'} ${co(2 * Math.abs(d))}`;
    return proof(`$X$ has density $f$, mean ${m} and variance ${v}. Then $\\int_{-\\infty}^{\\infty} ${sq} f(x)\\,dx = ${v + d * d}$.`, [
      `${c ? `$x - ${c} = (x - ${m}) ${d < 0 ? '-' : '+'} ${Math.abs(d)}$` : `$x = (x - ${m}) + ${m}$`}, so $${sq} = (x - ${m})^2 ${dd === '+ ' ? '+ ' : dd}(x - ${m}) + ${d * d}$.`,
      'Multiply by $f(x)$ and integrate. The integral is linear, so it splits into three integrals, with the constants outside.',
      `The first integral, of $(x - ${m})^2 f(x)$, is the variance, ${v}.`,
      `The second is a multiple of $\\int (x - ${m}) f(x)\\,dx = \\int x f(x)\\,dx - ${m}\\int f(x)\\,dx = ${m} - ${m} = 0$.`,
      `The third is $${d * d}\\int f(x)\\,dx = ${d * d}$, since the total area is 1. Adding the three gives ${v + d * d}.`,
    ], ['Only two facts are used: integrals are linear, and $\\int f = 1$. That is why every rule for discrete spread carries over unchanged.', c ? `The mean square distance is least from the mean itself; from ${c} it is ${d * d} more.` : 'This is $E[X^2] = \\operatorname{Var}(X) + (E[X])^2$.'], { needs: [[], [0], [1], [1], [2, 3]], data: { m, v, c, total: v + d * d } });
  }],
  [1800, 130, (r) => {
    const n = int(r, 1, 5), b = int(r, 2, 15), what = pick(r, ['A bearing’s life in months', 'A queue time in minutes', 'A battery’s life in hours', 'A wall’s crack depth in centimetres', 'A drought in weeks']), m = Q(b, n + 1), m2 = Q(2 * b * b, (n + 1) * (n + 2)), v = sub(m2, mul(m, m)), kind = pick(r, ['mean', 'var', 'mix']);
    if (kind === 'mean') { const s = int(r, 1, b - 1), rest = Q(b - s, n + 1); return exact(`${what}, $X$, satisfies $P(X > x) = \\left(1 - \\frac{x}{${b}}\\right)^{${n}}$ for $0 \\le x \\le ${b}$. Given $X > ${s}$, what is the mean of $X - ${s}$, the part still to come?`.replace('^{1}', ''), rest, [`For a quantity that is never negative, the mean is the area under its tail curve.`, `Given $X > ${s}$, the tail of the rest is $\\frac{P(X > ${s} + t)}{P(X > ${s})} = \\left(1 - \\frac{t}{${b - s}}\\right)^{${n}}$.`.replace('^{1}', ''), `Its area from 0 to ${b - s} is $\\frac{${b - s}}{${n + 1}}$${gcd(b - s, n + 1) > 1 ? `, that is $${T(rest)}$` : ''}.`, 'This one ages: the longer it has lasted, the less is left.'], { data: { kind, n, b, s } }); }
    if (kind === 'var') return exact(`${what}, $X$, satisfies $P(X > x) = \\left(1 - \\frac{x}{${b}}\\right)^{${n}}$ for $0 \\le x \\le ${b}$. What is the variance of $X$?`.replace('^{1}', ''), v, [`Mean: the area under the tail curve, $\\int_0^{${b}} P(X > x)\\,dx = ${T(m)}$.`, `In the same way $E[X^2] = \\int_0^{${b}} 2x\\,P(X > x)\\,dx = ${T(m2)}$.`, `Variance: $${T(m2)} - ${T(mul(m, m))} = ${T(v)}$`, 'The density was never needed.'], { data: { kind, n, b } });
    const p = Q(int(r, 1, 4), 5), b2 = b + int(r, 1, 9), M = add(mul(p, m), mul(sub(1, p), Q(b2, 2)));
    return exact(`${what}, $X$, is never negative. $P(X > x)$ is $${T(p)}\\left(1 - \\frac{x}{${b}}\\right)^{${n}} + ${T(sub(1, p))}\\left(1 - \\frac{x}{${b2}}\\right)$ up to $x = ${b}$, then $${T(sub(1, p))}\\left(1 - \\frac{x}{${b2}}\\right)$ up to ${b2}, then 0. What is its mean?`.replace('^{1}', ''), M, ['For a quantity that is never negative, the mean is the area under its tail curve.', `First term: $${T(p)} \\times \\frac{${b}}{${n + 1}}$, taken up to ${b}. Second: $${T(sub(1, p))} \\times \\frac{${b2}}{2}$, taken up to ${b2}.`, `Total: $${T(M)}$`, 'It is a mixture of two lifetimes, and its mean is the same mixture of their means.'], { data: { kind, n, b, b2, p: val(p) } });
  }],
];

const draws = [
  [1450, 90, (r) => {
    const kind = pick(r, ['power', 'expo', 'expo', 'flat', 'flat', 'pareto', 'fall']), b = int(r, 2, 40), n = int(r, 2, 9), a = int(r, 1, 20); let F, right, wrong, why;
    const root = (x, k) => (k === 2 ? `\\sqrt{${x}}` : `\\sqrt[${k}]{${x}}`);
    if (kind === 'power') { F = `F(x) = \\left(\\frac{x}{${b}}\\right)^{${n}}$ for $0 \\le x \\le ${b}`; right = [`${b}${root('U', n)}`, 'x']; wrong = [[`${b}U^{${n}}`, 'pow'], [`\\left(\\frac{U}{${b}}\\right)^{${n}}`, 'F'], [`${root(`${b}U`, n)}`, 'in'], [`${b}(1 - U)^{${n}}`, 'pow1']]; why = `Solve $\\left(\\frac{x}{${b}}\\right)^{${n}} = u$: $x = ${b}${root('u', n)}$.`; }
    if (kind === 'expo') { F = `F(x) = 1 - e^{-${b}(x - ${a})}$ for $x \\ge ${a}`; right = [`${a} - \\frac{1}{${b}}\\ln(1 - U)`, 'x']; wrong = [[`${a} - ${b}\\ln(1 - U)`, 'scale'], [`1 - e^{-${b}(U - ${a})}`, 'F'], [`${a} + ${b}e^{-${b}U}`, 'f'], [`${a} - \\ln\\left(1 - \\frac{U}{${b}}\\right)`, 'in']]; why = `Solve $1 - e^{-${b}(x - ${a})} = u$: $e^{-${b}(x - ${a})} = 1 - u$, so $x = ${a} - \\frac{1}{${b}}\\ln(1 - u)$.`; }
    if (kind === 'flat') { F = `F(x) = \\frac{x - ${a}}{${b}}$ for $${a} \\le x \\le ${a + b}`; right = [`${a} + ${b}U`, 'x']; wrong = [[`\\frac{U - ${a}}{${b}}`, 'F'], [`${a} + ${a + b}U`, 'end'], [`${a + b}U`, 'none'], [`${b} + ${a}U`, 'swap']]; if (a === b) return null; why = `Solve $\\frac{x - ${a}}{${b}} = u$: $x = ${a} + ${b}u$.`; }
    if (kind === 'pareto') { F = `F(x) = 1 - \\left(\\frac{${b}}{x}\\right)^{${n}}$ for $x \\ge ${b}`; right = [`\\frac{${b}}{${root('1 - U', n)}}`, 'x']; wrong = [[`${b}${root('1 - U', n)}`, 'up'], [`1 - \\left(\\frac{${b}}{U}\\right)^{${n}}`, 'F'], [`\\frac{${b}}{(1 - U)^{${n}}}`, 'pow'], [`\\frac{${b}}{1 - ${root('U', n)}}`, 'in']]; why = `Solve $1 - \\left(\\frac{${b}}{x}\\right)^{${n}} = u$: $\\frac{${b}}{x} = ${root('1 - u', n)}$.`; }
    if (kind === 'fall') { F = `F(x) = 1 - \\left(1 - \\frac{x}{${b}}\\right)^{${n}}$ for $0 \\le x \\le ${b}`; right = [`${b}\\left(1 - ${root('1 - U', n)}\\right)`, 'x']; wrong = [[`${b}${root('U', n)}`, 'up'], [`${b}\\left(1 - (1 - U)^{${n}}\\right)`, 'pow'], [`${b}${root('1 - U', n)}`, 'flip'], [`1 - ${b}${root('1 - U', n)}`, 'in']]; why = `Solve $1 - \\left(1 - \\frac{x}{${b}}\\right)^{${n}} = u$: $1 - \\frac{x}{${b}} = ${root('1 - u', n)}$.`; }
    const w = sample(r, wrong, 3), keys = Object.fromEntries([right, ...w].map(([t, k]) => [`$${t}$`, k]));
    return choice(r, `$U$ is uniform on $(0, 1)$. Which formula gives a variable with distribution function $${F}$?`, `$${right[0]}$`, w.map((x) => `$${x[0]}$`), ['Set $F(x) = u$ and solve for $x$. That is $X = F^{-1}(U)$.', why, 'Then $P(X \\le x) = P(U \\le F(x)) = F(x)$, because $U$ is uniform.'], { data: { kind, a, b, n, keys } });
  }],
  [1600, 110, (r) => {
    const a = int(r, 0, 12), b = int(r, 2, 15), n = int(r, 2, 7), way = r() < 0.5, x = a ? `(x - ${a})` : 'x', fr = a ? `\\frac{x - ${a}}{${b}}` : `\\frac{x}{${b}}`, Fr = fr.replace('{x', '{X'), plus = a ? `${a} + ` : '', root = n === 2 ? '\\sqrt{U}' : `\\sqrt[${n}]{U}`;
    return way ? proof(`$U$ is uniform on $(0, 1)$ and $X = ${plus}${b}${root}$. Then $X$ has density $\\frac{${n}${x}^{${n - 1}}}{${b}^{${n}}}$ on $(${a}, ${a + b})$.`.replace('^{1}', ''), [
      `Fix $x$ between ${a} and ${a + b}. We need $P(X \\le x)$, which is $P(${plus}${b}${root} \\le x)$.`,
      `${a ? `Subtracting ${a}, dividing by ${b} and raising to the power ${n} all` : `Dividing by ${b} and raising to the power ${n} both`} keep the order, so this event is the same as $U \\le \\left(${fr}\\right)^{${n}}$.`,
      `That bound lies between 0 and 1, and $P(U \\le u) = u$ there, so $P(X \\le x) = \\left(${fr}\\right)^{${n}}$.`,
      `Differentiate the distribution function: the density is $\\frac{${n}${x}^{${n - 1}}}{${b}^{${n}}}$.`.replace('^{1}', ''),
    ], ['Work with the distribution function first. Densities are found from it by taking the slope, not by substituting into the density of $U$.'], { data: { way, b, n } })
      : proof(`$X$ has distribution function $F(x) = \\left(${fr}\\right)^{${n}}$ on $[${a}, ${a + b}]$. Then $W = F(X)$ is uniform on $(0, 1)$.`, [
        `Fix $w$ between 0 and 1. The event $W \\le w$ says $\\left(${Fr}\\right)^{${n}} \\le w$.`,
        `$F$ is increasing, so it can be undone without changing the order: the event is $X \\le ${plus}${b}w^{1/${n}}$.`,
        `Its probability is $F(${plus}${b}w^{1/${n}})$, by the definition of $F$.`,
        `Substituting, this is $(w^{1/${n}})^{${n}} = w$.`,
        'So $P(W \\le w) = w$ for every $w$ in $(0, 1)$, which is what uniform means.',
      ], ['Nothing special about this $F$ was used: any continuous distribution is flattened by its own distribution function.', '$F(X)$ is the rank of $X$ as a share of the population, and every rank is equally likely.'], { data: { way, b, n } });
  }],
  [1800, 110, (r) => {
    const kind = pick(r, ['mix', 'max', 'min', 'sq', 'gap']), a = int(r, 1, 7), c = int(r, 1, 7), n = int(r, 2, 40), what = pick(r, ['A patient’s blood pressure', 'A runner’s time', 'A river’s yearly peak', 'A house price', 'A film’s length', 'A star’s brightness']), start = `${what} $X$ has a continuous, increasing distribution function $F$, which you are not told.`;
    if (kind === 'mix') { const v = Q(fact(a) * fact(c), fact(a + c + 1)); return exact(`${start} What is $E\\left[F(X)^{${a}}(1 - F(X))^{${c}}\\right]$?`.replaceAll('^{1}', ''), v, ['$F(X)$ is uniform on $(0, 1)$, whatever $F$ is. Call it $U$.', `So this is $\\int_0^1 u^{${a}}(1 - u)^{${c}}\\,du = \\frac{${a}!\\,${c}!}{${a + c + 1}!}$`, `$= ${T(v)}$`], { data: { kind, a, c } }, 1e6); }
    if (kind === 'max') { const v = Q(n, n + a); return exact(`${start} $M$ is the largest of ${n} independent copies. What is $E\\left[F(M)^{${a}}\\right]$?`.replace('^{1}', ''), v, ['$F$ keeps the order, so $F(M)$ is the largest of the ranks $F(X_i)$, which are independent and uniform.', `$P(F(M) \\le u) = u^{${n}}$, so its density is $${n}u^{${n - 1}}$.`, `$\\int_0^1 u^{${a}} \\cdot ${n}u^{${n - 1}}\\,du = ${T(v)}$`.replace('u^{1} ', 'u '), ...(a === 1 ? [`The largest of ${n} sits, on average, at rank $${T(v)}$.`] : [])], { data: { kind, a, n } }); }
    if (kind === 'min') { const k = int(r, 2, 9), N = int(r, 2, 6), v = sub(1, pow(Q(k - 1, k), N)); return exact(`${start} $x_0$ is the point with $F(x_0) = \\frac{1}{${k}}$. What is the probability that the smallest of ${N} independent copies is below $x_0$?`, v, [`Each copy is below $x_0$ with probability $\\frac{1}{${k}}$, whatever the shape of $F$.`, `None is below with probability $\\left(\\frac{${k - 1}}{${k}}\\right)^{${N}} = ${T(pow(Q(k - 1, k), N))}$.`, `So the answer is $${T(v)}$.`], { data: { kind, k, n: N, c } }, 1e6); }
    if (kind === 'sq') { const d = int(r, 3, 20), e = int(r, 1, d - 1), g = int(r, 0, e - 1), k = pick(r, [2, 3]), v = Q(e - g, d); return exact(`${start} What is $P\\left(${g ? `\\frac{${g ** k}}{${d ** k}} < ` : ''}F(X)^{${k}} \\le \\frac{${e ** k}}{${d ** k}}\\right)$?`, v, ['$F(X)$ is uniform on $(0, 1)$, whatever $F$ is.', `Undo the power: the event is $${g ? `\\frac{${g}}{${d}} < ` : ''}F(X) \\le \\frac{${e}}{${d}}$.`, `Its probability is the length, $${T(v)}$.`], { data: { kind, d, e, g, k } }); }
    const d = int(r, 3, 15), e = int(r, 1, d - 1), v = sub(1, pow(Q(d - e, d), 2));
    return exact(`${start} $Y$ is an independent copy. What is the probability that $F(X)$ and $F(Y)$ differ by at most $${T(Q(e, d))}$?`, v, ['$F(X)$ and $F(Y)$ are independent and uniform, so $(F(X), F(Y))$ is a uniform point in the unit square.', `They differ by more than $${T(Q(e, d))}$ in two corner triangles, which together make a square of side $${T(Q(d - e, d))}$.`, `$1 - ${T(pow(Q(d - e, d), 2))} = ${T(v)}$`], { data: { kind, gap: e / d } });
  }],
];

const TRI = [[3, 4, 5], [4, 3, 5], [5, 12, 13], [12, 5, 13], [8, 15, 17], [15, 8, 17], [7, 24, 25], [24, 7, 25], [20, 21, 29], [21, 20, 29], [9, 40, 41], [40, 9, 41], [12, 35, 37], [35, 12, 37]];
const random = [
  [1600, 100, (r) => {
    const [h, d, R] = pick(r, TRI), k = int(r, 1, 6), way = pick(r, ['radius', 'area', 'radius', 'area', 'ends']), end = `What is the probability that the chord is longer than `;
    if (way === 'ends') { const [s, p, t] = pick(r, [['', Q(2, 3), 60], ['\\sqrt2', Q(1, 2), 90], ['\\sqrt3', Q(1, 3), 120]]), q = int(r, 2, 60); return exact(`Two points are chosen independently and uniformly on a circle of radius ${q}, and the chord between them is drawn. ${end}$${q}${s}$?`, p, ['Fix the first point; only the angle to the second matters, and it is uniform from $0^\\circ$ to $180^\\circ$ either way round.', `A chord of length $${q}${s}$ spans $${t}^\\circ$ at the centre, and a wider angle gives a longer chord.`, `$\\frac{180 - ${t}}{180} = ${T(p)}$`], { data: { way, R: q, L: q * (s === '' ? 1 : s === '\\sqrt2' ? Math.SQRT2 : Math.sqrt(3)) } }); }
    const drawn = way === 'radius' ? 'A distance from the centre is chosen uniformly between 0 and the radius, and a chord is drawn at that distance' : 'A point is chosen uniformly over the area of the disc, and the chord with that point as its middle is drawn', named = '“A random chord” means nothing until the method is named.';
    if (r() < 0.65) { const R1 = int(r, 3, 40), e = int(r, 1, R1 - 1), p1 = Q(e, R1), p2 = mul(p1, p1), far = r() < 0.5, p = way === 'radius' ? p1 : p2, ans = far ? sub(1, p) : p; return exact(`A circle has radius ${R1}. ${drawn}. What is the probability that the chord ${far ? 'misses' : 'cuts'} the inner circle of radius ${e} with the same centre?`, ans, ['The chord cuts the inner circle when its middle lies inside it.', way === 'radius' ? `The distance is uniform on $[0, ${R1}]$, so that has probability $${red(e, R1)}$.` : `The middle is uniform over the area, so that has probability $\\left(${T(p1)}\\right)^2 = ${T(p2)}$.`, ...(far ? [`It misses with probability $1 - ${T(p)} = ${T(ans)}$.`] : []), `Had the middle been uniform ${way === 'radius' ? 'over the area' : 'in distance'}, the chance of a cut would be $${T(way === 'radius' ? p2 : p1)}$. ${named}`], { data: { way, R: R1, e, far } }); }
    const p = way === 'radius' ? Q(d, R) : Q(d * d, R * R);
    return exact(`A circle has radius ${R * k}. ${drawn}. ${end}${2 * h * k}?`, p, [`A chord of length ${2 * h * k} is $\\sqrt{${R * k}^2 - ${h * k}^2} = ${d * k}$ from the centre. Longer chords are closer in.`, way === 'radius' ? `The distance is uniform on $[0, ${R * k}]$, so the chance is $${red(d * k, R * k)}$.` : `The middle must fall in the inner disc of radius ${d * k}. The share of the area is $\\left(${T(Q(d, R))}\\right)^2 = ${T(p)}$.`, way === 'radius' ? `If the middle were uniform over the area instead, it would be $${T(Q(d * d, R * R))}$. “A random chord” means nothing until the method is named.` : `If the distance were uniform instead, it would be $${T(Q(d, R))}$. “A random chord” means nothing until the method is named.`], { data: { way, R: R * k, L: 2 * h * k } });
  }],
  [1800, 120, (r) => {
    const kind = pick(r, ['shape', 'shape', 'speed']);
    if (kind === 'shape') { const [thing, side, meas, n] = pick(r, [['square', 'side', 'area', 2], ['cube', 'edge', 'volume', 3], ['circle', 'radius', 'area', 2], ['ball', 'radius', 'volume', 3]]), b = int(r, 3, 21), s = int(r, 1, b - 1), p = Q(s, b), g = sub(p, pow(p, n)), pi = thing === 'circle' || thing === 'ball'; return exact(`“A random ${thing} with ${side} at most ${b}.” Ann picks the ${side} uniformly from 0 to ${b}. Ben picks the ${meas} uniformly from 0 to its greatest value. By how much does Ann’s probability of ${side} at most ${s} exceed Ben’s?`, g, [`Ann: $${T(p)}$`, `Ben needs ${meas === 'area' ? 'an' : 'a'} ${meas} at most $\\left(${T(p)}\\right)^{${n}}$ of the greatest: $${T(pow(p, n))}$${pi ? '. The factors of $\\pi$ cancel.' : '.'}`, `$${T(p)} - ${T(pow(p, n))} = ${T(g)}$`, `Uniform in one measure is not uniform in another. Ben’s ${side} has density proportional to $x${n > 2 ? '^2' : ''}$.`], { data: { kind, n, b, s } }); }
    const a = int(r, 2, 12) * 5, b = a + int(r, 2, 12) * 10, m = a + int(r, 1, (b - a) / 10 - 1) * 10, D = int(r, 1, 6) * 60, p1 = Q(m - a, b - a), p2 = div(sub(Q(1, a), Q(1, m)), sub(Q(1, a), Q(1, b)));
    return exact(`A ${D} km journey is made at some steady speed from ${a} to ${b} km an hour, chosen “at random”. Ann takes the speed as uniform. Ben takes the journey time as uniform. By how much does Ben’s probability of a speed at most ${m} exceed Ann’s?`, sub(p2, p1), [`Ann: $${T(p1)}$`, `The times run from $${T(Q(D, b))}$ to $${T(Q(D, a))}$ hours, and a speed of at most ${m} means a time of at least $${T(Q(D, m))}$.`, `Ben: $${T(p2)}$. The difference is $${T(sub(p2, p1))}$.`, 'Knowing nothing about the speed is not the same as knowing nothing about the time.'], { data: { kind, a, b, m, D } });
  }],
  [1900, 130, (r) => {
    const d = int(r, 4, 20), kind = pick(r, ['needle', 'bent', 'ring', 'pi']);
    if (kind === 'needle') { const l = int(r, 2, d); return dp(`A floor has straight cracks ${d} cm apart. A needle ${l} cm long is dropped at random: the distance of its middle from the nearest crack is uniform, and so is its angle. What is the probability that it crosses a crack?`, (2 * l) / (Math.PI * d), 3, [`At angle $\\theta$ to the cracks, the needle covers $${l}\\sin\\theta$ across them, so it crosses with probability $\\frac{${l}\\sin\\theta}{${d}}$.`, 'Average over the angle: the mean of $\\sin\\theta$ on $[0, \\pi]$ is $\\frac{2}{\\pi}$.', `$\\frac{2 \\times ${l}}{\\pi \\times ${d}} \\approx ${round((2 * l) / (Math.PI * d), 4)}$`], { data: { kind, parts: [l], d } }); }
    if (kind === 'pi') { const l = int(r, 2, d), n = int(r, 5, 40) * 100, x = Math.round((2 * l * n) / (3.14 * d) * (1 + int(r, -30, 30) / 1000)); return dp(`A needle ${l} cm long is thrown ${n} times on a floor with straight cracks ${d} cm apart, and lies across a crack ${x} times. Buffon’s result says a crossing has probability $\\frac{2l}{\\pi d}$ for length $l$ and spacing $d$. What estimate of $\\pi$ does this give?`, (2 * l * n) / (x * d), 3, [`Put the observed share in place of the probability: $\\frac{${x}}{${n}} \\approx \\frac{2 \\times ${l}}{\\pi \\times ${d}}$.`, `$\\pi \\approx \\frac{2 \\times ${l} \\times ${n}}{${x} \\times ${d}} \\approx ${round((2 * l * n) / (x * d), 4)}$`, 'The error shrinks only like one over the square root of the number of throws.'], { data: { kind, l, d, n, x } }); }
    const parts = kind === 'ring' ? null : [int(r, 2, 15), int(r, 2, 15), int(r, 2, 15)], D = kind === 'ring' ? int(r, 1, 3 * d) : 0, L = kind === 'ring' ? Math.PI * D : parts.reduce((x, y) => x + y), v = (2 * L) / (Math.PI * d);
    return kind === 'ring' ? exact(`A floor has straight cracks ${d} cm apart. A thin hoop of diameter ${D} cm is dropped at random. What is the mean number of points where the hoop meets a crack?`, Q(2 * D, d), [`Measured across the cracks the hoop always covers ${D} cm, so it meets $\\frac{${D}}{${d}}$ cracks on average.`, `It meets each of them at two points: $${T(Q(2 * D, d))}$.`, `Cut any curve into tiny needles: means add, so the answer depends only on the length. Length $\\pi \\times ${D}$ gives $\\frac{2 \\times \\pi \\times ${D}}{\\pi \\times ${d}}$, the same.`, 'Comparing a hoop with a needle is a way to find Buffon’s $\\frac{2}{\\pi}$ without an integral.'], { data: { kind, D, d } })
      : dp(`A floor has straight cracks ${d} cm apart. A wire is bent into three straight pieces of ${parts[0]}, ${parts[1]} and ${parts[2]} cm, joined at fixed angles, and dropped at random. What is the mean number of crossings of the wire with cracks?`, v, 2, [`A tiny straight piece of length $l$ crosses with probability $\\frac{2l}{\\pi d}$, by Buffon’s argument.`, `Means add, even though the pieces move together. So only the total length matters: ${L} cm.`, `$\\frac{2 \\times ${L}}{\\pi \\times ${d}} \\approx ${round(v, 3)}$`, 'The angles change how the crossings bunch together, but not their mean.'], { data: { kind, parts, d } });
  }],
];

export default [
  S('density-reading', 'Reading a density', reading, 10),
  S('jumps-and-ramps', 'Distribution functions: jumps and slopes', ramps, '10.1'),
  S('uniform-variables', 'Uniform variables and rounding', even),
  S('mean-by-integral', 'Means as areas', integrals),
  S('inverse-transform', 'Drawing from any distribution', draws, '10.2'),
  S('named-at-random', 'What “at random” leaves out', random, '10.3'),
];
