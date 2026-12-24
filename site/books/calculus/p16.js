// Chapters 13, 14, 16, 17 and 18, sixth pass: shapes that fill and shrink, families of curves with letters in them,
// motion that speeds up and slows down, and limits read from slopes.
import { clean, fr, int, nonzero, num, nums, pick, ratio, round, shuffle, TRIPLES } from './lib.js';
import { join, paren, pickQ, times, trace, xm } from './dk.js';

// ---------- 13: rates tied by a shape
const conePlusInflow = (r) => {
  const m = pick(r, [2, 3, 4, 5]), k = int(r, 2, 6), H = m * k * pick(r, [1, 2]), R = H / m, h = m * int(r, 1, Math.max(1, Math.floor(H / m) - 1)), rad = h / m, v = int(r, 1, 9), leak = int(r, 2, 40); if (h >= H) return null;
  return num(`Water runs into a cone that stands on its point. It is ${H} cm high and ${2 * R} cm across at the top. At the same time ${leak} cm³ a minute leak out. When the water is ${h} cm deep its level rises by ${v} cm a minute. How much runs in, in cm³ a minute? Answer to 1 decimal place.`, round(Math.PI * rad * rad * v + leak, 1), [
    `The water has the shape of the cone. At the depth $h$ its surface has the radius $\\frac{${R}}{${H}}h$. Here that is ${rad} cm.`, `The volume grows as fast as the surface area times the speed of the level: $\\pi \\cdot ${rad}^2 \\cdot ${v} = ${rad * rad * v}\\pi$ cm³ a minute.`, `This is what stays: in minus out. So in $= ${rad * rad * v}\\pi + ${leak} \\approx ${round(Math.PI * rad * rad * v + leak, 1)}$.`], { near: 0.06 });
};
const troughFilling = (r) => {
  const w = 10 * int(r, 3, 12), H = 10 * int(r, 2, 9), L = 100 * int(r, 1, 6), h = int(r, 5, H - 1), top = (w * h) / H, v = int(r, 1, 9) / 10, q = (top * L * v) / 1000; if (!clean(w * h, H) || !clean(top * L * v, 1000)) return null;
  return num(`A trough is ${L} cm long. Its ends are triangles standing on a corner, ${H} cm high and ${w} cm wide at the top. Water runs in at ${q} litres a minute. How fast does the level rise when the water is ${h} cm deep? Answer in cm a minute.`, v, [
    `At the depth ${h} cm the water surface is $\\frac{${h}}{${H}} \\cdot ${w} = ${top}$ cm wide, by similar triangles.`, `So the surface has the area $${top} \\cdot ${L} = ${top * L}$ cm². A rise $dh$ needs $${top * L}\\,dh$ cm³.`, `${q} litres are $${q * 1000}$ cm³. The level rises by $\\frac{${q * 1000}}{${top * L}} = ${v}$ cm a minute.`, 'The surface grows with the depth, so with the same inflow the level rises more and more slowly.']);
};
const ropeAndBoat = (r) => {
  const [a, b, c] = pick(r, TRIPLES), k = int(r, 1, 3), flip = r() < 0.5, H = (flip ? b : a) * k, x = (flip ? a : b) * k, L = c * k, u = int(r, 5, 90) / 10, v = round((u * L) / x, 3); if (H > 40) return null;
  return num(`A rope runs from the front of a boat up to a winch that is ${H} m above it on the quay. The winch pulls the rope in at ${u} m a minute. How fast does the boat move when it is still ${x} m away from the foot of the quay? Answer in m a minute, to 2 decimal places.`, (u * L) / x, [
    `Rope, height and distance make a right triangle: $L^2 = x^2 + ${H}^2$. Now $L = \\sqrt{${x}^2 + ${H}^2} = ${L}$ m.`, `The height does not change. So $2L\\,L' = 2x\\,x'$, and $x' = \\frac{L}{x}L'$.`, `The boat moves at $\\frac{${L}}{${x}} \\cdot ${u} ${Math.abs((u * L) / x - v) < 1e-9 ? '=' : '\\approx'} ${v}$ m a minute.`, 'The boat is faster than the rope, because the rope also turns. Close to the quay the factor $\\frac Lx$ grows without limit.'], { near: 0.0051 });
};
const slopingPool = (r) => {
  const a = int(r, 1, 2), b = a + int(r, 1, 3), len = 5 * int(r, 3, 10), wid = int(r, 4, 12), d = b - a, h = pick(r, [0.25, 0.5, 0.75, 1, 1.5, 2]), lv = int(r, 1, 20) / 100; if (h >= d) return null; const surf = (len * h) / d, q = round(surf * wid * lv, 6); if (!clean(surf * 100, 100) || Math.abs(q * 1000 - Math.round(q * 1000)) > 1e-9) return null;
  return num(`A pool is ${len} m long and ${wid} m wide. Its floor slopes evenly, from ${a} m below the rim at one end to ${b} m below at the other. It is empty, and then ${q} m³ of water run in every minute. How fast does the level rise when the water is ${h} m deep at the deep end? Answer in m a minute.`, lv, [
    `The floor rises ${d} m over the whole length. As long as the water is less than ${d} m deep it is a wedge and does not reach the shallow end.`, `Its surface is then $\\frac{${h}}{${d}} \\cdot ${len} = ${round(surf, 4)}$ m long and ${wid} m wide: ${round(surf * wid, 4)} m².`, `The level rises at inflow over surface: $\\frac{${q}}{${round(surf * wid, 4)}} = ${lv}$ m a minute.`, `Once the whole floor is covered the surface stays ${len} m long, and the level rises steadily.`]);
};

