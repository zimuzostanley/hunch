// Chapter 24, deeper: what partial fractions must look like, waves that cancel, and roots that are sides of a triangle.
import { bare, fr, int, nonzero, nums, off, par, pick, plus, ratio, red, round, several, shuffle, term } from './lib.js';
import { flawQ, orderQ, pickQ } from './dk.js';

const I = (a, b, f, v = 'x') => `\\int_{${a}}^{${b}} ${f}\\,d${v}`, K = (k) => (k === 1 ? '' : k === -1 ? '-' : `${k}`), N = (x) => round(x, 6), pw = (m) => (m > 1 ? `^${m}` : ''), pl = (s) => (s.startsWith('-') ? s : `+${s}`);
const TRI = [[3, 4, 5], [4, 3, 5], [5, 12, 13], [12, 5, 13], [8, 15, 17], [15, 8, 17], [20, 21, 29], [21, 20, 29], [7, 24, 25], [24, 7, 25]];

export default {
  24: [
    { id: 'fractions-by-insight', name: 'What the pieces must look like', lesson: 24, rungs: [
      [1250, 50, (r) => {
        const [a, b] = several(r, -7, 7, 2), c = int(r, 1, 9), e = [int(r, 1, 4), int(r, 0, 3), int(r, 0, 3)], d = e[0] + e[1] + 2 * e[2]; if (d < 4 || e.filter(Boolean).length < 2) return null; const t = int(r, 0, 1), top = plus(term(int(r, 1, 9), `x^{${int(r, 2, d - 1)}}`), term(nonzero(r, -9, 9)));
        const Q = [off(a) + pw(e[0]), e[1] && off(b) + pw(e[1]), e[2] && `(x^2+${c})${pw(e[2])}`].filter(Boolean).join('\\,'), arc = e[0] + e[1] + e[2];
        if (t && !e[2]) return null;
        return { kind: 'num', ask: `$\\frac{${top}}{${Q}}$ is split into partial fractions, with every term that the bottom calls for. How many ${t ? 'fractions are there' : 'constants have to be found'}?`, answer: t ? arc : d, steps: [
          `A factor $(x - r)^m$ calls for one fraction for each power from 1 to $m$, with one constant each.`, e[2] ? `Here the quadratic factor cannot be split. It calls for ${e[2] === 1 ? 'one fraction' : `${e[2]} fractions`}, with a top $Bx + C$, so two constants each.` : 'There is no quadratic factor here that refuses to split.',
          t ? `Fractions: $${[e[0], e[1], e[2]].filter(Boolean).join(' + ')} = ${arc}$.` : `Constants: $${[e[0], e[1], 2 * e[2]].filter(Boolean).join(' + ')} = ${d}$, the degree of the bottom.`, `The top could be any polynomial of degree below $${d}$, and that has $${d}$ coefficients. So the number of constants has to be $${d}$.`] };
      }],
      [1450, 60, (r) => {
        const O = ['Logarithms only', 'Powers only', 'A logarithm and a power', 'A logarithm and an arctangent', 'An arctangent only'], t = int(r, 0, 5), k = nonzero(r, -9, 9), a = nonzero(r, -9, 9), [p, q] = several(r, -9, 9, 2), s = int(r, 1, 9), m = int(r, 1, 9); if (t === 2 && -a * k === 0) return null;
        const [f, i, why] = [
          () => [`\\frac{${k * (p - q)}}{${off(p)}${off(q)}}`, 0, `The bottom has two different factors, so the pieces are $\\frac{${k}}{${bare(p)}}$ and $\\frac{${-k}}{${bare(q)}}$.`],
          () => [`\\frac{${k}}{${off(a)}^${pick(r, [2, 3, 4])}}`, 1, `It is one piece already, a power of $${bare(a)}$. There is nothing over the first power.`],
          () => [`\\frac{${plus(term(k, 'x'), term(-k * a + m))}}{${off(a)}^2}`, 2, `The top is $${k}${off(a)} + ${m}$, so the pieces are $\\frac{${k}}{${bare(a)}}$ and $\\frac{${m}}{${off(a)}^2}$.`],
          () => [`\\frac{${plus(term(k, 'x'), term(m))}}{x^2+${s * s}}`, 3, 'Split the top. The $x$ part is a multiple of the derivative of the bottom, and the constant part is not.'],
          () => [`\\frac{${k}}{x^2${pl(term(-2 * a, 'x'))}+${a * a + s * s}}`, 4, `The bottom is $${off(a)}^2 + ${s * s}$, with no real roots, and the top has no $x$ in it.`],
          () => [`\\frac{${plus(term(2 * k, 'x'), term(-2 * k * a))}}{x^2${pl(term(-2 * a, 'x'))}+${a * a + s * s}}`, 0, 'The top is an exact multiple of the derivative of the bottom, so nothing is left over for an arctangent.']][t]();
        return pickQ(r, `What does an antiderivative of $${f}$ contain?`, O[i], shuffle(r, O.filter((_, j) => j !== i)).slice(0, 3), [why, ['A first power below gives a logarithm.', 'A higher power below gives a power.', 'The first gives a logarithm, the second a power.', 'The first gives $\\ln$ of the bottom, the second an arctangent.', 'After a shift this is $\\frac{1}{u^2 + s^2}$, which gives an arctangent.', ''][i], 'The kinds of function in the answer can be read off before any constant is found.'].filter(Boolean));
      }],
      [1600, 80, (r) => {
        const R = several(r, -9, 9, 3), p = pick(r, [0, nonzero(r, -9, 9), nonzero(r, -9, 9)]), q = nonzero(r, -9, 9), s = int(r, -9, 9), S = R[0] + R[1] + R[2], t = r() < 0.55, v = t ? q + p * S : p, bad = R.some((x) => p * x * x + q * x + s === 0); if (bad) return null; const names = ['A', 'B', 'C'], w = t ? join3(R.map((x, i) => (x ? `${K(x)}${names[i]}` : ''))) : 'A + B + C';
        return { kind: 'num', ask: `$\\frac{${plus(term(p, 'x^2'), term(q, 'x'), term(s))}}{${R.map((x) => off(x)).join('')}} = \\frac{A}{${bare(R[0])}} + \\frac{B}{${bare(R[1])}} + \\frac{C}{${bare(R[2])}}$. Find $${w}$. There is a way without finding $A$, $B$ and $C$.`, answer: v, steps: [
          'Clear the bottoms and compare the highest powers, or let $x$ be huge.', `Multiply both sides by $x$ and let $x \\to \\infty$: the right side tends to $A + B + C$, and the left side to $${p}$, the coefficient of $x^2$ on top.`, ...(t ? [`One order further: $\\frac{A}{x - r} = \\frac{A}{x} + \\frac{rA}{x^2} + \\dots$, so the sum asked for is the coefficient of $\\frac{1}{x^2}$ on the left.`, `The bottom is $x^3 ${-S < 0 ? '-' : '+'} ${Math.abs(S)}x^2 + \\dots$, so the left side is $\\frac{${p}}{x} + \\frac{${q} + ${par(p)} \\times ${par(S)}}{x^2} + \\dots$ and the answer is $${v}$.`] : [p ? `So $A + B + C = ${p}$.` : 'So $A + B + C = 0$. When the top is that small, the logarithms balance and the antiderivative levels off far out.'])] };
      }],
      [1700, 110, (r) => {
        const [a, b] = several(r, -6, 6, 2), p = int(r, -7, 7), q = int(r, -9, 9), P = (x) => x * x + p * x + q, D = a - b, top = plus('x^2', term(p, 'x'), term(q)); if (!P(a) || !P(b) || P(a) % D || P(b) % D) return null;
        const A = P(a) / D, B = -P(b) / D, bot = `${off(a)}${off(b)}`, L = (k, x) => `${k < 0 ? '-' : '+'} ${K(Math.abs(k))}\\ln|${bare(x)}|`, first = (k, x) => `${K(k)}\\ln|${bare(x)}|`, set = (one) => `$\\frac{${top}}{${bot}} = ${one ? '1 + ' : ''}\\frac{A}{${bare(a)}} + \\frac{B}{${bare(b)}}$`;
        const l1 = (k) => `Cover up $${bare(a)}$ and put $x = ${a}$ in the rest: $A = ${k}$.`, l2 = `Cover up $${bare(b)}$ and put $x = ${b}$ in the rest: $B = ${B}$.`, end = (one, k) => `An antiderivative is $${one ? `x ${L(k, a)}` : first(k, a)} ${L(B, b)}$.`;
        return flawQ(r, { claim: `An antiderivative of $\\frac{${top}}{${bot}}$.`, sound: 0.2, lines: [`Set ${set(true)} for all $x$ other than $${a}$ and $${b}$.`, l1(A), l2, end(true, A)], decoys: ['A root of the bottom may not be put in for $x$, even after clearing', 'The absolute value signs are not allowed in a logarithm', 'Each of the two factors calls for a top of the form $Ax + B$', 'The two logarithms must have opposite coefficients'], faults: [
          { at: 0, line: `Set ${set(false)} for all $x$ other than $${a}$ and $${b}$.`, then: [l1(A), l2, end(false, A)], why: 'For large $x$ the left side is near 1 and the right side is near 0', fix: 'Top and bottom have the same degree, so divide first. That gives the extra 1, and $x$ in the answer.' },
          { at: 1, line: l1(-A), then: [l2, end(true, -A)], why: 'The factor left in the bottom was taken with the wrong sign', fix: `With $x = ${a}$, what is left below is $${a} - ${par(b)} = ${D}$, so $A = \\frac{${P(a)}}{${D}} = ${A}$.` },
          { at: 3, line: `An antiderivative is $1 ${L(A, a)} ${L(B, b)}$.`, then: [], why: 'The constant term was not integrated', fix: 'The 1 integrates to $x$.' }] });
      }],
      [1800, 110, (r) => {
        const [a, b] = several(r, -6, 6, 2), c = nonzero(r, -9, 9), simple = r() < 0.35, d = simple ? -b * b - c * b : a * a - 2 * a * b - c * b; if (!b || Math.abs(d) > 99) return null; const top = plus('x^2', 'cx', term(d)); if (!d) return null;
        return { kind: 'num', ask: `For which number $c$ does an antiderivative of $\\frac{${top}}{${off(a)}^2${off(b)}}$ contain no $\\ln|${bare(simple ? b : a)}|$?`, answer: c, steps: simple ? [
          `The logarithm comes from the piece $\\frac{D}{${bare(b)}}$, so we need $D = 0$.`, `Cover up $${bare(b)}$ and put $x = ${b}$: $D$ is the top at $${b}$, divided by $${(b - a) ** 2}$.`, `So the top must be 0 at $x = ${b}$: $${b * b} ${b < 0 ? '-' : '+'} ${K(Math.abs(b))}c ${d < 0 ? '-' : '+'} ${Math.abs(d)} = 0$, and $c = ${c}$.`, 'Then the factor cancels from top and bottom, which is why it leaves no trace.'] : [
          `That logarithm comes from $\\frac{A}{${bare(a)}}$, next to $\\frac{B}{${off(a)}^2}$ and $\\frac{D}{${bare(b)}}$. We need $A = 0$.`, `Then $${top} = B${off(b)} + D${off(a)}^2$. The $x^2$ coefficients give $D = 1$.`, `The $x$ coefficients give $c = B ${-2 * a < 0 ? '-' : '+'} ${Math.abs(2 * a)}$, and the constants give $${d} = ${K(-b)}B + ${a * a}$.`, `So $B = ${c + 2 * a}$ and $c = ${c}$.`] };
      }],
      [1900, 120, (r) => {
        const [a, b, c] = several(r, -14, 14, 3).sort((x, y) => x - y), Q = [a, b, c].map((x) => off(x)), v = [(a - b) * (a - c), (b - a) * (b - c), (c - a) * (c - b)];
        return orderQ(`Every $\\frac{P(x)}{${Q.join('')}}$, with $P$ of degree 2 at most, is a sum $\\frac{A}{${bare(a)}} + \\frac{B}{${bare(b)}} + \\frac{C}{${bare(c)}}$.`, [`Clear the bottoms: we must write $P$ as $A${Q[1]}${Q[2]} + B${Q[0]}${Q[2]} + C${Q[0]}${Q[1]}$, a sum of three blocks.`, `Could some sum of the blocks be 0 for every $x$? Put $x = ${a}$: two blocks vanish, and what is left is $${v[0]}A = 0$. So $A = 0$.`, `Put $x = ${b}$ and $x = ${c}$ in the same way: $${v[1]}B = 0$ and $${v[2]}C = 0$. So only $A = B = C = 0$ gives 0.`, 'So no block can be made from the other two: they are three independent blocks.', 'A polynomial of degree 2 at most has three coefficients, and three independent blocks reach every one of them. So $P$ is reached.'], ['The roots are different, so none of the three numbers in front is 0.', 'The same step, putting in a root, later finds each constant. That is the cover-up method.']);
      }],
    ] },
    { id: 'waves', name: 'Averages and products of waves', lesson: '24.2', rungs: [
      [1300, 50, (r) => {
        const a = nonzero(r, -9, 9), b = nonzero(r, -9, 9), c = int(r, -9, 9), [m, n] = [int(r, 1, 9), int(r, 1, 9)], k = int(r, 1, 6), v = k * ((a + b) / 2 + c);
        return { kind: 'num', ask: `$\\int_0^{${K(k)}\\pi} (${plus(term(a, `\\sin^2 ${K(m)}x`), term(b, `\\cos^2 ${K(n)}x`), term(c))})\\,dx = K\\pi$. Find $K$.`, answer: v, steps: [
          `$\\sin^2$ and $\\cos^2$ of the same angle add up to 1, and over whole periods they have equal averages. So each averages $\\frac12$.`, `The interval holds a whole number of periods of both squares, whatever the frequencies $${m}$ and $${n}$.`, `So the average of the integrand is $\\frac{${a}}{2} + \\frac{${b}}{2} ${c < 0 ? '-' : '+'} ${Math.abs(c)} = ${N(v / k)}$, and $K = ${k === 1 ? '' : `${k} \\times ${par(N(v / k))} = `}${v}$.`] };
      }],
      [1550, 70, (r) => {
        const fs = several(r, 1, 9, 3), c = [nonzero(r, -9, 9), nonzero(r, -9, 9), nonzero(r, -9, 9)], a0 = int(r, -5, 5), w = [0, 1, 2].map(() => (r() < 0.5 ? 'sin' : 'cos')), t = r() < 0.75 ? 0 : 1, g = t ? (w[0] === 'sin' ? 'cos' : 'sin') : w[0], extra = r() < 0.5 && !t, x2 = nonzero(r, -9, 9), v = t ? 0 : c[0]; const parts = fs.map((n, i) => term(c[i], `\\${w[i]} ${K(n)}x`)); if (extra) parts.push(term(x2, `\\${w[0] === 'sin' ? 'cos' : 'sin'} ${K(fs[0])}x`));
        return { kind: 'num', ask: `$f(x) = ${plus(...shuffle(r, parts), term(a0))}$. Then $\\int_0^{2\\pi} f(x)\\${g} ${K(fs[0])}x\\,dx = K\\pi$. Find $K$.`, answer: v, steps: [
          'A product of two waves is a sum of two waves, with the sum and the difference of the frequencies. Over $[0, 2\\pi]$ each of those integrates to 0.', `The one exception is a wave times itself: $\\${g}^2$ averages $\\frac12$, which gives $\\pi$.`, t ? `$f$ has no term in $\\${g} ${K(fs[0])}x$. The term in $\\${w[0]} ${K(fs[0])}x$ does not count: sine times cosine of one angle is $\\frac12\\sin$ of twice the angle, and integrates to 0.` : `So only the term $${term(c[0], `\\${g} ${K(fs[0])}x`)}$ survives.`, `$K = ${v}$. This is how one frequency is picked out of a signal.`] };
      }],
      [1700, 80, (r) => {
        const [m, n, l] = several(r, 1, 12, 3), [a, b, c] = [nonzero(r, -9, 9), nonzero(r, -9, 9), nonzero(r, -6, 6)], z = int(r, 0, 1), w = [0, 1, 2].map(() => (r() < 0.5 ? 'sin' : 'cos')), t = [term(a, `\\${w[0]} ${K(m)}x`), term(b, `\\${w[1]} ${K(n)}x`)], f = z ? plus(...t, term(c)) : plus(...t, term(c, `\\${w[2]} ${K(l)}x`)), v = a * a + b * b + (z ? 2 : 1) * c * c;
        return { kind: 'num', ask: `$\\int_0^{2\\pi} \\left(${f}\\right)^2 dx = K\\pi$. Find $K$.`, answer: v, steps: [
          'Multiply out: three squares and three cross terms.', `Every cross term is a product of ${z ? 'different waves, or of a wave and a constant' : 'waves with different frequencies'}, and integrates to 0 over $[0, 2\\pi]$.`, `Each squared wave gives $\\pi$ times the square of its coefficient${z ? `. The constant gives $2\\pi \\times ${c * c}$, since a constant does not average a half` : ''}.`, `$K = ${a * a} + ${b * b} + ${(z ? 2 : 1) * c * c} = ${v}$. It works like Pythagoras: the waves behave like directions at right angles.`] };
      }],
      [1900, 130, (r) => {
        const k = nonzero(r, -9, 9), c = int(r, -9, 9), n = int(r, 1, 12), f = plus(term(k, 'x'), term(c));
        return ratio(`For which number $a$ is $\\int_0^{2\\pi} (${f} - a\\sin ${K(n)}x)^2\\,dx$ as small as possible?`, -2 * k, n, [
          `Multiply out. As a function of $a$ this is a quadratic: $\\pi a^2 - 2a\\int_0^{2\\pi} (${f})\\sin ${K(n)}x\\,dx$ plus a constant, since $\\sin^2$ averages $\\frac12$.`, `It is least at $a = \\frac{1}{\\pi}\\int_0^{2\\pi} (${f})\\sin ${K(n)}x\\,dx$.`, `By parts, $\\int_0^{2\\pi} x\\sin ${K(n)}x\\,dx = -\\frac{2\\pi}{${n}}$${n === 1 ? ', that is $-2\\pi$' : ''}, and a constant times the sine gives 0.`, `So $a = ${fr(-2 * k, n)}$. The constant $${c}$ plays no part.`]);
      }],
    ] },
    { id: 'triangles', name: 'Roots as sides of a triangle', lesson: '24.1', rungs: [
      [1350, 60, (r) => {
        const a = int(r, 2, 12), t = int(r, 0, 2), A = a * a, [sub, inn, F] = [
          ['\\sin', `\\sqrt{${A} - x^2}`, { cos: ['\\cos\\theta', 'R/a'], tan: ['\\tan\\theta', 'x/R'], s2: ['\\sin 2\\theta', '2xR/A'] }],
          ['\\tan', `\\sqrt{x^2 + ${A}}`, { sin: ['\\sin\\theta', 'x/R'], cos: ['\\cos\\theta', 'a/R'], sec: ['\\sec\\theta', 'R/a'] }],
          ['\\sec', `\\sqrt{x^2 - ${A}}`, { sin: ['\\sin\\theta', 'R/x'], tan: ['\\tan\\theta', 'R/a'], cos: ['\\cos\\theta', 'a/x'] }]][t];
        const T = { 'R/a': `\\frac{${inn}}{${a}}`, 'x/R': `\\frac{x}{${inn}}`, '2xR/A': `\\frac{2x${inn}}{${A}}`, 'a/R': `\\frac{${a}}{${inn}}`, 'R/x': `\\frac{${inn}}{x}`, 'a/x': `\\frac{${a}}{x}`, 'x/a': `\\frac{x}{${a}}` }, [w, v] = F[pick(r, Object.keys(F))], c = int(r, 1, 9);
        return pickQ(r, `You put $x = ${a}${sub}\\theta$ with $\\theta$ acute, and the answer contains $${K(c)}${w}$. What is $${w}$ in terms of $x$?`, `$${T[v]}$`, shuffle(r, Object.keys(T).filter((z) => z !== v)).slice(0, 3).map((z) => `$${T[z]}$`), [
          `Draw a right triangle with $${sub}\\theta = \\frac{x}{${a}}$. ${['The side opposite $\\theta$ is $x$ and the long side is', 'The side opposite $\\theta$ is $x$ and the side next to it is', 'The long side is $x$ and the side next to $\\theta$ is'][t]} $${a}$.`, `By Pythagoras the third side is $${inn}$.`, v === '2xR/A' ? `$\\sin 2\\theta = 2\\sin\\theta\\cos\\theta = 2 \\cdot \\frac{x}{${a}} \\cdot \\frac{${inn}}{${a}}$.` : `Read the ratio off the triangle: $${w} = ${T[v]}$.`]);
      }],
      [1600, 100, (r) => {
        const a = pick(r, [2, 4, 6, 12]), w = int(r, 0, 2), p = int(r, -6, 6), c = int(r, 1, 12), h = [`${a / 2}`, `${K(a / 2)}\\sqrt3`, `${K(a / 2)}\\sqrt2`][w], A = (c * a * a) / [12, 6, 8][w], B = (c * a * a) / [8, 8, 4][w], R = ['\\sqrt3', '\\sqrt3', ''][w]; if (A % 1 || B % 1) return null; const ang = ['\\frac{\\pi}{6}', '\\frac{\\pi}{3}', '\\frac{\\pi}{4}'][w], q = a * a - p * p, hi = w === 0 ? p + a / 2 : p ? `${p}+${h}` : h;
        return nums(`$${I(p, hi, `${K(c)}\\sqrt{${plus(term(q), term(2 * p, 'x'), '-x^2')}}`)} = A\\pi + B${R}$, with $A$ and $B$ whole numbers. Find them.`, [['A', A], ['B', B]], [
          p ? `Complete the square: the root is $\\sqrt{${a * a} - ${off(p)}^2}$, the height of a circle of radius $${a}$ with its centre at $x = ${p}$.` : `$\\sqrt{${a * a} - x^2}$ is the height of a circle of radius $${a}$.`, `So the area runs from above the centre to $${h}$ beyond it. Cut it by the radius to the end of the arc: a sector and a right triangle.`, `The sector's angle has sine $\\frac{${h}}{${a}}$, so it is $${ang}$, and the sector has area $\\frac12 \\times ${a * a} \\times ${ang}$.`, `The triangle has sides $${h}$ and $${[`${K(a / 2)}\\sqrt3`, a / 2, `${K(a / 2)}\\sqrt2`][w]}$, so its area is $${fr(a * a, [8, 8, 4][w])}${R}$.`, `${c === 1 ? '' : `Multiply by $${c}$: `}$A = ${A}$ and $B = ${B}$.`]);
      }],
      [1800, 110, (r) => {
        const [a0, x0, h0] = pick(r, TRI), g = a0 < 6 ? int(r, 1, 3) : 1, [a, X, H] = [a0 * g, x0 * g, h0 * g], c = int(r, 1, 40), t = int(r, 0, 1);
        if (t) return ratio(`Find $${I(0, X, `\\frac{${c}}{(x^2 + ${a * a})^{3/2}}`)}$.`, c * X, a * a * H, [`$x^2 + ${a * a}$ is the square of the long side of a triangle with legs $x$ and $${a}$. Put $x = ${a}\\tan\\theta$, so $dx = ${a}\\sec^2\\theta\\,d\\theta$.`, `The bottom becomes $${a}^3\\sec^3\\theta$, so the integrand becomes $\\frac{${c}}{${a * a}}\\cos\\theta$.`, `The integral is $\\frac{${c}}{${a * a}}\\sin\\theta$, and $\\sin\\theta = \\frac{x}{\\sqrt{x^2 + ${a * a}}}$.`, `At $x = ${X}$ the long side is $${H}$, so $\\sin\\theta = ${fr(X, H)}$. At $x = 0$ it is 0.`, `The value is $\\frac{${c}}{${a * a}} \\times ${fr(X, H)} = ${fr(c * X, a * a * H)}$.`]);
        return ratio(`Find $${I(a, H, `\\frac{${c}}{x^2\\sqrt{x^2 - ${a * a}}}`)}$.`, c * X, a * a * H, [`$\\sqrt{x^2 - ${a * a}}$ is a leg of a triangle with long side $x$ and other leg $${a}$. Put $x = ${a}\\sec\\theta$, so $dx = ${a}\\sec\\theta\\tan\\theta\\,d\\theta$.`, `The root is $${a}\\tan\\theta$, and the integrand becomes $\\frac{${c}}{${a * a}}\\cos\\theta$.`, `The integral is $\\frac{${c}}{${a * a}}\\sin\\theta$, and $\\sin\\theta = \\frac{\\sqrt{x^2 - ${a * a}}}{x}$.`, `At $x = ${H}$ this is $${fr(X, H)}$, and at $x = ${a}$ it is 0.`, `The value is $${fr(c * X, a * a * H)}$.`]);
      }],
      [1950, 130, (r) => {
        const [a0, x0, h0] = pick(r, TRI), g = a0 < 13 ? int(r, 1, 2) : 1, [a, X, H] = [a0 * g, x0 * g, h0 * g], p = int(r, -30, 30), two = r() < 0.35, [n, d] = two ? red((X + H) ** 2, a * a) : red(X + H, a), lo = two ? p - X : p; if (n > 400) return null;
        return ratio(`$${I(lo, p + X, `\\frac{dx}{\\sqrt{x^2${p ? pl(term(-2 * p, 'x')) : ''}+${p * p + a * a}}}`).replace('\\,dx', '')} = \\ln R$. Find $R$.`, n, d, [
          p ? `Complete the square: the root is $\\sqrt{u^2 + ${a * a}}$ with $u = ${bare(p)}$.` : `The root is the long side of a triangle with legs $x$ and $${a}$. Write $u$ for $x$.`, `Put $u = ${a}\\tan\\theta$. The integral becomes $\\int \\sec\\theta\\,d\\theta = \\ln(\\sec\\theta + \\tan\\theta)$.`, `Off the triangle, this is $\\ln \\frac{\\sqrt{u^2 + ${a * a}} + u}{${a}}$.`, `At $u = ${X}$ it is $\\ln \\frac{${H} + ${X}}{${a}} = \\ln ${fr(X + H, a)}$. ${two ? `At $u = ${-X}$ it is $\\ln \\frac{${H} - ${X}}{${a}} = \\ln ${fr(H - X, a)}$, the opposite.` : 'At $u = 0$ it is 0.'}`, two ? `The difference is twice $\\ln ${fr(X + H, a)}$, so $R = ${fr(n, d)}$.` : `So $R = ${fr(n, d)}$.`]);
      }],
    ] },
  ],
};
function join3(a) { return a.filter(Boolean).map((x, i) => (i && !x.startsWith('-') ? `+${x}` : x)).join('') || '0'; }
