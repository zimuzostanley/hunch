// Chapter 19, deeper: what a start leads to, rules that feed on their own output, and why the errors square.
import { bare, clean, fr, int, mul, nonzero, off, par, pick, plus, poly, round, shuffle, term } from './lib.js';
import { orderQ, pickQ } from './dk.js';

const K = (k) => (k === 1 ? '' : k === -1 ? '-' : `${k}`), S = (x) => (x < 0 ? '-' : '+'), A = Math.abs;
const SIDE = ['Between the root and the start', 'On the other side of the root', 'Farther from the root, on the same side', 'Exactly on the root'];
const FATE = ['It closes in quickly, with errors that square', 'It closes in, but by the same factor each time', 'It jumps between two numbers for ever', 'It fails at the first step, where the tangent is level', 'It gets farther and farther away'];
const WEB = ['It closes in from one side', 'It closes in, jumping from side to side', 'It moves away on one side', 'It moves away, jumping from side to side'];
/** f of degree 3 with f(p) = 0, slope m at p, and second coefficient c, multiplied out. */
const around = (p, m, c, d = 0) => mul([1, -p], [d, c - d * p, m - c * p].slice(d ? 0 : 1));

export default {
  19: [
    { id: 'newton-fate', name: 'Where a start leads', lesson: 19, rungs: [
      [1300, 45, (r) => {
        const kind = int(r, 0, 4), k = int(r, 2, 40), b = int(r, 5, 900), c = int(r, 1, 9); let f, root, x0, up, bend, D;
        if (kind === 0) { f = `x^2 - ${b}`; root = Math.sqrt(b); D = (x) => x - (x * x - b) / 2 / x; up = 1; bend = 1; } else if (kind === 1) { f = `e^{x} - ${b}`; root = Math.log(b); D = (x) => x - (Math.exp(x) - b) / Math.exp(x); up = 1; bend = 1; } else if (kind === 2) { f = `\\ln x - ${c}`; root = Math.exp(c); D = (x) => x - (Math.log(x) - c) * x; up = 1; bend = -1; } else if (kind === 3) { f = `\\frac{1}{x} - ${k}`; root = 1 / k; D = (x) => x * (2 - k * x); up = -1; bend = 1; } else { f = `${b} - x^3`; root = Math.cbrt(b); D = (x) => x - (b - x ** 3) / (-3 * x * x); up = -1; bend = -1; }
        x0 = round(root * pick(r, [0.6, 0.65, 0.7, 0.75, 0.8, 1.2, 1.25, 1.3, 1.4, 1.5]), kind === 3 ? 3 : 0); if (!(x0 > 0) || A(x0 - root) < root * 0.08) return null; const x1 = D(x0); if (!(x1 > 0)) return null; const same = (x1 - root) * (x0 - root) > 0, side = x0 > root ? 'right' : 'left';
        return pickQ(r, `Newton's method is used on $f(x) = ${f}$ from $x_0 = ${x0}$, which is to the ${side} of the root. Where is $x_1$? Think of the picture.`, SIDE[same ? 0 : 1], shuffle(r, SIDE), [
          `$f$ ${up > 0 ? 'rises' : 'falls'} and bends ${bend > 0 ? 'upwards, so every tangent lies below the graph' : 'downwards, so every tangent lies above the graph'}.`, `At $x_0$, on the ${side}, the graph is ${(x0 > root) === (up > 0) ? 'above' : 'below'} the axis.`, same ? 'So on the way to the root the tangent stays closer to the axis\' far side than the graph does not: it meets the axis before the root is reached.'.replace("stays closer to the axis' far side than the graph does not: it meets", 'is slower to cross than the graph: it meets') : 'So on the way to the root the tangent is slower to cross than the graph: it passes the root before it meets the axis.', 'After this first step the guesses stay on one side: the side where the tangent stops short.']);
      }],
      [1500, 60, (r) => {
        const kind = int(r, 0, 4), h = int(r, -9, 9), d = pick(r, [-1, 1]) * int(r, 1, 9), x0 = h + d, k = nonzero(r, -5, 5), u = off(h); let f, why;
        if (kind === 0) { const s = int(r, 1, 6); const L = 3 * s * s + int(r, 1, 9); f = plus(`${K(k)}${u}^3`, `${k * L}${u}`); why = ['The slope is never 0 and the bend is gentle, so nothing goes wrong.', `At the root $x = ${h}$ the slope is not 0, so each error is about a constant times the square of the one before, or smaller.`]; if (A(d) > 4) return null; }
        else if (kind === 1) { const m = int(r, 2, 6); f = `${K(k)}${u}^${m}`; why = [`Put $u = ${bare(h)}$. The rule becomes $u \\to u - \\frac{u}{${m}} = ${fr(m - 1, m)}u$.`, 'The slope is 0 at the root, so the squaring of errors is lost. Each step keeps the same fraction of the error.']; }
        else if (kind === 2) { f = pick(r, [`${K(k)}\\sqrt{|${bare(h)}|}`, `${K(k)}\\frac{${bare(h)}}{\\sqrt{|${bare(h)}|}}`]); why = [`Put $u = ${bare(h)}$. The slope is $\\frac{f}{2u}$, so the rule becomes $u \\to u - 2u = -u$.`, `From $${x0}$ it goes to $${h - d}$ and back again, for ever.`]; }
        else if (kind === 3) { const v = int(r, 1, 60); f = `${plus(`${K(A(k))}(${bare(x0)})^2`, term(-v))}`.replace('(x)^2', 'x^2'); why = [`$f'(x) = ${2 * A(k)}(${bare(x0)})$ is 0 at $x = ${x0}$.`, 'The tangent is level and never meets the axis, although $f$ has two roots.']; }
        else { const m = pick(r, [3, 5, 7]); f = `${K(k)}${u}^{1/${m}}`; why = [`Put $u = ${bare(h)}$. The rule becomes $u \\to u - ${m}u = -${m - 1}u$.`, `Each step lands on the other side, ${m - 1} times as far out. The slope at the root is infinite, not 0.`]; }
        return pickQ(r, `Newton's method is used on $f(x) = ${f}$, starting from $x_0 = ${x0}$. What happens?`, FATE[[0, 1, 2, 3, 4][kind]], shuffle(r, FATE).filter((z) => z !== FATE[kind]).slice(0, 3), why);
      }],
      [1650, 70, (r) => {
        const j = int(r, -2, 3), e = int(r, Math.max(1, j + 1), 6), n = int(r, 2, 5), m = 2 ** n * (e - j) + j, kt = `${10 ** j}`; if (m > 400) return null;
        if (r() < 0.65) { const T = int(r, 8, 200), pw = (i) => 2 ** i * (e - j) + j; let N = 0; while (pw(N) <= T) N++; if (N < 2) return null; return { kind: 'num', ask: `Near a simple root $r$, Newton's method obeys $e_{n+1} \\approx ${kt}\\,e_n^2$, where $e_n = |x_n - r|$, and $e_0 = 10^{-${e}}$. What is the fewest steps that bring the error below $10^{-${T}}$?`, answer: N, steps: [
          `Multiply both sides by $${kt}$: with $E_n = ${kt}\\,e_n$ the rule is just $E_{n+1} \\approx E_n^2$, and $E_0 = 10^{${j - e}}$.`, `So $E_n = 10^{-${e - j === 1 ? '' : `${e - j} \\cdot `}2^n}$, and $e_n = E_n \\div ${kt}$.`, `After ${N - 1} step${N === 2 ? '' : 's'} the error is $10^{-${pw(N - 1)}}$, and after ${N} it is $10^{-${pw(N)}}$.`, `Each step doubles the number of correct digits, so even a tiny target takes few steps.`] }; }
        return { kind: 'num', ask: `Near a simple root $r$, Newton's method obeys $e_{n+1} \\approx ${kt}\\,e_n^2$, where $e_n = |x_n - r|$. If $e_0 = 10^{-${e}}$, then $e_{${n}} \\approx 10^{-m}$. Find $m$.`, answer: m, steps: [
          `Multiply both sides by $${kt}$: with $E_n = ${kt}\\,e_n$ the rule is just $E_{n+1} \\approx E_n^2$.`, `$E_0 = 10^{${j - e}}$. Squaring doubles the power of 10, so $E_{${n}} = 10^{${(j - e) * 2 ** n}}$ after ${n} steps.`, `$e_{${n}} = \\frac{E_{${n}}}{${kt}} = 10^{${-m}}$, so $m = ${m}$.`, `The start is close enough once $E_0 < 1$. That is what "close enough" means.`] };
      }],
      [1850, 110, (r) => {
        const h = int(r, -9, 9), k = pick(r, [1, 2, 3, -1, -2]), s = int(r, 1, 9), five = r() < 0.4, b = five ? 9 * s ** 4 : 5 * s * s, p = five ? 5 : 3; if (five && s > 4) return null;
        return { kind: 'num', ask: `Newton's method on $f(x) = ${plus(`${K(k)}${off(h)}^${p}`, `${-k * b}${off(h)}`)}$ leads to the root $x = ${h}$ from every start closer to it than a distance $d$. From a start at distance exactly $d$ it jumps to and fro for ever. Find $d$.`, answer: s, steps: [
          `Put $u = ${bare(h)}$. Then $f$ is an odd function of $u$, so to and fro means that $u$ is sent to $-u$.`, `The step takes $u$ to $u - \\frac{f}{f'}$. This is $-u$ when $f = 2uf'$.`, `$u^${p} - ${b}u = 2u(${p}u^${p - 1} - ${b})$ gives $${2 * p - 1}u^${p - 1} = ${b}$, so $u = \\pm ${s}$.`, `Closer in, each step lands nearer. Farther out, it lands farther away, towards the places where the tangent is level. So the edge is at $d = ${s}$.`] };
      }],
    ] },
    { id: 'feeding-back', name: 'Rules fed with their own output', lesson: 19.1, rungs: [
      [1350, 50, (r) => {
        const p = int(r, -4, 4), m = pick(r, [0.2, 0.5, 0.8, -0.2, -0.5, -0.8, 1.5, 2, 3, -1.5, -2, -3, 0.9, -0.9, 1.2, -1.2]), c = pick(r, [0.1, -0.1, 0.2, -0.2, 0.5, 1, -1]), g = [c, m - 2 * c * p, p - m * p + c * p * p].map((x) => round(x, 4)), i = A(m) < 1 ? (m > 0 ? 0 : 1) : m > 0 ? 2 : 3;
        return pickQ(r, `$x = ${p}$ is a fixed point of $g(x) = ${plus(term(g[0], 'x^2'), term(g[1], 'x'), term(g[2]))}$. You start very close to it and repeat $x_{n+1} = g(x_n)$. What happens?`, WEB[i], shuffle(r, WEB), [`$g'(x) = ${plus(term(round(2 * c, 4), 'x'), term(g[1]))}$, so $g'(${p}) = ${m}$.`, `Close to the fixed point each step multiplies the error by about $${m}$.`, `Its size is ${A(m) < 1 ? 'less' : 'more'} than 1, so the errors ${A(m) < 1 ? 'shrink' : 'grow'}. It is ${m > 0 ? 'positive, so the side stays the same' : 'negative, so the side changes every time'}.`]);
      }],
      [1500, 60, (r) => {
        const kind = pick(r, [0, 0, 1, 1, 1, 1, 1, 2, 3]), a = int(r, 2, kind === 2 ? 25 : 30), n = int(r, 2, 4), v = kind === 0 ? a ** n : a; if (v > 9000 || (kind === 2 && !clean(1, a))) return null;
        const [g, ans, eq] = [() => [`\\frac{1}{${n}}\\left(${K(n - 1)}x + \\frac{${v}}{x${n > 2 ? `^${n - 1}` : ''}}\\right)`, a, [`Multiply by $${n}$: $${n}x = ${K(n - 1)}x + \\frac{${v}}{x${n > 2 ? `^${n - 1}` : ''}}$, so $x^${n} = ${v}$.`, `The positive answer is $${a}$. This is Newton's method on $x^${n} - ${v}$.`]], () => { const q = int(r, 1, 99), p = int(r, 1, 9), w = p + int(r, 1, 9); return [`\\frac{${K(p)}x + ${q * (w - p)}}{${w}}`, q, [`$${w}x = ${K(p)}x + ${q * (w - p)}$, so $${K(w - p)}x = ${q * (w - p)}$ and $x = ${q}$.`, `Each step multiplies the distance to $${q}$ by $${fr(p, w)}$. It closes in from any start, but the errors never square.`]]; }, () => [`x(2 - ${a}x)`, 1 / a, [`$x = 2x - ${a}x^2$ gives $x = 0$ or $${a}x = 1$.`, `So the positive answer is $\\frac{1}{${a}} = ${1 / a}$. This is Newton's method on $\\frac1x - ${a}$: it divides without dividing.`]], () => { const s = a * a; return [`\\frac{x(x^2 + ${3 * s})}{3x^2 + ${s}}`, a, [`$3x^2 + ${s} = x^2 + ${3 * s}$, so $x^2 = ${s}$ and $x = ${a}$.`, `The slope of the rule is 0 there, so the errors shrink very fast.`]]; }][kind]();
        return { kind: 'num', ask: `The rule $x_{n+1} = ${g.replace(/x/g, 'x_n')}$ is repeated from a positive start, and the numbers settle down. What positive number do they settle on?`, answer: ans, steps: ['If they settle on $x$, then the rule must leave $x$ unchanged. Solve for that.', ...eq] };
      }],
      [1650, 80, (r) => {
        const p = int(r, -5, 5), m = pick(r, [2, 4, 5, 8, 10, -2, -4, -5, -8, -10, 20, 25]), c = int(r, -4, 4), F = around(p, m, c, pick(r, [0, 1, 1]));
        return { kind: 'num', ask: `$x = ${p}$ is a root of $f(x) = ${poly(F)}$. For which number $c$ do the steps $x_{n+1} = x_n - c\\,f(x_n)$ close in on it fastest, once near?`, answer: 1 / m, near: 0.0005, steps: [
          `The rule is $g(x) = x - c f(x)$, and $g'(${p}) = 1 - c f'(${p})$ is the factor by which each step multiplies a small error.`, `$f'(x) = ${poly(F.slice(0, -1).map((a, i) => a * (F.length - 1 - i)))}$, so $f'(${p}) = ${m}$.`, `The factor is 0 when $c = \\frac{1}{${m}} = ${1 / m}$. Then the errors square.`, "Newton's method puts $\\frac{1}{f'(x_n)}$ in place of $c$, so it gets this right at every root without knowing it in advance."] };
      }],
      [1800, 110, (r) => {
        const q = int(r, -9, 9), M = int(r, 1, 12), m = int(r, 1, 9), up = (n) => fr(n, 1);
        void up; return orderQ(`$f(${q}) = 0$, and near $${q}$ we have $|f''| \\le ${M}$ and $|f'| \\ge ${m}$. Then Newton's method satisfies $|x_{n+1} ${S(-q)} ${A(q)}| \\le ${fr(M, 2 * m)}\\,|x_n ${S(-q)} ${A(q)}|^2$.`.replaceAll(' + 0|', '|').replaceAll(' - 0|', '|'), [
          `The tangent at $x_n$, with its error: $f(${q}) = f(x_n) + f'(x_n)(${q} - x_n) + \\frac12 f''(c)(${q} - x_n)^2$ for some $c$ in between.`, `The left side is 0. Divide by $f'(x_n)$, which is not 0: $0 = \\frac{f(x_n)}{f'(x_n)} + (${q} - x_n) + \\frac{f''(c)}{2f'(x_n)}(${q} - x_n)^2$.`, `By the rule for $x_{n+1}$, the first two terms together are $${q} - x_{n+1}$.`, `So $x_{n+1} - ${par(q)} = \\frac{f''(c)}{2f'(x_n)}(x_n - ${par(q)})^2$.`, `The size of the fraction is at most $\\frac{${M}}{2 \\cdot ${m}}$, which gives the claim.`], ['The error of a tangent line is about the square of the step. Newton\'s method inherits that square.', 'At a double root $f\'$ is 0, so no such bound from below exists and the argument cannot start.']);
      }],
    ] },
  ],
};