// ---------- 14: a line known, the function behind it not
const lineKnown = (r) => {
  const a = nonzero(r, -9, 9), m = nonzero(r, -9, 9), c = int(r, -9, 9), up = r() < 0.5, h = pick(r, [-0.2, -0.1, 0.1, 0.2]), y = round(m * (a + h) + c, 4), L = join(times(m, 'x'), c ? `${c}` : ''), x = round(a + h, 1);
  return pickQ(r, `The tangent line to $f$ at $x = ${a}$ is $L(x) = ${L}$. Everywhere $f''(x) ${up ? '>' : '<'} 0$. What do you know about $f$?`, `$f'(${a}) = ${m}$ and $f(${x}) ${up ? '>' : '<'} ${y}$`, [`$f'(${a}) = ${m}$ and $f(${x}) ${up ? '<' : '>'} ${y}$`, `$f'(${a}) = ${m * a + c}$ and $f(${x}) ${up ? '>' : '<'} ${y}$`, `$f'(${a}) = ${m}$ and $f(${x}) = ${y}$`, `$f'(${a}) = ${m * a + c}$ and $f(${x}) ${up ? '<' : '>'} ${y}$`], [
    `The line and $f$ share the height and the slope at $${a}$. So $f(${a}) = L(${a}) = ${m * a + c}$ and $f'(${a}) = ${m}$.`, `$f'' ${up ? '>' : '<'} 0$ means that $f$ bends ${up ? 'upwards, away from the line, so it lies above it' : 'downwards, away from the line, so it lies below it'} on both sides.`, `$L(${x}) = ${y}$. So $f(${x})$ is ${up ? 'more' : 'less'} than that.`, `If $f$ were the line itself, $f(${x})$ would be just $${y}$. But then $f''$ would be 0.`]);
};

