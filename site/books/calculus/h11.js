// Chapters 11 to 17, fourth pass: which rule, which limit, which point, which conclusion, in place of some sums.
import { fr, gcd, int, nonzero, pick, shuffle } from './lib.js';
import { join, paren, pickQ, times, xm } from './dk.js';

const lin = (a, b) => join(times(a, 'x'), `${b || ''}`);

// ---------- 11
const RULES = ['The product rule', 'The quotient rule', 'The chain rule', 'The sum rule: each part by itself', 'None: the slope is 0'];
const firstRule = (r) => {
  const a = nonzero(r, -9, 9), b = nonzero(r, -9, 9), c = nonzero(r, -9, 9), n = int(r, 2, 9), m = int(r, 2, 5), k = int(r, 2, 9), P = `(${lin(k, a)})^${n}`, Q = `(${join(times(m, 'x^2'), `${b}`)})`, t = int(r, 0, 4);
  const [f, why] = [
    () => [`${P}\\sqrt{${lin(m, c + 20)}}`, 'The last thing you would do with a number is multiply two results. The power and the root come earlier: each of them will need the chain rule in its turn.'],
    () => [`\\frac{${P}}{${lin(m, c)}}`, 'The last step is a division. Inside the top there is a power of a bracket, and that is a job for the chain rule afterwards.'],
    () => [`\\left(${Q}(${lin(k, c)})\\right)^${n}`, `The last step is a power, the ${n}th power of everything in the big bracket. The product stands inside, so its rule comes second.`],
    () => [`${P} + \\frac{${k}}{${lin(m, c)}}`, 'The last step is an addition. Each of the two parts then has its own outermost step.'],
    () => [`\\frac{\\pi^${n}}{${m}} + ${Math.abs(a)}\\sqrt{${k + 9}}`, 'There is no $x$ in it. It is one fixed number, however it is written, and a fixed number does not change.']][t]();
  return pickQ(r, `You want the derivative of $f(x) = ${f}$ as it stands, without multiplying anything out. Which rule comes first?`, RULES[t], shuffle(r, RULES.filter((_, i) => i !== t)).slice(0, 3), ['Put a number in for $x$ and work the value out. The step you do last is the outermost one, and its rule comes first.', why]);
};
const whoseSlope = (r) => {
  const a = int(r, 1, 12), n = int(r, 2, 7), k = int(r, 1, 15), K = k === 1 ? '' : k, v = k * a ** n; if (v > 60000 || a === n - 1) return null; const say = (f, x) => `$f(x) = ${f}$ at $x = ${x}$`;
  const way = r() < 0.5, L = way ? `\\lim_{h \\to 0} \\frac{${K}(${a} + h)^${n} - ${v}}{h}` : `\\lim_{x \\to ${a}} \\frac{${K}x^${n} - ${v}}{${xm(a)}}`;
  return pickQ(r, `The limit $${L}$ is a derivative in disguise. Whose slope is it?`, say(`${K}x^${n}`, a), [say(`${K}x^${n} - ${v}`, 0), say(`${k * n}x^${n - 1}`.replace('x^1', 'x'), a), n === a ? say(`${K}x^${n}`, a + 1) : say(`${a === 1 ? 2 : a}^x`, n)], [
    `The definition of $f'(${a})$ has $f$ at a point close to ${a}, minus $f(${a})$, over the distance between the two.`, `Here the moving value is $${K}(\\text{point})^${n}$, and $${k === 1 ? '' : `${k}\\cdot`}${a}^${n} = ${v}$ is just its value at ${a}.`, `So no algebra is needed: the limit is $f'(${a}) = ${k * n}\\cdot${a}${n === 2 ? '' : `^{${n - 1}}`}$.`]);
};

