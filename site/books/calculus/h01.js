// Chapters 1 to 5, fourth pass: questions that ask what changes, which claim holds and what a graph says, in place of some sums; and the hyperbolic functions.
import { fr, gcd, int, nonzero, pick } from './lib.js';
import { flawQ, join, orderQ, pickQ, plotOf, times, xm } from './dk.js';

const coprime = (r, lo, hi) => { for (let i = 0; i < 40; i++) { const a = int(r, lo, hi), b = int(r, lo, hi); if (a !== b && gcd(a, b) === 1) return [a, b]; } return [3, 2]; };
const pow10 = (n) => `${10 ** n}`;

// ---------- 1
const gapOfSums = (r) => {
  const k = pick(r, [2, 3, 4, 5]), n = pick(r, [4, 5, 6, 8, 10, 12, 20]), g = k * k * int(r, 1, 6), R = int(r, 20, 180), up = r() < 0.5;
  return pickQ(r, `A train ${up ? 'speeds up, so its speed never falls' : 'brakes, so its speed never rises'}. Its distance is estimated with ${n} strips of equal width. The left edges give $${up ? R : R + g}$ m and the right edges give $${up ? R + g : R}$ m. How far apart are the two estimates with ${k * n} strips?`, `Exactly $${g / k}$ m`, [`Exactly $${g / k / k}$ m`, `Exactly $${g}$ m`, 'It depends on how the speed changes on the way'], [
    'Slide the slivers between the two estimates into one column. They stack up without a gap, because the speed only goes one way.', `The column is as wide as one strip and as high as the whole change of speed. So the difference is that change times the width.`, `With ${k} times as many strips the width is divided by ${k}, and the change of speed stays the same: $\\frac{${g}}{${k}} = ${g / k}$.`, 'The true distance lies between the two estimates, so this also says how good they are.']);
};

