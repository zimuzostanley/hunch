// Hard problems for chapters 2 to 12, one level each. The chapters put them into their skills.
import { co, frac, gcd, int, nonzero, num, nums, pick, pm, range, red, round, sample, tally } from './lib.js';
const F2 = (n, d = 1) => frac(...red(n, d)), PI = Math.PI, one = (a) => (a === 1 ? '' : `${a}`), near = (x, e = 0.00011) => ({ near: Math.max(e, Math.abs(x) * 1e-5) });

// ---------- Chapter 2: the second term of a slow limit
const sq = (c, x = 'x_n') => `${one(c)}${x}`, over = (c, s) => (c === 1 ? s : `\\frac{${s}}{${c}}`);
/** [formula, power, u, v]: with y = x^(-power) one step adds u + v x^power + ... ; u and v are fractions. */
const SLOW = [
  (r, c = int(r, 1, 9)) => [over(c, `\\log(1 + ${sq(c)})`), 1, [c, 2], [-c * c, 12]],
  (r, c = int(r, 1, 9)) => [c === 1 ? '1 - e^{-x_n}' : `\\frac{1 - e^{-${sq(c)}}}{${c}}`, 1, [c, 2], [c * c, 12]],
  (r, c = int(r, 1, 9), d = int(r, 1, 20)) => [`\\frac{x_n}{1 + ${sq(c)} + ${one(d)}x_n^2}`, 1, [c, 1], [d, 1]],
  (r, c = int(r, 1, 9), d = int(r, 1, 20)) => [`x_n - ${one(c)}x_n^2 + ${one(d)}x_n^3`, 1, [c, 1], [c * c - d, 1]],
  (r, c = int(r, 1, 5)) => [over(c, `\\sin(${sq(c)})`), 2, [c * c, 3], [c ** 4, 15]],
  (r, c = int(r, 1, 5)) => [over(c, `\\arctan(${sq(c)})`), 2, [2 * c * c, 3], [-(c ** 4), 15]],
  (r, c = int(r, 1, 9)) => [`\\frac{x_n}{1 + ${one(c)}x_n^2}`, 2, [2 * c, 1], [c * c, 1]],
];
export const secondTerm = (r) => {
  const [f, p, [a, b], [m, k]] = pick(r, SLOW)(r), s = int(r, 21, 60); if (!m) return null; const L = b / a, v = m / k, M = -v * L ** 3, x = p === 1 ? 'x_n' : 'x_n^2', y = p === 1 ? '\\frac{1}{x_n}' : '\\frac{1}{x_n^2}', K = red(m * b, k * a);
  return nums(`$x_1 = \\frac{1}{${s}}$ and $x_{n + 1} = ${f}$. Then $n${x}$ has a limit $L$, and $\\frac{n}{\\log n}(n${x} - L)$ has a limit $M$. Find both to 4 decimal places.`, [['$L$', L, 0.00011], ['$M$', M, 0.00011]], [
    `Put $y_n = ${y}$. A few terms of the series of the right side give $y_{n + 1} = y_n + ${F2(a, b)} + v${x} + \\dots$ with $v = ${F2(m, k)}$`,
    `By Stolz $\\frac{y_n}{n} \\to ${F2(a, b)}$. So $L = ${F2(b, a)}$`,
    `So $${x}$ is about $\\frac Ln$. The terms $v${x}$ add up to a logarithm: $y_n = \\frac nL + vL\\log n + \\dots$, here with $vL = ${F2(...K)}$`,
    `Turn it over: $n${x} = L - vL^3\\frac{\\log n}{n} + \\dots$`,
    `So $M = -vL^3 \\approx ${round(M, 5)}$. The first limit is reached slowly, with an error like $\\frac{\\log n}{n}$.`]);
};