// ---------- 12
const inDegrees = (r) => {
  const A = int(r, 2, 40), k = int(r, 1, 12), fn = pick(r, ['sin', 'cos']), t = int(r, 1, 80), d = 180 / gcd(k, 180), n = k / gcd(k, 180), s = fn === 'cos' ? '-' : '', c = fn === 'cos' ? 'sin' : 'cos', arg = `(${k === 1 ? '' : k}t)^\\circ`, F = (co) => `$${s}${co}\\${c}${arg}$`;
  return pickQ(r, `A beam swings, and its tip is $y = ${A}\\${fn}${arg}$ centimetres high after $t$ seconds. The angle is in degrees. What is $\\frac{dy}{dt}$, for instance at $t = ${t}$?`, F(`${A}\\cdot\\frac{${n === 1 ? '' : n}\\pi}{${d}}`), [F(`${A * k}`), F(`${A}\\cdot\\frac{${180 * k}}{\\pi}`), F(`${A}`)], [
    `The slope of sine is cosine only when the angle is measured in radians. For a small angle in degrees $\\sin h^\\circ$ is about $\\frac{\\pi}{180}h$, not $h$.`, `So write the angle in radians: ${k === 1 ? '$t$' : `$${k}t$`} degrees are $\\frac{${n === 1 ? '' : n}\\pi t}{${d}}$. The chain rule puts the factor $\\frac{${n === 1 ? '' : n}\\pi}{${d}}$ in front.`, 'Radians remove such factors, just as the base $e$ does for exponentials.']);
};

// ---------- 13
const notAFunction = (r) => {
  const b = pick(r, [-5, -4, -3, -1, 1, 3, 4, 5]), t = nonzero(r, -5, 5), h = int(r, -20, 20), U = [[2 * t, -b * t], [-b * t, 2 * t], [(b * b - 2) * t, -b * t], [-b * t, (b * b - 2) * t]], N = t * t * (4 - b * b), X = h ? `(${xm(h)})` : 'x', P = U.map(([u, v]) => `$(${u + h}, ${v})$`); if (new Set(P).size < 4) return null;
  const eq = join(`${X}^2`, times(b, `${X}y`), 'y^2'), fy = join(times(b, X), '2y');
  return pickQ(r, `All four points lie on the curve $${eq} = ${N}$. Close to one of them no function $y = f(x)$ gives the curve. Which one?`, P[0], P.slice(1), [
    `Differentiate both sides. All the terms with $y'$ together are $(${fy})\\,y'$. You can solve for $y'$ as long as this bracket is not 0.`, `At $${P[0].slice(1, -1)}$ the bracket is 0. The tangent stands upright there, and the curve turns back: on one side there are two $y$ for each $x$, on the other none.`, `Everywhere else the curve is, from close by, the graph of one function, even though no one writes down its formula.`]);
};
const energy = (r) => {
  const m = int(r, 2, 9), a = nonzero(r, -6, 6), b = nonzero(r, -9, 9), n = int(r, 3, 5), E = int(r, 20, 99), V = join(times(a, `x^${n}`), times(b, 'x^2')), d = (s) => { const u = s * a * n, v = s * b * 2; return `$\\frac{${join(times(u, `x^${n - 1}`), times(v, 'x'))}}{${m}}$`; };
  return pickQ(r, `A bead of ${m} kg slides along a straight wire without friction. Its energy stays the same: $\\frac{${m}}{2}v^2 + V(x) = ${E}$, with $V(x) = ${V}$. What is its acceleration?`, d(-1), [d(1), `$\\frac{${join(times(-a, `x^${n}`), times(-b, 'x^2'))}}{${m}}$`, 'It also depends on the speed at that moment'], [
    `Differentiate both sides by time. The right side does not change, so it gives 0. On the left both $v$ and $x$ depend on time: $${m}v\\,v' + V'(x)\\,v = 0$.`, `The factor $v$ stands in both terms. While the bead moves, divide it away: $${m}v' = -V'(x)$.`, 'This is the law force = mass times acceleration, got from nothing but a sum that stays the same. The force points to where the stored energy is lower.']);
};
const sameFlow = (r) => {
  const [what, where, p, why] = pick(r, [['a round balloon', 'its radius', 2, 'The new air spreads over the skin, and the skin grows with the square of the radius.'], ['a cone standing on its point', 'the depth', 2, 'The water surface is a circle whose radius grows with the depth, so its area grows with the square of the depth.'], ['a long trough with a V-shaped cross-section', 'the depth', 1, 'The water surface is a strip of fixed length. Its width grows in step with the depth.'], ['an upright cylinder', 'the depth', 0, 'The water surface has the same area at every depth.'], ['a pyramid standing on its point', 'the depth', 2, 'The water surface is a square whose side grows with the depth, so its area grows with the square of the depth.']]), k = int(r, 2, 5), a = int(r, 2, 40), flow = int(r, 2, 60), say = (q) => (q === 0 ? 'Just as fast as before' : `${fr(1, k ** q) === '1' ? '' : `$${fr(1, k ** q)}$`} of the first speed`);
  return pickQ(r, `${flow} cm³ go into ${what} every second, always at this rate. When ${where} is ${a} cm it grows at a certain speed. How fast does it grow when it is ${a * k} cm?`, say(p), [0, 1, 2, 3].filter((q) => q !== p).map(say), [
    'In a short time the new volume is a thin layer: the area of the surface it lies on, times the growth. So the speed is the inflow divided by that area.', why, p ? `At $${k}$ times the size the area is $${k ** p}$ times as large, and the speed is divided by $${k ** p}$.` : 'So the speed never changes.']);
};

