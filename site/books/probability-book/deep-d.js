// Harder problems with a typed answer, on ideas that chapters 14 to 35 had left out or only touched.
import { int, pick, round, choose, sample } from '../kit.js';
import { Q, T, add, sub, mul, div, val, range, tidy, dp, sig, num, nums, exact, truths, co, erf, fig, list, S } from './tools.js';

const total = (xs) => xs.reduce((a, b) => a + b, 0), Phi = (z) => (1 + erf(z / Math.SQRT2)) / 2;
/** Half a unit in the last place shown, with room for one rounding on the way unless the value is small. */
const two = (x, d = 2) => Math.max(0.55 * 10 ** -d, Math.min(1.5 * 10 ** -d, Math.abs(x) * 0.03), Math.abs(x) * 0.004);
/** A rounded value with the sign that belongs before it. */
const about = (x, d) => `${Math.abs(round(x, d) - x) < 1e-9 ? '=' : '\\approx'} ${round(x, d)}`;
/** Weights and times are above 0 for all purposes, and the total found is one that could well happen. */
const plausible = (m, v, d) => m.every((x, i) => x * x >= 16 * v[i]) && d * d <= 9 * total(v);

// ---------- 14: normal variables when their total is known.
const giventotal = S('given-the-total', 'When the total is known', [
  [1700, 120, (r) => {
    const v1 = int(r, 1, 30), v2 = int(r, 1, 30), V = v1 + v2, m1 = int(r, 5, 80), m2 = int(r, 5, 80), d = int(r, 1, 20) * pick(r, [1, -1]), s = m1 + m2 + d, m = m1 + (v1 * d) / V, v = (v1 * v2) / V, [a, b, t] = pick(r, [['A crate', 'its lid', 'weigh'], ['A tin', 'its contents', 'weigh'], ['A pump', 'its battery', 'weigh']]); if (!plausible([m1, m2], [v1, v2], d)) return null;
    return nums(`${a} has a normal weight with mean ${m1} and variance ${v1}, and ${b} one with mean ${m2} and variance ${v2}, independently (in grams). Together they ${t} ${s}. Given this, what are the mean and the variance of the first weight? Give 2 decimal places.`, [['Mean', m, 0.015], ['Variance', v, two(v)]], [
      `The total is expected to be ${m1 + m2}. It is ${Math.abs(d)} ${d > 0 ? 'more' : 'less'}, and its variance is $${v1} + ${v2} = ${V}$.`, `Each part takes a share of this surprise in proportion to its variance: $${m1} ${d < 0 ? '-' : '+'} \\frac{${v1}}{${V}} \\cdot ${Math.abs(d)} \\approx ${round(m, 3)}$.`, `The variance left is $${v1} - \\frac{${v1}^2}{${V}} = \\frac{${v1} \\cdot ${v2}}{${V}} \\approx ${round(v, 3)}$. It does not depend on the total that was found.`,
    ], { data: { v1, v2, m1, m2, s } });
  }],
  [1900, 150, (r) => {
    const v = [int(r, 1, 20), int(r, 1, 20), int(r, 1, 20)], V = total(v), m = [int(r, 5, 60), int(r, 5, 60), int(r, 5, 60)], d = int(r, 1, 25) * pick(r, [1, -1]), s = total(m) + d, i = int(r, 0, 2), j = (i + 1) % 3, k = (i + 2) % 3, E = m[i] + (v[i] * d) / V, c = (-v[i] * v[j]) / V, W = v[i] + v[j] - (v[i] + v[j]) ** 2 / V, say = ['first', 'second', 'third'], kind = r() < 0.5; if (!plausible(m, v, d)) return null;
    return nums(`Three stages of a journey take independent normal times with means ${m[0]}, ${m[1]}, ${m[2]} and variances ${v[0]}, ${v[1]}, ${v[2]} (in minutes). The whole journey took ${s} minutes. Given this, what is the mean of the ${say[i]} time, and what is ${kind ? `the covariance of the ${say[i]} and the ${say[j]}` : `the variance of the ${say[i]} and ${say[j]} together`}? Give 2 decimal places.`, [['Mean', E, 0.015], [kind ? 'Covariance' : 'Variance', kind ? c : W, two(kind ? c : W)]], [
      `The journey took ${Math.abs(d)} minutes ${d > 0 ? 'longer' : 'less'} than the ${total(m)} expected, and its variance is ${V}.`, `The ${say[i]} time takes its share of this: $${m[i]} ${d < 0 ? '-' : '+'} \\frac{${v[i]}}{${V}} \\cdot ${Math.abs(d)} \\approx ${round(E, 3)}$.`,
      ...(kind ? [`Without the condition the covariance is 0. Knowing the total takes away $\\frac{${v[i]} \\cdot ${v[j]}}{${V}}$, the product of the covariances with the total over its variance.`, `So it is $-\\frac{${v[i]} \\cdot ${v[j]}}{${V}} \\approx ${round(c, 3)}$: with a fixed total, more in one stage means less in the others.`]
        : [`When the total is known, the two together are the total less the ${say[k]} time. So they vary just as much as that one does.`, `That is $${v[k]} - \\frac{${v[k]}^2}{${V}} \\approx ${round(W, 3)}$.`]),
    ], { data: { v, m, s, i, j, kind } });
  }],
], '14.9');