// ---------- 2
const SAME = ['They are the same function', 'They agree wherever both are defined, but $f$ has fewer inputs', 'They agree wherever both are defined, but $g$ has fewer inputs', 'At some inputs both are defined, and their values differ'];
const sameOrNot = (r) => {
  const a = nonzero(r, -15, 15), b = nonzero(r, -15, 15), k = int(r, 1, 20), t = int(r, 0, 5), c = nonzero(r, -9, 9), C = c < 0 ? ` - ${-c}` : ` + ${c}`; if (a === -b) return null; const quad = join('x^2', times(b - a, 'x'), `${-a * b}`), X = xm(-b);
  const [f, g, i, why] = [
    () => [`\\frac{${quad}}{${xm(a)}}`, X, 1, `The top is $(${xm(a)})(${X})$. Cancelling is right for every $x \\ne ${a}$. At $x = ${a}$ the fraction has no value, but $g$ has one.`],
    () => [`\\frac{(x^2 + ${k})(${X})}{x^2 + ${k}}`, X, 0, `The factor $x^2 + ${k}$ is never 0. So it can be cancelled everywhere, and no input is lost or won.`],
    () => [`\\sqrt{(${xm(a)})^2}${C}`, `(${xm(a)})${C}`, 3, `A root is never negative, so it is $|${xm(a)}|$. For $x < ${a}$ that is not $${xm(a)}$.`],
    () => [`(\\sqrt{${xm(a)}})^2${C}`, `(${xm(a)})${C}`, 1, `The root is taken first, and it needs $x \\ge ${a}$. After that the square undoes it.`],
    () => [`\\ln (${xm(a)})^2${C}`, `2\\ln(${xm(a)})${C}`, 2, `The law of logarithms holds for $x > ${a}$. For $x < ${a}$ the square is still positive, so $f$ is defined there, but $g$ is not.`],
    () => [`\\frac{${k + 1}}{\\frac{1}{${xm(a)}}}`, `${k + 1}(${xm(a)})`, 1, `Dividing by a fraction is multiplying by its reciprocal, but the fraction must exist first. At $x = ${a}$ it does not.`]][t]();
  return pickQ(r, `$f(x) = ${f}$ and $g(x) = ${g}$, each on its natural domain. Which is true?`, SAME[i], SAME.filter((_, j) => j !== i), ['A function is its rule together with its inputs. So compare the values, and then the inputs.', why]);
};
const whichMove = (r) => {
  const p = int(r, 1, 3), h = pick(r, [2, 3, 4]), e = int(r, 0, 3), base = [[-p - 1, pick(r, [-1, 0, 1])], [-1, h], [1, int(r, -2, 1)], [p + int(r, 1, 3), e]], c = pick(r, [1, 2]); if (base[2][1] === e) return null;
  const all = [[`y = f(x - ${c})`, (x, y) => [x + c, y]], [`y = f(x + ${c})`, (x, y) => [x - c, y]], ['y = f(2x)', (x, y) => [x / 2, y]], ['y = f\\left(\\frac x2\\right)', (x, y) => [2 * x, y]], ['y = f(-x)', (x, y) => [-x, y]], ['y = -f(x)', (x, y) => [x, -y]], [`y = f(x) + ${c}`, (x, y) => [x, y + c]], [`y = f(x) - ${c}`, (x, y) => [x, y - c]], ['y = 2f(x)', (x, y) => [x, 2 * y]], ['y = \\frac12 f(x)', (x, y) => [x, y / 2]]];
  const i = int(r, 0, 9), g = base.map(([x, y]) => all[i][1](x, y)), xs = [...base, ...g].map((q) => q[0]), near = [[1, 2, 3], [0, 2, 3], [3, 8, 1], [2, 9, 0], [5, 0, 1], [4, 7, 9], [7, 1, 8], [6, 0, 5], [6, 2, 9], [7, 3, 8]][i], say = ([t]) => `$${t}$`, shape = (j) => String(base.map(([x, y]) => all[j][1](x, y).map((v) => v + 0)).sort((s, t) => s[0] - t[0])); if (near.some((j) => shape(j) === shape(i))) return null; // two of the moves can give one graph
  return pickQ(r, 'The corner $A$ is on the graph of $y = f(x)$. The corner $B$ is the same corner on the second graph. What is the second graph?', say(all[i]), near.map((j) => say(all[j])), [
    'Follow one corner after another from the first graph to the second. Compare their heights and their places along the axis.', i < 5 ? 'The heights are the same and the places have changed, so the change is inside, on the input.' : 'The places are the same and the heights have changed, so the change is outside, on the output.',
    ['The inside has to grow by the shift to catch up, so everything comes later: to the right.', 'The input is already ahead, so everything comes sooner: to the left.', 'The inside runs twice as fast, so everything happens at half the distance.', 'The inside runs at half speed, so everything happens at twice the distance.', 'The height at $x$ is taken from $-x$: a mirror in the vertical axis.', 'Every height changes its sign: a mirror in the horizontal axis.', 'Every height gains the same amount.', 'Every height loses the same amount.', 'Every height is doubled, and points on the axis stay.', 'Every height is halved, and points on the axis stay.'][i]],
  { show: plotOf([base, g], [Math.min(...xs) - 1, Math.max(...xs) + 1], [-6, 9], [[...base[1], 'A'], [...g[1], 'B']]) });
};
const WORLDS = [['After $t$ minutes a pump has moved $V(t)$ litres, and $v$ litres cost $C(v)$ pounds.', 'V', 'C', { ab: (n) => `The cost, in pounds, of pumping for ${n} minutes`, b: (n) => `The litres that ${n} pounds pay for`, a: (n) => `The minutes it takes to pump ${n} litres`, ba: (n) => `The minutes until the cost reaches ${n} pounds` }],
  ['After $t$ hours a car has gone $D(t)$ kilometres, and $d$ kilometres use up $F(d)$ litres of fuel.', 'D', 'F', { ab: (n) => `The litres of fuel used in ${n} hours`, b: (n) => `The kilometres that ${n} litres are enough for`, a: (n) => `The hours it takes to go ${n} kilometres`, ba: (n) => `The hours until ${n} litres are used` }],
  ['At a depth of $x$ metres the pressure is $P(x)$ bar, and at a pressure of $p$ bar a balloon has a volume of $B(p)$ litres.', 'P', 'B', { ab: (n) => `The volume, in litres, at a depth of ${n} metres`, b: (n) => `The pressure, in bar, at which the volume is ${n} litres`, a: (n) => `The depth, in metres, at which the pressure is ${n} bar`, ba: (n) => `The depth, in metres, at which the volume is ${n} litres` }]];
