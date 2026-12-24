// Chapters 25 to 27, third pass: why comparison works, horns and endless edges, slicing in the other direction,
// the length of a curve, and how a computer decides where to look harder.
import { clean, co, fr, int, nums, pick, plus, ratio, red, round, term } from './lib.js';
import { orderQ, pickQ } from './dk.js';

const OO = '\\infty', N = (x, d = 6) => round(x, d), pow = (p, x = 'x') => (p === 1 ? x : `${x}^${p}`);

export const g25 = { n: 25, lessons: { 'tails-and-ends': '25.2' }, rungs: {
  'does-it-converge': [
    [1450, 90, (r) => {
      const a = int(r, 1, 9), k = int(r, 1, 9), p = pick(r, [2, 3, 4]), T = int(r, 0, 1), M = T ? `${k}e^{-${a}}` : fr(k, (p - 1) * a ** (p - 1)), g = T ? `${co(k)}e^{-x}` : `\\frac{${k}}{${pow(p)}}`, c = int(r, 1, 9), f = T ? `${co(k)}e^{-x^{${p}}}` : `\\frac{${k}}{${pow(p)}+${co(c)}x}`;
      return orderQ(`$\\int_{${a}}^{${OO}} ${f}\\,dx$ is finite. (Known: $\\int_{${a}}^{${OO}} ${g}\\,dx = ${T ? co(k) + `e^{-${a}}` : M}$.)`, [
        T ? `For $x \\ge ${a}$ we have $x^{${p}} \\ge x$. So $0 < ${f} \\le ${g}$ there.` : `For $x \\ge ${a}$ the bottom $${pow(p)}+${co(c)}x$ is larger than $${pow(p)}$. So $0 < ${f} < ${g}$ there.`, `Let $A(t)$ be the area under the lower curve from $${a}$ to $t$. It is never more than the area under the upper one up to $t$.`, `The area under the upper curve is at most $${T ? co(k) + `e^{-${a}}` : M}$. So this number is a ceiling for $A(t)$, whatever $t$ is.`, 'As the lower curve is above the axis, $A(t)$ never goes down when $t$ grows.', `Something that never goes down and has a ceiling settles. So $A(t)$ has a limit, and the integral is finite.`], ['This is the comparison test. The value of the integral is not found, only that there is one.', 'It needs a curve that does not go below the axis. Otherwise $A(t)$ could go up and down for ever under its ceiling.', 'The other way round: if the lower area has no bound, neither has the upper one.']);
    }],
    [1800, 90, (r) => {
      const a = int(r, 1, 9), b = int(r, 1, 20), c = int(r, 1, 9), d = int(r, 1, 20), p = pick(r, [1, 2, 3]), top = plus(term(a, 'x'), term(b)), bot = plus(term(c, `x^${p + 1}`), term(d)), [m, n] = red(a, c), L = fr(m, n), conv = p > 1, g = `\\frac{1}{${pow(p)}}`, lo = fr(m, 2 * n), hi = fr(2 * m, n);
      return orderQ(`$\\int_1^{${OO}} \\frac{${top}}{${bot}}\\,dx$ ${conv ? 'is finite' : 'has no bound'}.`, [
        `Far out only the leading powers count. So compare $f(x) = \\frac{${top}}{${bot}}$ with $g(x) = ${g}$: the quotient $\\frac{f(x)}{g(x)}$ tends to $${L}$.`, `So from some number $c$ on, it lies between $${lo}$ and $${hi}$.`, `For $x > c$ this says $${lo} \\cdot ${g} < f(x) < ${hi} \\cdot ${g}$.`, conv ? `The integral of $${hi} \\cdot ${g}$ from $c$ on is finite, because the power ${p} is above 1.` : `The integral of $${lo} \\cdot ${g}$ from $c$ on has no bound, because the power is 1.`, conv ? 'So by comparison the integral of $f$ from $c$ on is finite. The piece from 1 to $c$ is an ordinary area.' : 'So by comparison the integral of $f$ from $c$ on has no bound either.'], ['This is the limit comparison test. A quotient that tends to a positive number is soon trapped between two positive numbers.', 'So the two areas are bounded by multiples of each other, and they are finite or infinite together.', 'It saves the search for an inequality that points the right way.']);
    }],
  ],
  'tails-and-ends': [[1600, 60, (r) => {
    const k = int(r, 1, 60), p = int(r, 1, 8) / 4, a = int(r, 1, 6), T = int(r, 0, 1), P = p === 1 ? 'x' : `x^{${p}}`, f = `\\frac{${k}}{${P}}`, both = (x, y) => (T ? `The volume is ${x}, the surface area is ${y}` : `The area is ${x}, the length of the edge is ${y}`), fin = (b) => (b ? 'finite' : 'infinite'), x = T ? 2 * p > 1 : p > 1, y = T && p > 1;
    return pickQ(r, T ? `The curve $y = ${f}$, from $x = ${a}$ on, is spun about the $x$-axis and makes a horn that never ends. What is true of it?` : `The region under $y = ${f}$, from $x = ${a}$ on, never ends. What is true of its area and of the length of its curved edge?`, both(fin(x), fin(y)), [[true, true], [true, false], [false, true], [false, false]].filter(([u, v]) => u !== x || v !== y).map(([u, v]) => both(fin(u), fin(v))), T ? [
      `Volume: discs of the area $\\pi y^2$, so the power of $x$ is ${N(2 * p)}. It is finite only if this is above 1: ${fin(x)}.`, `Surface: bands of the length $2\\pi y$ and a slanted width. The curve is steepest at the start, so this width lies between $dx$ and a fixed multiple of $dx$. So here the power that counts is ${p}: ${fin(y)}.`, x && !y ? 'This is the paradox of Gabriel\'s Horn. A finite amount of paint fills it, but no amount paints it with a coat of even thickness.' : 'Squaring makes a small radius much smaller. So the volume can only settle earlier than the surface.', 'Volume and surface are different measures. One of them does not decide the other.'] : [
      `Area: the power is ${p}. It is finite only if this is above 1: ${fin(x)}.`, 'Length: over each step $dx$ the edge is the long side of a small triangle. So its piece is at least $dx$.', `From $x = ${a}$ on there are infinitely many steps to the right. So the length is infinite, however flat the curve gets.`, x ? 'A finite area can have an endless edge. The two measure different things.' : 'Here neither of the two is finite. But the edge would be endless in any case.']);
  }]],
} };

