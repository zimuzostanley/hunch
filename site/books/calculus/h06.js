// Chapters 6 to 12, fourth pass: choosing a delta, a method or a function, and predicting what a curve does, in place of some sums.
import { fr, gcd, int, nonzero, pick, shuffle } from './lib.js';
import { join, paren, pickQ, times, xm } from './dk.js';

// ---------- 6
const chooseDelta = (r) => {
  const a = int(r, 1, 30), k = int(r, 1, 12), c = nonzero(r, -9, 9), K = k * (2 * a + 1), f = join(times(k, 'x^2'), `${c}`), L = k * a * a + c;
  return pickQ(r, `You want to prove $\\lim_{x \\to ${a}} (${f}) = ${L}$. Here $|f(x) - ${paren(L)}| = ${k === 1 ? '' : k}|x + ${a}|\\,|x - ${a}|$. Which $\\delta$ is a right answer to every $\\varepsilon > 0$?`, `$\\delta = \\min\\left(1, \\frac{\\varepsilon}{${K}}\\right)$`, [`$\\delta = \\frac{\\varepsilon}{${k === 1 ? '' : k}|x + ${a}|}$`, `$\\delta = \\min\\left(1, \\frac{\\varepsilon}{${2 * a * k}}\\right)$`, `$\\delta = \\frac{\\varepsilon}{${K}}$`], [
    `$\\delta$ has to be named before any $x$ is looked at. So it may contain $\\varepsilon$ and ${a}, but never $x$.`, `First keep $x$ within 1 of ${a}. Then $|x + ${a}|$ is less than $${2 * a + 1}$, and the whole factor is less than $${K}$.`, `With $\\frac{\\varepsilon}{${2 * a * k}}$ the factor was taken at $x = ${a}$ itself, but a little to the right it is larger.`, `$\\frac{\\varepsilon}{${K}}$ alone is no good for a large $\\varepsilon$: then $x$ may be far away, where the bound $${K}$ no longer holds. That is what the 1 is for.`]);
};

// ---------- 7
const WAYS = ['Factor, and cancel what makes both parts 0', 'Multiply by the conjugate, so that the root goes', 'Put the number in: the quotient law applies', 'Look at the signs on the two sides: there is no limit that is a number', 'Trap it between two simpler functions'];
const whichWay = (r) => {
  const a = nonzero(r, -9, 9), t = int(r, 0, 4), b = nonzero(r, -9, 9), c = nonzero(r, -9, 9), k = int(r, 1, 6), q = (u, v) => join('x^2', times(-(u + v), 'x'), `${u * v}`); if (new Set([a, b, c]).size < 3 || a + b === 0 || a + c === 0) return null;
  const s = int(r, 2, 9), [f, why] = [
    () => [`\\frac{${q(a, b)}}{${q(a, c)}}`, `At $x = ${a}$ the top and the bottom are both 0. So $${xm(a)}$ divides both, and cancelling it is allowed, because the limit never looks at $x = ${a}$.`],
    () => [`\\frac{\\sqrt{x ${s * s - a < 0 ? '-' : '+'} ${Math.abs(s * s - a)}} - ${s}}{${k === 1 ? '' : k}(${xm(a)})}`, `At $x = ${a}$ both parts are 0, and the root hides the common factor. With $\\sqrt{\\cdots} + ${s}$ the top turns into $${xm(a)}$.`],
    () => [`\\frac{${q(b, c)}}{${xm(b)}}`, `At $x = ${a}$ the bottom is $${a - b}$. That is not 0, so there is nothing to repair.`],
    () => [`\\frac{${q(b, c)}}{${xm(a)}}`, `At $x = ${a}$ the top is $${(a - b) * (a - c)}$ and the bottom is 0. Something that is not 0 divided by almost 0 is huge, and the bottom changes its sign at $${a}$.`],
    () => [`(${xm(a)})^2\\,\\${pick(r, ['sin', 'cos'])}\\frac{${k}}{${xm(a)}}`, `The wave swings faster and faster and has no limit, so no law of limits applies to the product. But it stays between $-1$ and 1, and the other factor is squeezed to 0.`]][t]();
  if (t === 1 && s * s === a) return null;
  return pickQ(r, `What deals with $\\lim_{x \\to ${a}} ${f}$?`, WAYS[t], shuffle(r, WAYS.filter((_, i) => i !== t)).slice(0, 3), [`Put $x = ${a}$ in first, in your head. How it fails tells you what to do next.`, why]);
};
const sameLimit = (r) => {
  const p = int(r, 1, 60), q = int(r, 2, 60); if (p === q || gcd(p, q) > 1) return null; const P = times(p, 'x'), Q = times(q, 'x'), t = int(r, 0, 3), lim = (f) => `$\\lim_{x \\to 0} ${f}$`;
  const good = [`\\frac{\\sin ${P}}{\\sin ${Q}}`, `\\frac{\\tan ${P}}{${Q}}`, `\\frac{${P}}{\\tan ${Q}}`, `\\frac{\\sin ${P}}{\\tan ${Q}}`][t], bad = shuffle(r, [`\\frac{\\sin ${P}^2}{${Q}}`, `\\frac{${p === 1 ? '' : p}(1 - \\cos x)}{${Q}}`, `\\frac{\\sin ${Q}}{${P}}`, `\\frac{\\sin ${P}}{${q}}`, `\\frac{\\cos ${P}}{\\cos ${Q}}`]).slice(0, 3);
  return pickQ(r, `Which of these limits is $${fr(p, q)}$? Angles are in radians.`, lim(good), bad.map(lim), ['Near 0, $\\sin u$ and $\\tan u$ are as good as $u$. Replace each one by its angle, and compare.', `The right one becomes $\\frac{${P}}{${Q}} = ${fr(p, q)}$.`, '$1 - \\cos u$ and $\\sin u^2$ are much smaller than $u$: they go like $u^2$. And $\\cos u$ tends to 1, not to 0.']);
};

