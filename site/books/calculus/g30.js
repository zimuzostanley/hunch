// Chapters 30, 31, 34, 37, 38 and 39, third pass: series built from 1/(1-u), series that miss their function, the Gaussian
// integral, the logistic formula, superposition, and the straight picture near a point of rest.
import { co, fr, int, nonzero, nums, par, pick, plus, round, term } from './lib.js';
import { orderQ, pickQ, xm } from './dk.js';

const OO = '\\infty', S = (a, lo = 0) => `\\sum_{n=${lo}}^{${OO}} ${a}`;

export const g30 = { n: 30, rungs: { 'series-at-work': [
  [1400, 75, (r) => {
    const b = nonzero(r, -6, 6), m = pick(r, [1, 2, 3]), c = int(r, 1, 15), lead = int(r, 0, 2), X = (k) => (k === 0 ? '' : k === 1 ? 'x' : `x^{${k}}`), f = `\\frac{${co(c) || (lead ? '' : 1)}${X(lead)}}{1${b < 0 ? '+' : '-'}${co(Math.abs(b))}${X(m)}}`, C = [0, 1, 2].map((k) => c * b ** k), L = (k) => `Coefficient of $${X(lead + m * k)}$`;
    return nums(`Write $${f}$ as a power series about 0. Do not differentiate: use $\\frac{1}{1-u} = 1 + u + u^2 + \\dots$`, (lead ? [0, 1, 2] : [1, 2, 3]).map((k) => [L(k), c * b ** k]), [
      `Read the bottom as $1 - u$. So $u = ${co(b)}${X(m)}$.`, `Then $\\frac{1}{1-u} = 1 ${b < 0 ? '-' : '+'} ${co(Math.abs(b))}${X(m)} + ${co(b * b)}${X(2 * m)} ${b < 0 ? '-' : '+'} \\dots$`, `Multiply by $${co(c) || (lead ? '' : 1)}${X(lead)}$${lead ? '. This also moves every power up' : ''}.`, `It is valid for $|${co(b)}${X(m)}| < 1$. By uniqueness this is the Taylor series, though not one derivative was taken.`]); void C;
  }],
  [1800, 110, (r) => {
    const q = int(r, 2, 40), at1 = r() < 0.12, a = int(r, 1, 99), v = at1 ? '1' : `\\frac{1}{${q}}`, e = (k) => (at1 ? `\\frac{${1}}{${k}}` : `\\frac{1}{${k} \\cdot ${q}^${k}}`), A = co(a), val = `${A}\\arctan ${at1 ? 1 : v}`;
    return orderQ(`$${at1 ? `${a === 1 ? '\\frac{\\pi}{4}' : `\\frac{${a}\\pi}{4}`}` : val} = ${a === 1 ? '' : a}\\left(${at1 ? '1' : v} - ${e(3)} + ${e(5)} - ${e(7)} + \\dots\\right)$`, [
      'Start with $\\frac{1}{1-u} = 1 + u + u^2 + \\dots$, which is valid for $|u| < 1$.', 'Put $u = -t^2$: $\\frac{1}{1+t^2} = 1 - t^2 + t^4 - t^6 + \\dots$ for $|t| < 1$.', `Integrate each term from 0 to $x$. On the left this gives $\\arctan x$.`, 'So $\\arctan x = x - \\frac{x^3}{3} + \\frac{x^5}{5} - \\frac{x^7}{7} + \\dots$ for $|x| < 1$.', at1 ? `At $x = 1$ the series still converges, and Abel's theorem lets the equation reach that end. As $\\arctan 1 = \\frac{\\pi}{4}$, ${a === 1 ? 'that is the claim' : `multiplying by ${a} gives the claim`}.` : `Now put $x = ${v}$, which is inside the interval${a === 1 ? '' : `, and multiply by ${a}`}.`], ['Arctan has awkward derivatives, but its slope is a geometric series. So build that and integrate.', at1 ? 'This is the series of Madhava and Leibniz. It is beautiful but slow: after $n$ terms the error is still about $\\frac{1}{4n}$.' : `A small $x$ makes the terms shrink fast. At $x = 1$ the same series gives $\\frac{\\pi}{4} = 1 - \\frac13 + \\frac15 - \\dots$, but very slowly.`, 'Madhava found such series in India about three hundred years before Newton.']);
  }],
] } };

