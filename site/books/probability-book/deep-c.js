// Skills for ideas that had a lesson but no practice: chapters 31 to 40.
import { int, pick, round, choose, shuffle, nonzero, texMatrix, gcd } from '../kit.js';
import { Q, T, val, range, tidy, dp, num, nums, exact, claims, proof, co, par, list, plural, ABC, S } from './tools.js';

const tot = (xs) => xs.reduce((a, b) => a + b, 0), sig = (x, k = 4) => String(Number(x.toPrecision(k)));
/** Whole percentages that add up to 100. */
const shares = (r, n, top = 12) => { const w = range(1, n).map(() => int(r, 1, top)), s = tot(w), p = w.map((x) => Math.max(1, Math.round((100 * x) / s))); p[0] += 100 - tot(p); return p[0] > 0 ? p : null; };

const which = S('which-interval', 'Two ways to cut out a belief', [
  [1500, 90, (r) => {
    const n = 6, p = shares(r, n, 20), x0 = int(r, 0, 40), h = pick(r, [1, 2, 5]), c = pick(r, [50, 60, 70, 75, 80, 90, 95]), what = pick(r, ['the number of fish in a pond', 'the age of a tree', 'the number of taxis in a town', 'a price', 'the mass of a parcel']); if (!p || new Set(p).size < n) return null; const by = range(0, n - 1).sort((i, j) => p[j] - p[i]); let s = 0; const on = []; for (const i of by) { if (s >= c) break; s += p[i]; on.push(i); } if (on.length === n || s === c) return null;
    return { kind: 'text', ask: `The table shows your belief about ${what}. Which values belong to the smallest set that holds at least ${c}% of it? Give the letters.`, show: { table: { head: ['', 'Value', 'Belief'], rows: p.map((y, i) => [ABC[i], String(x0 + h * i), `${y}%`]) } }, answer: [...on].sort((a, b) => a - b).map((i) => ABC[i]).join(''), hint: 'letters in order, like ACD', steps: ['Take the most likely values first, until the wanted share is reached.', `In this order: ${by.slice(0, on.length).map((i) => `${ABC[i]} (${p[i]}%)`).join(', ')}, together ${s}%.`, `Without the last one it would be only ${s - p[on.at(-1)]}%.`, 'This is the set of highest belief. It may have gaps, while equal tails always cut out one piece.'], data: { p, c } };
  }],
  [1650, 120, (r) => {
    const c = pick(r, [50, 60, 70, 80, 90, 95]), t = (100 - c) / 200, kind = int(r, 0, 1);
    if (kind === 0) { const b = int(r, 2, 80), s = pick(r, ['calls an hour', 'faults a day', 'storms a year', 'goals a match']), lo = -Math.log(1 - t) / b, hi = -Math.log(t) / b, one = -Math.log(2 * t) / b, k = 10; return nums(`Your belief about a rate, in ${s}, is exponential: density $${b}e^{-${b}\\lambda}$ for $\\lambda > 0$. Give the length of the ${c}% interval with equal tails, and the length of the shortest ${c}% interval. Count in units of $\\frac{1}{${k}}$.`, [['Equal tails', k * (hi - lo), 0.0051], ['Shortest', k * one, 0.0051]], [`Equal tails: ${tidy(100 * t)}% on each side. The ends are $\\frac{-\\ln ${tidy(1 - t)}}{${b}}$ and $\\frac{-\\ln ${tidy(t)}}{${b}}$, a length of $${k} \\cdot ${round(hi - lo, 5)} \\approx ${round(k * (hi - lo), 4)}$ units.`, `The density is highest at 0, so the shortest interval starts there and ends at $\\frac{-\\ln ${tidy(2 * t)}}{${b}}$: ${round(k * one, 4)} units.`, 'Equal tails leave out the most likely values of all, those near 0.'], { data: { c, b, kind } }); }
    const a = int(r, 2, 60), lo = t ** (1 / a), hi = (1 - t) ** (1 / a), one = (2 * t) ** (1 / a); return nums(`After ${a - 1} successes in ${a - 1} ${a === 2 ? 'trial' : 'trials'}, starting from a flat belief, the density of the success probability is $${a}p^{${a - 1}}$ on $(0, 1)$. Give the length of the ${c}% interval with equal tails, and the length of the shortest ${c}% interval.`, [['Equal tails', hi - lo, 0.0011], ['Shortest', 1 - one, 0.0011]], [`$P(p \\le x) = x^{${a}}$, so a share $s$ of the belief lies below $s^{1/${a}}$.`, `Equal tails: from $${tidy(t)}^{1/${a}} \\approx ${round(lo, 4)}$ to $${tidy(1 - t)}^{1/${a}} \\approx ${round(hi, 4)}$.`, `The density is highest at 1, so the shortest interval ends there: from $${tidy(2 * t)}^{1/${a}} \\approx ${round(one, 4)}$ to 1.`, 'After nothing but successes, equal tails leave out the value 1 itself.'], { data: { c, a, kind } });
  }],
], '31.5');