// ---------- 15: which of two patterns comes first.
const COIN = [[1, 2], [1, 3], [2, 3], [1, 4], [3, 4], [1, 5], [2, 5], [3, 5], [4, 5], [1, 6], [5, 6], [2, 7], [3, 7], [4, 7], [5, 7], [3, 8], [5, 8], [3, 10], [7, 10]];
const allPatterns = (n) => range(0, 2 ** n - 1).map((k) => range(0, n - 1).map((i) => 'HT'[(k >> i) & 1]).join(''));
/** Where the game stands: the longest end of the tosses that begins one of the patterns. */
const stage = (seen, A, B) => { for (let i = 0; i <= seen.length; i++) { const e = seen.slice(i); if (A.startsWith(e) || B.startsWith(e)) return e; } return ''; };
/** Solves a small linear system in exact fractions. */
const solve = (M, b) => { const n = b.length, A = M.map((w, i) => [...w.map((x) => Q(...x)), b[i]]); for (let c = 0; c < n; c++) { const p = range(c, n - 1).find((i) => A[i][c][0]); [A[c], A[p]] = [A[p], A[c]]; for (let i = 0; i < n; i++) if (i !== c && A[i][c][0]) { const f = div(A[i][c], A[c][c]); for (let j = c; j <= n; j++) A[i][j] = sub(A[i][j], mul(f, A[c][j])); } } return A.map((w, i) => div(w[n], w[i])); };
const race = (p, A, B) => {
  const at = [...new Set([...range(0, A.length - 1).map((i) => A.slice(0, i)), ...range(0, B.length - 1).map((i) => B.slice(0, i))])], q = sub(1, p), M = at.map((_, i) => at.map((_, j) => (i === j ? [1, 1] : [0, 1]))), win = at.map(() => [0, 1]), to = at.map(() => ({}));
  at.forEach((s, i) => ['H', 'T'].forEach((x) => { const w = x === 'H' ? p : q, e = stage(s + x, A, B); to[i][x] = e; if (e === A) win[i] = add(win[i], w); else if (e !== B) M[i][at.indexOf(e)] = sub(M[i][at.indexOf(e)], w); }));
  return { at, to, first: solve(M, win), time: solve(M, at.map(() => [1, 1])) };
};
const raceAsk = (r, p, A, B, time) => {
  const { at, to, first, time: long } = race(p, A, B), x = time ? long[0] : first[0], v = time ? 't' : 'h', name = (e) => (e ? `${v}_{\\text{${e}}}` : v), q = sub(1, p), end = (e) => (e === A ? (time ? '0' : '1') : e === B ? '0' : name(e));
  return exact(`A coin lands heads with probability $${T(p)}$. It is tossed until ${A} or ${B} appears in consecutive tosses. What is ${time ? 'the expected number of tosses' : `the probability that ${A} comes first`}?`, x, [
    `Of the tosses so far only an end that begins one of the patterns matters: ${list(at.map((e) => (e ? e : 'nothing')))}.`,
    `Let $${v}$ with such an end be the ${time ? 'mean number of tosses still to come' : `probability that ${A} comes first`} from there. One more toss gives an equation for each, for example $${name(at.at(-1))} = ${time ? '1 + ' : ''}${T(p)} \\cdot ${end(to.at(-1).H)} + ${T(q)} \\cdot ${end(to.at(-1).T)}$.`,
    `Solved from the longest ends back: $${at.slice(1).map((e, i) => `${name(e)} = ${T((time ? long : first)[i + 1])}`).join(',\\ ')}$.`, `From the start it is $${T(x)}$.${time || p[0] * 2 !== p[1] || A.length !== B.length || val(x) === 0.5 ? '' : ` With a fair coin both patterns are equally likely in any ${A.length} given tosses, and still the race is uneven.`}`,
  ], { data: { p, A, B, time } }, 9999);
};
const patterns = S('race-of-patterns', 'Which pattern comes first', [
  [1850, 150, (r) => { const long = allPatterns(3), short = allPatterns(2), A = pick(r, short), B = pick(r, r() < 0.3 ? short : long); if (A === B || B.includes(A)) return null; if (A.slice(0, -1) === B.slice(0, -1)) return null; const flip = r() < 0.5; return raceAsk(r, Q(...pick(r, COIN)), flip ? B : A, flip ? A : B, r() < 0.4); }],
  [2100, 210, (r) => { const [A, B] = sample(r, allPatterns(3), 2); if (A.slice(0, -1) === B.slice(0, -1)) return null; return raceAsk(r, Q(...pick(r, COIN)), A, B, r() < 0.35); }],
], '15.8');

// ---------- 16: the last of many exponential waits.
const slowest = S('slowest-of-many', 'The last one to finish', [
  [1850, 120, (r) => {
    const n = int(r, 3, 12), m = int(r, 2, 60), E = m * total(range(1, n).map((k) => 1 / k)), V = m * Math.sqrt(total(range(1, n).map((k) => 1 / k ** 2))), [what, does] = pick(r, [['runners', 'are home'], ['downloads', 'are finished'], ['parcels', 'have arrived'], ['machines', 'have stopped']]);
    return nums(`${n} ${what} start together and need independent exponential times with mean ${m} minutes. What are the mean and the standard deviation of the time until all of them ${does}? Give 2 decimal places.`, [['Mean', E, two(E)], ['Standard deviation', V, two(V)]], [
      `While $k$ are still going, the next one ends after an exponential time with mean $\\frac{${m}}{k}$. These gaps are independent.`, `Mean: $${m}\\left(1 + \\frac12 + \\cdots + \\frac{1}{${n}}\\right) ${about(E, 3)}$.`, `The variance of an exponential is its mean squared, so it is $${m}^2\\left(1 + \\frac{1}{2^2} + \\cdots + \\frac{1}{${n}^2}\\right) ${about(V * V, 2)}$, with root ${round(V, 3)}.`,
    ], { data: { n, m } });
  }],
  [1900, 130, (r) => {
    const m = int(r, 2, 40), t = int(r, 2 * m, 8 * m), c = pick(r, [0.5, 0.6, 0.7, 0.75, 0.8, 0.9, 0.95]), x = Math.log(c) / Math.log(1 - Math.exp(-t / m)), n = Math.floor(x); if (n < 3 || n > 900 || x - n < 0.02 || x - n > 0.98) return null;
    return num(`Jobs run side by side and take independent exponential times with mean ${m} seconds. All of them should be finished within ${t} seconds with probability at least ${c}. How many jobs can you start at most?`, n, [`One job is finished in time with probability $p = 1 - e^{-${t}/${m}} \\approx ${fig(1 - Math.exp(-t / m), 6)}$.`, `All $n$ are with probability $p^n$. So $n \\le \\frac{\\ln ${c}}{\\ln p} \\approx ${round(x, 2)}$.`, `So ${n} jobs at most. Waiting ${m} seconds longer would allow about 2.7 times as many.`], { near: Math.floor(n * 0.004), data: { m, t, c } });
  }],
  [2100, 150, (r) => {
    if (r() < 0.5) { const m = int(r, 2, 60), x = round(m * (int(r, -12, 35) / 10), 1), p = 1 - Math.exp(-Math.exp(-x / m)); if (!x) return null; return dp(`$M_n$ is the longest of $n$ independent exponential waits with mean ${m}. What does the probability of $M_n > ${m}\\ln n ${x < 0 ? '-' : '+'} ${Math.abs(x)}$ tend to as $n \\to \\infty$?`, p, 3, [`One wait is longer than this with probability $e^{-\\ln n ${x < 0 ? '+' : '-'} ${Math.abs(x)}/${m}} = \\frac1n e^{${x < 0 ? '' : '-'}${Math.abs(x)}/${m}} \\approx \\frac{${fig(Math.exp(-x / m), 5)}}{n}$.`, `None of $n$ is with probability $\\left(1 - \\frac{${fig(Math.exp(-x / m), 5)}}{n}\\right)^n \\to e^{-${fig(Math.exp(-x / m), 5)}} \\approx ${round(1 - p, 4)}$.`, `So the limit is about ${round(p, 4)}. The longest wait grows like $\\ln n$, but its spread stays the same.`], { data: { kind: 0, m, x } }); }
    const a = pick(r, [0.5, 1, 1.5, 2, 2.5, 3, 4]), c = int(r, 1, 30), x = tidy(c * (int(r, 5, 40) / 10)), y = (c / x) ** a, p = Math.exp(-y), pw = a === 1 ? '' : `^{${a}}`, root = a === 1 ? 'n' : a === 0.5 ? 'n^2' : a === 2 ? '\\sqrt n' : `n^{1/${a}}`; if (p > 0.97 || p < 0.03) return null;
    return dp(`Losses are independent, with $P(X > x) = ${a === 1 ? `\\frac{${c}}{x}` : `\\left(\\frac{${c}}{x}\\right)${pw}`}$ for $x \\ge ${c}$. $M_n$ is the largest of $n$ losses. What does the probability of $M_n \\le ${co(x)}${root}$ tend to as $n \\to \\infty$?`, p, 3, [`One loss is larger than $${co(x)}${root}$ with probability $\\frac1n\\left(\\frac{${c}}{${x}}\\right)${pw} \\approx \\frac{${fig(y, 5)}}{n}$, once $n$ is large.`, `None of $n$ is with probability $\\left(1 - \\frac{${fig(y, 5)}}{n}\\right)^n \\to e^{-${fig(y, 5)}} \\approx ${round(p, 4)}$.`, 'With such heavy tails the largest loss grows like a power of $n$, and its spread grows with it.'], { data: { kind: 1, a, c, x } });
  }],
], '16.10');

