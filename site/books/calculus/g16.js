// Third pass, four proofs and definitions that were used and never shown: the level top (chapter 16), one limit only (28),
// why rates add over two paths (33), and the integral as a least upper bound (41).
import { int, nonzero, pick } from './lib.js';
import { join, orderQ, paren, times } from './dk.js';

export const g16 = { n: 16, rungs: { 'why-the-tests-work': [[1400, 90, (r) => {
  const c = int(r, -250, 250), top = r() < 0.5, [word, above, le, ge, most, least] = top ? ['maximum', 'above', '\\le', '\\ge', 'at most', 'at least'] : ['minimum', 'below', '\\ge', '\\le', 'at least', 'at most'], q = `\\frac{f(${c} + h) - f(${c})}{h}`;
  return orderQ(`$f$ has a local ${word} at $${c}$, and it has a slope there. Then $f'(${c}) = 0$.`, [
    `Close to $${c}$ no value lies ${above} $f(${c})$. So $f(${c} + h) - f(${c}) ${le} 0$ for every small $h$.`, `Take $h > 0$ first. Dividing by $h$ keeps the sign: $${q} ${le} 0$. So its limit from the right is ${most} 0.`, `Now take $h < 0$. Dividing by it turns the sign round: $${q} ${ge} 0$. So the limit from the left is ${least} 0.`, `There is a slope at $${c}$. So these two limits are one number, $f'(${c})$.`, 'A number that is at most 0 and at least 0 can only be 0.'], [
    "This is Fermat's theorem. The two sides disagree about the sign, and 0 is the only slope that suits both.", `It needs room on both sides. At the end of an interval only one half of the proof is left, and the slope there need not be 0.`, 'The converse is false: a level point need not be an extreme. So the theorem finds candidates, and no more.']);
}]] } };

export const g28b = { n: 28, rungs: { 'limit-game': [[1650, 90, (r) => {
  const A = int(r, -40, 40), G = int(r, 1, 30), B = A + G, e = G % 2 ? `\\frac{${G}}{2}` : `${G / 2}`;
  return orderQ(`No sequence $a_n$ tends to both $${A}$ and $${B}$.`, [
    `Suppose some $a_n$ does. Take $\\varepsilon = ${e}$, half the distance between the two numbers.`, `Past some $N_1$ every term is closer to $${A}$ than this $\\varepsilon$. Past some $N_2$ every term is closer to $${B}$ than this $\\varepsilon$.`, 'Choose one $n$ that is past both $N_1$ and $N_2$.', `For this $n$ the triangle inequality gives $${B} - ${paren(A)} \\le |${B} - a_n| + |a_n - ${paren(A)}| < \\varepsilon + \\varepsilon = ${G}$.`, `But $${B} - ${paren(A)}$ is exactly $${G}$. So the assumption was wrong.`], [
    'So we may say "the" limit of a sequence: there is never more than one.', 'Picture two bands that just touch. Past a certain point all terms would have to be in both at once.', 'Any smaller $\\varepsilon$ would do as well. A larger one would not, because the bands would overlap.']);
}]] } };

export const g33 = { n: 33, rungs: { 'rates-add-over-paths': [[1600, 110, (r) => {
  const [p, q, u, v] = [nonzero(r, -9, 9), nonzero(r, -9, 9), nonzero(r, -9, 9), nonzero(r, -9, 9)], P = `(${int(r, -9, 9)}, ${int(r, -9, 9)})`, sum = (a, b) => join(times(p, a), times(q, b));
  return orderQ(`At $${P}$ the surface $z = f(x, y)$ has a tangent plane, with $f_x = ${p}$ and $f_y = ${q}$. A point passes $${P}$ with the velocity $(${u}, ${v})$. Then $f$ changes at the rate $${p * u + q * v}$ for it.`, [
    `In a short time $t$ the point moves by $\\Delta x$ and $\\Delta y$. Here $\\frac{\\Delta x}{t} \\to ${u}$ and $\\frac{\\Delta y}{t} \\to ${v}$ as $t \\to 0$.`, `Over this step $\\Delta f = ${sum('\\,\\Delta x', '\\,\\Delta y')} + E$. That there is a tangent plane means that the error $E$ is small even against the length $s$ of the step: $\\frac Es \\to 0$.`, `Divide by $t$: $\\frac{\\Delta f}{t} = ${sum('\\,\\frac{\\Delta x}{t}', '\\,\\frac{\\Delta y}{t}')} + \\frac Es \\cdot \\frac st$.`, 'In this last product $\\frac st$ stays bounded, because it tends to the speed, and the other factor tends to 0. So the product tends to 0.', `What is left tends to $${p} \\cdot ${paren(u)} ${q < 0 ? '-' : '+'} ${Math.abs(q)} \\cdot ${paren(v)} = ${p * u + q * v}$.`], [
    'So the rates over the two paths add, because the tangent plane itself is a sum of two parts.', 'If the point stands still for a moment, then $s = 0$ and $E = 0$, and the last product is taken as 0.', 'Partial derivatives alone would not be enough. Without a tangent plane $\\frac Es$ need not tend to 0.']);
}]] } };


export const g41b = { n: 41, rungs: { 'what-sup-promises': [[1500, 110, (r) => {
  const k = pick(r, [1, 1, 2, 3, -1, -2]), c = int(r, k < 0 ? 0 : -5, 9), cuts = [-int(r, 1, 4)]; for (let i = 0; i < 3; i++) cuts.push(cuts[i] + int(r, 1, 4)); if (cuts[3] <= 0) return null;
  const f = (x) => k * x * x + c, ends = [0, 1, 2].map((i) => { const [a, b] = [cuts[i], cuts[i + 1]], v = [f(a), f(b), ...(a < 0 && b > 0 ? [f(0)] : [])]; return [b - a, Math.min(...v), Math.max(...v)]; }), tot = (j) => ends.reduce((s, e) => s + e[0] * e[j], 0), show = (j) => ends.map((e) => `${e[0]} \\cdot ${paren(e[j])}`).join(' + '), over = [0, 1, 2].find((i) => cuts[i] < 0 && cuts[i + 1] > 0);
  return { kind: 'nums', ask: `Cut $[${cuts[0]}, ${cuts[3]}]$ at $${cuts[1]}$ and $${cuts[2]}$. On each of the three pieces take the greatest lower bound of $f(x) = ${join(times(k, 'x^2'), c ? `${c}` : '')}$ as a height, and add up the rectangles. This is the lower sum. With the least upper bounds you get the upper sum. Find both.`, fields: [{ label: 'Lower', answer: tot(1) }, { label: 'Upper', answer: tot(2) }], steps: [
    over === undefined ? 'On every piece $f$ only goes one way, so both bounds are values at its ends.' : `On $[${cuts[over]}, ${cuts[over + 1]}]$ the ${k > 0 ? 'lowest' : 'highest'} value is $${c}$, at $x = 0$ inside the piece. All other bounds are values at the ends.`, `Lower: $${show(1)} = ${tot(1)}$.`, `Upper: $${show(2)} = ${tot(2)}$.`, 'These are called Darboux sums. Every lower sum is at most every upper sum, even with different cuts: cut at all the points of both, and compare piece by piece.', 'So the lower sums have a least upper bound, by completeness, and the upper sums have a greatest lower bound.', 'For a continuous $f$ thin pieces bring the two sums as close as you like. So the two bounds are one number: the integral.'] };
}]] } };

export default [g16, g28b, g33, g41b];
