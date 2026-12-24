// Chapters 24 to 26, fourth pass: which shape to steer for, the hyperbolic change of variable, the Laplace transform, and what a slice is.
import { fr, gcd, int, nonzero, pick, shuffle } from './lib.js';
import { join, pickQ, times, xm } from './dk.js';

const K = (k) => (k === 1 ? '' : `${k}`), sq = (a) => (a === 0 ? 'x^2' : `(${xm(a)})^2`);

// ---------- 24
const theForm = (r) => {
  const a = nonzero(r, -9, 9), q = int(r, 1, 12), m = pick(r, [2, 2, 3]), deg = m + 2, d = pick(r, [deg - 2, deg - 1, deg, deg, deg + 1]), k = int(r, 2, 9), c = nonzero(r, -9, 9), over = d >= deg, L = 'ABCDEFGH';
  const build = (poly, tower, lin, top = m) => { let i = 0; const n = () => L[i++], t = []; if (poly === 1) t.push(n()); if (poly === 2) t.push(`${n()}x`, n()); for (let j = tower ? 1 : top; j <= top; j++) t.push(`\\frac{${n()}}{${j === 1 ? xm(a) : `(${xm(a)})^${j}`}}`); t.push(`\\frac{${lin ? `${n()}x + ${n()}` : n()}}{x^2 + ${q}}`); return `$${t.join(' + ')}$`; };
  const p = over ? d - deg + 1 : 0, much = shuffle(r, [build(p, true, true, m + 1), ...(p < 2 ? [build(p + 1, true, true)] : [])]).slice(0, int(r, 0, 2)), few = shuffle(r, [build(p, false, true), build(p, true, false), over ? build(0, true, true) : build(p, false, false)]);
  return pickQ(r, `Which form has every constant that it needs, and none to spare, for $\\frac{${join(`${k}x^${d}`, `${c}`)}}{(${xm(a)})^${m}(x^2 + ${q})}$?`, build(p, true, true), [...much, ...few].slice(0, 3), [
    over ? `The top has degree ${d}, the bottom ${deg}. So divide first. What comes out in front is a polynomial of degree ${d - deg}.` : `The top has degree ${d}, the bottom ${deg}. So nothing has to be divided out first.`,
    `A repeated factor needs every power up to ${m}. A quadratic without real roots needs a top of the form $Bx + C$.`, `Check by counting: the fractions need ${deg} constants, as many as the degree of the bottom. With fewer the equations for them would clash. Any others would come out as 0.`]);
};
const waveMoves = ['Split off one sine and put $u = \\cos$ of the angle', 'Split off one cosine and put $u = \\sin$ of the angle', 'Replace the squares by waves of twice the angle', 'Turn the product into a sum of two waves'];
const waveMove = (r) => {
  const a = int(r, 1, 12), b = int(r, 1, 12), k = int(r, 1, 9), t = int(r, 0, 3), o = () => pick(r, [3, 5, 7]), e = () => pick(r, [0, 2, 4]), P = (f, n, c) => (n ? `\\${f}${n === 1 ? '' : `^{${n}}`} ${c === 1 ? '' : c}x` : ''), J = (...s) => s.filter(Boolean).join('\\,'); if (t === 3 && a === b) return null;
  const m = t === 0 ? o() : t === 1 ? e() : pick(r, [2, 4]), n = t === 0 ? e() : t === 1 ? o() : pick(r, [0, 2, 4]);
  return pickQ(r, `What is the best first move for $\\int ${K(k)}${t === 3 ? J(P(pick(r, ['sin', 'cos']), 1, a), P(pick(r, ['sin', 'cos']), 1, b)) : J(P('sin', m, a), P('cos', n, a))}\\,dx$?`, waveMoves[t], waveMoves.filter((_, i) => i !== t), [
    'A substitution uses up one sine or one cosine for $du$. What is left over must come in pairs, because only squares can be exchanged through $\\sin^2 + \\cos^2 = 1$.',
    [`The power of the sine is odd. One sine goes into $du$, and the other ${m - 1} turn into cosines.`, `The power of the cosine is odd. One cosine goes into $du$, and the other ${n - 1} turn into sines.`, 'Both powers are even, so nothing is left over for $du$. With $\\sin^2 x = \\frac{1 - \\cos 2x}{2}$ and its partner the powers are halved.', 'No powers to fight with, just two different frequencies. The sum and the difference of the two angles give two plain waves, and those you can integrate one by one.'][t]]);
};
const undoRoot = (r) => {
  const h = nonzero(r, -9, 9), a = int(r, 2, 12), t = int(r, 0, 2), Q = [join(`${a * a - h * h}`, times(2 * h, 'x'), '-x^2'), join('x^2', times(-2 * h, 'x'), h * h + a * a), join('x^2', times(-2 * h, 'x'), h * h - a * a)][t].replace(/^0 [+] /, '').replace(/ [+] 0$/, ''), F = ['\\sin\\theta', '\\tan\\theta', '\\sec\\theta'], S = (c, f, s = h) => `$${s ? xm(h) : 'x'} = ${c}${f}$`; if (h * h === a * a) return null;
  const top = pick(r, ['dx', 'x\\,dx', `${int(r, 2, 9)}\\,dx`]);
  return pickQ(r, `Which change of variable makes the root in $\\int \\frac{${top}}{\\sqrt{${Q}}}$ disappear?`, S(a, F[t]), [S(a, F[(t + 1) % 3]), S(a, F[(t + 2) % 3]), r() < 0.5 ? S(a * a, F[t]) : S(a, F[t], 0)], [
    `Complete the square first. Under the root stands $${[`${a * a} - ${sq(h)}`, `${sq(h)} + ${a * a}`, `${sq(h)} - ${a * a}`][t]}$.`, ['$1 - \\sin^2\\theta = \\cos^2\\theta$ is a perfect square.', '$1 + \\tan^2\\theta = \\sec^2\\theta$ is a perfect square.', '$\\sec^2\\theta - 1 = \\tan^2\\theta$ is a perfect square.'][t] + ` The number in front is ${a}, whose square is ${a * a}.`, 'So the aim is always the same: under the root there should be one square, and no longer a sum or a difference.']);
};
const bySinh = (r) => {
  const a = int(r, 2, 15), h = int(r, -9, 9), X = xm(h), s = h ? `(${X})` : 'x', R = `\\sqrt{${s}^2 + ${a * a}}`, L = [[`\\int \\frac{dx}{${R}}`, '\\int dt'], [`\\int ${R}\\,dx`, `${a * a}\\int \\cosh^2 t\\,dt`], [`\\int \\frac{${s}^2}{${R}}\\,dx`, `${a * a}\\int \\sinh^2 t\\,dt`], [`\\int \\frac{${X}}{${R}}\\,dx`, `${a}\\int \\sinh t\\,dt`], [`\\int ${s}${R}\\,dx`, `${a ** 3}\\int \\sinh t\\,\\cosh^2 t\\,dt`]], i = int(r, 0, 4), wr = [`${a}\\int \\cosh t\\,dt`, `\\frac{1}{${a}}\\int dt`, `${a}\\int \\cosh^2 t\\,dt`, ...L.filter((_, j) => j !== i).map((x) => x[1])];
  return pickQ(r, `Put $${X} = ${a}\\sinh t$ in $${L[i][0]}$. What does it become?`, `$${L[i][1]}$`, shuffle(r, wr).slice(0, 3).map((x) => `$${x}$`), [
    `From $\\cosh^2 t - \\sinh^2 t = 1$ follows $${a * a}\\sinh^2 t + ${a * a} = ${a * a}\\cosh^2 t$. So the root is $${a}\\cosh t$, with no sign to worry about, because $\\cosh t > 0$.`, `The derivative of $\\sinh$ is $\\cosh$, so $dx = ${a}\\cosh t\\,dt$.`, i === 0 ? `The two cancel. So the integral is just $t$, the inverse of $\\sinh$ taken at $\\frac{${X}}{${a}}$. Written out, that is $\\ln(y + \\sqrt{y^2 + 1})$ with $y = \\frac{${X}}{${a}}$.` : 'What sine and cosine do for $\\sqrt{a^2 - x^2}$, these two do for $\\sqrt{x^2 + a^2}$.']);
};
const listening = (r) => {
  const [m, n, p, q] = shuffle(r, [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]), A = int(r, 1, 9), B = nonzero(r, -9, 9), C = nonzero(r, -9, 9), W = (f, k) => `\\${f} ${k === 1 ? '' : k}x`, f = [[A, 'sin', m], [B, 'cos', n], [C, pick(r, ['sin', 'cos']), p]], [c, g, k] = pick(r, f), o = { sin: 'cos', cos: 'sin' }, O = f.filter((x) => x[2] !== k);
  return pickQ(r, `Let $f(x) = ${join(f.map(([c0, w, j]) => times(c0, W(w, j))))}$. For which $g$ is $\\int_0^{2\\pi} f(x)g(x)\\,dx$ not zero?`, `$g(x) = ${W(g, k)}$`, [`$g(x) = ${W(o[g], k)}$`, `$g(x) = ${W(o[O[0][1]], O[0][2])}$`, `$g(x) = ${W(g, q)}$`], [
    'Two different waves, multiplied, give two waves that both complete whole turns. Over the full period each of them adds up to 0. A sine and a cosine of the same frequency cancel as well.', `Just one thing survives: a wave times itself. The square of a wave has the average $\\frac12$, so here the integral is $${paren2(c)}\\cdot\\pi$.`, 'In this way you can listen to a signal for one frequency at a time. Every Fourier series is found like this.']);
};
const paren2 = (c) => (c < 0 ? `(${c})` : `${c}`);