// ---------- 8
const gapInFractions = (r) => {
  let a = int(r, 1, 20), b = int(r, 1, 20); const nice = r() < 0.5; if (nice) { a *= a; b *= b; } else { a = int(r, 2, 90); b = int(r, 1, 20); } const g = gcd(a, b), A = a / g, B = b / g, ra = Math.sqrt(A), rb = Math.sqrt(B), whole = Number.isInteger(ra) && Number.isInteger(rb), m = pick(r, [1, 1, 2, 3]), hi = Math.ceil(Math.sqrt(A / B)) + int(r, 1, 4);
  const root = whole ? fr(ra, rb) : B === 1 ? `\\sqrt{${A}}` : `\\sqrt{\\frac{${A}}{${B}}}`, near = fr(Math.round(Math.sqrt(A / B) * 10), 10);
  const F = join(times(m * B, 'x^2'), `${-m * A}`), no = `No: it changes sign at a place that is not a fraction`, law = 'Yes, because the intermediate value theorem promises it for every polynomial', luck = 'Yes, but only because this solution happens to be a fraction', odd = `No: $f(0)$ and $f(${hi})$ have the same sign`;
  return pickQ(r, `Suppose only fractions exist, so that $x$ may be any fraction from 0 to ${hi} but nothing else. Let $f(x) = ${F}$. Is there an $x$ with $f(x) = 0$?`, whole ? luck : no, [whole ? no : luck, law, odd], [
    `$f(0) = ${-m * A}$ and $f(${hi}) = ${m * (B * hi * hi - A)}$, so the values do change sign. The only place where they can is $x = ${root}$${whole ? '' : `, near $${near}$`}.`, whole ? `That is a fraction, so here the solution exists.` : `No fraction has this square. The graph slips through a gap.`, 'The theorem needs two things: a continuous function, and a line of numbers without gaps. Among the fractions alone it is false, whatever the function.']);
};