// ---------- 16: letters in the formula
const waveFit = (r) => {
  const d = int(r, 5, 40), a = int(r, 1, 4) * pick(r, [1, 2]), t = int(r, 1, 6), half = int(r, 2, 8), what = pick(r, [['the depth of a harbour', 'm'], ['the temperature in a greenhouse', '°C'], ['the level of a tank that is filled and emptied by turns', 'cm']]); if (a >= d) return null;
  return num(`$y = ${'a'}\\sin(b(t - c)) + d$ describes ${what[0]}, in ${what[1]}, after $t$ hours. It is highest at $t = ${t}$, with ${d + a} ${what[1]}, and next lowest at $t = ${t + half}$, with ${d - a} ${what[1]}. The fastest rise of $y$ is $K\\pi$ ${what[1]} an hour. Find $K$. Answer to 2 decimal places.`, a / half, [
    `The middle is $d = \\frac{${d + a} + ${d - a}}{2} = ${d}$, and the curve swings $a = ${a}$ to each side.`, `From highest to lowest is half a turn: $b \\cdot ${half} = \\pi$. So $b = \\frac{\\pi}{${half}}$.`, `The slope is $ab\\cos(b(t - c))$. A cosine is at most 1, so the fastest rise is $ab$.`, `$ab = ${fr(a, half)}\\pi$. A higher swing makes the curve steeper, and so does a quicker one.`], { near: 0.0051 });
};
const surge = (r) => {
  const p = pick(r, [0.5, 1, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10]), a = int(r, 1, 60), H = round(a * p, 3), what = pick(r, ['the amount of a drug in the blood, in mg', 'the number of people in a shop', 'the current in a coil, in amperes']);
  return nums(`For $t \\ge 0$, $y = ate^{-bt}$ gives ${what}, after $t$ hours. The greatest value is $\\frac{${H}}{e}$, and it is reached at $t = ${p}$. Find $a$ and $b$. Give $b$ to 3 decimal places.`, [['a', a], ['b', round(1 / p, 3), 0.0006]], [
    `$y' = a(1 - bt)e^{-bt}$. The exponential is never 0. So the only place with slope 0 is $t = \\frac1b$, and there the curve turns from rising to falling.`, `$\\frac1b = ${p}$ gives $b = ${round(1 / p, 3)}$.`, `The height there is $a \\cdot \\frac1b \\cdot e^{-1} = \\frac{a}{be}$.`, `$\\frac{a}{b} = ${H}$ gives $a = ${H} \\cdot b = ${a}$.`, 'So $b$ alone says when the peak comes, and $a$ then sets how high it is.']);
};
const fillUp = (r) => {
  const A = 5 * int(r, 4, 120), k = pick(r, [2, 4, 5, 8, 10, 16, 20, 25]), s = round(A / k, 3), part = pick(r, [[1, 2], [3, 4], [9, 10], [4, 5]]), q = 1 - part[0] / part[1], t = k * Math.log(1 / q); if (Math.abs(s * 10 - Math.round(s * 10)) > 1e-9) return null;
  return num(`$y = a(1 - e^{-bt})$ is the charge on a battery in units, $t$ minutes after it is plugged in. In the end it comes close to ${A} units. At the very start it grows by ${s} units a minute. After how many minutes is it at $\\frac{${part[0]}}{${part[1]}}$ of the final charge? Answer to 2 decimal places.`, round(t, 2), [
    `For large $t$ the exponential dies out, so $a = ${A}$.`, `The slope is $abe^{-bt}$. At $t = 0$ it is $ab = ${s}$, so $b = \\frac{${s}}{${A}} = ${round(1 / k, 4)}$.`, `$1 - e^{-bt} = \\frac{${part[0]}}{${part[1]}}$ means $e^{-bt} = ${fr(part[1] - part[0], part[1])}$.`, `So $t = \\frac{\\ln ${round(1 / q, 0)}}{b} = ${k}\\ln ${round(1 / q, 0)} \\approx ${round(t, 2)}$.`, 'The final charge is not needed for this: only $b$ sets the time.'], { near: 0.011 });
};
const twoBumps = (r) => {
  const s = int(r, 1, 7), D = 4 * s ** 3, ask = int(r, 0, 2), c = nonzero(r, -60, 60), Q = [`Its local maximum and its local minimum are ${2 * s} apart in the $x$-direction. How far apart are their heights?`, `Its local maximum is ${D} higher than its local minimum. How far apart are they in the $x$-direction?`, `Its local maximum is ${D} higher than its local minimum. Find $a$.`][ask], ans = [D, 2 * s, 3 * s * s][ask];
  return num(`$f(x) = x^3 - ax ${c < 0 ? `- ${-c}` : `+ ${c}`}$ with a positive number $a$. ${Q}`, ans, [
    "$f'(x) = 3x^2 - a$ is 0 at $x = \\pm\\sqrt{\\frac a3}$. Call this number $s$, so $a = 3s^2$.", `The heights are $f(\\pm s) = \\mp 2s^3 ${c < 0 ? `- ${-c}` : `+ ${c}`}$. The constant only shifts the curve.`, `So the two points are $2s$ apart along and $4s^3$ apart in height.`, `Here $s = ${s}$: $2s = ${2 * s}$, $4s^3 = ${D}$ and $a = ${3 * s * s}$.`]);
};
const noBumps = (r) => {
  const a = nonzero(r, -12, 12), c = int(r, -9, 9), k = pick(r, [1, 1, 2]), edge = (a * a) / (3 * k), b = Math.ceil(edge - 1e-9), F = join(times(k, 'x^3'), times(a, 'x^2'), 'bx', c ? `${c}` : '');
  return num(`The graph of $f(x) = ${F}$ may have two bumps or none, depending on $b$. What is the least whole number $b$ for which $f$ is increasing for all $x$?`, b, [
    `$f'(x) = ${join(times(3 * k, 'x^2'), times(2 * a, 'x'), 'b')}$ is an upward parabola. The bumps of $f$ sit where it crosses the axis.`, `It does not cross when its discriminant is not positive: $${paren(2 * a)}^2 - 4 \\cdot ${3 * k}b \\le 0$.`, `So $b \\ge ${fr(a * a, 3 * k)}$. ${Number.isInteger(edge) ? `At $b = ${b}$ itself the slope only touches 0 at one point, and $f$ still increases.` : `The least whole number is ${b}.`}`]);
};
const settling = (r) => {
  const P0 = int(r, 2, 40), M = pick(r, [2, 3, 4, 5, 9, 19]), A = P0 * (M + 1), k = pick(r, [0.1, 0.2, 0.4, 0.5, 0.8, 1, 1.2, 1.6, 2]), s = round((k * A) / 4, 4), t = Math.log(M) / k;
  return nums(`$P(t) = \\frac{A}{1 + Me^{-kt}}$ is the number of hundreds of users of a new app after $t$ weeks. It starts at ${P0}, and in the end it comes close to ${A}. When it grows fastest, it gains ${s} hundred users a week. Find $M$, and the time of the fastest growth to 2 decimal places.`, [['M', M], ['Time in weeks', round(t, 2), 0.011]], [
    `In the end $e^{-kt}$ is gone, so $A = ${A}$. At $t = 0$: $\\frac{${A}}{1 + M} = ${P0}$, so $M = ${M}$.`, `The growth is fastest at half the final height, where $Me^{-kt} = 1$. The curve has its inflection point there.`, `The slope at this point is $\\frac{kA}{4}$. From $\\frac{${A}k}{4} = ${s}$ comes $k = ${k}$.`, `$${M}e^{-${k}t} = 1$ gives $t = \\frac{\\ln ${M}}{${k}} \\approx ${round(t, 2)}$.`]);
};
const bellWalls = (r) => {
  const m = nonzero(r, -12, 12), s = int(r, 1, 9), back = r() < 0.5, c = 2 * s * s, B = `${int(r, 2, 40)}e^{-\\frac{(${xm(m)})^2}{${back ? 'c' : c}}}`;
  if (back) return num(`The bell curve $y = ${B}$, with $c > 0$, has inflection points at $x = ${m - s}$ and $x = ${m + s}$. Find $c$.`, c, [`Put $u = ${xm(m)}$. Then $y' = -\\frac{2u}{c}y$.`, `$y'' = \\left(\\frac{4u^2}{c^2} - \\frac2c\\right)y$, and $y$ is never 0.`, `So $y'' = 0$ where $u^2 = \\frac c2$. The sign changes there.`, `The inflection points are ${s} away from the middle $${m}$: $\\frac c2 = ${s}^2$, so $c = ${c}$.`]);
  return nums(`Where does the bell curve $y = ${B}$ have its inflection points? Give the smaller $x$ first.`, [['First x', m - s], ['Second x', m + s]], [`Put $u = ${xm(m)}$. Then $y' = -\\frac{2u}{${c}}y$.`, `$y'' = \\left(\\frac{4u^2}{${c * c}} - \\frac{2}{${c}}\\right)y$, and $y$ is never 0.`, `So $y'' = 0$ where $u^2 = ${s * s}$, and the sign changes there.`, `$x = ${m} \\pm ${s}$. Between them the curve is a dome, outside it bends upwards.`]);
};
/** All quartics worth asking about, sorted by kind: two bottoms, one bottom with a dent, a plain bowl. */
const QUARTICS = [[], [], []];
for (let k = 1; k <= 3; k++) for (let b = -9; b <= 9; b++) for (let c = -20; c <= 40; c++) {
  const d1 = 9 * b * b - 32 * k * c, d2 = 9 * b * b - 24 * k * c;
  if (b && Math.abs(c) > 1 && k * c <= 60 && Math.abs(d1) >= 9 && Math.abs(d2) >= 9) QUARTICS[d1 > 0 ? 0 : d2 > 0 ? 1 : 2].push([k, b, c, d1, d2]);
}
const quarticCount = (r) => {
  const [k, b, c, d1, d2] = pick(r, QUARTICS[int(r, 0, 2)]), e = int(r, -9, 9); // the kind first, else (2, 1, 2) would be the answer half the time
  return nums(`$f(x) = ${join(times(k, 'x^4'), times(b, 'x^3'), times(c, 'x^2'), e ? `${e}` : '')}$. How many local minima, how many local maxima and how many inflection points does its graph have?`, [['Minima', d1 > 0 ? 2 : 1], ['Maxima', d1 > 0 ? 1 : 0], ['Inflections', d2 > 0 ? 2 : 0]], [
    `$f'(x) = x(${join(times(4 * k, 'x^2'), times(3 * b, 'x'), `${2 * c}`)})$. The discriminant of the bracket is $${paren(3 * b)}^2 - 4 \\cdot ${4 * k} \\cdot ${paren(2 * c)} = ${d1}$.`, d1 > 0 ? 'So the bracket is 0 at two places, and neither is $x = 0$. The slope changes sign three times: falling, rising, falling, rising.' : 'So the bracket is always positive. The slope changes sign only at $x = 0$: falling, then rising.', `$f''(x) = ${join(times(12 * k, 'x^2'), times(6 * b, 'x'), `${2 * c}`)}$. Its discriminant is $${paren(6 * b)}^2 - 4 \\cdot ${12 * k} \\cdot ${paren(2 * c)} = ${4 * d2}$, so the bend changes sign ${d2 > 0 ? 'twice' : 'nowhere'}.`, d1 < 0 && d2 > 0 ? 'So one side of the bowl has a dent, but it is not deep enough to make a second bottom.' : d1 > 0 ? 'Between two bottoms there must be a top, and between a bottom and a top the bend has to change.' : 'The curve is one bowl, bent upwards everywhere.']);
};