// ---------- 14
const anchor = (r) => {
  const k = pick(r, [2, 2, 3]), m = int(r, 3, k === 2 ? 40 : 12), gap = (m + 1) ** k - m ** k, d = nonzero(r, -Math.floor(gap / 4), Math.floor(gap / 4)), T = m ** k + d, off = m ** k + (d > 0 ? -1 : 1) * int(r, 2, Math.max(3, Math.floor(gap / 5))), far = (m + (r() < 0.5 && m > 4 ? -2 : 2)) ** k, R = (x) => (k === 2 ? `\\sqrt{${x}}` : `\\sqrt[3]{${x}}`); if (Math.abs(d) < 2 || off === T || new Set([m ** k, far, off, T]).size < 4) return null;
  return pickQ(r, `You want a quick value of $${R(T)}$ from a tangent line to $y = ${R('x')}$, by hand. At which $x$ should the line touch the curve?`, `$x = ${m ** k}$`, [`$x = ${T}$`, `$x = ${off}$`, `$x = ${far}$`], [
    'A good point of contact does two jobs. The height and the slope there must be known exactly, and it must be close to the target.', `At $${m ** k}$ the root is ${m}. At $${T}$ and $${off}$ you would need a root you do not have.`, `$${far}$ has a whole root as well, but it is much farther away. The error grows with the square of the distance.`]);
};
const errorOf = (r) => {
  const a = int(r, -12, 12), c = int(r, -20, 20), k = int(r, 2, 40), s = fr(1, int(r, 50, 900)), good = pick(r, [`${k}h^2`, `-${k}h^2`, `${k}h^3`, `${k}h^2\\sin\\frac{1}{h}`, `${k}|h|^{3/2}`]), E = (t) => `$E(h) = ${t}$`, bad = shuffle(r, [`${s}h`, `h^2 - ${s}h`, `${k}|h|`, `${k}\\sin h`, `h\\cos h`]).slice(0, 3);
  return pickQ(r, `Four lines pass through the point $(${a}, ${c})$ of four curves. Each time $E(h)$ is the gap between curve and line at $x = ${a} + h$. Which line is a tangent?`, E(good), bad.map(E), [
    'Every line through the point has a gap that tends to 0. The tangent does more: its gap is small even compared with the step, so $\\frac{E(h)}{h} \\to 0$.', `For the right one the quotient still contains a factor that tends to 0.`, `In the others $\\frac{E(h)}{h}$ tends to a number that is not 0, or to two different ones. However small that number is, it is a slope the line has missed.`]);
};
const worstMeasurement = (r) => {
  const p = shuffle(r, [1, 2, 3, 4]).slice(0, 3), e = [0, 1, 2].map(() => int(r, 2, 30) / 10), c = p.map((q, i) => Math.round(q * e[i] * 10) / 10), top = Math.max(...c), i = c.indexOf(top); if (c.filter((v) => v > top * 0.85).length > 1 || e[i] === Math.max(...e) || p[i] === 4 && r() < 0.6) return null; const n = ['x', 'y', 'z'], pw = (v, q) => (q === 1 ? v : `${v}^${q}`), dn = int(r, 0, 2), up = [0, 1, 2].filter((j) => j !== dn);
  const Q = `\\frac{${up.map((j) => pw(n[j], p[j])).join('')}}{${pw(n[dn], p[dn])}}`, say = (j) => `$${n[j]}$, whose part is $${c[j]}\\%$`;
  return pickQ(r, `$Q = ${Q}$ is worked out from three measurements. They may be wrong by ${e[0]}% in $x$, ${e[1]}% in $y$ and ${e[2]}% in $z$. One of them can be repeated with a better instrument. Which one helps $Q$ most?`, say(i), [...[0, 1, 2].filter((j) => j !== i).map(say), 'All three help equally'], [
    'Take logarithms: products become sums, and powers become factors. So each error in percent counts as many times as the exponent says.', `The parts are ${[0, 1, 2].map((j) => `$${p[j]}\\cdot${e[j]} = ${c[j]}$ from $${n[j]}$`).join(', ')}.`, `The least exact measurement is not always the one that does most harm. And a power below the line does as much harm as one above it.`]);
};