// ---------- 9
const twoLevels = (r) => {
  const L = int(r, -12, 12), R = int(r, -12, 12), k = pick(r, [1, 2, 3, 0.5]); if (L === R || L === -R || !L || !R) return null; const K = k === 1 ? '' : k, D = R - L, say = (c, d, s) => `$f(x) = ${c} ${d < 0 ? '-' : '+'} \\frac{${Math.abs(d)}}{1 + e^{${s}${K}x}}$`;
  return pickQ(r, `The graph of $f$ levels off at $${L}$ far to the left and at $${R}$ far to the right. It passes from one to the other near $x = 0$, and there its steepest slope is $${fr(Math.abs(D) * k * 4, 16)}$ in size. Which could it be?`, say(L, D, '-'), [say(L, -D, '-'), say(L, D, ''), say(R, D, '-')], [
    `$\\frac{1}{1 + e^{-${K}x}}$ is the logistic curve. Far to the left $e^{-${K}x}$ is huge, so it tends to 0. Far to the right $e^{-${K}x}$ dies out, so it tends to 1.`, `So begin at the left level, $${L}$, and add the whole change, $${R} - ${paren(L)} = ${D}$, times this curve.`, 'A curve may well have two horizontal asymptotes: each end has its own limit.']);
};
const aboveOrBelow = (r) => {
  const m = nonzero(r, -6, 6), c = int(r, -9, 9), p = nonzero(r, -9, 9), k = nonzero(r, -12, 12), naive = -(c - m * p), wrong = c - m * p; if (wrong === c || naive === undefined) return null; const T = join(times(m, 'x^2'), times(c - m * p, 'x'), `${k - c * p || ''}`), line = (d) => `$y = ${join(times(m, 'x'), `${d || ''}`)}$`, say = (s, d) => `Just ${s} ${line(d)}`, S = k > 0 ? 'above' : 'below', O = k > 0 ? 'below' : 'above';
  return pickQ(r, `Where is the graph of $f(x) = \\frac{${T}}{${xm(p)}}$ far to the right?`, say(S, c), [say(O, c), say(S, wrong), say(O, wrong)], [
    `Divide, one leading term at a time: $f(x) = ${join(times(m, 'x'), `${c || ''}`)} ${k < 0 ? '-' : '+'} \\frac{${Math.abs(k)}}{${xm(p)}}$.`, `The last part tends to 0, so the graph closes in on the line. Dropping the lower terms before dividing would give the right slope but the wrong height.`, `Far to the right $${xm(p)}$ is positive, so the last part is ${k > 0 ? 'positive' : 'negative'}, and the graph is ${S} the line.`]);
};
const RACE = ['$f = o(g)$: $f$ becomes a vanishing part of $g$', '$g = o(f)$: $g$ becomes a vanishing part of $f$', '$f = O(g)$ and $g = O(f)$: neither leaves the other behind', 'None of these: now one is far ahead, now the other'];
const bigO = (r) => {
  const a = int(r, 2, 900), b = int(r, 2, 90), n = int(r, 2, 6), c = int(r, 2, 9), t = int(r, 0, 6), up = r() < 0.5;
  let [f, g, i, why] = [
    () => [`${a}n^{${n}} + ${b}n`, `n^{${n}}`, 2, `The ratio tends to $${a}$. A constant factor does not matter for $O$, however large it is.`],
    () => [`${a}n^{${n}}`, `${fr(c + 10, 10)}^{\\,n}`, 0, 'Any fixed growth in percent beats any power in the end, however slow it looks at first.'],
    () => [`${a}n\\ln n`, `n^2`, 0, `The ratio is $\\frac{${a}\\ln n}{n}$, which tends to 0. For small $n$ it may look different.`],
    () => [`\\log_{2} n + ${a}`, `\\ln n + ${b}`, 2, 'Logarithms to different bases differ by a constant factor only, and the added numbers fade beside them.'],
    () => [`${c}^n`, `${c + 1}^n`, 0, `The ratio is $\\left(\\frac{${c}}{${c + 1}}\\right)^n$, which tends to 0. In the exponent a base is not a harmless constant.`],
    () => [`${a}n^{${n}}`, `n^{${n + 1}}`, 0, `The ratio is $\\frac{${a}}{n}$, which tends to 0. The ${a} only delays it.`],
    () => [`${a}n^{${n}}`, `${b}n^{${n} + (-1)^n}`, 3, `For an even $n$ the second power is $n^{${n + 1}}$, for an odd $n$ it is $n^{${n - 1}}$. So the ratio goes to 0 along the even numbers and beyond every bound along the odd ones. Not every pair of functions can be ranked.`]][t]();
  if (up && i === 0) { [f, g] = [g, f]; i = 1; }
  return pickQ(r, `For an input of size $n$ one program takes $f(n) = ${f}$ steps and another takes $g(n) = ${g}$. What is true for large $n$?`, RACE[i], RACE.filter((_, j) => j !== i), ['Look at the ratio of the two and let $n$ grow. If it tends to 0, one is little-o of the other. If it stays bounded, one is big-O of the other.', why]);
};

