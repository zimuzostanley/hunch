// Chapters 18 to 23, fourth pass: which first move, which kind of root, which integral, which substitution, which split.
import { fr, int, nonzero, pick, shuffle } from './lib.js';
import { join, pickQ, times, xm } from './dk.js';

const K = (k) => (k === 1 ? '' : k === -1 ? '-' : `${k}`);

// ---------- 18
const MOVES = ['Differentiate top and bottom at once: the form is ready', 'Put everything over one common bottom first', 'Turn one factor over, so that a fraction appears', 'Take the logarithm first, and raise $e$ to the result at the end', 'Read the answer off: nothing is open here'];
const firstMove = (r) => {
  const a = int(r, 2, 40), b = int(r, 2, 40), t = int(r, 0, 4); if (a === b) return null;
  const [lim, why] = [
    () => pick(r, [[`x \\to 0} \\frac{e^{${a}x} - 1}{\\sin ${b}x}`, 'The top and the bottom both tend to 0. That is what the rule is made for.'], [`x \\to \\infty} \\frac{\\ln(${a}x)}{${b}x}`, 'The top and the bottom both grow without bound. That is the second form the rule is made for.'], [`x \\to 0} \\frac{\\ln(1 + ${a}x)}{${b}x}`, 'The top and the bottom both tend to 0. That is what the rule is made for.']]),
    () => pick(r, [[`x \\to 0^+} \\left(\\frac{1}{${a}x} - \\frac{1}{\\sin ${a}x}\\right)`, 'Two huge numbers are subtracted, $\\infty - \\infty$, so nothing can be said yet. Over a common bottom it becomes $\\frac{0}{0}$.'], [`x \\to 0^+} \\left(\\frac{1}{e^{${b}x} - 1} - \\frac{1}{${b}x}\\right)`, 'Two huge numbers are subtracted, $\\infty - \\infty$, so nothing can be said yet. Over a common bottom it becomes $\\frac{0}{0}$.']]),
    () => pick(r, [[`x \\to 0^+} x^{${a}}\\ln ${b}x`, `One factor goes to 0, the other to $-\\infty$. With $\\frac{\\ln ${b}x}{x^{-${a}}}$ it becomes $\\frac{-\\infty}{\\infty}$.`], [`x \\to \\infty} x\\left(e^{${a}/x} - 1\\right)`, `One factor grows without bound, the other goes to 0. With $\\frac{1}{x}$ in the bottom it becomes $\\frac{0}{0}$.`]]),
    () => pick(r, [[`x \\to \\infty} \\left(1 + \\frac{${a}}{x}\\right)^{${b}x}`, 'The base tends to 1 and the exponent to $\\infty$. The form $1^{\\infty}$ is open. A logarithm turns the power into a product.'], [`x \\to 0^+} (${a}x)^{${b}x}`, 'The base and the exponent both tend to 0. The form $0^0$ is open. A logarithm turns the power into a product.'], [`x \\to \\infty} (${a}x)^{${b}/x}`, 'The base tends to $\\infty$ and the exponent to 0. The form $\\infty^0$ is open. A logarithm turns the power into a product.']]),
    () => pick(r, [[`x \\to 0^+} (${a}x)^{${b}/x}`, 'The base tends to 0 and the exponent to $\\infty$. Both push the same way, so this tends to 0.'], [`x \\to 0} \\frac{\\cos ${a}x}{x + ${b}}`, `The top tends to 1 and the bottom to ${b}. The limit is $\\frac{1}{${b}}$. Differentiating would give a wrong number.`], [`x \\to 0^+} \\left(\\frac{${a}}{x} + \\frac{${b}}{x^2}\\right)`, 'Both parts grow without bound and they are added, so nothing pulls the other way.']])][t]();
  return pickQ(r, `What is the right first move for $\\lim_{${lim}$?`, MOVES[t], shuffle(r, MOVES.filter((_, i) => i !== t)).slice(0, 3), ['See what each part tends to. The rule speaks only of $\\frac{0}{0}$ and $\\frac{\\infty}{\\infty}$. The other open forms have to be brought into one of these shapes.', why]);
};
const samePower = (r) => {
  const a = int(r, 2, 20), b = int(r, 2, 20), k = a * b, L = (s) => `$\\lim_{${s}$`; if (a === b) return null;
  const A = (u, v) => [`x \\to \\infty} \\left(1 + \\frac{${u}}{x}\\right)^{${v}x}`, `x \\to 0} (1 + ${u}x)^{${v}/x}`, `x \\to 0} (1 + \\sin ${u}x)^{${v}/x}`], i = int(r, 0, 2), good = A(b, a)[(i + int(r, 1, 2)) % 3];
  const bad = shuffle(r, [`x \\to \\infty} \\left(1 + \\frac{${a}}{x}\\right)^{${b}}`, `x \\to \\infty} \\left(1 + \\frac{${a}}{x^2}\\right)^{${b}x}`, `x \\to 0} (1 + ${a}x^2)^{${b}/x}`, `x \\to \\infty} \\left(1 + \\frac{${a}}{x}\\right)^{x/${b}}`, `x \\to \\infty} (${a}x)^{${b}/x}`]).slice(0, 3);
  return pickQ(r, `Which of these has the same limit as ${L(A(a, b)[i])}?`, L(good), bad.map(L), [
    'Take the logarithm of a power $u^v$: it is $v\\ln u$. If $u$ is close to 1, then $\\ln u$ is as good as $u - 1$. So look at $v(u - 1)$.', `For the given one this product tends to $${a}\\cdot${b} = ${k}$, so its limit is $e^{${k}}$. In the right answer the product tends to $${k}$ too.`, 'All these powers look open in the same way, and yet they lead to different numbers. The form alone never tells you the limit.']);
};