const readBackwards = (r) => {
  const [say, f, g, m] = pick(r, WORLDS), n = int(r, 2, 400), k = pick(r, ['ab', 'b', 'a', 'ba', 'ba']), sym = { ab: `${g}(${f}(${n}))`, b: `${g}^{-1}(${n})`, a: `${f}^{-1}(${n})`, ba: `${f}^{-1}(${g}^{-1}(${n}))` }[k];
  return pickQ(r, `${say} What is $${sym}$?`, m[k](n), Object.keys(m).filter((x) => x !== k).map((x) => m[x](n)), [
    'Work from the inside out, and say what goes in and what comes out at each step.', { ab: `$${f}(${n})$ comes first. Its output is just what $${g}$ takes.`, b: `$${g}^{-1}$ runs $${g}$ backwards: it takes what $${g}$ gives out, and gives back what $${g}$ takes.`, a: `$${f}^{-1}$ runs $${f}$ backwards: it takes what $${f}$ gives out, and gives back what $${f}$ takes.`, ba: `$${g}^{-1}(${n})$ goes back through the second step, and $${f}^{-1}$ then goes back through the first. To undo two steps, undo the last one first.` }[k], ...(k === 'ab' ? [] : ['The $-1$ means the inverse function. It does not mean 1 divided by the value.'])]);
};

