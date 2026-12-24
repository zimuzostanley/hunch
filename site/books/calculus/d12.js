// Chapter 12, deeper: exponentials, logs, sines and their inverses: slopes read as facts about growth and rotation.
import { clean, fr, int, nonzero, par, pick, plus, poly, red, round, term } from './lib.js';
import { flawQ, orderQ, pickQ } from './dk.js';

const K = (k) => (k === 1 ? '' : k === -1 ? '-' : `${k}`), pw = (s, n) => (n === 1 ? s : `${s}^{${n}}`), S = (x) => (x < 0 ? '-' : '+'), A = Math.abs;

export default {
  12: [
    { id: 'growth-and-slope', name: 'Slopes of exponentials and logs', lesson: '12.1', rungs: [
      [1200, 45, (r) => {
        const a = int(r, 2, 9), b = int(r, 2, 9), c = int(r, 2, 9), k = int(r, 1, 7), m = nonzero(r, -7, 7), P = `${k * a}${pw('x', a - 1)}`, X = (q) => `${K(m)}${q}`.replace(/^(-?\d+)(\d+\^)/, '$1 \\cdot $2'), J = (s, t) => `$${s} ${t.startsWith('-') ? `- ${t.slice(1)}` : `+ ${t}`}$`, E = `${b}^x`;
        return pickQ(r, `Which is the derivative of ${J(`${K(k)}x^{${a}}`, X(E)).slice(0, -1)} + e^{${c}}$?`, J(P, X(`${E} \\ln ${b}`)), [J(P, X(`x \\cdot ${pw(`${b}`, 'x-1')}`)), J(P, X(E)), `${J(P, X(`${E} \\ln ${b}`)).slice(0, -1)} + ${c}${pw('e', c - 1)}$`, `${J(P, X(`${E} \\ln ${b}`)).slice(0, -1)} + e^{${c}}$`, J(`${K(k)}x^{${a}} \\ln ${a}`, X(`${E} \\ln ${b}`))], [
          `Sort the terms by what moves. $x^{${a}}$ has a moving base, so the power rule applies: $${P}$.`, `$${E}$ has a moving exponent. Since $${E} = e^{x \\ln ${b}}$, the chain rule gives $${E} \\ln ${b}$.`, `$e^{${c}}$ does not move at all, so it gives 0.`]);
      }],
      [1400, 50, (r) => {
        const d = pick(r, [0.5, 0.25, 0.2, 0.1, 2, 4, 5, 10, -0.5, -0.25, -0.2, -2, -4, -5]), p = int(r, -6, 6), C = nonzero(r, -9, 9), q = round(p - d, 2);
        return { kind: 'num', ask: `The tangent to $y = ${K(C)}e^{kx}$ at $x = ${p}$ crosses the $x$-axis at $x = ${q}$. Find $k$.`, answer: round(1 / d, 4), steps: [
          `The slope at any point is $k$ times the height there, whatever the number $${C}$ in front.`, `From the point of contact, a line with slope $k \\times$ height reaches the axis after going back a distance $\\frac{\\text{height}}{\\text{slope}} = \\frac1k$.`, `Here it goes back $${p} - ${par(q)} = ${d}$, so $k = \\frac{1}{${d}} = ${round(1 / d, 4)}$.`, 'The distance is the same at every point of the curve. No other kind of curve does this.'] };
      }],
      [1500, 60, (r) => {
        const e = [nonzero(r, -4, 5), nonzero(r, -4, 5), nonzero(r, -5, 4)], g = [0, 0, 0].map(() => nonzero(r, -8, 9)), half = r() < 0.4, E = [half ? 0.5 : e[0], e[1], e[2]]; if (half && g[0] % 2) return null; const N = ['A', 'B', 'C'], up = N.filter((_, i) => E[i] > 0), dn = N.filter((_, i) => E[i] < 0); if (!up.length || !dn.length) return null;
        const f = (n) => { const v = A(E[N.indexOf(n)]); return v === 0.5 ? `\\sqrt{${n}}` : pw(n, v); }, tot = E.reduce((s, x, i) => s + x * g[i], 0), say = g.map((v, i) => `$${N[i]}$ is ${v > 0 ? 'growing' : 'shrinking'} at ${A(v)}%`);
        return { kind: 'num', ask: `Let $Q = \\frac{${up.map(f).join('')}}{${dn.map(f).join('')}}$. At this instant ${say[0]} a year, ${say[1]} and ${say[2]}. At what percentage a year is $Q$ growing? Use a minus sign if it is shrinking.`, answer: round(tot, 4), steps: [
          `Take logs: $\\ln Q$ is a sum of multiples of $\\ln A$, $\\ln B$ and $\\ln C$, with multipliers $${E.join(', ')}$.`, `The derivative of $\\ln Q$ is $\\frac{Q'}{Q}$, the growth rate as a share of the size. So the percentages add with the same multipliers.`, `$${E.map((x, i) => `${par(x)} \\times ${par(g[i])}`).join(' + ')} = ${round(tot, 4)}$.`, 'The sizes of $A$, $B$ and $C$ were never needed. These are rates at an instant; over a whole year the products of the changes matter too.'] };
      }],
      [1650, 80, (r) => {
        const a = nonzero(r, -6, 6), m = pick(r, [2, 3, 4, 5, 0.5, -1, -2, 10, 0.25]), b = nonzero(r, -8, 8), kind = int(r, 0, 2);
        const [t, v, w] = [[`xg(x)`, a + b / m, `$h'(x) = g(x) + xg'(x)$`], ['g(x)^2', (2 * a) / m, "$h'(x) = 2g(x)g'(x)$"], ['\\frac{x}{g(x)}', (a - b / m) / (a * a), "$h'(x) = \\frac{g(x) - xg'(x)}{g(x)^2}$"]][kind]; if (A(v * 100 - Math.round(v * 100)) > 1e-7) return null;
        return { kind: 'num', ask: `$f$ has an inverse, $g$. You know $f(${a}) = ${b}$ and $f'(${a}) = ${m}$. Let $h(x) = ${t}$. Find $h'(${b})$.`, answer: round(v, 4), steps: [
          `Reading $f$ backwards, $g(${b}) = ${a}$.`, `The graph of $g$ is the graph of $f$ mirrored in $y = x$, which swaps rise and run. So $g'(${b}) = \\frac{1}{f'(${a})} = \\frac{1}{${m}}$. The slope is read at $${a}$, not at $${b}$.`, `${w}, which at $${b}$ is $${round(v, 4)}$.`, 'The same reasoning gives the slope of $\\ln x$: where $e^x$ has height and slope $x$, its mirror has slope $\\frac1x$.'] };
      }],
      [1900, 110, (r) => {
        const n = int(r, 2, 12), a = pick(r, [1, 2, 3, 4, 5, 6, 8, 10]), d = nonzero(r, -15, 15); if (!clean(a + n * d, n * a) || !clean(n * d, a)) return null; const L = `${K(a)}\\ln x`, [nr, ar] = red(n, a), F = ar === 1 ? `${K(nr)}c` : `\\tfrac{${K(nr)}c}{${ar}}`;
        return { kind: 'nums', ask: `For one value of $c$ the curve $y = cx^{${n}} ${S(d)} ${A(d)}$ touches $y = ${L}$ without crossing it. Find $\\ln x$ at the point of contact, and $\\ln\\left(${F}\\right)$.`, fields: [{ label: '$\\ln x$', answer: round((a + n * d) / (n * a), 6), near: 0.002 }, { label: `$\\ln\\left(${F}\\right)$`, answer: round(-1 - (n * d) / a, 6), near: 0.002 }], steps: [
          `At the contact the heights agree and the slopes agree: $cx^{${n}} ${S(d)} ${A(d)} = ${L}$ and $${n}c${pw('x', n - 1)} = \\frac{${a}}{x}$.`, `Multiply the slope equation by $x$: $${n}cx^{${n}} = ${a}$, so $cx^{${n}} = ${fr(a, n)}$ whatever $c$ is.`, `Put that in the first: $${L} = ${fr(a, n)} ${S(d)} ${A(d)}$, so $\\ln x = ${fr(a + n * d, n * a)}$.`, `Take logs of $${F}x^{${n}} = 1$: the log asked for is $-${n}\\ln x = ${fr(-(a + n * d), a)}$.`, 'Two conditions, two unknowns. The product $cx^n$ is the thing to aim for, not $c$ or $x$ alone.'] };
      }],
    ] },
    { id: 'round-the-circle', name: 'Derivatives of sine and cosine', lesson: 12, rungs: [
      [1250, 45, (r) => {
        const [a, b] = [nonzero(r, -9, 9), nonzero(r, -9, 9)], k = pick(r, [1, 1, 1, -1]), n = int(r, 9, 400), m = n % 4, X = k === 1 ? 'x' : '(-x)', s = [b, a * k, -b, -a * k][m];
        return { kind: 'num', ask: `Let $f(x) = ${plus(term(a, `\\sin ${X}`), term(b, `\\cos ${X}`))}$. Find $f^{(${n})}(0)$, the ${n}${n % 10 === 1 && n % 100 !== 11 ? 'st' : n % 10 === 2 && n % 100 !== 12 ? 'nd' : n % 10 === 3 && n % 100 !== 13 ? 'rd' : 'th'} derivative at 0.`, answer: s, steps: [
          `${k === 1 ? '' : `First, $f(x) = ${plus(term(-a, '\\sin x'), term(b, '\\cos x'))}$. `}Sine becomes cosine, then minus sine, then minus cosine, then sine again. Four derivatives change nothing.`, `$${n} = 4 \\times ${Math.floor(n / 4)}${m ? ` + ${m}` : ''}$. ${m ? `Only ${m} step${m === 1 ? "" : "s"} of the cycle count${m === 1 ? "s" : ""}` : "The cycle has come round exactly"}.`, `At 0 only the cosine is left, and its number is $${s}$.`] };
      }],
    [1650, 100, (r) => {
        const a = nonzero(r, -4, 4), b = int(r, 1, 5), [P, Q] = [nonzero(r, -6, 6), nonzero(r, -6, 6)], C = a * P + b * Q, D = a * Q - b * P, e = `e^{${K(a)}x}`, cs = `\\cos ${K(b)}x`, sn = `\\sin ${K(b)}x`, n2 = a * a + b * b;
        return { kind: 'nums', ask: `Find $A$ and $B$ so that $${e}(A${cs} + B${sn})$ has derivative $${e}(${plus(term(C, cs), term(D, sn))})$.`, fields: [{ label: '$A$', answer: P }, { label: '$B$', answer: Q }], steps: [
          `By the product rule the derivative is $${e}\\left[(${plus(term(a, 'A'), term(b, 'B'))})${cs} + (${plus(term(a, 'B'), term(-b, 'A'))})${sn}\\right]$.`, `Match the two parts: $${plus(term(a, 'A'), term(b, 'B'))} = ${C}$ and $${plus(term(a, 'B'), term(-b, 'A'))} = ${D}$.`, `Solve: $A = \\frac{${a} \\cdot ${par(C)} - ${b} \\cdot ${par(D)}}{${n2}} = ${P}$ and $B = \\frac{${b} \\cdot ${par(C)} + ${par(a)} \\cdot ${par(D)}}{${n2}} = ${Q}$.`, 'Differentiating never leaves this family of functions, so running it backwards is only algebra. That is how such integrals are done.'] };
      }],
      [1700, 90, (r) => {
        const kind = pick(r, [0, 0, 0, 0, 0, 1, 2]), decoys = ['Both sides of an equation cannot be differentiated', 'The derivative of an inverse function has no formula', 'Logs may not be used, because the function might be 0 somewhere', 'The rule holds only for whole-number exponents', 'A power has no derivative', 'Both sides should be squared first'];
        if (kind === 0) { const m = nonzero(r, -6, 6), n = int(r, -9, 9), L = poly([m, n]), W = n ? `(${L})` : L, a = (s) => `Take logs: $\\ln y = ${s}$.`, b = (s) => `Differentiate both sides: $\\frac{y'}{y} = ${s}$.`, c = (s) => `So $y' = ${s}$.`, R = `${K(m)}\\ln x + \\frac{${L}}{x}`;
          return flawQ(r, { claim: `The derivative of $y = x^{${L}}$ for $x > 0$`, lines: [a(`${W}\\ln x`), b(R), c(`x^{${L}}\\left(${R}\\right)`)], sound: 0.15, decoys, faults: [
            { at: 0, all: [`The power rule brings the exponent down in front.`, `It also lowers the exponent by 1, to $${poly([m, n - 1])}$.`, c(`${W}x^{${poly([m, n - 1])}}`)], why: 'That rule needs an exponent that does not change with $x$', fix: `Take logs instead: $y' = x^{${L}}\\left(${R}\\right)$. The rule used here gives only the second part, the share that comes from the moving base.` },
            { at: 1, line: b(`\\frac{${m}}{x}`), then: [c(`\\frac{${m}x^{${L}}}{x}`)], why: 'A product has been differentiated factor by factor', fix: `The product rule gives $${R}$.` },
            { at: 2, line: c(R), why: 'The left side is not $y\'$ alone', fix: `Multiply by $y$: $y' = x^{${L}}\\left(${R}\\right)$.` }] }); }
        if (kind === 1) { const k = int(r, 2, 20), a = (s) => `Let $y$ be that angle, so $\\cos y = ${k}x$ with ${s}.`, b = (s) => `Differentiate both sides: $${s}$.`, d = (s) => `There $\\sin y \\ge 0$, so $\\sin y = \\sqrt{1 - ${s}}$.`, e = (s) => `So $y' = ${s}$.`, a0 = a('$0 \\le y \\le \\pi$');
          return flawQ(r, { claim: `The derivative of $y = \\arccos(${k}x)$`, lines: [a0, b(`-\\sin y \\cdot y' = ${k}`), d(`${k * k}x^2`), e(`-\\frac{${k}}{\\sqrt{1 - ${k * k}x^2}}`)], sound: 0.15, decoys, faults: [
            { at: 1, line: b(`\\sin y \\cdot y' = ${k}`), then: [d(`${k * k}x^2`), e(`\\frac{${k}}{\\sqrt{1 - ${k * k}x^2}}`)], why: 'The derivative of cosine is minus sine', fix: `The answer is $-\\frac{${k}}{\\sqrt{1 - ${k * k}x^2}}$. It must be negative: a larger cosine means a smaller angle.` },
            { at: 1, line: b(`-\\sin y \\cdot y' = 1`), then: [d(`${k * k}x^2`), e(`-\\frac{1}{\\sqrt{1 - ${k * k}x^2}}`)], why: `The right side has slope $${k}$, not 1`, fix: `$-\\sin y \\cdot y' = ${k}$.` },
            { at: 2, line: d(`${k}x^2`), then: [e(`-\\frac{${k}}{\\sqrt{1 - ${k}x^2}}`)], why: `The whole of $${k}x$ has to be squared`, fix: `$\\cos^2 y = ${k * k}x^2$.` }] }); }
        const k = int(r, 2, 120), a = (s) => `$x$ degrees is $${s}$ radians, so $f(x) = \\sin\\left(${k} \\cdot ${s}\\right)$ with the angle in radians.`, Q = '\\frac{\\pi x}{180}', b = (s) => `The chain rule gives $f'(x) = ${s}$.`, c = (s) => `At $x = 0$ the slope is $${s}$.`, sl = `\\frac{${k}\\pi}{180}`;
        return flawQ(r, { claim: `$f(x)$ is the sine of $${k}x$ degrees. The slope of $f$ at 0`, lines: [a(Q), b(`${sl}\\cos\\left(${k} \\cdot ${Q}\\right)`), c(sl)], sound: 0.15, decoys: [...decoys, 'Sine has no derivative when angles are in degrees'], faults: [
          { at: 0, all: ['The derivative of sine is cosine, whatever unit the angle is in.', `By the chain rule $f'(x)$ is $${k}$ times the cosine of $${k}x$ degrees.`, c(`${k}`)], why: 'That derivative is right only when the angle is in radians', fix: `The slope is $${sl}$. The limit of $\\frac{\\sin h}{h}$ is 1 only in radians; in degrees it is $\\frac{\\pi}{180}$.` },
          { at: 0, line: a('\\frac{180x}{\\pi}'), then: [b(`\\frac{${180 * k}}{\\pi}\\cos\\left(${k} \\cdot \\frac{180x}{\\pi}\\right)`), c(`\\frac{${180 * k}}{\\pi}`)], why: 'The conversion is upside down', fix: '180 degrees make $\\pi$ radians, so one degree is $\\frac{\\pi}{180}$.' },
          { at: 1, line: b(`\\cos\\left(${k} \\cdot ${Q}\\right)`), then: [c('1')], why: 'The slope of the inside has been left out', fix: `The inside has slope $${sl}$.` }] });
      }],
    ] },
    { id: 'inverse-slopes-proved', name: 'Where these slopes come from', lesson: '12.1', rungs: [
      [1550, 90, (r) => {
        const kind = int(r, 0, 3), a = int(r, 2, 60), c = int(r, 2, 30), k = int(r, 2, 40);
        if (kind === 0) return orderQ(`The derivative of $${c} \\cdot ${a}^x$ is $${c} \\cdot ${a}^x \\ln ${a}$.`, [`Since $${a} = e^{\\ln ${a}}$, we can write $${c} \\cdot ${a}^x = ${c}e^{x \\ln ${a}}$.`, `The new exponent is a constant times $x$, so its slope is $\\ln ${a}$.`, `By the chain rule the derivative is $${c}e^{x \\ln ${a}} \\cdot \\ln ${a}$, because $e^u$ is its own derivative.`, `Turning $e^{x \\ln ${a}}$ back into $${a}^x$ gives $${c} \\cdot ${a}^x \\ln ${a}$.`], ['Every exponential is $e^x$ with its axis stretched. The stretch factor is $\\ln$ of the base.', '$e$ is the base for which that factor is 1.']);
        if (kind === 1) return orderQ(`The derivative of $${c}\\arctan(${k}x)$ is $\\frac{${c * k}}{1 + ${k * k}x^2}$.`, [`Let $y$ be the angle, so $\\tan y = ${k}x$.`, `Differentiate both sides with respect to $x$: $\\sec^2 y \\cdot y' = ${k}$.`, `Since $\\sec^2 y = 1 + \\tan^2 y = 1 + ${k * k}x^2$, this reads $(1 + ${k * k}x^2)\\,y' = ${k}$.`, `Divide by the bracket, which is never 0, and multiply by $${c}$: $${c}y' = \\frac{${c * k}}{1 + ${k * k}x^2}$.`], ['An inverse is handled by undoing it, differentiating what is left, and solving.', 'The answer has no angle in it because a right triangle turns $\\sec y$ back into sides.']);
        if (kind === 2) return orderQ(`The derivative of $${c}\\ln x$ at $x = ${a}$ is $\\frac{${c}}{${a}}$, from the limit $(1 + u)^{1/u} \\to e$.`, [`The difference quotient is $\\frac{${c}\\ln(${a} + h) - ${c}\\ln ${a}}{h} = \\frac{${c}}{h} \\ln\\left(1 + \\frac{h}{${a}}\\right)$.`, `Put $u = \\frac{h}{${a}}$, which tends to 0 with $h$. The quotient becomes $\\frac{${c}}{${a}} \\cdot \\frac1u\\ln(1 + u)$.`, `Move the $\\frac1u$ inside as a power: this is $\\frac{${c}}{${a}}\\ln\\left[(1 + u)^{1/u}\\right]$.`, `The bracket tends to $e$, and $\\ln$ is continuous, so the logarithm tends to $\\ln e = 1$.`, `So the difference quotient tends to $\\frac{${c}}{${a}}$.`], ['The compound-interest limit is hiding in the slope of the logarithm.', 'Taking the limit inside $\\ln$ needs continuity; it is a step, not a habit.']);
        return orderQ(`For $x > 0$ the derivative of $${c}x^{\\sqrt{${k}}}$ is $${c}\\sqrt{${k}}\\,x^{\\sqrt{${k}} - 1}$.`, [`Write $x = e^{\\ln x}$, so $${c}x^{\\sqrt{${k}}} = ${c}e^{\\sqrt{${k}}\\ln x}$.`, `The exponent here has slope $\\frac{\\sqrt{${k}}}{x}$.`, `By the chain rule the derivative is $${c}e^{\\sqrt{${k}}\\ln x} \\cdot \\frac{\\sqrt{${k}}}{x}$.`, `The first factor is the function we started with, so this is $${c}x^{\\sqrt{${k}}} \\cdot \\frac{\\sqrt{${k}}}{x}$.`, `Combine the powers of $x$: $${c}\\sqrt{${k}}\\,x^{\\sqrt{${k}} - 1}$.`], ['The binomial proof counted factors, so it needed a whole-number power. This one works for every real power.']);
      }],
    ] },
  ],
};
