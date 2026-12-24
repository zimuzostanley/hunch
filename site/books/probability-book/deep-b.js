// Skills for ideas that had a lesson but no practice: chapters 18 to 30.
import { int, pick, round, choose, gcd } from '../kit.js';
import { Q, T, val, range, tidy, dp, num, nums, exact, claims, ranking, co, list, plural, Phi, phiTable, S } from './tools.js';

const tot = (xs) => xs.reduce((a, b) => a + b, 0), sig = (x, k = 4) => String(Number(x.toPrecision(k)));

const sameMoments = S('same-moments', 'Equal moments, different laws', [
  [1650, 110, (r) => {
    const n = int(r, 2, 4), N = 40, d = range(0, n).map((k) => (-1) ** k * choose(n, k)), e = pick(r, [1, -1]), a = range(0, n).map(() => int(r, 1, 14)), rest = N - tot(a); a[int(r, 0, n)] += rest; if (a.some((x) => x < 0)) return null; const b = a.map((x, i) => x + e * d[i]); if (b.some((x) => x < 0)) return null;
    const x0 = int(r, -3, 6), h = int(r, 1, 3), at = range(0, n).map((i) => x0 + h * i), M = (w, k) => tot(w.map((y, i) => y * at[i] ** k)) / N, gap = M(a, n) - M(b, n), w = (y) => `$\\frac{${y}}{${N}}$`;
    return nums('The table shows the laws of $X$ and $Y$. Up to which power $m$ do their moments agree, that is, $E[X^k] = E[Y^k]$ for all $k = 1, \\dots, m$? And how large is $E[X^{m+1}] - E[Y^{m+1}]$?', [['m', n - 1], ['Difference', gap]], [
      `The probabilities of $X$ less those of $Y$ are $${d.map((y) => -e * y).join(',\\ ')}$, each over ${N}.`, `These are the numbers $\\binom{${n}}{k}$ with changing signs. They give 0 against every power up to ${n - 1}.`, `At the power ${n} the sum is $${tidy(gap)}$.`, n === 2 ? 'So one equal moment doesn’t make the laws equal.' : `So ${n - 1} equal moments don’t make the laws equal.`,
    ], { data: { a, b, at }, show: { table: { head: ['Value', ...at.map((y) => `$${y}$`)], rows: [['$X$', ...a.map(w)], ['$Y$', ...b.map(w)]] } } });
  }],
  [1800, 120, (r) => {
    // Three points with given mean 0 and variance: a whole family of laws.
    const c = int(r, 2, 9), v = int(r, 1, c * c), p = Q(v, 2 * c * c), kind = int(r, 0, 2), k = kind === 1 ? 4 : 6, x = Q(v * c ** (k - 2), 1);
    if (v === c * c) return null; const b = int(r, c + 1, 12);
    if (kind === 0) return exact(`$X$ takes the values $-${c}$, 0 and ${c}, and $E[X] = 0$, $E[X^2] = ${v}$. What is $P(X = ${c})$?`, p, [`Mean 0 makes $-${c}$ and ${c} equally likely, say with $p$ each.`, `$E[X^2] = 2p \\cdot ${c * c} = ${v}$`, `$p = ${T(p)}$. On three known points two moments are enough. With more points, or unknown ones, they are not.`], { data: { c, v, kind } });
    return nums(`$X$ takes the values $-${c}$, 0, ${c}, and $Y$ the values $-${b}$, 0, ${b}. Both have mean 0 and variance ${v}, and both laws are symmetric. What are $E[X^${k}]$ and $E[Y^${k}]$?`, [[`X, power ${k}`, val(x)], [`Y, power ${k}`, v * b ** (k - 2)]], [`With $p$ at each end, $2p \\cdot ${c}^2 = ${v}$. So $E[X^${k}] = 2p \\cdot ${c}^${k} = ${v} \\cdot ${c}^${k - 2} = ${val(x)}$.`, `In the same way $E[Y^${k}] = ${v} \\cdot ${b}^${k - 2} = ${v * b ** (k - 2)}$.`, 'The first three moments agree, because all odd ones are 0. The fourth already tells the laws apart.'], { data: { c, b, v, kind } });
  }],
], '18.7');