// ---------- 3
const falseRoot = (r) => {
  const b = pick(r, [2, 2, 3, 4, 5]), j = int(r, 0, 2), i = j + int(r, 1, b > 3 ? 1 : 3), k = i + j, q = int(r, -20, 20), x1 = q + b ** j, p = x1 - b ** i, x2 = p - b ** j, N = b ** k, S = p + q, M = p * q - N; if (N > 700 || !M || !S || !p || !q) return null; // x - q is the smaller factor
  const Q = (s, m) => join('x^2', times(-s, 'x'), `${m}`);
  return flawQ(r, { claim: `Solve $\\log_{${b}}(${xm(p)}) + \\log_{${b}}(${xm(q)}) = ${k}$.`, sound: 0.15, lines: [`Adding logarithms multiplies the numbers: $(${xm(p)})(${xm(q)}) = ${b}^{${k}} = ${N}$.`, `Multiply out: $${Q(S, M)} = 0$.`, `This quadratic is 0 for $x = ${x1}$ and for $x = ${x2}$.`, `Of these, only $x = ${x1}$ makes both $${xm(p)}$ and $${xm(q)}$ positive, so it is the only solution.`],
    faults: [
      { at: 0, line: `Adding logarithms adds the numbers: $(${xm(p)}) + (${xm(q)}) = ${b}^{${k}} = ${N}$.`, then: [`Collect: $2x = ${N + S}$.`, `So $x = ${(N + S) / 2}$.`, 'It makes both numbers positive, so it is the only solution.'], why: 'The sum of two logarithms is the logarithm of the product', fix: `It should be $(${xm(p)})(${xm(q)}) = ${N}$.` },
      { at: 3, line: `So the equation has two solutions, $x = ${x1}$ and $x = ${x2}$.`, why: 'A number for which a logarithm does not exist cannot be a solution', fix: `At $x = ${x2}$ the logarithms would be taken of negative numbers. The product is positive there, and that is how this root came in.` },
      { at: 0, line: `Adding logarithms multiplies the numbers: $(${xm(p)})(${xm(q)}) = ${b} \\cdot ${k} = ${b * k}$.`, then: [`Multiply out: $${Q(S, p * q - b * k)} = 0$.`, 'Solve this quadratic.', 'Keep a solution only if it makes both numbers positive.'], why: 'A logarithm is an exponent, so undoing it needs a power', fix: `It should be $${b}^{${k}} = ${N}$ on the right.` }].filter((f) => !(f.line.includes(`= ${b * k}$`) && b * k === N)),
    decoys: ['A quadratic can have only one solution', 'The two logarithms must have different bases', 'A logarithm can never be negative', 'Logarithms may only be added when the numbers are equal', 'The logarithm of a product is the product of the two logarithms, not their sum', 'Both sides have to be divided by the base before a logarithm may be undone'] });
};
const logGraph = (r) => {
  const a = int(r, 0, 5), d = pick(r, [-4, -3, -2, -1, 1, 2, 3, 4]), T = int(r, 2, 16), b = a + d, [n, what] = pick(r, [['N', 'number of cells'], ['M', 'mass in milligrams'], ['P', 'number of people'], ['V', 'value in pounds']]); if (b < 0) return null;
  const F = (u, v, w) => `${n} = ${10 ** u === 1 ? '' : `${pow10(u)} \\times `}${v}^{${w}}`, up = d > 0, s = up ? 't' : '-t', D = Math.abs(d), right = F(a, pow10(D), up ? `\\frac{t}{${T}}` : `-\\frac{t}{${T}}`), L = Math.max(a, b);
  return pickQ(r, `The straight line shows $\\log_{10} ${n}$, not $${n}$, against the time $t$, where $${n}$ is a ${what}. What is $${n}$?`, `$${right}$`, [`$${n} = ${pow10(a)} ${up ? '+' : '-'} ${fr(Math.abs(10 ** b - 10 ** a), T)}t$`, `$${n} = ${a} ${up ? '+' : '-'} ${fr(D, T)}t$`, `$${F(b, pow10(D), up ? `\\frac{t}{${T}}` : `-\\frac{t}{${T}}`)}$`, `$${F(a, pow10(D), `${s === 't' ? '' : '-'}${T}t`)}$`], [
    `At $t = 0$ the line is at ${a}, so $${n} = 10^{${a}} = ${pow10(a)}$ there.`, `From $t = 0$ to $t = ${T}$ the logarithm ${up ? 'rises' : 'falls'} by ${D}. So $${n}$ is ${up ? 'multiplied' : 'divided'} by $10^{${D}} = ${pow10(D)}$ in every ${T} units of time.`, 'Equal steps up on a logarithmic scale are equal factors. That is why steady growth in percent becomes a straight line there.'],
  { show: plotOf([(t) => a + (d * t) / T], [0, T * 1.25], [Math.min(0, a + d * 1.25) - 0.5, L + 1.5], [[0, a, `(0, ${a})`], [T, b, `(${T}, ${b})`]], 4) });
};
const H = (f, k) => `\\${f} ${k === 1 ? 'x' : `${k}x`}`;
const splitExp = (r) => {
  const a = nonzero(r, -9, 9), b = nonzero(r, -9, 9), k = int(r, 1, 5); if (a === b || a === -b) return null; const E = (s) => `e^{${times(s * k, 'x')}}`, say = (A, B) => `$${join(times(A, H('cosh', k)), times(B, H('sinh', k)))}$`;
  return pickQ(r, `$f(x) = ${join(times(a, E(1)), times(b, E(-1)))}$. Its even part is made of $${H('cosh', k)} = \\frac{${E(1)} + ${E(-1)}}{2}$ and its odd part of $${H('sinh', k)} = \\frac{${E(1)} - ${E(-1)}}{2}$. What is $f(x)$ in terms of these?`, say(a + b, a - b), [say(a, b), say(a - b, a + b), say(a + b, b - a)], [
    `Adding and subtracting the two definitions gives $${E(1)} = ${H('cosh', k)} + ${H('sinh', k)}$ and $${E(-1)} = ${H('cosh', k)} - ${H('sinh', k)}$.`, `So $\\cosh$ is met $${join(`${a}`, `${b}`)} = ${a + b}$ times, and $\\sinh$ is met $${a} - ${b < 0 ? `(${b})` : b} = ${a - b}$ times.`, 'Check at $x = 0$: $\\cosh 0 = 1$ and $\\sinh 0 = 0$, and $f(0)$ is the number in front of $\\cosh$.']);
};
const twinIdentity = (r) => {
  const k = int(r, 1, 60), x = pick(r, ['x', 't', 's', 'y', 'z', 'a']), E = (n) => `e^{${times(n * k, x)}}`, c = `\\cosh^2 ${times(k, x)}`, s = `\\sinh^2 ${times(k, x)}`;
  const sum = `The definitions have a half in front, and squaring it gives a quarter: $${c} = \\frac14(${E(1)} + ${E(-1)})^2$ and $${s} = \\frac14(${E(1)} - ${E(-1)})^2$.`, C = `$(${E(1)} + ${E(-1)})^2 = ${E(2)} + 2 + ${E(-2)}$.`, Sq = `$(${E(1)} - ${E(-1)})^2 = ${E(2)} - 2 + ${E(-2)}$.`;
  return flawQ(r, { claim: `$${c} - ${s} = 1$ for every $${x}$.`, sound: 0.18, lines: [sum, C, Sq, `Subtract: the outer terms cancel and the middle ones give $2 - (-2) = 4$.`, `A quarter of 4 is 1. So the point $(\\cosh, \\sinh)$ stays on the curve $u^2 - v^2 = 1$, a hyperbola.`], faults: [
    { at: 1, line: `$(${E(1)} + ${E(-1)})^2 = ${E(2)} + ${E(-2)}$.`, then: [`$(${E(1)} - ${E(-1)})^2 = ${E(2)} + ${E(-2)}$.`, 'Subtract: everything cancels and 0 is left.', 'A quarter of 0 is 0, so the claim must be wrong.'], why: 'The square of a sum has a middle term, twice the product', fix: `The product $${E(1)} \\cdot ${E(-1)}$ is 1, so the middle term is 2.` },
    { at: 2, line: `$(${E(1)} - ${E(-1)})^2 = ${E(2)} - 2 - ${E(-2)}$.`, why: 'The square of the second term is added, whatever its sign', fix: `It should be $${E(2)} - 2 + ${E(-2)}$.` },
    { at: 4, line: 'A quarter of 4 is 1. So the point $(\\cosh, \\sinh)$ stays on the curve $u^2 + v^2 = 1$, a circle.', why: 'The squares are subtracted, so the curve is not a circle', fix: 'It is $u^2 - v^2 = 1$: a hyperbola, which gives these functions their name.' },
    { at: 0, line: `The definitions have a half in front, so $${c} = \\frac12(${E(1)} + ${E(-1)})^2$ and $${s} = \\frac12(${E(1)} - ${E(-1)})^2$.`, why: 'The half in front has to be squared too', fix: 'Squaring a half gives a quarter.' }],
  decoys: ['The two exponentials cannot be multiplied together', `The identity can only hold at $${x} = 0$`, 'An even function minus an odd one is never constant', 'An exponential cannot be squared until its exponent is known to be positive', 'The two functions are defined only where the exponents are whole numbers'] });
};
const fromCosh = (r) => {
  let [p, q] = coprime(r, 1, 24); if (p < q) [p, q] = [q, p]; const neg = r() < 0.5, ch = [p * p + q * q, 2 * p * q], sh = p * p - q * q, t = int(r, 0, 2), S = neg ? '-' : '', O = neg ? '' : '-', f = (a, b) => `$${fr(a, b)}$`, m = (s, a, b) => `$${s}${fr(a, b)}$`;
  const [what, right, wrongs] = [() => ['\\sinh x', m(S, sh, ch[1]), [m(O, sh, ch[1]), m(S, ch[1], ch[0]), m(S, sh, ch[0])]], () => ['e^x', neg ? f(q, p) : f(p, q), [neg ? f(p, q) : f(q, p), f(ch[0] + ch[1], ch[1]), m(S, sh, ch[1])]], () => ['\\tanh x', m(S, sh, ch[0]), [m(O, sh, ch[0]), m(S, sh, ch[1]), m(S, ch[0], sh)]]][t]();
  return pickQ(r, `$\\cosh x = ${fr(...ch)}$ and $x ${neg ? '<' : '>'} 0$. What is $${what}$?${t === 2 ? ' ($\\tanh$ is $\\sinh$ divided by $\\cosh$.)' : ''}`, right, wrongs, [
    `Use $\\cosh^2 x - \\sinh^2 x = 1$: $\\sinh^2 x = \\left(${fr(...ch)}\\right)^2 - 1 = \\left(${fr(sh, ch[1])}\\right)^2$.`, `$\\sinh x$ has the sign of $x$, so $\\sinh x = ${S}${fr(sh, ch[1])}$. (The equation for $\\cosh$ alone cannot tell $x$ from $-x$, because $\\cosh$ is even.)`,
    ...(t === 1 ? [`$e^x = \\cosh x + \\sinh x = ${neg ? fr(q, p) : fr(p, q)}$.`] : t === 2 ? [`Divide by $\\cosh x$: $\\tanh x = ${S}${fr(sh, ch[0])}$. It always lies between $-1$ and 1.`] : [])]);
};
const undoSinh = (r) => {
  const [m, n] = coprime(r, 1, 45), y = fr(m, n), sq = `\\sqrt{${m * m + n * n}}`, R = Math.sqrt(m * m + n * n); if (Number.isInteger(R)) return null;
  const den = (t) => (n === 1 ? t : `\\frac{${t}}{${n}}`);
  return orderQ(`The only solution of $\\sinh x = ${y}$ is $x = \\ln ${n === 1 ? `(${m} + ${sq})` : `\\frac{${m} + ${sq}}{${n}}`}$.`, [
    `Give $e^x$ a name, $u$. Then $e^{-x} = \\frac1u$, and the equation says $\\frac12\\left(u - \\frac1u\\right) = ${y}$.`, `Multiply by $2u$, which is not 0: $u^2 - ${fr(2 * m, n)}u - 1 = 0$.`, `The two solutions of this quadratic are $u = ${den(`${m} \\pm ${sq}`)}$.`, `The one with the minus sign is negative, since $${sq} > ${m}$. But $u = e^x$ is positive, so it is out.`, `That leaves one $u$, and $x = \\ln u$.`], [
    'An equation with $e^x$ and $e^{-x}$ is a quadratic equation in disguise.', `The same steps with $y$ in place of $${y}$ give the inverse in general: $\\operatorname{arcsinh} y = \\ln(y + \\sqrt{y^2 + 1})$.`]);
};

