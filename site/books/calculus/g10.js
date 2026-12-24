// Chapters 10, 11 and 12, third pass: the ways a slope can fail, what a slope means, and the missing proofs of the rules.
import { co, fr, int, nonzero, par, pick, plus, term } from './lib.js';
import { orderQ, paren, pickQ, xm } from './dk.js';

const br = (a) => (a ? `(${xm(a)})` : 'x');
const LIFE = [
  ['C', 'n', (x) => `the cost in pounds of making $${x}$ toys`, 'pounds', 'toy', (k, n) => `When ${n} toys are made, one more costs about ${k} pounds`, (k, n) => `${n} toys cost ${k} pounds`, (k, n) => `The ${n} toys cost ${k} pounds each`, (k, n) => `When ${k} toys are made, one more costs about ${n} pounds`],
  ['h', 't', (x) => `the height of a balloon in metres after $${x}$ seconds`, 'metres', 'second', (k, n) => `At ${n} seconds it is rising by about ${k} metres each second`, (k, n) => `After ${n} seconds it is ${k} metres high`, (k, n) => `In the first ${n} seconds it has risen ${k} metres each second on average`, (k, n) => `At ${k} seconds it is rising by about ${n} metres each second`],
  ['F', 'd', (x) => `the fuel in litres that a lorry has used after $${x}$ kilometres`, 'litres', 'kilometre', (k, n) => `At ${n} kilometres the next one takes about ${k} litres`, (k, n) => `The first ${n} kilometres took ${k} litres`, (k, n) => `Over the first ${n} kilometres each one took ${k} litres on average`, (k, n) => `At ${k} kilometres the next one takes about ${n} litres`],
  ['T', 'x', (x) => `the temperature in degrees $${x}$ centimetres along a rod`, 'degrees', 'centimetre', (k, n) => `At ${n} centimetres it goes up by about ${k} degrees per centimetre`, (k, n) => `At ${n} centimetres it is ${k} degrees`, (k, n) => `Between the start and ${n} centimetres it goes up by ${k} degrees`, (k, n) => `At ${k} centimetres it goes up by about ${n} degrees per centimetre`],
  ['W', 'a', (x) => `the water in litres in a tank when it is $${x}$ centimetres deep`, 'litres', 'centimetre', (k, n) => `When it is ${n} centimetres deep, one more takes about ${k} litres`, (k, n) => `When it is ${n} centimetres deep, it holds ${k} litres`, (k, n) => `Each of the ${n} centimetres holds ${k} litres on average`, (k, n) => `When it is ${k} centimetres deep, one more takes about ${n} litres`],
];

