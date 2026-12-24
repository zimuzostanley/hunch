// Chapter 28, third pass: why the limit laws and the squeeze hold for sequences, and the nth root of n.
import { fr, int, nonzero, pick } from './lib.js';
import { orderQ } from './dk.js';

const par = (x) => (x < 0 ? `(${x})` : `${x}`), tol = (n, d) => (d === 1 ? `${n}` : `\\frac{${n}}{${d}}`);

export default { n: 28, rungs: {
  'limit-game': [
    [1550, 90, (r) => {
      const A = int(r, -20, 20), B = nonzero(r, -20, 20), b = Math.abs(B);
      return orderQ(`If $a_n \\to ${A}$ and $b_n \\to ${B}$, then $a_nb_n \\to ${A * B}$.`, [
        `Split the error: $a_nb_n - ${par(A * B)} = a_n(b_n - ${par(B)}) + ${par(B)}(a_n - ${par(A)})$.`, 'The factor $a_n$ in front does no harm. A convergent sequence is bounded, so there is an $M > 0$ with $|a_n| \\le M$ for every $n$.', `By the triangle inequality the error is then at most $M|b_n - ${par(B)}| + ${b}|a_n - ${par(A)}|$.`,
        `Let $\\varepsilon > 0$. From some $N$ on, $|b_n - ${par(B)}| < \\frac{\\varepsilon}{2M}$ and $|a_n - ${par(A)}| < \\frac{\\varepsilon}{${2 * b}}$.`, 'From this $N$ on the error is less than $\\frac{\\varepsilon}{2} + \\frac{\\varepsilon}{2} = \\varepsilon$.'], ['This is the proof for functions once more. The only change: "for all $x$ close to $a$" has become "for all $n$ from some $N$ on".', 'That is why every limit law carries over from functions to sequences.', 'Each half of the error gets half of the tolerance.']);
    }],
    [1950, 120, (r) => {
      const k = int(r, 2, 900), n = 2 * k * k + 1;
      return orderQ(`$1 < \\sqrt[n]{n} < 1 + ${tol(1, k)}$ for every $n > ${n}$. (So $\\sqrt[n]{n} \\to 1$.)`, [
        'As $n > 1$, its $n$th root is above 1. Write $\\sqrt[n]{n} = 1 + h$ with $h > 0$.', 'Raise both sides to the power $n$: $n = (1 + h)^n$.', 'Multiply the right side out by the binomial theorem. All its terms are positive, and one of them is $\\frac{n(n-1)}{2}h^2$. So $n > \\frac{n(n-1)}{2}h^2$.', 'Divide by $n$ and solve for the square: $h^2 < \\frac{2}{n - 1}$.', `For $n > ${n}$ the right side is below $\\frac{2}{${2 * k * k}} = \\frac{1}{${k}^2}$. So $h < ${tol(1, k)}$.`], ['The number under the root grows, and the root of it is taken ever more often. The binomial theorem shows which side wins.', 'The trick is to give the unknown distance from 1 a name, and to trap it.', 'One term of the expansion is enough, because the others only help.']);
    }],
  ],
  'where-it-heads': [
    [1480, 75, (r) => {
      const a = int(r, 1, 12), b = int(r, 1, 12), c = int(r, 1, 9), w = pick(r, ['\\sin', '\\cos']), k = int(r, 1, 5), L = fr(a, c), K = (x) => (x === 1 ? '' : x), t = `${K(b)}${w} ${k === 1 ? 'n' : `${k}n`}`, bot = `${K(c)}n`;
      return orderQ(`$a_n = \\frac{${K(a)}n + ${t}}{${bot}}$ tends to $${L}$.`, [
        `Since $-1 \\le ${w} ${k === 1 ? 'n' : `${k}n`} \\le 1$, $a_n$ always lies between $\\frac{${K(a)}n - ${b}}{${bot}}$ and $\\frac{${K(a)}n + ${b}}{${bot}}$.`, `These two bounds are simple: both tend to $${L}$.`, `Take any $\\varepsilon > 0$. From some $N$ on, both bounds are therefore between $${L} - \\varepsilon$ and $${L} + \\varepsilon$.`, 'As $a_n$ lies between the bounds, it is in this band as well, for every $n \\ge N$.', `That is so for every $\\varepsilon$, however small. So $a_n \\to ${L}$.`], [`The wave never settles. But it is divided by $${bot}$, so its share gets smaller and smaller.`, 'This is the squeeze theorem for sequences. Nothing has to be known about the term in the middle except where it lies.']);
    }],
  ],
} };
