// Chapter 41, third pass: the theorems that rest on completeness, each with its proof.
import { int, pick, round } from './lib.js';
import { orderQ } from './dk.js';

const N = (x) => round(x, 6), half = (a, b) => N((a + b) / 2);

export default { n: 41, rungs: {
  'closing-in': [
    [1550, 90, (r) => {
      const M = int(r, -500, 500), up = r() < 0.5, [rises, most, bound, sup, below, above, not] = up ? ['rises', 'above', 'upper bound', 'least upper bound', 'L - \\varepsilon', 'above', 'less'] : ['falls', 'below', 'lower bound', 'greatest lower bound', 'L + \\varepsilon', 'below', 'greater'];
      return orderQ(`A sequence $a_1, a_2, a_3, \\dots$ ${rises} and is never ${most} $${M}$. Then it has a limit.`, [
        `The set of all its terms is not empty, and $${M}$ is ${up ? 'an' : 'a'} ${bound} of it. By completeness it has a ${sup}. Call it $L$.`, `Take any $\\varepsilon > 0$. The number $${below}$ is ${not} than $L$, so it is not ${up ? 'an' : 'a'} ${bound}.`, `So at least one term, say $a_N$, lies ${above} $${below}$.`, `The sequence ${rises}, so every later term lies there too. And no term is ${most} $L$.`, 'So $|a_n - L| < \\varepsilon$ for every $n \\ge N$. That is what $a_n \\to L$ means.'], ['This is the Monotone Convergence Theorem. The limit is not found, it is named: it is the bound that completeness promises.', 'Two things meet here. Being the best bound gives one term close to $L$. Going one way only gives all the later ones.', `The theorem does not say that the limit is $${M}$. It only says that it is not beyond it.`]);
    }],
    [1850, 110, (r) => {
      const a = int(r, -40, 40), w = int(r, 1, 40), b = a + w, m = half(a, b);
      return orderQ(`All terms of a sequence $x_1, x_2, x_3, \\dots$ lie in $[${a}, ${b}]$. Then a part of the sequence closes in on some number $c$ of this interval.`, [
        `Cut the interval at its middle, $${m}$. At least one half holds $x_n$ for infinitely many $n$. Keep such a half.`, `Cut that half in the same way, and go on for ever. The $k$th interval kept has the length $\\frac{${w}}{2^k}$.`, 'These intervals lie one inside the other, and their lengths tend to 0. By completeness they have exactly one number $c$ in common.', 'Take any band round $c$, however thin. From some $k$ on the whole $k$th interval lies in it.', 'This interval holds $x_n$ for infinitely many $n$, and so does the band. So one can pick terms, later and later ones, that tend to $c$.'], ['This is the theorem of Bolzano and Weierstrass: every bounded sequence has a convergent part, called a subsequence.', 'Infinitely many things in two boxes: one box must hold infinitely many. That is all that is used at each cut.', 'Completeness is needed for the third line. Among the fractions alone $c$ could be missing.']);
    }],
  ],
  'without-completeness': [
    [1950, 120, (r) => {
      const a = int(r, -40, 40), b = a + int(r, 1, 40);
      return orderQ(`$f$ is continuous on $[${a}, ${b}]$. Then $f$ takes a largest value there.`, [
        'Suppose first that $f$ has no upper bound. Then for every $n$ there is a point $x_n$ of the interval with $f(x_n) > n$.', `By Bolzano and Weierstrass a part of these $x_n$ tends to a point $c$ of $[${a}, ${b}]$. By continuity their values tend to $f(c)$. But they grow for ever. So $f$ does have an upper bound.`, 'By completeness the values of $f$ then have a least upper bound $M$.', 'As $M - \\frac1n$ is not an upper bound, there is for every $n$ a point $y_n$ with $f(y_n) > M - \\frac1n$. Again a part of these tends to a point $d$ of the interval.', 'Along this part the values tend to $M$, and by continuity also to $f(d)$. So $f(d) = M$, and the largest value is taken at $d$.'], ['This is the Extreme Value Theorem. The same trick is used twice: first to see that the values are bounded, then to see that the bound is reached.', `The ends belong to the interval. That is why $c$ and $d$ cannot slip out of it.`, 'Continuity is used in both halves, to carry a limit of points over to a limit of values.']);
    }],
  ],
  'archimedes-nesting': [
    [1450, 80, (r) => {
      const p = pick(r, [0.001, 0.002, 0.003, 0.005, 0.01, 0.02, 0.04, 0.05]), B = pick(r, [10, 100, 1000]) * int(r, 11, 99);
      return orderQ(`Some multiple of ${p} is larger than ${B}.`, [
        `Suppose not. Then ${B} is an upper bound of the set of all multiples ${p}, ${N(2 * p)}, ${N(3 * p)}, and so on.`, 'By completeness this set has a least upper bound $L$.', `The number $L - ${p}$ is less than $L$, so it is not an upper bound. So some multiple $${p}n$ is larger than $L - ${p}$.`, `Add ${p} to both sides: $${p}(n + 1) > L$.`, 'But that is a multiple too, and it is larger than $L$, the bound for all of them. So the supposition was wrong.'], ['This is the Archimedean property: however small the step and however far the goal, enough steps get there.', 'It looks too plain to need a proof. But there are systems of numbers in which it is false, so it must come from completeness.', `Of course $n = ${Math.floor(N(B / p)) + 1}$ would do here. The proof shows that such an $n$ exists for every real step and every real goal.`]);
    }],
  ],
} };