// ---------- 16: faster and slower
const TALES = [
  ['the price of a flat, in thousand pounds,', 'rises', 'falls', [90, 700]], ['the number of ill people in a town', 'rises', 'falls', [40, 900]], ['the height of a drone above the ground, in metres,', 'grows', 'shrinks', [10, 120]], ['the water in a lake, in million m³,', 'rises', 'falls', [20, 400]],
  ['the debt of a club, in pounds,', 'grows', 'shrinks', [200, 9000]], ['the temperature of an oven, in °C,', 'climbs', 'drops', [60, 250]], ['the number of readers of a paper, in thousands,', 'grows', 'shrinks', [15, 300]], ['the load on a server, in percent,', 'climbs', 'drops', [15, 85]],
];
const wordsToSigns = (r) => {
  const [f, up, down, v] = pick(r, TALES), a = pick(r, [1, -1]), b = pick(r, [1, -1]), n = int(r, ...v), t = int(r, 2, 30), s = (x) => (x > 0 ? '>' : '<'), quick = a === b, how = pick(r, quick ? ['faster and faster', 'more quickly from day to day'] : ['more and more slowly', 'but by less from day to day', 'but the pace is easing off']);
  const say = (x, y) => `$f' ${s(x)} 0$ and $f'' ${s(y)} 0$`;
  return pickQ(r, `$f(t)$ is ${f} after $t$ days. On day ${t} it is ${n}, and it still ${a > 0 ? up : down}, ${how}. What are the signs then?`, say(a, b), [say(a, -b), say(-a, b), say(-a, -b)], [
    `It ${a > 0 ? up : down}, so $f'$ is ${a > 0 ? 'positive' : 'negative'}.`, quick ? 'The pace grows in size.' : 'The pace shrinks in size.', a > 0 ? `A positive slope that ${quick ? 'grows is increasing' : 'gets smaller is decreasing'}. So $f'' ${s(b)} 0$.` : `A negative slope that ${quick ? 'grows in size becomes more negative, so it is decreasing' : 'shrinks in size comes closer to 0 from below, so it is increasing'}. So $f'' ${s(b)} 0$.`, "$f''$ says how the slope changes, with its sign. It does not say whether things get larger or smaller."]);
};
const secondFromTable = (r) => {
  const h = pick(r, [1, 2, 5]), n = 6, a = [int(r, 0, 40)]; let v = int(r, 4, 20); for (let i = 1; i < n; i++) { a.push(a[i - 1] + v); v = Math.max(1, v + int(r, -5, 5)); } const j = int(r, 1, n - 2), d2 = (a[j + 1] - 2 * a[j] + a[j - 1]) / (h * h), [l, m] = [a[j] - a[j - 1], a[j + 1] - a[j]];
  return num(`The table gives the distance in metres that a sledge has gone after some seconds. Estimate its acceleration after ${j * h} seconds, in m/s², from the average speeds on the two steps next to it.`, d2, [
    `Average speed on the step before: $\\frac{${l}}{${h}} = ${l / h}$ m/s. On the step after: $\\frac{${m}}{${h}} = ${m / h}$ m/s.`, `These belong to the middles of the two steps. The middles are ${h === 1 ? '1 second' : `${h} seconds`} apart.`, `So the acceleration is about $\\frac{${m / h} - ${paren(l / h)}}{${h}} = ${d2}$ m/s².`, `It is the difference of differences: $\\frac{f(t+h) - 2f(t) + f(t-h)}{h^2}$ with $h = ${h}$.`], { show: { table: { head: ['seconds', 'metres'], rows: a.map((y, i) => [i * h, y]) } } });
};
const slowingTime = (r) => {
  const a = int(r, 1, 8), b = a + 2 * int(r, 1, 6), m = (a + b) / 2, k = int(r, 1, 6), T = b + int(r, 1, 6), v = join(times(k, 't^2'), times(-k * (a + b), 't'), `${k * a * b}`);
  return num(`A toy train on a straight track has the velocity $v(t) = ${v}$ cm/s. For how many seconds between $t = 0$ and $t = ${T}$ is it slowing down?`, a + (b - m), [
    'Slowing down means that the speed $|v|$ falls. That happens when velocity and acceleration have opposite signs.', `$v = ${k === 1 ? '' : k}(t - ${a})(t - ${b})$ is negative between ${a} and ${b}, and positive outside.`, `$v' = ${2 * k}(t - ${m})$ is negative before ${m} and positive after.`, `Opposite signs: from 0 to ${a}, and from ${m} to ${b}. That is $${a} + ${b - m} = ${a + b - m}$ seconds.`, "A negative acceleration alone is not slowing down: when the train runs backwards, it makes it faster."]);
};
const homeAndSlow = (r) => {
  const a = int(r, 1, 8), b = a + 2 * int(r, 1, 6), m = (a + b) / 2, T = b + int(r, 1, 6), k = int(r, 1, 3), s = join(times(k, 't^2'), times(-k * (a + b), 't'), `${k * a * b}`);
  return nums(`A crab runs along a straight line. After $t$ seconds it is at $s(t) = ${s}$ cm, and its hole is at 0. Between $t = 0$ and $t = ${T}$, for how many seconds does it get closer to the hole, and for how many seconds does it slow down?`, [['Closer', a + b - m], ['Slowing', m]], [
    `Its place is $${k === 1 ? '' : k}(t - ${a})(t - ${b})$: on the negative side between ${a} and ${b}, else on the positive side. Its velocity $${2 * k}(t - ${m})$ is negative before ${m}.`, `It gets closer when place and velocity have opposite signs: from 0 to ${a}, and from ${m} to ${b}. That is ${a + b - m} seconds.`, `Its acceleration is always $${2 * k}$, positive. It slows down when the velocity is negative: from 0 to ${m}.`, "Closer compares $s$ with $s'$. Slowing compares $s'$ with $s''$."]);
};
const signPoints = (r) => {
  const A = int(r, 2, 4), w = pick(r, [0.8, 1, 1.2]), p = r() * 6, m = nonzero(r, -2, 2) / 2, f = (x) => A * Math.sin(w * x + p) + m * x, d = (x) => A * w * Math.cos(w * x + p) + m, dd = (x) => -A * w * w * Math.sin(w * x + p), ok = [];
  for (let i = 1; i < 32; i++) { const x = i / 4; if (Math.abs(d(x)) > 0.6 && Math.abs(dd(x)) > 0.9 && dd(x - 0.45) * dd(x) > 0 && dd(x + 0.45) * dd(x) > 0) ok.push(x); } const xs = shuffle(r, ok).slice(0, 5).sort((x, y) => x - y); if (xs.length < 5 || xs.some((x, i) => i && x - xs[i - 1] < 0.8)) return null;
  const a = pick(r, [1, -1]), b = pick(r, [1, -1]), hit = xs.map((x, i) => (d(x) * a > 0 && dd(x) * b > 0 ? 'ABCDE'[i] : '')).join(''); if (!hit || hit.length > 3) return null; const pts = trace(f, 0, 8, 100), lo = Math.min(...pts.map((q) => q[1])), hi = Math.max(...pts.map((q) => q[1]));
  return { kind: 'text', ask: `Five points are marked on the graph of $f$. At which of them is $f' ${a > 0 ? '>' : '<'} 0$ and $f'' ${b > 0 ? '>' : '<'} 0$? Type their letters in alphabetical order.`, answer: hit, hint: 'Letters only, such as BD', steps: [
    `$f' ${a > 0 ? '>' : '<'} 0$: the curve goes ${a > 0 ? 'up' : 'down'} there. That holds at ${xs.map((x, i) => (d(x) * a > 0 ? 'ABCDE'[i] : '')).filter(Boolean).join(', ')}.`, `$f'' ${b > 0 ? '>' : '<'} 0$: the curve bends ${b > 0 ? 'upwards, like a bowl' : 'downwards, like a dome'}. That holds at ${xs.map((x, i) => (dd(x) * b > 0 ? 'ABCDE'[i] : '')).filter(Boolean).join(', ')}.`, `Both: ${hit.split('').join(', ')}.`, 'Here the size of the slope is ' + (a === b ? 'growing' : 'shrinking') + ' from left to right.'],
  show: { plot: { x: [0, 8], y: [Math.floor(lo - 1), Math.ceil(hi + 1)], curves: [pts], points: xs.map((x, i) => [x, round(f(x), 3), 'ABCDE'[i]]) } } };
};
const splitSign = (r) => {
  const a = int(r, -8, 8), b = int(r, -8, 8), k = nonzero(r, -4, 4), m = int(r, 1, 3), n = int(r, 1, 3); if (a === b) return null; const f = (x) => (k * (x - a) ** m) / (x - b) ** n, e = 1e-3, turn = (c) => Math.sign(f(c + e)) - Math.sign(f(c - e)), at = turn(a) > 0 ? 'min' : turn(a) < 0 ? 'max' : 'none', top = `${times(k, '')}${m === 1 ? `(${xm(a)})` : `(${xm(a)})^${m}`}`, bot = n === 1 ? xm(b) : `(${xm(b)})^${n}`;
  const O = { max: `A local maximum at $x = ${a}$ and nothing at $x = ${b}$`, min: `A local minimum at $x = ${a}$ and nothing at $x = ${b}$`, none: `No local maximum and no local minimum`, both: `One of each: a local ${at === 'min' ? 'minimum' : 'maximum'} at $x = ${a}$ and a local ${at === 'min' ? 'maximum' : 'minimum'} at $x = ${b}$` };
  return pickQ(r, `$f$ is defined and smooth for all $x$ except $x = ${b}$. Its slope is $f'(x) = \\frac{${k === 1 || k === -1 ? `${k < 0 ? '-' : ''}${m === 1 ? xm(a) : `(${xm(a)})^${m}`}` : top}}{${bot}}$. Which local extremes does $f$ have?`.replace(`\\frac{-${xm(a)}}`, `\\frac{-(${xm(a)})}`), O[at], Object.entries(O).filter(([q]) => q !== at).map(([, t]) => t), [
    `The slope can change its sign at $${a}$, where it is 0, and at $${b}$, where it does not exist.`, `At $x = ${b}$ the function has no value. So there is no local extreme there, whatever the sign does.`, `At $x = ${a}$ the factor $(${xm(a)})${m > 1 ? `^${m}` : ''}$ ${m % 2 ? 'changes its sign' : 'keeps its sign'}. ${at === 'none' ? 'So $f$ goes on in the same direction.' : `The slope goes from ${at === 'min' ? 'negative to positive' : 'positive to negative'}.`}`, 'A sign chart needs both kinds of places as borders. But only a place where $f$ has a value can carry an extreme.']);
};