// ---------- 10
const notTheSlope = (r) => {
  const a = nonzero(r, -9, 9), k = int(r, 2, 6), c3 = nonzero(r, -5, 5), c1 = nonzero(r, -9, 9); if (3 * c3 * a * a + c1 === 0) return null; const f = join(times(c3, 'x^3'), times(c1, 'x')), A = (s) => `f(${a}${s})`, B = `f(${a})`, L = (x, t, b) => `$\\lim_{${x}} \\frac{${t}}{${b}}$`, h = 'h \\to 0', t = int(r, 0, 2);
  const bad = [[L(h, `${A(`+${k}h`)} - ${B}`, 'h'), `In time $${k}h$ the function has $${k}$ times as far to run. So this is $${k}f'(${a})$. Dividing by $${k}h$ would put it right.`], [L(h, `${A('-h')} - ${B}`, 'h'), `The step is $-h$, but it is divided by $h$. So this is $-f'(${a})$.`], [L(h, `${A('+h')} - ${A('-h')}`, 'h'), `The two points are $2h$ apart, but it is divided by $h$. So this is $2f'(${a})$.`]][t];
  const fine = shuffle(r, [L(h, `${B} - ${A('-h')}`, 'h'), L(`x \\to ${a}`, `f(x) - ${B}`, xm(a)), L(h, `${A(`+${k}h`)} - ${B}`, `${k}h`), L(h, `${A('+h')} - ${A('-h')}`, '2h')]).slice(0, 3);
  return pickQ(r, `Let $f(x) = ${f}$. Three of these limits are the slope of $f$ at $x = ${a}$. Which is not?`, bad[0], fine, ['A slope is the change of height divided by the change of place. The two points may move in from either side, as long as the bottom is just the distance between them, with its sign.', bad[1]]);
};

// ---------- 11
const whichWayGoes = (r) => {
  const xs = shuffle(r, [1, 2, 3, 4]).sort((x, y) => x - y), at = pick(r, xs), g = xs.map(() => pick(r, xs)), F = xs.map(() => int(r, -5, 5)), df = xs.map(() => int(r, -6, 6)), dg = xs.map(() => nonzero(r, -6, 6)), i = at - 1, j = g[i] - 1, d = df[j] * dg[i]; if (i === j || Math.sign(df[i] * dg[i]) === Math.sign(d) && r() < 0.8) return null;
  const O = ['It is rising', 'It is falling', 'It is level for a moment'], right = O[d > 0 ? 0 : d < 0 ? 1 : 2];
  return pickQ(r, `$h(x) = f(g(x))$. What is $h$ doing at $x = ${at}$?`, right, [...O.filter((x) => x !== right), 'The table does not say enough'], [
    `The chain rule: $h'(${at}) = f'(g(${at})) \\cdot g'(${at})$. And $g(${at}) = ${g[i]}$, so the slope of $f$ is needed at ${g[i]}, not at ${at}.`, `$f'(${g[i]}) = ${df[j]}$ and $g'(${at}) = ${dg[i]}$, so $h'(${at}) = ${d}$.`, d === 0 ? 'Where the outer function is level, nothing that the inner one does gets through.' : df[j] < 0 ? 'Where the outer function falls, it turns the direction round.' : 'Where the outer function rises, it keeps the direction of the inner one.'],
  { show: { table: { head: ['x', 'f(x)', 'g(x)', "f'(x)", "g'(x)"].map((s) => `$${s}$`), rows: xs.map((x, n) => [x, F[n], g[n], df[n], dg[n]]) } } });
};