// ---------- 19
const readErrors = (r) => {
  const e0 = int(r, 200, 799) / 1000, t = int(r, 0, 3), m = pick(r, [2, 3]), c = int(r, 40, 95) / 100, step = [(e) => c * e * e, (e) => ((m - 1) / m) * e, (e) => 1.3 * e + 0.4 * e * e, (e) => e][t], E = [e0]; for (let i = 0; i < 4; i++) E.push(step(E.at(-1)));
  const show = (e) => (e < 1e-9 ? 0 : Number(e.toPrecision(3))), rows = E.map((e, i) => [i, `$${/e/.test(String(show(e))) ? `${show(e)}`.replace(/e-(\d+)/, '\\cdot10^{-$1}') : show(e)}$`]);
  const O = ['A simple root, where the curve crosses the axis at a slant', `A ${m === 2 ? 'double' : 'triple'} root, where the curve also touches the axis level`, 'The start was too far away: the steps move off', 'The steps jump to and fro between two places'];
  return pickQ(r, 'Newton\'s method was run on some equation. The table gives the distance from the root after each step. What do you read from it?', O[t], O.filter((_, i) => i !== t), ['Compare each distance with the one before, as a ratio.', [`Each distance is about $${c}$ times the square of the one before. The number of correct digits doubles. That happens only where the slope at the root is not 0.`, `Each distance is $${fr(m - 1, m)}$ of the one before. The slope tends to 0 along with the height, so each step covers only $\\frac{1}{${m}}$ of the way.`, 'The distances grow. From here the tangents lead past the root and out. A better start is needed, for example from a few halvings.', 'The distance stays the same for ever. The steps are caught in a loop of two places. Changing the start a little is enough to get out.'][t]],
  { show: { table: { head: ['step', 'distance'], rows } } });
};
const flatPlace = (r) => {
  const a = nonzero(r, -9, 9), b = nonzero(r, -9, 9), c = nonzero(r, -9, 9), n = int(r, 3, 6), F = join(times(a, `x^${n}`), times(b, 'x^2'), times(c, 'x')), d1 = join(times(a * n, `x^${n - 1}`), times(2 * b, 'x'), `${c}`), d2 = join(times(a * n * (n - 1), n === 3 ? 'x' : `x^${n - 2}`), `${2 * b}`), S = (u, v) => `$x - \\frac{${u}}{${v}}$`;
  return pickQ(r, `You look for a peak or a valley of $F(x) = ${F}$ with Newton's method. Which step do you repeat from each guess $x$?`, S(d1, d2), [S(F, d1), S(F, d2), `$x - (${d1})(${d2})$`], [
    `Newton's method finds where a function is 0. A peak or a valley of $F$ is not where $F$ is 0, but where its slope is.`, `So use the method on $f = F'$. Then height over slope is $\\frac{F'(x)}{F''(x)}$.`, 'The method finds level places of every kind. Whether it is a peak or a valley has to be checked afterwards, with the sign of $F\'\'$.']);
};