// ---------- 17
const howManyTimes = (r) => {
  const L = int(r, -6, 6), M = int(r, -6, 6), lowest = r() < 0.4, H = lowest ? Math.min(L, M) - int(r, 2, 7) : Math.max(L, M) + int(r, 2, 7), a = int(r, -5, 5); if (L === M) return null; const count = (k) => (((k - L) * (k - H) < 0 ? 1 : 0) + ((k - M) * (k - H) < 0 ? 1 : 0)) + (k === H ? 1 : 0), [ka, kb] = [int(r, -13, 13), int(r, -13, 13)]; if (ka === kb || count(ka) === count(kb) || (count(ka) === 0 && r() < 0.6)) return null; const s = lowest ? '<' : '>';
  return nums(`$f$ is defined and differentiable for all $x$. $f'(x) ${s} 0$ for $x < ${a}$ and $f'(x) ${lowest ? '>' : '<'} 0$ for $x > ${a}$. Also $f(${a}) = ${H}$, $f(x) \\to ${L}$ as $x \\to -\\infty$, and $f(x) \\to ${M}$ as $x \\to \\infty$. How many solutions has $f(x) = ${ka}$, and how many has $f(x) = ${kb}$?`, [[`$f(x) = ${ka}$`, count(ka)], [`$f(x) = ${kb}$`, count(kb)]], [
    `From the left $f$ ${lowest ? 'falls' : 'rises'} from ${paren(L)} to ${paren(H)}, and then it ${lowest ? 'rises' : 'falls'} towards ${paren(M)}.`.replace(/(-\d+)/g, '$$$1$$'), `On each side it takes every value strictly between the ends once. It never takes the limits themselves on that side, but $f(${a}) = ${H}$ is taken.`, `So $f(x) = ${ka}$ has ${count(ka)} and $f(x) = ${kb}$ has ${count(kb)} solutions.`, `$${H}$ is the ${lowest ? 'least' : 'greatest'} value. There is no ${lowest ? 'greatest' : 'least'} value: $f$ comes as close as you like to $${lowest ? Math.max(L, M) : Math.min(L, M)}$ and never gets there.`]);
};
const boxForMoney = (r) => {
  const p = int(r, 2, 40), q = int(r, 2, 25), x = int(r, 1, 6), C = 3 * p * x * x, h = (p * x) / (2 * q); if (!clean(p * x, 2 * q) || h > 12 || h < 0.2) return null;
  return nums(`An open tank has a square base. The base costs ${p} pounds per m² and the sides cost ${q} pounds per m². You have ${C} pounds. For the greatest volume, how long is a side of the base and how high is the tank, in m?`, [['Side', x], ['Height', h]], [
    `With the side $x$ and the height $h$ the cost is $${p === 1 ? '' : p}x^2 + ${4 * q}xh = ${C}$. So $h = \\frac{${C} - ${p === 1 ? '' : p}x^2}{${4 * q}x}$.`, `The volume is $x^2h = \\frac{1}{${4 * q}}(${C}x - ${p === 1 ? '' : p}x^3)$.`, `Its slope is 0 where $${C} = ${3 * p}x^2$, so $x = ${x}$. Before that the volume grows and after it falls.`, `$h = \\frac{${C} - ${p * x * x}}{${4 * q * x}} = ${h}$ m.`, `One third of the money goes into the base, whatever the prices are.`]);
};
const posterMargins = (r) => {
  const a = int(r, 1, 8), b = int(r, 1, 8), k = int(r, 2, 24), x = 2 * a * k, y = 2 * b * k, A = x * y;
  return nums(`A page holds ${A} cm² of print in one rectangle. It has margins of ${a} cm on the left and right, and of ${b} cm at the top and bottom. The whole page is to be as small as possible. How wide and how high is the printed part, in cm?`, [['Width', x], ['Height', y]], [
    `With the width $x$ the height of the print is $\\frac{${A}}{x}$. The page is $(x + ${2 * a})\\left(\\frac{${A}}{x} + ${2 * b}\\right)$.`, `Multiplied out: $${A + 4 * a * b} + ${2 * b}x + \\frac{${2 * a * A}}{x}$.`, `The slope $${2 * b} - \\frac{${2 * a * A}}{x^2}$ is 0 at $x^2 = ${(a * A) / b}$, so $x = ${x}$. Before it the page shrinks, after it grows.`, `The height is $\\frac{${A}}{${x}} = ${y}$ cm. Print and margins have the same proportions: $${x} : ${y} = ${a} : ${b}$.`]);
};
const bentTrough = (r) => {
  const [p, q] = pick(r, [[1, 2], [1, 3], [1, 4], [2, 5], [3, 5], [1, 5], [2, 7], [3, 7], [3, 8], [3, 10], [2, 9], [4, 9], [1, 6], [1, 7], [1, 8], [1, 10], [2, 3], [2, 11], [3, 11], [4, 7], [4, 11], [5, 8], [5, 9], [5, 12]]), k = int(r, 1, 200), s = k * p * q, b = k * (q * q - 2 * p * p);
  if (s > 1500 || b > 3000) return null;
  return ratio(`A metal strip is bent into a gutter with a flat bottom ${b} mm wide and two sides of ${s} mm. Both sides lean outwards and make the angle $\\theta$ with the ground. For which value of $\\cos\\theta$ does the gutter hold the most?`, p, q, [
    `The cross-section is ${b} mm wide below and $${b} + 2 \\cdot ${s}\\cos\\theta$ above. It is $${s}\\sin\\theta$ high.`, `Its area is $${s}\\sin\\theta\\,(${b} + ${s}\\cos\\theta)$.`, `The slope is 0 where $${b}\\cos\\theta + ${s}(\\cos^2\\theta - \\sin^2\\theta) = 0$. With $c = \\cos\\theta$ that is $${2 * s}c^2 + ${b}c - ${s} = 0$.`, `The positive solution is $c = ${fr(p, q)}$. At both ends, flat and upright, the area is smaller.`, 'When bottom and sides are equal, $c = \\frac12$: three sides of half a hexagon.']);
};

