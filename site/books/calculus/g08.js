// Chapter 8, third pass: a limit or a tolerance passed through a chain of two functions.
import { fr, int, nonzero, nums, pick, plus, round, term } from './lib.js';
import { flawQ, orderQ, pickQ, xm } from './dk.js';

const K = (k) => (k === 1 ? '' : k === -1 ? '-' : `${k}`), N = (x) => round(x, 6), sq = (a) => (a ? `(${xm(a)})^2` : 'x^2');

export default { n: 8, skills: [
  { id: 'through-a-chain', name: 'Limits through a chain', lesson: '8.2', rungs: [
    [1250, 50, (r) => {
      const a = int(r, -6, 6), b = nonzero(r, -9, 9), k = int(r, 1, 6), T = int(r, 0, 2), F = pick(r, ['floor', 'floor', 'abs', 'sq']), g = T === 0 ? plus(term(k, 'x'), term(b - k * a)) : plus(term(b), `${T === 1 ? '+' : '-'}${K(k)}${sq(a)}`).replace(/\+\+/, '+').replace(/\+-/, '-');
      const f = { floor: '\\lfloor u \\rfloor', abs: '|u|', sq: 'u^2' }[F], fb = { floor: b, abs: Math.abs(b), sq: b * b }[F], L = (x) => `It is $${x}$`, none = 'It does not exist', ans = F !== 'floor' || T === 1 ? L(fb) : T === 2 ? L(b - 1) : none, how = [`$g$ is on both sides of $${b}$ near $${a}$`, `$g$ stays above $${b}$ or equal to it`, `$g$ stays below $${b}$ as long as $x \\ne ${a}$`][T];
      return pickQ(r, `$g(x) = ${g}$ tends to $${b}$ as $x \\to ${a}$. Let $f(u) = ${f}$${F === 'floor' ? ', the largest whole number that is not above $u$' : ''}. What is $\\lim_{x \\to ${a}} f(g(x))$?`, ans, [L(fb), L(b - 1), none, L(b + 1), L(-b)], F === 'floor' ? [
        `A limit may be moved inside $f$ if $f$ is continuous at the place $g$ tends to. Here $f$ jumps at $${b}$: just below it the value is $${b - 1}$, from there on $${b}$.`, `So it matters how $g$ comes in. Here ${how}.`, T === 0 ? `So $f(g(x))$ is $${b - 1}$ on one side of $x = ${a}$ and $${b}$ on the other. There is no single limit.` : `So $f(g(x)) = ${T === 1 ? b : b - 1}$ for all $x \\ne ${a}$ close to $${a}$, and that is the limit.${T === 2 ? ` It is not $f(${b}) = ${b}$.` : ''}`] : [
        `$f$ is continuous at $${b}$: near values of $u$ give near values of $f(u)$.`, `So the limit may be moved inside: $\\lim f(g(x)) = f(\\lim g(x)) = f(${b}) = ${fb}$.`, 'How $g$ comes in, from above, from below or from both sides, does not matter then.']);
    }],
    [1400, 65, (r) => {
      const m = pick(r, [2, 3, 4, 5, 6, 8, 10]), k = pick(r, [2, 3, 4, 5, 6, 8, 10]), d = pick(r, [0.01, 0.02, 0.03, 0.05, 0.1, 0.2, 0.25]), e = N(m * k * d), a = int(r, -9, 9), b = int(r, -9, 9);
      return nums(`Near $u = ${b}$ all you know is $|f(u) - f(${b})| \\le ${m}|${xm(b, 'u')}|$. Near $x = ${a}$ all you know is $|${xm(b, 'g(x)')}| \\le ${k}|${xm(a)}|$. The value $f(g(x))$ must be less than ${e} from $f(${b})$. How far may $u$ be from $${b}$, and how far may $x$ be from $${a}$, for this to be certain?`, [['$u$ less than', N(e / m)], ['$x$ less than', d]], [
        `Start at the end of the chain. $${m}|u - b| < ${e}$ is certain when $|u - b| < ${N(e / m)}$.`, `That number is now the tolerance for $g$, because $u = g(x)$.`, `$${k}|x - a| < ${N(e / m)}$ is certain when $|x - a| < ${d}$.`, 'The tolerance is handed back along the chain, from the last function to the first. That is the whole proof that a chain of continuous functions is continuous.']);
    }],
    [1600, 90, (r) => {
      const a = int(r, -5, 5), k = int(r, 1, 6), T = int(r, 0, 3), c = int(r, 1, 30), g = plus(term(k, 'x^2'), term(c)), b = k * a * a + c, [F, U] = [[`\\sqrt{${g}}`, '\\sqrt u'], [`\\sin(${g})`, '\\sin u'], [`e^{${g}}`, 'e^u'], [`\\ln(${g})`, '\\ln u']][T];
      return orderQ(`$h(x) = ${F}$ is continuous at $x = ${a}$. (Known: $f(u) = ${U}$ is continuous at $${b}$, and $g(x) = ${g}$ at $${a}$, with $g(${a}) = ${b}$.)`, [
        `Let $\\varepsilon > 0$ be given. We want $|h(x) - h(${a})| < \\varepsilon$ for all $x$ close enough to $${a}$.`, `$f$ is continuous at $${b}$. So this $\\varepsilon$ has an $\\eta > 0$: if $|u - ${b}| < \\eta$, then $|f(u) - f(${b})| < \\varepsilon$.`,
        `Now use $\\eta$ as the tolerance for $g$. There is a $\\delta > 0$ such that $|x - ${a < 0 ? `(${a})` : a}| < \\delta$ gives $|g(x) - ${b}| < \\eta$.`, `Take any $x$ within this $\\delta$ of $${a}$, and put $u = g(x)$. Then $|u - ${b}| < \\eta$.`, `By the choice of $\\eta$ this gives $|f(g(x)) - f(${b})| < \\varepsilon$, which is what we want.`], ['$\\varepsilon$ is passed back through $f$ and becomes $\\eta$. Then $\\eta$ is passed back through $g$ and becomes $\\delta$.', 'The order matters: $\\eta$ must be known before $g$ can be asked for a $\\delta$.', 'Because of this law, every formula built from continuous functions is continuous wherever it makes sense.']);
    }],
    [1750, 80, (r) => {
      const a = int(r, -6, 6), b = int(r, -9, 9), c = int(r, -9, 9), d = int(r, -9, 9), T = int(r, 0, 2), k = int(r, 1, 7); if (c === d) return null;
      const f = `f(u) = \\begin{cases} ${c} & u \\ne ${b} \\\\ ${d} & u = ${b} \\end{cases}`, g = T === 0 ? `${b}` : plus(term(b), `${K(k)}${sq(a)}`), claim = `$${f}$ and $g(x) = ${g}$. Find $\\lim_{x \\to ${a}} f(g(x))$.`, one = `As $x \\to ${a}$, $g(x) \\to ${b}$.`, two = `As $u \\to ${b}$, $f(u) \\to ${c}$, since only $u \\ne ${b}$ counts for a limit.`;
      const good = T === 0 ? [one, two, `But $g(x)$ is equal to $${b}$ for every $x$, so $f(g(x)) = ${d}$ for every $x$.`, `So the limit is $${d}$, not $${c}$.`] : [one, two, `For $x \\ne ${a}$ the square is positive, so $g(x)$ is never equal to $${b}$ there.`, `So $f(g(x)) = ${c}$ for every $x \\ne ${a}$, and the limit is $${c}$.`];
      const fault = T === 0 ? { at: 2, line: `Put the two together: as $x \\to ${a}$, $f(g(x)) \\to ${c}$.`, then: [`So the limit is $${c}$.`], why: `$g(x)$ takes the value $${b}$ itself, and there $f$ jumps away from its limit`, fix: `Here $g(x) = ${b}$ always, so $f(g(x)) = f(${b}) = ${d}$. Two limits may be joined only if $f$ is continuous at $${b}$, or if $g$ stays off $${b}$.` } : { at: 2, line: `$g(${a}) = ${b}$, so $f(g(x))$ tends to $f(${b}) = ${d}$.`, then: [`So the limit is $${d}$.`], why: `$f$ is not continuous at $${b}$, so its value there is not its limit there`, fix: `For $x \\ne ${a}$, $g(x) \\ne ${b}$. So $f(g(x)) = ${c}$ all round $${a}$.` };
      return flawQ(r, { claim, lines: good, sound: 0.3, decoys: ['A limit of a chain can never exist when one of its functions has a jump', `The inner function $g$ gets near $${b}$ but does not tend to it`, 'A function that is given by two separate rules has no limit where they meet', 'The limit of the outer function must be taken before that of the inner one', 'Two limits may not be taken one after the other', 'The limit has to be taken from the right only'], faults: T === 0 ? [fault] : [fault, { at: 1, line: `As $u \\to ${b}$, $f(u) \\to ${d}$, because $f(${b}) = ${d}$.`, then: [`So $f(g(x)) \\to ${d}$ as $x \\to ${a}$.`, `The limit is $${d}$.`], why: 'A limit does not look at the value at the point itself', fix: `Near $${b}$, but not at it, $f$ is always $${c}$. So $f(u) \\to ${c}$.` }] });
    }],
  ] },
], rungs: {
  'extremes-attained': [
    [1750, 75, (r) => {
      const a = int(r, -9, 9), b = a + int(r, 1, 9), c = int(r, 1, 9), k = int(r, -9, 9), p = a + int(r, 1, 2 * (b - a) - 1) / 2, T = int(r, 0, 2), kk = k ? (k < 0 ? ` - ${-k}` : ` + ${k}`) : '';
      const [f, where, w] = [[`\\frac{${c}}{${xm(a)}}${kk}`, `$${a} < x \\le ${b}$`, 0], [`${K(c)}x^2${kk}`, `$x \\ge ${a}$`, 1], [`\\frac{${c}}{(${xm(p)})^2}${kk}$ for $x \\ne ${p}$, $f(${p}) = ${k}`, `$${a} \\le x \\le ${b}$`, 2]][T], A = [`They close in on $${T === 0 ? a : T === 2 ? p : b}$, which is not in the interval`, 'No part of them has to close in on any number', `They close in on $${T === 2 ? p : a}$, but $f$ is not continuous there`, 'They close in on two different numbers at once'];
      return pickQ(r, `$f(x) = ${f}$, on ${where}. Try the proof that $f$ is bounded above: "If not, there are $x_n$ in the interval with $f(x_n) > n$. Part of them closes in on a point $c$ of it, and $f(c)$ is their limit." Where does it break down?`, A[w], A.filter((_, i) => i !== w), [
        'The proof uses three things: the interval has two ends, it contains them, and $f$ is continuous on all of it.', [`Large values occur only near $x = ${a}$, so the $x_n$ close in on $${a}$. But $${a}$ itself is left out, and $f$ has no value there.`, 'The interval has no right end. So the $x_n$ can run away for ever, and nothing holds a part of them together.', `Large values occur only near $x = ${p}$. This point is in the interval, but $f$ jumps there: $f(x_n)$ does not tend to $f(${p})$.`][w], 'On a closed interval with two ends and for a continuous function nothing breaks: that is the Extreme Value Theorem.']);
    }],
  ],
} };
void fr;