// ---------- 25
const laplace = (r) => {
  const k = int(r, 1, 60), a = nonzero(r, -12, 12), two = r() < 0.4, b = two ? 2 : 1, D = xm(a, 's'), N = xm(-a, 's'), F = (d) => `\\frac{${k}}{${two ? `(${d})^2` : d}}`;
  return pickQ(r, `The Laplace transform turns $f(x)$ into a function of $s$: $F(s) = \\int_0^{\\infty} f(x)e^{-sx}\\,dx$. What is $F$ for $f(x) = ${K(k)}${two ? 'x' : ''}e^{${times(a, 'x')}}$, and for exactly which $s$ does it exist?`, `$${F(D)}$, for $s > ${a}$`, [`$${F(D)}$, for all $s \\ne ${a}$`, `$${F(N)}$, for $s > ${-a}$`, two ? `$\\frac{${k}}{${D}}$, for $s > ${a}$` : `$\\frac{${k}}{(${D})^2}$, for $s > ${a}$`], [
    `Put the two exponentials together: $e^{${times(a, 'x')}}e^{-sx} = e^{-(${D})x}$.`, `This has to die out. That needs $${D} > 0$. For smaller $s$ the formula still gives a number, but the area is not finite, and the number means nothing.`, b === 2 ? `With parts, $\\int_0^{\\infty} xe^{-cx}\\,dx = \\frac{1}{c^2}$. Here $c = ${D}$.` : `Then $\\int_0^{\\infty} e^{-cx}\\,dx = \\frac{1}{c}$ with $c = ${D}$.`]);
};
const whichEnd = (r) => {
  const p = int(r, 2, 18), q = int(r, 2, 20), b = int(r, 1, 12), k = int(r, 1, 9), T = (n) => (n === 10 ? 'x' : `x^{${n / 10}}`), near = p < 10, far = p + q > 10, B = q === 10 ? `(x + ${b})` : `(x + ${b})^{${q / 10}}`, O = ['It converges at both ends', 'It fails only near $x = 0$', 'It fails only far out', 'It fails at both ends'], i = near && far ? 0 : far ? 1 : near ? 2 : 3;
  return pickQ(r, `What goes on with $\\int_0^{\\infty} \\frac{${k}}{${T(p)}\\,${B}}\\,dx$?`, O[i], O.filter((_, j) => j !== i), [
    'Two places need care, the spike at 0 and the endless tail. Judge each on its own. Both must be fine.', `Near 0 the bracket is close to ${b}, just a constant factor. What counts is $${T(p)}$. A spike needs a power below 1, and ${p / 10} is ${near ? 'below' : 'not below'} 1.`, `Far out $x + ${b}$ is as good as $x$, so the bottom acts like $x^{${(p + q) / 10}}$. A tail needs a power above 1, and ${(p + q) / 10} is ${far ? 'above' : 'not above'} 1.`]);
};