// ---------- Chapter 3: signs that come in blocks
const rootN = (m) => (m === 2 ? '\\sqrt n' : `\\sqrt[${m}]{n}`), kPow = (e) => (e === 0 ? '1' : e === 1 ? 'k' : `k^{${e}}`);
const inBlocks = (r) => {
  const m = int(r, 2, 5), way = int(r, 0, 2), p = way === 0 ? null : round((m - 1) / m + (way === 1 ? 1 : -1) * pick(r, [0.02, 0.03, 0.05, 0.08, 0.1, 0.12, 0.15]), 2), e = way === 0 ? 0 : round(m - 1 - m * p, 2), ok = way === 1;
  if (e === 0 && way) return null;
  return { s: `$\\sum\\frac{(-1)^{\\lfloor ${rootN(m)}\\rfloor}}{n^{${way ? p : F2(m - 1, m)}}}$`, ok, why: `The value $k$ of $\\lfloor ${rootN(m)}\\rfloor$ comes about $${m}${kPow(m - 1)}$ times in a row, and each term is about $k^{-${way ? round(m * p, 2) : m - 1}}$. So a block has the size ${way ? `$${m}k^{${e}}$, which ${ok ? 'tends to 0' : 'grows'}` : `${m}, and does not tend to 0`}` };
};
const BLOCKS = [inBlocks, inBlocks, inBlocks, inBlocks, inBlocks,
  (r) => { const b = int(r, 2, 9), p = pick(r, [0.8, 0.9, 0.95, 1, 1, 1, 1.05, 1.1, 1.2]); return { s: `$\\sum\\frac{(-1)^{\\lfloor\\log_{${b}}n\\rfloor}}{n${p === 1 ? '' : `^{${p}}`}}$`, ok: p > 1, why: p > 1 ? 'It converges absolutely' : `The blocks run from $${b}^k$ to $${b}^{k + 1}$, and their sums do not tend to 0${p === 1 ? `: they tend to $\\log ${b}$` : ''}` }; },
  (r) => { const k = int(r, 2, 12), p = int(r, 1, 9) / 10; return { s: `$\\sum\\frac{(-1)^{\\lfloor n/${k}\\rfloor}}{n^{${p}}}$`, ok: true, why: `Each block has ${k} terms, so the sums of the signs stay bounded. Dirichlet's test applies` }; },
  (r) => { const m = int(r, 2, 5); return { s: `$\\sum_{n \\ge 2}\\frac{(-1)^{\\lfloor ${rootN(m)}\\rfloor}}{n^{${F2(m - 1, m)}}\\log n}$`, ok: true, why: `The block for $k$ has about $${m}${kPow(m - 1)}$ terms, each about $\\frac{1}{${kPow(m - 1)}\\cdot${m}\\log k}$. Its size falls like $\\frac{1}{\\log k}$, to 0` }; },
];
export const blockSigns = (r) => { const rows = sample(r, BLOCKS, 4).map((f) => f(r)); if (rows.some((x) => !x) || new Set(rows.map((x) => x.s)).size < 4) return null; return tally(r, 'Which of these series converge? ($\\lfloor x\\rfloor$ is the largest whole number up to $x$.)', rows, (x) => x.ok, 'Add up each block of equal signs. The series converges exactly if the block sums, which alternate, decrease to 0.', 'Series'); };

