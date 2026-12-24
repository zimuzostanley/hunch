// Chapter 15, second pass: averages of averages, E[Y | X] as a variable, mixed groups and what an intervention would do,
// the best guess, and parameters that are themselves random.
import { int, pick, round } from '../kit.js';
import { Q, T, val, add, mul, sub, div, tidy, nums, exact, claims, proof, faulty, S, chance, split, co, par, range, pr, red, weighted } from './tools.js';

const nz = (r, a, b) => int(r, a, b) || 1, line = (a, b, x = 'X') => `${co(a)}${x}${b ? ` ${b < 0 ? '-' : '+'} ${Math.abs(b)}` : ''}`;

const stages = [
  [1300, 110, (r) => {
    const n = pick(r, [20, 25, 40, 50]), c = split(r, n, 6), M = [c.slice(0, 3), c.slice(3)], w = M.map((a) => a[0] + a[1] + a[2]), t = M.map((a) => a[1] + 2 * a[2]), m = t.map((x, i) => Q(x, w[i])), EY = Q(t[0] + t[1], n), vs = M.map((a, i) => sub(Q(a[1] + 4 * a[2], w[i]), mul(m[i], m[i]))), pw = w.map((x) => Q(x, n)), between = mul(mul(pw[0], pw[1]), mul(sub(m[0], m[1]), sub(m[0], m[1]))); if (val(m[0]) === val(m[1]) || between[1] > 2500) return null;
    return claims(r, `Of ${n} equally likely cases, $X = 0$ in ${w[0]}: there $Y$ is 0, 1, 2 in $${M[0].join(', ')}$ of them. $X = 1$ in the other ${w[1]}: there $Y$ is 0, 1, 2 in $${M[1].join(', ')}$ of them. Which statements are true?`, [
      ['m1', (v) => `$E[Y \\mid X = 1] = ${v}$`, m[1], [Q(t[1], n), EY], `Average inside the group: $${red(t[1], w[1])}$.`],
      ['EY', (v) => `$E[Y] = ${v}$`, EY, [mul(add(m[0], m[1]), Q(1, 2)), add(m[0], m[1])], `Weigh the group means by group size: $\\frac{${w[0]}}{${n}} \\times ${T(m[0])} + \\frac{${w[1]}}{${n}} \\times ${T(m[1])} = ${T(EY)}$.`],
      ['P', (v) => `$P(E[Y \\mid X] = ${T(m[0])}) = ${v}$`, pw[0], [Q(1, 2), pw[1]], `$E[Y \\mid X]$ takes that value exactly when $X = 0$: $${T(pw[0])}$.`],
      ['num', '$E[Y \\mid X]$ is a single number', false, `It is a random variable: $${T(m[0])}$ when $X = 0$ and $${T(m[1])}$ when $X = 1$.`],
      ['v0', (v) => `$\\operatorname{Var}(Y \\mid X = 0) = ${v}$`, vs[0], [Q(M[0][1] + 4 * M[0][2], w[0]), mul(vs[0], pw[0])], `Inside the group: $${T(Q(M[0][1] + 4 * M[0][2], w[0]))} - ${pr(m[0])}^2 = ${T(vs[0])}$.`],
      ['bet', (v) => `$\\operatorname{Var}(E[Y \\mid X]) = ${v}$`, between, [mul(sub(m[0], m[1]), sub(m[0], m[1])), mul(mul(sub(m[0], m[1]), sub(m[0], m[1])), Q(1, 2))], `Two values, $${T(m[0])}$ and $${T(m[1])}$: the squared gap times $${T(pw[0])} \\times ${T(pw[1])}$ gives $${T(between)}$.`],
    ], { data: { M, m0: val(m[0]) } });
  }],
  [1500, 100, (r) => weighted(r, [3, 3, 2], [
    () => { const a = int(r, 10, 60), b = int(r, 10, 60), d = int(r, 2, 20), k = int(r, 1, d - 1); if (a === b || (k * a + (d - k) * b) % d) return null; const m = (k * a + (d - k) * b) / d, [A, B, what] = pick(r, [['day', 'night', 'orders an hour'], ['city', 'country', 'minutes of travel'], ['new', 'old', 'visits a year'], ['trained', 'untrained', 'parts an hour']]); return exact(`The mean for ${A} cases is ${a} ${what}. For ${B} cases it is ${b}. Over all cases it is ${m}. What fraction of cases are ${A} ones?`, Q(k, d), ['The overall mean is the group means weighted by their shares.', `Let the share be $w$: $${a}w + ${b}(1 - w) = ${m}$.`, `$w = \\frac{${m} - ${b}}{${a} - ${b}} = ${T(Q(k, d))}$: how far the overall mean has moved from one group mean towards the other.`.replace('- -', '+ ')], { data: { kind: 'share', a, b, m } }); },
    () => { const a = nz(r, -6, 6), b = int(r, -20, 20), mu = int(r, -9, 20), v = int(r, 1, 30); return nums(`$E[Y \\mid X] = ${line(a, b)}$, where $X$ has mean ${mu} and variance ${v}. What are $E[Y]$ and $\\operatorname{Cov}(X, Y)$?`, [['$E[Y]$', a * mu + b], ['$\\operatorname{Cov}(X, Y)$', a * v]], [`Average the averages: $E[Y] = ${co(a)}E[X]${b ? ` ${b < 0 ? '-' : '+'} ${Math.abs(b)}` : ''} = ${a * mu + b}$.`, `Once $X$ is known it is a constant, so $E[XY \\mid X] = X(${line(a, b)})$.`, `So the covariance is that of $X$ with $${line(a, b)}$: $${par(a)} \\times ${v} = ${a * v}$.`, 'Nothing else about the pair was needed.'], { data: { kind: 'lin', a, b, mu, v } }); },
    () => { const n = int(r, 6, 30), a = int(r, 0, 3), b = int(r, 1, 3), c = int(r, 1, 3), G = [a * n, b * n, c * n], [x, y] = [int(r, 5, 40), int(r, 5, 40)], z = int(r, 5, 40); if (!a) return null; const m = Q(a * x + b * y + c * z, a + b + c); return exact(`Three groups have ${G.join(', ')} people. The first two have mean ages ${x} and ${y}. The mean over everybody is $${T(m)}$. What is the mean age of the third group?`, z, ['Each group’s total is its size times its mean, and the totals add.', `Everybody: $${(a + b + c) * n} \\times ${T(m)} = ${(a * x + b * y + c * z) * n}$. The first two: $${G[0] * x} + ${G[1] * y} = ${G[0] * x + G[1] * y}$.`, `Third: $\\frac{${c * z * n}}{${G[2]}} = ${z}$`], { data: { kind: 'third', G, x, y, m: val(m) } }); },
  ])],
  [1700, 120, (r) => {
    const kind = pick(r, ['bin', 'bin', 'bin', 'unif', 'unif', 'rope']); if (kind === 'bin') { const s = int(r, 4, 40), q = chance(r, [2, 3, 4, 5, 6, 7, 8, 9, 10, 12]), v = Q(s * s - 1, 12); return exact(`Roll a fair ${s}-sided die and call the result $X$. Then make $X$ independent tries, each a success with probability $${T(q)}$, and let $Y$ be the number of successes. What is $\\operatorname{Cov}(X, Y)$?`, mul(q, v), [`Given $X$, the mean of $Y$ is $${T(q)}X$.`, `So $E[XY] = E[X \\cdot E[Y \\mid X]] = ${T(q)}E[X^2]$: what is known comes out of the inner average.`, `The covariance is $${T(q)}\\operatorname{Var}(X)$, and $\\operatorname{Var}(X) = \\frac{${s}^2 - 1}{12} = ${T(v)}$.`, `$${T(mul(q, v))}$`], { data: { kind, s, q: val(q) } }); }
    if (kind === 'unif') { const L = int(r, 1, 50), k = int(r, 1, 9); return exact(`$X$ is uniform on $(0, ${L})$. Given $X$, $Y$ is uniform on $(0, ${co(k)}X)$. What is $E[XY]$?`, Q(k * L * L, 6), [`Given $X$, the mean of $Y$ is $${T(Q(k, 2))}X$.`.replace('1X', 'X'), `$X$ is known in the inner average, so $E[XY \\mid X] = ${T(Q(k, 2))}X^2$.`.replace('1X', 'X'), `$E[X^2] = \\frac{${L}^2}{3}$, so $E[XY] = ${T(Q(k, 2))} \\times ${T(Q(L * L, 3))} = ${T(Q(k * L * L, 6))}$.`], { data: { kind, L, k } }); }
    const L = int(r, 2, 99), k = int(r, 2, 4); return exact(`A rope ${L} m long is cut at a random point and the left piece kept. This is done ${k} times in all, each time to the piece you have. What is the variance of the final length?`, sub(Q(L * L, 3 ** k), Q(L * L, 4 ** k)), ['Each cut multiplies the length by a fresh uniform number $U$ on $(0, 1)$, with $E[U] = \\frac12$ and $E[U^2] = \\frac13$.', `Condition on the piece before each cut: the mean halves each time, to $\\frac{${L}}{${2 ** k}}$.`, `The mean square is divided by 3 each time, to $\\frac{${L * L}}{${3 ** k}}$.`, `$${T(Q(L * L, 3 ** k))} - ${T(Q(L * L, 4 ** k))} = ${T(sub(Q(L * L, 3 ** k), Q(L * L, 4 ** k)))}$`], { data: { kind, L, k } }, 99999);
  }],
];