const waves = S('law-from-waves', 'Reading a characteristic function', [
  [1700, 110, (r) => {
    const w = [int(r, 1, 9), int(r, 1, 9), int(r, 1, 9)], s = tot(w), a = int(r, 1, 6), b = int(r, a + 1, 12), cs = (k) => `\\cos ${k === 1 ? '' : k}t`, pre = (y) => (gcd(y, s) === s ? '' : T(Q(y, s))), V = r() < 0.4, at = pick(r, [0, a, b]), p = at === 0 ? Q(w[0], s) : Q(at === a ? w[1] : w[2], 2 * s), v = Q(w[1] * a * a + w[2] * b * b, s);
    const x = V ? v : p;
    return exact(`$X$ has the characteristic function $\\varphi(t) = E[e^{itX}] = ${T(Q(w[0], s))} + ${pre(w[1])}${cs(a)} + ${pre(w[2])}${cs(b)}$. What is ${V ? 'the variance of $X$' : `$P(X = ${at})$`}?`, x, ['$\\cos ct = \\frac12 e^{ict} + \\frac12 e^{-ict}$: each cosine is a pair of values, $c$ and $-c$, with half of its weight each.', `So $X$ is 0 with $${T(Q(w[0], s))}$, $\\pm ${a}$ with $${T(Q(w[1], 2 * s))}$ each, $\\pm ${b}$ with $${T(Q(w[2], 2 * s))}$ each.`, V ? `The mean is 0, and $E[X^2] = ${T(Q(w[1], s))} \\cdot ${a * a} + ${T(Q(w[2], s))} \\cdot ${b * b} = ${T(v)}$. The same as $-\\varphi''(0)$.` : `$P(X = ${at}) = ${T(p)}$. A law can be read back from its characteristic function without loss.`], { data: { w, a, b } });
  }],
  [1800, 120, (r) => {
    const kind = int(r, 0, 3), a = int(r, -14, 14), b = int(r, 1, 7), c = int(r, 1, 20); if (!a) return null; const it = a === 1 ? 'it' : a === -1 ? '-it' : `${a}it`;
    const [f, m, v, why] = [
      [`e^{${it} - ${co(b)}t^2}`, a, 2 * b, `$\\ln\\varphi(t) = ${it} - ${co(b)}t^2$`],
      [`e^{${it}}\\left(1 - ${co(b)}it\\right)^{-${c}}`, a + b * c, b * b * c, `$\\ln\\varphi(t) = ${it} - ${co(c)}\\ln(1 - ${co(b)}it) = ${co(a + b * c)}it - \\frac{${b * b * c}}{2}t^2 + \\cdots$`],
      [`e^{${it} + ${co(c)}(e^{${co(b)}it} - 1)}`, a + b * c, b * b * c, `$${co(c)}(e^{${co(b)}it} - 1) = ${co(b * c)}it - \\frac{${b * b * c}}{2}t^2 + \\cdots$`],
      [`\\frac{e^{${it}}}{1 + ${co(b)}t^2}`, a, 2 * b, `$\\ln\\varphi(t) = ${it} - ${co(b)}t^2 + \\cdots$`],
    ][kind]; if (kind === 1 && a + b * c === 0) return null;
    return nums(`$X$ has the characteristic function $\\varphi(t) = E[e^{itX}] = ${f}$. What are the mean and the variance of $X$?`, [['Mean', m], ['Variance', v]], ['Near 0, $\\ln\\varphi(t) = it\\,E[X] - \\frac{t^2}{2}\\,\\text{Var}(X) + \\cdots$', `${why}.`, `So the mean is $${m}$ and the variance is ${v}.`], { data: { kind, a, b, c } });
  }],
], '18.8');

const berry = S('size-of-the-error', 'A guarantee for the bell', [
  [1650, 110, (r) => {
    const w = int(r, 2, 98), p = w / 100, q = tidy(1 - p), rho = p * q * (p * p + q * q), s3 = (p * q) ** 1.5, L = rho / s3; if (r() < 0.5) { const n = int(r, 2, 60) ** 2, x = (0.48 * L) / Math.sqrt(n); if (x > 0.5) return null; return dp(`A coin lands heads with probability ${p}. You replace the law of the number of heads in ${n} flips by the bell curve. Berry and Esseen: no $P(\\text{heads} \\le x)$ is off by more than $\\frac{0.48\\rho}{\\sigma^3\\sqrt n}$, where $\\rho = E|X - p|^3$ and $\\sigma$ belong to a single flip. What is this guarantee?`, x, 4, [`$\\rho = ${p} \\cdot ${q}^3 + ${q} \\cdot ${p}^3 \\approx ${round(rho, 5)}$`, `$\\sigma^3 = (${p} \\cdot ${q})^{3/2} \\approx ${round(s3, 5)}$, so $\\frac{\\rho}{\\sigma^3} \\approx ${round(L, 5)}$.`, `$\\frac{0.48 \\cdot ${round(L, 5)}}{${Math.sqrt(n)}} \\approx ${round(x, 5)}$`], { data: { p, n } }); }
    const e = pick(r, [0.05, 0.04, 0.03, 0.02, 0.01, 0.005]), x = ((0.48 * L) / e) ** 2, n = Math.ceil(x - 1e-6);
    return num(`A coin lands heads with probability ${p}. Berry and Esseen: replacing the law of the number of heads in $n$ flips by the bell curve changes no $P(\\text{heads} \\le x)$ by more than $\\frac{0.48\\rho}{\\sigma^3\\sqrt n}$, where $\\rho = E|X - p|^3$ and $\\sigma$ belong to a single flip. How many flips guarantee an error of at most ${e}?`, n, [`$\\rho = ${p} \\cdot ${q}^3 + ${q} \\cdot ${p}^3 \\approx ${round(rho, 5)}$ and $\\sigma^3 = (${p} \\cdot ${q})^{3/2} \\approx ${round(s3, 5)}$`, `$\\sqrt n \\ge \\frac{0.48 \\cdot ${round(L, 4)}}{${e}} \\approx ${round(Math.sqrt(x), 2)}$, so $n \\ge ${round(x, 1)}$.`, 'Half the error costs four times the flips.'], { near: Math.max(1, Math.round(n * 0.004)), data: { p, e } });
  }],
  [1750, 110, (r) => {
    const items = range(1, 4).map(() => { const w = int(r, 1, 99), p = w / 100, q = 1 - p, n = int(r, 2, 60) * 10, L = (p * p + q * q) / Math.sqrt(p * q), x = L / Math.sqrt(n); return [`${n} flips, heads with probability ${p}`, x, [p, n], `$\\frac{${round(L, 3)}}{\\sqrt{${n}}} \\approx ${round(x, 3)}$`]; });
    return ranking(r, 'The number of heads is replaced by a bell curve. Put the cases in order of the largest error that Berry and Esseen still allow, largest first.', items, { gap: 1.1, head: 'Case', steps: ['The guarantee goes like $\\frac{\\rho}{\\sigma^3\\sqrt n}$. For a coin $\\frac{\\rho}{\\sigma^3} = \\frac{p^2 + (1 - p)^2}{\\sqrt{p(1 - p)}}$, which is 1 for a fair coin and grows towards both ends.'], end: 'Rare results need many flips before the bell is any good.' });
  }],
], '21.4');

