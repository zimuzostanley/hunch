// Chapter 9, third pass: what an infinite limit says, as a game with a height in place of a band.
import { int, num, pick, round } from './lib.js';
import { flawQ, orderQ, xm } from './dk.js';

const N = (x) => round(x, 6), sq = (a) => (a ? `(${xm(a)})^2` : 'x^2'), dist = (a) => (a < 0 ? `|x + ${-a}|` : a ? `|x - ${a}|` : '|x|');

export default { n: 9, lessons: { 'far-out-proofs': '9.2' }, rungs: {
  'far-out-proofs': [
    [1300, 50, (r) => {
      const a = int(r, -9, 9), d = pick(r, [0.01, 0.02, 0.05, 0.1, 0.2, 0.5]), H = pick(r, [100, 200, 300, 400, 500, 800, 1000, 2000, 5000, 10000]), p = int(r, 1, 2), c = N(H * d ** p); if (c > 60 || N(c * 100) % 1) return null;
      return num(`$f(x) = \\frac{${c}}{${p === 2 ? sq(a) : dist(a)}}$. Your opponent names the height ${H}. What is the largest $\\delta$ for which $0 < ${dist(a)} < \\delta$ makes sure that $f(x) > ${H}$?`, d, [
        `$f(x) > ${H}$ means $${p === 2 ? sq(a) : dist(a)} < \\frac{${c}}{${H}} = ${N(d ** p)}$.`, p === 2 ? `Take the root: $${dist(a)} < ${d}$.` : `So $\\delta = ${d}$.`, `For any height there is such a $\\delta$. That is all that $\\lim_{x \\to ${a}} f(x) = \\infty$ says: the graph can be kept above every height you name.`, 'At the point itself $f$ has no value. The sign $\\infty$ is not a number that $f$ reaches there.']);
    }],
    [1450, 75, (r) => {
      const a = int(r, -9, 9), c = int(r, 2, 40), k = int(r, 1, 30);
      return orderQ(`$\\lim_{x \\to ${a}} \\left(\\frac{${c}}{${sq(a)}} - ${k}\\right) = \\infty$`, [
        'Let any height $H > 0$ be given, however large.', `We want $\\frac{${c}}{${sq(a)}} > H + ${k}$. For $x \\ne ${a}$ that says $${sq(a)} < \\frac{${c}}{H + ${k}}$.`, `This suggests $\\delta = \\sqrt{\\frac{${c}}{H + ${k}}}$, which is a positive number.`, `Now take any $x$ with $0 < ${dist(a)} < \\delta$. Then $${sq(a)} < \\frac{${c}}{H + ${k}}$.`, 'So the function is above $H$ at every such $x$. As $H$ was any height, the claim is proved.'], ['An infinite limit is a game as well. The opponent names a height instead of a band.', 'You answer with a distance $\\delta$. It must keep the graph above that height all round the point.', 'The first lines find $\\delta$. The proof itself runs from $\\delta$ back to the height.']);
    }],
    [1600, 75, (r) => {
      const a = int(r, -9, 9), q = int(r, 1, 9), p = q + int(r, 1, 9), S = sq(a), f = (k) => `\\frac{${k}}{${S}}`, d = p - q;
      const L = [`As $x \\to ${a}$, $\\frac{1}{${S}}$ grows above every height.`, `So $${f(p)}$ and $${f(q)}$ do the same: both have the limit $\\infty$.`, `For $x \\ne ${a}$ the difference is $${f(d)}$.`, `This grows above every height too. So the limit is $\\infty$.`];
      return flawQ(r, { claim: `Find $\\lim_{x \\to ${a}} \\left(${f(p)} - ${f(q)}\\right)$.`, lines: L, sound: 0.2, decoys: ['A fraction has no limit where its bottom is 0', 'Multiplying by a number changes whether something is unbounded', `The function would have to be defined at $${a}$`, 'The two sides must be looked at one after the other'], faults: [
        { at: 2, line: 'The limit of a difference is the difference of the limits: $\\infty - \\infty = 0$.', then: ['So the limit is 0.'], why: 'The sign $\\infty$ is not a number, so the rule for differences does not apply', fix: `Subtract first: $${f(p)} - ${f(q)} = ${f(d)}$, which has no bound near $${a}$.` },
        { at: 0, line: `At $x = ${a}$ the function $\\frac{1}{${S}}$ has the value $\\infty$.`, then: [`So both parts are equal to $\\infty$ there.`, 'Their difference at that point is therefore 0, and this is the limit.'], why: `$\\infty$ is not a value: at $${a}$ the function has none`, fix: `The symbol only says what happens near $${a}$: every height is passed.` },
        { at: 3, line: `The top is ${d} and stays fixed. So the limit is ${d}.`, then: [], why: 'The bottom tends to 0, so the fraction has no bound', fix: `$${f(d)}$ is above any height $H$ as soon as $${S} < \\frac{${d}}{H}$.` }] });
    }],
  ],
} };