const known = [
  [1400, 100, (r) => {
    const s = 2 * int(r, 2, 10), m = (s + 1) / 2, a = int(r, 2, 6), v = Q(s * s - 1, 12), ms = Q((s + 1) * (2 * s + 1), 6), c = (x) => x;
    return claims(r, `$X$ and $Y$ are two rolls of a fair ${s}-sided die, and $S = X + Y$. Which statements are true?`, [
      ['XS', '$E[X \\mid S] = \\frac{S}{2}$', true, 'The two dice play the same part, so each is worth half the total.'],
      ['SX', (u) => `$E[S \\mid X] = ${c(u)}$`, `X + ${m}`, ['2X', String(2 * m), `X + ${s}`], `$X$ is known and $Y$ is still a fresh roll with mean ${m}.`],
      ['XY', (u) => `$E[XY \\mid X] = ${u}$`, `${m}X`, ['X^2', String(m * m), `${s}X`], `The known $X$ comes out, leaving $E[Y] = ${m}$.`],
      ['X2', (u) => `$E[X^2 \\mid X] = ${u}$`, 'X^2', [T(ms), String(m * m)], 'Given $X$, its square is not random at all.'],
      ['VS', (u) => `$\\operatorname{Var}(S \\mid X) = ${u}$`, T(v), ['0', T(mul(2, v)), `X + ${T(v)}`], `With $X$ known only $Y$ still varies: $${T(v)}$.`],
      ['D', (u) => `$E[${a}X - ${a}Y \\mid S] = ${u}$`, '0', [`${a}S`, `${T(Q(a, 2))}S`], 'Each die is worth half the total, so the difference averages to 0.'],
      ['Yind', (u) => `$E[Y \\mid X] = ${u}$`, String(m), ['X', '\\frac{S}{2}'], `Independence: knowing $X$ changes nothing, so it is the constant ${m}.`],
      ['lin', (u) => `$E[${a}S \\mid X] = ${u}$`, `${a}X + ${a * m}`, [`${a}X + ${m}`, `${2 * a}X`], `$${a}(X + ${m}) = ${a}X + ${a * m}$`],
    ].map((x) => (typeof x[1] === 'string' ? x : wordy(r, x))), { data: { s, a } });
  }],
  [1600, 90, (r) => {
    const n = int(r, 3, 15), k = int(r, 1, n - 1), s = int(r, 5, 99), kind = pick(r, ['part', 'part', 'mix', 'both']), a = nz(r, -4, 5), b = nz(r, -4, 5), [what, unit] = pick(r, [['waiting times of', 'minutes'], ['claims on', 'thousand pounds'], ['lengths of', 'metres'], ['scores in', 'points']]), pre = `${n} independent quantities (${what} ${what === 'claims on' ? 'policies' : what === 'waiting times of' ? 'customers' : what === 'lengths of' ? 'offcuts' : 'games'}) all have the same distribution. Their total is ${s} ${unit}.`;
    if (kind === 'part') return exact(`${pre} Given that, what is the expected total of the first ${k === 1 ? 'one' : k}?`, Q(k * s, n), ['No quantity is special, so each has the same mean once the total is known.', `Those ${n} means add to ${s}, so each is $${T(Q(s, n))}$.`, `$${k} \\times ${T(Q(s, n))} = ${T(Q(k * s, n))}$. The distribution never mattered.`], { data: { kind, n, k, s } });
    if (kind === 'mix') { if (a + b === 0) return null; return exact(`${pre} Given that, what is the expected value of $${co(a)}X_1 ${b < 0 ? '-' : '+'} ${co(Math.abs(b))}X_2$?`, Q((a + b) * s, n), [`By symmetry each has mean $${T(Q(s, n))}$ once the total is known.`, `$(${a} ${b < 0 ? '-' : '+'} ${Math.abs(b)}) \\times ${T(Q(s, n))} = ${T(Q((a + b) * s, n))}$`, 'They are no longer independent, but a mean of a sum never needs that.'], { data: { kind, n, s, a, b } }); }
    const mu = int(r, 1, 9), extra = int(r, 1, 12); return exact(`${pre} Each has mean ${mu} before anything is known. ${extra} more such quantities are still to come. Given the total so far, what is the expected total of the first one and all those to come?`, add(Q(s, n), extra * mu), [`The first is one of ${n} equal partners in the known total: $${T(Q(s, n))}$.`, `The new ones are independent of it, so each keeps its own mean ${mu}: $${extra} \\times ${mu} = ${extra * mu}$.`, `$${T(Q(s, n))} + ${extra * mu} = ${T(add(Q(s, n), extra * mu))}$`], { data: { kind, n, s, mu, extra } });
  }],
  [1800, 120, (r) => {
    const a = int(r, 2, 12), b = int(r, 1, 12), mu = int(r, 1, 12), v = int(r, 1, 20), L = int(r, 2, 40), k = int(r, 2, 9), kx = `\\frac{${k * k}x^2}{12}`;
    return faulty(r, [
      { bad: -1, claim: `$E[Y \\mid X] = ${line(a, b)}$, and $X$ has mean 0 and variance ${v}. Then $\\operatorname{Cov}(X, Y) = ${a * v}$.`, lines: ['Given $X$, the factor $X$ is known, so $E[XY \\mid X] = X \\cdot E[Y \\mid X]$.', `So $E[XY] = E[${co(a)}X^2 + ${co(b)}X]$.`, `$E[X^2] = ${v}$ and $E[X] = 0$, so $E[XY] = ${a * v}$.`, `Taking away $E[X]E[Y] = 0$ leaves $${a * v}$.`], steps: ['What is known comes out of the inner average, and the outer average does the rest.'] },
      { bad: 1, claim: `$E[Y \\mid X] = ${line(a, b)}$, and $X$ has mean ${mu}. Then $E\\left[\\frac{Y}{X}\\right] = ${T(Q(a * mu + b, mu))}$ for every such $X > 0$.`, lines: [`Averaging over $X$, $E[Y] = ${a} \\times ${mu} + ${b} = ${a * mu + b}$.`, `So $E\\left[\\frac{Y}{X}\\right] = \\frac{E[Y]}{E[X]}$.`, `This is $\\frac{${a * mu + b}}{${mu}} = ${T(Q(a * mu + b, mu))}$.`], why: 'The mean of a ratio is not the ratio of the means.', fix: `Given $X$, the mean of the ratio is $${a} + \\frac{${b}}{X}$. Its average needs $E\\left[\\frac1X\\right]$.` },
      { bad: 2, claim: `$X$ is uniform on $(0, ${L})$ and, given $X$, $Y$ is uniform on $(0, ${k}X)$. Then $\\operatorname{Var}(Y) = ${T(Q(k * k * L * L, 36))}$.`, lines: [`Given $X = x$, the variance of $Y$ is $${kx}$.`, `$E[X^2] = \\frac{${L}^2}{3} = ${T(Q(L * L, 3))}$.`, `So $\\operatorname{Var}(Y) = E\\left[\\frac{${k * k}X^2}{12}\\right]$, the average of the variances.`, `That is $\\frac{${k * k}}{12} \\times ${T(Q(L * L, 3))} = ${T(Q(k * k * L * L, 36))}$.`], why: 'The average variance inside the slices leaves out how much the slice means themselves vary.', fix: `Add $\\operatorname{Var}\\left(\\frac{${k}X}{2}\\right) = ${T(Q(k * k * L * L, 48))}$, for a total of $${T(add(Q(k * k * L * L, 36), Q(k * k * L * L, 48)))}$.` },
      { bad: 2, claim: `$X$ and $Y$ are independent with the same distribution, and $S = X + Y$. If $S = ${2 * L}$ then the expected value of $${k}XY$ is $${k * L * L}$.`, lines: [`By symmetry $E[X \\mid S] = E[Y \\mid S] = \\frac S2$.`, `So with $S = ${2 * L}$, each has conditional mean ${L}.`, `So $E[XY \\mid S = ${2 * L}] = ${L} \\times ${L} = ${L * L}$.`, `Multiply by ${k}: $${k * L * L}$.`], why: `Once the sum is known, $X$ and $Y$ are tied: $Y = ${2 * L} - X$. The mean of the product does not split.`, fix: `$E[XY \\mid S = ${2 * L}]$ is ${L * L} less the conditional variance of $X$.` },
    ], ['$E[Y \\mid X]$ is a number, so its average is itself.', 'The outer average should be taken over $Y$, not over $X$.', 'A conditional mean exists only when the variables are independent.'], { data: { a, b, mu, v, L, k } });
  }],
];
/** Turns [name, (v) => text, right, wrongs, why] with TeX values into a plain true or false statement. */
function wordy(r, [name, f, right, wrongs, why]) { const ok = r() < 0.5, u = ok ? right : pick(r, wrongs); return [`${name}|${u}`, f(u), ok, why]; }