// ---------- 24: the law of a chain that has not yet been absorbed.
const doomed = (r) => { const N = pick(r, [10, 20, 25, 25]), a = int(r, 1, N - 2), b = int(r, 1, N - a), c = int(r, 1, N - 1), d = int(r, 1, N - c), D = (a - d) ** 2 + 4 * b * c, s = Math.sqrt(D); if (!Number.isInteger(s) || (a + b === N && c + d === N) || a + b === c + d) return null; const th = Q(a + d + s, 2 * N); return { N, a, b, c, d, th, left: sub(th, Q(a, N)) }; };
const LIFE = [['A machine', 'running well', 'running badly', 'breaks for good', 'in use'], ['A lizard', 'on the shore', 'in the forest', 'dies', 'alive'], ['A small firm', 'in profit', 'in debt', 'closes', 'open']];
const lives = ([who, one, other, end]) => `${who} is ${one} or ${other}. The table shows how likely each is a week later. Otherwise it ${end} during that week.`;
const table = ({ N, a, b, c, d }, [, one, other]) => ({ show: { table: { head: ['Now', `Then ${one}`, `Then ${other}`], rows: [[one, a / N, b / N], [other, c / N, d / N]].map(([x, u, v]) => [x, String(u), String(v)]) } }, data: { N, a, b, c, d } });
const alive = S('settled-while-alive', 'The law of those who are left', [
  [2000, 170, (r) => {
    const g = doomed(r); if (!g) return null; const { N, a, b, c, d, th, left } = g, life = pick(r, LIFE), [, one, other, , still] = life, w = div(Q(c, N), add(Q(c, N), left));
    return nums(`${lives(life)} Of those still ${still} after a very long time, what share is ${one}? And what share of them is still ${still} a week later? Give 3 decimal places.`, [[`Share ${one}`, val(w), 0.0015], [`Still ${still} a week later`, val(th), 0.0015]], [
      `Let the survivors have the shares $v_1, v_2$ (${one}, ${other}). A week later $${a / N}v_1 + ${c / N}v_2$ and $${b / N}v_1 + ${d / N}v_2$ are left. The shares have settled when this is $\\theta v_1$ and $\\theta v_2$.`, `So $\\theta$ solves $(\\theta - ${a / N})(\\theta - ${d / N}) = ${b / N} \\cdot ${c / N}$. The larger solution, $\\theta = ${fig(val(th), 6)}$, belongs to positive shares.`, `Then $\\frac{v_2}{v_1} = \\frac{\\theta - ${a / N}}{${c / N}} ${about(val(left) / (c / N), 4)}$, so $v_1 ${about(val(w), 4)}$.`,
    ], table(g, life));
  }],
  [2150, 190, (r) => {
    const g = doomed(r); if (!g) return null; const { N, a, b, c, d, th, left } = g, life = pick(r, LIFE), [, one, other, , still] = life, x = div(Q(b, N), left); if (x[0] === x[1]) return null;
    return exact(`${lives(life)} After a very long time, how many times as likely is it to be still ${still} if it started ${one} as if it started ${other}?`, x, [
      `Let $u_1, u_2$ be the chances to be still ${still} after $n$ weeks from the two starts. A week earlier they were smaller by a factor that settles at some $\\theta$.`, `The first week gives $\\theta u_1 = ${a / N}u_1 + ${b / N}u_2$ and $\\theta u_2 = ${c / N}u_1 + ${d / N}u_2$. So $(\\theta - ${a / N})(\\theta - ${d / N}) = ${b / N} \\cdot ${c / N}$, and the larger solution is $\\theta = ${T(th)}$.`, `So $\\frac{u_1}{u_2} = \\frac{${b / N}}{\\theta - ${a / N}} = ${T(x)}$. The start still matters, although both chances tend to 0.`,
    ], table(g, life), 999);
  }],
], '24.10');