const large = S('rarely-large', 'Small on average, so rarely large', [
  [1500, 100, (r) => {
    const p = int(r, 1, 4), a = pick(r, [1, 2, 0.5]), c = int(r, 1, 40), e = pick(r, [0.1, 0.2, 0.5, 1, 2]), n = int(r, 2, 40) ** 2 * (a === 2 ? 1 : 10), na = n ** a, x = c / na / e ** p, d = pick(r, [0.01, 0.02, 0.05, 0.1]), need = (c / (e ** p * d)) ** (1 / a), N = Math.ceil(need - 1e-9); if (x > 0.9 || x < 1e-4 || N > 9e6 || N < 2) return null; const pw = p === 1 ? '' : `^${p}`, rt = a === 0.5 ? '\\sqrt{n}' : a === 1 ? 'n' : 'n^2';
    return nums(`For all $n$ it is known that $E|X_n - X|${pw} \\le \\frac{${c}}{${rt}}$. At most how likely is $|X_n - X| \\ge ${e}$ for $n = ${n}$? And from which $n$ on is it sure to be at most ${100 * d}%?`, [['At most', x, Math.max(0.0006, x * 0.006)], ['From n =', N, Math.max(1, N * 0.004)].slice(0, 3)], [`${p === 1 ? 'By Markov' : `Raise both sides to the power ${p}, then use Markov`}: $P(|X_n - X| \\ge ${e}) \\le \\frac{E|X_n - X|${pw}}{${e}${pw}}$.`, `$n = ${n}$: $\\frac{${c}}{${sig(na, 6)} \\cdot ${tidy(e ** p)}} \\approx ${sig(x)}$`, `At most ${d}: $${rt} \\ge \\frac{${c}}{${tidy(e ** p)} \\cdot ${d}} = ${sig(c / (e ** p * d), 7)}$, so $n \\ge ${N}$.`, 'So convergence in mean brings convergence in probability along.'], { data: { p, a, c, e, n, d } });
  }],
  [1700, 120, (r) => {
    const a = int(r, 1, 8), b = int(r, 1, 8), g = int(r, 1, 9), h = int(r, 1, 6), m = int(r, 2, 6), pa = a === 4 ? 'n' : a % 4 ? `n^{${tidy(a / 4)}}` : `n^${a / 4}`, pb = b === 4 ? 'n' : b % 4 ? `n^{${tidy(b / 4)}}` : `n^${b / 4}`, A = a / 4, B = b / 4;
    return claims(r, `For large $n$, independently of each other, $X_n = ${co(g)}${pa}$ with probability $\\frac{${h}}{${pb}}$, and $X_n = 0$ otherwise. Which statements are true?`, [
      ['bounded', '$E[X_n^2]$ stays bounded.', 2 * a <= b, `$E[X_n^2]$ is ${g * g * h} times $n$ to the power $${2 * A} - ${B} = ${tidy(2 * A - B)}$.`],
      ['mean', '$E[X_n] \\to 0$', a < b, `$E[X_n]$ is ${g * h} times $n$ to the power $${A} - ${B} = ${tidy(A - B)}$.`],
      ['stay', '$E[X_n]$ grows beyond all bounds.', a > b, `$E[X_n]$ is ${g * h} times $n$ to the power $${A} - ${B} = ${tidy(A - B)}$.`],
      ['square', '$E[X_n^2] \\to 0$', 2 * a < b, `$E[X_n^2]$ is ${g * g * h} times $n$ to the power $${2 * A} - ${B} = ${tidy(2 * A - B)}$.`],
      ['sure', 'With probability 1 only finitely many $X_n$ are not 0.', b > 4, `Borel–Cantelli: the sum of $\\frac{${h}}{${pb}}$ is ${b > 4 ? 'finite' : 'infinite, and the variables are independent'}.`],
      ['ui', 'The $X_n$ are uniformly integrable.', a < b, a < b ? 'Their means go to 0, so no part of the average can leak away.' : 'Beyond any fence lies the whole average, and it doesn’t go to 0.'],
      ['sub', `Along the numbers $n = k^${m}$, $k = 1, 2, 3, \\dots$, the $X_n$ go to 0 with probability 1.`, m * b > 4, `The chances along this sequence go like $k$ to the power $-${tidy(m * B)}$, and their sum is ${m * b > 4 ? 'finite' : 'infinite'}.`],
    ], { data: { a, b, g, h, m } });
  }],
  [1850, 130, (r) => {
    const a = int(r, 1, 12), b = int(r, 1, 7), d = int(r, 8, 15), B = Q(b, d), P = Q(b * 4, d * a), m = Math.floor(d / b) + 1, g = int(r, 1, 9), A = Q(a, 4);
    return nums(`For large $n$, independently of each other, $X_n = ${co(g)}n^{${T(A).replace(/\\frac\{(\d+)\}\{(\d+)\}/, '$1/$2')}}$ with probability $n^{-${T(B).replace(/\\frac\{(\d+)\}\{(\d+)\}/, '$1/$2')}}$, and $X_n = 0$ otherwise. So $X_n \\to 0$ in probability. For the numbers $n = k^m$, $k = 1, 2, \\dots$, what is the smallest whole $m$ that makes $X_n \\to 0$ with probability 1? And below which power $p$ does $E[X_n^p] \\to 0$?`, [['m', m], ['p below', val(P), 0.0051]], [`Along $n = k^m$ the chances are $k^{-m \\cdot ${T(B)}}$. Their sum is finite exactly if $m \\cdot ${T(B)} > 1$.`, `So $m > ${T(Q(d, b))}$, and the smallest is ${m}. By Borel–Cantelli this decides it, as the variables are independent.`, `$E[X_n^p]$ goes like $n$ to the power $${T(A)}p - ${T(B)}$. This is negative for $p < ${T(P)}${P[1] === 1 ? '' : ` \\approx ${round(val(P), 3)}`}$.`, 'Convergence in probability always holds almost surely along a thin enough sequence.'], { data: { a, b, d } });
  }],
], '22.6');