export const g31 = { n: 31, lessons: { 'leading-terms': '30.2' }, rungs: { 'leading-terms': [
  [1500, 60, (r) => {
    const a = int(r, 1, 9), T = int(r, 0, 3), c = int(r, 2, 60) / pick(r, [2, 10]), k = int(r, 1, 9), O = ['It converges there, and to $f$', 'It converges there, but not to $f$', 'It does not converge there', 'It converges there, but no one can say to what'], i = T === 2 && a * a * c * c >= 1 ? 2 : [1, 0, 0, 0][T];
    const kk = k === 1 ? '' : k, f = [`${kk}e^{-${co(a)}/x^2}$ for $x \\ne 0$, $f(0) = 0`, `${kk}e^{-${co(a)}x^2}`, `\\frac{${k}}{1+${a === 1 ? '' : a * a}x^2}`, `${kk}\\sin ${co(a)}x`][T];
    if (T === 2 && a * c === 1) return null;
    return pickQ(r, `$f(x) = ${f}$. Take its Taylor series about 0. What does it do at $x = ${c}$?`, O[i], O.filter((_, j) => j !== i), T === 0 ? [
      `Near 0 this function is flatter than every power: $\\frac{f(x)}{x^n} \\to 0$ for every $n$. So all its derivatives at 0 are 0.`, 'So its Taylor series is $0 + 0x + 0x^2 + \\dots$ It converges everywhere, to 0.', `But $f(${c})$ is not 0. The series converges, and misses the function everywhere except at 0.`, 'The function is smooth, but not analytic. Converging is one question. Reaching the function is another, and the remainder decides it.'] : [
      [`Put $u = -${co(a)}x^2$ into the series for $e^u$, which converges to $e^u$ for every $u$.`, `Put $u = -${a === 1 ? '' : a * a}x^2$ into $\\frac{1}{1-u}$. That works for $|u| < 1$, that is, for $|x| < ${fr(1, a)}$.`, `The derivatives of $\\sin ${co(a)}x$ at 0 are at most $${a}^n$ in size, and $\\frac{(${a} \\cdot ${c})^n}{n!} \\to 0$.`][T - 1], [`So at $x = ${c}$ the series converges, and to $f(${c})$.`, i === 2 ? `$${c}$ is outside. The terms do not even tend to 0, although $f$ itself has no trouble there.` : `$${c}$ is inside. So it converges to $f(${c})$.`, `So the remainder tends to 0 at $x = ${c}$, and the series converges to $f(${c})$.`][T - 1], 'That a series converges does not yet say that it converges to $f$. Here the reason is the known series, or the remainder.']);
  }],
] } };

export const g34 = { n: 34, lessons: { 'polar-and-jacobian': '34.4' }, rungs: { 'polar-and-jacobian': [
  [1900, 120, (r) => {
    const a = int(r, 1, 99), k = int(r, 1, 9), E = (v) => `e^{-${co(a)}${v}}`, K = k === 1 ? '' : k;
    return orderQ(`$\\int_{-${OO}}^{${OO}} ${K}${E('x^2')}\\,dx = ${K}\\sqrt{${a === 1 ? '\\pi' : `\\frac{\\pi}{${a}}`}}$`, [
      `Call the integral of $${E('x^2')}$ alone $I$. No formula gives its antiderivative, so look at $I^2$.`, `Write the second factor with $y$: $I^2 = \\int ${E('x^2')}\\,dx \\cdot \\int ${E('y^2')}\\,dy = \\iint ${E('(x^2+y^2)')}\\,dA$ over the whole plane.`, `This is the volume under a round hill. In polar coordinates it is $\\int_0^{2\\pi}\\int_0^{${OO}} ${E('\\rho^2')}\\,\\rho\\,d\\rho\\,d\\theta$.`, `The extra $\\rho$ is just what the substitution $u = ${co(a)}\\rho^2$ needs. The inner integral is $\\frac{1}{${2 * a}}$.`, `So $I^2 = 2\\pi \\cdot \\frac{1}{${2 * a}} = ${a === 1 ? '\\pi' : `\\frac{\\pi}{${a}}`}$. As $I > 0$, it is the positive root${k === 1 ? '' : `, and the factor ${k} stays in front`}.`], ['The way out of one dimension is to go up to two. There the hill has a symmetry that the curve alone does not show.', 'The product of two integrals is one double integral, by Fubini\'s theorem.', 'Without the extra $\\rho$ from the area of a ring the trick would fail. With it, the integral is easy.']);
  }],
] } };