// ---------- 20
const whichIntegral = (r) => {
  const a = int(r, 0, 14), w = int(r, 2, 12), p = int(r, 2, 5), at = `${a ? `${a} + ` : ''}\\frac{${w}i}{n}`, fn = pick(r, [(s) => (s === 'x' ? `x^${p}` : `\\left(${s}\\right)^${p}`), (s) => `\\sqrt{${s}}`, (s) => `e^{${s}}`, (s) => (s === 'x' ? '\\cos x' : `\\cos\\left(${s}\\right)`)]);
  const I = (lo, hi, c) => `$${c}\\int_{${lo}}^{${hi}} ${fn('x')}\\,dx$`;
  return pickQ(r, `Which integral is the limit, as $n$ grows, of $\\frac{${w}}{n}\\sum_{i=1}^{n} ${fn(at)}$?`, I(a, a + w, ''), [I(a, a + w, `${w}`), a ? I(0, w, '') : I(0, 1, ''), pick(r, [I(a, a + 1, `${w}`), I(a + 1, a + w + 1, '')])], [
    `The factor $\\frac{${w}}{n}$ is the width of one strip. There are $n$ strips, so together they are ${w} wide.`, `The $i$th height is taken at $x = ${at}$. That starts close to ${a} and ends, for $i = n$, at ${a + w}.`, 'So the width has become $dx$, and the places have become the limits. No factor is left over in front.']);
};
const wayAndPlace = (r) => {
  const u = int(r, 2, 30), v = int(r, 2, 30), p = int(r, 1, 6), q = int(r, 1, 6), D = u * p - v * q, S = u * p + v * q, t = r() < 0.5, dir = r() < 0.5 ? ['east', 'west'] : ['north', 'south']; if (!D) return null; const O = [`$${Math.abs(D)}$ km ${dir[D > 0 ? 0 : 1]} of the start`, `$${S}$ km ${dir[0]} of the start`, `$${Math.abs(D)}$ km ${dir[D > 0 ? 1 : 0]} of the start`, 'It cannot be told without the graph of the speed'], N = [`$\\int |v|\\,dt = ${S}$ km`, `$\\left|\\int v\\,dt\\right| = ${Math.abs(D)}$ km`, `$\\int v\\,dt = ${D}$ km`, `$\\int v^2\\,dt = ${u * u * p + v * v * q}$ km`], L = t ? O : N;
  return pickQ(r, `A boat goes ${dir[0]} for ${p} hours at an average of ${u} km/h, and then ${dir[1]} for ${q} hours at an average of ${v} km/h. Its velocity $v(t)$ counts as positive towards the ${dir[0]}. ${t ? 'Where is it at the end?' : 'What tells you how far the engine has carried it, there and back?'}`, L[0], L.slice(1), [
    `The integral of the velocity adds the way ${dir[0]} and takes off the way ${dir[1]}: $${u * p} - ${v * q} = ${D}$. This is the change of place.`, `The integral of the speed $|v|$ never takes anything off: $${u * p} + ${v * q} = ${S}$. This is what the log of the boat shows.`, 'An average speed is an integral divided by the time, so it is all you need. The speed may vary as it likes.']);
};