// ---------- 4
const VAL = [['\\frac12', 0.5, 1, 2], ['\\frac{\\sqrt2}{2}', Math.SQRT1_2, '\\sqrt2', 2], ['\\frac{\\sqrt3}{2}', Math.sqrt(3) / 2, '\\sqrt3', 2]], PI_ = (n, d) => (n === 0 ? '0' : `${fr(n, d).startsWith('\\frac{') ? fr(n, d).replace(/\\frac\{(\d+)\}/, (_, a) => `\\frac{${a === '1' ? '' : a}\\pi}`) : `${fr(n, d) === '1' ? '' : fr(n, d)}\\pi`}`);
const lostRoots = (r) => {
  const i = int(r, 0, 2), neg = r() < 0.5, m = int(r, 1, 40), sine = r() < 0.5, [f, g] = sine ? ['\\sin t', '\\cos t'] : ['\\cos t', '\\sin t'], v = `${neg ? '-' : ''}${VAL[i][0]}`, c = i === 0 ? `${neg ? -m : m}` : `${neg ? '-' : ''}${m === 1 ? '' : m}${VAL[i][2]}`;
  const base = [2, 3, 4][i], th = sine ? (neg ? [12 + base, 24 - base] : [base, 12 - base]) : ((b) => (neg ? [12 - b, 12 + b] : [b, 24 - b]))([4, 3, 2][i]), zero = sine ? [6, 18] : [0, 12], P = (a) => PI_(a, 12), two = (a) => `$t = ${P(a[0])}$ and $t = ${P(a[1])}$`;
  return flawQ(r, { claim: `Find every $t$ with $0 \\le t < 2\\pi$ and $${2 * m}${f}${g} = ${c === '1' ? '' : c === '-1' ? '-' : c}${g}$.`, sound: 0.15, lines: [`Bring everything to one side: $${g}\\,(${2 * m}${f} ${neg ? '+' : '-'} ${c.replace('-', '')}) = 0$.`, `A product is 0 only when one of its factors is: $${g} = 0$ or $${f} = ${v}$.`, `$${g} = 0$ gives ${two(zero)}.`, `$${f} = ${v}$ gives ${two(th)}.`, 'Together there are four solutions.'], faults: [
    { at: 0, line: `Divide both sides by $${g}$: $${2 * m}${f} = ${c}$.`, then: [`So $${f} = ${v}$.`, `$${f} = ${v}$ gives ${two(th)}.`, 'Together there are two solutions.'], why: `$${g}$ can be 0, and dividing by it loses those solutions`, fix: `Where $${g} = 0$ both sides are 0, so these $t$ are solutions too. Take the factor out instead.` },
    { at: 3, line: `$${f} = ${v}$ gives only $t = ${P(th[0])}$.`, then: ['Together there are three solutions.'], why: 'The circle has two points at that place, and one of them was left out', fix: `The mirror image, $t = ${P(th[1])}$, belongs to it as well.` },
    { at: 2, line: `$${g} = 0$ gives ${two(sine ? [0, 12] : [6, 18])}.`, why: `Those are the zeros of the other function`, fix: `$${g}$ is 0 at ${two(zero)}.` }],
  decoys: ['An equation like this can have only one solution', 'The product of two factors can be 0 when neither is', 'Sine and cosine are never 0 between 0 and $2\\pi$', 'The equation has to be squared first', 'The angles have to be changed into degrees before the equation can be solved', 'A solution counts only when sine and cosine are both positive there'] });
};
const triangleTrick = (r) => {
  let [a, b] = [int(r, 1, 25), int(r, 1, 25)]; const g = gcd(a, b); a /= g; b /= g; const u = b === 1 ? times(a, 'x') : `\\frac{${times(a, 'x')}}{${b}}`, ax = times(a, 'x'), A2 = a === 1 ? 'x^2' : `${a * a}x^2`, m = `\\sqrt{${b * b} - ${A2}}`, p = `\\sqrt{${b * b} + ${A2}}`, over = (t) => (b === 1 ? t : `\\frac{${t}}{${b}}`);
  const F = { ca: over(m), ta: `\\frac{${ax}}{${m}}`, tc: `\\frac{${m}}{${ax}}`, st: `\\frac{${ax}}{${p}}`, ct: `\\frac{${b}}{${p}}`, sec: over(p) }, [o, i, k, sides] = pick(r, [['\\cos', '\\arcsin', 'ca', 1], ['\\sin', '\\arccos', 'ca', 0], ['\\tan', '\\arcsin', 'ta', 1], ['\\tan', '\\arccos', 'tc', 0], ['\\sin', '\\arctan', 'st', 2], ['\\cos', '\\arctan', 'ct', 2]]);
  const wrongs = { ca: ['ct', 'sec', 'ta'], ta: ['tc', 'st', 'ca'], tc: ['ta', 'ca', 'st'], st: ['ct', 'ta', 'sec'], ct: ['st', 'sec', 'ca'] }[k];
  return pickQ(r, `Simplify $${o}\\left(${i} ${u}\\right)$, for every $x$ where it is defined.`, `$${F[k]}$`, wrongs.map((w) => `$${F[w]}$`), [
    `Call the inner angle $\\theta$. Draw a right triangle with this angle: ${['the side next to it', 'the side opposite'][sides] ?? 'the side opposite'} is $${ax}$ and the ${sides === 2 ? 'side next to it' : 'longest side'} is $${b}$.`, `By Pythagoras the third side is $${sides === 2 ? p : m}$.`, `Now read $${o}\\theta$ from the triangle.`, `The sign is right too: ${['on the branch of $\\arccos$, from 0 to $\\pi$, the sine is never negative', 'on the branch of $\\arcsin$, from $-\\frac\\pi2$ to $\\frac\\pi2$, the cosine is never negative', 'on the branch of $\\arctan$, between $-\\frac\\pi2$ and $\\frac\\pi2$, the cosine is positive'][sides]}.`]);
};