const stopping = S('does-stopping-matter', 'Same data, other stopping rule', [
  [1700, 120, (r) => {
    const n = int(r, 6, 26), t = int(r, 1, Math.floor((n - 1) / 2)), h = n - t, P0 = pick(r, [[1, 2], [1, 3], [2, 3], [1, 4], [3, 4], [3, 5]]), g = P0[0] / P0[1], p1 = tot(range(h, n).map((k) => choose(n, k) * g ** k * (1 - g) ** (n - k))), p2 = tot(range(0, t - 1).map((k) => choose(n - 1, k) * (1 - g) ** k * g ** (n - 1 - k))), [A, B] = pick(r, [['Ann', 'Bob'], ['Eva', 'Tom'], ['Mia', 'Leo']]); if (p1 < 7e-3 || p2 < 7e-3) return null;
    return nums(`${A} and ${B} each flip a coin and get ${h} heads and ${plural(t, 'tail')}. ${A} had planned ${n} flips. ${B} had planned to stop at tail number ${t}, and it came last. Both test $P(\\text{heads}) = \\frac{${P0[0]}}{${P0[1]}}$ against larger values. What are their p-values, the probability of a result at least as extreme? Give 4 decimal places.`, [[A, p1, 0.00021], [B, p2, 0.00021]], [`${A}: at least ${h} heads in ${n} flips, $${round(p1, 4)}$.`, `${B}: at least ${n} flips are needed, so the first ${n - 1} hold at most ${plural(t - 1, 'tail')}: $${round(p2, 4)}$.`, 'The same flips, and two p-values. “More extreme” depends on what else could have been seen.', 'For Bayes only the likelihood counts, and that is the same up to a constant factor.'], { data: { n, t, g } });
  }],
  [1800, 130, (r) => {
    const n = int(r, 6, 18), t = int(r, 1, Math.floor((n - 1) / 2)), h = n - t, q = pick(r, [[3, 4], [2, 3], [3, 5]]), R = Q(q[0] ** h * (q[1] - q[0]) ** t * 2 ** n, q[1] ** n), p1 = tot(range(h, n).map((k) => choose(n, k))) / 2 ** n, p2 = tot(range(0, t - 1).map((k) => choose(n - 1, k))) / 2 ** (n - 1), r2 = (x) => round(x, 3), L = r2(val(R)); if (r2(p1) === r2(p2) || L < 0.05) return null;
    return claims(r, `A coin showed ${h} heads and ${plural(t, 'tail')}. Ann had planned ${n} flips. Bob had planned to stop at tail number ${t}, and it came last. Which statements are true, up to rounding?`, [
      ['ann', (v) => `Ann’s p-value against “heads is more likely” is ${v}.`, r2(p1), [r2(p2)], `At least ${h} heads in ${n} fair flips.`], ['bob', (v) => `Bob’s p-value against “heads is more likely” is ${v}.`, r2(p2), [r2(p1)], `At most ${plural(t - 1, 'tail')} in ${n - 1} fair flips.`],
      ['annL', (v) => `For Ann, the flips are ${v} times as likely under $P(\\text{heads}) = \\frac{${q[0]}}{${q[1]}}$ as under a fair coin.`, L, [r2(L * (n / t)), r2(1 / L)], 'The number of possible orders cancels in the ratio.'], ['bobL', (v) => `For Bob, the flips are ${v} times as likely under $P(\\text{heads}) = \\frac{${q[0]}}{${q[1]}}$ as under a fair coin.`, L, [r2((L * t) / n), r2(1 / L)], 'His number of possible orders is another one, but it cancels just as well.'],
      ['annP', (v) => `From a flat belief, Ann expects $P(\\text{heads}) = ${v}$.`, Q(h + 1, n + 2), [Q(h, n)], 'The mean of $\\text{Beta}(' + `${h + 1}, ${t + 1}` + ')$.'], ['bobP', (v) => `From a flat belief, Bob expects $P(\\text{heads}) = ${v}$.`, Q(h + 1, n + 2), [Q(h, n), Q(h, n + 1)], 'The same as for Ann: his likelihood has the same shape.'],
    ], { data: { n, t, q } });
  }],
], '31.6');