// ---------- 15
const camera = (r) => {
  const v = int(r, 9, 22) * 6, t = pick(r, [2, 3, 4, 5, 6, 8, 10]), km = (v * t) / 60, lim = v + pick(r, [-18, -12, -6, 6, 12, 18]), a = int(r, 0, 40); if (!Number.isInteger(km * 10)) return null; const over = v > lim;
  const O = [`It was going exactly ${v} km/h at some moment, so it broke the limit`, `It was going exactly ${v} km/h at some moment, but nothing says that it broke the limit`, 'It kept to the limit all the way', `It was above ${lim} km/h all the way`];
  return pickQ(r, `A car passes one camera at kilometre ${a} and another at kilometre ${+(a + km).toFixed(1)}, ${t} minutes later. The limit is ${lim} km/h. What do the two pictures prove?`, O[over ? 0 : 1], O.filter((_, i) => i !== (over ? 0 : 1)), [
    `The average speed is ${km} km in ${t} minutes, which is ${v} km/h.`, 'The position is a function of time without jumps, and it has a slope at each moment. So the mean value theorem applies: at some moment the speed was equal to the average.', over ? `${v} is more than ${lim}. Nobody knows when it happened, but that it happened is certain.` : `${v} is less than ${lim}. The car may have kept to the limit, or it may have raced and then rested. One average cannot tell.`]);
};
const race = (r) => {
  const a = int(r, -9, 9), s = pick(r, [-1, 1]), b = a + s * int(r, 2, 9), ga = int(r, -9, 9), d = int(r, -4, 4), up = r() < 0.5, dir = up ? 1 : -1, must = dir * s, out = d === 0 || Math.sign(d) === must ? (d * must >= 0 ? must : 0) : 0, O = [`$f(${b}) \\ge g(${b})${must > 0 && out ? (d ? ` + ${Math.abs(d)}` : '') : ''}$`, `$f(${b}) \\le g(${b})${must < 0 && out ? (d ? ` - ${Math.abs(d)}` : '') : ''}$`, 'Nothing: either of the two may be larger', `$f(${b}) = g(${b})${d ? ` ${d > 0 ? '+' : '-'} ${Math.abs(d)}` : ''}$`], i = out > 0 ? 0 : out < 0 ? 1 : 2;
  return pickQ(r, `$f$ and $g$ have derivatives everywhere, and $f'(x) ${up ? '\\ge' : '\\le'} g'(x)$ for all $x$. Also $f(${a}) = ${ga + d}$ and $g(${a}) = ${ga}$. What follows at $x = ${b}$?`, O[i], O.filter((_, j) => j !== i), [
    `Look at the gap $f - g$. Its slope is never ${up ? 'negative' : 'positive'}, so by the mean value theorem the gap never ${up ? 'falls' : 'rises'} as you go to the right.`, s < 0 ? `But $${b}$ lies to the left of $${a}$. Going left the gap never ${up ? 'rises' : 'falls'}.` : `$${b}$ lies to the right of $${a}$, so this is the direction we need.`, `The gap at $${a}$ is $${d}$. So at $${b}$ it is at ${must > 0 ? 'least' : 'most'} $${d}$, ${i === 2 ? 'and that leaves both signs open' : 'and this settles it'}.`]);
};