const cures = (r, k = 10) => { const [m, s] = [int(r, 60, 95), int(r, 20, 60)], N = range(1, 4).map(() => int(r, 2, 20) * k); const rates = [m, m - int(r, 3, 15), s, s - int(r, 3, 12)], got = [0, 1, 2, 3].map((i) => Math.round((rates[i] * N[i]) / 100)); return { A: [[got[0], N[0]], [got[2], N[2]]], B: [[got[1], N[1]], [got[3], N[3]]] }; };
const better = ([a, b], [c, d]) => a * d > c * b, pool = (G) => [G[0][0] + G[1][0], G[0][1] + G[1][1]];
const scene = (r) => pick(r, [['mild', 'severe', 'cases', 'cured'], ['small', 'large', 'stones', 'cleared'], ['young', 'old', 'patients', 'recovered'], ['light', 'deep', 'burns', 'healed']]);
const told = ({ A, B }, [g, h, w, y]) => `Treatment A: ${A[0][0]} of ${A[0][1]} ${g} ${w} ${y}, and ${A[1][0]} of ${A[1][1]} ${h} ones. Treatment B: ${B[0][0]} of ${B[0][1]} ${g} ones, and ${B[1][0]} of ${B[1][1]} ${h} ones.`, pc = (x) => round(100 * x, 1);

