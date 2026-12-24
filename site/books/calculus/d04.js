// Chapter 4, deeper: radians as arc over radius, identities read off the circle, small angles, and the branches of the inverses.
import { fr, gcd, int, nonzero, pick, ratio, round } from './lib.js';
import { flawQ, join, pickQ, plotOf, times } from './dk.js';

const PI = Math.PI, HALF = ['', '\\frac{\\pi}{2}', '\\pi', '\\frac{3\\pi}{2}'];
/** One term c F(shift and t): its TeX and its coefficients of sin t and cos t. */
const term = (r) => {
  const c = nonzero(r, -5, 5), F = pick(r, ['sin', 'cos']), k = int(r, 1, 3), form = int(r, 0, 2), s = form === 1 ? -1 : 1, K = form === 2 ? -k : k, arg = form === 0 ? `${HALF[k]} + t` : form === 1 ? `${HALF[k]} - t` : `t - ${HALF[k]}`;
  const a = (K * PI) / 2, [sn, cs] = F === 'sin' ? [s * Math.cos(a), Math.sin(a)] : [-s * Math.sin(a), Math.cos(a)];
  return { tex: `${times(c, `\\${F}\\left(${arg}\\right)`)}`, sin: Math.round(c * sn), cos: Math.round(c * cs), F, arg, one: Math.round(sn) ? times(Math.round(sn), '\\sin t') : times(Math.round(cs), '\\cos t') };
};
const frac2 = (n, d) => { const g = gcd(n, d) || 1; return [n / g, d / g]; };