// ---------- 5
const blindTable = (r) => {
  const c = nonzero(r, -30, 30), m = int(r, 1, 30), a = int(r, 2, 9), k = pick(r, [1, 2, 3]), K = k === 1 ? '' : k, f = (s) => `$f(x) = ${c} + ${s}$`, w = (t) => `\\${t}\\frac{${K}\\pi}{x}`;
  return pickQ(r, `A table lists $f$ at $x = ${[1, 2, 3, 4].map((j) => (j * m === 1 ? '1' : `\\frac{1}{${j * m}}`)).join(', ')}, \\ldots$ and every entry is $${c}$. Which function fits the table and still has no limit as $x \\to 0^+$?`, f(`${a}${w('sin')}`), [f(`${a}x${w('sin')}`), f(`${a}${w('cos')}`), f(`${a}x`)], [
    `At every one of these places $\\frac1x$ is a whole number, so the angle $\\frac{${K}\\pi}{x}$ is a whole number of half turns. There the sine is 0, so both functions with a sine fit the table. The cosine is $\\pm 1$ there, and ${a}x is not 0.`, `Between the listed points the sine goes on swinging from $-1$ to 1, however small $x$ is. With the factor ${a} alone the swings never shrink.`, 'With the factor $x$ they are squeezed to 0, so that function does have a limit.', 'A table shows only the points in it. It can suggest a limit but never prove one.'].map((s) => s.replace(`${a}x is not`, `$${a}x$ is not`)));
};

export default [
  { n: 1, rungs: { 'rectangle-sums': [[1400, 75, gapOfSums]] } },
  { n: 2, rungs: { 'natural-domain': [[1400, 60, sameOrNot]], transform: [[1300, 60, whichMove]], 'undo-and-compose': [[1350, 60, readBackwards]] } },
  { n: 3, rungs: { 'log-equations': [[1500, 90, falseRoot]], 'growth-time': [[1400, 75, logGraph]] }, skills: [{ id: 'hyperbolic', name: 'The hyperbolic functions', lesson: '3.4', rungs: [[1250, 60, splitExp], [1400, 90, twinIdentity], [1500, 75, fromCosh], [1650, 110, undoSinh]] }] },
  { n: 4, rungs: { 'trig-equations': [[1500, 100, lostRoots]], 'inverse-branches': [[1400, 60, triangleTrick]] } },
  { n: 5, rungs: { 'one-sided': [[1300, 60, blindTable]] } },
];