const groups = S('pairs-and-groups', 'Pairs, groups, shares', [
  [1500, 120, (r) => {
    const n = int(r, 4, 6), a = range(1, n).map(() => int(r, 50, 99)), d = a.map(() => int(r, -4, 9)), b = a.map((x, i) => x + d[i]), m = tot(d) / n, s = Math.sqrt(tot(d.map((x) => (x - m) ** 2)) / (n - 1)), t = m / (s / Math.sqrt(n)); if (!(s > 0.5) || Math.abs(t) > 12 || Math.abs(t) < 0.05) return null; const [what, u, v] = pick(r, [['pulse', 'before', 'after'], ['score', 'in May', 'in June'], ['output', 'by hand', 'with the tool'], ['time', 'on Monday', 'on Friday']]);
    return dp(`Each column is one person, whose ${what} was measured ${u} and ${v}. Test whether the ${what} changes on average. What is the $t$ statistic of the paired test (second minus first)?`, t, 2, [`Only the differences count: $${d.join(',\\ ')}$.`, `Their mean is ${round(m, 4)}, and their standard deviation (dividing by ${n - 1}) is ${round(s, 4)}.`, `$t = \\frac{${round(m, 4)}}{${round(s, 4)}/\\sqrt{${n}}} \\approx ${round(t, 3)}$, with ${n - 1} degrees of freedom.`, 'How much people differ from one another drops out. That is what pairs are for.'], { data: { d }, show: { table: { head: ['', ...range(1, n).map(String)], rows: [[u, ...a.map(String)], [v, ...b.map(String)]] } } });
  }],
  [1600, 110, (r) => {
    const m1 = int(r, 20, 200), m2 = m1 + nonzero(r, -9, 9), s1 = int(r, 2, 25), s2 = int(r, 2, 25), n1 = int(r, 5, 60) * 5, n2 = int(r, 5, 60) * 5, se = Math.sqrt(s1 ** 2 / n1 + s2 ** 2 / n2), z = (m2 - m1) / se; if (Math.abs(z) > 6) return null; const what = pick(r, ['crop per plant', 'waiting time', 'test score', 'mileage', 'blood pressure']);
    return nums(`Two independent groups are compared by their ${what}. Group A: ${n1} values, mean ${m1}, standard deviation ${s1}. Group B: ${n2} values, mean ${m2}, standard deviation ${s2}. What is the standard error of the difference of the means? And how many standard errors is B above A (minus: below)?`, [['Error', se, Math.max(0.0051, se * 0.004)], ['Test value', z, 0.0151]], ['The groups are independent, so the variances of the two means add up.', `$\\sqrt{\\frac{${s1}^2}{${n1}} + \\frac{${s2}^2}{${n2}}} \\approx ${round(se, 4)}$`, `$\\frac{${m2} - ${m1}}{${round(se, 4)}} \\approx ${round(z, 3)}$`, Math.abs(z) > 1.96 ? 'Beyond 1.96, so a two-sided test at 5% finds a difference.' : 'Within 1.96, so a two-sided test at 5% finds nothing.'], { data: { m1, m2, s1, s2, n1, n2 } });
  }],
  [1700, 120, (r) => {
    const n1 = int(r, 4, 60) * 10, n2 = int(r, 4, 60) * 10, x1 = int(r, 5, n1 - 5), x2 = int(r, 5, n2 - 5), p = (x1 + x2) / (n1 + n2), se = Math.sqrt(p * (1 - p) * (1 / n1 + 1 / n2)), z = (x2 / n2 - x1 / n1) / se; if (Math.abs(z) > 5 || Math.abs(z) < 0.05) return null; const [one, two, did] = pick(r, [['the old page', 'the new page', 'bought something'], ['the placebo', 'the drug', 'got better'], ['letter A', 'letter B', 'replied'], ['the old seed', 'the new seed', 'sprouted']]);
    return dp(`With ${one}, ${x1} of ${n1} ${did}. With ${two}, ${x2} of ${n2} did. If there were no difference, both groups would share one probability. Estimate it from all together. How many standard errors is the second share above the first (minus: below)?`, z, 2, [`Common share: $\\frac{${x1} + ${x2}}{${n1} + ${n2}} \\approx ${round(p, 6)}$`, `Standard error: $\\sqrt{${round(p, 6)} \\cdot ${round(1 - p, 6)}\\left(\\frac{1}{${n1}} + \\frac{1}{${n2}}\\right)} \\approx ${round(se, 5)}$`, `Difference: $\\frac{${x2}}{${n2}} - \\frac{${x1}}{${n1}} \\approx ${round(x2 / n2 - x1 / n1, 4)}$, so the test value is ${round(z, 3)}.`], { data: { x1, x2, n1, n2 } });
  }],
], '32.7');

const sorting = S('crowd-or-border', 'Learn the crowds, or the border', [
  [1700, 120, (r) => {
    const m0 = int(r, -9, 9), g = int(r, 1, 9), m1 = m0 + g, s = int(r, 1, 4), v = s * s, w = pick(r, [10, 20, 25, 40, 50, 60, 75, 80, 90]), k = g / v, b = Math.log(w / (100 - w)) - (m1 * m1 - m0 * m0) / (2 * v), [A, B] = pick(r, [['healthy', 'ill'], ['real', 'forged'], ['male', 'female'], ['normal', 'faulty']]);
    return nums(`A generative model describes the crowds: a measured $x$ is normal with mean $${m0}$ for “${A}” and $${m1}$ for “${B}”, both with standard deviation ${s}. ${w}% are “${B}”. Then $P(\\text{${B}} \\mid x) = \\frac{1}{1 + e^{-(wx + b)}}$, exactly the form that logistic regression learns directly. What are $w$ and $b$?`, [['w', k, 0.0051], ['b', b, 0.0105]], [`$wx + b$ is the logarithm of the odds: $\\ln\\frac{${tidy(w / 100)}}{${tidy(1 - w / 100)}} + \\frac{(x - ${par(m0)})^2 - (x - ${par(m1)})^2}{${2 * v}}$.`, `The squares of $x$ cancel, as both spreads are equal: $w = \\frac{${m1} - ${par(m0)}}{${v}} \\approx ${round(k, 4)}$.`, `$b = ${round(Math.log(w / (100 - w)), 4)} - \\frac{${m1 * m1} - ${m0 * m0}}{${2 * v}} \\approx ${round(b, 4)}$`, 'With different spreads a term with $x^2$ would stay, and the border could be two points.'], { data: { m0, m1, s, w } });
  }],
  [1850, 120, (r) => {
    const m0 = int(r, 0, 30), g = int(r, 2, 14), m1 = m0 + g, s = int(r, 1, 6), P = [1, 2, 5, 10, 20, 25, 40, 50, 60, 75, 80, 90], a = pick(r, P), c = pick(r, P), at = (w) => (m0 + m1) / 2 - ((s * s) / g) * Math.log(w / (100 - w)), k = pick(r, [2, 3, 4, 5, 9, 10, 20]); if (a === c || Math.abs(at(a) - (m0 + m1) / 2) > 60) return null;
    return nums(`Two crowds are normal with means ${m0} and ${m1}, both with standard deviation ${s}. In the training data ${a}% belong to the second. In real use it will be ${c}%. From which $x$ on is the second crowd more likely in the training data? And from which $x$ on in real use?`, [['Training', at(a), 0.0051], ['Real use', at(c), 0.0051]], [`At the border the odds are 1: $\\ln\\frac{w}{1 - w} + \\frac{${g}}{${s * s}}\\left(x - ${tidy((m0 + m1) / 2)}\\right) = 0$.`, `With $w = ${a / 100}$: $x \\approx ${round(at(a), 4)}$. With $w = ${c / 100}$: $x \\approx ${round(at(c), 4)}$.`, 'The crowds are the same, only their sizes have changed. A model of the crowds needs one new number.', 'A learned border alone must be moved too: its constant shifts by the change in the log odds.'], { data: { m0, m1, s, a, c, k } });
  }],
], '34.6');