// ---------- 18: limits from slopes
const fromTangents = (r) => {
  const a = nonzero(r, -9, 9), m = nonzero(r, -9, 9), k = nonzero(r, -9, 9), [p, q] = r() < 0.4 ? [nonzero(r, -9, 9), nonzero(r, -9, 9)] : [0, 0], line = (s, y) => join(times(s, 'x'), y - s * a ? `${y - s * a}` : ''), zero = !p;
  if (!zero && (m === k || p * k === q * m)) return null;
  return ratio(`At $x = ${a}$ the graph of $f$ has the tangent line $y = ${line(m, p)}$, and the graph of $g$ has the tangent line $y = ${line(k, q)}$. Find $\\lim_{x \\to ${a}} \\frac{f(x)}{g(x)}$.`, zero ? m : p, zero ? k : q, [
    `A tangent line gives the height and the slope at $${a}$. So $f(${a}) = ${p}$ with $f'(${a}) = ${m}$, and $g(${a}) = ${q}$ with $g'(${a}) = ${k}$.`, zero ? 'Both heights are 0. So the values at the point say nothing, and the slopes decide: close to the point each function is as good as its line.' : 'The heights are not 0. Both functions are continuous, so the limit is just the ratio of the heights. The slopes are not needed.', `The limit is $${fr(zero ? m : p, zero ? k : q)}$.`]);
};
const secondSlopes = (r) => {
  const a = int(r, -9, 9), t = int(r, 0, 2), [f0, g0] = [0, 0], [f1, g1] = t === 1 ? [nonzero(r, -9, 9), nonzero(r, -9, 9)] : [0, 0], [f2, g2] = [nonzero(r, -9, 9), nonzero(r, -9, 9)], [F0, G0] = t === 2 ? [nonzero(r, -9, 9), nonzero(r, -9, 9)] : [f0, g0], [n, d] = t === 0 ? [f2, g2] : t === 1 ? [f1, g1] : [F0, G0]; if (n * 1 === f2 && d === g2 && t) return null;
  return { ...ratio(`$f$ and $g$ have continuous second derivatives. The table gives their values at $x = ${a}$. Find $\\lim_{x \\to ${a}} \\frac{f(x)}{g(x)}$.`, n, d, [
    t === 2 ? `The values are not 0. So the limit is $\\frac{f(${a})}{g(${a})}$, and no rule is needed.` : `Both values are 0, so the slopes are asked next.`, t === 0 ? `The slopes are both 0 too. L'Hôpital's rule applies again, to $\\frac{f'}{g'}$, and leads to $\\frac{f''}{g''}$.` : t === 1 ? 'The slopes are not 0, so the rule stops here. To go on to the second derivatives would be wrong.' : 'The rule is only for the case in which both tend to 0, or both to $\\pm\\infty$.', `The limit is $${fr(n, d)}$.`, 'Go down the table until a line does not hold two zeros. That line decides.']), show: { table: { head: ['', '$f$', '$g$'], rows: [['value', F0, G0], ['first derivative', t === 2 ? nonzero(r, -9, 9) : f1, t === 2 ? nonzero(r, -9, 9) : g1], ['second derivative', f2, g2]] } } };
};

