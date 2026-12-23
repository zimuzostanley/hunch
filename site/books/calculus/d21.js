// Chapter 21, deeper: when F(b) - F(a) may be trusted, equations with integrals in them, and the two proofs.
import { int, nonzero, off, par, pick, plus, round, shuffle, term } from './lib.js';
import { orderQ, pickQ } from './dk.js';

const K = (k) => (k === 1 ? '' : k === -1 ? '-' : `${k}`), I = (a, b, f, v = 'x') => `\\int_{${a}}^{${b}} ${f}\\,d${v}`;
const OK = ['Yes', 'No: the derivative of $F$ is not the integrand', 'No: the integrand blows up inside the interval', 'No: the integrand is fine, but $F$ jumps inside the interval'];

export default {
  21: [
    { id: 'trusting-ftc', name: 'When F(b) - F(a) can be trusted', lesson: 21, rungs: [
      [1200, 50, (r) => {
        const a = int(r, -5, 5), b = a + pick(r, [1, 2, 3, 4, 5, 6, -1, -2, -3]), p = int(r, -9, 9), I0 = nonzero(r, -9, 9), c = nonzero(r, -5, 5), ask = int(r, 0, 2);
        if (ask === 0) return { kind: 'num', ask: `$F' = f$ and $G' = f$ everywhere. $F(${a}) = ${p}$, $F(${b}) = ${p + I0}$ and $G(${a}) = ${c}$. What is $G(${b})$?`, answer: c + I0, steps: ['Both are running totals of the same rate, so both change by the same amount.', `$F$ changes by $${p + I0} - ${par(p)} = ${I0}$, which is the integral of $f$.`, `$G(${b}) = ${c} + ${par(I0)} = ${c + I0}$. $F$ and $G$ differ by a constant all the way.`] };
        if (ask === 1) return { kind: 'num', ask: `$F(${a}) = ${p}$ and $${I(b, a, "F'(x)")} = ${I0}$. Find $F(${b})$.`, answer: p - I0, steps: [`$${I(b, a, "F'(x)")} = F(${a}) - F(${b})$: upper end minus lower end, in the order written.`, `So $F(${b}) = ${p} - ${par(I0)} = ${p - I0}$.`] };
        return { kind: 'num', ask: `$F' = f$, $F(${a}) = ${p}$ and $${I(a, b, `(f(x) ${c < 0 ? '-' : '+'} ${Math.abs(c)})`)} = ${I0}$. Find $F(${b})$.`, answer: p + I0 - c * (b - a), steps: [`The constant contributes $${c} \\times (${b} - ${par(a)}) = ${c * (b - a)}$.`, `So $${I(a, b, 'f(x)')} = ${I0} - ${par(c * (b - a))} = ${I0 - c * (b - a)}$, the change in $F$.`, `$F(${b}) = ${p + I0 - c * (b - a)}$.`] };
      }],
      [1450, 70, (r) => {
        const c = int(r, -5, 5), out = r() < 0.4, w = int(r, 1, 5), v = int(r, 1, 5), g = int(r, 1, 4), [a, b] = out ? [c + g, c + g + w] : [c - w, c + v], k = int(r, 1, 7), n = pick(r, [2, 3, 4]), kind = int(r, 0, 4), s = int(r, 1, 6), u = off(c), t = int(r, 2, 6); let f, F, i;
        if (kind === 0) { f = `\\frac{${k * (n - 1)}}{${u}^${n}}`; F = `-\\frac{${k}}{${u}${n > 2 ? `^${n - 1}` : ''}}`; i = out ? 0 : 2; } else if (kind === 1) { f = `\\frac{${k}}{${c ? u.slice(1, -1) : 'x'}}`; F = `${K(k)}\\ln|${c ? u.slice(1, -1) : 'x'}|`; i = out ? 0 : 2; }
        else if (kind === 2) { f = `\\frac{${s}}{${s * s} + ${u}^2}`; const bad = r() < 0.65; F = bad ? `-\\arctan \\frac{${s}}{${c ? u.slice(1, -1) : 'x'}}` : `\\arctan \\frac{${c ? u.slice(1, -1) : 'x'}}{${s}}`; i = bad && !out ? 3 : 0; }
        else if (kind === 3) { const good = r() < 0.4; f = `e^{${t}x}`; F = good ? `\\frac{e^{${t}x}}{${t}}` : `${t}e^{${t}x}`; i = good ? 0 : 1; } else { const good = r() < 0.4; f = `\\cos(${plus(term(t, 'x'), term(c))})`; F = good ? `\\frac{\\sin(${plus(term(t, 'x'), term(c))})}{${t}}` : `-${t}\\sin(${plus(term(t, 'x'), term(c))})`; i = good ? 0 : 1; }
        return pickQ(r, `Someone works out $${I(a, b, f)}$ as $F(${b}) - F(${par(a)})$ with $F(x) = ${F}$. Is that right?`.replace(/F\(\((-\d+)\)\)/, 'F($1)'), OK[i], shuffle(r, OK), [
          kind > 2 ? (i ? 'Differentiate $F$: the inside factor appears once more instead of cancelling.' : 'Differentiating $F$ gives the integrand back, and the integrand is continuous everywhere.') : i === 0 ? `Differentiating $F$ gives the integrand. ${kind === 2 && F.includes('arctan \\frac{' + (c ? u.slice(1, -1) : 'x')) ? 'Both are continuous everywhere.' : `The one bad point, $${c}$, is outside $[${a}, ${b}]$.`}` : `At $x = ${c}$, inside the interval, ${i === 2 ? 'the integrand grows without limit.' : `$F$ jumps from $\\frac{\\pi}{2}$ to $-\\frac{\\pi}{2}$, although the integrand is quite ordinary there.`}`,
          i === 3 ? 'The proof needs $F$ to be continuous, so that all the small changes add up to the whole change. The jump was counted as if it were area.' : i === 2 ? 'The theorem needs a continuous integrand on the whole interval.' : 'The theorem asks for two things on the whole interval: a continuous integrand, and $F\' = f$ at every point.']);
      }],
      [1650, 90, (r) => {
        const c = int(r, -5, 5), v = c + pick(r, [1, 2, 3, 4, -1, -2, -3]), k = nonzero(r, -4, 4), m = int(r, -9, 9), cub = r() < 0.4, d = -(cub ? k * c ** 3 : k * c * c) - m * c, fv = (cub ? 3 * k * v * v : 2 * k * v) + m;
        return { kind: 'nums', ask: `$f$ is continuous, and $${I(c, 'x', 'f(t)', 't')} = ${plus(term(k, cub ? 'x^3' : 'x^2'), term(m, 'x'), 'd')}$ for every $x$. Find $d$ and $f(${v})$.`, fields: [{ label: '$d$', answer: d }, { label: `$f(${v})$`, answer: fv }], steps: [
          `Nothing has been added up yet when $x = ${c}$: the left side is 0 there.`, `So $${plus(term((cub ? k * c ** 3 : k * c * c)), term(m * c), 'd')} = 0$, which gives $d = ${d}$.`, `Differentiate both sides: $f(x) = ${plus(term(cub ? 3 * k : 2 * k, cub ? 'x^2' : 'x'), term(m))}$, so $f(${v}) = ${fv}$.`, 'Not every formula can be a running total from a given start. It must be 0 there.'] };
      }],
      [1800, 110, (r) => {
        const b = int(r, 1, 4), q = pick(r, [2, 3, -1, -2, 4, 0.5, -3]), p = nonzero(r, -9, 9), s = int(r, -6, 6), tt = r() < 0.5, x0 = int(r, 1, 5);
        // f(x) = p x + s + q J, J = integral 0..b of f (or t f)
        const [N, D] = tt ? [p * b ** 3 / 3 + (s * b * b) / 2, 1 - (q * b * b) / 2] : [(p * b * b) / 2 + s * b, 1 - q * b]; if (Math.abs(D) < 1e-9) return null; const J = N / D, y = p * x0 + s + q * J; if (Math.abs(y * 100 - Math.round(y * 100)) > 1e-7 || Math.abs(J * 100 - Math.round(J * 100)) > 1e-7) return null;
        const inn = tt ? 't f(t)' : 'f(t)', P = plus(term(p, 'x'), term(s)), Pt = plus(term(p, 't'), term(s));
        return { kind: 'num', ask: `$f(x) = ${P} ${q < 0 ? '-' : '+'} ${K(Math.abs(q))}${I(0, b, inn, 't')}$ for every $x$. Find $f(${x0})$.`, answer: round(y, 6), steps: [
          `The integral has fixed ends, so it is just a number. Call it $J$. Then $f(x) = ${P} ${q < 0 ? '-' : '+'} ${K(Math.abs(q))}J$.`, `Put this back into its own definition: $J = ${I(0, b, tt ? `t(${Pt} ${q < 0 ? '-' : '+'} ${K(Math.abs(q))}J)` : `(${Pt} ${q < 0 ? '-' : '+'} ${K(Math.abs(q))}J)`, 't')}$.`, `That is $J = ${round(N, 6)} ${1 - D < 0 ? '-' : '+'} ${K(round(Math.abs(1 - D), 6))}J$, so $J = ${round(J, 6)}$.`, `$f(${x0}) = ${p * x0 + s} ${q * J < 0 ? '-' : '+'} ${round(Math.abs(q * J), 6)} = ${round(y, 6)}$.`] };
      }],
    ] },
    { id: 'ftc-proofs', name: 'Why area undoes slope', lesson: '21.1', rungs: [
      [1500, 80, (r) => {
        const p = int(r, -4, 5), q = p + int(r, 1, 4), k = pick(r, [6, -6, 3, -3, 12, -12]), a = int(r, -3, 4), A = (x) => k * (x ** 3 / 3 - ((p + q) * x * x) / 2 + p * q * x), at = k > 0 ? p : q, v = A(at) - A(a); if (!Number.isInteger(round(v * 2, 6))) return null;
        return { kind: 'nums', ask: `$A(x) = ${I(a, 'x', `${k}${off(p, 't')}${off(q, 't')}`, 't')}$. At which $x$ does $A$ have its local maximum, and what is its value there?`, fields: [{ label: 'x', answer: at }, { label: 'Value', answer: round(v, 6) }], steps: [
          `No integration is needed for the first part: $A'(x) = ${k}${off(p)}${off(q)}$.`, `It changes from + to − at $x = ${at}$, so the maximum is there.`, `The value is the integral from $${a}$ to $${at}$, with $${plus(term(k / 3, 't^3'), term((-k * (p + q)) / 2, 't^2'), term(k * p * q, 't'))}$ as antiderivative.`, `This gives $${round(v, 6)}$${at === a ? ', since the interval has no width' : at < a ? '. The interval runs backwards here, which the subtraction takes care of by itself' : ''}.`] };
      }],
      [1650, 100, (r) => {
        const a = int(r, -9, 9), x = a + int(r, 1, 9), v = int(r, -9, 9), T = 'A';
        return orderQ(`$f$ is continuous, $${T}(x) = ${I(a, 'x', 'f(t)', 't')}$ and $f(${x}) = ${v}$. Then $\\frac{${T}(${x} + h) - ${T}(${x})}{h} \\to ${v}$ as $h \\to 0^+$.`, [`The total up to $${x} + h$, minus the total up to $${x}$, is the strip between: $${T}(${x} + h) - ${T}(${x}) = ${I(x, `${x} + h`, 'f(t)', 't')}$.`, `On $[${x}, ${x} + h]$ $f$ has a least value $m$ and a greatest value $M$, because it is continuous there.`, 'So the strip lies between two rectangles: its area is at least $mh$ and at most $Mh$.', `Divide by $h > 0$: the quotient lies between $m$ and $M$.`, `As $h \\to 0$ the points where $m$ and $M$ are reached close in on $${x}$, so by continuity both tend to $${v}$, and the quotient is squeezed to $${v}$.`], ['Continuity is used twice: to have a least and a greatest value, and to bring them together.', 'If $f$ jumped at this point, the running total would have a corner there.']);
      }],
      [1750, 110, (r) => {
        const a = int(r, -9, 9), b = a + int(r, 1, 9), p = int(r, -9, 9), q = p + nonzero(r, -9, 9);
        return orderQ(`$F' = f$ on $[${a}, ${b}]$, $f$ is continuous, $F(${a}) = ${p}$ and $F(${b}) = ${q}$. Then $${I(a, b, 'f(x)')} = ${q - p}$.`, [`Cut $[${a}, ${b}]$ at $x_0 < x_1 < \\dots < x_n$. The changes of $F$ on the pieces add up to $F(${b}) - F(${a}) = ${q - p}$, since every value in between cancels.`, `On each piece the Mean Value Theorem gives a point $c_k$ with $F(x_k) - F(x_{k-1}) = F'(c_k)(x_k - x_{k-1})$.`, `Since $F' = f$, this change is $f(c_k)(x_k - x_{k-1})$: a height of $f$ times a width.`, `So $\\sum f(c_k)(x_k - x_{k-1}) = ${q - p}$, a Riemann sum for $f$ that has the same value however fine the cuts are.`, `Let the pieces shrink. The sums tend to the integral, and they never change, so the integral is $${q - p}$.`], ['The Mean Value Theorem picks the sample points that make each sum exact.', 'Only the two ends survive. That is why a subtraction can replace a limit of sums.']);
      }],
    ] },
  ],
};