const mixedYet = S('how-far-from-mixed', 'Distance from balance', [
  [1450, 90, (r) => {
    const n = int(r, 3, 5), w = () => { const v = range(1, n).map(() => int(r, 0, 12)), s = tot(v); if (!s) return null; const p = v.map((x) => Math.round((100 * x) / s)); p[0] += 100 - tot(p); return p[0] >= 0 ? p : null; }, p = w(), q = w(); if (!p || !q) return null; const up = p.map((x, i) => x - q[i]), d = tot(up.filter((x) => x > 0)); if (d === 0) return null; const A = range(0, n - 1).filter((i) => up[i] > 0);
    return nums('A chain has this law after some steps, and this stationary law. How far apart are they in total variation? And what is the largest amount by which the probability of any event differs between them, if the event may only be a single state?', [['Distance', d / 100], ['Single state', Math.max(...up.map(Math.abs)) / 100]], [`The differences are $${up.map((x) => tidy(x / 100)).join(',\\ ')}$.`, `Half the sum of their sizes: $\\frac12 \\cdot ${tidy(tot(up.map(Math.abs)) / 100)} = ${tidy(d / 100)}$. The same as the sum of the positive ones.`, `The event with this gap is “in ${list(A.map((i) => String(i + 1)))}”. No event does better.`, 'A single state can never beat it.'], { data: { p, q }, show: { table: { head: ['State', ...range(1, n).map(String)], rows: [['Now', ...p.map((x) => `${x}%`)], ['Stationary', ...q.map((x) => `${x}%`)]] } } });
  }],
  [1700, 120, (r) => {
    const a = int(r, 1, 18), b = int(r, 1, 18), A = a / 20, B = b / 20, l = tidy(1 - A - B), n = int(r, 1, 6), p2 = a / (a + b), d = p2 * Math.abs(l) ** n, e = pick(r, [0.25, 0.1, 0.05, 0.01, 0.001]); if (l === 0 || d < 1e-4) return null; let N = 0; while (p2 * Math.abs(l) ** N > e + 1e-12) N++; if (N < 1) return null;
    return nums(`A chain has two states. Each step leads from 1 to 2 with probability ${A} and from 2 to 1 with probability ${B}. It starts in 1. How far is it from its stationary law, in total variation, after ${plural(n, 'step')}? And after how many steps is the distance at most ${e} for the first time?`, [['Distance', d, Math.max(0.0006, d * 0.006)], ['Steps', N]], [`Stationary: $\\pi_2 = \\frac{${A}}{${tidy(A + B)}} \\approx ${round(p2, 4)}$. At the start the distance is this, as all weight is on 1.`, `Each step multiplies the distance by $|1 - ${A} - ${B}| = ${tidy(Math.abs(l))}$.`, `After ${plural(n, 'step')}: $${round(p2, 4)} \\cdot ${tidy(Math.abs(l))}^{${n}} \\approx ${sig(d)}$`, `After ${N - 1}: ${sig(p2 * Math.abs(l) ** (N - 1), 3)}, after ${N}: ${sig(p2 * Math.abs(l) ** N, 3)}.`], { data: { a, b, n, e } });
  }],
], '24.8');

const flows = S('rates-into-chances', 'From rates to chances', [
  [1500, 100, (r) => {
    const n = 3, R = range(0, n - 1).map((i) => range(0, n - 1).map((j) => (i === j ? 0 : int(r, 0, 9)))), w = range(1, n).map(() => int(r, 0, 9)), s = tot(w); if (!s || s === Math.max(...w)) return null; const p = w.map((x) => Math.round((20 * x) / s)); p[0] += 20 - tot(p); if (p[0] < 0) return null; const j = int(r, 0, n - 1), inn = tot(p.map((x, i) => (x / 20) * R[i][j])), out = (p[j] / 20) * tot(R[j]), others = range(0, n - 1).filter((i) => i !== j);
    if (!inn && !out) return null;
    return num(`The table gives the rates of a chain in continuous time, per hour. At this moment it is in state 1, 2, 3 with probabilities ${list(p.map((x) => String(tidy(x / 20))))}. How fast is the probability of state ${j + 1} changing right now, per hour? Give a minus sign if it is falling.`, inn - out, ['Kolmogorov’s equation: the change is what flows in minus what flows out.', `In: $${others.map((i) => `${tidy(p[i] / 20)} \\cdot ${R[i][j]}`).join(' + ')} = ${tidy(inn)}$`, `Out: $${tidy(p[j] / 20)} \\cdot (${others.map((i) => R[j][i]).join(' + ')}) = ${tidy(out)}$`, `Change: $${tidy(inn)} - ${tidy(out)} = ${tidy(inn - out)}$ an hour. At balance it would be 0 for every state.`], { data: { R, p, j }, show: { table: { head: ['From', 'to 1', 'to 2', 'to 3'], rows: R.map((x, i) => [String(i + 1), ...x.map((y, k) => (i === k ? '' : String(y)))]) } } });
  }],
  [1700, 120, (r) => {
    const a = int(r, 1, 12), b = int(r, 1, 20), t = pick(r, [0.05, 0.1, 0.2, 0.25, 0.5]), on = r() < 0.5, S0 = b / (a + b), f = Math.exp(-(a + b) * t), x = S0 + ((on ? 1 : 0) - S0) * f; if (f < 0.01) return null; const [thing, bad, good] = pick(r, [['A lamp', 'fails', 'is repaired'], ['A phone line', 'is taken', 'becomes free'], ['A machine', 'jams', 'is freed'], ['An ion channel', 'closes', 'opens']]);
    return dp(`${thing} ${bad} at rate ${a} an hour while it is usable, and ${good} at rate ${b} an hour while it isn’t. It ${on ? 'is' : 'isn’t'} usable now. What is the probability that it is usable in ${t} hours?`, x, 3, [`With $p$ for “usable”: $p' = -${co(a)}p + ${co(b)}(1 - p)$.`, `It rests at $p = \\frac{${b}}{${a + b}} \\approx ${round(S0, 4)}$, and the distance from there dies away like $e^{-${a + b}t}$.`, `The distance now is $${on ? 1 : 0} - ${round(S0, 4)} = ${round((on ? 1 : 0) - S0, 4)}$, and $e^{-${a + b} \\cdot ${t}} \\approx ${round(f, 4)}$.`, `$p \\approx ${round(S0, 6)} ${on ? '+' : '-'} ${round(Math.abs(((on ? 1 : 0) - S0) * f), 6)} \\approx ${round(x, 4)}$`], { data: { a, b, t, on } });
  }],
], '27.5');