export const g26 = { n: 26, lessons: { 'lengths-and-chances': '26.3' }, skills: [
  { id: 'slicing-either-way', name: 'Slicing across or upwards', lesson: '34.1', rungs: [
    [1200, 45, (r) => {
      const way = r(), ALL = ['Strips across, with $dy$', 'Upright strips, with $dx$', 'For both kinds', 'For neither kind'];
      if (way < 0.2) { const a = int(r, 1, 20), R = a + int(r, 1, 20); return pickQ(r, `A region lies inside the circle $x^2 + y^2 = ${R * R}$ and outside the circle $x^2 + y^2 = ${a * a}$. For which strips is one single integral enough?`, ALL[3], ALL.slice(0, 3), [`The region is a ring with a hole of radius ${a}.`, `An upright strip near the outer edge is in one piece. For $-${a} < x < ${a}$ the hole cuts it into two. So its length has two formulas.`, 'A ring looks the same when it is turned, so strips across have the same trouble. Rings of width $dr$ would do it with one integral.']); }
      if (way < 0.45) { const m = int(r, 1, 9), s = int(r, 1, 9), h = int(r, -9, 9), T = r() < 0.5, [u, v] = T ? ['x', 'y'] : ['y', 'x'], P = plus(term(m, `${u}^2`), term(h)), L = plus(term(s, u), term(h)); return pickQ(r, `A region lies between $${v} = ${P}$ and $${v} = ${L}$. For which strips is one single integral enough?`, ALL[2], ALL.filter((_, i) => i !== 2), [`The two meet where $${m === 1 ? '' : m}${u}^2 = ${s === 1 ? '' : s}${u}$: at $${u} = 0$, which is the tip of the parabola, and at $${u} = ${fr(s, m)}$.`, 'So only one arm of the parabola is an edge of the region. The other edge is the line.', 'Every strip, upright or across, begins on one of the two edges and ends on the other. So one integral is enough either way.']); }
      const m = int(r, 1, 6), b = int(r, 1, 9), h = int(r, -9, 9), T = int(r, 0, 1), y2 = m === 1 ? 'y^2' : `${m}y^2`, x2 = m === 1 ? 'x^2' : `${m}x^2`, s = int(r, 1, 6), one = 'Strips across, with $dy$', two = 'Upright strips, with $dx$', line = T ? plus(term(s, 'x'), term(b)) : plus(term(s, 'y'), term(b)), par_ = plus(T ? x2 : y2, term(h)); if (h >= b) return null;
      return pickQ(r, `A region lies between $${T ? 'y' : 'x'} = ${par_}$ and $${T ? 'y' : 'x'} = ${line}$. For which strips is one single integral enough?`, T ? two : one, [T ? one : two, 'For both kinds', 'For neither kind'], [
        `Both edges are given as $${T ? 'y' : 'x'}$ in terms of $${T ? 'x' : 'y'}$. So look at a strip at a fixed $${T ? 'x' : 'y'}$: it runs from the parabola to the line, wherever it is.`, `One integral of ${T ? 'top minus bottom over $x$' : 'right minus left over $y$'} is enough.`, `Strips in the other direction begin and end on the parabola near its tip, and on the line further on. So their length has two formulas, and the integral must be split.`]);
    }],
    [1400, 80, (r) => {
      const u = int(r, -5, 3), v = u + int(r, 1, 6), m = int(r, 1, 6), t = int(r, -5, 5), L = m * (v - u) ** 3, s = m * (u + v), c = t - m * u * v, par_ = plus(term(m, 'y^2'), term(t)), line = plus(term(s, 'y'), term(c));
      return ratio(`Find the area enclosed by $x = ${par_}$ and $x = ${line}$.`, L, 6, [
        `The two meet where $${plus(term(m, 'y^2'), term(-s, 'y'), term(m * u * v))} = 0$, at $y = ${u}$ and $y = ${v}$.`, `Between these the line is to the right. A strip across at the height $y$ has the length $(${line}) - (${par_})$.`, `So the area is $\\int_{${u}}^{${v}} ${m === 1 ? '' : m}(y${u ? (u > 0 ? `-${u}` : `+${-u}`) : ''})(${v}-y)\\,dy = ${m === 1 ? '' : `${m} \\cdot `}\\frac{${v - u}^3}{6} = ${fr(L, 6)}$.`, 'With upright strips the same area takes two integrals, because near its tip the parabola is both edges.']);
    }],
    [1650, 100, (r) => {
      const c = int(r, 1, 6), k = int(r, 1, 4), m = int(r, 1, 3), h = int(r, 0, 30), H = h ? `+${h}` : ''; /* moved h to the right; the two sides meet at height c */
      const M = m * c * c + h, E = M + c * k, area = 6 * (E - h) * c - 3 * k * c * c - 2 * m * c ** 3;
      return ratio(`A region has the bottom edge $y = 0$, the left edge $x = ${co(m)}y^2${H}$ and the right edge $x = ${E}-${co(k)}y$. The two sides meet at $(${M}, ${c})$. Find its area.`, area, 6, [
        `Upright strips would need two integrals: one for $x$ up to ${M}, under the parabola, and one from there on, under the line.`, `A strip across goes from $${co(m)}y^2${H}$ to $${E}-${co(k)}y$ at every height from 0 to ${c}. So one integral is enough.`, `$\\int_0^{${c}} (${E - h}-${co(k)}y-${co(m)}y^2)\\,dy = ${fr(area, 6)}$.`, 'Before you integrate, see which strips keep the same two edges all the way.']);
    }],
  ] },
], rungs: { 'lengths-and-chances': [[1750, 100, (r) => {
  const a = int(r, 0, 9), b = a + int(r, 1, 9), [f, d] = pick(r, [[(k) => `${k}x^2`, (k) => `${2 * k}x`], [(k) => `${k}x^3`, (k) => `${3 * k}x^2`], [(k) => `e^{${k}x}`, (k) => `${k}e^{${k}x}`], [(k) => `\\sin ${k}x`, (k) => `${k}\\cos ${k}x`]]), k = int(r, 2, 9), F = f(k), Dx = d(k);
  return orderQ(`The curve $y = ${F}$ from $x = ${a}$ to $x = ${b}$ has the length $\\int_{${a}}^{${b}} \\sqrt{1 + (${Dx})^2}\\,dx$.`, [
    'Mark points on the curve, a small step $\\Delta x$ apart, and join neighbours by straight pieces.', 'Each piece is the long side of a right triangle with the sides $\\Delta x$ and $\\Delta y$. So its length is $\\sqrt{(\\Delta x)^2 + (\\Delta y)^2}$.', 'By the Mean Value Theorem $\\Delta y = f\'(x^*)\\,\\Delta x$ for some $x^*$ in this step. So the length is $\\sqrt{1 + f\'(x^*)^2}\\,\\Delta x$.', `Add up all pieces: the sum of $\\sqrt{1 + f'(x^*)^2}\\,\\Delta x$ is a Riemann sum from $${a}$ to $${b}$.`, `Let the steps shrink. The straight pieces close in on the curve, and the sum tends to the integral, with $f'(x) = ${Dx}$.`], ['Length is Pythagoras, used again and again on smaller and smaller triangles.', `The root says how much further you go along the curve than to the right. Where the curve is flat it is 1.`, 'Such an integral seldom has a formula. Then the sum itself is the way to compute it.']);
}]] } };