export const g10 = { n: 10, rungs: {
  'first-principles': [[1100, 35, (r) => {
    const L = pick(r, LIFE), n = int(r, 11, 90), k = int(r, 2, 60) / (L[0] === 'F' ? 10 : 1), [f, x, what, up, per, ok, ...no] = L; if (k === n) return null;
    return pickQ(r, `$${f}(${x})$ is ${what(x)}. What does $\\frac{d${f}}{d${x}} = ${k}$ at $${x} = ${n}$ say?`, ok(k, n), no.map((w) => w(k, n)), [
      `$\\frac{d${f}}{d${x}}$ is the limit of a change in $${f}$ divided by a change in $${x}$. So its unit is ${up} per ${per}.`, `It speaks of the place $${x} = ${n}$ and of small changes there. It does not say how large $${f}(${n})$ is.`, `$\\frac{d${f}}{d${x}}$ and $${f}'(${x})$ are two ways to write the same thing. The first keeps the units in view. It is one symbol, not a fraction.`]);
  }]],
  'what-has-a-slope': [[1200, 40, (r) => {
    const a = int(r, -9, 9), c = nonzero(r, -6, 6), k = int(r, -9, 9), T = int(r, 0, 3), up = c > 0, X = br(a), P = (e) => `${a ? X : 'x'}^{${e}}`;
    const f = plus([`${co(c)}|${xm(a)}|`, `${co(c)}${P('2/3')}`, `${co(c)}${P('1/3')}`, `${co(c)}${X}|${xm(a)}|`][T], term(k)), O = ['It has a corner there: a different slope on each side', 'It has a cusp there: the slope runs to $\\infty$ on one side and to $-\\infty$ on the other', 'It has an upright tangent there: the slope has no bound, with the same sign on both sides', 'It has a slope there'];
    const h = 'h', q = [`\\frac{${co(c)}|${h}|}{${h}}`, `\\frac{${co(c)}${h}^{2/3}}{${h}} = \\frac{${c}}{${h}^{1/3}}`, `\\frac{${co(c)}${h}^{1/3}}{${h}} = \\frac{${c}}{${h}^{2/3}}`, `\\frac{${co(c)}${h}|${h}|}{${h}} = ${co(c)}|${h}|`][T];
    return pickQ(r, `What happens to $f(x) = ${f}$ at $x = ${a}$?`, O[T], O.filter((_, i) => i !== T), [`Go a step $h$ away from $${a}$. The rise over the run is $${q}$.`, [`This is $${c}$ for every $h > 0$ and $${-c}$ for every $h < 0$. The two sides do not agree, so there is no limit.`, `This grows without bound as $h \\to 0$, and it changes its sign with $h$. So the graph has a sharp point ${up ? 'at the bottom' : 'at the top'}.`, `This grows without bound as $h \\to 0$, but $h^{2/3}$ is never negative. So the graph is ${up ? 'steeper and steeper upwards' : 'steeper and steeper downwards'} on both sides, and its tangent stands upright.`, `This tends to 0 from both sides. So the slope is 0. The bars $| \\cdot |$ do not have to make a corner: the factor in front smooths it.`][T], T === 3 ? 'A picture can mislead here. The quotient decides.' : 'In each of these cases the function is continuous. So being continuous is not enough to have a slope.']);
  }]],
} };

