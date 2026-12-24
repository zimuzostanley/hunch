// Chapter 8, sixth pass: functions that are broken everywhere, at all points but one, or exactly at the fractions.
import { gcd, inOrder, int, nonzero, nums, pick, poly, pw, ratio, term } from './lib.js';
import { join, orderQ, pickQ, times, xm } from './dk.js';

/** A function with one rule for the rational numbers and another for the irrational ones. */
const split = (p, q) => `$f(x) = ${p}$ when $x$ is rational, and $f(x) = ${q}$ when $x$ is irrational`;
const phi = (n) => { let c = 0; for (let k = 1; k <= n; k++) if (gcd(k, n) === 1) c++; return c; };
const square = (n) => Number.isInteger(Math.sqrt(n));
/** A whole number c, or c + a root, to stand for a rational or an irrational place. */
const shift = (n, d) => (n % d === 0 ? `${n / d}` : `${n < 0 ? '-' : ''}\\frac{${Math.abs(n) / gcd(n, d)}}{${d / gcd(n, d)}}`);

const whichRule = (r) => {
  const a = nonzero(r, -6, 6), b = nonzero(r, -9, 9), c = nonzero(r, -5, 5), d = nonzero(r, -9, 9), s = int(r, 2, 12), m = int(r, 2, 30); if (square(m)) return null;
  const f = join(times(a, 'x'), `${b}`), g = join(times(c, 'x^2'), `${d}`), u = a * s + b, v = c * m + d;
  return { kind: 'num', ask: `${split(f, g)}. Find $f(\\sqrt{${s * s}}) + f(\\sqrt{${m}})$.`, answer: u + v, steps: [
    `$\\sqrt{${s * s}} = ${s}$ is rational, in spite of the root sign. So the first rule holds: $f(${s}) = ${u}$.`, `$${m}$ is not a square, and the root of a whole number is either whole or irrational. So the second rule holds: $f(\\sqrt{${m}}) = ${c === 1 ? '' : c === -1 ? '-' : `${c} \\cdot `}${m} ${d < 0 ? '-' : '+'} ${Math.abs(d)} = ${v}$.`, `Together $${u} ${v < 0 ? '-' : '+'} ${Math.abs(v)} = ${u + v}$.`] };
};
const everyLimitFails = (r) => {
  const a = int(r, -20, 20), b = int(r, -20, 20), m = int(r, 2, 40); if (a === b || square(m)) return null;
  const at = r() < 0.5 ? `${int(r, -9, 9)}` : `\\sqrt{${m}}`, gap = Math.abs(a - b);
  return { kind: 'num', ask: `${split(a, b)}. Someone claims that $f(x) \\to L$ as $x \\to ${at}$, and lets you choose the tolerance $\\varepsilon$. There is a largest $\\varepsilon$ for which the claim fails, whatever number $L$ is. Find it.`, answer: gap / 2, steps: [
    `However close you go to $${at}$, there are rational and irrational numbers. So $f$ takes both values, $${a}$ and $${b}$, on every interval round it.`, `The claim needs both values to be less than $\\varepsilon$ away from $L$. They are $${gap}$ apart, so that takes $\\varepsilon > ${gap / 2}$.`, `With $\\varepsilon = ${gap / 2}$ no $L$ will do, not even the one half-way between. A limit has to pass for every $\\varepsilon$, so there is none.`, `Nothing here depends on the point $${at}$. So $f$ has no limit anywhere, and is continuous nowhere.`] };
};
const meetingPoints = (r) => {
  const [p, q] = inOrder([int(r, -9, 9), int(r, -9, 9)]), k = nonzero(r, -4, 4), m = int(r, -6, 6), c = int(r, -9, 9); if (p === q) return null;
  const f = poly([k, m, c]), g = join(times(m + k * (p + q), 'x'), c - k * p * q ? `${c - k * p * q}` : ''), swap = r() < 0.5;
  return nums(`${swap ? split(g, f) : split(f, g)}. This function is continuous at exactly two points. Find them, the smaller first.`, [['Smaller', p], ['Larger', q]], [
    'Near any point $c$ there are rational and irrational numbers. Along the first $f$ follows one rule, along the second the other.', 'So $f$ has a limit at $c$ only if both rules head for the same number there. Both rules are continuous, so they must have the same value at $c$.', `Set them equal and take one from the other: $${poly([k, -k * (p + q), k * p * q])} = 0$.`, `This is $${k === 1 ? '' : k === -1 ? '-' : k}(${xm(p)})(${xm(q)}) = 0$, so $x = ${p}$ or $x = ${q}$. There $f$ is continuous, although it is broken at every other point.`]);
};
const oneQuietPoint = (r) => {
  const c = int(r, -9, 9), d = int(r, -9, 9), k = nonzero(r, -9, 9), n = pick(r, [1, 1, 2, 3]), base = c ? `(${xm(c)})` : 'x', f = join(times(k, pw(base, n)), d ? `${d}` : ''), swap = r() < 0.5;
  const O = ['It is continuous there, and has a derivative there', 'It is continuous there, but has no derivative there', 'It is broken there', 'It is continuous there, and so it is at all points close by'], i = n === 1 ? 1 : 0;
  if (r() < 0.3) { const x = c + nonzero(r, -9, 9), v = k * (x - c) ** n + d; return pickQ(r, `${swap ? split(`${d}`, f) : split(f, `${d}`)}. What is true of $f$ at $x = ${x}$?`, O[2], O.filter((_, j) => j !== 2), [
    `As $x \\to ${x}$ one rule gives values close to $${v}$, and the other gives $${d}$.`, `Rational and irrational numbers lie as close to $${x}$ as you like. So $f$ keeps jumping between these two heights, and it has no limit there.`, `Only at $x = ${c}$ do the two rules agree. That is the one point where $f$ is continuous.`]); }
  return pickQ(r, `${swap ? split(`${d}`, f) : split(f, `${d}`)}. What is true of $f$ at $x = ${c}$?`, O[i], O.filter((_, j) => j !== i), [
    `Under both rules $f(x)$ lies within $${Math.abs(k) === 1 ? '' : Math.abs(k)}|${xm(c)}|${n > 1 ? `^${n}` : ''}$ of $${d}$, and that goes to 0. So $f$ is continuous at $${c}$.`, `At any other point the two rules head for different numbers. So $f$ is broken there, also very close to $${c}$.`,
    n === 1 ? `Slope from $${c}$ to a point near it: $${k}$ by one rule, $0$ by the other. The slopes do not settle, so there is no derivative.` : `Slope from $${c}$ to a point near it: 0 by one rule, $${times(k, n === 2 ? base : pw(base, n - 1))}$ by the other. Both go to 0, so $f'(${c}) = 0$.`, 'So being continuous, or even having a derivative, at one point says nothing about the points beside it.']);
};
const tallTeeth = (r) => {
  const N = int(r, 3, 12), a = int(r, -9, 9), m = int(r, 1, 5), k = int(r, 1, 6), strict = r() < 0.5, top = strict ? N - 1 : N, S = Array.from({ length: top }, (_, i) => phi(i + 1)), one = S.reduce((x, y) => x + y, 0);
  return { kind: 'num', ask: `$f(x) = 0$ when $x$ is irrational, and $f\\left(\\frac pq\\right) = \\frac{${k}}{q}$ for a fraction in lowest terms with $q > 0$. For how many $x$ with $${a} < x < ${a + m}$ is $f(x) ${strict ? '>' : '\\ge'} \\frac{${k}}{${N}}$?`, answer: m * one - 1, steps: [
    `$\\frac{${k}}{q} ${strict ? '>' : '\\ge'} \\frac{${k}}{${N}}$ means $q ${strict ? '<' : '\\le'} ${N}$. So count the fractions in lowest terms whose bottom is at most ${top}.`, `From one whole number up to just before the next there are this many, with $q$ from 1 to ${top}: ${S.join(', ')}. Together ${one}.`, m === 1 ? `The end $${a}$ was counted but does not belong: $${one} - 1 = ${one - 1}$.` : `There are ${m} such stretches, and the end $${a}$ was counted but does not belong: $${m} \\cdot ${one} - 1 = ${m * one - 1}$.`, 'So only finitely many points stand above any given height. That is why this function is calm at the irrational points.'] };
};
const nearestTooth = (r) => {
  const m = int(r, 2, 300), N = int(r, 3, 9), c = Math.sqrt(m); if (square(m)) return null;
  const all = []; for (let q = 1; q < N; q++) for (const p of [Math.floor(c * q), Math.ceil(c * q)]) if (gcd(p, q) === 1) all.push([p, q, Math.abs(p / q - c)]);
  all.sort((x, y) => x[2] - y[2]); const [p, q, d] = all[0], show = c.toFixed(5); if (q === 1 || all[1][2] - d < 2e-4) return null;
  return ratio(`$f(x) = 0$ when $x$ is irrational, and $f\\left(\\frac pq\\right) = \\frac1q$ in lowest terms, $q > 0$. Let $c = \\sqrt{${m}} \\approx ${show}$ and $\\varepsilon = \\frac{1}{${N - 1}}$. We need $f(x) < \\varepsilon$ whenever $|x - c| < \\delta$. The largest such $\\delta$ is the distance from $c$ to a fraction. Which?`, p, q, [
    `Trouble comes only from fractions with $\\frac1q \\ge \\frac{1}{${N - 1}}$, that is $q \\le ${N - 1}$. All other $x$ give less than $\\varepsilon$.`, `For each $q$ up to ${N - 1} take the fraction nearest to $c$. It is $\\frac pq$ with $p$ the whole number nearest to $q \\cdot ${show}$.`, `The closest of them all is $\\frac{${p}}{${q}} \\approx ${(p / q).toFixed(5)}$, at the distance ${d.toFixed(5)}.`, 'It is not at distance 0, because $c$ is irrational. So some $\\delta$ works for every $\\varepsilon$, and $f$ is continuous at $c$.']);
};
const calmProof = (r) => {
  const m = int(r, 2, 300), k = int(r, 1, 12); if (square(m)) return null; const c = `\\sqrt{${m}}`, lo = Math.floor(Math.sqrt(m));
  return orderQ(`Let $f(x) = 0$ for irrational $x$, and $f\\left(\\frac pq\\right) = \\frac{${k}}{q}$ in lowest terms, $q > 0$. Then $f$ is continuous at $${c}$.`, [
    `Let $\\varepsilon > 0$, and choose a whole number $N$ with $\\frac{${k}}{N} < \\varepsilon$.`, `Between $${lo}$ and $${lo + 1}$, where $${c}$ lies, there are only finitely many fractions with a bottom of at most $N$.`, `None of these few is $${c}$, which is irrational. So there is a $\\delta > 0$ such that all of them, and both ends, are at least $\\delta$ away from it.`,
    `So if $|x - ${c}| < \\delta$, then $x$ is irrational, or a fraction with a bottom greater than $N$.`, `In both cases $0 \\le f(x) < \\frac{${k}}{N} < \\varepsilon$. And $f(${c}) = 0$, so $f(x)$ is within $\\varepsilon$ of it.`], [
    'The proof rests on one count: close by, only finitely many fractions give a value above a chosen height.', 'At a fraction it fails at the start. There $f$ is above 0 itself, while irrational points as close as you like give 0.']);
};
const whereCalm = (r) => {
  const t = pick(r, [0, 0, 1, 1, 2, 3]), a = int(r, -9, 9), b = nonzero(r, -9, 9), n = int(r, 1, 3), d = int(r, 1, 4), c0 = int(r, -9, 9), c = shift(c0, d), s = nonzero(r, -6, 6), bot = pw('q', n), xc = c0 === 0 ? 'x' : c0 < 0 ? `x + ${shift(-c0, d)}` : `x - ${c}`;
  const tooth = `${b < 0 ? '-' : ''}\\frac{${Math.abs(b)}}{${bot}}`, A = a ? `${a}` : '', x = r() < 0.5 ? 'x' : pw('x', 2);
  const B = Math.abs(b) === 1 ? '' : Math.abs(b), part = `${b < 0 ? '-' : ''}\\frac{${B}${c0 && B ? `(${xc})` : xc}}{${bot}}`;
  const [f, g, i] = t === 0 ? [join(A, tooth), `${a}`, 0] : t === 1 ? [join(A, part), `${a}`, 1] : t === 2 ? [join(A, tooth), `${a + s}`, 2] : [join(x, tooth), x, 0];
  const O = ['At every irrational number, and nowhere else', `At every irrational number and at $${c}$, and nowhere else`, 'Nowhere at all', 'At every rational number, and nowhere else', `At $${c}$, and nowhere else`];
  return pickQ(r, `When $x$ is irrational, $f(x) = ${g}$. When $x = \\frac pq$ in lowest terms, with $q > 0$, $f(x) = ${f}$. Where is $f$ continuous?`, O[i], [...O.slice(0, 3).filter((_, j) => j !== i), t === 1 ? O[4] : O[3]], [
    `Close to any point there are only finitely many fractions with a small bottom $q$. So as $x$ closes in on a point, the part with $${bot}$ below it goes to 0.`, t === 2 ? `Along the fractions $f$ heads for $${a}$, along the irrational numbers for $${a + s}$. These differ, so $f$ has no limit.` : `So $f$ has a limit at every point: ${t === 3 ? `the value of $${x}$ there` : `$${a}$`}.`,
    ...(t === 2 ? ['That holds at every point. So $f$ is continuous nowhere.'] : ['At an irrational point the value of $f$ is this limit, so $f$ is continuous there.', t === 1 ? `At a fraction the value differs from the limit by $${part}$. That is 0 only at $x = ${c}$.` : `At a fraction the value differs from the limit by $${tooth}$, which is never 0. So $f$ is broken there.`, 'The other way round is impossible: no function is continuous at the rational numbers and nowhere else.'])]);
};

export default { n: 8, skills: [
  { id: 'broken-everywhere', name: 'Functions that break everywhere', lesson: '8.3', rungs: [
    [1300, 50, whichRule], [1500, 60, everyLimitFails], [1600, 75, meetingPoints], [1700, 70, oneQuietPoint], [1850, 100, tallTeeth], [1950, 130, nearestTooth], [2000, 110, calmProof], [2100, 100, whereCalm],
  ] },
] };