// ---------- 26: the last tie.
const u = (k) => { let x = 1; for (let i = 1; i <= k; i++) x *= (2 * i - 1) / (2 * i); return x; };
const lasttie = S('last-tie', 'When was the last tie?', [
  [1900, 130, (r) => {
    const n = int(r, 4, 70), k = int(r, 0, n), x = u(k) * u(n - k), B = (j) => `\\binom{${2 * j}}{${j}}\\frac{1}{2^{${2 * j}}}`, one = (j) => (j ? `$${B(j)} \\approx ${fig(u(j), 5)}$` : null); if (x < 0.004) return null;
    return dp(`Ann and Ben toss a fair coin ${2 * n} times. Heads is a point for Ann, tails a point for Ben. What is the probability that they were level for the last time ${k ? `after exactly ${2 * k} tosses` : 'before the first toss'}?`, x, 4, [
      k ? `They are level after ${2 * k} tosses with probability ${one(k)}.` : 'So the score is never level again after the start.', n > k ? `After that there must be no tie in ${2 * (n - k)} tosses. Mirroring paths shows that this is as likely as a tie at the very end of them: ${one(n - k)}.` : 'That is the end of the game, so nothing more is asked.', `So the probability is $${k ? fig(u(k), 5) : 1} \\cdot ${n > k ? fig(u(n - k), 5) : 1} \\approx ${round(x, 5)}$.`,
    ], { data: { n, k } });
  }],
  [2100, 150, (r) => {
    const F = (x) => (2 / Math.PI) * Math.asin(Math.sqrt(x)), a = int(r, 0, 90), b = r() < 0.35 ? 100 : int(r, a + 3, 99), n = 1000 * int(r, 10, 99), x = F(b / 100) - F(a / 100), from = a === 0 ? `in the first ${b}% of the game` : b === 100 ? `in the last ${100 - a}% of the game` : `between ${a}% and ${b}% of the way through`; if (a === 0 && b === 100) return null;
    return dp(`Two equally good players play ${n} rounds, each a point for one of them. What is the probability that the score was level for the last time ${from}?`, x, 3, [
      `Level for the last time after $2k$ of $2n$ rounds has probability $u_ku_{n-k}$ with $u_k \\approx \\frac{1}{\\sqrt{\\pi k}}$. So the share $x = \\frac kn$ has density $\\frac{1}{\\pi\\sqrt{x(1 - x)}}$.`, 'The area under it up to $x$ is $\\frac2\\pi\\arcsin\\sqrt x$.', `${b === 100 ? `$1 - \\frac2\\pi\\arcsin\\sqrt{${a / 100}}` : a ? `$\\frac2\\pi\\left(\\arcsin\\sqrt{${b / 100}} - \\arcsin\\sqrt{${a / 100}}\\right)` : `$\\frac2\\pi\\arcsin\\sqrt{${b / 100}}`} \\approx ${round(x, 4)}$. The number of rounds does not matter, as long as it is large.`,
    ], { ...(x < 0.03 ? { near: 0.0008 } : {}), data: { a, b, n } });
  }],
], '26.6');

// ---------- 27: one line for all desks.
const joined = S('one-line-or-two', 'One line or two', [
  [1800, 130, (r) => {
    const m = int(r, 5, 60), l = int(r, Math.ceil(0.4 * m), m - 1), p = l / m, W1 = (60 * p) / (m - l), W2 = (60 * p * p) / (m * (1 - p * p)), [who, at] = pick(r, [['callers', 'agents'], ['customers', 'cashiers'], ['lorries', 'loading bays'], ['patients', 'nurses']]);
    return nums(`Two ${at} can each serve ${m} ${who} an hour, in exponential times. To each, ${l} ${who} an hour come at random. What is the mean wait in line, in minutes, if each has a line of its own? And if there is one line for both? Give 2 decimal places.`, [['Own lines', W1, two(W1)], ['One line', W2, two(W2)]], [
      `The load is $\\rho = \\frac{${l}}{${m}} \\approx ${fig(p)}$ in both cases. With its own line the mean wait is $\\frac{\\rho}{${m} - ${l}}$ hours, which is ${round(W1, 3)} minutes.`, `With one line the balance gives $p_1 = 2\\rho p_0$ and then a factor $\\rho$ for each further person, with $p_0 = \\frac{1 - \\rho}{1 + \\rho}$.`, `So $\\frac{2\\rho^3}{1 - \\rho^2}$ people are in line on average. Divided by the $2 \\cdot ${l}$ who come in an hour, that is $\\frac{\\rho^2}{${m}(1 - \\rho^2)}$ hours, which is ${round(W2, 3)} minutes.`,
    ], { data: { m, l } });
  }],
  [1900, 140, (r) => {
    const m = int(r, 4, 40), l = int(r, 1, 2 * m - 1), p = l / 2 / m, A = 60 / (2 * m - l), B = 60 / (m * (1 - p * p)); if (B > 400) return null;
    return nums(`Print jobs come at random, ${l} an hour. You can buy one printer that handles ${2 * m} jobs an hour, or two that handle ${m} each and share one line. All printing times are exponential. How many minutes does a job spend there on average, waiting and printing, with the one and with the two? Give 2 decimal places.`, [['One fast printer', A, two(A)], ['Two slower ones', B, two(B)]], [
      `One fast printer is an M/M/1 queue: $\\frac{1}{${2 * m} - ${l}}$ hours, which is ${round(A, 3)} minutes.`, `For the two, $\\rho = \\frac{${l}}{${2 * m}} \\approx ${fig(p)}$. The wait in line is $\\frac{\\rho^2}{${m}(1 - \\rho^2)}$ hours and the printing $\\frac{1}{${m}}$, together $\\frac{1}{${m}(1 - \\rho^2)}$ hours, which is ${round(B, 3)} minutes.`, `The one fast printer is better by the factor $\\frac{2}{1 + \\rho} \\approx ${round(2 / (1 + p), 3)}$: a single job never uses both of the slower ones.`,
    ], { data: { m, l } });
  }],
  [2050, 170, (r) => {
    const c = pick(r, [3, 4, 5]), m = int(r, 2, 20), l = int(r, m, c * m - 1), a = l / m, f = [1, 1, 2, 6, 24, 120], low = total(range(0, c - 1).map((k) => a ** k / f[k])), rho = a / c, top = a ** c / f[c] / (1 - rho), x = top / (low + top); if (x < 0.03) return null;
    return dp(`A clinic has ${c} doctors. Patients come at random, ${l} an hour, and join one common line. Each doctor sees ${m} an hour, in exponential times. In the long run, what is the probability that a new patient has to wait?`, x, 3, [
      `Balance: $p_k = \\frac{a^k}{k!}p_0$ up to $k = ${c}$, where $a = \\frac{${l}}{${m}}$. Beyond that each step has the factor $\\rho = \\frac{${l}}{${c * m}} \\approx ${fig(rho)}$.`, `In units of $p_0$, the states with a free doctor add up to ${fig(low)}, and those with none free to $\\frac{a^${c}}{${c}!} \\cdot \\frac{1}{1 - \\rho} \\approx ${fig(top)}$.`, `Patients who come at random find each state as often as it occurs. So the probability is $\\frac{${fig(top)}}{${fig(low)} + ${fig(top)}} \\approx ${round(x, 4)}$.`,
    ], { near: 0.002, data: { c, m, l } });
  }],
], '27.4');