export const g11 = { n: 11, rungs: { 'why-the-rules-hold': [
  [1200, 65, (r) => {
    const a = int(r, -9, 9), A = nonzero(r, -9, 9), B = nonzero(r, -9, 9), k = pick(r, [-1, 1]) * int(r, 2, 9), c = nonzero(r, -9, 9), T = int(r, 0, 2), q = (f) => `\\frac{${f}(x) - ${f}(${a})}{${xm(a)}}`; if (a === 0 && T === 9) return null;
    if (T < 2) { const s = T ? '-' : '+'; return orderQ(`$f'(${a}) = ${A}$ and $p'(${a}) = ${B}$. Then $s = f ${s} p$ has the slope $${A + (T ? -B : B)}$ at $${a}$.`, [
      `Start with the rise over the run for $s$ from $${a}$ to $x$: $\\frac{[f(x) ${s} p(x)] - [f(${a}) ${s} p(${a})]}{${xm(a)}}$.`, `Put $f$ with $f$ and $p$ with $p$. This is $${q('f')} ${s} ${q('p')}$.`, `Now let $x \\to ${a}$. By the definition of the slope the two parts tend to $${A}$ and to $${B}$.`, `As both limits exist, the limit of the ${T ? 'difference' : 'sum'} is $${A} ${s} ${paren(B)} = ${A + (T ? -B : B)}$. That is $s'(${a})$.`], [`This is the ${T ? 'difference' : 'sum'} rule. On each small run the two rises are ${T ? 'taken from each other' : 'stacked'}, so the slopes are too.`, 'All it needs is a new order of four numbers, and the limit law for sums.', 'It uses that both slopes exist. If one of them does not, the rule says nothing.']); }
    return orderQ(`$f'(${a}) = ${A}$. Then $m(x) = ${k}f(x) ${c < 0 ? '-' : '+'} ${Math.abs(c)}$ has the slope $${k * A}$ at $${a}$.`, [
      `Start with the rise over the run for $m$ from $${a}$ to $x$: $\\frac{[${k}f(x) ${c < 0 ? '-' : '+'} ${Math.abs(c)}] - [${k}f(${a}) ${c < 0 ? '-' : '+'} ${Math.abs(c)}]}{${xm(a)}}$.`, `The constant $${c}$ is in both brackets, so it cancels: $\\frac{${k}f(x) - ${paren(k)}f(${a})}{${xm(a)}}$ is left.`, `Take the common factor out: this is $${k} \\cdot ${q('f')}$.`, `Now let $x \\to ${a}$. The fraction tends to $f'(${a}) = ${A}$.`, `A constant factor may be taken out of a limit. So the slope is $${k} \\cdot ${paren(A)} = ${k * A}$.`], ['Moving a graph up or down changes no slope. That is why a constant has the derivative 0.', `Stretching all heights by $${k}$ stretches every rise by $${k}$ and leaves the runs alone. So every slope is multiplied by $${k}$.`]);
  }],
  [1600, 80, (r) => {
    const a = int(r, -9, 9), g = pick(r, [-1, 1]) * pick(r, [1, 2, 4, 5]), f = nonzero(r, -9, 9), F = nonzero(r, -9, 9), G = nonzero(r, -9, 9), top = F * g - f * G;
    return orderQ(`$f(${a}) = ${f}$, $g(${a}) = ${g}$, $f'(${a}) = ${F}$ and $g'(${a}) = ${G}$. Then $q = \\frac fg$ has the slope $${fr(top, g * g)}$ at $${a}$. (Known: $q$ has a slope there.)`, [
      'Get rid of the fraction: $f = q \\cdot g$.', "Take slopes on both sides, with the product rule on the right: $f' = q'g + qg'$.", "Solve this for the one thing that is not known: $q' = \\frac{f' - qg'}{g}$.", "Put $q = \\frac fg$ back in, and multiply top and bottom by $g$: $q' = \\frac{f'g - fg'}{g^2}$.", `At $${a}$ this is $\\frac{${par(F)} \\cdot ${par(g)} - ${par(f)} \\cdot ${par(G)}}{${par(g)}^2} = ${fr(top, g * g)}$.`], ['The quotient rule is the product rule read backwards. Nothing new has to be proved about areas.', "The minus sign is there because a larger bottom makes a fraction smaller. That is the part with $g'$.", `That $q$ has a slope at all needs $g(${a}) \\ne 0$. One sees it by putting $\\frac{f(x)}{g(x)} - \\frac{f(${a})}{g(${a})}$ over one bottom.`]);
  }],
] } };