const mixes = [
  [1500, 110],
  [1700, 130, (r) => {
    const D = cures(r), sc = scene(r), g = D.A[0][1] + D.B[0][1], h = D.A[1][1] + D.B[1][1], n = g + h, d = (G) => (G[0][0] / G[0][1]) * (g / n) + (G[1][0] / G[1][1]) * (h / n); if (better(D.B[0], D.A[0]) || better(D.B[1], D.A[1])) return null; const show = (G) => `$${round(G[0][0] / G[0][1], 4)} \\times ${round(g / n, 4)} + ${round(G[1][0] / G[1][1], 4)} \\times ${round(h / n, 4)} \\approx ${round(d(G), 4)}$`;
    return nums(`${told(D, sc)} If everybody here had been given A, what percentage would you expect to succeed? And with B? Give 1 decimal place, taking the group as the only difference that matters.`, [['All A', 100 * d(D.A), 0.15], ['All B', 100 * d(D.B), 0.15]], [`Of all ${n}, ${g} are ${sc[0]} and ${h} are ${sc[1]}. Give both the same mix, not the mix each happened to get.`, `A: ${show(D.A)}`, `B: ${show(D.B)}`, 'Seeing uses each one’s own mix. Doing uses the mix of the whole population.'], { data: { D } });
  }],
  [1850, 120, (r) => {
    const a = [int(r, 50, 95), int(r, 10, 49)], b = [a[0] - int(r, 1, 15), a[1] - int(r, 1, 9)], w = int(r, 11, 19) * 5; if (b[0] <= a[1] || b[1] <= 0) return null; const W = Q(w, 100), pb = add(mul(W, b[0]), mul(sub(1, W), b[1])), x = div(sub(pb, a[1]), a[0] - a[1]); if (val(x) <= 0.02 || val(x) >= 0.98) return null; const [g, h, c] = scene(r);
    return exact(`On ${g} ${c} A succeeds in ${a[0]}% and B in ${b[0]}%. On ${h} ones A succeeds in ${a[1]}% and B in ${b[1]}%. ${w}% of B’s ${c} were ${g}. A does better overall only if more than what fraction of its own were ${g}?`, x, [`B overall, in percent: $${w / 100} \\times ${b[0]} + ${tidy(1 - w / 100)} \\times ${b[1]} = ${round(val(pb), 3)}$`, `A overall, with share $x$: $${a[0]}x + ${a[1]}(1 - x)$ percent.`, `They tie when $x = \\frac{${round(val(pb), 3)} - ${a[1]}}{${a[0]} - ${a[1]}} = ${T(x)} \\approx ${round(val(x), 3)}$.`, 'Below that, A looks worse overall although it is better in both groups.'], { data: { a, b, w } }, 99999);
  }],
];