// ---------- 28: the first time a walk stands at a level.
const lfact = (n) => { let s = 0; for (let i = 2; i <= n; i++) s += Math.log(i); return s; };
const firsttime = S('first-time-there', 'The first time at a level', [
  [1900, 130, (r) => {
    const k = int(r, 1, 8), h = int(r, 1, 16), n = k + 2 * h, w = pick(r, [0.5, 0.5, 0.35, 0.4, 0.45, 0.48, 0.52, 0.55, 0.6, 0.65, 0.7]), at = choose(n, h) * w ** (n - h) * (1 - w) ** h, x = (k * at) / n; if (x < 0.002) return null;
    return dp(`A game gives you a point with probability ${w} and takes one away otherwise. You start at 0, and points may be negative. What is the probability that you are at ${k} for the first time after exactly ${n} rounds?`, x, 4, [
      `To be at ${k} after ${n} rounds you win ${n - h} and lose ${h}: $\\binom{${n}}{${h}} \\cdot ${w}^{${n - h}} \\cdot ${tidy(1 - w)}^{${h}} \\approx ${fig(at, 5)}$.`, `Read such a path backwards. The level was not reached earlier exactly when the wins stay ahead all the way, as in a ballot of ${n - h} against ${h}.`, `By the ballot theorem that is the share $\\frac{${n - h} - ${h}}{${n}} = ${T(Q(k, n))}$ of the paths: $${T(Q(k, n))} \\cdot ${fig(at, 5)} \\approx ${round(x, 5)}$.`,
    ], { data: { k, n, w } });
  }],
  [2100, 150, (r) => {
    const k = int(r, 1, 60), c = int(r, 5, 50) / 1000; let lo = 0, hi = 1; for (let i = 0; i < 60; i++) { const y = (lo + hi) / 2; if (2 * Phi(y) - 1 < c) lo = y; else hi = y; } const n = (k / lo) ** 2;
    return sig(`Many fair walks start at 0 and move 1 up or 1 down at each step. After about how many steps have all but ${tidy(100 * c)}% of them been at ${k}?`, n, [
      `By mirroring, the chance not to have been at ${k} by step $n$ is the chance to stand between $-${k}$ and ${k} then.`, `For large $n$ that is a narrow strip in the middle of a bell with standard deviation $\\sqrt n$. So it is about $\\frac{2 \\cdot ${k}}{\\sqrt{2\\pi n}}$, its width times the height of the bell.`, `This is ${tidy(c)} for $n \\approx \\frac{2}{\\pi} \\cdot \\left(\\frac{${k}}{${tidy(c)}}\\right)^2 \\approx ${fig((2 * k * k) / Math.PI / c / c, 4)}$.`, 'Every walk gets there. But the chance to be late falls only like $\\frac{1}{\\sqrt n}$, so the mean time is infinite.',
    ], { near: n * 0.012, data: { k, c } });
  }],
], '26.7');

// ---------- 29: Brownian motion with a drift between two walls.
const wind = S('two-walls-and-a-wind', 'Two walls and a wind', [
  [1950, 140, (r) => {
    const m = int(r, 1, 30) / 10, s = int(r, 1, 9), a = int(r, 1, 30), b = int(r, 1, 30), q = (2 * m) / (s * s), P = (1 - Math.exp(-q * a)) / (1 - Math.exp(-q * (a + b))); if (P > 0.985 || P < 0.02 || q * a < 0.03) return null; const down = r() < 0.4, x = down ? 1 - P : P;
    return dp(`A tank holds ${a} litres and has room for ${b} more. Its content moves like a Brownian motion: it grows by ${m} an hour on average, with standard deviation ${s} for one hour. What is the probability that it is ${down ? 'empty before it is full' : 'full before it is empty'}?`, x, 3, [
      `Let $X$ be the change so far, and look for a power that is fair: $e^{-cX}$ is a martingale when $\\frac{${s}^2}{2}c^2 = ${m}c$, so for $c = \\frac{2 \\cdot ${m}}{${s}^2} \\approx ${fig(q)}$.`, `It starts at 1 and is bounded between the walls, so $1 = P e^{-c \\cdot ${b}} + (1 - P)e^{c \\cdot ${a}}$, where $P$ is the chance to get full first.`, `So $P = \\frac{1 - e^{-c \\cdot ${a}}}{1 - e^{-c \\cdot ${a + b}}} \\approx \\frac{${fig(1 - Math.exp(-q * a))}}{${fig(1 - Math.exp(-q * (a + b)))}} \\approx ${round(P, 4)}$.${down ? ` It is empty first with probability ${round(x, 4)}.` : ''}`,
    ], { data: { m, s, a, b, down } });
  }],
  [2100, 170, (r) => {
    const m = int(r, 1, 30) / 10, s = int(r, 1, 9), a = int(r, 1, 30), b = int(r, 1, 30), q = (2 * m) / (s * s), P = (1 - Math.exp(-q * a)) / (1 - Math.exp(-q * (a + b))), E = (P * (a + b) - a) / m; if (P > 0.985 || P < 0.02 || q * a < 0.05 || P * (a + b) - a < 0.05 * a || E < 0.2) return null;
    return dp(`A tank holds ${a} litres and has room for ${b} more. Its content moves like a Brownian motion: it grows by ${m} an hour on average, with standard deviation ${s} for one hour. After how many hours, on average, is it full or empty?`, E, 2, [
      `First the chance $P$ to get full before it is empty. $e^{-cX}$ is a martingale for $c = \\frac{2 \\cdot ${m}}{${s}^2}$, which gives $P = \\frac{1 - e^{-c \\cdot ${a}}}{1 - e^{-c \\cdot ${a + b}}} \\approx ${fig(P)}$.`, `The change less the drift, $X_t - ${m}t$, is a martingale too. So $E[X_T] = ${m}\\,E[T]$.`, `$E[X_T] = ${b}P - ${a}(1 - P) \\approx ${fig(P * (a + b) - a)}$, and $E[T] \\approx ${round(E, 3)}$.`,
    ], { near: Math.max(two(E), E * 0.01), data: { m, s, a, b } });
  }],
], '29.10');

