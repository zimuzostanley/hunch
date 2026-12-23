// Chapter 30, deeper: where a power series lives, what it can be used for, and the exponential that turns.
import { fact, fr, int, nonzero, nums, num, pick, plus, ratio, red, round, shuffle, term } from './lib.js';
import { flawQ, orderQ, pickQ } from './dk.js';

const N = (x) => round(x, 6), K = (k) => (k === 1 ? '' : k === -1 ? '-' : `${k}`), OO = '\\infty', S = (a, lo = 0) => `\\sum_{n=${lo}}^{${OO}} ${a}`, off = (a, s = 'x') => (a === 0 ? s : `(${s}${a < 0 ? '+' : '-'}${Math.abs(a)})`), cx = (a, b) => plus(a ? term(a) : '', b ? term(b, 'i') : '') || '0', par = (x) => (x < 0 ? `(${x})` : `${x}`);
const TRI = [[3, 4, 5], [4, 3, 5], [5, 12, 13], [12, 5, 13], [8, 15, 17], [15, 8, 17], [6, 8, 10], [8, 6, 10], [7, 24, 25], [20, 21, 29], [9, 12, 15], [12, 9, 15]];

export default {
  30: [
    { id: 'window-of-convergence', name: 'Where a power series lives', lesson: 31, rungs: [
      [1200, 50, (r) => {
        const a = int(r, -9, 9), g = int(r, 2, 9), h = g + int(r, 1, 6), s = r() < 0.5 ? 1 : -1, t = int(r, 0, 2), d = [int(r, 0, g - 1), h + int(r, 1, 4), int(r, g, h)][t], b = a + s * g, c = a - s * h, x = a + (r() < 0.5 ? 1 : -1) * d; if (x === b || x === c) return null;
        const O = ['It converges absolutely', 'It converges, but it need not converge absolutely', 'It diverges', 'It can do either']; const i = [0, 2, 3][t];
        return pickQ(r, `$${S(`c_n${off(a)}^n`)}$ converges at $x = ${b}$ and diverges at $x = ${c}$. What does it do at $x = ${x}$?`, O[i], O.filter((_, k) => k !== i), [
          `Only the distance from the centre ${a} counts. It converges at distance ${g}, so it converges absolutely at every smaller distance, on both sides.`, `It diverges at distance ${h}, so it diverges at every larger distance.`, `Here the distance is ${d}. ${['That is safely inside.', 'That is outside.', `The radius can be anything from ${g} to ${h}, so nothing is settled${d === g || d === h ? ', and the two ends of an interval may differ' : ''}.`][t]}`]);
      }],
      [1500, 80, (r) => {
        const p = int(r, 1, 9), q = int(r, 1, 9), c = int(r, 1, 9), [n, d] = red(p, q); if (n === d) return null; const f = `\\frac{${c}}{${p * p} + ${K(q * q)}x^2}`, E = fr(p, q), sq = fr(q * q, p * p);
        const l0 = `Take out $\\frac{${c}}{${p * p}}$. What is left is $\\frac{1}{1 - u}$ with $u = -${sq}x^2$.`, l1 = 'The geometric series $1 + u + u^2 + \\dots$ converges exactly when $|u| < 1$.', l2 = (e = E) => `So the series in $x$ converges when $|x| < ${e}$, and diverges when $|x| > ${e}$.`, l3 = (e = E) => `At $x = \\pm${e}$ the terms do not tend to 0, so it diverges there too.`;
        return flawQ(r, { claim: `For which $x$ does the series of $${f}$ in powers of $x$ converge?`, lines: [l0, l1, l2(), l3()], sound: 0.2, decoys: ['A function with no gap on the line has a series that converges everywhere', 'The factor in front changes the radius', 'Only whole powers of $u$ may be used', 'The ends always behave alike, so one test is enough'], faults: [
          { at: 2, line: l2(sq === fr(p * p, q * q) ? fr(p, 2 * q) : fr(p * p, q * q)), then: [l3(fr(p * p, q * q))], why: 'The condition is on the square of $x$, so a root must be taken', fix: `$${sq}x^2 < 1$ means $|x| < ${E}$.` },
          { at: 2, line: 'This does not change when $x$ is put back, so it converges when $|x| < 1$ and diverges when $|x| > 1$.', then: ['At $x = \\pm1$ the terms do not tend to 0, so it diverges there too.'], why: 'The condition holds for $u$ and must be turned into one for $x$', fix: `$${sq}x^2 < 1$ means $|x| < ${E}$.` },
          { at: 3, line: `At $x = \\pm${E}$ it is $1 - 1 + 1 - \\dots$, whose totals stay bounded, so it converges there.`, then: [], why: 'Bounded totals that keep jumping have no limit', fix: 'The terms do not tend to 0, so the series diverges at both ends.' }] });
      }],
      [1650, 85, (r) => {
        const b = nonzero(r, -6, 6), k = pick(r, [1, 1, 2, 3]), a = nonzero(r, -6, 6), m = int(r, 1, 3), c = int(r, 1, 12), v = b + k * a; if (!v || Math.abs(v) > 12 || b === 0) return null; const [p, q] = red(c * (-k) ** m, v ** (m + 1)), [rp, rq] = red(Math.abs(v), k); if (q > 2000) return null;
        const ask = `$\\frac{${c}}{${plus(term(b), term(k, 'x'))}}$ is written in powers of $${off(a)}$.`, w = [`Write the bottom with $${off(a)}$: $${plus(term(b), term(k, 'x'))} = ${v} + ${K(k)}${off(a)}$.`, `Take out ${v}: the function is $${fr(c, v)} \\cdot \\frac{1}{1 - u}$ with $u = ${fr(-k, v)}${off(a)}$.`];
        return r() < 0.5 ? ratio(`${ask} Find the coefficient of $${off(a)}^${m}$.`.replace('^1$', '$'), p, q, [...w, `The coefficient is $${fr(c, v)}${m === 1 ? ` \\times ${par(0) && `\\left(${fr(-k, v)}\\right)`}` : ` \\times \\left(${fr(-k, v)}\\right)^${m}`} = ${fr(p, q)}$. No derivative was needed.`]) : ratio(`${ask} What is the radius of convergence?`, rp, rq, [...w, `It converges when $|u| < 1$, that is, $|x ${a < 0 ? '+' : '-'} ${Math.abs(a)}| < ${fr(rp, rq)}$.`, `This is the distance from the centre to $x = ${fr(-b, k)}$, where the function blows up.`]);
      }],
      [1800, 80, (r) => {
        const [u, v, w] = pick(r, TRI), p = int(r, -9, 9), s = r() < 0.5 ? 1 : -1, a = p + s * u, near = r() < 0.4, e = near ? int(r, 1, w - 1) : w + int(r, 1, 9), q = a + (r() < 0.5 ? 1 : -1) * e, R = near ? e : w;
        return num(`$f(x) = \\frac{1}{${off(q)}(x^2 ${p ? `${p > 0 ? '-' : '+'} ${2 * Math.abs(p) === 1 ? '' : 2 * Math.abs(p)}x ` : ''}+ ${p * p + v * v})}$ is written as a series in powers of $${off(a)}$. What is its radius of convergence?`, R, [
          `Look for every place where the bottom is 0, complex ones as well. One is $x = ${q}$, at distance ${e} from the centre ${a}.`, `$x^2 ${p ? `${p > 0 ? '-' : '+'} ${2 * Math.abs(p)}x ` : ''}+ ${p * p + v * v} = ${off(p)}^2 + ${v * v}$ is 0 at $x = ${cx(p, v)}$ and $x = ${cx(p, -v)}$.`.replace('(x)', 'x'), `Those points are ${u} along and ${v} up or down from the centre: distance $\\sqrt{${u * u} + ${v * v}} = ${w}$.`, `The disc of convergence grows until it meets the nearest one, so $R = ${R}$.`, near ? '' : 'Nothing on the real line shows why it stops there. The obstacle is off the line.'].filter(Boolean));
      }],
    ] },
    { id: 'series-at-work', name: 'Reading and using a series', lesson: 30, rungs: [
      [1300, 50, (r) => {
        const k = int(r, 2, 12), c = int(r, 1, 12), m = int(r, 0, 2), t = int(r, 0, 5), xm = ['', 'x', 'x^2'][m], C = c === 1 ? '' : `${c}`, sq = (z) => (z === 1 ? '' : z);
        const F = [
          [`\\frac{(-1)^n ${k}^n x^{2n${m ? `+${m}` : ''}}}{n!}`, `${xm}e^{-${k}x^2}`, [`${xm}e^{-${k}x}`, `${xm}\\cos ${k}x`, `\\frac{${xm || 1}}{1+${k}x^2}`], `Put $u = -${k}x^2$ in $e^u = \\sum \\frac{u^n}{n!}$.`],
          [`(-1)^n ${k}^n x^{2n${m ? `+${m}` : ''}}`, `\\frac{${xm || 1}}{1+${k}x^2}`, [`\\frac{${xm || 1}}{1-${k}x^2}`, `${xm}e^{-${k}x^2}`, `\\frac{${xm || 1}}{1+${k}x}`], `There is no factorial, so this is geometric with ratio $-${k}x^2$.`],
          [`\\frac{(-1)^n ${k}^{2n} x^{2n${m ? `+${m}` : ''}}}{(2n)!}`, `${xm}\\cos ${k}x`, [`${xm}\\sin ${k}x`, `${xm}e^{-${k}x}`, `${xm}\\cos ${k * k}x`], `Only even powers over even factorials, with changing signs: a cosine, with $${k}x$ inside.`],
          [`\\frac{${k}^n x^{n${m ? `+${m}` : ''}}}{n!}`, `${xm}e^{${k}x}`, [`${xm}e^{-${k}x}`, `\\frac{${xm || 1}}{1-${k}x}`, `${k}${xm}e^x`], `Put $u = ${k}x$ in $e^u = \\sum \\frac{u^n}{n!}$.`],
          [`(n+1)${k}^n x^{n${m ? `+${m}` : ''}}`, `\\frac{${xm || 1}}{(1-${k}x)^2}`, [`\\frac{${xm || 1}}{1-${k}x}`, `\\frac{${k}${xm}}{(1-${k}x)^2}`, `\\frac{${xm || 1}}{(1+${k}x)^2}`], `Differentiate $\\frac{1}{1-u} = \\sum u^n$: $\\frac{1}{(1-u)^2} = \\sum (n+1)u^n$. Then put $u = ${k}x$.`],
          [`\\frac{(-1)^n ${k}^{n+1} x^{n+1${m ? `+${m}` : ''}}}{n+1}`.replace('n+1+1', 'n+2').replace('n+1+2', 'n+3'), `${xm}\\ln(1+${k}x)`, [`${xm}\\ln(1-${k}x)`, `${xm}e^{-${k}x}`, `\\frac{${xm || 1}}{1+${k}x}`], `Dividing by $n+1$ is what integrating does: it is $\\int \\frac{du}{1+u}$ with $u = ${k}x$.`]][t]; void sq;
        const W = (z) => `$${C}${C && z.startsWith('\\ln') || !C ? '' : '\\,'}${z}$`;
        return pickQ(r, `Near 0, which function is $${S(`${c === 1 ? '' : `${c} \\cdot `}${F[0]}`)}$?`, W(F[1]), F[2].map(W), [F[3], `${m ? `The factor $${xm}$ only shifts every power. ` : ''}Check with the first two terms.`]);
      }],
      [1550, 80, (r) => {
        const a = int(r, 1, 12), b = int(r, 1, 12), c = int(r, 1, 9), t = pick(r, [0, 0, 1, 2, 2]);
        if (t === 0) return ratio(`Find $\\lim_{x \\to 0} \\frac{e^{${K(a)}x^2} - \\cos ${K(b)}x}{x \\sin ${K(c)}x}$.`, 2 * a + b * b, 2 * c, [`$e^{${K(a)}x^2} = 1 + ${K(a)}x^2 + \\dots$ and $\\cos ${K(b)}x = 1 - ${fr(b * b, 2)}x^2 + \\dots$`, `On top the ones cancel, and $${fr(2 * a + b * b, 2)}x^2$ leads.`, `Below, $x \\sin ${K(c)}x = ${K(c)}x^2 - \\dots$`, `The rest is of higher order and dies out, so the limit is $${fr(2 * a + b * b, 2 * c)}$.`]);
        if (t === 1) return ratio(`Find $\\lim_{x \\to 0} \\frac{\\sin ${K(a)}x - ${K(a)}x\\cos ${K(b)}x}{x^3}$.`, 3 * a * b * b - a ** 3, 6, [`$\\sin ${K(a)}x = ${K(a)}x - ${fr(a ** 3, 6)}x^3 + \\dots$`, `$${K(a)}x\\cos ${K(b)}x = ${K(a)}x - ${fr(a * b * b, 2)}x^3 + \\dots$`, `The first powers cancel. What leads is $\\left(${fr(a * b * b, 2)} - ${fr(a ** 3, 6)}\\right)x^3$.`, 'By l’Hôpital’s rule this would take three rounds, and would not show where the number comes from.']);
        return ratio(`Find $\\lim_{x \\to 0} \\frac{\\ln(1 + ${K(a)}x) - ${K(a)}x}{${c > 1 ? `${c}(1 - \\cos ${K(b)}x)` : `1 - \\cos ${K(b)}x`}}$.`, -a * a, b * b * c, [`$\\ln(1 + ${K(a)}x) = ${K(a)}x - ${fr(a * a, 2)}x^2 + \\dots$`, `$1 - \\cos ${K(b)}x = ${fr(b * b, 2)}x^2 - \\dots$`, `So the quotient tends to $-${fr(a * a, 2)} \\div ${fr(b * b * c, 2)} = ${fr(-a * a, b * b * c)}$.`]);
      }],
      [1650, 75, (r) => {
        const t = pick(r, [0, 0, 1, 2]);
        if (t === 0) { const q = int(r, 3, 60), p = int(r, 1, q - 1), [n, d] = red(p, q), alt = r() < 0.5; return ratio(`$${S(`\\frac{${alt ? '(-1)^{n-1}' : '1'}}{n}\\left(${fr(n, d)}\\right)^n`, 1)} = \\ln R$. Find $R$.`, alt ? d + n : d, alt ? d : d - n, [`$\\ln(1 + x) = x - \\frac{x^2}{2} + \\frac{x^3}{3} - \\dots$ Dividing by $n$ is the mark of a logarithm.`, alt ? `The signs change, so put $x = ${fr(n, d)}$.` : `All signs are plus, so put $x = -${fr(n, d)}$ and turn the sign round: the sum is $-\\ln\\left(1 - ${fr(n, d)}\\right)$.`, `So $R = ${alt ? fr(d + n, d) : fr(d, d - n)}$.`]); }
        const a = int(r, 2, 9), k = int(r, 1, 3), c = int(r, 1, 20); if (a ** k > 200) return null;
        if (t === 1) return num(`Find $${S(`\\frac{${c === 1 ? '' : c}(${K(k)}\\ln ${a})^n}{n!}`, 1).replace('{(', '{(')}$. Mind where the sum starts.`, c * (a ** k - 1), [`$\\sum_{n=0}^{\\infty} \\frac{u^n}{n!} = e^u$, here with $u = ${K(k)}\\ln ${a}$.`, `$e^{${K(k)}\\ln ${a}} = ${a}${k > 1 ? `^${k} = ${a ** k}` : ''}$.`, `The sum starts at $n = 1$, so the first term, 1, is missing: $${c === 1 ? '' : `${c} \\times `}(${a ** k} - 1) = ${c * (a ** k - 1)}$.`]);
        const m = int(r, 2, 13), j = int(r, 1, 20); return ratio(`Find $${S(`\\frac{${K(j)}n}{${m}^n}`, 1)}$.`, j * m, (m - 1) ** 2, [`Start from $\\frac{1}{1-x} = \\sum x^n$ and differentiate: $\\frac{1}{(1-x)^2} = \\sum nx^{n-1}$.`, 'Multiply by $x$: $\\frac{x}{(1-x)^2} = \\sum nx^n$.', `At $x = \\frac{1}{${m}}$ this is $\\frac{1/${m}}{(${m - 1}/${m})^2} = ${fr(m, (m - 1) ** 2)}$${j > 1 ? `. Times ${j}: $${fr(j * m, (m - 1) ** 2)}$` : ''}.`]);
      }],
      [1700, 90, (r) => {
        const b = int(r, 2, 60), x = (r() < 0.5 ? -1 : 1) * int(r, 1, b - 1), q = fr(Math.abs(x), b), s = r() < 0.5 ? -b : b;
        return orderQ(`If $${S(`c_n ${par(s)}^n`)}$ converges, then $${S(`c_n ${par(x)}^n`)}$ converges absolutely.`, [`The terms $c_n ${par(s)}^n$ of a convergent series tend to 0.`, `So they are bounded: some $M$ has $|c_n ${par(s)}^n| \\le M$ for all $n$.`, `Hence $|c_n ${par(x)}^n| = |c_n ${par(s)}^n| \\cdot \\left(${q}\\right)^n \\le M\\left(${q}\\right)^n$.`, `The bounds on the right form a geometric series with ratio $${q}$, which is below 1, so they add up.`, 'By comparison, the sizes $|c_n x^n|$ add up as well.'.replace('c_n x^n', `c_n ${par(x)}^n`)], ['The first series need not converge absolutely. All that is used is that its terms stay bounded.', 'This is why a power series can have no gaps: converging far out forces converging nearer in.']);
      }],
      [1900, 120, (r) => {
        const a = nonzero(r, -6, 6), b = nonzero(r, -9, 9), m = pick(r, [3, 4]), v = m === 3 ? [a ** 3 + 3 * a * b, 6] : [a ** 4 + 6 * a * a * b + 3 * b * b, 24], h = int(r, 1, 9), J = (n, d) => fr(h * n, d); const L = plus(term(a, 'y'), term(b, 'xy'));
        const c2 = [a * a + b, 2], c3 = [a ** 3 + 3 * a * b, 6];
        return ratio(`$y$ satisfies $y' = ${L}$ and $y(0) = ${h}$. Find the coefficient of $x^${m}$ in its power series.`, h * v[0], v[1], [`Write $y = c_0 + c_1\\,x + c_2\\,x^2 + \\dots$ with $c_0 = ${h}$, and compare the powers of $x$ on both sides.`, `The coefficient of $x^n$ gives $(n+1)c_{n+1} = ${plus(term(a, 'c_n'), term(b, 'c_{n-1}'))}$.`, `$c_1 = ${a * h}$, and $2c_2 = ${K(a)}c_1 ${b < 0 ? '-' : '+'} ${K(Math.abs(b))}c_0$, so $c_2 = ${J(...c2)}$.`, `$3c_3 = ${K(a)}c_2 ${b < 0 ? '-' : '+'} ${K(Math.abs(b))}c_1$, so $c_3 = ${J(...c3)}$.`, ...(m === 4 ? [`$4c_4 = ${K(a)}c_3 ${b < 0 ? '-' : '+'} ${K(Math.abs(b))}c_2$, so $c_4 = ${J(...v)}$.`] : []), 'The equation fixes every coefficient in turn, even when no formula for $y$ is known.']);
      }],
    ] },
    { id: 'complex-turns', name: 'Numbers that turn', lesson: '30.1', rungs: [
      [1200, 45, (r) => {
        const [a, b, c, d] = [nonzero(r, -6, 6), nonzero(r, -6, 6), nonzero(r, -6, 6), nonzero(r, -6, 6)], x = a * c - b * d, y = a * d + b * c;
        return nums(`Work out $(${cx(a, b)})(${cx(c, d)}) = A + Bi$.`, [['A', x], ['B', y]], [`Multiply out: $${a * c} ${a * d < 0 ? '-' : '+'} ${Math.abs(a * d)}i ${b * c < 0 ? '-' : '+'} ${Math.abs(b * c)}i ${b * d < 0 ? '-' : '+'} ${Math.abs(b * d)}i^2$.`, `$i^2 = -1$, so the last part is $${-b * d}$.`, `That gives $${cx(x, y)}$.`, `Check by lengths, which multiply: $${a * a + b * b} \\times ${c * c + d * d} = ${x * x + y * y}$, and $${par(x)}^2 + ${par(y)}^2 = ${x * x + y * y}$.`]);
      }],
      [1450, 65, (r) => {
        const [cx0, cy, u, v] = [int(r, -6, 6), int(r, -6, 6), nonzero(r, -6, 6), nonzero(r, -6, 6)], t = int(r, 0, 2), [m, w] = [['a quarter turn counterclockwise', [-v, u]], ['a quarter turn clockwise', [v, -u]], ['a half turn', [-u, -v]]][t], M = ['$i$', '$-i$', '$-1$'][t]; if (!cx0 && !cy) return null;
        return nums(`The point $(${cx0 + u}, ${cy + v})$ is given ${m} about the point $(${cx0}, ${cy})$. Where does it land?`, [['$x$', cx0 + w[0]], ['$y$', cy + w[1]]], [`Multiplying by ${M} turns about 0, not about $(${cx0}, ${cy})$. So first look from there: the arrow is $${cx(u, v)}$.`, `Multiply it by ${M}: $${cx(...w)}$.`, `Add the centre back: $${cx(cx0 + w[0], cy + w[1])}$, the point $(${cx0 + w[0]}, ${cy + w[1]})$.`]);
      }],
      [1600, 80, (r) => {
        const s = r() < 0.5 ? 1 : -1, t = r() < 0.5 ? 1 : -1, n = int(r, 4, 15), m = int(r, 1, 30); let [x, y] = [m, 0]; for (let i = 0; i < n; i++) [x, y] = [x * s - y * t, x * t + y * s]; const deg = s > 0 ? (t > 0 ? 45 : -45) : t > 0 ? 135 : -135, tot = deg * n, back = ((tot % 360) + 360) % 360, B = cx(s, t);
        return nums(`Work out $${m === 1 ? '' : m}(${B})^{${n}} = A + Bi$.`, [['A', x || 0], ['B', y || 0]], [`$${B}$ has length $\\sqrt2$ and angle $${deg}°$.`, `Powers multiply lengths and add angles: length $\\sqrt2^{${n}}$, angle $${n} \\times ${par(deg)}° = ${tot}°$.`, `Full turns do not matter, so that is the direction of $${back}°$.`, `$\\sqrt2^{${n}} = ${n % 2 ? `${2 ** ((n - 1) / 2)}\\sqrt2` : 2 ** (n / 2)}$${m > 1 ? `, times ${m}` : ''}. In that direction it is $${cx(x || 0, y || 0)}$.`]);
      }],
      [1700, 80, (r) => {
        const [a, b, c] = pick(r, TRI), w = int(r, 2, 15), s = r() < 0.5 ? 1 : -1, g = int(r, 1, 6);
        return nums(`A point moves along a line. Its place at time $t$ is $${a * g}\\cos ${w}t ${s < 0 ? '-' : '+'} ${b * g}\\sin ${w}t$. How far from 0 does it get, and what is its greatest speed?`, [['Distance', c * g], ['Speed', c * g * w]], [`It is the shadow on the real axis of $(${cx(a * g, -s * b * g)})\\,e^{${w}it}$.`, `That is one arrow of length $\\sqrt{${a * g}^2 + ${b * g}^2} = ${c * g}$, spinning at ${w} radians per second.`, `So the shadow is a single wave of height ${c * g}. The two waves do not peak together, so their heights do not add.`, `Differentiating multiplies by $${w}i$: a quarter turn, and ${w} times the length. The greatest speed is ${w * c * g}.`]);
      }],
      [1800, 90, (r) => {
        const m = int(r, 1, 6), k = pick(r, [[1, 2], [2, 1], [3, 1], [3, 2], [1, 3], [2, 3], [4, 1]]), q = pick(r, [2, 3, 4, 5]), b = int(r, 1, 9), D = q ** int(r, 1, 3) * int(r, 1, 9), turns = m * k[0] / k[1]; const A = D * q ** k[1], B = D, [n, d] = [k[0], k[1]], e = n; void turns; const C = A / q ** e; if (Math.abs(C * 1000 - Math.round(C * 1000)) > 1e-9) return null; const T = m * d;
        return num(`$z(t) = ${A}e^{(-a + ${K(b)}i)t}$ with $a > 0$. After ${T} full turn${T > 1 ? 's' : ''} its distance from 0 is ${B}. What is the distance after ${m * n} full turn${m * n > 1 ? 's' : ''}?`, N(C), [`$|z| = ${A}e^{-at}$. The part $e^{${K(b)}it}$ only turns.`, `Equal numbers of turns take equal times, so each turn shrinks the distance by the same factor.`, `${T} turn${T > 1 ? 's shrink' : ' shrinks'} it by the factor ${q ** d}${m === T ? '' : `, so ${m} turn${m > 1 ? 's shrink' : ' shrinks'} it by the factor ${q}`}.`, `${m * n} turn${m * n > 1 ? 's' : ''}: $${A} \\div ${q ** n} = ${N(C)}$. Neither $a$ nor ${b === 1 ? 'the speed of turning' : `the ${b}`} was needed.`]);
      }],
      [2000, 140, (r) => {
        const q = int(r, 2, 6), p = nonzero(r, -(q - 1), q - 1), [n, d] = pick(r, [[1, 2], [1, 3], [2, 3], [1, 4], [3, 4], [1, 5], [2, 5], [3, 5], [4, 5]]), sn = r() < 0.5 ? 1 : -1, c = int(r, 1, 9), [cp, cq] = red(p, q); void shuffle;
        // sum r^n cos(n theta) = (1 - r c)/(1 - 2 r c + r^2)
        const R = sn * n, top = d * (d * cq - R * cp), bot = d * d * cq - 2 * R * d * cp + R * R * cq;
        return ratio(`$\\cos\\theta = ${fr(cp, cq)}$. Find $${S(`${c === 1 ? '' : c}\\left(${fr(R, d)}\\right)^n \\cos n\\theta`)}$.`, c * top, bot, [`$\\cos n\\theta$ is the real part of $e^{in\\theta} = (e^{i\\theta})^n$. So this is the real part of a geometric series with ratio $w = ${fr(R, d)}e^{i\\theta}$.`, `$|w| = ${fr(n, d)}$, below 1, so it adds up to $\\frac{1}{1 - w}$.`, `The real part of $\\frac{1}{1-w}$ is the real part of $1 - w$ divided by $|1 - w|^2$.`, `With $\\rho = ${fr(R, d)}$: $1 - \\rho\\cos\\theta = ${fr(d * cq - R * cp, d * cq)}$ and $|1 - w|^2 = 1 - 2\\rho\\cos\\theta + \\rho^2 = ${fr(bot, d * d * cq)}$.`, `The value is $${fr(c * top, bot)}$${c > 1 ? `, with the factor ${c}` : ''}.`]);
      }],
    ] },
  ],
};
void fact;