// ---------- 12
const ownRate = (r) => {
  const k = nonzero(r, -6, 6), a = nonzero(r, -6, 6), c = int(r, 2, 40); if (Math.abs(k) === 1) return null; const s = k < 0 ? '-' : '', K = Math.abs(k), e = (t) => `$f(x) = ${t}$`;
  return pickQ(r, `The slope of $f$ is always $${k}$ times its height, and $f(${a}) = ${c}$. What is $f$?`, e(`${c}e^{${k}(${xm(a)})}`), [e(`${c}e^{${k}x}`), e(`${c} ${s || '+'} ${K === 1 ? '' : K}(${xm(a)})`), e(`${c}e^{${fr(1, K) === '1' ? s : `${s}${fr(1, K)}`}(${xm(a)})}`)], [
    `Differentiating $e^{${k}(${xm(a)})}$ puts the slope of the exponent, $${k}$, in front. So the slope is $${k}$ times the height, as it should be.`, `At $x = ${a}$ the exponent is 0 and the power is 1, so the height there is the number in front: ${c}.`, 'No other kind of function has this law. That is why exponentials turn up wherever the change is in proportion to what is there.']);
};
const bothMove = (r) => {
  const k = int(r, 1, 30), p = int(r, 1, 60), b = p === 1 ? 'x' : `(x + ${p - 1})`, E = times(k, 'x'), y = `${b}^{${E}}`, lb = p === 1 ? '\\ln x' : `\\ln ${b}`, den = p === 1 ? 'x' : `x + ${p - 1}`, K = k === 1 ? '' : k;
  const frac = p === 1 ? `${k}` : `\\frac{${E}}{${den}}`;
  return pickQ(r, `What is the derivative of $y = ${y}$, for $x > 0$?`, `$${y}\\left(${K}${lb} + ${frac}\\right)$`, [`$${E}\\,${b}^{${E} - 1}$`, r() < 0.5 ? `$${y}\\left(${E}${lb} + \\frac{${k}}{${den}}\\right)$` : `$${y}\\left(${K}${lb} - ${frac}\\right)$`, `$${y}\\left(${k === 1 ? '' : `${k}\\cdot`}\\frac{1}{${den}}\\right)$`], [
    'The rule for $x^n$ needs a fixed exponent, and the rule for $a^x$ needs a fixed base. Here both move, so neither applies by itself.', `Take logs: $\\ln y = ${E}${lb}$. Differentiate with the product rule: $\\frac{y'}{y} = ${K}${lb} + ${frac}$.`, 'The answer is the sum of what the two rules would give: one part for the moving exponent and one for the moving base.']);
};

export default [
  { n: 6, rungs: { 'largest-delta': [[1400, 75, chooseDelta]] } },
  { n: 7, rungs: { 'zero-over-zero': [[1300, 50, whichWay]], 'trig-limits': [[1300, 60, sameLimit]] } },
  { n: 8, rungs: { 'must-cross': [[1450, 75, gapInFractions]] } },
  { n: 9, rungs: { 'limits-at-infinity': [[1500, 75, twoLevels]], asymptotes: [[1450, 80, aboveOrBelow]], 'growth-race': [[1350, 60, bigO]] } },
  { n: 10, rungs: { 'tangent-lines': [[1400, 60, notTheSlope]] } },
  { n: 11, rungs: { 'chain-powers': [[1300, 60, whichWayGoes]] } },
  { n: 12, rungs: { 'slopes-of-transcendentals': [[1300, 50, ownRate]], 'log-differentiation': [[1450, 60, bothMove]] } },
];