const price = S('price-without-forecast', 'Prices without a forecast', [
  [1650, 120, (r) => {
    const s = int(r, 4, 30) * 5, u = s + int(r, 1, 12) * 5, d = s - int(r, 1, 12) * 5, K = d + 5 * int(r, 1, Math.max(1, (u - d) / 5 - 1)), call = r() < 0.6; if (d <= 0 || K >= u) return null; const f = (x) => Math.max(0, call ? x - K : K - x), fu = f(u), fd = f(d), q = (s - d) / (u - d), h = (fu - fd) / (u - d), V = q * fu + (1 - q) * fd, seen = int(r, 6, 9) * 10; if (fu === fd || K === s) return null;
    return nums(`A share costs £${s}. Tomorrow it costs £${u} or £${d}. Most experts expect £${pick(r, [u, d])}, with ${seen}% certainty. There is no interest. An option gives you the right to ${call ? 'buy' : 'sell'} one share tomorrow for £${K}. How many shares must one hold to rebuild it${call ? '' : ' (minus: owe them)'}? And what is the only fair price today?`, [['Shares', h, 0.0051], ['Price, £', V, 0.0151]], [`The option pays £${fu} or £${fd}. The holding must make the same difference: $h = \\frac{${fu} - ${fd}}{${u} - ${d}} ${Number.isInteger(tidy(h * 100)) ? '=' : '\\approx'} ${round(h, 4)}$.`, `Weights that make the share fair: $${u}q + ${d}(1 - q) = ${s}$, so $q = \\frac{${s - d}}{${u - d}}$.`, `Price: the average with these weights, $${T(Q(s - d, u - d))} \\cdot ${fu} + ${T(Q(u - s, u - d))} \\cdot ${fd} \\approx ${round(V, 3)}$.`, 'What the experts expect plays no role: at any other price one could earn without risk.'], { data: { s, u, d, K, call } });
  }],
  [1850, 140, (r) => {
    const s = int(r, 2, 12) * 16, [uN, dN] = pick(r, [[3, 1], [5, 3], [4, 3], [4, 2], [3, 2], [5, 2], [6, 3]]), up = uN / 2, dn = dN / 4; const q = (1 - dn) / (up - dn), e = [s * dn * dn, s * up * dn, s * up * up], K = int(r, 1, Math.floor(e[2] / 4) - 1) * 4, f = e.map((x) => Math.max(0, x - K)), V = q * q * f[2] + 2 * q * (1 - q) * f[1] + (1 - q) ** 2 * f[0]; if (V < 0.05) return null;
    return dp(`A share costs £${s}. Each day its price is multiplied by ${up} or by ${dn}. There is no interest. An option gives the right to buy one share for £${K} after two days. What is the only price today that leaves no profit without risk?`, V, 2, [`Fair weight for a rise: $${up}q + ${dn}(1 - q) = 1$, so $q \\approx ${round(q, 4)}$.`, `After two days the share costs £${tidy(e[2])}, £${tidy(e[1])} or £${tidy(e[0])}, and the option pays £${tidy(f[2])}, £${tidy(f[1])} or £${tidy(f[0])}.`, `Weights: $q^2 \\approx ${round(q * q, 4)}$, $2q(1 - q) \\approx ${round(2 * q * (1 - q), 4)}$, $(1 - q)^2 \\approx ${round((1 - q) ** 2, 4)}$.`, `Average: ${round(V, 3)}. Under these weights every price is a martingale.`], { data: { s, up, dn, K } });
  }],
], '28.8');

const influences = S('small-influences', 'Many small influences', [
  [1650, 110, (r) => {
    const kind = int(r, 0, 3), n = int(r, 10, 400), k = int(r, 2, 9); let set, f, S2, t, why;
    if (kind === 0) { const m = int(r, 5, 60) * 10; set = `${n} people each pick one of ${m} pictures, independently.`; f = 'number of different pictures'; S2 = n; t = int(r, 2, Math.ceil(2 * Math.sqrt(n))); why = 'One changed pick alters the number by at most 1.'; }
    if (kind === 1) { set = `${n} independent guests each rate a hotel from 0 to ${k}.`; f = 'average rating'; S2 = (k * k) / n; t = tidy(int(r, 1, 30) * k / 100); why = `One changed rating alters the average by at most $\\frac{${k}}{${n}}$.`; }
    if (kind === 2) { set = `${n} independent letters are drawn, and you look for places where a letter stands twice in a row.`; f = 'number of such places'; S2 = 4 * n; t = int(r, 2, Math.ceil(4 * Math.sqrt(n))); why = 'One changed letter touches two pairs, so it alters the number by at most 2.'; }
    if (kind === 3) { set = `${n} independent parcels weigh between 0 and ${k} kg each.`; f = 'total weight in kg'; S2 = n * k * k; t = int(r, 2, Math.ceil(2 * k * Math.sqrt(n))); why = `One changed parcel alters the total by at most ${k}.`; }
    const x = Math.exp((-2 * t * t) / S2); if (x < 0.002 || x > 0.97) return null;
    return dp(`${set} Let $f$ be the ${f}. McDiarmid: $P(f - E[f] \\ge t) \\le e^{-2t^2/(c_1^2 + \\cdots + c_n^2)}$, if changing part $i$ alone moves $f$ by at most $c_i$. What is this for $t = ${t}$, with the smallest safe $c_i$?`, x, 3, [why, `$c_1^2 + \\cdots + c_n^2 = ${kind === 1 ? T(Q(k * k, n)) : S2}$`, `$e^{-2 \\cdot ${tidy(t * t)}${kind === 1 ? ` \\cdot ${n}/${k * k}` : `/${S2}`}} \\approx ${round(x, 4)}$`, 'The law of $f$ was not needed, nor its mean.'], { data: { kind, n, k, t } });
  }],
  [1800, 110, (r) => {
    const n = int(r, 20, 900), k = int(r, 2, 10), g = pick(r, [1, 2, 5, 10]), two = r() < 0.5, L = Math.log((two ? 200 : 100) / g), avg = r() < 0.5, t = avg ? k * Math.sqrt(L / (2 * n)) : k * Math.sqrt((n * L) / 2);
    return dp(`${n} independent values lie between 0 and ${k} each. By how much can their ${avg ? 'average' : 'sum'} be ${two ? 'away from its mean, up or down,' : 'above its mean'} at most, except with probability ${g}%? Use $P(f - E[f] \\ge t) \\le e^{-2t^2/(c_1^2 + \\cdots + c_n^2)}$${two ? ' for each side' : ''}.`, t, avg ? 3 : 1, [`One changed value moves the ${avg ? 'average' : 'sum'} by at most $c = ${avg ? `\\frac{${k}}{${n}}` : k}$, so $c_1^2 + \\cdots + c_n^2 = ${avg ? `\\frac{${k * k}}{${n}}` : n * k * k}$.`, `Set ${two ? '$2e^{-2t^2/\\dots}$' : '$e^{-2t^2/\\dots}$'} to ${g / 100}: $2t^2 = ${avg ? `\\frac{${k * k}}{${n}}` : n * k * k} \\cdot \\ln ${tidy((two ? 200 : 100) / g)}$.`, `$t \\approx ${round(t, 4)}$`, `It ${avg ? 'falls' : 'grows'} with the root of the number of values.`], { data: { n, k, g, two, avg } });
  }],
], '28.9');

