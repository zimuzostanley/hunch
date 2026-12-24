// Chapter 27, deeper: which way each rule misses, by how much, and how to design a rule.
import { clean, fr, int, nonzero, nums, pick, plus, ratio, red, round, term } from './lib.js';
import { flawQ, orderQ, pickQ } from './dk.js';

const I = (a, b, f, v = 'x') => `\\int_{${a}}^{${b}} ${f}\\,d${v}`, K = (k) => (k === 1 ? '' : k === -1 ? '-' : `${k}`), N = (x) => round(x, 6), sig = (v) => { const p = 10 ** (Math.floor(Math.log10(v)) - 1); return Math.floor(v / p) * p; }; void sig;

export default {
  27: [
    { id: 'which-way-it-misses', name: 'Which way each rule misses', lesson: '27.1', rungs: [
      [1200, 55, (r) => {
        const t = int(r, 0, 5), k = int(r, 1, 9), a = int(r, 1, 6), b = a + int(r, 1, 6), n = pick(r, [4, 5, 8, 10, 20]), F = [`${K(k)}x^2`, `${K(k)}e^x`, `${K(k)}\\sqrt x`, `${K(k)}\\ln x`, `\\frac{${k}}{x}`, `(${200 + 10 * k} - x^2)`][t], up = t < 4, cup = [0, 1, 4].includes(t);
        const S = (u, c) => { const mid = c ? ['M', 'I', 'T'] : ['T', 'I', 'M']; return (u ? ['L', ...mid, 'R'] : ['R', ...mid, 'L']).join(' < '); };
        return pickQ(r, `$I = ${I(a, b, F)}$ is estimated with ${n} strips: left ends $L$, right ends $R$, midpoints $M$, trapeziums $T$. Which order is right?`, `$${S(up, cup)}$`, [[!up, cup], [up, !cup], [!up, !cup]].map(([u, c]) => `$${S(u, c)}$`), [
          `The graph ${up ? 'rises, so left ends are too low and right ends too high' : 'falls, so left ends are too high and right ends too low'}.`, `It bends ${cup ? 'upwards, so the chords lie above it and $T$ is too big' : 'downwards, so the chords lie below it and $T$ is too small'}.`, `A midpoint rectangle has the same area as the trapezium under the tangent there, and tangents lie ${cup ? 'below' : 'above'} the graph. So $M$ misses the other way.`, 'Slope decides $L$ and $R$. Bending decides $T$ and $M$.']);
      }],
      [1350, 55, (r) => {
        const [nm, p] = pick(r, [['left-end rectangles', 1], ['midpoints', 2], ['the trapezium rule', 2], ['Simpson\'s rule', 4]]), n = 2 * int(r, 2, 30), m = pick(r, [2, 3, 4, 5, 10]), e = int(r, 1, 40) / pick(r, [10, 100]), t = r() < 0.5, u = e / m ** p, F = N(m ** p); if (t && (u < 2e-5 || Math.abs(u * 1e6 - Math.round(u * 1e6)) > 1e-6)) return null;
        return t ? { kind: 'num', ask: `For a smooth function, ${nm} with ${n} strips gives an error of ${e}. About what error do you expect with ${m * n} strips? Give 3 significant figures if it does not end sooner.`, answer: N(u), near: Math.max(1e-6, u * 0.02), steps: [`The error of ${nm} is about a constant times $h^{${p}}$.`.replace('h^{1}', 'h'), `${m} times as many strips makes $h$ ${m} times smaller, and the error $${p === 1 ? m : `${m}^${p} = ${F}`}$ times smaller.`, `$${e} \\div ${F} = ${N(u)}$.`] }
          : { kind: 'num', ask: `For a smooth function, ${nm} with ${n} strips gives an error that is ${F} times too big for you. About how many strips do you need?`, answer: m * n, steps: [`The error of ${nm} is about a constant times $h^{${p}}$.`.replace('h^{1}', 'h'), `So the strips must be narrower by a factor whose ${['', 'size', 'square', '', 'fourth power'][p]} is ${F}. That factor is ${m}.`, `$${m} \\times ${n} = ${m * n}$ strips.`, p === 4 ? 'With the trapezium rule it would take the square root of that number, far more.' : 'A rule of higher order would get there with far fewer.'] };
      }],
      [1500, 70, (r) => {
        const k = nonzero(r, -9, 9), p = int(r, -9, 9), q = int(r, -9, 9), a = int(r, -5, 5), L = int(r, 1, 6), n = int(r, 1, 10), v = (k * L ** 3) / (6 * n * n); if (Math.abs(v * 1e3 - Math.round(v * 1e3)) > 1e-7) return null;
        return { kind: 'num', ask: `The trapezium rule with $n = ${n}$ is used on $${I(a, a + L, `(${plus(term(k, 'x^2'), term(p, 'x'), term(q))})`)}$. How much too big is the answer? A minus sign means too small.`, answer: N(v), steps: [
          `The straight part $${plus(term(p, 'x'), term(q)) || 0}$ is done exactly, so only $${K(k)}x^2$ matters.`, `On one strip of width $h$ the rule is too big by $\\frac{h^3}{12}f''$, and here $f'' = ${2 * k}$ everywhere, so this is exact.`, `With $h = ${fr(L, n)}$ and ${n} strip${n === 1 ? '' : 's'}: $${n} \\times \\frac{${2 * k}}{12}h^3 = ${N(v)}$.`, 'Where the interval lies makes no difference. Only its length does.'] };
      }],
    [1650, 80, (r) => {
        const S = int(r, 100, 2000) / 100, d = nonzero(r, -9, 9) / 100, t = int(r, 0, 2), n = pick(r, [4, 5, 6, 8, 10]); // errors: T = S + 2d', M = S - d'
        const T = N(S + 2 * d), M = N(S - d), T2 = N((T + M) / 2);
        if (t === 0) return { kind: 'num', ask: `With ${n} strips, the trapezium rule gives ${T} and midpoints give ${M}. What does Simpson's rule give with ${2 * n} strips, on the same values?`, answer: S, steps: ['For the same strips, $T$ misses by about twice as much as $M$, and the other way.', 'So the leading errors cancel in $\\frac{2M + T}{3}$, and that blend is exactly Simpson\'s rule on the half-width strips.', `$\\frac{2 \\times ${M} + ${T}}{3} = ${S}$.`] };
        if (t === 1) return { kind: 'num', ask: `The trapezium rule gives ${T} with ${n} strips and ${T2} with ${2 * n} strips. What does Simpson's rule give with ${2 * n} strips?`, answer: S, steps: [`Halving the strips divides the error by 4. So $T_{${n}}$ is about 4 times as far off as $T_{${2 * n}}$, on the same side.`, `The blend $\\frac{4T_{${2 * n}} - T_{${n}}}{3}$ removes that error, and it has the weights $1, 4, 2, \\dots, 4, 1$: it is Simpson's rule.`, `$\\frac{4 \\times ${T2} - ${T}}{3} = ${S}$.`] };
        return { kind: 'num', ask: `The trapezium rule gives ${T} with ${n} strips and ${T2} with ${2 * n} strips. What does the midpoint rule give with ${n} strips?`, answer: M, steps: [`The new points in the finer grid are the midpoints of the old strips.`, `So $T_{${2 * n}}$ is the average of $T_{${n}}$ and $M_{${n}}$: half the weight on the old points, half on the new.`, `$M_{${n}} = 2 \\times ${T2} - ${T} = ${M}$.`] };
      }],
      [1750, 110, (r) => {
        const a = int(r, 1, 5), L = int(r, 1, 5), b = a + L, k = int(r, 1, 12), e = pick(r, [2, 3, 4]), c = (2 * k) / a ** 3, need = (cc, pw = 3) => Math.ceil(Math.sqrt((cc * L ** pw * 10 ** e) / 12) - 1e-9), G = (cc, pw = 3) => (cc * L ** pw * 10 ** e) / 12, f3 = (x) => fr(2 * k, x ** 3); if (Math.abs(Math.sqrt(G(c)) - Math.round(Math.sqrt(G(c)))) < 1e-6) return null;
        const l0 = `$f''(x) = \\frac{${2 * k}}{x^3}$, which is positive and falls as $x$ grows.`, l1 = (x) => `So on $[${a}, ${b}]$ its greatest value is at $x = ${x}$, namely $${f3(x)}$.`, l2 = (x, pw = 3) => { const [p, q] = red(2 * k * L ** pw, 12 * x ** 3); return `The error is at most $\\frac{${p}}{${q === 1 ? '' : q}n^2}$.`; }, l3 = (n) => `To have this at most $10^{-${e}}$, $n = ${n}$ is enough, and no smaller $n$ is promised to do.`, n0 = need(c), cb = (2 * k) / b ** 3;
        if (new Set([n0, need(cb), Math.ceil(G(c) - 1e-9), need(c, 1)]).size < (L === 1 ? 3 : 4)) return null;
        return flawQ(r, { claim: `How many strips make sure that the trapezium rule gives $${I(a, b, `\\frac{${k}}{x}`)}$ with an error of at most $10^{-${e}}$?`, lines: [l0, l1(a), l2(a), l3(n0)], sound: 0.2, decoys: ['The bound needs the fourth derivative', 'This rule wants an even number of strips', 'The bound fails where the function falls', 'The exact integral must be known first', 'The number of strips must be chosen before the bound is worked out', 'A bound cannot be a fraction', 'An error may not be squared'], faults: [
          { at: 1, line: l1(b), then: [l2(b), l3(need(cb))], why: 'A falling function is greatest at the left end', fix: `The bound must hold on the whole interval, so take $x = ${a}$.` },
          ...(L === 1 ? [] : [{ at: 2, line: l2(a, 1), then: [l3(need(c, 1))], why: 'The length of the interval enters as a cube', fix: `The bound is $\\frac{(b-a)^3}{12n^2}$ times the greatest $|f''|$: here $${L}^3 = ${L ** 3}$.` }]),
          { at: 3, line: l3(Math.ceil(G(c) - 1e-9)), then: [], why: 'That is what $n^2$ must reach, not $n$', fix: `Take the square root and round up: $n = ${n0}$.` }] });
      }],
      [1900, 110, (r) => {
        const c = nonzero(r, -9, 9), L = int(r, 1, 6), n = pick(r, [2, 4, 6]), a = int(r, -4, 4), lo = [nonzero(r, -9, 9), int(r, -9, 9), int(r, -9, 9)], [p, q] = [2 * c * L ** 5, 15 * n ** 4];
        return ratio(`Simpson's rule with $n = ${n}$ is used on $${I(a, a + L, `(${plus(term(c, 'x^4'), term(lo[0], 'x^3'), term(lo[1], 'x'), term(lo[2]))})`)}$. How much too big is the answer?`, p, q, [
          `Simpson's rule is exact for every cubic, so all the terms except $${K(c)}x^4$ are done perfectly.`, `On a pair of strips it is too big by $\\frac{h^5}{90}f^{(4)}$. Here $f^{(4)} = 24 \\times ${c < 0 ? `(${c})` : c} = ${24 * c}$ everywhere, so this is exact.`, `There ${n === 2 ? 'is 1 pair' : `are ${n / 2} pairs`}, with $h = ${fr(L, n)}$: $${n / 2} \\times \\frac{${24 * c}}{90}h^5 = ${fr(p, q)}$.`, 'So an error can be known exactly without working out either the estimate or the integral.']);
      }],
    ] },
    { id: 'design-a-rule', name: 'Designing a rule', lesson: 27, rungs: [
      [1550, 80, (r) => {
        const L = int(r, 1, 16), c = int(r, 1, L), s = int(r, -12, 12), B = (L * L) / (2 * c), A = L - B; if (!A || !clean(L * L, 2 * c)) return null; const at = (x) => `f(${x})`;
        return nums(`Choose $A$ and $B$ so that $${I(s, s + L, 'f(x)')} \\approx A\\,${at(s)} + B\\,${at(s + c)}$ is exact for every straight line.`, [['A', A, ...(Number.isInteger(A * 1000) ? [] : [0.001])], ['B', B, ...(Number.isInteger(B * 1000) ? [] : [0.001])]], [
          `It is enough to be right for two functions: the constant 1, and $x - ${s < 0 ? `(${s})` : s}$, which is 0 at the first point.`, `For $f = 1$: $A + B = ${L}$, the length of the interval.`, `For the other: $B \\times ${c} = \\frac{${L}^2}{2}$, so $B = ${N(B)}$ and $A = ${N(A)}$.`, 'Both the rule and the integral respect sums and multiples, so being right for these two makes it right for all lines.']);
      }],
      [1750, 100, (r) => {
        const h = int(r, 1, 20), m = int(r, -20, 20), t = r() < 0.4;
        if (t) return ratio(`$${I(m - h, m + h, 'f(x)')} \\approx ${K(h)}\\,(f(${m} - t) + f(${m} + t))$. Which $t^2$ makes this exact for every cubic?`, h * h, 3, [`Measure from the middle: put $x = ${m} + s$. Odd powers of $s$ give 0 on both sides, by symmetry.`, `Constants are right already, since $${h} \\times 2$ is the length.`, `For $s^2$: the integral is $\\frac{2 \\times ${h}^3}{3}$ and the rule gives $${h} \\times 2t^2$.`, `So $t^2 = \\frac{${h * h}}{3} = ${fr(h * h, 3)}$.`, 'Two well placed points do as well as three evenly spaced ones. This is the idea of Gauss.']);
        const u = int(r, 1, h); return ratio(`$${I(m - h, m + h, 'f(x)')} \\approx A f(${m - u}) + B f(${m}) + A f(${m + u})$ is exact for every quadratic. Find $A$.`, h ** 3, 3 * u * u, [`Measure from the middle: put $x = ${m < 0 ? `(${m})` : m} + s$.`, `For $s^2$ the integral is $\\frac{2 \\times ${h}^3}{3}$, and the rule gives $A \\times ${u}^2 \\times 2$. The middle point adds nothing.`, `So $A = \\frac{${h}^3}{3 \\times ${u}^2} = ${fr(h ** 3, 3 * u * u)}$.`, u === h ? 'This is Simpson\'s rule: the weight is $\\frac{h}{3}$.' : 'With the points inside the interval the outer ones must count for more. $B$ then follows from the length.', 'By symmetry it is also exact for cubics, at no extra cost.']);
      }],
      [1900, 120, (r) => {
        const m = int(r, -20, 20), h = int(r, 1, 40), s = (k) => (k < 0 ? `(${k})` : `${k}`);
        return orderQ(`Simpson's rule on $[${m - h}, ${m + h}]$, $\\frac{${h}}{3}\\left(f(${m - h}) + 4f(${m}) + f(${m + h})\\right)$, is exact for every cubic.`, [`Write the cubic in powers of $s = x - ${s(m)}$, the distance from the middle: $A + Bs + Cs^2 + Ds^3$.`, 'The integral and the rule both respect sums and multiples, so each power can be tested on its own.', `For $s$ and $s^3$ both sides are 0: left and right cancel, and the middle value is 0.`, `For 1 the rule gives $\\frac{${h}}{3} \\times 6 = ${2 * h}$, and for $s^2$ it gives $\\frac{${h}}{3} \\times 2 \\times ${h}^2$. Both equal the integral.`, 'Each power is done exactly, so every sum of them is too, whatever $A$, $B$, $C$ and $D$ are.'], ['Nobody asked for $s^3$. Symmetry gives it free.', 'For $s^4$ the two sides differ, and that is where the error of the rule begins.']);
      }],
    ] },
  ],
};