// ---------- Chapter 6: a norm made to measure, and the points of continuity
export const madeToMeasure = (r) => {
  const b = int(r, 1, 5), k = int(r, 1, 20), L = int(r, 1, 20), c = pick(r, [0.1, 0.2, 0.25, 0.3, 0.4, 0.5, 0.6, 0.7, 0.75, 0.8, 0.9]), p = nonzero(r, -9, 9), q = (l) => (k * (1 - Math.exp(-l * b))) / l; let n = 1; while (q(n) > c) n++;
  if (q(1) <= c || Math.abs(q(n) - c) < 1e-6 || q(L) < 0.02) return null;
  return nums(`On $C[0, ${b}]$ take the norm $\\|y\\| = \\max|y(t)|e^{-Lt}$, and let $Ty(t) = ${p} + ${one(k)}\\int_0^ty(s)\\,ds$. For $L = ${L}$, find the least $q$ with $\\|Ty - Tz\\| \\le q\\|y - z\\|$ for all $y, z$, to 4 decimal places. What is the least whole $L \\ge 1$ for which $q \\le ${c}$ is possible?`, [['$q$', q(L), 0.00011], ['Least $L$', n]], [
    'With $D = \\|y - z\\|$ we have $|y(s) - z(s)| \\le De^{Ls}$',
    `So $|Ty(t) - Tz(t)|e^{-Lt} \\le ${one(k)}De^{-Lt}\\int_0^te^{Ls}\\,ds = ${one(k)}D\\,\\frac{1 - e^{-Lt}}{L}$, largest at $t = ${b}$`,
    'For $y(s) - z(s) = e^{Ls}$ there is equality. So this constant is the best one',
    `$L = ${L}$: $${k === 1 ? '' : `${k}\\cdot`}\\frac{1 - e^{-${L * b}}}{${L}} \\approx ${round(q(L), 5)}$`,
    `${n === L ? `This is at most ${c}. For $L = ${n - 1}$ it is about ${round(q(n - 1), 4)}` : n - 1 === L ? `This is above ${c}. For $L = ${n}$ it is about ${round(q(n), 4)}` : `For $L = ${n}$ it is about ${round(q(n), 4)}, for $L = ${n - 1}$ about ${round(q(n - 1), 4)}`}. In the plain norm the constant is ${k * b}.`]);
};
/** [set, countable intersection of open sets?, countable union of closed sets?, reason] */
const SETS = [
  () => ['all rational numbers', 0, 1, 'countable and dense'], () => ['all irrational numbers', 1, 0, 'its complement is countable and dense'], () => ['no point at all', 1, 1, 'open and closed'],
  (r) => { const a = int(r, -9, 9); return [`the closed interval $[${a}, ${a + int(r, 1, 9)}]$`, 1, 1, 'closed']; }, (r) => { const a = int(r, -9, 9); return [`the open interval $(${a}, ${a + int(r, 1, 9)})$`, 1, 1, 'open']; }, (r) => { const a = int(r, -9, 9); return [`the interval $[${a}, ${a + int(r, 1, 9)})$`, 1, 1, 'the intersection of a closed and an open set']; },
  (r) => { const k = int(r, 2, 30); return [`the multiples of ${k}`, 1, 1, 'closed']; }, (r) => { const k = int(r, 1, 30); return [`the points $\\frac{${k}}{n}$, $n = 1, 2, 3, \\dots$`, 1, 1, 'a closed set without the point 0']; }, () => ['the Cantor set', 1, 1, 'closed'],
  (r) => { const a = int(r, -9, 9), b = a + int(r, 1, 9); return [`the rational numbers in $[${a}, ${b}]$`, 0, 1, 'countable and dense in an interval']; }, (r) => { const a = int(r, -9, 9), b = a + int(r, 1, 9); return [`the irrational numbers in $[${a}, ${b}]$`, 1, 0, 'an interval without countably many points']; },
  (r) => { const a = int(r, -9, 9), b = a + int(r, 1, 9); return [`$[${a}, ${b}]$ and all rational numbers outside it`, 0, 1, 'outside the interval it is countable and dense']; }, (r) => { const a = int(r, -9, 9), b = a + int(r, 1, 9); return [`$[${a}, ${b}]$ and all irrational numbers outside it`, 1, 0, 'its complement is countable, and dense outside the interval']; },
  (r) => { const b = int(r, 2, 9); return [`all $\\frac{m}{${b}^n}$ with whole $m$ and $n \\ge 0$`, 0, 1, 'countable and dense']; }, (r) => { const b = pick(r, [2, 3, 5, 6, 7, 10]); return [`all $m + n\\sqrt{${b}}$ with whole $m, n$`, 0, 1, 'countable and dense']; }, (r) => { const b = pick(r, [2, 3, 5, 6, 7, 10]); return [`all numbers that are not $m + n\\sqrt{${b}}$ with whole $m, n$`, 1, 0, 'its complement is countable and dense']; },
  (r) => { const k = int(r, 1, 30); return [`all irrational numbers, and ${k} as well`, 1, 0, 'its complement is countable and dense']; }, (r) => { const k = int(r, 1, 30); return [`all rational numbers except ${k}`, 0, 1, 'countable and dense']; }, () => ['all roots of polynomials with whole coefficients, not all 0', 0, 1, 'countable and dense'],
];
export const exactlyThere = (r) => {
  const off = r() < 0.4, rows = sample(r, SETS, 4).map((f) => f(r)).map(([s, g, f, why]) => ({ s, ok: !!(off ? f : g), why: `It is ${why}`.replace('It is its', 'Its').replace('It is outside the interval it is', 'Outside the interval it is') }));
  return tally(r, `For which of these sets is there an $f: \\mathbb R \\to \\mathbb R$ that is ${off ? 'discontinuous' : 'continuous'} exactly at the points of the set?`, rows, (x) => x.ok, [`The points of continuity are those where the oscillation is below $\\frac1n$ for all $n$: an intersection of countably many open sets. ${off ? 'So the others form a union of countably many closed sets. Every such set occurs' : 'Every such set occurs'}, a fact we do not prove here.`, `By Baire ${off ? 'no set whose complement is countable and dense in an interval is' : 'no countable set that is dense in an interval is'} of this kind.`], 'Set');
};