const darts = S('darts-under-a-curve', 'Rejection sampling', [
  [1600, 110, (r) => {
    const a = int(r, 1, 6), b = int(r, 0, 5), K = (range(1, a + b + 1).reduce((x, y) => x * y, 1) / (range(1, a).reduce((x, y) => x * y, 1) * range(1, b).reduce((x, y) => x * y, 1))), top = a / (a + b), M = K * top ** a * (b ? (1 - top) ** b : 1), N = int(r, 2, 99) * 10, X = (n, x) => (n === 0 ? '' : n === 1 ? x : `${x}^${n}`);
    return nums(`You need draws with the density $f(x) = ${K}${X(a, 'x')}${X(b, '(1 - x)')}$ on $(0, 1)$. Throw points evenly into the box $0 < x < 1$, $0 < y < M$, and keep $x$ if the point lies below the curve. What is the smallest $M$ that works? And how many throws do ${N} draws take on average?`, [['M', M, 0.0051], ['Throws', N * M, Math.max(1, N * 0.006)]], [b ? `The curve is highest at $x = \\frac{${a}}{${a} + ${b}} = ${T(Q(a, a + b))}$.` : 'The curve rises all the way, so it is highest at $x = 1$.', `$M = f\\left(${b ? T(Q(a, a + b)) : 1}\\right) \\approx ${round(M, 4)}$`, `The area below the curve is 1 and the box has area $M$. So a throw is kept with probability $\\frac{1}{M} \\approx ${round(1 / M, 4)}$.`, `$${N} \\cdot ${round(M, 4)} \\approx ${round(N * M, 1)}$ throws.`], { data: { a, b, N } });
  }],
  [1700, 120, (r) => {
    const n = int(r, 3, 4), p = shares(r, n), q = shares(r, n); if (!p || !q) return null; const R = p.map((x, i) => x / q[i]), M = Math.max(...R), i = int(r, 0, n - 1), acc = R[i] / M; if (M < 1.05 || M > 9 || R[i] === M) return null;
    return nums(`You can draw from $q$, but want draws from $p$. A value $x$ drawn from $q$ is kept with probability $\\frac{p(x)}{M q(x)}$. Take the smallest $M$ that is allowed. With what probability is a drawn ${ABC[i]} kept? And how many draws from $q$ does one kept value take on average?`, [[`${ABC[i]} kept`, acc, 0.0051], ['Draws', M, 0.0051]], [`$\\frac{p}{q}$: ${R.map((x, j) => `${ABC[j]} ${round(x, 3)}`).join(', ')}. No kept share may be above 1, so $M \\approx ${round(M, 4)}$, the largest.`, `${ABC[i]} is kept with probability $\\frac{${round(R[i], 4)}}{${round(M, 4)}} \\approx ${round(acc, 4)}$.`, 'Over all values, a draw is kept with probability $\\sum q \\cdot \\frac{p}{Mq} = \\frac1M$.', `So one kept value takes $M \\approx ${round(M, 3)}$ draws on average.`], { data: { p, q, i }, show: { table: { head: ['', ...ABC.slice(0, n)], rows: [['$p$', ...p.map((x) => `${x}%`)], ['$q$', ...q.map((x) => `${x}%`)]] } } });
  }],
], '35.7');

const borel = S('built-from-intervals', 'Sets built from intervals', [
  [1650, 110, (r) => {
    const a = int(r, 0, 6), b = a + int(r, 2, 9), c = int(r, 1, 9), d = int(r, c + 2, 20), e = int(r, 2, 9), L = b - a;
    return claims(r, `These sets are made from intervals by taking countably many unions, intersections and complements, so all are Borel sets. $n$ runs through 1, 2, 3, … Which statements about their lengths are true?`, [
      ['shrink', (v) => `$\\bigcap_n \\left(${a}, ${a} + \\frac{${e}}{n}\\right)$ has length ${v}.`, 0, [e], `No number stays inside for all $n$. Not even ${a} is in it.`],
      ['outer', (v) => `$\\bigcap_n \\left(${a} - \\frac{${e}}{n}, ${b} + \\frac{${e}}{n}\\right)$ has length ${v}.`, L, [L + 2 * e, 0], `It is $[${a}, ${b}]$, with both ends.`],
      ['geo', (v) => `$\\bigcup_n \\left[n, n + \\frac{${c}}{${d}^n}\\right]$ has length $${v}$.`, Q(c, d - 1), [Q(c, d), 'infinite'].slice(0, 1), `The pieces don’t overlap: $\\frac{${c}}{${d}} + \\frac{${c}}{${d}^2} + \\cdots = ${T(Q(c, d - 1))}$.`],
      ['irr', (v) => `The numbers in $[${a}, ${b}]$ that are not fractions have length ${v}.`, L, [0], 'The fractions are countable, so they have length 0.'],
      ['rat', (v) => `The fractions in $[${a}, ${b}]$ have length ${v}.`, 0, [L], 'Single points have length 0, and there are only countably many.'],
      ['harm', (v) => `$\\bigcup_n \\left[0, ${b} - \\frac{1}{n}\\right]$ has length ${v}.`, b, [b - 1], `Everything below ${b} gets in at some $n$.`],
    ], { data: { a, b, c, d, e } });
  }],
  [1750, 120, (r) => {
    const k = int(r, 2, 4), I = range(1, k).map(() => { const a = int(r, 0, 14); return [a, a + int(r, 1, 12), r() < 0.5, r() < 0.5]; }); if (new Set(I.map(String)).size < k) return null; const pts = [...new Set(I.flatMap((x) => [x[0], x[1]]))], probe = pts.flatMap((x) => [x - 0.25, x, x + 0.25]), pat = new Set(probe.map((x) => I.map(([a, b, l, h]) => +((x > a || (l && x === a)) && (x < b || (h && x === b)))).join(''))), n = pat.size;
    const say = ([a, b, l, h]) => `$${l ? '[' : '('}${a}, ${b}${h ? ']' : ')'}$`;
    return nums(`On the real line you may only ask whether $x$ lies in ${list(I.map(say))}, and combine the answers. Into how many blocks do these questions cut the line, if a block holds all $x$ that give the same answers? And how many sets does the σ-algebra have that is made from these intervals?`, [['Blocks', n], ['Sets', 2 ** n]], [`List the possible answers, one yes or no for each interval. ${n} of the ${2 ** k} combinations occur.`, 'A block need not be one piece: outside all the intervals, left and right give the same answers.', `Each set of the σ-algebra is a union of blocks: $2^{${n}} = ${2 ** n}$.`, 'All Borel sets come from asking about every interval, not just these few.'], { data: { I } });
  }],
], '36.5');