// ---------- 30: where maximum likelihood fails.
const spread = (r, n, k) => { const at = sample(r, range(1, 30), k), xs = [...at, ...range(1, n - k).map(() => pick(r, at))]; return xs.sort((a, b) => a - b); };
const runaway = S('runaway-likelihood', 'When there is no best fit', [
  [1750, 140, (r) => {
    const cases = [
      () => { const k = pick(r, [1, 2, 3]), n = int(r, 3, 5), xs = spread(r, n, k); return [`One bell, any mean and variance. Data: ${xs.join(', ')}`, k > 1, k > 1 ? 'The values differ, so a very narrow bell misses some of them, and the best variance is that of the data.' : 'All values are equal. A bell on this place gets a larger likelihood the narrower it is.', ['one', xs]]; },
      () => { const k = pick(r, [2, 3, 4]), xs = spread(r, int(r, 4, 6), k); return [`Two bells, each with any mean and variance. Data: ${xs.join(', ')}`, false, 'Put one bell on a single value and shrink it. The other bell takes care of the rest, so the likelihood grows without limit.', ['free', xs]]; },
      () => { const k = pick(r, [2, 3]), xs = spread(r, int(r, 4, 6), k); return [`Two bells with any means, but the same variance. Data: ${xs.join(', ')}`, k > 2, k > 2 ? 'If the common variance shrinks, two places can’t cover three different values, and the likelihood falls to 0.' : 'There are only two different values. One bell sits on each, and both shrink together.', ['same', xs]]; },
      () => { const c = int(r, 1, 9) / 10, xs = spread(r, int(r, 3, 6), pick(r, [1, 2, 3])); return [`Two bells with any means and standard deviations of at least ${c}. Data: ${xs.join(', ')}`, true, `No bell can be narrower than ${c}, so no density can run away.`, ['floor', xs]]; },
      () => { const x = sample(r, range(1, 20), 5).sort((a, b) => a - b), cut = int(r, 1, 4), mixed = r() < 0.55, y = x.map((_, i) => (i >= cut ? 1 : 0)); if (mixed) { const i = int(r, 0, cut - 1), j = int(r, cut, 4); if (i === 0 && j === 4 && cut === 1) return null; [y[i], y[j]] = [y[j], y[i]]; } const yes = x.filter((_, i) => y[i]), no = x.filter((_, i) => !y[i]), split = Math.max(...no) < Math.min(...yes) || Math.max(...yes) < Math.min(...no); return [`Logistic model with any weights. Yes at ${yes.join(', ')}; no at ${no.join(', ')}`, !split, split ? 'One cut separates yes from no. Then ever steeper curves fit ever better, and no weight is the best.' : 'No cut separates yes from no, so a very steep curve is badly wrong somewhere.', ['logit', yes, no]]; },
      () => { const n = int(r, 5, 40), k = r() < 0.45 ? pick(r, [0, n]) : int(r, 1, n - 1); return [`A coin with chance $p$ strictly between 0 and 1. Data: ${k} heads in ${n} tosses`, k > 0 && k < n, k > 0 && k < n ? `The likelihood is highest at $p = \\frac{${k}}{${n}}$.` : `The likelihood grows all the way to $p = ${k ? 1 : 0}$, and that value is not allowed.`, ['coin', k, n]]; },
    ], on = sample(r, cases, 4).map((f) => f()); if (on.some((x) => !x)) return null;
    return truths(r, 'In which cases does the likelihood have a largest value, taken by some allowed choice of the unknowns?', on, { head: 'Model and data', yes: 'has one', no: 'has none', data: { cases: on.map((x) => x[3]) } });
  }],
  [1850, 140, (r) => {
    const n = int(r, 12, 90), w = int(r, 5, 50) / 100, good = -tidy(int(r, 10 * n, 25 * n) / 10), gap = int(r, 5, 80) / 10, rest = tidy(good - gap), s = (w / Math.sqrt(2 * Math.PI)) * Math.exp(-gap);
    return sig(`A sensible fit of two bells to ${n} measurements has log-likelihood ${good}. Now put the first bell, of weight ${w}, exactly on one measurement and let its standard deviation $s$ shrink. The other ${n - 1} measurements, under the second bell, add ${rest} to the log-likelihood. Below which $s$ does this fit win?`, s, [
      `At its own point the first bell has density $\\frac{${w}}{s\\sqrt{2\\pi}}$. For small $s$ the second bell adds next to nothing there.`, `So the useless fit has log-likelihood $${rest} + \\ln\\frac{${w}}{s\\sqrt{2\\pi}}$. It wins when $\\ln\\frac{${w}}{s\\sqrt{2\\pi}} > ${gap}$.`, `So $s < \\frac{${w}}{\\sqrt{2\\pi}}e^{-${gap}} \\approx ${fig(s, 4)}$. However good a sensible fit is, a narrow enough spike beats it.`,
    ], { near: s * 0.012, data: { n, w, good, rest } });
  }],
], '30.11');

