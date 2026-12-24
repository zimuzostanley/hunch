// Chapter 3, deeper: what the exponent law forces, the three faces of e, and the logarithm as an exponent and as an area.
import { fact, fr, int, nonzero, pick, ratio, round, shuffle } from './lib.js';
import { flawQ, join, orderQ, pickQ, times } from './dk.js';

export default {
  3: [
    { id: 'exponent-law', name: 'What the exponent law forces', lesson: 3, rungs: [
      [1150, 45, (r) => {
        const kind = int(r, 0, 3), c = int(r, 1, 20), d = int(r, 2, 9), b = pick(r, [2, 3]), half = r() < 0.3, x0 = int(r, 0, 6), h = pick(r, [1, 2, 5]);
        const f = [(x) => c + d * x, (x) => c + d * x * x, (x) => (half ? c * 16 * 0.5 ** x : c * b ** x), (x) => c + d * x ** 3][kind], v = [0, 1, 2, 3, 4].map(f), diff = v.slice(1).map((y, i) => y - v[i]);
        const names = ['Linear: each step adds the same amount', 'Quadratic: the amounts added go up by a fixed amount', 'Exponential: each step multiplies by the same factor', 'None of these three'];
        return pickQ(r, 'The table shows a quantity at equally spaced inputs. Which kind of rule fits every row?', names[kind], names,
          [`Subtract neighbours: the steps are $${diff.join(',\\ ')}$.`, kind === 0 ? 'They are all equal, so the rule adds a fixed amount per step.' : kind === 1 ? `They are not equal, but they go up by $${2 * d}$ each time, which is what a quadratic does.` : kind === 2 ? `They are not equal and do not go up evenly. Divide neighbours instead: every ratio is $${half ? '\\tfrac12' : b}$.` : `They are not equal, their own differences ($${diff.slice(1).map((y, i) => y - diff[i]).join(',\\ ')}$) are not equal, and the ratios of neighbouring values are not equal either.`,
            kind === 2 ? 'Equal steps in the input multiply the output by a fixed factor: that is the mark of an exponential.' : 'Equal ratios would have meant an exponential; equal differences a line; equal second differences a quadratic.'], { show: { table: { head: ['$x$', ...[0, 1, 2, 3, 4].map((i) => `${x0 + i * h}`)], rows: [['$f(x)$', ...v.map(String)]] } } });
      }],
      [1250, 70, (r) => {
        const B = pick(r, ['2', '3', '5', '10', 'e']), p = int(r, 2, 9), q = int(r, 1, 9), m = int(r, 1, 4), mx = times(m, 'x'), E = (s) => `${B}^{${s}}`, top = `${mx} + ${p}`, bot = `${mx} - ${q}`; if (p === q) return null;
        return flawQ(r, { claim: `$\\frac{${E(p)} \\cdot ${E(mx)}}{${E(bot)}} = ${E(p + q)}$ for every $x$.`,
          lines: [`The top is a product of powers of $${B}$, so the exponents add: $${E(p)} \\cdot ${E(mx)} = ${E(top)}$.`, `Dividing by $${E(bot)}$ subtracts its exponent: the result is $${E(`(${top}) - (${bot})`)}$.`, `$(${top}) - (${bot}) = ${p + q}$, so the fraction is $${E(p + q)}$, whatever $x$ is.`],
          faults: [
            { at: 0, line: `The top is a product of powers of $${B}$, so the exponents multiply: $${E(p)} \\cdot ${E(mx)} = ${E(times(p * m, 'x'))}$.`, then: [`Dividing by $${E(bot)}$ subtracts its exponent: the result is $${E(`${times(p * m, 'x')} - (${bot})`)}$.`, `$${times(p * m, 'x')} - (${bot}) = ${join(times(p * m - m, 'x'), q)}$, so the fraction is $${E(join(times(p * m - m, 'x'), q))}$.`], why: `Multiplying powers of one base adds the exponents; it is $(${E(p)})^{${mx}}$ that multiplies them`, fix: `The top is $${E(top)}$.` },
            { at: 1, line: `Dividing by $${E(bot)}$ divides the exponents: the result is $${E(`\\frac{${top}}{${bot}}`)}$.`, then: [`$\\frac{${top}}{${bot}}$ does not simplify, so the fraction depends on $x$.`], why: 'Dividing powers of one base subtracts the exponents, because $a^{u-v} \\cdot a^{v} = a^{u}$', fix: `The result is $${E(`(${top}) - (${bot})`)} = ${E(p + q)}$.` },
            { at: 2, line: `$(${top}) - (${bot}) = ${p - q}$, so the fraction is $${E(p - q)}$, whatever $x$ is.`, why: `Subtracting $${bot}$ takes away $${mx}$ and adds $${q}$`, fix: `$(${top}) - (${bot}) = ${p + q}$.` },
          ],
          decoys: ['The exponent law holds only for whole-number exponents', `A power of $${B}$ cannot be divided by another unless the exponents are equal`, 'The $x$ terms can be cancelled only when $x$ is positive', 'Exponents add only when the two powers are equal', 'A power with a letter in the exponent cannot be simplified until a value for that letter is given', 'Powers may be multiplied together only after each of them has been written as a whole number', 'A power can never be negative', 'The two bases have to be different'] });
      }],
      [1400, 60, (r) => {
        const u = int(r, 1, 9), v = int(r, 1, 9), p = int(r, -4, 6), g = 2 * int(r, 1, 4), q = p + g, m = p + g / 2; if (u === v) return null;
        return { kind: 'num', ask: `$f(x) = Ca^x$ for some positive constants $C$ and $a$. Given $f(${p}) = ${u * u}$ and $f(${q}) = ${v * v}$, find $f(${m})$.`, answer: u * v,
          steps: [`From $x = ${p}$ to $x = ${m}$ is the same step as from $${m}$ to $${q}$, and equal steps multiply an exponential by equal factors.`, `Call the factor $k$: $${u * u} \\cdot k \\cdot k = ${v * v}$, so $k = ${fr(v, u)}$.`, `$f(${m}) = ${u * u} \\times ${fr(v, u)} = ${u * v}$: the geometric mean of the two values, not their average $${fr(u * u + v * v, 2)}$. The curve lies below its chord.`] };
      }],
      [1500, 60, (r) => {
        const k = pick(r, [2, 3]), bs = shuffle(r, [2, 3, 5, 7, 10]).slice(0, 4), L = (b, n) => `$\\log_{${b}} ${n}$`, up = int(r, 1, 3), right = L(bs[0], bs[0] ** k + up);
        const wrongs = bs.slice(1).map((b) => L(b, b ** k - int(r, 1, 3)));
        return pickQ(r, `Without a calculator, which is the largest of ${[right, ...wrongs].sort().join(', ')}?`, right, wrongs,
          [`A logarithm is an exponent, so compare each with $${k}$: is the number above or below the base to the power $${k}$?`, `$${bs[0]}^{${k}} = ${bs[0] ** k}$, and ${right} asks for a little more than that, so it is just above $${k}$.`, `Each of the others asks for less than its base to the power $${k}$ ($${bs.slice(1).map((b) => `${b}^{${k}} = ${b ** k}$`).join(', $')}), so each is below $${k}$.`]);
      }],
    ] },
    { id: 'faces-of-e', name: 'Three faces of e', lesson: '3.1', rungs: [
      [1350, 60, (r) => {
        const a = int(r, 1, 12), b = int(r, 1, 12), c = int(r, 2, 7), kind = int(r, 0, 4), bn = times(b, 'n'), lim = '\\lim_{n \\to \\infty}';
        const [expr, n, d, why] = [
          [`\\left(1 + \\frac{${a}}{n}\\right)^{${bn}}`, a * b, 1, `Put $n = ${a}m$: $\\left(1 + \\frac{1}{m}\\right)^{${a * b}m}$, and $\\left(1 + \\frac1m\\right)^m \\to e$.`],
          [`\\left(1 - \\frac{${a}}{n}\\right)^{${bn}}`, -a * b, 1, `Put $n = -${a}m$: $\\left(1 + \\frac{1}{m}\\right)^{-${a * b}m}$, and $\\left(1 + \\frac1m\\right)^m \\to e$ as $m \\to -\\infty$ too.`],
          [`\\left(1 + \\frac{${a}}{${c}n}\\right)^{${bn}}`, a * b, c, `Each of the $${bn}$ periods pays $\\frac{${a}}{${c}n}$: a total rate of $${bn} \\times \\frac{${a}}{${c}n} = ${fr(a * b, c)}$, paid continuously in the limit.`],
          [`\\left(\\frac{n}{n + ${a}}\\right)^{${bn}}`, -a * b, 1, `It is the reciprocal of $\\left(1 + \\frac{${a}}{n}\\right)^{${bn}}$, which tends to $e^{${a * b}}$.`],
          [`\\left(\\frac{n + ${a}}{n - ${c}}\\right)^{${bn}}`, (a + c) * b, 1, `Divide top and bottom by $n$: $\\frac{(1 + ${a}/n)^{${bn}}}{(1 - ${c}/n)^{${bn}}} \\to \\frac{e^{${a * b}}}{e^{-${c * b}}}$.`],
        ][kind];
        return ratio(`$${lim} ${expr} = e^k$. Find $k$.`, n, d, ['Continuous compounding: $\\left(1 + \\frac{r}{n}\\right)^{n} \\to e^{r}$, because $n$ periods at rate $\\frac{r}{n}$ each make a total rate $r$.', why, `So $k = ${fr(n, d)}$.`]);
      }],
      [1500, 70, (r) => {
        const A = int(r, 2, 9), k = pick(r, [1, 2, 4, 5, 10, -1, -2, -4, -5]), p = int(r, -9, 9), x = p - 1 / k, f = `${A}e^{${times(k, 'x')}}`;
        return { kind: 'num', ask: `The tangent to $y = ${f}$ at the point where $x = ${p}$ is drawn. Where does it cross the $x$-axis? The slope of $e^{kx}$ is $k$ times its height.`, answer: round(x, 6), say: 'It crosses at x =',
          steps: [`At $x = ${p}$ the height is $H = ${A}e^{${k * p}}$ and the slope is $${times(k, 'H')}$: slope is proportional to height.`, `To fall from height $H$ to 0 along a line of slope $${times(k, 'H')}$, go back a distance $\\frac{H}{${times(k, 'H')}} = ${fr(1, k)}$.`, `So it crosses at $x = ${p} - ${k < 0 ? `(${fr(1, k)})` : fr(1, k)} = ${round(x, 6)}$. Neither the $${A}$ nor the point matters: every tangent reaches the axis the same distance from its point of contact.`] };
      }],
      [1650, 90, (r) => {
        const q = pick(r, [4, 5, 5, 6, 6, 7, 7, 8, 8]), lo = fact(q) + 1, hi = q * fact(q), T = q > 5 ? Math.round(int(r, lo, hi) / 10) * 10 : int(r, lo, hi); if (T < lo || T > hi) return null;
        return { kind: 'num', ask: `The series $e = \\sum_{n=0}^{\\infty} \\frac{1}{n!}$ is cut off after the term $\\frac{1}{q!}$. What is the smallest $q$ for which the error is below $\\frac{1}{${T}}$?`, answer: q,
          steps: ['The error is the tail $\\frac{1}{(q+1)!} + \\frac{1}{(q+2)!} + \\cdots$. It is more than its first term, $\\frac{1}{(q+1)!}$.', 'Each later term is less than $\\frac{1}{q+1}$ of the one before, so the tail is less than $\\frac{1}{q!}\\left(\\frac{1}{q+1} + \\frac{1}{(q+1)^2} + \\cdots\\right) = \\frac{1}{q \\cdot q!}$.', `With $q = ${q - 1}$ the error is more than $\\frac{1}{${q}!} = \\frac{1}{${fact(q)}}$, which is too big.`, `With $q = ${q}$ it is less than $\\frac{1}{${q} \\cdot ${q}!} = \\frac{1}{${hi}}$, which is small enough. So $q = ${q}$: the error is always close to the first term left out.`] };
      }],
      [1950, 150, (r) => {
        const q = int(r, 2, 400), m = Math.round(Math.E * q) + int(r, -2, 2);
        return orderQ(`$e \\ne \\frac{${m}}{${q}}$, using only $e = \\sum_{n=0}^{\\infty} \\frac{1}{n!}$.`, [
          `Suppose $e = \\frac{${m}}{${q}}$, and multiply the series by $${q}!$: $${q}!\\,e = \\sum_{n \\le ${q}} \\frac{${q}!}{n!} + R$, where $R = \\sum_{n > ${q}} \\frac{${q}!}{n!}$.`,
          `The left side is $${m} \\cdot ${q - 1}!$, an integer, and each $\\frac{${q}!}{n!}$ with $n \\le ${q}$ is an integer.`,
          'So $R$ is a difference of integers, and is itself an integer.',
          `But each term of $R$ is positive and less than $\\frac{1}{${q + 1}}$ of the one before it, so $0 < R < \\frac{1}{${q + 1}} + \\frac{1}{${q + 1}^2} + \\cdots = \\frac{1}{${q}}$.`,
          `No integer lies strictly between $0$ and $\\frac{1}{${q}}$. This contradiction shows $e \\ne \\frac{${m}}{${q}}$.`],
        ['A proof by contradiction starts from the supposition and multiplies by the one number that clears every early denominator.', 'First sort the pieces into integers and a leftover; only then can the leftover be called an integer.', `The punchline needs both facts about $R$: it is an integer, and it is trapped strictly between 0 and $\\frac{1}{${q}}$. The same argument works for every denominator, so $e$ is irrational.`]);
      }],
    ] },
    { id: 'log-as-exponent-and-area', name: 'Logarithms as exponents and as areas', lesson: '3.2', rungs: [
      [1350, 70, (r) => {
        const a = int(r, -2, 4), b = int(r, 0, 3), c = int(r, -1, 2), d = int(r, 0, 2), root = pick(r, [1, 1, 2, 3]), flip = r() < 0.4, N = round(2 ** a * 3 ** b * 5 ** c * 7 ** d, 6), val = (a * 0.301 + b * 0.477 + c * 0.699 + d * 0.845) / root * (flip ? -1 : 1);
        if (N < 0.02 || N > 20000 || [1, 2, 3, 7, 10].includes(N) || (c === 0 && d === 0 && root === 1) || Math.abs(a) + b + Math.abs(c) + d < 2) return null;
        const inside = flip ? `\\frac{1}{${N}}` : `${N}`, arg = root === 1 ? inside : root === 2 ? `\\sqrt{${inside}}` : `\\sqrt[3]{${inside}}`, parts = [[a, '0.301'], [b, '0.477'], [c, '0.699'], [d, '0.845']].filter(([k]) => k).map(([k, x]) => `${k === 1 ? '' : k === -1 ? '-' : `${k} \\times `}${x}`).join(' + ').replace(/\+ -/g, '- ');
        return { kind: 'num', ask: `A table of base-10 logarithms gives $\\log 2 = 0.301$, $\\log 3 = 0.477$ and $\\log 7 = 0.845$. Using only these, find $\\log ${arg}$ to 3 decimal places.`, answer: round(val, 4), near: 0.0021,
          steps: [`Factorise: $${N} = ${[[2, a], [3, b], [5, c], [7, d]].filter(([, k]) => k).map(([p, k]) => (k === 1 ? `${p}` : `${p}^{${k}}`)).join(' \\cdot ')}$.`, ...(c ? ['The table has no $\\log 5$, but $5 = \\frac{10}{2}$, so $\\log 5 = 1 - 0.301 = 0.699$.'] : []), `Logs turn products into sums and powers into multiples: $\\log ${N} = ${parts} = ${round(val * root * (flip ? -1 : 1), 3)}$.`, ...(root > 1 || flip ? [`${flip ? 'A reciprocal changes the sign' : ''}${flip && root > 1 ? ', and a' : root > 1 ? 'A' : ''}${root > 1 ? ` root divides the log by $${root}$` : ''}: $${round(val, 3)}$.`] : [])] };
      }],
      [1550, 70, (r) => {
        const a = int(r, 1, 9), b = a + int(r, 1, 9), c = int(r, 1, 20), x = (c * b) / a; if (c === a || Math.abs(x * 4 - Math.round(x * 4)) > 1e-9) return null;
        return { kind: 'num', ask: `The area under $y = \\frac{1}{t}$ from $t = ${a}$ to $t = ${b}$ equals the area under it from $t = ${c}$ to $t = x$. Find $x$.`, answer: x,
          steps: [`Stretch a region under $y = \\frac1t$ sideways by a factor $s$ and squash it down by the same $s$: its area is unchanged, and each point $(t, \\frac1t)$ lands on $(st, \\frac{1}{st})$, still on the curve.`, `So the area from $${a}$ to $${b}$ equals the area from $${a}s$ to $${b}s$ for every $s$: it depends only on the ratio of the ends, $${fr(b, a)}$.`, `Starting at $${c}$: $x = ${c} \\times ${fr(b, a)} = ${x}$. This is $\\ln ${b} - \\ln ${a} = \\ln x - \\ln ${c}$, the law that logs turn ratios into differences.`] };
      }],
    ] },
  ],
};