const bracket = S('out-of-the-bracket', 'Known factors, from the definition', [
  [1550, 110, (r) => {
    const n = 6, k = int(r, 2, 4), X = range(1, n).map(() => int(r, -4, 12)), y1 = nonzero(r, -5, 8), y2 = nonzero(r, -5, 8), A = X.slice(0, k), B = X.slice(k), mA = Q(tot(A), k), mB = Q(tot(B), n - k), side = r() < 0.5, x = side ? Q(y1 * tot(A), k) : Q(y1 * tot(A) + y2 * tot(B), n); if (y1 === y2 || !tot(A) || !tot(B) || val(x) === 0) return null;
    return exact(`Six worlds are equally likely. The information $\\mathcal{G}$ tells only whether the world is one of the first ${k}. $Y$ is known from $\\mathcal{G}$. What is ${side ? `$E[XY \\mid \\mathcal{G}]$ in the first ${k} worlds` : '$E[XY]$, from $E[X \\mid \\mathcal{G}]$ and $Y$ alone'}?`, x, [`$E[X \\mid \\mathcal{G}]$ is $${T(mA)}$ in the first block and $${T(mB)}$ in the second.`, 'In each block $Y$ is a fixed number, so it can be taken out: $E[XY \\mid \\mathcal{G}] = Y \\cdot E[X \\mid \\mathcal{G}]$.', side ? `$${y1} \\cdot ${par(T(mA))} = ${T(x)}$` : `Average over the blocks: $\\frac{${k}}{6} \\cdot ${par(y1)} \\cdot ${par(T(mA))} + \\frac{${n - k}}{6} \\cdot ${par(y2)} \\cdot ${par(T(mB))} = ${T(x)}$`], { data: { X, k, y1, y2, side }, show: { table: { head: ['World', ...range(1, n).map(String)], rows: [['$X$', ...X.map((v) => `$${v}$`)], ['$Y$', ...range(1, n).map((i) => `$${i <= k ? y1 : y2}$`)]] } } });
  }],
  [1850, 140, (r) => {
    const y1 = nonzero(r, -20, 30), y2 = nonzero(r, -20, 30), [H, G] = pick(r, [['H', 'G'], ['A', 'B'], ['C', 'D'], ['A', 'G'], ['K', 'L']]); if (y1 === y2) return null; const S2 = (a, b) => `$${a} ${b < 0 ? '-' : '+'} ${Math.abs(b)}`;
    return proof(`$Y$ is ${y1 < 0 ? `$${y1}$` : y1} on an event $${H}$ of $\\mathcal{G}$, and ${y2 < 0 ? `$${y2}$` : y2} elsewhere. Then $E[XY \\mid \\mathcal{G}] = Y \\cdot M$, where $M = E[X \\mid \\mathcal{G}]$. “The total of $Z$ over $${G}$” means $E[Z 1_{${G}}]$.`, [
      `Take any event $${G}$ of $\\mathcal{G}$, and cut it into $${G} \\cap ${H}$ and $${G} \\cap ${H}^c$.`,
      `The total of $XY$ over $${G}$ is ${S2(`${y1}\\,E[X1_{${G} \\cap ${H}}]`, y2)}\\,E[X1_{${G} \\cap ${H}^c}]$, as $Y$ is a fixed number on each part.`,
      `Both parts are again events of $\\mathcal{G}$, so by the definition of $M$ one may write $M$ for $X$ in both terms.`,
      `Put together again, this is the total of $YM$ over $${G}$.`,
      `$YM$ can be read off from $\\mathcal{G}$, and its totals are right for every such $${G}$. So it is $E[XY \\mid \\mathcal{G}]$.`,
    ], ['The definition has two parts: known from the information, and the right totals.', 'From two values one goes on to staircases, and with monotone convergence to every $Y$.'], { data: { y1, y2 } });
  }],
], '38.5');