export const g37 = { n: 37, rungs: { 'phase-line': [
  [1850, 120, (r) => {
    const M = int(r, 2, 60) * 10, k = int(r, 1, 9) / 10, P0 = int(r, 1, M / 10 - 1) * 10, A = fr(M - P0, P0);
    return orderQ(`$P' = ${k}P\\left(1 - \\frac{P}{${M}}\\right)$ and $P(0) = ${P0}$ give $P = \\frac{${M}}{1 + A e^{-${k}t}}$ with $A = ${A}$.`, [
      `Separate: $\\frac{P'}{P(1 - P/${M})} = ${k}$, as long as $P$ is between 0 and ${M}.`, `Split the left side by partial fractions: $\\frac{1}{P(1-P/${M})} = \\frac1P + \\frac{1}{${M}-P}$.`, `Integrate both sides: $\\ln P - \\ln(${M} - P) = ${k}t + c$.`, `Join the logarithms, change the sign and take $e$ to both sides: $\\frac{${M}-P}{P} = Ae^{-${k}t}$, with $A = e^{-c}$.`, `At $t = 0$ this says $A = \\frac{${M}-${P0}}{${P0}} = ${A}$.`, `The left side is $\\frac{${M}}{P} - 1$. So $\\frac{${M}}{P} = 1 + Ae^{-${k}t}$, and turning it over gives $P$.`], ['This is the logistic formula of Verhulst. As $t$ grows, $e^{-kt}$ dies away and $P$ tends to the ceiling.', 'The quantity $\\frac{M-P}{P}$, room left over room taken, fades like a simple exponential. That is the short way to remember it.', 'It grows fastest at half the ceiling, where the bracket and $P$ are in balance.']);
  }],
] } };

export const g38 = { n: 38, rungs: { 'what-linear-gives': [
  [1350, 75, (r) => {
    const b = nonzero(r, -9, 9), c = nonzero(r, -12, 12), A = nonzero(r, -9, 9), B = nonzero(r, -9, 9), Eq = (y) => plus(`${y}''`, term(b, `${y}'`), term(c, y)), K = (k, s) => `${co(k)}${s}`, y = (d) => `${K(A, `u${d}`)}${B < 0 ? ' - ' : ' + '}${co(Math.abs(B))}v${d}`;
    return orderQ(`If $u$ and $v$ solve $${Eq('y')} = 0$, then so does $w = ${y('')}$.`, [
      `Slopes can be taken term by term: $w' = ${y("'")}$ and $w'' = ${y("''")}$.`, `Put these into the left side: $${Eq('w').replace("w''", `(${y("''")})`).replace("w'", `(${y("'")})`).replace(/w/, `(${y('')})`)}$.`, `Collect what belongs to $u$ and what belongs to $v$: $${co(A)}(${Eq('u')})${B < 0 ? ' - ' : ' + '}${co(Math.abs(B))}(${Eq('v')})$.`, 'Both brackets are 0, because $u$ and $v$ are solutions.', `So the whole is $${A} \\cdot 0 ${B < 0 ? '-' : '+'} ${Math.abs(B)} \\cdot 0 = 0$, and $w$ is a solution.`], ['This is superposition. It holds because the equation is linear: no squares, and no products of $y$ with its slopes.', 'It also needs the 0 on the right. An equation of this kind is called homogeneous.', 'So two solutions give a whole plane of them. With $y\'\' + y^2 = 0$ the third line would fail.']);
  }],
] } };

export const g39 = { n: 39, rungs: { 'far-from-rest': [
  [1500, 90, (r) => {
    const a = nonzero(r, -5, 5), b = nonzero(r, -5, 5), m = nonzero(r, -4, 4), n = nonzero(r, -4, 4), k = nonzero(r, -4, 4); if (m * b + n * a === 0) return null;
    const f = plus(term(m, `(${xm(a)})`), term(k, `(${xm(a)})(${xm(b, 'y')})`)), g = plus(term(n, `(${xm(b, 'y')})`), term(k, `(${xm(a)})^2`));
    return nums(`$x' = ${f}$ and $y' = ${g}$ rest at $(${a}, ${b})$. Very near this point the flow is like that of a linear system $\\begin{pmatrix} p & 0 \\\\ 0 & q \\end{pmatrix}$ for the distances $u = ${xm(a)}$ and $v = ${xm(b, 'y')}$. Find $p$ and $q$.`, [['p', m], ['q', n]], [
      `In $u$ and $v$ the equations are $u' = ${plus(term(m, 'u'), term(k, 'uv'))}$ and $v' = ${plus(term(n, 'v'), term(k, 'u^2'))}$.`, 'Near the point $u$ and $v$ are small. Then $uv$ and $u^2$ are much smaller still, and can be left out.', `What is left is $u' = ${co(m)}u$, $v' = ${co(n)}v$. This is the linearization, and its matrix holds the partial derivatives at the point.`, m > 0 && n > 0 ? 'Both directions grow: everything leaves the point.' : m < 0 && n < 0 ? 'Both directions fade: everything near is drawn in.' : 'One direction grows and one fades: a saddle.']); void par;
  }],
] } };
export default [g30, g31, g34, g37, g38, g39];
void pick; void round;
