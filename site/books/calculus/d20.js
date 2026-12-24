// Chapter 20, deeper: which sums trap the area, what can be said without computing, and the running total.
import { clean, fr, int, nonzero, off, par, pick, plus, round, shuffle, term } from './lib.js';
import { flawQ, orderQ, pickQ, plotOf } from './dk.js';

const K = (k) => (k === 1 ? '' : k === -1 ? '-' : `${k}`), I = (a, b, f, v = 'x') => `\\int_{${a}}^{${b}} ${f}\\,d${v}`, A = Math.abs;
const ORD = ['$L < M < I < R$', '$L < I < M < R$', '$R < M < I < L$', '$R < I < M < L$'], SIGN = ['Positive', 'Negative', 'Zero', 'It cannot be told without working it out'];
const GO = ['It is rising, and bending upwards', 'It is rising, and bending downwards', 'It is falling, and bending upwards', 'It is falling, and bending downwards'];

export default {
  20: [
    { id: 'sums-that-trap', name: 'Sums that trap the area', lesson: 20, rungs: [
      [1350, 60, (r) => {
        const kind = int(r, 0, 6), a = int(r, 1, 6), b = a + int(r, 1, 7), k = int(r, 1, 6), c = int(r, 0, 9), n = pick(r, [4, 5, 6, 8, 10, 12, 20, 50]);
        const [f, up, bend] = [[`${K(k)}x^2`, 1, 1], [`${K(k)}\\sqrt{x}`, 1, -1], [`\\frac{${k}}{x}`, -1, 1], [`${K(k)}e^{-x}`, -1, 1], [`${K(k)}\\ln x`, 1, -1], [`${k * b * b + c} - ${K(k)}x^2`, -1, -1], [`${K(k)}e^x`, 1, 1]][kind], i = up > 0 ? (bend > 0 ? 0 : 1) : (bend > 0 ? 2 : 3);
        return pickQ(r, `$I = ${I(a, b, kind === 5 ? `(${f})` : f)}$. With ${n} equal strips, $L$, $R$ and $M$ are the sums that use the height at the left end, the right end and the middle of each strip. Which order is right?`, ORD[i], ORD, [
          `The function ${up > 0 ? 'rises, so the left end of each strip is its lowest point and the right end its highest' : 'falls, so the left end of each strip is its highest point and the right end its lowest'}: ${up > 0 ? '$L < I < R$' : '$R < I < L$'}.`, `For the middle, tilt the flat top of the rectangle about its middle until it is the tangent there. The area does not change.`, `The curve bends ${bend > 0 ? 'upwards, so it lies above its tangents and $M < I$' : 'downwards, so it lies below its tangents and $I < M$'}.`]);
      }],
      [1500, 70, (r) => {
        const kind = int(r, 0, 2), a = int(r, 0, 4), w = int(r, 1, 6), b = a + w, k = int(r, 1, 5), e = pick(r, [0.1, 0.01, 0.5, 0.05, 0.2, 0.02]); const [f, d] = [[`${K(k)}x^3`, k * (b ** 3 - a ** 3)], [`${K(k)}x^2`, k * (b * b - a * a)], [`${k * b * b} - ${K(k)}x^2`, k * (b * b - a * a)]][kind], N = (d * w) / e; if (N > 1e5) return null;
        return { kind: 'num', ask: `$${I(a, b, kind === 2 ? `(${f})` : f)}$ is trapped between its left sum and its right sum with $n$ equal strips. What is the least $n$ for which these two differ by at most $${e}$?`, answer: Math.ceil(N - 1e-9), steps: [
          `The two sums share every height except the first and the last. So they differ by (last height − first height) × width.`, `The heights at the ends differ by $${d}$, and each strip has width $\\frac{${w}}{n}$.`, `$\\frac{${d} \\times ${w}}{n} \\le ${e}$ gives $n \\ge ${round(N, 4)}$.`, 'Picture the gaps on all the strips slid sideways into one column: its height is the total rise.'] };
      }],
      [1600, 60, (r) => {
        const p = int(r, -9, 9), q = int(r, -9, 9), a = int(r, -5, 5), w = int(r, 2, 9); if (p === q) return null; const lo = Math.min(p, q) * w, hi = Math.max(p, q) * w;
        return { kind: 'nums', ask: `$f(x) = ${p}$ when $x$ is rational and $f(x) = ${q}$ when it is not. Take Riemann sums for $f$ on $[${a}, ${a + w}]$, with any strips and any sample points. What are the least and the greatest value such a sum can have?`, fields: [{ label: 'Least', answer: lo }, { label: 'Greatest', answer: hi }], steps: [
          `However thin a strip is, it holds rational and irrational numbers. So in every strip you can choose the height $${p}$ or the height $${q}$.`, `Always choosing the lower one gives $${Math.min(p, q)} \\times ${w} = ${lo}$, and always the higher one gives $${hi}$.`, 'Thinner strips never bring these closer. The sums have no common limit, so $f$ has no integral in this sense.', 'For a continuous function the two choices are forced together, because heights within a thin strip are nearly equal.'] };
      }],
      [1700, 100, (r) => {
        const a = int(r, -5, 5), w = int(r, 1, 8), p = int(r, -9, 9), d = int(r, 1, 12), up = r() < 0.5, [lo, hi] = up ? ['L', 'R'] : ['R', 'L'];
        return orderQ(`$f$ is ${up ? 'increasing' : 'decreasing'} on $[${a}, ${a + w}]$, with $f(${a}) = ${p}$ and $f(${a + w}) = ${up ? p + d : p - d}$. As $n \\to \\infty$, all Riemann sums with $n$ equal strips close in on one number.`, [`Let $L_n$ and $R_n$ be the sums with left and right end heights.`, `Since $f$ is ${up ? 'increasing' : 'decreasing'}, its values on each strip lie between those at the two ends. So any sum with $n$ equal strips lies between $${lo}_n$ and $${hi}_n$, and so does the area.`, `$${hi}_n - ${lo}_n$ telescopes: only the first and the last height survive, and it is $${d} \\cdot \\frac{${w}}{n}$.`, `This is $\\frac{${d * w}}{n}$, which tends to 0.`, 'So the two outer sums close in on each other, and everything between them has the same limit.'], ['Continuity was never used. A function that only rises may jump as often as it likes and still has an integral.', 'The same squeeze works for any continuous function, with the least and greatest height of each strip.']);
      }],
    ] },
    { id: 'without-computing', name: 'What an integral must be, without computing', lesson: '20.1', rungs: [
      [1250, 45, (r) => {
        const c = int(r, -5, 5), n = pick(r, [1, 3, 5, 7, 2, 4]), k = pick(r, [1, 2, 3, -1, -2, -3]), h1 = int(r, 1, 6), h2 = r() < 0.55 ? h1 : int(r, 1, 6), F = (u) => (k * u ** (n + 1)) / (n + 1), v = F(h2) - F(-h1), i = v > 0 ? 0 : v < 0 ? 1 : 2, odd = n % 2 === 1;
        return pickQ(r, `Is $${I(c - h1, c + h2, `${K(k)}${off(c)}${n > 1 ? `^${n}` : ''}`)}$ positive, negative or zero?`, SIGN[i], shuffle(r, SIGN), [odd ? `$${off(c)}${n > 1 ? `^${n}` : ''}$ has opposite values at equal distances to the left and right of $${c}$.` : `An even power is never negative, so the integrand has the sign of $${k}$ throughout.`, ...(odd ? [`The interval reaches $${h1}$ to the left of $${c}$ and $${h2}$ to the right. ${h1 === h2 ? 'The two sides cancel exactly.' : `The parts within $${Math.min(h1, h2)}$ cancel, and what is left lies on the ${h2 > h1 ? 'right' : 'left'}, where the integrand is ${v > 0 ? 'positive' : 'negative'}.`}`] : [])]);
      }],
      [1450, 60, (r) => {
        const a = int(r, -4, 3), b = a + int(r, 1, 6), c = b + int(r, 1, 6), A1 = int(r, -6, 9), A2 = int(r, -6, 9), w1 = b - a, w2 = c - b, t = w1 * A1 + w2 * A2; if (A1 === A2 || w1 === w2) return null; const back = r() < 0.5;
        if (back) { if (!clean(t, w1 + w2)) return null; return { kind: 'num', ask: `The average value of $f$ is $${A1}$ on $[${a}, ${b}]$ and $${round(t / (w1 + w2), 6)}$ on $[${a}, ${c}]$. What is it on $[${b}, ${c}]$?`, answer: A2, steps: [`Turn averages into integrals: $${I(a, b, 'f')} = ${A1} \\times ${w1} = ${A1 * w1}$ and $${I(a, c, 'f')} = ${round(t / (w1 + w2), 6)} \\times ${w1 + w2} = ${t}$.`, `The rest is $${t} - ${par(A1 * w1)} = ${A2 * w2}$, over a length $${w2}$.`, `So the average there is $${A2}$. Averages do not add; integrals do.`] }; }
        if (!clean(t, w1 + w2)) return null; return { kind: 'num', ask: `The average value of $f$ is $${A1}$ on $[${a}, ${b}]$ and $${A2}$ on $[${b}, ${c}]$. What is it on $[${a}, ${c}]$?`, answer: round(t / (w1 + w2), 6), steps: [`Turn averages into integrals: $${A1} \\times ${w1} = ${A1 * w1}$ and $${A2} \\times ${w2} = ${A2 * w2}$.`, `Together $${t}$, over a length $${w1 + w2}$.`, `The average is $${fr(t, w1 + w2)}$. The longer piece counts for more, so it is not halfway between $${A1}$ and $${A2}$.`] };
      }],
      [1600, 90, (r) => {
        const s = int(r, 1, 9), b = s + int(r, 1, 9), k = int(r, 1, 9), c = s * s, T = (x) => (k * x ** 3) / 3 - k * c * x, U = (x) => fr(k * (x ** 3 - 3 * c * x), 3), In = U(b), one = fr(2 * k * s ** 3, 3), two = fr(k * (b ** 3 - 3 * c * b + 2 * s ** 3), 3), all = fr(k * (b ** 3 - 3 * c * b + 4 * s ** 3), 3); if (A(T(b)) < 1e-9) return null;
        const f = plus(`${K(k)}x^2`, term(-k * c)), pre = `$f(x) = ${f}$ is 0 at $x = ${s}$, negative before it and positive after it.`;
        return flawQ(r, { claim: `The total area between $y = ${f}$ and the $x$-axis from $x = 0$ to $x = ${b}$, using $\\int_0^t x^2\\,dx = \\frac{t^3}{3}$.`, lines: [pre, `$${I(0, s, 'f')} = -${one}$, so the area below the axis is $${one}$.`, `$${I(s, b, 'f')} = ${two}$, which is the area above the axis.`, `The total area is $${one} + ${two} = ${all}$.`], sound: 0.2, decoys: ['The function has a second zero in the interval', 'An integral over part of an interval is not defined', 'The area below the axis should not be counted at all', 'The formula for the integral of a square works only from 0 to 1', 'The integral of a function that changes its sign has to be found by a substitution', 'The graph must be moved up until it lies above the axis before its area can be found', 'The two pieces overlap', 'An area must be a whole number'], faults: [
          { at: 1, line: `$${I(0, b, 'f')} = ${In}$, and an integral is the area between a graph and the axis.`, then: [`So the total area is $${In.startsWith('-') ? In.slice(1) : In}$.`], why: 'The integral takes away what lies below the axis, so it is not the total area', fix: `Split at $x = ${s}$ and add the sizes: $${one} + ${two} = ${all}$.` },
          { at: 3, line: `The total area is $${two} - ${one} = ${In}$.`, then: [], why: 'Both pieces are areas, so they are added', fix: `Subtracting gives the integral. The area is $${one} + ${two} = ${all}$.` }] });
      }],
      [1800, 90, (r) => {
        const lo = int(r, 0, 5), t = lo + int(r, 1, 8), hi = t + int(r, 1, 9), L = int(r, 2, 24), av = int(r, t, hi - 1); if (av <= t || !clean((av - t) * L, hi - t)) return null; const x = ((av - t) * L) / (hi - t);
        return { kind: 'num', ask: `For ${L} hours the wind speed is always between $${lo}$ and $${hi}$ m/s, and its average is $${av}$ m/s. For at least how many hours must it be above $${t}$ m/s?`, answer: round(x, 6), unit: 'h', steps: [
          `The integral of the speed is $${av} \\times ${L} = ${av * L}$.`, `If it is above $${t}$ for $x$ hours, it is at most $${hi}$ in those hours and at most $${t}$ in the others: $${hi}x + ${t}(${L} - x) \\ge ${av * L}$.`, `So $${hi - t}x \\ge ${(av - t) * L}$, and $x \\ge ${round(x, 6)}$.`, `Nearly reached: $${hi}$ for that long and $${t}$ otherwise. The lower limit $${lo}$ plays no part.`] };
      }],
    ] },
    { id: 'running-total', name: 'The running total', lesson: 21, rungs: [
      [1400, 50, (r) => {
        const n = 8, v = Array.from({ length: n + 1 }, () => int(r, -4, 4)), j = int(r, 1, n - 2), p = j + 0.5, h = (v[j] + v[j + 1]) / 2, s = v[j + 1] - v[j]; if (A(h) < 0.6 || !s || v[j] * v[j + 1] < 0) return null; const i = (h > 0 ? 0 : 2) + (s > 0 ? 0 : 1), a = int(r, 0, 1);
        return pickQ(r, `The plot shows $f$. Let $A(x) = ${I(a, 'x', 'f(t)', 't')}$. What is the graph of $A$ doing near $x = ${p}$?`, GO[i], shuffle(r, GO), [`As $x$ moves right, $A$ gains a thin strip of height $f(x)$. At $${p}$ that height is ${h > 0 ? 'positive, so $A$ rises' : 'negative, so $A$ falls'}.`, `The plot is ${s > 0 ? 'climbing' : 'dropping'} there, so each strip adds ${s > 0 ? 'more' : 'less'} than the one before: the slope of $A$ is ${s > 0 ? 'growing, and it bends upwards' : 'shrinking, and it bends downwards'}.`, 'The size of $A$ itself, and where it starts, do not matter.'], { show: plotOf([v.map((y, x) => [x, y])], [0, n], [-5, 5], [[p, h, '']]) });
      }],
      [1550, 80, (r) => {
        const b = int(r, 1, 4), t0 = int(r, 2, 8), c = int(r, 1, 9), out = c + b * t0, V = int(r, 1, 8) * 10 + (b * t0 * t0) / 2, T = t0 + int(r, 1, 10), least = V - (b * t0 * t0) / 2; if (!clean(b * t0 * t0, 2)) return null; const end = V + (b * T * T) / 2 - b * t0 * T;
        return { kind: 'nums', ask: `A tank holds $${V}$ litres. Water flows in at $${plus(term(c), term(b, 't'))}$ litres per minute after $t$ minutes, and out at a steady $${out}$. What is the least amount it holds, and how much does it hold after $${T}$ minutes?`, fields: [{ label: 'Least (litres)', answer: least }, { label: `After ${T} min`, answer: end }], steps: [
          `The net rate is $${plus(term(b, 't'), term(-b * t0))}$. It is negative until $t = ${t0}$ and positive after that.`, `So the tank is lowest at $t = ${t0}$. The loss is a triangle under the axis: $\\frac12 \\times ${t0} \\times ${b * t0} = ${(b * t0 * t0) / 2}$.`, `Least: $${V} - ${(b * t0 * t0) / 2} = ${least}$.`, `After that it gains a triangle of base $${T - t0}$ and height $${b * (T - t0)}$: $${least} + ${(b * (T - t0) ** 2) / 2} = ${end}$.`] };
      }],
      [1700, 90, (r) => {
        const a = int(r, 0, 3), F = Array.from({ length: 6 }, () => int(r, -9, 12)), x = [0, 1, 2, 3, 4, 5].map((i) => a + i); F[0] = 0; const i = int(r, 1, 3), j = int(r, i + 1, 5), k = nonzero(r, -4, 4), c = nonzero(r, -5, 5);
        return { kind: 'num', ask: `The table gives values of $A(x) = ${I(a, 'x', 'f(t)', 't')}$. Find $${I(x[j], x[i], `(${plus(`${K(k)}f(t)`, term(c))})`, 't')}$.`, show: { table: { head: ['$x$', '$A(x)$'], rows: x.map((z, m) => [z, F[m]]) } }, answer: k * (F[i] - F[j]) + c * (x[i] - x[j]), steps: [
          `$${I(x[i], x[j], 'f(t)', 't')} = A(${x[j]}) - A(${x[i]}) = ${F[j]} - ${par(F[i])} = ${F[j] - F[i]}$: the total up to $${x[j]}$ without the total up to $${x[i]}$.`, `The integral asked for runs backwards, which changes the sign: $${F[i] - F[j]}$.`, `The constant also runs backwards: $${c} \\times (${x[i]} - ${x[j]}) = ${c * (x[i] - x[j])}$.`, `Altogether $${k === -1 && F[i] === F[j] ? '' : K(k) || ''}${k === 1 || k === -1 ? '' : ' \\times '}${par(F[i] - F[j])} + ${par(c * (x[i] - x[j]))} = ${k * (F[i] - F[j]) + c * (x[i] - x[j])}$.`] };
      }],
    ] },
  ],
};