const squaresSum = S('adding-up-squares', 'Sums of squares', [
  [1350, 80, (r) => {
    const kind = int(r, 0, 2), n = int(r, 6, 60), s = (m) => (m * (m + 1) * (2 * m + 1)) / 6, a = int(r, 3, n - 2), c = int(r, 1, 6), d = int(r, 1, 12), e = int(r, 1, 9);
    if (kind === 0) return num(`What is $${a}^2 + ${a + 1}^2 + \\cdots + ${n}^2$?`, s(n) - s(a - 1), [`From 1 to ${n}: $\\frac{${n} \\cdot ${n + 1} \\cdot ${2 * n + 1}}{6} = ${s(n)}$`, `Take away 1 to ${a - 1}: $\\frac{${a - 1} \\cdot ${a} \\cdot ${2 * a - 1}}{6} = ${s(a - 1)}$`, `$${s(n)} - ${s(a - 1)} = ${s(n) - s(a - 1)}$`], { data: { kind, a, n } });
    if (kind === 1) return num(`What is $\\sum_{k=1}^{${n}} (${co(c)}k^2 + ${co(d)}k - ${e})$?`, c * s(n) + (d * n * (n + 1)) / 2 - e * n, [`$\\sum k^2 = \\frac{${n} \\cdot ${n + 1} \\cdot ${2 * n + 1}}{6} = ${s(n)}$ and $\\sum k = ${(n * (n + 1)) / 2}$`, `$${c === 1 ? '' : `${c} \\cdot `}${s(n)} + ${d === 1 ? '' : `${d} \\cdot `}${(n * (n + 1)) / 2} - ${n} \\cdot ${e} = ${c * s(n) + (d * n * (n + 1)) / 2 - e * n}$`], { data: { kind, c, d, e, n } });
    return num(`In how many ways can you mark a square with whole side length and sides along the lines, on a grid of ${n} by ${n + d} cells?`, tot(range(1, n).map((k) => k * (k + d))), [`A square of side $j$ fits in $(${n} - j + 1)(${n + d} - j + 1)$ places.`, `With $k = ${n} - j + 1$ this is $k(k + ${d})$. Add it up for $k = 1, \\dots, ${n}$.`, `$\\sum k^2 + ${co(d)}\\sum k = ${s(n)} + ${d === 1 ? '' : `${d} \\cdot `}${(n * (n + 1)) / 2} = ${s(n) + (d * n * (n + 1)) / 2}$`], { data: { kind, n, d } });
  }],
  [1550, 100, (r) => {
    const n = int(r, 3, 60), a = int(r, -5, 20), h = int(r, 1, 9), kind = +(r() < 0.65); if (kind) return exact(`$X$ takes each of the ${n} values $${a}, ${a + h}, \\dots, ${a + h * (n - 1)}$ with the same probability. What is its variance?`, Q(h * h * (n * n - 1), 12), [`$X = ${a - h} + ${co(h)}K$, where $K$ is uniform on $1, \\dots, ${n}$. The shift doesn’t matter, and the factor counts squared.`, `$E[K^2] = \\frac{(n+1)(2n+1)}{6} = ${T(Q((n + 1) * (2 * n + 1), 6))}$ and $E[K]^2 = ${T(Q((n + 1) ** 2, 4))}$, so $\\text{Var}(K) = \\frac{${n}^2 - 1}{12} = ${T(Q(n * n - 1, 12))}$.`, `${h === 1 ? 'That is also the variance of $X$.' : `$${h * h} \\cdot ${T(Q(n * n - 1, 12))} = ${T(Q(h * h * (n * n - 1), 12))}$`}`], { data: { n, a, h, kind } }, 9999);
    const w = (n * (n + 1)) / 2; return exact(`A number $K$ from 1 to ${n} is drawn so that $P(K = k)$ is proportional to $k$. What is $E[${h > 3 ? 'K' : `K + ${h}`}]$?`, h > 3 ? Q(2 * n + 1, 3) : Q(2 * n + 1 + 3 * h, 3), [`The weights add up to $1 + 2 + \\cdots + ${n} = ${w}$.`, `$E[K] = \\frac{1}{${w}}\\sum k \\cdot k = \\frac{${(n * (n + 1) * (2 * n + 1)) / 6}}{${w}} = ${T(Q(2 * n + 1, 3))}$`, 'It lies two thirds of the way up, as in a triangle that rises from 0.'], { data: { n, h, kind } });
  }],
], '39.7');