const afar = S('walks-from-afar', 'Walks seen from afar', [
  [1650, 120, (r) => {
    const root = int(r, 5, 40), n = root * root, s = pick(r, [1, 2, 3, 4, 5]), z = int(r, 3, 24) / 10, a = tidy(z * root * s), step = { 1: 'up or down 1', 2: 'up or down 2', 3: 'up or down 3', 4: 'up or down 4', 5: 'up or down 5' }[s], odd = r() < 0.5, down = r() < 0.5, x = 2 * (1 - Phi(z));
    return dp(`A walk starts at 0 and makes ${n} independent steps${odd ? ` with mean 0 and standard deviation ${s}, of an unknown law` : `, each ${step} with equal chance`}. By Donsker’s theorem the whole path looks like Brownian motion. Use this to find the probability that the walk is ${down ? `$${a}$ or more below 0` : `at ${a} or higher`} at some moment.`, x, 3, [`In units of $${s} \\cdot \\sqrt{${n}} = ${s * root}$ the path is a standard Brownian motion on $[0, 1]$, and the level is ${z}.`, `The highest point of a Brownian path: $P(\\max \\ge ${z}) = 2P(Z \\ge ${z})$, by reflection.`, `$2(1 - ${Phi(z)}) \\approx ${round(x, 4)}$`, 'Only the mean and the variance of a step matter for this.'], { near: 0.002, data: { n, s, z, a }, show: phiTable(r, [z]) });
  }],
  [1800, 130, (r) => {
    const root = int(r, 5, 40), n = root * root, s = int(r, 1, 5), u = s * root, i = int(r, 2, 16), j = int(r, -8, i), z = tidy((2 * i - j) / 10), a = tidy((i * u) / 10), b = tidy((j * u) / 10); if (z > 3.2 || i === j) return null; const x = 1 - Phi(z);
    return dp(`A walk starts at 0 and makes ${n} independent steps with mean 0 and standard deviation ${s}. Treat the path as Brownian motion. What is the probability that it reaches ${a} at some moment, and yet ends at $${b}$ or below?`, x, 3, [`Reflect the path from its first visit to ${a} on. An end at or below $${b}$ becomes an end at or above $2 \\cdot ${a} - ${b < 0 ? `(${b})` : b} = ${tidy(2 * a - b)}$.`, 'Each path that ends there must have crossed the level, so the two sets of paths match one to one.', `The end has standard deviation $${s}\\sqrt{${n}} = ${u}$: $\\frac{${tidy(2 * a - b)}}{${u}} = ${z}$.`, `$1 - ${Phi(z)} = ${round(x, 4)}$`], { near: 0.002, data: { n, s, a, b }, show: phiTable(r, [z]) });
  }],
], '29.4');