// ---------- Chapter 7: sums of two thin sets
/** Every fraction p/q from a third to under a half, with q up to 30. */
const KEEP = range(28, (i) => i + 3).flatMap((q) => range(q, (p) => [p, q]).filter(([p]) => 3 * p >= q && 2 * p < q && gcd(p, q) === 1));
export const thinSums = (r) => {
  if (r() < 0.2) { const q = int(r, 4, 60), p = int(r, 1, 15); if (gcd(p, q) > 1 || p / q >= 1 / 3 || p / q < 0.03) return null; const m = Math.ceil((q - p) / p - 1e-9); return num(`$C$ starts from $[0, 1]$, and at each step only the first and the last $\\frac{${p}}{${q}}$ of each interval are kept, closed. What is the least $m$ for which the sums $x_1 + \\dots + x_m$ of $m$ points of $C$ fill all of $[0, m]$?`, m, [`After one step $C$ lies in two intervals of length $\\frac{${p}}{${q}}$, which begin at 0 and at $${F2(q - p, q)}$`, `So the sums lie in intervals of length $\\frac{${p}m}{${q}}$ that begin at $0, ${F2(q - p, q)}, \\frac{${2 * (q - p)}}{${q}}, \\dots$`.replace('\\frac{1m}', '\\frac{m}'), `There is no gap exactly if $${co(p)}m \\ge ${q - p}$, so $m \\ge ${F2(q - p, p)}$`, `Each interval repeats the picture on a smaller scale. So $m = ${m}$ is enough at every step, and by compactness for $C$ itself.`]); }
  const [p, q] = pick(r, KEEP), [s, t] = pick(r, KEEP), u = 1 - (2 * p) / q, v = 1 / (1 - (2 * s) / t); return nums(`$C$ starts from $[0, 1]$, and at each step only the first and the last $\\frac{${p}}{${q}}$ of each interval are kept, closed. $D$ is made in the same way with $\\frac{${s}}{${t}}$. For which $t > 0$ is $\\{x + ty : x \\in C, y \\in D\\}$ all of $[0, 1 + t]$? Give the least and the largest $t$ to 4 decimal places.`, [['Least $t$', u, 0.00011], ['Largest $t$', v, 0.00011]], [
    `The first gap of $C$ has the length $1 - \\frac{${2 * p}}{${q}} = ${F2(q - 2 * p, q)}$. A set of length $t$ closes it only if $t \\ge ${F2(q - 2 * p, q)}$`,
    `The first gap of $tD$ has the length $${F2(t - 2 * s, t)}t$. $C$ has the length 1, so $${F2(t - 2 * s, t)}t \\le 1$`,
    'These two are enough. Always split the longer of the two pieces: a kept part is at least as long as the gap beside it, since at least a third is kept. So the next gap is closed again',
    `By compactness this passes from the steps to $C$ and $D$. So $${F2(q - 2 * p, q)} \\le t \\le ${F2(t, t - 2 * s)}$`]);
};