const binomial = S('brackets-multiplied', 'The binomial theorem', [
  [1350, 80, (r) => {
    const n = int(r, 3, 9), k = int(r, 1, n - 1), a = nonzero(r, -4, 5), b = nonzero(r, -4, 5), x = choose(n, k) * a ** k * b ** (n - k); if (Math.abs(x) > 60000 || (a === 1 && b === 1)) return null;
    return num(`What stands before $x^${k}$ when $(${co(a)}x ${b < 0 ? '-' : '+'} ${Math.abs(b)})^${n}$ is multiplied out?`, x, [`From ${n} brackets, choose the ${k} that give the $x$: $\\binom{${n}}{${k}} = ${choose(n, k)}$ ways.`, `Each way brings $${par(a)}^${k} \\cdot ${par(b)}^${n - k} = ${a ** k * b ** (n - k)}$.`, `$${choose(n, k)} \\cdot ${par(a ** k * b ** (n - k))} = ${x}$`], { data: { n, k, a, b } });
  }],
  [1550, 100, (r) => {
    const n = int(r, 3, 12), a = int(r, 2, 9), b = int(r, 1, 6), kind = int(r, 0, 3), full = (b + a) ** n, alt = (b - a) ** n, C = `\\binom{${n}}{k}`, B = b === 1 ? '' : ` \\cdot ${b}^{${n}-k}`; if (a === b) return null; const [ask, x, how] = [
      [`\\sum_{k=0}^{${n}} ${C} ${a}^k${B}`, full, [`This is $(${b} + ${a})^{${n}}$ multiplied out.`, `$${b + a}^{${n}} = ${full}$`]], [`\\sum_{k=1}^{${n}} ${C} ${a}^k${B}`, full - b ** n, [`With the term for $k = 0$ it would be $(${b} + ${a})^{${n}} = ${full}$.`, `That term is ${b ** n}. Take it away: $${full} - ${b ** n} = ${full - b ** n}$.`]],
      [`\\sum_{k=0}^{${n}} ${C} (-1)^k ${a}^k${B}`, alt, [`This is $(${b} - ${a})^{${n}}$ multiplied out.`, `$(${b - a})^{${n}} = ${alt}$`]], [`\\sum_{k \\text{ even}} ${C} ${a}^k${B}`, (full + alt) / 2, [`$(${b} + ${a})^{${n}} = ${full}$ has all terms, and $(${b} - ${a})^{${n}} = ${alt}$ has those with odd $k$ negative.`, 'Add the two: odd terms cancel, even ones count twice. So take half of the sum.']],
    ][kind]; if (Math.abs(x) > 300000) return null; const p = pick(r, ['What is', 'Work out']);
    return num(`${p} $\\displaystyle ${ask}$${kind === 3 ? `, for $k$ from 0 to ${n}` : ''}${p === 'What is' ? '?' : '.'}`, x, how, { data: { n, a, b, kind } });
  }],
], '39.10');

const slopes = S('slopes-by-rule', 'Chain rule and product rule', [
  [1350, 80, (r) => {
    const kind = int(r, 0, 3), a = nonzero(r, -5, 6), b = int(r, -9, 9), n = int(r, 2, 5), x = int(r, -3, 4), c = nonzero(r, -6, 6), pm = (k) => (k < 0 ? `- ${-k}` : `+ ${k}`); if (!b) return null; const u = a * x + b;
    const [f, y, how] = [
      [`(${co(a)}x ${pm(b)})^${n}`, n * u ** (n - 1) * a, [`Outer slope at the inner value, times inner slope: $${n}(${co(a)}x ${pm(b)})^{${n - 1}} \\cdot ${par(a)}$.`, `At $x = ${x}$ the bracket is ${u < 0 ? `$${u}$` : u}: $${n} \\cdot ${par(u)}^{${n - 1}} \\cdot ${par(a)} = ${n * u ** (n - 1) * a}$`]],
      [`x^${n}(${co(a)}x ${pm(b)})`, n * x ** (n - 1) * u + x ** n * a, ['One factor at a time: slope of the first times the second, plus the first times slope of the second.', `$${n}x^{${n - 1}}(${co(a)}x ${pm(b)}) + x^${n} \\cdot ${par(a)}$`, `At $x = ${x}$: $${n * x ** (n - 1)} \\cdot ${par(u)} + ${par(x ** n)} \\cdot ${par(a)} = ${n * x ** (n - 1) * u + x ** n * a}$`]],
      [`(x ${pm(c)})e^{${co(a)}x}`, 1 + c * a, [`Product and chain rule: $e^{${co(a)}x} + (x ${pm(c)}) \\cdot ${par(a)}e^{${co(a)}x}$.`, `At $x = 0$: $1 + ${par(c)} \\cdot ${par(a)} = ${1 + c * a}$`]],
      [`${co(c)}e^{${co(a)}x^2 ${pm(b)}x}`, c * b, [`Chain rule: the inner slope is $${2 * a}x ${pm(b)}$, so the slope is $${co(c)}(${2 * a}x ${pm(b)})e^{\\dots}$.`, `At $x = 0$: $${c} \\cdot ${par(b)} = ${c * b}$`]],
    ][kind], at = kind < 2 ? x : 0; if (Math.abs(y) > 9999) return null;
    return num(`What is the slope of $f(x) = ${f}$ at $x = ${at}$?`, y, how, { data: { kind, a, b, c, n, x: at } });
  }],
  [1600, 110, (r) => {
    const a = int(r, 1, 12), b = int(r, 1, 12), c = int(r, 1, 9), kind = int(r, 0, 2), X = (n, x) => (n === 1 ? x : `${x}^{${n}}`); if (gcd(a, b) > 1 && r() < 0.6) return null;
    if (kind === 0) return exact(`Where on $(0, ${c})$ is $f(x) = ${X(a, 'x')}${X(b, `(${c} - x)`)}$ highest?`, Q(a * c, a + b), [`Product and chain rule: $f'(x) = ${a}${a === 1 ? '' : X(a - 1, 'x')}${X(b, `(${c} - x)`)} - ${co(b)}${X(a, 'x')}${b === 1 ? '' : X(b - 1, `(${c} - x)`)}$`, `Divide by what both terms share: $${a}(${c} - x) = ${co(b)}x$.`, `$x = \\frac{${a * c}}{${a + b}}${T(Q(a * c, a + b)) === `\\frac{${a * c}}{${a + b}}` ? '' : ` = ${T(Q(a * c, a + b))}`}$. The slope is positive before and negative after.`], { data: { kind, a, b, c } });
    if (kind === 1) return exact(`Where is $f(x) = ${X(a, 'x')}e^{-${co(b)}x${c > 5 ? '' : `/${c + 1}`}}$, $x > 0$, highest?`, Q(a * (c > 5 ? 1 : c + 1), b), [`$f'(x) = e^{\\dots}\\left(${a}${a === 1 ? '' : X(a - 1, 'x')} - ${T(Q(b, c > 5 ? 1 : c + 1))}${X(a, 'x')}\\right)$`, `Divide by $${a === 1 ? 'e^{\\dots}' : `${X(a - 1, 'x')}e^{\\dots}`}$, which is positive: $${a} = ${T(Q(b, c > 5 ? 1 : c + 1))}x$.`, `$x = ${T(Q(a * (c > 5 ? 1 : c + 1), b))}$, the peak of a gamma density.`], { data: { kind, a, b, c } });
    const m = int(r, -9, 9); if (!m) return null; return num(`The slope of $f(x) = e^{-(x ${m < 0 ? `+ ${-m}` : `- ${m}`})^2/${2 * c}}$ is $g(x) \\cdot f(x)$. What is $g(${m + a * (b % 2 ? 1 : -1)})$? Give 3 decimal places if needed.`, (-a * (b % 2 ? 1 : -1)) / c, ['Chain rule: the slope of the exponent, times $f$ itself.', `The exponent has slope $-\\frac{x ${m < 0 ? `+ ${-m}` : `- ${m}`}}{${c}}$, so this is $g$.`, `$-\\frac{${par(a * (b % 2 ? 1 : -1))}}{${c}} \\approx ${round((-a * (b % 2 ? 1 : -1)) / c, 4)}$. It is 0 only at $${m}$, the top of the bell.`], { near: 0.0011, data: { kind, m, c, x: m + a * (b % 2 ? 1 : -1) } });
  }],
], '40.10');