export const g27 = { n: 27, lessons: {}, rungs: { 'design-a-rule': [
  [1450, 60, (r) => {
    const n = 4, h = pick(r, [1, 2, 4]), P = Array.from({ length: n }, () => ({ one: int(r, 2, 40) / 2, gap: 0 })), bad = int(r, 0, n - 1), tol = pick(r, [0.01, 0.02, 0.05]); P.forEach((p, i) => { p.gap = i === bad ? int(r, 20, 90) * 15 * tol / 10 : int(r, 1, 9) * tol; p.two = N(p.one + (r() < 0.5 ? -1 : 1) * p.gap, 4); });
    const name = (i) => `From ${i * h} to ${(i + 1) * h}`;
    return pickQ(r, `A program cuts an integral into pieces. On each one it takes Simpson's rule once for the whole piece and once for its two halves. The error of the second value is about $\\frac{1}{15}$ of the difference. It may be at most ${tol} on each piece. Which piece must be cut again?`, name(bad), [0, 1, 2, 3].filter((i) => i !== bad).map(name), [
      `An error of ${tol} allows a difference of $15 \\cdot ${tol} = ${N(15 * tol)}$.`, `The differences are ${P.map((p) => N(Math.abs(p.two - p.one), 4)).join(', ')}. Only the one on the piece ${name(bad).toLowerCase()} is larger.`, 'So this piece is cut in two, and each half goes through the same test. The others are done.', 'This is adaptive integration. The work goes where the curve bends hard, and no one has to know the true value.'], { show: { table: { head: ['piece', 'whole', 'two halves'], rows: P.map((p, i) => [`${i * h} to ${(i + 1) * h}`, p.one, p.two]) } } });
  }],
  [1700, 100, (r) => {
    const I = int(r, 1, 40), c = int(r, 1, 9) * pick(r, [-1, 1]), d = pick(r, [4, -4, 8, -8, 16, -16]), T = [1, 2, 4].map((n) => N(I + (3 * c) / n ** 2 + (4 * d) / n ** 4, 6)), S1 = N((4 * T[1] - T[0]) / 3), S2 = N((4 * T[2] - T[1]) / 3), R = N((16 * S2 - S1) / 15); if (R !== I) return null;
    return nums(`The trapezoidal rule with 1, 2 and 4 strips gives ${T[0]}, ${T[1]} and ${T[2]}. Halving the strips divides its main error by 4. In what is left after removing that, halving divides the error by 16. Remove both, one after the other. Find the two values after the first round, and the last one.`, [['First', S1], ['Second', S2], ['Last', R]], [
      `If an error is divided by 4, then $\\frac{4 \\cdot \\text{new} - \\text{old}}{3}$ removes it. $\\frac{4 \\cdot ${T[1]} - ${T[0]}}{3} = ${S1}$ and $\\frac{4 \\cdot ${T[2]} - ${T[1]}}{3} = ${S2}$.`, 'These two are what Simpson\'s rule would give with 2 and with 4 strips.', `If it is divided by 16, use $\\frac{16 \\cdot \\text{new} - \\text{old}}{15}$: $\\frac{16 \\cdot ${S2} - ${S1}}{15} = ${R}$.`, 'This is the Romberg table. Each column removes the next power of the error, without one new value of the function.']);
  }],
] } };
export default [g25, g26, g27];
void clean;