// ---------- 21
const wallsMove = (r) => {
  const n = int(r, 2, 6), m = int(r, 1, 5), b = int(r, 2, 9), one = r() < 0.4, a = one ? int(r, 1, 2) : int(r, 2, 9), W = (s) => (/^.$/.test(s) ? s : `(${s})`), f = pick(r, [(s) => `e^{-${W(s)}^2}`, (s) => `\\sin(${W(s)}^2)`, (s) => `\\sqrt{1 + ${W(s)}^4}`, (s) => `\\ln(1 + ${W(s)}^2)`]), U = `${b}x^${n}`, L = m === 1 ? `${a}x` : `${a}x^${m}`, du = `${b * n}x${n === 2 ? '' : `^${n - 1}`}`, dl = m === 1 ? `${a}` : `${a * m}x${m === 2 ? '' : `^${m - 1}`}`; if (m === n) return null;
  const F = one ? `\\int_{${a}}^{${U}} ${f('t')}\\,dt` : `\\int_{${L}}^{${U}} ${f('t')}\\,dt`, A = `${du}\\,${f(U)}`, B = `${dl}\\,${f(L)}`;
  return pickQ(r, `What is the derivative of $F(x) = ${F}$?`, one ? `$${A}$` : `$${A} - ${B}$`, one ? [`$${f(U)}$`, `$${A} - ${f(`${a}`)}$`, `$${f('x')}$`] : [`$${f(U)} - ${f(L)}$`, `$${A} + ${B}$`, `$${A}$`], [
    `Think of a region with a moving wall on the right, at $${U}$. As $x$ grows, the wall adds a strip. Its height is the function at the wall, and its width is the speed of the wall, $${du}$.`, one ? 'The wall on the left stands still, so it adds nothing and takes nothing away.' : `The wall on the left, at $${L}$, moves too. It takes away a strip with the speed $${dl}$.`, 'There is no formula for the integral itself made of familiar functions, and none is needed.']);
};
const sameUpTo = (r) => {
  const a = nonzero(r, -9, 9), k = int(r, 1, 30), t = pick(r, [0, 0, 1, 2, 3, 3]), who = pick(r, [0, 0, 0, 1, 1, 2, 2, 3, 3]), d = nonzero(r, -9, 9), up = int(r, 1, 9); if (t === 3 && a === 1) return null;
  const [f, A, B, C, X] = [
    () => [`${2 * k}${xm(a) === 'x' ? 'x' : `(${xm(a)})`}`, `${K(k)}(${xm(a)})^2`, `${join(times(k, 'x^2'), times(-2 * k * a, 'x'))}`, k * a * a, `${join(times(k, 'x^2'), times(-k * a, 'x'))}`],
    () => [`${2 * k}\\sin x\\cos x`, `${K(k)}\\sin^2 x`, `-${K(k)}\\cos^2 x`, k, `${K(k)}\\cos^2 x`],
    () => [`\\frac{${k}}{x}`, `${K(k)}\\ln x`, `${K(k)}\\ln ${Math.abs(a) + 1}x`, `-${K(k)}\\ln ${Math.abs(a) + 1}`, `${Math.abs(a) + 1}${k === 1 ? '' : `\\cdot${k}`}\\ln x`],
    () => [`-\\frac{${k}}{(${xm(a)})^2}`, `\\frac{${k}}{${xm(a)}}`, `${join(`\\frac{${k}}{${xm(a)}}`, `${d}`)}`, -d, `\\frac{${k}x}{${xm(a)}}`]][t]();
  const O = ['Both of them are right', 'Only Ann is right', 'Only Ben is right', 'Neither of them is right'], [ann, ben] = [[A, B], [A, X], [X, A], [X, `${X} + ${up}`]][who];
  return pickQ(r, `For $x > 10$ an antiderivative of $${f}$ is wanted. Ann writes $${ann}$ and Ben writes $${ben}$. Who is right?`, O[who], O.filter((_, i) => i !== who), [
    'Do not compare the two formulas. Differentiate each one, and compare with the function you started from.', who === 0 ? `Both have the right slope. Ann's formula minus Ben's is $${C}$ for every $x$.` : who === 3 ? `Their formulas differ by the constant ${up}, so they have the same slope. But it is not the wanted one. $${A}$ would be right.` : `${who === 1 ? 'Ann' : 'Ben'}'s formula has the right slope. ${who === 1 ? 'Ben' : 'Ann'}'s has a different one, so their difference is not constant.`, 'On an interval all antiderivatives of one function differ by constants. That is what the $+C$ stands for, and between two limits it cancels.']);
};