const guess = [
  [1600, 130, (r) => {
    const ms = [int(r, 0, 12), int(r, 0, 12), int(r, 0, 12)], v = int(r, 1, 12), M = Q(ms[0] + ms[1] + ms[2], 3), bet = sub(Q(ms.reduce((t, m) => t + m * m, 0), 3), mul(M, M)), b = Q(ms[2] - ms[0], 2), resid = sub(bet, mul(mul(b, b), Q(2, 3))), k = int(r, 0, 12); if (val(resid) === 0) return null; const eK = Q(ms.reduce((t, m) => t + (m - k) ** 2, 0), 3);
    return claims(r, `$X$ is 0, 1 or 2 with equal chances. Given $X$, the mean of $Y$ is $${ms.join(', ')}$ in turn, and its variance is always ${v}. You guess $Y$ and pay the square of your error. Which statements are true?`, [
      ['best', (u) => `The best rule that uses $X$ costs $${u}$ on average`, v, [add(v, bet), bet], `Guess the mean for the $X$ you see. What is left is the variance inside each slice, ${v}.`],
      ['const', (u) => `Without seeing $X$, the best guess costs $${u}$ on average`, add(v, bet), [v, bet], `Guess $${T(M)}$ always. The cost is the whole variance: $${v} + ${T(bet)} = ${T(add(v, bet))}$.`],
      ['line', (u) => `The best straight-line rule $a + bX$ costs $${u}$ on average`, add(v, resid), [v, add(v, bet)], `The three means are not in a line. The best line has slope $${T(b)}$ and misses them by $${T(resid)}$ in mean square, on top of ${v}.`],
      ['slope', (u) => `The best straight line has slope $${u}$`, b, [sub(ms[1], ms[0]), sub(ms[2], ms[0])], `$\\operatorname{Cov}(X, Y) \\div \\operatorname{Var}(X)$. With $X$ evenly spread, only the two ends count: $\\frac{${ms[2]} - ${ms[0]}}{2}$.`],
      ['fix', (u) => `Always guessing ${k} costs $${u}$ on average`, add(v, eK), [eK, add(v, bet)], `The variance ${v} inside the slices, plus the mean squared distance from ${k} to the slice means, $${T(eK)}$.`],
      ['share', (u) => `Knowing $X$ removes the fraction $${u}$ of the variance of $Y$`, div(bet, add(v, bet)), [div(v, add(v, bet))], `The part between the slices: $${T(bet)}$ out of $${T(add(v, bet))}$.`],
    ], { data: { ms, v, k } });
  }],
  [1750, 130, (r) => {
    const L = int(r, 1, 8), c = nz(r, -4, 6), d = int(r, -9, 9), kind = pick(r, ['line', 'cost', 'at']), v = int(r, 1, 9), t = Q(int(r, 0, 4) * L, 4), f = `${co(c)}X^2${d ? ` ${d < 0 ? '-' : '+'} ${Math.abs(d)}` : ''}`, pre = `$X$ is uniform on $(0, ${L})$, and $Y = ${f} + W$, where $W$ has mean 0 and variance ${v} whatever $X$ is.`;
    const a = add(d, Q(-c * L * L, 6)), setup = `$\\operatorname{Cov}(X, X^2) = E[X^3] - E[X]E[X^2] = \\frac{${L ** 3}}{4} - \\frac{${L ** 3}}{6} = ${T(Q(L ** 3, 12))}$ and $\\operatorname{Var}(X) = ${T(Q(L * L, 12))}$.`;
    if (kind === 'line') return nums(`${pre} What is the best straight line $a + bX$ for guessing $Y$ (least mean squared error)? Give 3 decimals if needed.`, [['$a$', val(a), Number.isInteger(tidy(val(a) * 1000)) ? undefined : 0.0015], ['$b$', c * L]], [setup, `So $b = ${par(c)} \\times ${L} = ${c * L}$.`, `The line passes through the means: $a = E[Y] - ${par(c * L)} \\times ${T(Q(L, 2))} = ${T(a)}$.`, `The best rule of any kind is the curve $${f}$. The line is only the nearest straight one.`], { data: { kind, L, c, d, v } });
    if (kind === 'cost') return exact(`${pre} By how much does the mean squared error of the best straight line exceed that of the best rule of any kind?`, Q(c * c * L ** 4, 180), [`The best rule is $E[Y \\mid X] = ${f}$, and what is left is the variance of $W$.`, `The best line adds the mean squared gap between line and curve. In units of ${L}, that gap is $X^2 - X + \\frac16$ with $X$ uniform on $(0, 1)$.`, `Its mean square is $\\frac{1}{180}$. Scale it by $${par(c)}^2 \\times ${L}^4$: $${T(Q(c * c * L ** 4, 180))}$.`, `The noise ${v} is in both and cancels.`], { data: { kind, L, c, d, v } });
    return exact(`${pre} You see $X = ${T(t)}$. Which guess for $Y$ has the least mean squared error?`, add(mul(c, mul(t, t)), d), ['The best guess from $X$ is the conditional mean, not a point on some best line.', `$${par(c)} \\times ${pr(t)}^2 ${d < 0 ? '-' : '+'} ${Math.abs(d)} = ${T(add(mul(c, mul(t, t)), d))}$. The noise averages to 0.`, 'Any other guess adds the square of its distance from this one.'], { data: { kind, L, c, d, v, t: val(t) } });
  }],
  [1900, 130, (r) => {
    const h = pick(r, ['h(X)', 'g(X)', 'q(X)', 'k(X)']), v = int(r, 1, 40), w = int(r, 1, 40);
    return proof(`$m(X) = E[Y \\mid X]$, and $E[(Y - m(X))^2] = ${v}$. A rival rule $${h}$ has $E[(m(X) - ${h})^2] = ${w}$. Then the rival’s mean squared error is ${v + w}.`, [
      `Split the rival’s error: $Y - ${h} = (Y - m(X)) + (m(X) - ${h})$.`,
      `Square and average. The two squares give ${v} and ${w}, and a cross term $2E[(Y - m(X))(m(X) - ${h})]$ remains.`,
      `Look at the cross term given $X$. There $m(X) - ${h}$ is known, so it comes out of the inner average.`,
      `What is left inside is $E[Y - m(X) \\mid X] = 0$, by the definition of $m$. So the cross term is 0.`,
      `The rival’s mean squared error is $${v} + ${w} = ${v + w}$.`,
    ], ['The error left after the best guess is at right angles to everything that can be made from $X$.', 'So squared errors add as in Pythagoras’ theorem, and no rule based on $X$ beats the conditional mean.'], { data: { v, w } });
  }],
];