const euler = S('letting-a-computer-walk', 'Simulating an equation', [
  [1500, 100, (r) => {
    const root = pick(r, [0.1, 0.2, 0.3, 0.4, 0.5]), h = tidy(root * root), x0 = int(r, 1, 20), k = int(r, 1, 4) / 2, m = int(r, 0, 20), s = int(r, 1, 6) / 2, Z = [int(r, -20, 20) / 10, int(r, -20, 20) / 10], geo = r() < 0.5, step = (x, z) => (geo ? x + (k / 5) * x * h + (s / 5) * x * root * z : x + k * (m - x) * h + s * root * z), x1 = step(x0, Z[0]), x2 = step(x1, Z[1]); if (!Z[0] || !Z[1] || (!geo && m === x0)) return null;
    const eq = geo ? `dX = ${co(tidy(k / 5))}X\\,dt + ${co(tidy(s / 5))}X\\,dB` : `dX = ${co(k)}(${m} - X)\\,dt + ${co(s)}\\,dB`;
    return nums(`Follow $${eq}$ by Euler–Maruyama from $X(0) = ${x0}$, with steps of length $h = ${h}$. The standard normal numbers drawn are $${Z[0]}$ and $${Z[1]}$. Where is the path after one step and after two?`, [['After one', x1, 0.0051], ['After two', x2, 0.0061]], [`The noise of a step is $\\sqrt h = ${root}$ times the normal number.`, geo ? `$${x0} + ${tidy(k / 5)} \\cdot ${x0} \\cdot ${h} + ${tidy(s / 5)} \\cdot ${x0} \\cdot ${root} \\cdot (${Z[0]}) \\approx ${round(x1, 4)}$` : `$${x0} + ${k} \\cdot (${m} - ${x0}) \\cdot ${h} + ${s} \\cdot ${root} \\cdot (${Z[0]}) \\approx ${round(x1, 4)}$`, `The same again from there, with the new number: about ${round(x2, 4)}.`], { data: { h, x0, k, m, s, Z, geo } });
  }],
  [1750, 120, (r) => {
    const kind = int(r, 0, 1), n = int(r, 2, 40), x0 = int(r, 1, 50);
    if (kind === 0) { const mu = int(r, 1, 12) / 20, t = int(r, 1, 5), s = int(r, 1, 9) / 10, h = t / n, a = x0 * (1 + mu * h) ** n, b = x0 * Math.exp(mu * t); return nums(`$dX = ${mu}X\\,dt + ${s}X\\,dB$ with $X(0) = ${x0}$ is simulated by Euler–Maruyama up to time ${t}, in ${n} equal steps. What is the mean of the simulated end value? And what is the true mean?`, [['Simulated', a, 0.0051 + a * 0.0005], ['True', b, 0.0051 + b * 0.0005]], ['The noise of each step has mean 0 and is independent of the past, so it drops out of the mean.', `Each step multiplies the mean by $1 + ${mu} \\cdot ${sig(h, 6)} = ${sig(1 + mu * h, 6)}$. After ${n} steps: about ${round(a, 3)}.`, `True: the mean follows $m' = ${mu}m$, so $${x0}e^{${tidy(mu * t)}} \\approx ${round(b, 3)}$.`, 'The gap shrinks about in proportion to the step length.'], { data: { kind, mu, t, n, x0 } }); }
    const k = int(r, 1, 30), h = pick(r, [0.01, 0.02, 0.04, 0.05, 0.1, 0.2, 0.25]), s = int(r, 1, 9), c = 1 - k * h, v = (s * s * h) / (1 - c * c); if (Math.abs(c) >= 0.999) return null;
    return nums(`$dX = -${co(k)}X\\,dt + ${co(s)}\\,dB$ is simulated by Euler–Maruyama with steps of length ${h}. By what is $X$ multiplied in each step, before the noise is added? And which variance does the simulated $X$ have in the long run?`, [['Factor', c], ['Variance', v, Math.max(0.0051, v * 0.004)]], [`$X_{\\text{new}} = X - ${k} \\cdot ${h}X + ${s}\\sqrt{${h}}\\,Z = ${tidy(c)}X + \\cdots$`, `In balance the variance obeys $v = ${tidy(c)}^2 v + ${s * s} \\cdot ${h}$.`.replace(/\$v = (-[\d.]+)\^2/, '$v = ($1)^2'), `$v = \\frac{${tidy(s * s * h)}}{${tidy(1 - c * c)}} \\approx ${round(v, 4)}$`, `The true value is $\\frac{${s * s}}{${2 * k}} \\approx ${round((s * s) / (2 * k), 4)}$. With a factor beyond $-1$ the simulation would explode.`], { data: { kind, k, h, s } });
  }],
], '29.9');

const consistent = S('getting-there', 'Does it get to the truth?', [
  [1600, 110, (r) => {
    const c = int(r, 1, 12), k = int(r, 2, 12), d = int(r, 2, 9), bias = r() < 0.4, list6 = [
      ['last', `the average of the last ${k} values`, 0, 1, `It never uses more than ${k} values, so it stays as uncertain as ever.`], ['part', `the average of the first $\\frac{n}{${k}}$ values`, 1, 1, 'The number of values it uses still grows without end.'],
      ['shift', `the sample mean plus $\\frac{${c}}{${co(d)}n}$`, 1, 0, 'The shift is there for each $n$, but it goes to 0.'], ['fixed', `the sample mean plus $\\frac{${c}}{${c + d}}$`, 0, 0, 'The shift stays, however much data there is.'],
      ['shrink', `the sum divided by $n + ${c}$`, 1, 0, `The factor $\\frac{n}{n + ${c}}$ is below 1, but goes to 1.`], ['times', `the sum divided by $${d}n$, times ${pick(r, [d, d + 1])}`, null, null, ''],
      ['odd', 'the average of the values with odd numbers', 1, 1, 'Half of all values are still endlessly many.'], ['ends', `the average of the first and the last value`, 0, 1, 'Two values are all it uses.'],
      ['jump', `the sample mean, but with probability $\\frac1n$ replaced by $${co(c)}n$`, 1, 0, 'The replacement gets rarer and rarer. Yet it keeps the mean off by a fixed amount.'], ['weights', `$\\frac{1}{${k}}$ of the first value plus $\\frac{${k - 1}}{${k}}$ of the sample mean`, 0, 1, 'The first value keeps its weight, so its error never goes away.'],
    ];
    const m = Number(list6[5][1].match(/times (\d+)$/)[1]); list6[5] = ['times', `the sum divided by $${d}n$, times ${m}`, +(m === d), +(m === d), m === d ? 'The two factors cancel, and it is the sample mean.' : `It settles at $\\frac{${m}}{${d}}$ of the truth.`];
    return claims(r, `$X_1, X_2, \\dots, X_n$ are independent with the same unknown mean $\\mu$, which is not 0, and variance 1. Which of these estimators of $\\mu$ are ${bias ? 'unbiased for every $n$ that is large enough' : 'consistent'}?`, list6.map(([id, text, con, unb, why]) => [id, text[0] === '$' ? text : text[0].toUpperCase() + text.slice(1), Boolean(bias ? unb : con), bias ? (unb ? 'On average it gives $\\mu$.' : id === 'times' ? why : 'On average it is off, for each $n$.') : why]), { head: 'Estimator', yes: 'counts', no: 'does not count', data: { c, k, d, m, bias } });
  }],
  [1700, 110, (r) => {
    const c = int(r, 1, 30), v = int(r, 1, 60), e = pick(r, [0.5, 0.25, 0.2, 0.1]), th = r() < 0.4 ? int(r, 1, 30) : 0;
    if (th) { const n = int(r, 3, 60), b = -th / (n + 1), V = (n * th * th) / ((n + 1) ** 2 * (n + 2)); return nums(`${n} independent numbers are uniform between 0 and an unknown $\\theta$, and you estimate $\\theta$ by the largest. Suppose $\\theta = ${th}$. The largest has mean $\\frac{n}{n+1}\\theta$ and variance $\\frac{n\\theta^2}{(n+1)^2(n+2)}$. What are the bias and the mean squared error?`, [['Bias', b, 0.0051], ['Mean square', b * b + V, Math.max(0.0051, (b * b + V) * 0.006)]], [`Bias: $\\frac{${n}}{${n + 1}} \\cdot ${th} - ${th} \\approx ${round(b, 4)}$. It is always too low.`, `Mean squared error: bias² plus variance, $${round(b * b, 5)} + ${round(V, 5)} \\approx ${round(b * b + V, 4)}$. It equals $\\frac{2\\theta^2}{(n+1)(n+2)}$.`, 'Both parts go to 0, so the estimate is consistent although it is never unbiased.'], { data: { n, th } }); }
    const f = (n) => (c / n) ** 2 + v / n; let n = Math.ceil(v / (e * e)); while (f(n) > e * e + 1e-12) n++; const root = (v + Math.sqrt(v * v + 4 * c * c * e * e)) / (2 * e * e);
    return num(`From $n$ values an estimator has bias $\\frac{${c}}{n}$ and variance $\\frac{${v}}{n}$. How many values make its root mean squared error at most ${e}?`, n, ['Mean squared error is bias² plus variance.', `$\\frac{${c * c}}{n^2} + \\frac{${v}}{n} \\le ${tidy(e * e)}$, that is $${tidy(e * e)}n^2 - ${co(v)}n - ${c * c} \\ge 0$.`, `This holds from $n \\approx ${round(root, 2)}$ on, so ${n} values.`, `Without the bias, ${Math.ceil(v / (e * e) - 1e-9)} would do. For large $n$ the bias hardly counts.`], { data: { c, v, e } });
  }],
], '30.8');