// ---------- 22
const newLimits = (r) => {
  const c = int(r, 1, 5), d = int(r, 1, 9), a = int(r, 0, 3), b = a + int(r, 1, 3), k = int(r, 1, 9), n = int(r, 3, 8), g = (x) => c * x * x + d, C = fr(k, 2 * c), fn = pick(r, [(s) => `(${s})^${n}`, (s) => `e^{${s}}`, (s) => `\\sqrt{${s}}`, (s) => `\\sin(${s})`]), u = fn('u').replace('(u)^', 'u^').replace('(u)', ' u'), I = (f, lo, hi) => `$${f === '1' ? '' : f}\\int_{${lo}}^{${hi}} ${u}\\,du$`;
  return pickQ(r, `Put $u = ${join(times(c, 'x^2'), `${d}`)}$ in $\\int_{${a}}^{${b}} ${K(k)}x\\,${fn(join(times(c, 'x^2'), `${d}`))}\\,dx$. What does it become?`, I(C, g(a), g(b)), [I(C, a, b), I(`${k}`, g(a), g(b)), I(fr(2 * c * k, 1), g(a), g(b))], [
    `From $du = ${2 * c}x\\,dx$ follows $${K(k)}x\\,dx = ${C === '1' ? '' : C}\\,du$. That is the change of width.`, `The limits are places on the $x$-axis. On the $u$-axis the same places are $${g(a)}$ and $${g(b)}$.`, 'Change the limits in the same stroke as the function. With the old ones you would measure a different stretch.']);
};
const oneIsEnough = (r) => {
  const k = int(r, 2, 40), c = int(r, 2, 40), n = int(r, 2, 5), P = (s) => `$\\int ${s}\\,dx$`, t = int(r, 0, 3), p = n === 2 ? 'x' : `x^${n - 1}`;
  const [good, bad, u] = [
    [`${k}x e^{-${c}x^2}`, [`${k}e^{-${c}x^2}`, `${k}x^2 e^{-${c}x^2}`, `\\frac{${k}e^{-${c}x^2}}{x}`, `${k}(x + 1) e^{-${c}x^2}`], `-${c}x^2`],
    [`${k}${p}\\cos(${c}x^${n})`, [`${k}\\cos(${c}x^${n})`, `${k}x^${n}\\cos(${c}x^${n})`, `\\frac{${k}\\cos(${c}x^${n})}{x}`, `${k}(${p} + 1)\\cos(${c}x^${n})`], `${c}x^${n}`],
    [`\\frac{${k}}{x\\ln ${c}x}`, [`\\frac{${k}}{\\ln ${c}x}`, `\\frac{${k}x}{\\ln ${c}x}`, `\\frac{${k}}{x + \\ln ${c}x}`, `\\frac{${k}}{x^2\\ln ${c}x}`], `\\ln ${c}x`],
    [`${k}e^x\\cos(e^x + ${c})`, [`${k}\\cos(e^x + ${c})`, `${k}x\\cos(e^x + ${c})`, `\\frac{${k}\\cos(e^x + ${c})}{x}`, `${k}(e^x + 1)\\cos(e^x + ${c})`], `e^x + ${c}`]][t];
  return pickQ(r, `No formula in familiar functions exists for ${P(bad[0])}. Which change turns it into an integral that one substitution solves?`, P(good), bad.slice(1).map(P), [
    'Name the inside $u$, and look for its derivative among the factors outside. A missing number can be supplied. A missing $x$ cannot, because only constants may cross the integral sign.', `Here $u = ${u}$. In the right answer its derivative stands there as a factor, up to a constant.`, 'The others look almost the same. But their factor is not the derivative of the inside, so the substitution leaves something with $x$ behind.']);
};