// ---------- Chapter 8: one inequality, three places
/** k times the root of n/d: exact if the root is a fraction, else as a root with its value. */
const rootOf = (k, n, d, digits) => { const [a, b] = red(n, d), s = Math.sqrt(a), t = Math.sqrt(b); return Number.isInteger(s) && Number.isInteger(t) ? F2(k * s, t) : `${one(k)}\\sqrt{${F2(a, b)}} \\approx ${round(k * Math.sqrt(n / d), digits)}`; };
const halfOf = (m, x) => (m % 2 ? `\\frac{${one(m)}${x}}{2}` : `${one(m / 2)}${x}`);
export const slopeInside = (r) => {
  const A = int(r, 1, 40), M = int(r, 1, 40), L = int(r, 1, 24) / 2, far = 2 * Math.sqrt((2 * A) / M); if (L > 2 * Math.sqrt(A / M)) return null; const e = (2 * A) / L + (M * L) / 2, m = (2 * A) / L + (M * L) / 4;
  return nums(`$f$ is twice differentiable on $[0, ${L}]$ with $|f| \\le ${A}$ and $|f''| \\le ${M}$. Find the best bounds for $|f'(0)|$ and for $|f'(${L / 2})|$, in the middle. Then let the interval grow: from which length on does the bound for the middle stay the same? Give 3 decimal places.`, [['At 0', e, 0.0011], ['In the middle', m, 0.0011], ['Length', far, 0.0011]], [
    `From 0 to $h$: $h|f'(0)| \\le ${2 * A} + ${halfOf(M, 'h^2')}$. The bound $\\frac{${2 * A}}{h} + ${halfOf(M, 'h')}$ falls up to $h = ${rootOf(2, A, M, 3)}$, so $h = ${L}$ is best: ${round(e, 4)}`,
    `In the middle use both sides: $2h|f'| \\le ${2 * A} + ${one(M)}h^2$, so $|f'| \\le \\frac{${A}}{h} + ${halfOf(M, 'h')}$`,
    `This falls up to $h = ${rootOf(1, 2 * A, M, 4)}$. Here $h = ${L / 2}$ is all there is: ${round(m, 4)}`,
    `So the bound stops falling at the length $${rootOf(2, 2 * A, M, 4)}$`,
    'A parabola reaches the first bound. Two half parabolas, put together in the middle, come as close to the second as we like.']);
};

