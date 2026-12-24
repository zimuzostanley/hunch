// Chapters 18 to 21 and 40, third pass: the other case of l'Hopital's rule, basins with no simple border, an integral
// worked out from its definition, sums of squares, and integrals that have no formula.
import { clean, co, fr, int, nonzero, nums, pick, plus, red, round, sample, shuffle, term } from './lib.js';
import { orderQ, pickQ, xm } from './dk.js';

const N = (x, d = 2) => round(x, d), OO = '\\infty';

export const g18 = { n: 18, rungs: { 'why-lhopital-works': [[1950, 130, (r) => {
  const [p, q] = red(nonzero(r, -90, 90), int(r, 1, 25)), L = fr(p, q);
  return orderQ(`As $x \\to ${OO}$, $f$ and $g$ both tend to $${OO}$, $g'$ is positive, and $\\frac{f'(x)}{g'(x)} \\to ${L}$. Then $\\frac{f(x)}{g(x)} \\to ${L}$ too.`, [
    `Let $\\varepsilon > 0$. From some number $c$ on, $\\frac{f'}{g'}$ is within $\\varepsilon$ of $${L}$. Keep this $c$ fixed.`, `For any $x > c$ Cauchy's mean value theorem gives a $z$ between them with $\\frac{f(x)-f(c)}{g(x)-g(c)} = \\frac{f'(z)}{g'(z)}$. So this quotient $Q$ is within $\\varepsilon$ of $${L}$.`, 'Solve for what we want: $\\frac{f(x)}{g(x)} = Q\\left(1 - \\frac{g(c)}{g(x)}\\right) + \\frac{f(c)}{g(x)}$.', `Now let $x$ grow. As $g(x) \\to ${OO}$ and $c$ is fixed, $\\frac{g(c)}{g(x)}$ and $\\frac{f(c)}{g(x)}$ tend to 0.`, `So from some point on $\\frac{f(x)}{g(x)}$ is within $2\\varepsilon$ of $${L}$. As $\\varepsilon$ was any positive number, the limit is $${L}$.`], [`The proof for $\\frac00$ starts at the point itself, where both functions are 0. For $\\frac{${OO}}{${OO}}$ there is no such start.`, 'So one starts at a fixed $c$ instead, and shows that what happened up to $c$ is soon too small to matter.', 'That is why this case needs a proof of its own. Turning both fractions upside down does not give one.']);
}]] } };

const nt = (t) => (2 * t ** 3) / (3 * t * t - 1), TS = [0.4, 0.42, 0.45, 0.455, 0.46, 0.47, 0.48, 0.52, 0.55, 0.6, 0.65, 0.7];
const chain = (t) => { const out = [t]; while (out.length < 5 && Math.abs(out.at(-1)) < 1 && Math.abs(out.at(-1)) > 0.02) out.push(nt(out.at(-1))); return out; }, fate = (t) => { const e = chain(t).at(-1); return Math.abs(e) < 0.1 ? 0 : Math.sign(e); };
export const g19 = { n: 19, rungs: { 'newton-fate': [[1750, 80, (r) => {
  const a = pick(r, [1, 2, 5, 10, 20]), c = int(r, -30, 30), s = pick(r, [-1, 1]), i = int(r, 0, TS.length - 2), two = [TS[i], TS[i + 1 + int(r, 0, Math.min(1, TS.length - 2 - i))]], ch = two.map(chain), en = two.map((t) => fate(t) * s), X = (t) => N(c + a * s * t, 3), roots = [c - a, c, c + a], W = (e) => `$${c + a * e}$`; if (ch.some((h) => Math.abs(h.at(-1)) < 1 && Math.abs(h.at(-1)) > 0.1)) return null;
  const m = Math.max(...ch.map((h) => h.length)), opt = ([p, q]) => (p === q ? `Both at ${W(p)}` : `The first at ${W(p)}, the second at ${W(q)}`), wrong = [[en[1], en[0]], [en[0], en[0]], [en[1], en[1]], [0, 0], [s, s], [-s, -s], [0, s]].map(opt);
  return pickQ(r, `Newton's method for $f(x) = ${c ? `(${xm(c)})` : 'x'}(${xm(c + a)})(${xm(c - a)})$, from two starts close together. The table gives the first steps. Where do the two end up?`, opt(en), wrong, [
    `The roots are $${roots[0]}$, $${roots[1]}$ and $${roots[2]}$. Beyond the outer roots the graph only bends one way, so from there the steps slide to the nearest root and never leave.`, `The first start ends at ${W(en[0])}, the second at ${W(en[1])}.`, `Between them are places where the tangent is nearly flat. From there one step goes very far, and a tiny change of the start changes the side.`, 'Under a magnifying glass the pattern of starts looks the same again and again. This is where the simplest algorithm becomes chaotic.'], { show: { table: { head: ['', 'first', 'second'], rows: Array.from({ length: m }, (_, k) => [k ? `step ${k}` : 'start', ...ch.map((h) => (h[k] === undefined ? '' : k ? N(c + a * s * h[k]) : X(h[k])))]) } } });
}]] } };