export default [
  { n: 13, rungs: { 'rates-in-shapes': [[1400, 90, troughFilling], [1450, 100, conePlusInflow], [1550, 90, ropeAndBoat], [1750, 130, slopingPool]] } },
  { n: 14, rungs: { 'how-wrong-is-the-line': [[1300, 60, lineKnown]] } },
  { n: 16, skills: [
    { id: 'families-of-curves', name: 'What the letters in a formula do', lesson: '16.1', rungs: [
      [1350, 90, twoBumps], [1450, 90, waveFit], [1500, 90, surge], [1550, 90, quarticCount], [1600, 100, bellWalls], [1650, 110, fillUp], [1700, 110, noBumps], [1800, 130, settling],
    ] },
    { id: 'speeding-or-slowing', name: 'Speeding up or slowing down', lesson: '16.2', rungs: [
      [1100, 40, wordsToSigns], [1350, 60, secondFromTable], [1450, 60, signPoints], [1550, 90, slowingTime], [1700, 120, homeAndSlow],
    ] },
  ], rungs: { 'slope-signs': [[1450, 70, splitSign]] } },
  { n: 17, rungs: { 'does-a-best-exist': [[1600, 100, howManyTimes]], 'best-shape': [[1600, 120, posterMargins], [1650, 130, boxForMoney], [1950, 180, bentTrough]] } },
  { n: 18, rungs: { 'lhopital-ratios': [[1250, 50, fromTangents], [1450, 60, secondSlopes]] } },
];