const times = (k) => (k === 1 ? 'only once' : k === 2 ? 'twice' : `${k} times`);
const multiply = S('unknowns-that-multiply', 'A new unknown with every object', [
  [1700, 120, (r) => {
    const k = int(r, 2, 9), s = int(r, 2, 90), L = Q(s * (k - 1), k), back = r() < 0.55, [thing, does] = pick(r, [['patient', 'One blood sample of each of very many patients is analysed'], ['star', 'The brightness of each of very many stars is measured'], ['bridge', 'The height of each of very many bridges is measured'], ['coin', 'The weight of each of very many coins is measured']]);
    if (back) return exact(`${does} ${times(k)}. Every ${thing} has its own unknown value, and all normal errors have the same unknown variance. The maximum likelihood estimate of this variance is $${T(L)}$. What is the variance really, very nearly?`, s, [`For each ${thing} the best guess for its value is the average of its ${k} results. The squared distances from this average add up to only $${k - 1}\\sigma^2$ in the mean.`, `Maximum likelihood divides by all ${k} results, so it settles at $\\frac{${k - 1}}{${k}}\\sigma^2$.`, `$\\sigma^2 = \\frac{${k}}{${k - 1}} \\cdot ${T(L)} = ${s}$. More ${thing}s don’t help, because each brings a new unknown.`], { data: { k, L, back } });
    return exact(`${does} ${times(k)}. Every ${thing} has its own unknown value, and all normal errors have the variance ${s}, which you do not know. Where does the maximum likelihood estimate of this variance settle?`, L, [`For each ${thing} the best guess for its value is the average of its ${k} results. The squared distances from this average add up to only $${k - 1} \\cdot ${s}$ in the mean.`, `Maximum likelihood divides by all ${k} results: $\\frac{${k - 1}}{${k}} \\cdot ${s} = ${T(L)}$.`, `It stays there however many ${thing}s there are, because each brings a new unknown.`], { data: { k, s, back } });
  }],
  [1900, 150, (r) => {
    const a = int(r, 2, 5), b = int(r, a + 1, 9), f = pick(r, [[1, 2], [1, 3], [2, 3], [1, 4], [3, 4], [1, 5], [2, 5], [3, 5], [4, 5]]), g = sub(1, f), s = int(r, 2, 60), A = r() < 0.25 ? 1 : a, top = add(mul(f, A - 1), mul(g, b - 1)), bot = add(mul(f, A), mul(g, b)), x = mul(s, div(top, bot));
    return exact(`Each of very many plants has its own unknown height. A share $${T(f)}$ of the plants was measured ${times(A)} and the others ${b} times, with independent normal errors of variance ${s}. This variance is estimated by maximum likelihood, together with all the heights. Where does the estimate settle?`, x, [
      `A plant with $k$ measurements has $k$ squared distances from their own average. They add up to $(k - 1) \\cdot ${s}$ in the mean${A === 1 ? ', so a single measurement adds nothing' : ''}.`, `For each plant that makes $\\left(${T(f)} \\cdot ${A - 1} + ${T(g)} \\cdot ${b - 1}\\right) \\cdot ${s} = ${T(mul(top, s))}$ on average.`, `Maximum likelihood divides by the number of measurements, $${T(f)} \\cdot ${A} + ${T(g)} \\cdot ${b} = ${T(bot)}$ for each plant.`, `It settles at $${T(x)}$. Dividing by the measurements less one for each plant would give ${s}.`,
    ], { data: { A, b, f, s } });
  }],
], '30.12');

// ---------- 32: sure and large are two things.
const sure = S('sure-or-large', 'Sure is not the same as large', [
  [1500, 100, (r) => {
    const root = pick(r, [20, 25, 30, 40, 50, 60, 80, 100, 120, 150, 200, 250, 300, 400, 500, 600, 800, 1000]), n = root * root, s = int(r, 2, 90), z = int(r, 8, 80) / 10, d = tidy((z * s) / root), [what, unit] = pick(r, [['visits to a web page', 'seconds'], ['parcels', 'grams'], ['bus rides', 'seconds'], ['blood tests', 'units']]); if (String(d).length > 7) return null;
    return nums(`After a change, the average over ${n} ${what} is ${d} ${unit} higher than before. The old mean is known exactly, and single values have standard deviation ${s}. How many standard errors is the difference? And how many standard deviations of a single value? Give 4 decimal places for the second.`, [['Standard errors', z, 0.02], ['Standard deviations', d / s, Math.max(0.00015, (d / s) * 0.01)]], [
      `The standard error of the average is $\\frac{${s}}{\\sqrt{${n}}} = \\frac{${s}}{${root}}$, so the difference is $\\frac{${d} \\cdot ${root}}{${s}} = ${z}$ of them.`, `Beside the spread of single values it is $\\frac{${d}}{${s}} \\approx ${round(d / s, 5)}$.`, `The first number says how sure the difference is${z > 1.96 ? '' : ', and here it is not'}. The second says how large it is, and it does not grow with the amount of data.`,
    ], { data: { n, s, d, z } });
  }],
  [1650, 130, (r) => {
    const m = int(r, 2, 30), kind = int(r, 0, 2), items = range(1, 4).map(() => { const e = tidy(m * (int(r, 1, 30) / 10)), h = tidy(m * (int(r, 1, 30) / 10)); return [e, h]; });
    if (items.some(([e, h]) => Math.abs(e - h) < 0.05 * m || Math.abs(e - h - m) < 0.05 * m || Math.abs(e + h - m) < 0.05 * m)) return null;
    const [ask, ok, end] = [['show a real effect that is surely too small to matter', ([e, h]) => e - h > 0 && e + h < m, 'The whole interval has to lie between 0 and the smallest effect that matters.'], ['show an effect that surely matters', ([e, h]) => e - h > m, 'The whole interval has to lie beyond the smallest effect that matters. That it leaves out 0 is not enough.'], ['leave open whether there is an effect at all, and do not rule out one that matters', ([e, h]) => e - h < 0 && e + h > m, 'The interval has to hold 0 and to reach beyond the smallest effect that matters.']][kind];
    return truths(r, `A drug lowers a value. Lowering it by less than ${m} is of no use to anybody. Each study gives a 95% interval for the effect. Which studies ${ask}?`, items.map((x) => [`$${x[0]} \\pm ${x[1]}$`, ok(x), `Its interval goes from ${tidy(x[0] - x[1])} to ${tidy(x[0] + x[1])}.`]), { head: 'Effect', yes: 'does', no: 'does not', end, data: { m, kind, items } });
  }],
  [1850, 140, (r) => {
    const root = 5 * int(r, 4, 60), n = root * root, z = int(r, 20, 95) / 10, x = z / root, p = Phi(x); if (x > 0.22 || x < 0.012) return null;
    return dp(`Two recipes were tried on ${n} cakes each. Scores are normal with the same spread. The second recipe is better on average by ${z} standard errors of that difference. Take one new cake of each kind. How likely is the second one to score higher? (For small $x$, $\\Phi(x) \\approx 0.5 + 0.399x$.)`, p, 3, [
      `With $\\sigma$ for a single score the standard error is $\\sigma\\sqrt{\\frac{2}{${n}}}$. So the means differ by $${z}\\sigma\\sqrt{\\frac{2}{${n}}}$.`, `The scores of two new cakes differ by this on average, with standard deviation $\\sigma\\sqrt2$. That is $\\frac{${z}}{\\sqrt{${n}}} = ${fig(x)}$ standard deviations.`, `$\\Phi(${fig(x)}) \\approx ${round(p, 4)}$. ${z > 3 ? 'There is no doubt about the difference, and yet a bet on one cake is hardly better than a coin toss.' : 'For a single cake such a difference is next to useless.'}`,
    ], { near: 0.002, data: { n, z } });
  }],
], '32.8');

