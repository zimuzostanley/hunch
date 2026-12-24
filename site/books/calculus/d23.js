// Chapter 23, deeper: moving a derivative from one factor to the other, and what it is good for.
import { fr, int, nonzero, nums, par, pick, plus, ratio, round, term } from './lib.js';
import { flawQ, orderQ, pickQ } from './dk.js';

const I = (a, b, f, v = 'x') => `\\int_{${a}}^{${b}} ${f}\\,d${v}`, K = (k) => (k === 1 ? '' : k === -1 ? '-' : `${k}`), N = (x) => round(x, 6), X = (m) => (m === 0 ? '' : m === 1 ? 'x' : `x^${m}`);


export default {
  23: [
    { id: 'move-the-derivative', name: 'Moving the derivative across', lesson: '23.1', rungs: [
      [1200, 50, (r) => {
        const m = int(r, 1, 7), k = int(r, 2, 9), a = int(r, 1, 12), co = K(a), t = int(r, 0, 3), g = t === 3 ? 'ln' : ['e', 'c', 's'][t], G = { e: `e^{${k}x}`, c: `\\cos ${k}x`, s: `\\sin ${k}x` }[g];
        if (g === 'ln') { const q = int(r, 2, 9); return pickQ(r, `Take $u = \\ln x$ and $dv = ${q}x^{${m}}\\,dx$. Then $\\int ${q}x^{${m}}\\ln x\\,dx = uv - \\int g\\,dx$. What is $g$?`, `$${fr(q, m + 1)}x^{${m}}$`, [`$${fr(q, m + 1)}x^{${m + 1}}$`, `$${q}x^{${m - 1}}$`.replace('x^{0}', ''), `$${fr(q, m + 1)}x^{${m + 1}}\\ln x$`], [`$du = \\frac{dx}{x}$ and $v = \\frac{${q}x^{${m + 1}}}{${m + 1}}$.`, `$v\\,du$ is $${fr(q, m + 1)}x^{${m + 1}} \\cdot \\frac1x\\,dx = ${fr(q, m + 1)}x^{${m}}\\,dx$. The logarithm is gone.`, 'A logarithm is worth differentiating: it turns into a power, which the other factor absorbs.']); }
        const bad = r() < 0.4, int1 = { e: `\\frac{e^{${k}x}}{${k}}`, c: `\\frac{\\sin ${k}x}{${k}}`, s: `-\\frac{\\cos ${k}x}{${k}}` }[g], V = { e: `e^{${k}x}`, c: `\\sin ${k}x`, s: `\\cos ${k}x` }[g], sv = g === 's' ? '-' : '', sd = g === 'c' ? '-' : '', D = { e: `e^{${k}x}`, c: `\\sin ${k}x`, s: `\\cos ${k}x` }[g];
        const c1 = (s) => s.replace(/^1$/, ''), good = `$${sv}${c1(fr(a * m, k))}${X(m - 1)}${V}$`, worse = `$${sd}${c1(fr(a * k, m + 1))}x^{${m + 1}}${D}$`, top = `${co}${X(m)}`;
        return pickQ(r, `Take $u = ${bad ? G : top}$ and $dv = ${bad ? top : G}\\,dx$. Then $\\int ${top}${G}\\,dx = uv - \\int g\\,dx$. What is $g$?`, bad ? worse : good, [bad ? good : worse, `$${bad ? sd : sv}${c1(fr(a * m, k))}x^{${m + 1}}${V}$`, `$${sv}${c1(`${a * m}`)}${X(m - 1)}${V}$`], [
          bad ? `$v = \\frac{${co}x^{${m + 1}}}{${m + 1}}$, and $du = ${sd}${k}${D}\\,dx$.` : `$v = ${int1}$, and $du = ${m > 1 ? `${a * m}${X(m - 1)}` : co}\\,dx$.`, `So $g = v\\,\\frac{du}{dx}$ is ${bad ? worse : good}.`,
          bad ? 'This is worse than the start: the power of $x$ has gone up. Swap the choice.' : m > 1 ? 'The power of $x$ has gone down by one. A few more rounds and it is gone.' : 'The factor $x$ has gone, and what is left is easy.']);
      }],
      [1450, 70, (r) => {
        const a = int(r, -4, 5), b = a + int(r, 1, 6), p = nonzero(r, -9, 9), q = nonzero(r, -9, 9), J = nonzero(r, -9, 9), m = pick(r, [1, 1, 2, 3, -1, -2]), c = pick(r, [0, 0, 1, 2, -1, -3]), L = plus(term(m, 'x'), term(c)), up = (m * b + c) * q, lo = (m * a + c) * p;
        return { kind: 'num', ask: `$f(${a}) = ${p}$, $f(${b}) = ${q}$ and $${I(a, b, 'f(x)')} = ${J}$. Find $${I(a, b, `${c ? `(${L})` : L}\\,f'(x)`)}$.`, answer: up - lo - m * J, steps: [
          `$f$ itself is unknown, but we know its values at the ends and its integral. So move the derivative off $f$: take $u = ${L}$ and $dv = f'(x)\\,dx$.`, `Then $du = ${m === 1 ? '' : m === -1 ? '-' : m}\\,dx$ and $v = f$.`, `The boundary term is $${par(m * b + c)} \\times ${par(q)} - ${par(m * a + c)} \\times ${par(p)} = ${up - lo}$.`, `Take away $${m} \\times ${par(J)}$: the answer is $${up - lo - m * J}$.`] };
      }],
      [1650, 100, (r) => {
        const p = int(r, 1, 18), q = int(r, 1, 18), E = `e^{${K(p)}x}`, S = `\\sin ${K(q)}x`, C = `\\cos ${K(q)}x`; if (p === q) return null; const f1 = fr(p, q), f2 = fr(p, q * q).replace(/^1$/, ''), f3 = fr(p * p, q * q), n = p * p + q * q, d = q * q - p * p, Q = (x) => (q === 1 ? x : `\\frac{1}{${q}}${x}`), fin = (s, D) => `${E}\\left(${fr(q, D)}${S} ${s} ${fr(p, D)}${C}\\right)`.replace(/\+ -/, '- ').replace(/- -/, '+ '), k1 = (s) => s.replace(/(^|[+-] )1(?=[Ke])/g, '$1');
        const L0 = k1(`Let $K = \\int ${E}${C}\\,dx$. With $u = ${E}$: $K = ${Q(`${E}${S}`)} - ${f1}\\int ${E}${S}\\,dx$.`), L1 = `Again with $u = ${E}$: $\\int ${E}${S}\\,dx = -${Q(`${E}${C}`)} + ${f1}K$.`, L2 = `Put this into the first line: $K = ${Q(`${E}${S}`)} + ${f2}${E}${C} - ${f3}K$.`, L3 = `Collect $K$ on the left and divide: $K = ${fin('+', n)}$.`;
        return flawQ(r, { claim: `An antiderivative of $${E}${C}$.`, lines: [L0, L1, L2, L3], decoys: ['The exponential must be $dv$, because it is easy to integrate', 'An integral may not be used as an unknown in an equation', 'Integration by parts may be used only once on the same integral', 'The first line should have a plus sign before the new integral', 'An exponential has no antiderivative', 'Cosine cannot be integrated twice'], faults: [
          { at: 1, line: `Again with $u = ${E}$: $\\int ${E}${S}\\,dx = ${Q(`${E}${C}`)} - ${f1}K$.`, then: [`Put this into the first line: $K = ${Q(`${E}${S}`)} - ${f2}${E}${C} + ${f3}K$.`, `Collect $K$ on the left and divide: $K = ${fin('-', d)}$.`], why: 'Sine was integrated with the wrong sign', fix: `$v = -\\frac{\\cos ${K(q)}x}{${q}}$, so both signs in that line change.` },
          { at: 2, line: `Put this into the first line: $K = ${Q(`${E}${S}`)} - ${f2}${E}${C} - ${f3}K$.`, then: [`Collect $K$ on the left and divide: $K = ${fin('-', n)}$.`], why: 'A minus sign in front of a bracket reached only one of its terms', fix: `$-${f1}$ times $-${Q(C)}$ is positive.` },
          { at: 3, line: `Collect $K$ on the left and divide: $K = ${fin('+', d)}$.`, then: [], why: 'Moving $K$ to the other side was done with the wrong sign', fix: `$K + ${f3}K = ${fr(n, q * q)}K$, so the bottom is $${n}$.` },
          { at: 3, all: [L0, `This time with $u = ${S}$: $\\int ${E}${S}\\,dx = ${p === 1 ? '' : `\\frac{1}{${p}}`}${E}${S} - ${fr(q, p)}K$.`, 'Put this into the first line. Everything cancels, and it says $K = K$.', `So $${E}${C}$ has no antiderivative made of ordinary functions.`], line: '', why: 'An equation that says nothing about $K$ proves nothing about $K$', fix: `The second round undid the first. Keep $u = ${E}$ both times, and $K$ comes back with a different factor.` }] });
      }],
      [1750, 90, (r) => {
        const a = int(r, -4, 4), b = a + int(r, 1, 6), F = [nonzero(r, -9, 9), nonzero(r, -9, 9)], D = [nonzero(r, -9, 9), nonzero(r, -9, 9)], c = pick(r, [0, 0, 1, 2, -1, -2, 3]), w = (x) => x + c, v = w(b) * D[1] - w(a) * D[0] - (F[1] - F[0]), W = plus('x', term(c));
        return { kind: 'num', ask: `$f(${a}) = ${F[0]}$, $f(${b}) = ${F[1]}$, $f'(${a}) = ${D[0]}$, $f'(${b}) = ${D[1]}$, and $f''$ is continuous. Find $${I(a, b, `${c ? `(${W})` : 'x'}\\,f''(x)`)}$.`, answer: v, steps: [
          `Take $u = ${W}$ and $dv = f''(x)\\,dx$, so $v = f'$.`, `The boundary term is $${par(w(b))} \\times ${par(D[1])} - ${par(w(a))} \\times ${par(D[0])} = ${w(b) * D[1] - w(a) * D[0]}$.`, `What is left is $${I(a, b, "f'(x)")} = ${F[1]} - ${par(F[0])} = ${F[1] - F[0]}$.`, `The answer is $${w(b) * D[1] - w(a) * D[0]} - ${par(F[1] - F[0])} = ${v}$. What $f$ does between the ends never matters.`] };
      }],
      [1900, 120, (r) => {
        const p = int(r, 1, 9), c = int(r, -5, 5), a = int(r, 0, 2), b = a + int(r, 1, 2), k = pick(r, [1, 2, 4]), f = (x) => k * x ** 3 + p * x + c, F = (x) => (k * x ** 4) / 4 + (p * x * x) / 2 + c * x, area = F(b) - F(a), v = b * f(b) - a * f(a) - area;
        return { kind: 'num', ask: `$f(x) = ${plus(term(k, 'x^3'), term(p, 'x'), term(c))}$ is increasing, and $g$ is its inverse. Find $${I(f(a), f(b), 'g(y)', 'y')}$.`, answer: N(v), steps: [
          'There is no simple formula for $g$, and none is needed. Put $y = f(x)$: then $g(y) = x$ and $dy = f\'(x)\\,dx$.', `The limits become $x = ${a}$ and $x = ${b}$, so the integral is $${I(a, b, "x f'(x)")}$.`, `By parts it is $${b} \\times ${par(f(b))} - ${a} \\times ${par(f(a))} - ${I(a, b, 'f(x)')} = ${b * f(b) - a * f(a)} - ${par(N(area))} = ${N(v)}$.`, 'In a picture: the area beside the curve and the area below it fill a rectangle with a smaller rectangle removed.'] };
      }],
    ] },
    { id: 'parts-machines', name: 'Tables, reductions and Wallis', lesson: 23, rungs: [
      [1500, 90, (r) => {
        const c = [nonzero(r, -3, 4), int(r, -5, 5), int(r, -6, 6), int(r, -9, 9)], sin = r() < 0.5, t = pick(r, [0, 1, 1, 2, -1]), [A3, B2, C1, D0] = c, P = (x) => A3 * x ** 3 + B2 * x * x + C1 * x + D0, P1 = (x) => 3 * A3 * x * x + 2 * B2 * x + C1, P2 = (x) => 6 * A3 * x + 2 * B2, P3 = 6 * A3, poly = plus(term(A3, 'x^3'), term(B2, 'x^2'), term(C1, 'x'), term(D0));
        const A = sin ? P1(t) - P3 : P(t) - P2(t), B = sin ? -(P(t) - P2(t)) : P1(t) - P3;
        return nums(`$\\int (${poly})\\${sin ? 'sin' : 'cos'} x\\,dx = A(x)\\sin x + B(x)\\cos x$ plus a constant, where $A$ and $B$ are polynomials. Find $A(${t})$ and $B(${t})$.`, [[`$A(${t})$`, A], [`$B(${t})$`, B]], [
          `Make a table. Differentiate the polynomial down to 0: $${plus(term(3 * A3, 'x^2'), term(2 * B2, 'x'), term(C1))}$, then $${plus(term(6 * A3, 'x'), term(2 * B2))}$, then $${P3}$.`, `Integrate $\\${sin ? 'sin' : 'cos'} x$ again and again: ${sin ? '$-\\cos x, -\\sin x, \\cos x, \\sin x$' : '$\\sin x, -\\cos x, -\\sin x, \\cos x$'}.`, 'Multiply along the diagonals with signs $+, -, +, -$. With $P$ for the polynomial:', sin ? "$A = P' - P'''$ and $B = -P + P''$." : "$A = P - P''$ and $B = P' - P'''$.", `At $x = ${t}$ these are $${A}$ and $${B}$.`]);
      }],
      [1650, 100, (r) => {
        const t = int(r, 0, 2), m = t ? 1 : int(r, 1, 6), k = int(r, 1, 9), c = int(r, 1, t ? 40 : 12);
        if (t === 0) { const top = m === 1 && k === 1 ? '\\pi^2' : `${m * m * k * k === 1 ? '' : m * m * k * k}\\pi^2`, v = 2 * c * m * m * k * (k % 2 ? 1 : -1); return ((ask, steps) => ({ kind: 'num', ask, answer: v, steps }))(`$${I(0, top, `${K(c)}\\sin ${m === 1 ? '\\sqrt{x}' : `\\frac{\\sqrt{x}}{${m}}`}`)} = K\\pi$. Find $K$.`, [`Clear the root first: $${m === 1 ? 'w = \\sqrt{x}' : `w = \\frac{\\sqrt x}{${m}}`}$, so $x = ${K(m * m)}w^2$ and $dx = ${2 * m * m}w\\,dw$. The limits become 0 and $${K(k)}\\pi$.`, `Now it is a product: $${2 * c * m * m}${I(0, `${K(k)}\\pi`, 'w \\sin w', 'w')}$.`, `By parts, $\\int w \\sin w\\,dw = \\sin w - w\\cos w$. At $${K(k)}\\pi$ this is $${k % 2 ? '' : '-'}${K(k)}\\pi$, and at 0 it is 0.`, `So $K = ${v}$.`]); }
        if (t === 1) { const b = int(r, 2, 9); return nums(`$${I(0, b * b, `${K(c * m)}e^{\\sqrt{x}}`)} = Ae^{${b}} + B$ with $A$ and $B$ whole numbers. Find them.`, [['A', 2 * c * m * (b - 1)], ['B', 2 * c * m]], [`Clear the root first: $w = \\sqrt x$, so $x = w^2$ and $dx = 2w\\,dw$. The limits become 0 and $${b}$.`, `Now it is a product: $${2 * c * m}${I(0, b, 'w e^w', 'w')}$.`, `By parts, $\\int we^w\\,dw = (w - 1)e^w$. This is $${b - 1}e^{${b}}$ at the top and $-1$ at the bottom.`, `So the value is $${2 * c * m}(${K(b - 1)}e^{${b}} + 1)$.`]); }
        const b = int(r, 2, 9), h = 2 * c; return nums(`$${I(0, `\\sqrt{${b}}`, `${K(h * m)}x^3 e^{x^2}`)} = Ae^{${b}} + B$ with $A$ and $B$ whole numbers. Find them.`, [['A', c * m * (b - 1)], ['B', c * m]], [`Put $w = x^2$, so $x\\,dx = \\frac12\\,dw$, and the other $x^2$ is $w$. The limits become 0 and $${b}$.`, `Now it is a product: $${c * m === 1 ? '' : c * m}${I(0, b, 'w e^w', 'w')}$.`, `By parts, $\\int we^w\\,dw = (w - 1)e^w$. This is $${K(b - 1)}e^{${b}}$ at the top and $-1$ at the bottom.`, `So $A = ${c * m * (b - 1)}$ and $B = ${c * m}$.`]);
      }],
    [1750, 110, (r) => {
        const n = int(r, 4, 40), m = int(r, 1, 40), M = K(m), end = `\\pi/${2 * m}`, s = (e) => `\\sin^{${e}} ${M}x`;
        return orderQ(`Let $W_k = ${I(0, end, `\\sin^k ${M}x`)}$. Then $W_{${n}} = \\frac{${n - 1}}{${n}}\\,W_{${n - 2}}$.`, [`Split off one sine: take $u = ${s(n - 1)}$ and $dv = \\sin ${M}x\\,dx$, so $v = -${m === 1 ? '' : `\\frac{1}{${m}}`}\\cos ${M}x$.`, `The boundary term $uv$ is 0 at both ends: the sine is 0 at $x = 0$, and the cosine is 0 at $x = ${end}$.`, `What is left is $${n - 1}${I(0, end, `${s(n - 2)}\\cos^2 ${M}x`)}$.`, `Replace $\\cos^2$ by $1 - \\sin^2$. This gives $W_{${n}} = ${n - 1}(W_{${n - 2}} - W_{${n}})$.`, `The unknown is on both sides. Collect it: $${n}W_{${n}} = ${n - 1}W_{${n - 2}}$, and divide.`], ['The integral comes back with a minus sign, and that is what lets us solve for it.', 'Even powers end at $W_0$, which contains $\\pi$. Odd powers end at $W_1$, which does not.']);
      }],
      [1900, 120, (r) => {
        const n = int(r, 6, 80), t = int(r, 0, 2), k = int(r, 1, 12), def = `Let $W_n = ${I(0, '\\pi/2', '\\sin^n x')}$.`;
        if (t < 2) return ratio(`${def} Then $${K(k)}W_{${n}}W_{${n - 1}} = K\\pi$. Find $K$.`, k, 2 * n, [`Do not work out either one. Use $W_m = \\frac{m-1}{m}W_{m-2}$, that is, $mW_m = (m - 1)W_{m-2}$.`, `Multiply by $W_{m-1}$: $mW_mW_{m-1} = (m-1)W_{m-1}W_{m-2}$. So the product $mW_mW_{m-1}$ is the same for every $m$.`, 'At $m = 1$ it is $1 \\cdot W_1W_0 = 1 \\cdot \\frac{\\pi}{2}$.', `So $W_{${n}}W_{${n - 1}} = \\frac{\\pi}{${2 * n}}$, and $K = ${fr(k, 2 * n)}$.`, 'Neighbours $W_n$ and $W_{n-1}$ are nearly equal, so each is close to $\\sqrt{\\frac{\\pi}{2n}}$.']);
        return ratio(`${def} Find $\\frac{${K(k)}W_{${n + 2}}W_{${n + 1}}}{W_{${n}}W_{${n - 1}}}$.`, k * n, n + 2, [`$W_{${n + 2}} = \\frac{${n + 1}}{${n + 2}}W_{${n}}$ and $W_{${n + 1}} = \\frac{${n}}{${n + 1}}W_{${n - 1}}$, by the reduction formula.`, `Everything cancels except $\\frac{${n + 1}}{${n + 2}} \\cdot \\frac{${n}}{${n + 1}} = \\frac{${n}}{${n + 2}}$.`, `So the value is $${fr(k * n, n + 2)}$.`]);
      }],
    ] },
  ],
};