const layers = [
  [1650, 110],
  [1850, 120, (r) => {
    const L = int(r, 2, 40), q = chance(r, [3, 4, 5, 6, 8, 10]), kind = pick(r, ['back', 'back', 'cov', 'corr']), d = int(r, 0, 9), [a, b, c] = pick(r, [['items in a box', 'items', 'faulty'], ['visitors to a shop', 'visitors', 'buyers'], ['particles from a source', 'particles', 'detected'], ['letters in a bag', 'letters', 'misdirected']]), pre = `The number $N$ of ${a} is Poisson with mean ${L}. Each is ${c === 'buyers' ? 'a buyer' : c} with probability $${T(q)}$, independently, and $D$ is the number that are.`;
    if (kind === 'back') return exact(`${pre} You count $D = ${d}$ but do not see the rest. What is your best guess of $N$ (the conditional mean)?`, add(d, mul(sub(1, q), L)), [`The ${b} that are ${c} and those that are not are two independent Poisson numbers, with means $${T(mul(q, L))}$ and $${T(mul(sub(1, q), L))}$.`, `So seeing $D = ${d}$ says nothing about the others: still $${T(mul(sub(1, q), L))}$ on average.`, `$${d} + ${T(mul(sub(1, q), L))} = ${T(add(d, mul(sub(1, q), L)))}$, not $${d} \\div ${T(q)} = ${T(div(d, q))}$.`], { data: { kind, L, q: val(q), d } });
    if (kind === 'cov') return exact(`${pre} What is $\\operatorname{Cov}(N, D)$?`, mul(q, L), [`Given $N$, the mean of $D$ is $${T(q)}N$.`, `So the covariance is $${T(q)}\\operatorname{Var}(N) = ${T(q)} \\times ${L} = ${T(mul(q, L))}$.`, `It also equals $\\operatorname{Var}(D)$: $N$ is $D$ plus something independent of it.`], { data: { kind, L, q: val(q) } });
    return exact(`${pre} What fraction of the variance of $D$ is explained by $N$, that is, $\\operatorname{Var}(E[D \\mid N]) \\div \\operatorname{Var}(D)$?`, q, [`$E[D \\mid N] = ${T(q)}N$, with variance $${pr(q)}^2 \\times ${L} = ${T(mul(mul(q, q), L))}$.`, `Inside: $E[N] \\times ${T(q)} \\times ${T(sub(1, q))} = ${T(mul(L, mul(q, sub(1, q))))}$. Together $${T(mul(q, L))}$.`, `The fraction is $${T(q)}$, whatever the mean of $N$.`], { data: { kind, L, q: val(q) } });
  }],
  [1950, 140, (r) => {
    const n = int(r, 2, 20), kind = pick(r, ['beta', 'coins']); if (kind === 'coins') { const p = chance(r, [4, 5, 10]), q = chance(r, [4, 5, 10]), m = mul(add(p, q), Q(1, 2)); if (val(p) === val(q)) return null; const inside = mul(Q(n, 2), add(mul(p, sub(1, p)), mul(q, sub(1, q)))), bet = mul(Q(n * n, 4), mul(sub(p, q), sub(p, q))); return exact(`One of two coins is picked at random and flipped ${n} times. They land heads with probabilities $${T(p)}$ and $${T(q)}$. What is the variance of the number of heads?`, add(inside, bet), [`Inside: average the two binomial variances, $\\frac{${n}}{2}\\left(${T(mul(p, sub(1, p)))} + ${T(mul(q, sub(1, q)))}\\right) = ${T(inside)}$.`, `Between: the means are $${T(mul(n, p))}$ and $${T(mul(n, q))}$, and a quarter of their squared gap is $${T(bet)}$.`, `Total: $${T(add(inside, bet))}$`, `The second part grows like the square of the number of flips. Many flips do not wash out not knowing which coin it is.`], { data: { kind, n, p: val(p), q: val(q) } }, 99999); }
    const a = int(r, 1, 9), b = int(r, 1, 9), t = a + b, m = Q(a, t), v = Q(a * b, t * t * (t + 1)), L = n; return exact(`The number of items $N$ is Poisson with mean ${L}. Each is faulty with the same unknown probability $Q$, which has mean $${T(m)}$ and variance $${T(v)}$ and is independent of $N$. What is the variance of the number of faulty items?`, add(mul(L, m), mul(L * L, v)), [`Fix $Q$ first. Thinning a Poisson count leaves a Poisson count with mean $${L}Q$, so its variance is also $${L}Q$.`, `Average of the variances: $${L} \\times ${T(m)} = ${T(mul(L, m))}$.`, `Variance of the averages: $${L}^2 \\times ${T(v)} = ${T(mul(L * L, v))}$.`, `Total: $${T(add(mul(L, m), mul(L * L, v)))}$. The shared, unknown $Q$ ties the items together.`], { data: { kind, n, a, b } }, 99999);
  }],
];

export default [
  S('averages-of-averages', 'Averaging in two stages', stages, 15),
  S('known-and-unknown', 'What is known, and what still varies', known),
  S('seeing-and-doing', 'Mixed groups: seeing and doing', mixes, '15.2'),
  S('best-guess', 'The best guess and the best line', guess, '15.1'),
  S('random-parameters', 'Rates and chances that vary', layers),
];