// ---------- 35: what the values of a chain are worth.
const worth = S('worth-of-a-chain', 'What a chain is worth', [
  [1650, 110, (r) => {
    const c = int(r, 5, 98) / 100, f = (1 + c) / (1 - c), back = r() < 0.45, n = 100 * int(r, 5, 900);
    if (!back && n * (1 - c) < 150) return null;
    if (back) { const w = 10 * int(r, 10, 100), x = w * f; return num(`A settled Markov chain gives values whose correlation is $${c}^k$ at a distance of $k$ steps. Their average should be as exact as that of ${w} independent values. About how many steps of the chain are needed?`, x, [`Each value counts with its neighbours on both sides: the variance of the average grows by $1 + 2\\sum_{k \\ge 1} ${c}^k = \\frac{1 + ${c}}{1 - ${c}} \\approx ${fig(f)}$.`, `So $${w} \\cdot ${fig(f)} \\approx ${fig(x)}$ steps are needed.`], { near: Math.max(1, x * 0.01), data: { back, c, w } }); }
    return num(`A settled Markov chain gives ${n} values in a row, and values $k$ steps apart have correlation $${c}^k$. How many independent values would give an average of the same accuracy, about?`, n / f, [`The variance of the average is larger than for independent values by the factor $1 + 2\\sum_{k \\ge 1} ${c}^k = \\frac{1 + ${c}}{1 - ${c}} \\approx ${fig(f)}$.`, `So the ${n} values are worth $\\frac{${n}}{${fig(f)}} \\approx ${fig(n / f)}$ independent ones.`], { near: Math.max(1, (n / f) * 0.01), data: { back, c, n } });
  }],
  [1850, 130, (r) => {
    const w = int(r, 50, 95) / 100, a = int(r, 0, 60) / 100, b = int(r, 80, 99) / 100, n = 1000 * int(r, 2, 90), g = (x) => x / (1 - x), t = 1 + 2 * (w * g(a) + (1 - w) * g(b)), x = n / t; if (!a || (1 - w) * g(b) < 1.5 * w * g(a) || n * (1 - b) < 200) return null;
    return num(`A settled chain gives ${n} values. At a distance of $k$ steps their correlation is $${w} \\cdot ${a}^k + ${tidy(1 - w)} \\cdot ${b}^k$: most movements are fast, but one is slow. About how many independent values are they worth?`, x, [`The factor for the variance is $1 + 2\\sum_{k \\ge 1}\\rho_k$, and each geometric part adds up to $\\frac{c}{1 - c}$.`, `$1 + 2\\left(${w} \\cdot \\frac{${a}}{${tidy(1 - a)}} + ${tidy(1 - w)} \\cdot \\frac{${b}}{${tidy(1 - b)}}\\right) \\approx ${fig(t)}$`, `$\\frac{${n}}{${fig(t)}} \\approx ${fig(x)}$. The slow part decides, even when its weight is small.`], { near: Math.max(1, x * 0.012), data: { w, a, b, n } });
  }],
  [1950, 140, (r) => {
    const c = int(r, 10, 98) / 100, m = int(r, 2, 60), f = (1 + c) / (1 - c), e = c ** m, x = (m * (1 + e)) / (1 - e) / f; if (e < 0.002) return null;
    return dp(`A long settled chain has correlation $${c}^k$ at a distance of $k$ steps. To save space only every ${m}${m === 2 ? 'nd' : m === 3 ? 'rd' : m % 10 === 1 && m !== 11 ? 'st' : m % 10 === 2 && m !== 12 ? 'nd' : m % 10 === 3 && m !== 13 ? 'rd' : 'th'} value is kept. How many times as large is the variance of the average of the kept values as that of all values?`, x, 2, [
      `All $n$ values: the variance is $\\frac{\\sigma^2}{n} \\cdot \\frac{1 + ${c}}{1 - ${c}} \\approx ${fig(f)}\\,\\frac{\\sigma^2}{n}$.`, `Kept values are ${m} steps apart, so neighbours among them have correlation $${c}^{${m}} \\approx ${fig(e, 4)}$. There are $\\frac{n}{${m}}$ of them: $${m} \\cdot \\frac{1 + ${fig(e, 4)}}{1 - ${fig(e, 4)}} \\approx ${fig((m * (1 + e)) / (1 - e))}$ times $\\frac{\\sigma^2}{n}$.`, `The ratio is about ${round(x, 3)}. ${x < 1.5 ? 'Throwing values away never helps the average, but here the chain is so slow that it costs little.' : 'Throwing values away never helps the average, and here the kept ones are further apart than this chain needs.'}`,
    ], { near: Math.max(0.015, x * 0.01), data: { c, m } });
  }],
  [2050, 160, (r) => {
    const a = int(r, 1, 60) / 100, b = int(r, 1, 60) / 100, n = 100 * int(r, 4, 400), p = b / (a + b), f = (2 - a - b) / (a + b), x = Math.sqrt((p * (1 - p) * f) / n); if (n * (a + b) < 150) return null;
    return sig(`A settled two-state chain goes from 1 to 2 with probability ${a} and from 2 to 1 with probability ${b} in a step. You watch ${n} steps and note the share of time in state 1. What is the standard error of this share, very nearly?`, x, [
      `State 1 has the share $\\pi_1 = \\frac{${b}}{${tidy(a + b)}} \\approx ${fig(p)}$. A single step gives 1 or 0, with variance $\\pi_1(1 - \\pi_1) \\approx ${fig(p * (1 - p))}$.`, `The correlation at a distance of $k$ steps is $(1 - ${a} - ${b})^k$. So the variance of the average has the factor $\\frac{1 + c}{1 - c}$ with $c = ${tidy(1 - a - b)}$, which is about ${fig(f)}.`, `$\\sqrt{\\frac{${fig(p * (1 - p))} \\cdot ${fig(f)}}{${n}}} \\approx ${fig(x, 4)}$${f > 1 ? `, more than the ${fig(Math.sqrt((p * (1 - p)) / n), 4)} of independent steps.` : `, less than the ${fig(Math.sqrt((p * (1 - p)) / n), 4)} of independent steps, because this chain likes to change.`}`,
    ], { near: x * 0.012, data: { a, b, n } });
  }],
], '35.8');

export default { 14: [giventotal], 15: [patterns], 16: [slowest], 24: [alive], 26: [lasttie, firsttime], 27: [joined], 29: [wind], 30: [runaway, multiply], 32: [sure], 35: [worth] };