const stein = S('better-together', 'Three guesses together', [
  [1700, 110, (r) => {
    const d = int(r, 3, 6), x = range(1, d).map(() => int(r, -6, 9)), L = tot(x.map((y) => y * y)), v = pick(r, [1, 1, 2, 4]), f = 1 - ((d - 2) * v) / L, i = int(r, 0, d - 1); if (f < 0.15 || f > 0.985 || !x[i]) return null; const what = pick(r, ['the yields of some fields', 'the skills of some players', 'the errors of some scales', 'the effects of some drugs']);
    return nums(`To learn ${what}, each is measured once, with independent normal noise of mean 0 and variance ${v}. The $d$ readings are $${x.join(',\\ ')}$. James and Stein multiply all by $1 - \\frac{(d - 2)\\sigma^2}{|X|^2}$, where $|X|^2$ is the sum of the squares. What is this factor, and what becomes of the reading $${x[i]}$?`, [['Factor', f, 0.0016], ['New value', f * x[i], 0.0105]], [`$|X|^2 = ${L}$, $d = ${d}$`, `Factor: $1 - \\frac{${(d - 2) * v}}{${L}} \\approx ${round(f, 4)}$`, `New value: $${round(f, 4)} \\cdot (${x[i]}) \\approx ${round(f * x[i], 3)}$`, 'All are pulled towards 0. The sum of the squared errors is smaller on average, wherever the true means lie.'], { data: { x, v, d, i } });
  }],
  [1800, 110, (r) => {
    const d = int(r, 3, 20), v = int(r, 1, 9), b = int(r, 1, 6), V = v;
    return claims(r, `${d} unknown means are each measured once, independently, with normal noise of mean 0 and variance ${v}. $X$ is the list of the readings. James and Stein use $\\left(1 - \\frac{${(d - 2) * v}}{|X|^2}\\right)X$. Which statements are true?`, [
      ['raw', (y) => `The readings themselves have a mean total squared error of ${y}.`, d * V, [V, (d - 2) * V], 'Each reading brings its variance.'],
      ['zero', (y) => `If all the true means are 0, James and Stein have a mean total squared error of ${y}.`, 2 * V, [0, d * V, (d - 2) * V].filter((y) => y !== 2 * V), `$${d * V} - ${(d - 2) ** 2 * v * v} \\cdot E\\left[\\frac{1}{|X|^2}\\right]$, and at 0 this mean is $\\frac{1}{${(d - 2) * v}}$.`],
      ['long', (y) => `If all the true means are ${b}, then $E|X|^2 = ${y}$.`, d * (b * b + V), [d * b * b, d * V], 'The noise makes the arrow longer: mean squares add.'],
      ['each', 'For each single mean, James and Stein are at least as good as the reading.', false, 'Only the total is sure to be better. A mean far away from the others can be guessed worse.'],
      ['cut', (y) => `If all the true means are 0, the mean total squared error falls by the share $${y}$.`, Q(d - 2, d), [Q(1, d), Q(2, d)], `From ${d * V} down to ${2 * V}. Two means’ worth of error always remains.`],
      ['dims', (y) => `With ${b} more means, the number above $|X|^2$ would be ${y}.`, (d + b - 2) * V, [(d - 2) * V, (d + b) * V], 'It is the number of means minus 2, times the variance of the noise.'],
    ], { data: { d, v, b } });
  }],
], '30.9');

export default { 18: [sameMoments, waves], 21: [berry], 22: [large], 24: [mixedYet], 27: [flows], 28: [price, influences], 29: [afar, euler], 30: [consistent, stein] };