const compose = S('one-after-another', 'One matrix after another', [
  [1350, 90, (r) => {
    const M = () => [[int(r, -3, 4), int(r, -3, 4)], [int(r, -3, 4), int(r, -3, 4)]], A = M(), B = M(), v = [int(r, -4, 5), int(r, -4, 5)], go = (P, [x, y]) => [P[0][0] * x + P[0][1] * y, P[1][0] * x + P[1][1] * y], b = go(B, v), w = go(A, b); if (!v[0] || !v[1] || !(b[0] || b[1]) || String(A) === String(B)) return null; const t = (u) => `(${u[0]}, ${u[1]})`;
    return nums(`$A = ${texMatrix(A)}$ and $B = ${texMatrix(B)}$. The matrix $AB$ is applied to the point $${t(v)}$. Where does it go?`, [['First', w[0]], ['Second', w[1]]], ['In $AB$ the right one acts first.', `$B$ sends $${t(v)}$ to $${t(b)}$.`, `$A$ sends this to $${t(w)}$.`, `The other order would give $${t(go(B, go(A, v)))}$.`], { data: { A, B, v } });
  }],
  [1550, 120, (r) => {
    const M = () => [[int(r, -3, 4), int(r, -3, 4)], [int(r, -3, 4), int(r, -3, 4)]], A = M(), B = M(), mul = (P, R) => [0, 1].map((i) => [0, 1].map((j) => P[i][0] * R[0][j] + P[i][1] * R[1][j])), D = (P) => P[0][0] * P[1][1] - P[0][1] * P[1][0], C = mul(A, B), E = mul(B, A), t = (u) => `(${u[0]}, ${u[1]})`, col = (P, j) => [P[0][j], P[1][j]]; if (!D(A) || !D(B) || r() < (String(C) === String(E) ? 0 : 0.2)) return null; const vec = (id, text, right, wrong, why) => { const ok = r() < 0.5 || String(right) === String(wrong), u = ok ? right : wrong; return [id, text(t(u)), ok, why, u]; };
    const list6 = [vec('first', (s) => `$AB$ sends $(1, 0)$ to $${s}$.`, col(C, 0), col(E, 0), 'It is $A$ times the first column of $B$.'), vec('second', (s) => `$BA$ sends $(0, 1)$ to $${s}$.`, col(E, 1), col(C, 1), 'It is $B$ times the second column of $A$.')];
    return claims(r, `$A = ${texMatrix(A)}$ and $B = ${texMatrix(B)}$. Which statements are true?`, [
      ...list6.map((x) => x.slice(0, 4)),
      ['det', (v) => `$\\det(AB) = ${v}$`, D(A) * D(B), [D(A) + D(B), -D(A) * D(B)], `$\\det A = ${D(A)}$ and $\\det B = ${D(B)}$. Areas are stretched one after the other, so the factors multiply.`],
      ['comm', '$AB = BA$', String(C) === String(E), String(C) === String(E) ? 'Here the order happens not to matter.' : `The entries are not all equal: $AB = ${texMatrix(C)}$, $BA = ${texMatrix(E)}$.`],
      ['area', (v) => `$BA$ turns a square of area 1 into a shape of area ${v}.`, Math.abs(D(A) * D(B)), [Math.abs(D(A)) + Math.abs(D(B)), Math.abs(D(A))], 'The size of the determinant is the factor for areas. It is the same for $AB$ and $BA$.'],
      ['trace', (v) => `The diagonal of $AB$ adds up to $${v}$.`, C[0][0] + C[1][1], [A[0][0] + A[1][1] + B[0][0] + B[1][1], (A[0][0] + A[1][1]) * (B[0][0] + B[1][1])], 'Work out the two entries, each a row of $A$ times a column of $B$.'],
    ], { data: { A, B, said: Object.fromEntries(list6.map((x) => [x[0], x[4]])) } });
  }],
], '40.11');

void shuffle; void sig; void dp;
export default { 31: [which, stopping], 32: [groups], 34: [sorting], 35: [darts], 36: [borel], 38: [bracket], 39: [squaresSum, binomial], 40: [slopes, compose] };