// ---------- 16
const candidates = (r) => {
  const a = int(r, -9, 0), b = a + int(r, 7, 12), p = int(r, a - 3, b + 3), q = int(r, a + 1, b - 1), flat = r() < 0.5; if (p === q || p === a || p === b || Math.abs(p - q) < 2) return null; const inn = p > a && p < b, set = (l) => `$${[...new Set(l)].sort((x, y) => x - y).join(',\\ ')}$`, all = inn ? [a, b, p, q] : [a, b, q], zero = `$f'(${p}) = 0$`, none = `$f$ has no slope at $${q}$`, mid = r() < 0.6 ? [a + 1, a + 2, a + 3, a + 4, a + 5].filter((x) => x !== p && x !== q)[int(r, 0, 2)] : undefined;
  return pickQ(r, `$f$ is continuous for all $x$. ${flat ? `${zero}, and ${none}` : `${none.replace('$f$ has', 'It has')}, and ${zero}`}. Everywhere else there is a slope, and it is not 0. Which is the shortest list of places where the greatest value of $f$ on $[${a}, ${b}]$ is sure to be found?`, set(all), inn ? [...(mid !== undefined ? [set([a, b, p, q, mid])] : []), ...shuffle(r, [set([a, b, p]), set([p, q]), set([a, b, q])])].slice(0, 3) : [set([a, b, q, p]), set([a, b]), set([p, q])], [
    'A continuous function on a closed interval has a greatest value. If it lies inside, and there is a slope there, that slope is 0.', `So the suspects are three kinds of places: slope 0${inn ? ` at $${p}$` : ` (at $${p}$, but this is outside the interval)`}, no slope at all, at $${q}$, and the two ends.`, `None of them can be left out. $f$ could have a sharp peak at $${q}$, ${inn ? `a round one at $${p}$, ` : ''}or be highest at either end.`]);
};
const bendChanges = (r) => {
  const z = shuffle(r, [-9, -8, -7, -6, -5, -4, -3, -2, -1, 1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, 3).sort((x, y) => x - y), e = [0, 1, 2].map(() => int(r, 1, 4)), k = nonzero(r, -9, 9), odd = z.filter((_, i) => e[i] % 2), even = z.filter((_, i) => e[i] % 2 === 0); if (!odd.length || !even.length) return null; const set = (l) => (l.length ? `Only at $x = ${l.join(',\\ ')}$` : ''), F = z.map((v, i) => `(${xm(v)})${e[i] === 1 ? '' : `^${e[i]}`}`).join(''), opts = [set(even), `At $x = ${z.join(',\\ ')}$`, set([z[0], z[1]]), set([z[1], z[2]]), set([z[0]]), set([z[2]])].filter((o) => o !== set(odd));
  return pickQ(r, `The second derivative of $f$ is $f''(x) = ${k === 1 ? '' : k === -1 ? '-' : k}${F}$. Where does the graph of $f$ have an inflection point?`, set(odd), [opts[0], opts[1], opts[2]], [
    `An inflection point is where the bending changes its direction. That needs a change of sign in $f''$, and $f'' = 0$ alone is not enough.`, `A bracket with an odd power changes its sign at its zero. With an even power it touches 0 and keeps its sign.`, `So the bending changes at ${odd.map((v) => `$${v}$`).join(' and ')}, but not at ${even.map((v) => `$${v}$`).join(' or ')}, where the curve is only straight for a moment.`]);
};
const howFar = (r) => {
  const a = nonzero(r, -30, 30), c = int(r, -20, 20), k = int(r, 1, 9), t = int(r, 0, 4), O = [`$${c}$ is the least value of $f$ anywhere`, `$${c}$ is the greatest value of $f$ anywhere`, `$${c}$ is the least value close to $${a}$, but there may be lower ones farther away`, `$${c}$ is the greatest value close to $${a}$, but there may be higher ones farther away`, 'It may be a peak, a valley or neither'];
  const [say, i, why] = [[`$f''(x) \\ge ${k}$ for all $x$`, 0, 'The curve bends upwards everywhere, so it lies above each of its tangents. The tangent here is level. A valley of such a curve is the only one.'], [`$f''(x) \\le -${k}$ for all $x$`, 1, 'The curve bends downwards everywhere, so it lies below each of its tangents. The tangent here is level.'], [`$f''(${a}) = ${k}$`, 2, 'The bending is known at this one place only. That is enough for the neighbourhood, but the curve may turn down again farther out.'], [`$f''(${a}) = -${k}$`, 3, 'The bending is known at this one place only. That is enough for the neighbourhood, but the curve may climb again farther out.'], [`$f''(${a}) = 0$`, 4, `$x^3$, $x^4$ and $-x^4$ all have the slope 0 and the second derivative 0 at 0. The first passes through, the second has a valley, the third a peak.`]][t];
  return pickQ(r, `$f$ has two derivatives everywhere, with $f(${a}) = ${c}$ and $f'(${a}) = 0$. You also know that ${say}. What follows?`, O[i], shuffle(r, O.filter((_, j) => j !== i)).slice(0, 3), ['A level tangent makes the point a suspect, not more. The second derivative tells which way the curve bends away from that tangent.', why]);
};

// ---------- 17
const share = (r) => {
  const k = int(r, 2, 9), p = int(r, 3, 30), q = int(r, 3, 30), B = int(r, 50, 400) * 4, t = int(r, 0, 3); if (p === q || [1 / 2, 1 / 3, 2 / 3, 3 / 4].includes(p / (p + q)) || p * 2 === q || q * 2 === p || p === 3 * q) return null; const O = ['Half of it', 'Two thirds of it', 'One third of it', `$${fr(p, p + q)}$ of it`, 'Three quarters of it'];
  const [ask, i, why] = [
    [`A rectangular field lies along a river, which needs no fence. The fence along the river costs £${p} a metre, and each of the ${k} fences at right angles to it costs £${q} a metre. There are £${B} to spend. In the largest field, how much of the money goes into the fence along the river?`, 0, `Let $u$ and $v$ be the money for the two directions. The area is a fixed number times $uv$, and $u + v = ${B}$. A product with a fixed sum is greatest for equal parts.`],
    [`A parcel with a square cross-section may measure ${B / 4} cm in length plus the way round it. It should hold as much as possible. How much of the ${B / 4} cm goes into the way round?`, 1, `Let $u$ be the way round and $v$ the length. The volume is a fixed number times $u^2v$. With $u + v$ fixed, its slope is 0 when $u = 2v$.`],
    [`A box with a square base has no lid. A frame of ${B / 4} cm of wire makes the four edges of the base and four upright edges. The box should hold as much as possible. How much of the wire goes into the upright edges?`, 2, `Let $u$ be the wire for the base and $v$ the wire for the uprights. The volume is a fixed number times $u^2v$. With $u + v$ fixed, its slope is 0 when $u = 2v$.`],
    [`A roll has a round cross-section. Its length and the way round it may come to ${B / 4} cm together. It should hold as much as possible. How much of the ${B / 4} cm is the length?`, 2, `Let $u$ be the way round and $v$ the length. The volume is a fixed number times $u^2v$. With $u + v$ fixed, its slope is 0 when $u = 2v$.`]][t];
  return pickQ(r, ask, O[i], shuffle(r, O.filter((_, j) => j !== i)).slice(0, 3), ['Do not begin with the lengths. Ask how the fixed total is split between the two directions.', why, i ? 'So the direction that counts twice in the volume gets twice as much.' : 'The prices and the number of fences change the lengths, but not this split.']);
};
const nearest = (r) => {
  const k = pick(r, [-2, -1, 1, 2]), c = int(r, -20, 20), x0 = nonzero(r, -3, 3), f = (x) => k * x * x + c, m = 2 * k * x0, s = (k > 0 ? -1 : 1) * int(r, 1, 6), Q = [x0 - s * m, f(x0) + s], D = (x) => (x - Q[0]) ** 2 + (f(x) - Q[1]) ** 2; if (Math.abs(Q[0]) > 60) return null;
  for (let x = -12; x <= 12; x += 0.05) if (D(x) < D(x0) - 1e-9) return null;
  const say = (x) => `$(${x}, ${f(x)})$`, others = shuffle(r, [-4, -3, -2, -1, 0, 1, 2, 3, 4].filter((x) => x !== x0 && Math.abs(x - x0) < 4)).slice(0, 3);
  return pickQ(r, `One of these four points of the curve $y = ${join(times(k, 'x^2'), `${c || ''}`)}$ is the point of the whole curve nearest to $Q = (${Q[0]}, ${Q[1]})$. Which one?`, say(x0), others.map(say), [
    'At the nearest point the line to $Q$ stands at right angles to the curve. At any other angle a small step along the curve would bring you closer.', `So the slope of the curve, $${times(2 * k, 'x')}$, times the slope of the line to $Q$ must be $-1$.`, `At $${say(x0).slice(1, -1)}$ the slopes are $${m}$ and $${fr(Q[1] - f(x0), Q[0] - x0)}$. Their product is $-1$.`]);
};
const oneMore = (r) => {
  const b = int(r, 1, 5), best = int(r, 8, 60), c = int(r, 5, 60), a = c + 2 * b * best, x = best + pick(r, [-1, 1, -1, 1, 0]) * int(r, 3, 7), d = int(r, 1, 9) * 20, R1 = a - 2 * b * x, P = (a - c) * x - b * x * x - d, O = ['More: one more brings in more than it costs', 'Fewer: the last one costs more than it brings in', 'Neither: one more brings in just what it costs', P > 0 ? 'Neither: the workshop makes a profit' : 'Fewer: the workshop makes a loss']; if (x < 1) return null; const i = x < best ? 0 : x > best ? 1 : 2;
  return pickQ(r, `A workshop sells $x$ lamps a week. They bring in $R(x) = ${a}x - ${times(b, 'x^2')}$ pounds and cost $C(x) = ${c}x + ${d}$ pounds. It now makes ${x} a week. Should it make more, or fewer?`, O[i], O.filter((_, j) => j !== i), [
    `Compare the two slopes at $x = ${x}$. $R'(${x}) = ${R1}$ is about what one more lamp brings in, and $C'(${x}) = ${c}$ is what it costs.`, `${R1 > c ? 'The first is larger, so the profit is still rising.' : R1 < c ? 'The second is larger, so the profit is falling already.' : 'They are equal, so the profit is at its top.'}`, 'Whether there is a profit at all is a different question. The fixed costs are the same for every $x$, so they never decide this one.']);
};

export default [
  { n: 11, rungs: { 'rules-from-data': [[1250, 45, firstRule]], 'hidden-derivatives': [[1350, 50, whoseSlope]] } },
  { n: 12, rungs: { 'round-the-circle': [[1300, 55, inDegrees]] } },
  { n: 13, rungs: { 'implicit-slope': [[1500, 75, notAFunction]], 'staying-on-the-curve': [[1550, 70, energy]], 'rates-in-shapes': [[1350, 55, sameFlow]] } },
  { n: 14, rungs: { 'tangent-estimates': [[1200, 40, anchor]], 'line-versus-line': [[1400, 60, errorOf]], 'error-spread': [[1300, 60, worstMeasurement]] } },
  { n: 15, rungs: { 'mvt-point': [[1250, 50, camera]], 'derivative-bounds': [[1500, 70, race]] } },
  { n: 16, rungs: { 'global-extremes': [[1450, 65, candidates]], inflections: [[1350, 50, bendChanges]], 'why-the-tests-work': [[1450, 60, howFar]] } },
  { n: 17, rungs: { 'best-shape': [[1500, 75, share]], 'best-path': [[1500, 75, nearest]], 'does-a-best-exist': [[1400, 60, oneMore]] } },
];