// ---------- Chapter 9: scales that cancel, and fast waves
const FRULL = [ // f, f(0), f(oo) or the mean, reason
  (r) => { const k = int(r, 1, 9); return [`e^{-${pick(r, ['x', 'x^2', '\\sqrt x'])}}`.replace('e', k === 1 ? 'e' : `${k}e`), k, 0]; }, (r) => { const p = int(r, 1, 12), q = int(r, 1, 12); return [`\\frac{${p}}{${q} + x}`, p / q, 0]; }, (r) => { const p = int(r, 0, 12), q = int(r, 1, 12), k = int(r, 1, 9); return p === k * q ? null : [`\\frac{${one(k)}x${pm(p)}}{x + ${q}}`, p / q, k]; }, (r) => { const k = int(r, 1, 9); return [`${one(k)}\\arctan x`, 0, (k * PI) / 2]; },
  (r) => { const p = int(r, 1, 12), q = int(r, 1, 12); return [`\\frac{${p}}{${q} + e^x}`, p / (q + 1), 0]; }, (r) => { const p = int(r, 1, 9), q = int(r, 1, 9); return p === q ? null : [`\\frac{${p} + e^{-x}}{${q} + e^{-x}}`, (p + 1) / (q + 1), p / q]; }, (r) => { const k = int(r, 1, 9); return [`${one(k)}\\cos x`, k, 0, `$${one(k)}\\cos x$`]; }, (r) => { const k = int(r, 1, 9); return [`${one(k)}\\sin^2 x`, 0, k / 2, `$${one(k)}\\sin^2x$`]; },
];
export const scales = (r) => {
  const got = pick(r, FRULL)(r), a = int(r, 1, 12), b = int(r, 1, 12); if (!got || a === b) return null; const [f, u, w, swing] = got, v = (u - w) * Math.log(b / a);
  return num(`Let $f(x) = ${f}$. Find $\\int_0^\\infty\\frac{f(${one(a)}x) - f(${one(b)}x)}{x}\\,dx$ to 4 decimal places.`, v, [
    `From $s$ to $R$, put $t = ${a === 1 ? 'x' : `${a}x`}$ in one part and $t = ${b === 1 ? 'x' : `${b}x`}$ in the other. All but the ends cancels: what is left is $\\int_{${one(a)}s}^{${one(b)}s}\\frac{f(t)}{t}\\,dt - \\int_{${one(a)}R}^{${one(b)}R}\\frac{f(t)}{t}\\,dt$`,
    `As $s \\to 0$, $f(t)$ is close to $f(0) = ${round(u, 4)}$ there, and the first part tends to $f(0)\\log${F2(b, a)}$`.replace(/\\log(\d)/, '\\log $1'),
    swing ? `${swing} has no limit at infinity, so the usual formula may not be used. But it swings around the mean ${round(w, 4)}, and by parts the swinging part of $\\int_{${one(a)}R}^{${one(b)}R}\\frac{f(t)}{t}\\,dt$ tends to 0` : `As $R \\to \\infty$, $f(t) \\to ${round(w, 4)}$, and the second part tends to ${w ? `$${round(w, 4)}\\log${F2(b, a)}$` : 0}`.replace(/\\log(\d)/g, '\\log $1'),
    `Together $${round(u - w, 5)}\\cdot${round(Math.log(b / a), 5) < 0 ? `(${round(Math.log(b / a), 5)})` : round(Math.log(b / a), 5)} \\approx ${round(v, 5)}$`], near(v));
};
const FAST = [ // f of the fast wave, its mean, reason
  (r) => { const k = int(r, 1, 6); return [`\\{nx\\}${k === 1 ? '' : `^{${k}}`}`, 1 / (k + 1), `$\\int_0^1${k === 1 ? 't' : `t^{${k}}`}\\,dt = \\frac{1}{${k + 1}}$`]; }, () => ['e^{\\{nx\\}}', Math.E - 1, '$\\int_0^1e^t\\,dt = e - 1$'], (r) => { const c = int(r, 1, 9); return [`\\frac{1}{${c} + \\{nx\\}}`, Math.log(1 + 1 / c), `$\\int_0^1\\frac{dt}{${c} + t} = \\log${F2(c + 1, c)}$`.replace(/\\log(\d)/, '\\log $1')]; },
  () => ['|\\sin nx|', 2 / PI, 'the mean of $|\\sin t|$ over a period is $\\frac2\\pi$'], () => ['\\sin^2 nx', 1 / 2, 'the mean of $\\sin^2t$ over a period is $\\frac12$'], (r) => { const c = int(r, 2, 9); return [`\\frac{1}{${c} + \\cos nx}`, 1 / Math.sqrt(c * c - 1), `the mean of $\\frac{1}{${c} + \\cos t}$ over a period is $\\frac{1}{\\sqrt{${c * c - 1}}}$`]; },
];
const SLOWG = [(r) => { const m = int(r, 1, 5), b = int(r, 1, 3); return [pick(r, [`x${m === 1 ? '' : `^{${m}}`}`]), b, b ** (m + 1) / (m + 1)]; }, (r) => { const b = int(r, 1, 3); return ['e^x', b, Math.exp(b) - 1]; }, (r) => { const c = int(r, 1, 9), b = int(r, 1, 5); return [`\\frac{1}{x + ${c}}`, b, Math.log((b + c) / c)]; }, (r) => { const c = int(r, 1, 9), b = int(r, 1, 3); return [`(x^2 + ${c})`, b, b ** 3 / 3 + c * b]; }];
export const fastWave = (r) => {
  const [f, m, why] = pick(r, FAST)(r), [g, b, I] = pick(r, SLOWG)(r), c = int(r, 1, 9), v = c * m * I, cg = g.startsWith('\\frac{1}') ? g.replace('\\frac{1}', `\\frac{${c}}`) : `${one(c)}${g}`;
  return num(`Find the limit of $\\int_0^{${b}}${cg}\\cdot ${f}\\,dx$ as $n \\to \\infty$, to 4 decimal places. ${f.includes('\\{') ? '($\\{t\\}$ is $t$ without its whole part.)' : ''}`.trim(), v, [
    'Cut the interval into the periods of the fast factor. On each of them the slow factor is nearly constant',
    `So the fast factor may be replaced by its mean: ${why}, about ${round(m, 5)}`,
    `The rest is a Riemann sum for $\\int_0^{${b}}${cg}\\,dx \\approx ${round(c * I, 5)}$`,
    `The limit is the product, about ${round(v, 5)}. At most points the integrand itself has no limit.`], near(v));
};