export const g20 = { n: 20, rungs: { 'sums-that-trap': [
  [1650, 90, (r) => {
    const b = pick(r, [1, 2, 3, 4, 6]), a = pick(r, [1, 2, 3, 4, 5, 6, 9, 12, 15, 18, 24, 30, 36, 48, 60]), left = r() < 0.5, k = a * b ** 3, more = int(r, 0, 40); if (k % 6 || k > 1500) return null;
    const s = left ? '-' : '+', c = more * b;
    return nums(`Cut the interval from 0 to $${b}$ into $n$ equal strips. The sum of the rectangles with their ${left ? 'left' : 'right'} heights under $y = ${plus(term(a, 'x^2'), term(more))}$ is $A ${s} \\frac{B}{n} + \\frac{C}{n^2}$. Find the numbers. Use $1^2 + 2^2 + \\dots + m^2 = \\frac{m(m+1)(2m+1)}{6}$.`, [['A', k / 3 + c], ['B', k / 2], ['C', k / 6]], [
      `Each strip has the width $\\frac{${b}}{n}$. The $${left ? '(k+1)' : 'k'}$${left ? 'st' : 'th'} height is $${co(a)}\\left(\\frac{${co(b)}k}{n}\\right)^2${more ? `+${more}` : ''}$.`, `So the ${more ? 'part with $x^2$' : 'sum'} is $\\frac{${k}}{n^3}$ times the sum of the squares ${left ? 'from $0$ to $n-1$' : 'from 1 to $n$'}.`, `By the formula that sum is $\\frac{2n^3 ${s} 3n^2 + n}{6}$. So this gives $${k / 3} ${s} \\frac{${k / 2}}{n} + \\frac{${k / 6}}{n^2}$.${more ? ` The constant ${more} adds $${more} \\cdot ${b} = ${c}$.` : ''}`, `As $n$ grows, the last two parts vanish. So $\\int_0^{${b}} (${plus(term(a, 'x^2'), term(more))})\\,dx = ${k / 3 + c}$, found without any rule for integrals.`]);
  }],
  [1850, 110, (r) => {
    const b = int(r, 1, 9), a = int(r, 1, 200), left = r() < 0.5, k = a * b ** 3, s = left ? '-' : '+'; if (k > 9000) return null;
    return orderQ(`$\\int_0^{${b}} ${co(a)}x^2\\,dx = ${fr(k, 3)}$, from the definition with ${left ? 'left' : 'right'} ends.`, [
      `Cut the interval into $n$ equal strips of the width $\\frac{${b}}{n}$. The ${left ? 'left' : 'right'} ends are $\\frac{${co(b)}k}{n}$ for $k = ${left ? '0, \\dots, n-1' : '1, \\dots, n'}$.`, `Add up height times width: $S_n = \\sum ${co(a)}\\left(\\frac{${co(b)}k}{n}\\right)^2 \\cdot \\frac{${b}}{n}$.`, `Take out what does not depend on $k$: $S_n = \\frac{${k}}{n^3} \\sum k^2$.`, `The sum of these squares is known: $\\sum k^2 = \\frac{n(n ${s} 1)(2n ${s} 1)}{6}$.`, `Put it in and divide by $n^3$: $S_n = \\frac{${k}}{6}\\left(2 ${s} \\frac3n + \\frac1{n^2}\\right)$.`, `Let $n \\to ${OO}$. Two parts vanish, and $\\frac{${k}}{6} \\cdot 2 = ${fr(k, 3)}$ is left.`], ['This is what the definition asks for: a finite sum, a formula for it, and then the limit.', `With the ${left ? 'right' : 'left'} ends the middle term has the other sign. The limit is the same.`, 'The Fundamental Theorem saves this work. But it is this limit that it computes.']);
  }],
] } };