export default {
  4: [
    { id: 'circle-measure', name: 'Radians, the circle and its symmetries', lesson: 4, rungs: [
      [1050, 45, (r) => {
        const rad = int(r, 1, 20), th = int(r, 2, 30) / 10, s = round(rad * th, 4), A = round((rad * rad * th) / 2, 4), form = int(r, 0, 2);
        const [given, fields, first] = [
          [`has radius $${rad}$ cm and an angle of $${th}$ radian${th === 1 ? '' : 's'} at the centre`, [{ label: 'Arc length (cm)', answer: s }, { label: 'Area (cm²)', answer: A }], `A radian is arc over radius, so the arc is $${rad} \\times ${th} = ${s}$ cm.`],
          [`has radius $${rad}$ cm and an arc of length $${s}$ cm`, [{ label: 'Angle (radians)', answer: th }, { label: 'Area (cm²)', answer: A }], `A radian is arc over radius: the angle is $\\frac{${s}}{${rad}} = ${th}$.`],
          [`has an arc of length $${s}$ cm and an angle of $${th}$ radian${th === 1 ? '' : 's'} at the centre`, [{ label: 'Radius (cm)', answer: rad }, { label: 'Area (cm²)', answer: A }], `A radian is arc over radius: the radius is $\\frac{${s}}{${th}} = ${rad}$ cm.`],
        ][form];
        return { kind: 'nums', ask: `A sector of a circle ${given}. Find the two missing measurements.`, fields, steps: [first, `The sector is the fraction $\\frac{\\theta}{2\\pi}$ of the disc $\\pi r^2$, so its area is $\\tfrac12 r^2\\theta = \\tfrac12 \\times ${rad}^2 \\times ${th} = ${A}$ cm².`, 'No factor of $\\pi$ or 180 appears: that is the point of measuring angles by arc length.'] };
      }],
      [1250, 60, (r) => {
        const A = int(r, 2, 8) / 2, k = int(r, -3, 3), P = pick(r, [2, 4, 6, 8]), d = int(r, 0, P - 1) / 2, s = pick(r, [1, -1]), f = (t) => k + s * A * Math.sin((2 * PI * (t - d)) / P);
        return { kind: 'nums', ask: 'The plot shows a wave $y = A\\sin(\\omega t + \\varphi) + k$ with $A > 0$. Read off its amplitude $A$, its period and its midline $y = k$.', fields: [{ label: 'Amplitude', answer: A }, { label: 'Period', answer: P }, { label: 'Midline k', answer: k }], show: plotOf([f], [0, 12], [k - 5, k + 5], [], 120),
          steps: [`The wave swings between $${k - A}$ and $${k + A}$. The midline is halfway, $k = ${k}$, and the amplitude is the distance from there to a peak, $${A}$.`, `Neighbouring peaks are $${P}$ apart, so the period is $${P}$.`, `Inside the sine the angle must advance $2\\pi$ per period, so $\\omega = \\frac{2\\pi}{${P}}$. The phase $\\varphi$ only slides the wave sideways.`] };
      }],
      [1350, 50, (r) => {
        const t = int(r, -400, 400) / 20, q = ((t / (PI / 2)) % 4 + 4) % 4, quad = Math.floor(q), form = int(r, 0, 1); if (Math.abs(q - Math.round(q)) < 0.06 || Math.abs(t) < 1.7) return null;
        const laps = Math.floor(t / (2 * PI)), rest = round(t - laps * 2 * PI, 2), Q = ['I', 'II', 'III', 'IV'], signs = ['$\\sin t > 0$ and $\\cos t > 0$', '$\\sin t > 0$ and $\\cos t < 0$', '$\\sin t < 0$ and $\\cos t < 0$', '$\\sin t < 0$ and $\\cos t > 0$'];
        const n = Math.abs(laps); if (round(t - laps * 6.2832, 2) !== rest) return null;
        const steps = [laps ? `One lap is $2\\pi \\approx 6.2832$, and whole laps end where they began. So ${laps > 0 ? 'take off' : 'add'} ${n === 1 ? 'one lap' : `${n} laps`}: $${t} ${laps > 0 ? '-' : '+'} ${n === 1 ? '' : `${n} \\times `}6.2832 \\approx ${rest}$.` : `One lap is $2\\pi \\approx 6.2832$. So $${t}$ is less than one lap.`, `The quarter turns are at about $1.57$, $3.14$ and $4.71$, so $${rest}$ lands in quadrant ${Q[quad]}.`, `There ${signs[quad]}: sine is the height of the point and cosine is how far right it is.`];
        return form ? pickQ(r, `Walk a distance $t = ${t}$ round the unit circle from $(1, 0)$, anticlockwise if $t > 0$ and clockwise if $t < 0$. Which is true?`, signs[quad], signs, steps) : pickQ(r, `Walk a distance $t = ${t}$ round the unit circle from $(1, 0)$, anticlockwise if $t > 0$ and clockwise if $t < 0$. In which quadrant do you stop?`, `Quadrant ${Q[quad]}`, Q.map((x) => `Quadrant ${x}`), steps.slice(0, 2));
      }],
      [1450, 80, (r) => {
        const a = term(r), b = term(r), k = a.sin + b.sin, m = a.cos + b.cos; if (a.tex === b.tex) return null;
        return { kind: 'nums', ask: `For every $t$, $${join(a.tex, b.tex)} = k\\sin t + m\\cos t$. Find $k$ and $m$.`, fields: [{ label: '$k$', answer: k }, { label: '$m$', answer: m }],
          steps: ['Each shift by a quarter or half turn is a rotation or reflection of the circle, which swaps or flips the two coordinates.', `$\\${a.F}\\left(${a.arg}\\right) = ${a.one}$.`, `$\\${b.F}\\left(${b.arg}\\right) = ${b.one}$.`, `Together: $${join(times(k, '\\sin t'), times(m, '\\cos t'))}$.`] };
      }],
    ] },
    { id: 'small-angle', name: 'Small angles and why radians', lesson: '4.1', rungs: [
      [1400, 70, (r) => {
        const m = int(r, 1, 15), e = int(r, 2, 5), a = int(r, 1, 9), b = int(r, 1, 9), kind = int(r, 0, 3); if (m % 10 === 0 || Math.max(a, kind === 2 ? b : 0) * m > 10 ** (e - 1)) return null; const t = `${m / 10 ** e}`.includes('e') ? `${m} \\times 10^{-${e}}` : (m / 10 ** e).toFixed(e);
        const arg = (c) => (c === 1 ? `${t}` : `${c} \\times ${t}`), [expr, K, why] = [
          [`1 - \\cos(${arg(a)})`, (a * a * m * m) / 2, `$1 - \\cos u \\approx \\frac{u^2}{2}$ for small $u$: the sideways gap is far smaller than the arc. Here $u = ${a * m} \\times 10^{-${e}}$.`],
          [`${t} \\times \\sin(${arg(a)})`, a * m * m, `$\\sin u \\approx u$ for small $u$ in radians, so $\\sin(${arg(a)}) \\approx ${a * m} \\times 10^{-${e}}$.`],
          [`\\tan(${arg(a)}) \\times \\sin(${arg(b)})`, a * b * m * m, `For small $u$ in radians, $\\sin u$, $u$ and $\\tan u$ are almost equal. So the factors are about $${a * m} \\times 10^{-${e}}$ and $${b * m} \\times 10^{-${e}}$.`],
          [`\\sin^2(${arg(a)})`, a * a * m * m, `$\\sin u \\approx u$ for small $u$ in radians, so the square is about $(${a * m} \\times 10^{-${e}})^2$.`],
        ][kind];
        return { kind: 'num', ask: `Angles are in radians. $${expr} \\approx K \\times 10^{-${2 * e}}$. Find $K$ without a calculator, to within 1%.`, answer: K, near: Math.max(0.006, K * 0.011), steps: [why, `That gives $${K} \\times 10^{-${2 * e}}$.`, 'The error in these approximations is smaller again by a factor of about $u^2$, far below 1% here.'] };
      }],
      [1550, 90, (r) => {
        const k = int(r, 1, 30), m = int(r, 1, 12), [n, d] = frac2(k, 180), np = n === 1 ? '\\pi' : `${n}\\pi`, [ln, ld] = frac2(n, d * m), lim = `\\frac{${ln === 1 ? '' : ln}\\pi}{${ld}}`, [un, ud] = frac2(d, n * m), kx = times(k, 'x'), mx = times(m, 'x'), tan = r() < 0.4, F = tan ? '\\tan' : '\\sin', q = `\\frac{${F}(${kx}^\\circ)}{${mx}}`;
        return flawQ(r, { claim: `$\\lim_{x \\to 0} ${q} = ${lim}$, where $${kx}^\\circ$ means $${kx}$ degrees.`,
          lines: [`An angle of $${kx}$ degrees is $u = \\frac{${np} x}{${d}}$ radians, so the top is $${F} u$ with $u$ in radians.`, `As $x \\to 0$ also $u \\to 0$, and for $u$ in radians $\\frac{${F} u}{u} \\to 1$.`, `Write $${q} = \\frac{${F} u}{u} \\cdot \\frac{u}{${mx}}$, and $\\frac{u}{${mx}} = \\frac{${np}}{${d * m}}$ for every $x \\ne 0$.`, `So the limit is $1 \\cdot \\frac{${np}}{${d * m}} = ${lim}$.`],
          faults: [
            { at: 0, line: `The top is $${F} u$ with $u = ${kx}$, since $${kx}$ is the size of the angle.`, then: [`As $x \\to 0$ also $u \\to 0$, and $\\frac{${F} u}{u} \\to 1$.`, `Write $${q} = \\frac{${F} u}{u} \\cdot \\frac{u}{${mx}}$, and $\\frac{u}{${mx}} = ${fr(k, m)}$ for every $x \\ne 0$.`, `So the limit is $1 \\cdot ${fr(k, m)} = ${fr(k, m)}$.`], why: `$\\frac{${F} u}{u} \\to 1$ holds only when $u$ is in radians, and $${kx}$ degrees is $\\frac{${np} x}{${d}}$ radians`, fix: `With $u = \\frac{${np} x}{${d}}$ the limit is $${lim}$: degrees leave a stray factor of $\\frac{\\pi}{180}$.` },
            { at: 1, line: `As $x \\to 0$ also $u \\to 0$, so $${F} u \\to 0$ and therefore $\\frac{${F} u}{u} \\to 0$.`, then: [`Write $${q} = \\frac{${F} u}{u} \\cdot \\frac{u}{${mx}}$, and $\\frac{u}{${mx}} = \\frac{${np}}{${d * m}}$ for every $x \\ne 0$.`, `So the limit is $0 \\cdot \\frac{${np}}{${d * m}} = 0$.`], why: 'Top and bottom both tend to 0, so the top alone settles nothing; the ratio tends to 1', fix: `$\\frac{${F} u}{u} \\to 1$, and the limit is $${lim}$.` },
            { at: 2, line: `Write $${q} = \\frac{${F} u}{u} \\cdot \\frac{u}{${mx}}$, and $\\frac{u}{${mx}} = \\frac{${un}}{${ud === 1 ? '' : ud}\\pi}$ for every $x \\ne 0$.`, then: [`So the limit is $1 \\cdot \\frac{${un}}{${ud === 1 ? '' : ud}\\pi} = \\frac{${un}}{${ud === 1 ? '' : ud}\\pi}$.`], why: `$u$ is on top: $\\frac{u}{${mx}} = \\frac{${np} x}{${d}} \\div ${mx} = \\frac{${np}}{${d * m}}$`, fix: `The limit is $${lim}$.` },
          ],
          decoys: ['A limit as $x \\to 0$ cannot be taken when the bottom is 0 at $x = 0$', `Splitting into a product is not allowed unless both factors have limits that are whole numbers`, `$\\frac{${F} u}{u} \\to 1$ only as $u \\to \\infty$`, 'An angle in degrees has no sine'], data: { k, m, tan } });
      }],
    ] },
    { id: 'inverse-branches', name: 'Branches: what an inverse leaves out', lesson: '4.2', rungs: [
      [1450, 80, (r) => {
        const c = nonzero(r, -95, 95) / 100, F = pick(r, ['sin', 'cos', 'tan']), al = round({ sin: Math.asin(c), cos: Math.acos(c), tan: Math.atan(c) }[F], 3), P = 3.1416;
        const [x, y, how] = F === 'cos' ? [al, 2 * P - al, `Cosine is the same at $t$ and $-t$ (mirror in the $x$-axis). So the solutions are $${al}$ and $-${al}$, and adding a lap to the second gives $2\\pi - ${al}$.`]
          : F === 'tan' ? (c > 0 ? [al, al + P, `Tangent repeats every $\\pi$, not $2\\pi$: opposite points of the circle have the same slope. So the solutions are $${al}$ and $${al} + \\pi$.`] : [al + P, al + 2 * P, `Tangent repeats every $\\pi$. The value $${al}$ is negative, so add $\\pi$ and $2\\pi$ to get into the interval.`])
            : c > 0 ? [al, P - al, `Sine is the same at $t$ and $\\pi - t$ (mirror in the $y$-axis). So the solutions are $${al}$ and $\\pi - ${al}$.`] : [P - al, al + 2 * P, `Sine is the same at $t$ and $\\pi - t$, giving $\\pi - (${al})$. The value $${al}$ itself is negative, so add a lap: $2\\pi + (${al})$.`];
        return { kind: 'nums', ask: `A calculator gives $\\arc${F}(${c}) = ${al}$. Using $\\pi \\approx 3.1416$, find both solutions of $\\${F} t = ${c}$ with $0 \\le t < 2\\pi$, to 3 decimal places.`, fields: [{ label: 'Smaller', answer: round(x, 4), near: 0.0015 }, { label: 'Larger', answer: round(y, 4), near: 0.0015 }],
          steps: [`The inverse reports only the one angle in its own branch, here $${al}$. The circle's symmetry gives the rest.`, how, `In order: $${round(x, 3)}$ and $${round(y, 3)}$.`] };
      }],
    [1600, 100, (r) => {
        const q = int(r, 2, 27), p = int(r, 1, q - 1), s = pick(r, [1, -1]), kind = int(r, 0, 4), x = `${s < 0 ? '-' : ''}\\frac{${p}}{${q}}`, X = s < 0 ? `\\left(${x}\\right)` : x; if (gcd(p, q) > 1 || (kind === 2 && p === q)) return null;
        const h = p * p + q * q, [expr, n, d, a, b] = [
          [`\\sin\\left(2\\arctan${X}\\right)`, s * 2 * p * q, h, `$\\theta = \\arctan${X}$ is in $(-\\frac{\\pi}{2}, \\frac{\\pi}{2})$, with $\\tan\\theta = ${x}$: a triangle with legs $${p}$ and $${q}$ and hypotenuse $\\sqrt{${h}}$. So $\\sin\\theta = ${s < 0 ? '-' : ''}\\frac{${p}}{\\sqrt{${h}}}$ and $\\cos\\theta = \\frac{${q}}{\\sqrt{${h}}}$.`, '$\\sin 2\\theta = 2\\sin\\theta\\cos\\theta$'],
          [`\\cos\\left(2\\arctan${X}\\right)`, q * q - p * p, h, `$\\theta = \\arctan${X}$ has $\\tan\\theta = ${x}$: a triangle with legs $${p}$ and $${q}$ and hypotenuse $\\sqrt{${h}}$. So $\\cos^2\\theta = \\frac{${q * q}}{${h}}$ and $\\sin^2\\theta = \\frac{${p * p}}{${h}}$.`, '$\\cos 2\\theta = \\cos^2\\theta - \\sin^2\\theta$, which does not see the sign of $\\theta$'],
          [`\\tan\\left(2\\arctan${X}\\right)`, s * 2 * p * q, q * q - p * p, `$\\theta = \\arctan${X}$ has $\\tan\\theta = ${x}$.`, '$\\tan 2\\theta = \\frac{\\sin 2\\theta}{\\cos 2\\theta} = \\frac{2\\tan\\theta}{1 - \\tan^2\\theta}$'],
          [`\\cos\\left(2\\arcsin${X}\\right)`, q * q - 2 * p * p, q * q, `$\\theta = \\arcsin${X}$ has $\\sin\\theta = ${x}$.`, '$\\cos 2\\theta = 1 - 2\\sin^2\\theta$, so no triangle is even needed'],
          [`\\cos\\left(2\\arccos${X}\\right)`, 2 * p * p - q * q, q * q, `$\\theta = \\arccos${X}$ has $\\cos\\theta = ${x}$.`, '$\\cos 2\\theta = 2\\cos^2\\theta - 1$, so no triangle is even needed'],
        ][kind];
        return ratio(`Find the exact value of $${expr}$.`, n, d, [a, `Use ${b}.`, `The value is $${fr(n, d)}$.`]);
      }],
      [1700, 100, (r) => {
        const P = pick(r, [12, 24, 36, 48, 60, 120, 360]), A = 2 * int(r, 1, 6), mid = int(r, A + 1, 40), s = int(r, 0, P - 1), above = r() < 0.5, c = int(r, 0, 5), [lev, share] = [[`${mid + A / 2}`, [1, 3]], [`${mid - A / 2}`, [2, 3]], [`${mid} + ${A / 2}\\sqrt{2}`, [1, 4]], [`${mid} - ${A / 2}\\sqrt{2}`, [3, 4]], [`${mid} + ${A / 2}\\sqrt{3}`, [1, 6]], [`${mid} - ${A / 2}\\sqrt{3}`, [5, 6]]][c];
        const sh = above ? share : [share[1] - share[0], share[1]], v = ['\\frac12', '-\\frac12', '\\frac{\\sqrt2}{2}', '-\\frac{\\sqrt2}{2}', '\\frac{\\sqrt3}{2}', '-\\frac{\\sqrt3}{2}'][c], cut = ['\\frac{\\pi}{6}', '-\\frac{\\pi}{6}', '\\frac{\\pi}{4}', '-\\frac{\\pi}{4}', '\\frac{\\pi}{3}', '-\\frac{\\pi}{3}'][c];
        return { kind: 'num', ask: `The depth of water in a harbour, in metres, is $D(t) = ${mid} + ${A}\\sin\\left(\\frac{2\\pi}{${P}}(t - ${s})\\right)$ at time $t$ hours. In each full cycle, for how many hours is the depth ${above ? 'more' : 'less'} than $${lev}$ metres?`, answer: (P * sh[0]) / sh[1], unit: 'hours',
          steps: [`The condition is $\\sin\\theta ${above ? '>' : '<'} ${v}$, where $\\theta$ runs through one full turn in each cycle of $${P}$ hours.`, `$\\arcsin$ gives one crossing, $\\theta = ${cut}$; the mirror image in the $y$-axis gives the other, $\\pi - (${cut})$.`, `Between them sine is above $${v}$: that arc is $${fr(share[0], share[1])}$ of the circle${above ? '' : `, so below it for the other $${fr(sh[0], sh[1])}$`}.`, `$${fr(sh[0], sh[1])} \\times ${P} = ${(P * sh[0]) / sh[1]}$ hours. The shift $${s}$ and the midline do not matter.`] };
      }],
      [1900, 110, (r) => {
        const N = int(r, 20, 500) / 10, F = pick(r, ['sin', 'cos', 'tan']), q = N / PI, edge = F === 'cos' ? Math.abs(q - Math.round(q)) : Math.abs(q - 0.5 - Math.round(q - 0.5)); if (edge < 0.03) return null;
        let a, b; if (F === 'cos') { const m = Math.floor(N / (2 * PI)); [a, b] = N - 2 * PI * m <= PI ? [-2 * m, 1] : [2 * (m + 1), -1]; } else { const n = Math.round(q); [a, b] = F === 'sin' ? [n * (n % 2 ? 1 : -1), n % 2 ? -1 : 1] : [-n, 1]; }
        const branch = { sin: '[-\\frac{\\pi}{2}, \\frac{\\pi}{2}]', cos: '[0, \\pi]', tan: '(-\\frac{\\pi}{2}, \\frac{\\pi}{2})' }[F], val = round(a * PI + b * N, 2);
        return { kind: 'nums', ask: `$\\arc${F}(\\${F} ${N}) = a\\pi + b \\times ${N}$, where $a$ is an integer and $b$ is $1$ or $-1$. Find $a$ and $b$. The angle $${N}$ is in radians.`, fields: [{ label: '$a$', answer: a }, { label: '$b$', answer: b }],
          steps: [`The answer must lie in $${branch}$ and have the same ${F === 'tan' ? 'tangent' : F === 'sin' ? 'sine' : 'cosine'} as $${N}$.`, F === 'tan' ? 'Tangent repeats every $\\pi$, so subtract whole multiples of $\\pi$ until the angle is in the branch.' : F === 'sin' ? 'Sine is unchanged by $t \\to t + 2\\pi$ and by $t \\to \\pi - t$. So the candidates are $' + N + ' - n\\pi$ for even $n$ and $n\\pi - ' + N + '$ for odd $n$.' : 'Cosine is unchanged by $t \\to t + 2\\pi$ and by $t \\to -t$. So the candidates are $\\pm ' + N + ' + 2n\\pi$.', `$\\frac{${N}}{\\pi} \\approx ${round(q, 2)}$, and the only candidate in the branch is $${times(a, '\\pi') || '0'} ${b > 0 ? '+' : '-'} ${N} \\approx ${val}$.`, 'As the angle grows, the composition traces a zigzag (or for tangent a sawtooth), not the line $y = t$.'] };
      }],
      [2000, 140, (r) => {
        const pool = [[1, 2], [1, 3], [2, 3], [1, 4], [3, 4], [1, 5], [2, 5], [3, 5], [1, 1], [2, 1], [3, 1], [4, 1], [5, 1], [3, 2], [4, 3], [5, 2], [5, 3], [1, 7], [7, 1]], [p1, q1] = pick(r, pool), [p2, q2] = pick(r, pool), s1 = pick(r, [1, 1, -1]), s2 = s1 * pick(r, [1, 1, 1, -1]), A = [s1 * p1, q1], B = [s2 * p2, q2];
        const den = A[1] * B[1] - A[0] * B[0], num = A[0] * B[1] + B[0] * A[1]; if (den === 0 || (A[0] === B[0] && A[1] === B[1] && r() < 0.7)) return null;
        const [cn, cd] = frac2(num * Math.sign(den), Math.abs(den)), prod = (A[0] * B[0]) / (A[1] * B[1]), n = prod > 1 ? Math.sign(A[0]) : 0, ta = fr(A[0], A[1]), tb = fr(B[0], B[1]), pa = (x) => (x.startsWith('-') ? `\\left(${x}\\right)` : x);
        return { kind: 'nums', ask: `$\\arctan ${pa(ta)} + \\arctan ${pa(tb)} = \\arctan c + n\\pi$, where $n$ is $-1$, $0$ or $1$. Find $c$ as a fraction in lowest terms (denominator 1 if it is whole, any minus sign on top) and $n$.`, fields: [{ label: 'c: numerator', answer: cn }, { label: 'c: denominator', answer: cd }, { label: '$n$', answer: n }],
          steps: [`Let the two angles be $\\alpha$ and $\\beta$. From the addition formulas, $\\tan(\\alpha + \\beta) = \\frac{\\tan\\alpha + \\tan\\beta}{1 - \\tan\\alpha\\tan\\beta} = \\frac{${fr(num, A[1] * B[1])}}{${fr(den, A[1] * B[1])}} = ${fr(cn, cd)}$.`, `So $\\alpha + \\beta$ has the same tangent as $\\arctan ${pa(fr(cn, cd))}$, and differs from it by a multiple of $\\pi$.`, prod > 1 ? `Both angles are ${n > 0 ? 'positive' : 'negative'}, and $\\tan\\alpha\\tan\\beta = ${fr(A[0] * B[0], A[1] * B[1])} > 1$ makes $\\cos(\\alpha + \\beta)$ negative: the sum is ${n > 0 ? 'past $\\frac{\\pi}{2}$' : 'below $-\\frac{\\pi}{2}$'}, outside the branch of arctan.` : `$\\tan\\alpha\\tan\\beta = ${fr(A[0] * B[0], A[1] * B[1])} < 1$, so $\\cos(\\alpha + \\beta) = \\cos\\alpha\\cos\\beta(1 - \\tan\\alpha\\tan\\beta) > 0$: the sum is still inside $(-\\frac{\\pi}{2}, \\frac{\\pi}{2})$.`, `So $n = ${n}$.`] };
      }],
    ] },
  ],
};