// ---------- 23
const splitIt = (r) => {
  const n = int(r, 1, 6), a = int(r, 2, 30), k = int(r, 1, 9), pw = n === 1 ? 'x' : `x^${n}`, t = int(r, 0, 3), S = (u, v) => `$u = ${u}$, $dv = ${v}\\,dx$`, kk = K(k);
  const [f, good, bad, why] = [
    () => [`${kk}${pw}e^{${a}x}`, S(`${kk}${pw}`, `e^{${a}x}`), [S(`e^{${a}x}`, `${kk}${pw}`), S(`${kk}${pw}e^{${a}x}`, ''), S(`${k}`, `${pw}e^{${a}x}`)], `The power gets simpler each time it is differentiated, and $e^{${a}x}$ stays as easy as it was. The other way round the power would climb to $x^${n + 1}$.`],
    () => [`${kk}${pw}\\ln ${a}x`, S(`\\ln ${a}x`, `${kk}${pw}`), [S(`${kk}${pw}`, `\\ln ${a}x`), S('x', `${kk}${n === 1 ? '' : n === 2 ? 'x' : `x^${n - 1}`}\\ln ${a}x`), S(`${kk}${pw}\\ln ${a}x`, '')], 'The logarithm is the hard part, but its slope is just $\\frac{1}{x}$. Differentiated, it is gone. Its own integral is what we do not know yet.'],
    () => [`${kk}${pw}\\sin ${a}x`, S(`${kk}${pw}`, `\\sin ${a}x`), [S(`\\sin ${a}x`, `${kk}${pw}`), S(`${k}`, `${pw}\\sin ${a}x`), S(`${kk}${pw}\\sin ${a}x`, '')], `The power gets simpler each time it is differentiated, and the wave only turns into another wave. The other way round the power would climb to $x^${n + 1}$.`],
    () => [`${kk}\\arctan ${a}x`, S(`${kk}\\arctan ${a}x`, ''), [S(`${k}`, `\\arctan ${a}x`), S('x', `\\frac{${kk}\\arctan ${a}x}{x}`), S(`\\tan ${a}x`, `${k}`)], 'There is only one factor, so invent a second: the number 1. The slope of the arctangent is a simple fraction.']][t]();
  const tidy = (o) => o.replace('$dv = \\,dx$', '$dv = dx$');
  return pickQ(r, `$\\int ${f}\\,dx$ is to be done by parts. Which split leads to an easier integral?`, tidy(good), bad.map(tidy), ['What you call $u$ gets differentiated and should become simpler. What you call $dv$ has to be integrated, so it must be something you can integrate.', why]);
};
const TOOLS = ['By parts, and the polynomial dies out after a few rounds', 'By parts twice: the integral comes back, and you solve for it', 'A substitution: the inside and its slope are both there', 'By parts with $dv = dx$, because there is only one factor', 'No formula in familiar functions exists'];
const whichTool = (r) => {
  const a = int(r, 2, 60), b = int(r, 2, 40), n = int(r, 1, 5), t = int(r, 0, 4), w = pick(r, ['\\sin', '\\cos']), p = n === 1 ? 'x' : `x^${n}`;
  const [f, why] = [
    [`${p}${pick(r, [`e^{${a}x}`, `${w} ${a}x`])}`, `Each round takes one power of $x$ away. After ${n === 1 ? 'one round' : `${n} rounds`} only the easy factor is left.`],
    [`e^{${a}x}${w} ${b}x`, 'Neither factor ever dies out. But after two rounds the wave is back, with a minus sign. So the unknown integral stands on both sides, and that is an equation.'],
    [`${p}e^{${a}x^${n + 1}}`, `The slope of $${a}x^${n + 1}$ is $${a * (n + 1)}${p}$, and $${p}$ stands in front. This is the chain rule backwards, not the product rule.`],
    [pick(r, [`\\ln ${a}x`, `\\arctan ${a}x`, `(\\ln ${a}x)^2`]), 'Differentiating turns it into something simpler, and the integral of $dx$ is just $x$.'],
    [pick(r, [`\\frac{e^{${a}x}}{x}`, `e^{-${a}x^2}`, `\\frac{\\sin ${a}x}{${b}x}`]), 'This has been proved. Parts turns it round in circles, and no substitution finds its slope. The area still exists, and its value can be computed as closely as you like.']][t];
  return pickQ(r, `How do you find $\\int ${f}\\,dx$?`, TOOLS[t], shuffle(r, TOOLS.filter((_, i) => i !== t)).slice(0, 3), ['Ask which rule of differentiation could have produced such a function: the chain rule, the product rule, or neither.', why]);
};

export default [
  { n: 18, rungs: { 'lhopital-ratios': [[1350, 50, firstMove]], 'power-forms': [[1400, 55, samePower]] } },
  { n: 19, rungs: { 'newton-trouble': [[1400, 55, readErrors]], 'newton-steps': [[1500, 60, flatPlace]] } },
  { n: 20, rungs: { 'riemann-sums': [[1450, 60, whichIntegral]], 'integral-properties': [[1250, 50, wayAndPlace]] } },
  { n: 21, rungs: { 'moving-limits': [[1450, 60, wallsMove]], accumulation: [[1300, 50, sameUpTo]] } },
  { n: 22, rungs: { substitute: [[1300, 55, newLimits]], leftovers: [[1450, 60, oneIsEnough]] } },
  { n: 23, rungs: { parts: [[1300, 55, splitIt]], 'parts-machines': [[1450, 50, whichTool]] } },
];