// ---------- Chapter 10: how well Bernstein polynomials can do
const SMOOTH = [ // f, second derivative at x, its formula
  (r) => { const k = int(r, 3, 7); return [`x^{${k}}`, (x) => k * (k - 1) * x ** (k - 2), `${k * (k - 1)}${k === 3 ? 'x' : `x^{${k - 2}}`}`]; }, (r) => { const c = nonzero(r, -4, 4); return [`e^{${co(c)}x}`, (x) => c * c * Math.exp(c * x), `${one(c * c)}e^{${co(c)}x}`]; }, (r) => { const c = int(r, 1, 5); return [`\\sin ${one(c)}x`, (x) => -c * c * Math.sin(c * x), `-${one(c * c)}\\sin ${one(c)}x`]; }, (r) => { const c = int(r, 1, 5); return [`\\cos ${one(c)}x`, (x) => -c * c * Math.cos(c * x), `-${one(c * c)}\\cos ${one(c)}x`]; },
  (r) => { const c = int(r, 1, 5); return [`\\frac{1}{x + ${c}}`, (x) => 2 / (x + c) ** 3, `\\frac{2}{(x + ${c})^3}`]; }, (r) => { const c = int(r, 1, 5); return [`\\log(x + ${c})`, (x) => -1 / (x + c) ** 2, `-\\frac{1}{(x + ${c})^2}`]; },
];
export const onlyOneOverN = (r) => {
  const [f, d2, t] = pick(r, SMOOTH)(r), d = int(r, 2, 9), p = int(r, 1, d - 1), c = int(r, 1, 9), x = p / d; if (gcd(p, d) > 1) return null; const v = (c * x * (1 - x) * d2(x)) / 2;
  return num(`Let $f(x) = ${one(c)}${f}$, and let $B_n$ be its Bernstein polynomials. Find the limit of $n(B_n(x) - f(x))$ as $n \\to \\infty$ at $x = \\frac{${p}}{${d}}$, to 4 decimal places.`, v, [
    '$B_n(x)$ is the mean of $f\\left(\\frac kn\\right)$, where $k$ counts the heads in $n$ tosses with the chance $x$',
    "By Taylor $f\\left(\\frac kn\\right) = f(x) + f'(x)\\left(\\frac kn - x\\right) + \\frac12f''(x)\\left(\\frac kn - x\\right)^2 + \\dots$",
    `The mean of $\\frac kn - x$ is 0, and that of its square is $\\frac{x(1 - x)}{n}$. So the limit is $\\frac12x(1 - x)f''(x)$`,
    `$f''(x) = ${c === 1 ? '' : `${c}\\cdot `}${c !== 1 && t.startsWith('-') ? `(${t})` : t} \\approx ${round(c * d2(x), 5)}$, and $\\frac12x(1 - x) = ${F2(p * (d - p), 2 * d * d)}$`,
    `About ${round(v, 5)}. So the error is like $\\frac1n$, however smooth $f$ is: only straight lines do better.`], near(v));
};

// ---------- Chapter 11: gaps in the powers
export const wideGaps = (r) => {
  const [m, j] = pick(r, [[2, 0], [2, 0], [2, 1], [2, 2], [2, 3], [3, 2], [4, 1], [4, 3], [6, 2], [6, 5], [4, 5]]), k = int(r, 1, 12), c = int(r, 1, 30), a = red(j + 1, m), e = (j + 1) / m, G = { 0.5: ['\\sqrt\\pi', Math.sqrt(PI)], 1: ['1', 1], 1.5: ['\\frac{\\sqrt\\pi}{2}', Math.sqrt(PI) / 2], 2: ['1', 1] }[e], v = (c * G[1]) / (m * k ** e), E2 = e === 1 ? '' : `^{${a[1] === 1 ? a[0] : `${a[0]}/${a[1]}`}}`, w = j === 0 ? '' : j === 1 ? 'n' : `n^{${j}}`, T = j === 0 ? '' : j === 1 ? 't' : `t^{${j}}`;
  return num(`Find the limit of $(1 - x)${E2}\\sum_{n = 1}^\\infty ${one(c)}${w}${w ? '\\,' : ''}x^{${one(k)}n^{${m}}}$ as $x \\to 1$ from below, to 5 decimal places.`, v, [
    'Put $x = e^{-h}$. Then $h \\to 0$, and $\\frac{1 - x}{h} \\to 1$',
    `With $s = h^{1/${m}}$ the sum is $${one(c)}\\sum ${w}e^{-${one(k)}(sn)^{${m}}}$. Times $s${j ? `^{${j + 1}}` : ''}$ it is a Riemann sum for $${one(c)}\\int_0^\\infty ${T}e^{-${one(k)}t^{${m}}}\\,dt$`,
    `Put $u = ${one(k)}t^{${m}}$: the integral is $\\frac{1}{${m}}\\Gamma\\left(${F2(j + 1, m)}\\right)${k === 1 ? '' : `\\cdot ${k}^{-${a[1] === 1 ? a[0] : `${a[0]}/${a[1]}`}}`}$, with $\\Gamma\\left(${F2(j + 1, m)}\\right) = ${G[0]}$`,
    `The limit is about ${round(v, 6)}. ${e < 1 ? 'The sum grows more slowly than $\\frac{1}{1 - x}$, because so many powers are missing.' : 'The weights make up for the missing powers.'}`], { near: Math.max(0.000011, v * 2e-6) });
};