export const g12 = { n: 12, rungs: { 'inverse-slopes-proved': [
  [1400, 75, (r) => {
    const k = nonzero(r, -30, 30), b = int(r, -20, 20), T = int(r, 0, 3), [f, d] = [['\\tan', '\\sec^2 x'], ['\\sec', '\\sec x\\tan x'], ['\\csc', '-\\csc x\\cot x'], ['\\cot', '-\\csc^2 x']][T], K = k === 1 ? '' : k === -1 ? '-' : `${k}`, neg = d.startsWith('-'), D = `${co(neg ? -k : k)}${d.replace('-', '')}`, y = plus(`${K}${f} x`, term(b));
    const L = [
      ['$\\tan x = \\frac{\\sin x}{\\cos x}$.', '$\\frac{\\cos x \\cdot \\cos x - \\sin x \\cdot (-\\sin x)}{\\cos^2 x}$', 'The top is $\\cos^2 x + \\sin^2 x$, which is 1 by Pythagoras.', 'So the slope of $\\tan x$ is $\\frac{1}{\\cos^2 x} = \\sec^2 x$.'],
      ['$\\sec x = \\frac{1}{\\cos x}$.', '$\\frac{0 \\cdot \\cos x - 1 \\cdot (-\\sin x)}{\\cos^2 x}$', 'Two minus signs cancel. The top is $\\sin x$.', 'So the slope of $\\sec x$ is $\\frac{1}{\\cos x} \\cdot \\frac{\\sin x}{\\cos x} = \\sec x\\tan x$.'],
      ['$\\csc x = \\frac{1}{\\sin x}$.', '$\\frac{0 \\cdot \\sin x - 1 \\cdot \\cos x}{\\sin^2 x}$', 'The top is $-\\cos x$, as $\\sin$ has the slope $\\cos$ without a minus sign.', 'So the slope of $\\csc x$ is $-\\frac{1}{\\sin x} \\cdot \\frac{\\cos x}{\\sin x} = -\\csc x\\cot x$.'],
      ['$\\cot x = \\frac{\\cos x}{\\sin x}$.', '$\\frac{-\\sin x \\cdot \\sin x - \\cos x \\cdot \\cos x}{\\sin^2 x}$', 'The top is $-(\\sin^2 x + \\cos^2 x)$, which is $-1$ by Pythagoras.', 'So the slope of $\\cot x$ is $-\\frac{1}{\\sin^2 x} = -\\csc^2 x$.'],
    ][T];
    return orderQ(`$y = ${y}$ has the slope $${D}$, wherever it is defined.`, [`Write the function with sine and cosine: ${L[0]}`, `The quotient rule gives ${L[1]} as its slope.`, L[2], L[3], `${k === 1 && !b ? 'That is the claim.' : `${b ? `The $${b}$ adds no slope, and the` : 'The'} factor $${k}$ stays in front. So $y' = ${D}$.`}`], ['Nothing here has to be learnt by heart. The slopes of sine and cosine and the quotient rule give all four.', 'The functions that begin with "co" get a minus sign, like cosine itself.']);
  }],
  [1700, 100, (r) => {
    const a = int(r, 1, 12), k = nonzero(r, -12, 12), sin = r() < 0.5, [f, g, dg] = sin ? ['\\arcsin', '\\sin', '\\cos'] : ['\\arccos', '\\cos', '\\sin'], x = a === 1 ? 'x' : `\\frac{x}{${a}}`, R = `\\sqrt{${a * a}-x^2}`, s = sin ? k : -k, K = co(k);
    return orderQ(`$${K}${f}${a === 1 ? ' x' : `\\left(${x}\\right)`}$ has the slope $${s < 0 ? '-' : ''}\\frac{${Math.abs(s)}}{${R}}$ for $${-a} < x < ${a}$.`, [
      `Put $y = ${f}${a === 1 ? ' x' : `\\left(${x}\\right)`}$. That means $${g} y = ${x}$, with $${sin ? '-\\frac{\\pi}{2} \\le y \\le \\frac{\\pi}{2}' : '0 \\le y \\le \\pi'}$.`, `Take slopes with respect to $x$ on both sides. The chain rule gives $${sin ? '' : '-'}${dg} y \\cdot y' = ${fr(1, a)}$.`, `To write $${dg} y$ with $x$, use Pythagoras: $${dg}^2 y = 1 - ${g}^2 y = 1 - ${a === 1 ? 'x^2' : `\\frac{x^2}{${a * a}}`}$.`, `On the interval chosen for $y$, $${dg} y$ is never negative. So it is the positive root: $${dg} y = ${a === 1 ? '\\sqrt{1-x^2}' : `\\frac{1}{${a}}${R}`}$.`, `So $y' = ${sin ? '' : '-'}\\frac{1}{${R}}$${k === 1 ? '' : `, and the factor $${k}$ stays in front`}.`], ['The equation between $y$ and $x$ is easier to differentiate than the inverse itself. That is the trick for every inverse function.', 'The sign of the root is where care is needed. It is settled by the branch that the inverse reports.', `Near $x = ${a}$ and $x = ${-a}$ the bottom tends to 0: there the graph becomes upright.`]);
  }],
] } };
export default [g10, g11, g12];