// ---------- 26
const twoRegions = (r) => {
  const a = int(r, -6, 4), c = a + int(r, 1, 5), b = c + int(r, 1, 5), e = r() < 0.5 ? a - int(r, 0, 3) : b + int(r, 0, 3), k = pick(r, [1, 1, 2, 3]), g1 = int(r, -4, 4), g0 = int(r, -9, 9), fq = [k * c * e + g0, -k * (c + e) + g1, k], P = ([u, v, w]) => join(times(w, 'x^2'), times(v, 'x'), u ? `${u}` : ''), up = k * ((a + c) / 2 - c) * ((a + c) / 2 - e) > 0, A = up ? 'f(x) - g(x)' : 'g(x) - f(x)', B = up ? 'g(x) - f(x)' : 'f(x) - g(x)', I = (l, h, w) => `\\int_{${l}}^{${h}} (${w})\\,dx`;
  return pickQ(r, `Let $f(x) = ${P(fq)}$ and $g(x) = ${P([g0, g1, 0])}$. Which one is the area between the two curves from $x = ${a}$ to $x = ${b}$?`, `$${I(a, c, A)} + ${I(c, b, B)}$`, [`$${I(a, b, A)}$`, `$${I(a, c, B)} + ${I(c, b, A)}$`, `$\\left|${I(a, b, 'f(x) - g(x)')}\\right|$`], [
    `Where do they meet? $f(x) - g(x) = ${k === 1 ? '' : k}(${xm(c)})(${xm(e)})$, so inside the stretch they cross at $x = ${c}$.`, `Try one point on each side: before the crossing $${up ? 'f' : 'g'}$ is on top, after it $${up ? 'g' : 'f'}$.`, 'A strip has the height top minus bottom, so the order must be swapped at the crossing. In a single integral the two parts would be taken off each other.']);
};
const aboveMiddle = (r) => {
  const a = int(r, 1, 9), b = a + int(r, 2, 12), k = int(r, 1, 9), c = int(r, 0, 9), t = int(r, 0, 5), T = (s) => join(`${k === 1 ? '' : k}${s}`, c ? `${c}` : ''), [f, i, why] = [[T('x^2'), 0], [T('x^3'), 0], [T('\\sqrt{x}'), 1], [T('\\ln x'), 1], [join(`${k}x`, c ? `${c}` : ''), 2], [`${fr(k * 12, 1)}/x`, 0]].map((x) => x)[t], F = t === 5 ? `\\frac{${k * 12}}{x}` : f, O = ['It is smaller', 'It is larger', 'They are equal', 'It depends on the units']; void why;
  return pickQ(r, `Think of the average value of $f(x) = ${F}$ over $[${a}, ${b}]$, and of the number halfway between $f(${a})$ and $f(${b})$. How does the average compare?`, O[i], O.filter((_, j) => j !== i), [
    'The number halfway is the average height of the straight chord between the two ends of the graph. So compare the graph with its chord.', ['The graph bends upwards and hangs below its chord. It spends most of the stretch at the smaller values.', 'The graph bends downwards and stands above its chord. It spends most of the stretch at the larger values.', 'The graph is its own chord. A straight line is the one shape for which averaging the two ends is always right.'][i], 'To average a changing quantity you have to weigh every value by how long it lasts. That is what $\\frac{1}{b - a}\\int_a^b f(x)\\,dx$ does.']);
};
const leaky = (r) => {
  const h = int(r, 5, 40), l = int(r, 1, 6), P = l * h + int(r, 10, 200), c = int(r, 1, 6), I = (w) => `$\\int_0^{${h}} (${w})\\,dx$`, lx = times(l, 'x'), cc = c === 1 ? '' : c;
  return pickQ(r, `A load of ${P} N is pulled up ${h} m on a chain weighing ${c} N per metre, which is wound in at the top. The load leaks steadily and loses ${l} N for every metre it rises. Let $x$ be the height reached. Which integral gives the work in joules?`, I(`${P} - ${lx} + ${cc}(${h} - x)`), [I(`${P} - ${lx} + ${cc}x`), I(`${P} - ${lx} + ${c * h}`), I(`${P} - ${l * h} + ${cc}(${h} - x)`)], [
    'Work is force times distance, slice by slice. So ask for the force at the moment when the load has risen $x$ metres.', `The load then weighs $${P} - ${lx}$ newtons. It loses weight on the way, and not all at once.`, `Of the chain, $${h} - x$ metres are still hanging. The rest is wound in and weighs on nobody. At the start all of it hangs.`]);
};
const axisAway = (r) => {
  const A = int(r, 2, 40), c = int(r, 2, 12), d = int(r, 1, 9), V = 2 * A * c, n = pick(r, ['an egg shape', 'a heart shape', 'a kidney shape', 'a crooked blot', 'a star']);
  return pickQ(r, `A flat region, ${n}, has the area ${A}. Spun about a line beside it, it gives a ring of volume $${V}\\pi$. Now the line is moved ${d} further away from the region, and the region is spun again. What volume does it give?`, `$${V + 2 * A * d}\\pi$`, [`$${V + A * d}\\pi$`, `$${V + A * d * d}\\pi$`, 'That depends on the shape of the region'], [
    'Pappus: the volume is the area times the way its centroid travels in one turn. The shape matters only through the centroid.', `The centroid is now ${d} further out, so its circle is longer by $2\\pi\\cdot${d}$.`, `That adds $${A}\\cdot2\\pi\\cdot${d} = ${2 * A * d}\\pi$. In shells it reads the same: in $\\int 2\\pi x\\,h(x)\\,dx$ every radius grows by ${d}.`]);
};
const chain = (r) => {
  const a = int(r, 2, 40), b = int(r, 1, 40), g = gcd(a, b), q = b % a === 0 ? `${b / a}` : `\\frac{${b / g}}{${a / g}}`, y = `y = ${a}\\cosh\\frac{x}{${a}}`; if (a === b || b > 3 * a) return null;
  return pickQ(r, `A hanging chain has the shape $${y}$, in metres. How long is the piece from its lowest point, at $x = 0$, to $x = ${b}$?`, `$${a}\\sinh ${q}$ m`, [`$${a}\\cosh ${q}$ m`, `$${a}\\cosh ${q} - ${a}$ m`, `$\\sinh ${q}$ m`], [
    `The slope is $\\sinh\\frac{x}{${a}}$. So under the root stands $1 + \\sinh^2\\frac{x}{${a}}$, and that is $\\cosh^2\\frac{x}{${a}}$. For once the root comes out exactly.`, `The length is $\\int_0^{${b}} \\cosh\\frac{x}{${a}}\\,dx = ${a}\\sinh ${q}$.`, `The height gained is $${a}\\cosh ${q} - ${a}$, which is less. Divide the length by ${a} and you get the slope. That is what makes this the shape of a chain: the weight below grows with the length, and the slope with it.`]);
};
const density = (r) => {
  const c = int(r, 2, 60), v = int(r, 11, 60) / 10, w = pick(r, [1, 2, 3, 4, 5]), h = w / 1000, U = pick(r, [['metres', 'm'], ['seconds', 's'], ['hours', 'h'], ['kilograms', 'kg']]), n = (x) => `${Number(x.toFixed(6))}`;
  return pickQ(r, `A quantity is measured in ${U[0]}. Its density is continuous, and at ${c} ${U[1]} it has the value ${v}. What does that say?`, `The chance of landing within ${h} ${U[1]} of ${c} ${U[1]} is about ${n(2 * h * v)}`, [`The chance of getting exactly ${c} ${U[1]} is ${v}`, `Such a density cannot exist, because a chance is never more than 1, and ${v} is`, `The chance of landing within ${h} ${U[1]} of ${c} ${U[1]} is about ${v}`], [
    'A density is not a chance. It is chance per unit of length, just as a mass density is mass per unit of volume. To get a chance you need a width to multiply with.', `The window from ${n(c - h)} to ${n(c + h)} is ${n(2 * h)} wide, so its area is about $${v}\\cdot${n(2 * h)} = ${n(2 * h * v)}$.`, 'The height of a density may be as large as you like over a short stretch. What must be 1 is the whole area. And a single point has no width, so its chance is 0.']);
};

export default [
  { n: 24, rungs: { 'partial-fractions': [[1350, 55, theForm]], 'trig-integrals': [[1400, 50, waveMove]], triangles: [[1500, 60, undoRoot], [1700, 70, bySinh]], waves: [[1400, 55, listening]] } },
  { n: 25, rungs: { 'improper-values': [[1550, 70, laplace]], 'convergence-range': [[1450, 60, whichEnd]] } },
  { n: 26, rungs: { 'areas-volumes': [[1350, 60, twoRegions]], 'length-work': [[1400, 45, aboveMiddle]], 'one-slice': [[1450, 65, leaky]], 'moving-the-axis': [[1500, 55, axisAway]], 'lengths-and-chances': [[1400, 50, density], [1550, 65, chain]] } },
];
