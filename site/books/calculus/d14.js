// Chapter 14, deeper: how wrong the tangent line is, which way, and what can be promised in advance.
import { bare, clean, fr, int, nonzero, off, par, pick, plus, poly, round, term } from './lib.js';
import { orderQ, pickQ } from './dk.js';

const K = (k) => (k === 1 ? '' : k === -1 ? '-' : `${k}`), S = (x) => (x < 0 ? '-' : '+'), A = Math.abs, dec = (v, d) => A(v * 10 ** d - Math.round(v * 10 ** d)) < 1e-7, M = 0.01;

export default {
  14: [
    { id: 'how-wrong-is-the-line', name: 'How wrong a tangent line is', lesson: 14, rungs: [
      [1200, 45, (r) => {
        const k = int(r, 2, 9), n = int(r, 2, 6), a = int(r, 1, 6), h = pick(r, [0.1, 0.2, 0.3, -0.1, -0.2]);
        const [f, up, at, inc, why] = pick(r, [[`e^{${k}x}`, 1, a - 3, 1, `f''(x) = ${k * k}e^{${k}x} > 0`], [`e^{-${k}x}`, 1, a - 3, 0, `f''(x) = ${k * k}e^{-${k}x} > 0`], [`${k}\\ln x`, 0, a, 1, `f''(x) = -\\frac{${k}}{x^2} < 0`], [`${k}\\sqrt x`, 0, a, 1, `f''(x) = -\\frac{${k}}{4}x^{-3/2} < 0`], [`\\frac{${k}}{x}`, 1, a, 0, `f''(x) = \\frac{${2 * k}}{x^3} > 0`], [`-${k}x^{${2 * n}}`, 0, -a, 1, `f''(x) = -${k * 2 * n * (2 * n - 1)}x^{${2 * n - 2}} < 0`], [`${k} - \\frac{${n}}{x}`, 0, a, 1, `f''(x) = -\\frac{${2 * n}}{x^3} < 0`]]);
        const right = up ? 'Too small, because the graph bends upwards there' : 'Too large, because the graph bends downwards there';
        return pickQ(r, `The tangent line to $f(x) = ${f}$ at $x = ${at}$ is used to estimate $f(${round(at + h, 2)})$. Is the estimate too small or too large?`, right, [up ? 'Too large, because the graph bends upwards there' : 'Too small, because the graph bends downwards there', `Too ${h > 0 ? (inc ? 'small' : 'large') : inc ? 'large' : 'small'}, because $f$ is ${inc ? 'increasing' : 'decreasing'} there`, `Too ${h > 0 ? 'large' : 'small'}, because the step is ${h > 0 ? 'to the right' : 'to the left'}`], [
          `$${why}$ here, so the slope keeps ${up ? 'rising' : 'falling'} as $x$ grows and the graph lies ${up ? 'above' : 'below'} its tangents, on both sides of the point.`, 'The line already allows for rising or falling. Only the bending is left out, and the direction of the step does not matter.']);
      }],
      [1400, 60, (r) => {
        const k = pick(r, [2, 3, 4, 5, 10]), h = pick(r, [0.6, 0.12, 0.3, 0.06, 1.2, 0.4, 0.2, 0.8, 1, 2]), h2 = h / k, s = int(r, 1, 40), u = pick(r, [0.0001, 0.001, 0.00001]), e2 = s * u, e1 = e2 * k * k, back = r() < 0.4; if (!dec(h2, 3)) return null; const F = (x) => String(round(x, 7));
        if (back) return { kind: 'num', ask: `At a step of ${F(h)} from the point of contact, a tangent line is wrong by ${F(e1)}. About how small must the step be for the error to be ${F(e2)}?`, answer: round(h2, 4), near: h2 * 0.02, steps: [`For small steps the error is close to $\\frac12 f''(a)h^2$, a fixed number times $h^2$.`, `The error has to shrink by a factor of ${k * k}, so the step must shrink by $\\sqrt{${k * k}} = ${k}$.`, `$${F(h)} \\div ${k} = ${F(h2)}$.`] };
        return { kind: 'num', ask: `At a step of ${F(h)} from the point of contact, a tangent line is wrong by ${F(e1)}. About how wrong is it at a step of ${F(h2)}?`, answer: round(e2, 8), near: e2 * 0.02, steps: [`For small steps the error is close to $\\frac12 f''(a)h^2$, a fixed number times $h^2$.`, `The step is ${k} times smaller, so the error is about $${k}^2 = ${k * k}$ times smaller.`, `$${F(e1)} \\div ${k * k} = ${F(e2)}$.`, 'Any other line through the point would only do ' + k + ' times better.'] };
      }],
      [1550, 75, (r) => {
        const a = int(r, -5, 9), h = pick(r, [0.1, 0.2, 0.4, 0.5, 1, 2, -0.2, -0.1, -0.5, -1]), p = int(r, -20, 20), m = nonzero(r, -9, 9), lo = int(r, -6, 8), hi = lo + int(r, 1, 8), L = p + m * h, x = round(a + h, 2), v = [L + (lo * h * h) / 2, L + (hi * h * h) / 2]; if (v.some((q) => !dec(q, 3))) return null;
        return { kind: 'nums', ask: `You know $f(${a}) = ${p}$, $f'(${a}) = ${m}$, and that $f''$ stays between $${lo}$ and $${hi}$. Between which two numbers must $f(${x})$ lie?`, fields: [{ label: 'Lowest', answer: round(v[0], 4) }, { label: 'Highest', answer: round(v[1], 4) }], steps: [
          `The tangent line gives $${p} ${S(m * h)} ${A(round(m * h, 4))} = ${round(L, 4)}$.`, `The error is exactly $\\frac12 f''(c)h^2$ for some $c$ on the way, and $h^2 = ${round(h * h, 4)}$.`, `So the error lies between $\\frac12 \\times ${par(lo)} \\times ${round(h * h, 4)} = ${round((lo * h * h) / 2, 4)}$ and $\\frac12 \\times ${par(hi)} \\times ${round(h * h, 4)} = ${round((hi * h * h) / 2, 4)}$.`, `Add these to $${round(L, 4)}$. Both ends really can happen: a parabola with that constant $f''$ reaches each one.${h < 0 ? ' Stepping left makes no difference, because $h$ is squared.' : ''}`] };
      }],
      [1700, 90, (r) => {
        const a = int(r, -5, 6), h = 3 * pick(r, [0.1, 0.2, 0.5, 1, 2, -0.1, -0.2, -1, -2]), k = nonzero(r, -4, 4), b = int(r, -6, 6), c = int(r, -9, 9), E = (3 * a * k + b) * h * h + k * h ** 3, x = round(a + h, 2); if (3 * a * k + b === 0) return null;
        return { kind: 'nums', ask: `Let $f(x) = ${poly([k, b, c, 0])}$, with its tangent line at $x = ${a}$. At $x = ${x}$ the line is wrong by exactly $E = \\frac{f''(c)}{2}(${x} ${S(-a)} ${A(a)})^2$ for one number $c$. Find $c$ and $E$.`, fields: [{ label: '$c$', answer: round(a + h / 3, 4) }, { label: '$E$', answer: round(E, 6), near: Math.max(1e-6, A(E) * 0.002) }], steps: [
          `With $h = ${round(h, 2)}$, expand $f(${a} + h)$ and remove the value and the slope term: $E = ${term(3 * a * k + b, 'h^2')} ${S(k)} ${term(A(k), 'h^3')}$.`, `$\\frac{f''(c)}{2} = ${plus(term(3 * k, 'c'), term(b))}$ has to equal $${plus(term(3 * a * k + b), term(k, 'h'))}$.`, `So $c = ${a} + \\frac h3 = ${round(a + h / 3, 4)}$, and $E = ${round(E, 6)}$.`, 'For every cubic the point is one third of the way along. For other functions it is close to a third when the step is small.'] };
      }],
      [1900, 120, (r) => {
        const a = int(r, -5, 6), h = int(r, 1, 6), p = int(r, -9, 9), m = nonzero(r, -9, 9), K = int(r, 1, 12), b = a + h, u = off(a, 't') === 't' ? 't' : a > 0 ? `(t - ${a})` : a < 0 ? `(t + ${-a})` : 't', L = `${p} ${S(m)} ${A(m) === 1 ? '' : A(m)}${u}`, W = (s) => (a === 0 ? s : a > 0 ? `(${s} - ${a})` : `(${s} + ${-a})`);
        return orderQ(`If $f(${a}) = ${p}$, $f'(${a}) = ${m}$ and $|f''| \\le ${K}$ on $[${a}, ${b}]$, then $|f(${b}) - ${par(p + m * h)}| \\le ${round((K * h * h) / 2, 2)}$.`, [
          `Let $g(t) = f(t) - \\left(${L}\\right)$ and $s(t) = ${u}^2$. Both are 0 at $t = ${a}$.`, `So $\\frac{g(${b})}{s(${b})}$ is a ratio of total changes, and the Cauchy mean value theorem gives a $c_1$ in between with $\\frac{g(${b})}{s(${b})} = \\frac{g'(c_1)}{s'(c_1)}$.`, `That is $\\frac{f'(c_1) - f'(${a})}{2${W('c_1')}}$, half of an average rate of change of $f'$.`, `By the ordinary mean value theorem it equals $\\frac12 f''(c)$ for some $c$ between $${a}$ and $c_1$.`, `Since $s(${b}) = ${h * h}$ and $|f''(c)| \\le ${K}$, $|g(${b})| \\le \\frac12 \\cdot ${K} \\cdot ${h * h} = ${round((K * h * h) / 2, 2)}$.`], ['The error is compared with the square of the step, which is what it should look like.', 'Two uses of a mean value theorem, one for each derivative, bring $f$ down to $f\'\'$.']);
      }],
    ] },
    { id: 'differentials-at-work', name: 'Differentials forwards and backwards', lesson: 14, rungs: [
      [1200, 50, (r) => {
        const a = nonzero(r, -5, 5), b = int(r, -9, 9), p = int(r, -5, 6), h = pick(r, [0.1, 0.2, 0.5, 1, 2, -0.1, -0.5, -1, 0.3]), dy = (2 * a * p + b) * h, D = dy + a * h * h;
        return { kind: 'nums', ask: `Let $y = ${poly([a, b, 0])}$. At $x = ${p}$ take a step $dx = ${h}$. Find the rise of the tangent line, $dy$, and the rise of the curve, $\\Delta y$.`, fields: [{ label: '$dy$', answer: round(dy, 4) }, { label: '$\\Delta y$', answer: round(D, 4) }], steps: [
          `$dy = f'(${p})\\,dx = ${par(2 * a * p + b)} \\times ${par(h)} = ${round(dy, 4)}$.`, `$\\Delta y = f(${round(p + h, 2)}) - f(${p}) = ${round(D, 4)}$.`, `They differ by $${par(a)} \\times ${par(h)}^2 = ${round(a * h * h, 4)}$, the part that comes from bending.`, "$dx$ and $dy$ are ordinary numbers, and $\\frac{dy}{dx}$ is an honest fraction: the slope of the line. $\\frac{\\Delta y}{\\Delta x}$ only tends to it."] };
      }],
      [1500, 70, (r) => {
        const [a, b] = [pick(r, [2, 3, 4, 5, 0.5]), pick(r, [1, 2, 3, 4, 0.5, -1, -2, -3, -0.5])], u = pick(r, [0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.8, 1]), x = pick(r, [0.1, 0.2, 0.25, 0.3, 0.4, 0.5, 0.75, 1, 1.5, 2]), T = round(a * x + A(b) * u, 4), pw = (s, n) => (n === 0.5 ? `\\sqrt{${s}}` : n === 1 ? s : `${s}^{${n}}`), Q = b > 0 ? `k${pw('x', a)}${pw('y', b)}` : `\\frac{k${pw('x', a)}}{${pw('y', -b)}}`; if (!dec(T, 2)) return null;
        return { kind: 'num', ask: `$Q = ${Q}$, with $k$ exact. You can measure $y$ to within ${u}%. $Q$ is needed to within ${T}% whatever the signs of the errors. To within what percentage must you measure $x$?`, answer: x, unit: '%', steps: [
          `Take logs and then differentials: $\\frac{dQ}{Q} = ${a}\\frac{dx}{x} ${S(b)} ${A(b) === 1 ? '' : A(b)}\\frac{dy}{y}$.`, `In the worst case the two parts push the same way, so the sizes add: $${a}e + ${A(b)} \\times ${u} \\le ${T}$, with $e$ the error in $x$.`, `$e \\le \\frac{${T} - ${round(A(b) * u, 4)}}{${a}} = ${x}$.`, 'The power of each measurement says how much care it deserves.'] };
      }],
      [1700, 90, (r) => {
        const p = int(r, -9, 9), q = int(r, -9, 9), k = pick(r, [1, 2, 3, -1, -2]); if (p === q || p === -2 * q || q === -2 * p) return null; const b = p * q - 2 * p * p - 2 * q * q, c = (p - q) * (3 * p * p + b) - p ** 3 - b * p;
        return { kind: 'nums', ask: `Newton's step replaces $x$ by the point where the tangent at $x$ meets the axis. For $f(x) = ${K(k)}x^3 + bx + c$ the steps go from $${p}$ to $${q}$ and back to $${p}$, for ever. Find $b$ and $c$.`, fields: [{ label: '$b$', answer: k * b }, { label: '$c$', answer: k * c }], steps: [
          `The tangent at $${p}$ meets the axis at $${q}$, so it drops from $f(${p})$ to 0 there: $f(${p}) = ${par(p - q)}f'(${p})$. In the same way $f(${q}) = ${par(q - p)}f'(${q})$.`, `Written out: $${plus(term(k * p ** 3), term(p, 'b'), 'c')} = ${par(p - q)}(${plus(term(3 * k * p * p), 'b')})$ and $${plus(term(k * q ** 3), term(q, 'b'), 'c')} = ${par(q - p)}(${plus(term(3 * k * q * q), 'b')})$.`, `Subtract to remove $c$ and divide by $${p - q}$: this leaves $b = ${k * b}$. Then either equation gives $c = ${k * c}$.`,
          'The method can fail with nothing divided by zero and every step in order. It promises success only from close enough to a root.'] };
      }],
    ] },
    { id: 'line-versus-line', name: 'Why the tangent is the best line', lesson: '10.1', rungs: [
      [1300, 50, (r) => {
        const x0 = int(r, -6, 9), m = nonzero(r, -9, 9), d = pick(r, [0.1, 0.2, 0.25, 0.5, 1, 2, -0.1, -0.2, -0.5, -1, -2, 0.4, 1.5]), y = -m * d; if (!dec(y, 2)) return null; const x1 = round(x0 + d, 2);
        return { kind: 'num', ask: `$f(${x0}) = ${round(y, 3)}$, and the tangent to $f$ there meets the $x$-axis at $x = ${x1}$. Find $f'(${x0})$.`, answer: m, steps: [`From $(${x0}, ${round(y, 3)})$ to $(${x1}, 0)$ the tangent runs $${d}$ and rises $${round(-y, 3)}$.`, `Its slope is $\\frac{${round(-y, 3)}}{${d}} = ${m}$.`, `Read the other way round, this is Newton's step: to lose the height $f(x)$ along a slope $f'(x)$, move by $-\\frac{f(x)}{f'(x)}$.`] };
      }],
      [1700, 100, (r) => {
        const a = int(r, -9, 9), p = int(r, -9, 9), m = nonzero(r, -9, 9), T = `${p} ${S(m)} ${A(m) === 1 ? '' : A(m)}h`;
        return orderQ(`If the line of slope $${m}$ through $(${a}, ${p})$ misses $f(${a} + h)$ by $E(h)$, where $f(${a}) = ${p}$ and $\\frac{E(h)}{h} \\to 0$ as $h \\to 0$, then $f'(${a})$ exists and is $${m}$.`, [`By the definition of $E$, $f(${a} + h) = ${T} + E(h)$.`, `Subtract $f(${a}) = ${p}$ from both sides: $f(${a} + h) - f(${a}) = ${A(m) === 1 ? (m < 0 ? '-' : '') : m}h + E(h)$.`, `Divide by $h \\ne 0$: the difference quotient of $f$ at $${a}$ is $${m} + \\frac{E(h)}{h}$.`, `Let $h \\to 0$. The last term tends to 0 by assumption, so the quotient tends to $${m}$, which is what $f'(${a}) = ${m}$ means.`], ['So hugging a line this closely and having a derivative are the same thing.', 'It also shows there is only one such line: two slopes would both have to be the limit.']);
      }],
    ] },
  ],
};