// ---------- Chapter 12: a sum that has to be brought back
export const broughtBack = (r) => {
  const c = int(r, 1, 9), t = pick(r, [0, 0, 1, 2]), a = int(r, 1, 200) / 10, cc = c === 1 ? '' : `${c}\\cdot`;
  if (t === 0) { const k = Math.floor(a / PI), z = a - k * PI, v = (c * z * (PI - z)) / 2; return num(`Find $\\sum_{n = 1}^\\infty\\frac{${one(c)}\\sin^2(${a === 1 ? 'n' : `${a}n`})}{n^2}$ to 5 decimal places.`, v, [
    `$\\sin^2na$ has the period $\\pi$ in $a$. ${k ? `So bring $a$ back: $${a} - ${co(k)}\\pi \\approx ${round(z, 6)}$` : `Here $a = ${a}$ lies between 0 and $\\pi$`}`, '$\\sin^2na = \\frac{1 - \\cos 2na}{2}$, and $\\sum\\frac{\\cos nx}{n^2} = \\frac{\\pi^2}{6} - \\frac{\\pi x}{2} + \\frac{x^2}{4}$ for $0 \\le x \\le 2\\pi$', 'With $x = 2a$: $\\sum\\frac{\\sin^2na}{n^2} = \\frac{a(\\pi - a)}{2}$ for $0 \\le a \\le \\pi$', `$${cc}\\frac{${round(z, 5)}\\cdot${round(PI - z, 5)}}{2} \\approx ${round(v, 6)}$`, ...(k ? ['Without bringing $a$ back the formula would even give a negative number.'] : [])], { near: 0.000011 }); }
  if (t === 1) { const k = Math.floor(a / (2 * PI)), z = a - 2 * k * PI, v = (c * z * (2 * PI - z)) / 4; return num(`Find $\\sum_{n = 1}^\\infty\\frac{${c === 1 ? '' : `${c}(`}1 - \\cos(${a === 1 ? 'n' : `${a}n`})${c === 1 ? '' : ')'}}{n^2}$ to 5 decimal places.`, v, [
    `$\\cos na$ has the period $2\\pi$ in $a$. ${k ? `So bring $a$ back: $${a} - ${2 * k}\\pi \\approx ${round(z, 6)}$` : `Here $a = ${a}$ lies between 0 and $2\\pi$`}`, '$\\sum\\frac{\\cos nx}{n^2} = \\frac{\\pi^2}{6} - \\frac{\\pi x}{2} + \\frac{x^2}{4}$ for $0 \\le x \\le 2\\pi$, the Fourier series of a parabola', 'Take it from its value at 0: $\\sum\\frac{1 - \\cos na}{n^2} = \\frac{a(2\\pi - a)}{4}$', `$${cc}\\frac{${round(z, 5)}\\cdot${round(2 * PI - z, 5)}}{4} \\approx ${round(v, 6)}$`], { near: 0.000011 }); }
  const b = int(r, 1, 31) / 10, u = int(r, 1, 31) / 10; if (u >= b) return null; const v = (c * u * (PI - b)) / 2; return num(`Find $\\sum_{n = 1}^\\infty\\frac{${one(c)}\\sin(${u === 1 ? 'n' : `${u}n`})\\sin(${b === 1 ? 'n' : `${b}n`})}{n^2}$ to 5 decimal places.`, v, [
    '$\\sin na\\sin nb = \\frac12(\\cos n(b - a) - \\cos n(b + a))$', '$\\sum\\frac{\\cos nx}{n^2} = \\frac{\\pi^2}{6} - \\frac{\\pi x}{2} + \\frac{x^2}{4}$ for $0 \\le x \\le 2\\pi$. Both $b - a$ and $b + a$ lie there', 'The difference is $\\frac12\\left(\\frac{\\pi(b + a) - \\pi(b - a)}{2} + \\frac{(b - a)^2 - (b + a)^2}{4}\\right) = \\frac{a(\\pi - b)}{2}$ for $a \\le b$', `$${cc}\\frac{${u}\\cdot${round(PI - b, 5)}}{2} \\approx ${round(v, 6)}$`], { near: 0.000011 });
};