export const g40 = { n: 40, rungs: { induction: [[1450, 90, (r) => {
  const a = int(r, 1, 300), A = co(a), T = int(r, 0, 2), [up, low] = red(a, [6, 4, 3][T]), over = (s) => (low === 1 ? `${co(up)}${s}` : `\\frac{${co(up)}${s}}{${low}}`), [t, F, plug, bracket, end] = [
    ['k^2', () => over('n(n+1)(2n+1)'), `${A}(n+1)^2`, `${over('(n+1)')}\\left[n(2n+1) + 6(n+1)\\right]`, `$n(2n+1) + 6(n+1) = 2n^2 + 7n + 6 = (n+2)(2n+3)$`],
    ['k^3', () => over('n^2(n+1)^2'), `${A}(n+1)^3`, `${over('(n+1)^2')}\\left[n^2 + 4(n+1)\\right]`, `$n^2 + 4(n+1) = n^2 + 4n + 4 = (n+2)^2$`],
    ['k(k+1)', () => over('n(n+1)(n+2)'), `${A}(n+1)(n+2)`, `${over('(n+1)(n+2)')}\\left[n + 3\\right]`, 'This is $n + 3 = (n+1) + 2$'],
  ][T], first = a * [1, 1, 2][T];
  return orderQ(`$\\sum_{k=1}^{n} ${A}${t} = ${F('n')}$ for every $n \\ge 1$.`, [
    `Start with $n = 1$. The left side is $${first}$, and the right side is $${((s) => (low === 1 ? s : `\\frac{${s}}{${low}}`))(`${up} \\cdot 1 \\cdot ${T === 1 ? 4 : '2 \\cdot 3'}`)} = ${first}$.`, 'Now suppose that the formula holds for some number $n$.', `The sum up to $n + 1$ has one term more: $${plug}$. So it is $${F('n')} + ${plug}$.`, `Take out the common factor: $${bracket}$.`, T === 2 ? `The three factors are now $n+1$, $n+2$ and $n+3$. That is the formula with $n+1$ in place of $n$.` : `The bracket is ${end}. So this is the formula with $n+1$ in place of $n$.`], ['The start and the step together reach every $n$: from 1 to 2, from 2 to 3, and so on.', T === 0 ? 'This sum of squares is what the integral of $x^2$ needs when it is worked out from its definition.' : 'Taking out the common factor first saves multiplying out everything.']);
}]] } };

const EASY = (k) => [[`x e^{-${co(k)}x^2}`, `the inner slope $x$ is there: put $u = x^2$`], [`x\\sin(${co(k)}x^2)`, 'the inner slope $x$ is there: put $u = x^2$'], [`\\frac{(\\ln x)^{${k + 1}}}{x}`, 'the inner slope $\\frac1x$ is there: put $u = \\ln x$'], [`x e^{${co(k)}x}`, 'by parts, with $x$ as the part to differentiate'], [`\\frac{1}{x \\ln x}${k > 1 ? ` \\cdot ${k}` : ''}`, 'the inner slope $\\frac1x$ is there: put $u = \\ln x$'], [`x^2\\sqrt{${k}+x^3}`, 'the inner slope $x^2$ is there: put $u = x^3$'], [`\\sin^2(${co(k)}x)`, 'by the half-angle formula']];
const HARD = (k) => [`e^{-${co(k)}x^2}`, `\\sin(${co(k)}x^2)`, `\\frac{\\sin ${co(k)}x}{x}`, `\\frac{e^{${co(k)}x}}{x}`, `\\frac{${k}}{\\ln x}`, `\\sqrt{${k}+x^3}`, `\\cos(${co(k)}x^2)`, `e^{${co(k)}x^2}`];
export const g21 = { n: 21, rungs: { 'trusting-ftc': [[1550, 45, (r) => {
  if (r() < 0.5) { const [e, why] = pick(r, EASY(int(r, 1, 9))), h = sample(r, HARD(int(r, 1, 9)), 3), all = shuffle(r, [e, ...h]), L = 'ABCD', at = all.indexOf(e); return { kind: 'pick', ask: `Each of these is continuous for $x > 1$. Only one has an antiderivative that you can write with powers, roots, $e^x$, $\\ln$, sines and cosines. Which? ${all.map((f, i) => `${L[i]}: $${f}$`).join(', ')}`, options: [...L], right: at, steps: [`${L[at]} can be done: ${why}.`, 'The other three have antiderivatives too, since they are continuous. The Fundamental Theorem builds them as running areas.', 'But Liouville and others proved that no formula made of the familiar functions gives them. It is not that nobody has found one.', 'So their areas are worked out with sums, or with series.'] }; }
  const k = int(r, 1, 9), f = pick(r, HARD(k).slice(0, 7)), a = int(r, 2, 5), b = a + int(r, 1, 5), F = f.replace(/x/g, 't').replace(/\\e([a-z])t/g, '\\e$1x');
  return pickQ(r, `It is proved that $f(x) = ${f}$ has no antiderivative made of powers, roots, $e^x$, $\\ln$, sines and cosines. What follows for $\\int_{${a}}^{${b}} f(x)\\,dx$?`, `It exists, and $F(x) = \\int_{${a}}^{x} f(t)\\,dt$ is an antiderivative`, ['It does not exist, because an integral needs an antiderivative with a formula','It exists, but $f$ has no antiderivative at all', 'It is infinite'], [`$f$ is continuous on $[${a}, ${b}]$. So the area exists, and it is a definite number.`, `By the Fundamental Theorem $F(x) = \\int_{${a}}^{x} f(t)\\,dt$ has the slope $f(x)$. So there is an antiderivative.`, 'What is missing is only a formula in the functions that happen to have names. This is known as Liouville\'s barrier.', `The number itself can be found as closely as you like, by adding up strips.`]);
}]] } };
export default [g18, g19, g20, g21, g40];
void clean;
