// Six skills for lessons that could be opened only from their chapter page: the disc as strips, the extra r, fading areas,
// hanging chains, the same terms in another order, and one rim with many surfaces.
import { fr, gcd, int, nonzero, nums, off, pick, ratio, sample, term } from './lib.js';
import { join, orderQ, paren, pickQ, times } from './dk.js';

const num = (ask, answer, steps, more) => ({ kind: 'num', ask, answer: Math.round(answer * 1e9) / 1e9, steps, ...more });
/** Right triangles with whole sides: two short sides and the long one, no common factor. */
const TRI = []; for (let m = 2; m <= 9; m++) for (let n = 1; n < m; n++) if ((m - n) % 2 && gcd(m, n) === 1) { const a = m * m - n * n, b = 2 * m * n, h = m * m + n * n; if (h <= 97) TRI.push([a, b, h], [b, a, h]); }
const V = (...c) => `(${c.join(',\\ ')})`;

// ---------- Chapter 1: a disc as a stack of strips
const keptStrips = (r) => {
  const a = int(r, 1, 60), b = a + int(r, 1, 40), K = b * b - a * a;
  return num(`Unroll the rings of a disc into thin upright strips and stand them in order of radius. The strip from the ring of radius $r$ is $2\\pi r$ cm long. Keep only the strips from $r = ${a}$ to $r = ${b}$ cm. They cover an area of $K\\pi$ cm². Find $K$.`, K, [
    `The strips fill a trapezium. It is $${b} - ${a} = ${b - a}$ cm wide, and its two upright sides are $${2 * a}\\pi$ and $${2 * b}\\pi$ cm.`, `Width times the average of the two sides: $${b - a} \\cdot ${a + b}\\pi = ${K}\\pi$ cm².`, `Rolled up again, these strips are the ring between the circles of radius ${a} and ${b}. So its area is $\\pi(${b}^2 - ${a}^2)$.`]);
};
const sliceByCrust = (r) => {
  const R = int(r, 2, 60), L = int(r, 1, 6 * R), back = r() < 0.4, A = (R * L) / 2;
  return num(back ? `A slice of a round cake has straight sides of ${R} cm. Seen from above it covers ${A} cm². How long is its curved edge, in cm?` : `A slice of a round cake has straight sides of ${R} cm and a curved edge of ${L} cm. What area does it cover, seen from above, in cm²?`, back ? L : A, [
    'Cut the slice into thin arcs, one behind the other, and straighten them.', `Their lengths grow evenly from 0 at the tip to the curved edge at ${R} cm. Stood side by side they fill a triangle.`, back ? `So $\\frac12 \\cdot ${R} \\cdot L = ${A}$, which gives $L = ${L}$ cm.` : `Its area is $\\frac12 \\cdot ${R} \\cdot ${L} = ${A}$ cm².`, 'For the whole cake the curved edge is $2\\pi R$, and the same triangle gives $\\pi R^2$.']);
};
const paperRoll = (r) => {
  const [t, k] = pick(r, [[0.1, 10], [0.2, 5], [0.25, 4], [0.4, 2.5], [0.5, 2], [1, 1], [2, 0.5]]), a = int(r, 1, 15), b = a + int(r, 1, 30), D = b * b - a * a, K = Math.round(D * k * 10) / 100, back = r() < 0.4;
  return num(`${back ? 'A band' : `A band ${t} mm thick`} is wound tightly round a tube of radius ${a} cm until the roll has a radius of ${b} cm. ${back ? `The band is $${K}\\pi$ metres long. How thick is it, in mm?` : 'The band is $K\\pi$ metres long. Find $K$.'}`, back ? t : K, [
    `From the side you see a ring. Its area is $\\pi(${b}^2 - ${a}^2) = ${D}\\pi$ cm².`, 'Unrolled, the same area is a long thin strip: length times thickness.', back ? `The length is $${Math.round(K * 100)}\\pi$ cm. So the thickness is $\\frac{${D}\\pi}{${Math.round(K * 100)}\\pi} = ${t / 10}$ cm, that is ${t} mm.` : `The thickness is ${t / 10} cm. So the length is $\\frac{${D}\\pi}{${t / 10}} = ${Math.round(K * 100)}\\pi$ cm, that is $${K}\\pi$ m.`]);
};
const howManyRings = (r) => {
  const R = int(r, 3, 60), m = int(r, 1, 80), e = m / 10, outer = r() < 0.5, n = Math.floor((10 * R * R) / m) + 1; if (m >= 9 * R * R || m === 10) return null;
  return num(`A disc of radius ${R} cm is cut into $n$ rings of equal width. Each ring is replaced by a straight strip of the same width, as long as the ring's ${outer ? 'outer' : 'inner'} rim. All strips together should be less than $${e}\\pi$ cm² too ${outer ? 'large' : 'small'}. What is the smallest $n$?`, n, [
    `The strips are $\\frac{${R}}{n}$ cm wide, and their lengths go up in equal steps of $2\\pi \\cdot \\frac{${R}}{n}$.`, `The true shape is a triangle. Each strip ${outer ? 'sticks out of' : 'stays below'} its slanted side by a small triangle, half the width times one step.`, `That is $\\frac{${R * R}\\pi}{n^2}$ for each of the $n$ strips, so $\\frac{${R * R}\\pi}{n}$ in all.`, `$\\frac{${R * R}}{n} < ${e}$ needs $n > ${Math.round((R * R * 1e4) / e) / 1e4}$, so $n = ${n}$.`, 'More rings, less error, and no limit to how small it gets. That is why the area is exactly $\\pi R^2$.']);
};
const ringProof = (r) => {
  const a = int(r, 0, 25), b = a + int(r, 1, 30);
  return orderQ(`${a ? `The ring between two circles of radius ${a} and ${b} about the same point` : `A disc of radius ${b}`} has the area $${b * b - a * a}\\pi$.`, [
    `Cut the ${a ? 'ring' : 'disc'} into $n$ thin rings, each $w = \\frac{${b - a}}{n}$ wide.`, 'The thin ring from $r$ to $r + w$ covers more than a straight strip of width $w$ and length $2\\pi r$, and less than one of length $2\\pi(r + w)$.', `Stand the strips up at their places from $r = ${a}$ to $r = ${b}$. The short ones stay under the line of height $2\\pi r$, and the long ones cover all that is under it.`, `So the ${a ? 'ring' : 'disc'} and the region under this line both lie between the same two totals.`, `The two totals differ by $2\\pi w \\cdot w$ for each thin ring, so by $${2 * (b - a)}\\pi w$ in all. That tends to 0 as $n$ grows, so the two areas are equal.`, `The region under the line is ${a ? 'a trapezium' : 'a triangle'} with the area $${b - a} \\cdot \\frac{${2 * a}\\pi + ${2 * b}\\pi}{2} = ${b * b - a * a}\\pi$.`], [
    'Every thin ring is a little off from a straight strip, whichever length you use. The proof never says that they are equal.', 'It says that both areas are caught between two totals that come as close together as you like. That leaves no room for a difference.']);
};

// ---------- Chapter 34: the extra r
const twoTiles = (r) => {
  const d = int(r, 1, 9), a = int(r, 0, 30), b = a + int(r, 1, 40), deg = pick(r, [1, 2, 3, 4, 5, 6, 8, 9, 10, 12, 15]);
  return ratio(`A disc is cut along circles and along rays from its centre. One tile reaches from ${a} cm to ${a + d} cm from the centre, another from ${b} cm to ${b + d} cm. Both cover the same angle of ${deg}°. How many times as large as the first is the second?`, 2 * b + d, 2 * a + d, [
    'Both are equally deep and cover the same angle. But the second is wider, because its arcs are longer.', 'The area of a tile is its depth times the arc through its middle. That is exact, since the arcs grow evenly.', `The middle arcs lie at ${a + d / 2} and ${b + d / 2} cm. An arc grows with its radius, so the areas are as ${b + d / 2} to ${a + d / 2}.`, `That is $${fr(2 * b + d, 2 * a + d)}$. The extra $r$ in $r\\,dr\\,d\\theta$ is there for this.`]);
};
const missingShare = (r) => {
  const a = int(r, 1, 80), d = int(r, 1, 20), inner = r() < 0.5;
  return ratio(`A tile of a disc reaches from ${a} mm to ${a + d} mm from the centre and covers a small angle $d\\theta$. Its area is estimated by $r\\,dr\\,d\\theta$, with $dr = ${d}$ and with $r = ${inner ? a : a + d}$ at its ${inner ? 'inner' : 'outer'} edge. By what share of the true area is the estimate too ${inner ? 'small' : 'large'}?`, d, 2 * a + d, [
    `The true area is $\\frac12(${a + d}^2 - ${a}^2)\\,d\\theta = ${((a + d) ** 2 - a * a) / 2}\\,d\\theta$.`, `The estimate is $${inner ? a : a + d} \\cdot ${d}\\,d\\theta = ${(inner ? a : a + d) * d}\\,d\\theta$. It is off by $${(d * d) / 2}\\,d\\theta$.`, `As a share of the true area that is $\\frac{${(d * d) / 2}}{${((a + d) ** 2 - a * a) / 2}} = ${fr(d, 2 * a + d)}$.`, 'The error holds $dr$ twice. So with thinner tiles its share goes to 0, and in the integral it does not matter which edge you take.']);
};
const dartInRing = (r) => {
  const R = int(r, 5, 40), a = int(r, 0, R - 2), b = int(r, a + 1, R - (a ? 0 : 1));
  return ratio(`Darts hit a round board of radius ${R} cm, spread evenly over its area. What is the chance that a dart that hits the board lands ${a ? `between ${a} and ${b} cm from` : `less than ${b} cm from`} the centre?`, b * b - a * a, R * R, [
    'Evenly over the area means: the chance of a region is its share of the area.', `A thin ring at the distance $r$ has the area $2\\pi r\\,dr$. So its chance is $\\frac{2\\pi r\\,dr}{\\pi \\cdot ${R}^2} = \\frac{2r}{${R * R}}\\,dr$. It grows with $r$.`, `$\\int_{${a}}^{${b}} \\frac{2r}{${R * R}}\\,dr = \\frac{${b}^2 - ${a}^2}{${R * R}} = ${fr(b * b - a * a, R * R)}$.`, `It is not $\\frac{${b - a}}{${R}}$. Rings of equal width are not equally large.`]);
};
const averageDistance = (r) => {
  const b = int(r, 2, 120), a = r() < 0.1 ? 0 : int(r, 0, b - 1), n = 2 * (a * a + a * b + b * b), d = 3 * (a + b);
  return ratio(`Seeds are spread evenly over ${a ? `the ring-shaped bed between ${a} m and ${b} m from a tap` : `a round bed of radius ${b} m, with a tap at its centre`}. How far from the tap is a seed on average, in metres?`, n, d, [
    'Take the seeds ring by ring. The ring at the distance $r$ holds a share of the seeds that grows with its area $2\\pi r\\,dr$.', `All distances added up: $\\int_{${a}}^{${b}} r \\cdot 2\\pi r\\,dr = \\frac{2\\pi}{3}(${b}^3 - ${a}^3)$. The area is $\\pi(${b}^2 - ${a}^2)$.`, `Divide: $\\frac{2(${b}^3 - ${a}^3)}{3(${b}^2 - ${a}^2)} = ${fr(n, d)}$.`, `That is more than the middle distance ${(a + b) / 2}, because the outer rings hold more.`]);
};
const crowdedCentre = (r) => {
  const a = int(r, 1, 60), b = a + int(r, 1, 60), R = b + int(r, 0, 30), what = r() < 0.5;
  return ratio(`A program throws points at a disc of radius ${R}. It picks the angle evenly, and the distance from the centre evenly between 0 and ${R}. ${what ? `How many times as densely do the points lie at the distance ${a} as at the distance ${b}?` : `Give the density of the points at the distance ${b}, divided by that at the distance ${a}.`}`, what ? b : a, what ? a : b, [
    'Rings of equal width $dr$ get equally many points, because the distance is picked evenly.', 'But the area of a ring is $2\\pi r\\,dr$. The same number of points is spread over more ground further out.', 'So the density is proportional to $\\frac1r$. The points crowd round the centre.', what ? `$\\frac{1}{${a}}$ divided by $\\frac{1}{${b}}$ is $${fr(b, a)}$.` : `$\\frac{1}{${b}}$ divided by $\\frac{1}{${a}}$ is $${fr(a, b)}$.`, `For an even spread larger distances must come up more often, in proportion to $r$. $${R}\\sqrt u$ does it, with $u$ picked evenly between 0 and 1.`]);
};
const polarProof = (r) => {
  const a = int(r, 0, 6), b = a + int(r, 1, 7), k = int(r, 1, 9), [f, g] = pick(r, [[term(k, 'x^2'), term(k, 'r^2\\cos^2\\theta')], [term(k, 'y^2'), term(k, 'r^2\\sin^2\\theta')], [term(k, '(x^2 + y^2)'), term(k, 'r^2')], [`e^{-${term(k, '(x^2 + y^2)')}}`, `e^{-${term(k, 'r^2')}}`], [`(x + ${k})`, `(r\\cos\\theta + ${k})`], [`(y + ${k})`, `(r\\sin\\theta + ${k})`]]);
  return orderQ(`Let $D$ be ${a ? `the ring between the circles of radius ${a} and ${b}` : `the disc of radius ${b}`} about the origin. Then $\\iint_D ${f}\\,dA = \\int_0^{2\\pi}\\int_{${a}}^{${b}} ${g} \\cdot r\\,dr\\,d\\theta$.`, [
    'Cut $D$ along circles and rays into tiles. Each reaches from some $r$ to $r + \\Delta r$ and covers an angle $\\Delta\\theta$.', 'The full ring from $r$ to $r + \\Delta r$ has the area $\\pi(r + \\Delta r)^2 - \\pi r^2$. A tile is the share $\\frac{\\Delta\\theta}{2\\pi}$ of it.', 'Work this out: the area of a tile is exactly $r^*\\,\\Delta r\\,\\Delta\\theta$, where $r^* = r + \\frac{\\Delta r}{2}$ is its middle radius.', `At the middle of the tile, at the radius $r^*$, take the value of $${g}$. Times the area of the tile it gives one term of a sum.`, 'All these terms added up are a sum for the integral over $D$. They are also a Riemann sum over a rectangle in the plane of $r$ and $\\theta$, for the function with the extra factor $r$.', 'Let the tiles shrink. The same sum tends to both sides of the claim, so they are equal.'], [
    'The extra $r$ is no trick. It comes from the area of the tile, and it would be there for every function.', 'The function is continuous. That is why the sums have limits, and why any point of a tile would do.']);
};

// ---------- Chapter 25: fading areas
const sumOfSignals = (r) => {
  const A = nonzero(r, -9, 9), B = nonzero(r, -9, 9), a = nonzero(r, -6, 6), s = Math.max(0, a) + int(r, 1, 8), n = A * (s - a) + B * s, d = s * (s - a); if (!n) return null;
  return ratio(`For a signal $f(t)$ let $F(s) = \\int_0^{\\infty} f(t)e^{-st}\\,dt$. Take $f(t) = ${join(`${A}`, term(B, `e^{${term(a, 't')}}`))}$. What is $F(${s})$?`, n, d, [
    'The area of a sum is the sum of the areas. So take the two parts one by one.', `A constant 1 gives $\\int_0^{\\infty} e^{-st}\\,dt = \\frac1s$. At $s = ${s}$ the first part is $${fr(A, s)}$.`, `$e^{${term(a, 't')}}$ times $e^{-${s}t}$ is $e^{-${term(s - a, 't')}}$, with the area $${fr(1, s - a)}$. So the second part is $${fr(B, s - a)}$.`, `Together $${fr(n, d)}$.`]);
};
const whereItStarts = (r) => {
  const e = sample(r, [-9, -8, -7, -6, -5, -4, -3, -2, -1, 1, 2, 3, 4, 5, 6, 7, 8, 9], 3), k = [0, 1, 2].map(() => nonzero(r, -9, 9)), i = int(r, 0, 3), w = int(r, 2, 9);
  const third = [[`${k[2]}`, 0], [term(k[2], `\\sin ${w}t`), 0], [term(k[2], `t^${int(r, 2, 6)}`), 0], [term(k[2], `t\\,e^{${term(e[2], 't')}}`), e[2]]][i], c = Math.max(e[0], e[1], third[1]);
  return num(`For the signal $f(t) = ${join(term(k[0], `e^{${term(e[0], 't')}}`), third[0], term(k[1], `e^{${term(e[1], 't')}}`))}$ the area $\\int_0^{\\infty} f(t)e^{-st}\\,dt$ is a number for every $s$ above some $c$, and for no $s$ below it. Find $c$.`, c, [
    'The factor $e^{-st}$ has to beat every part of the signal, so it has to beat the one that grows fastest or fades most slowly.', `The exponentials have the rates $${e[0]}$${i === 3 ? `, $${e[2]}$` : ''} and $${e[1]}$. ${['The constant has the rate 0.', 'A sine neither grows nor fades: its rate is 0.', 'A power of $t$ grows, but any fading exponential beats it. So its rate counts as 0.', 'The factor $t$ in front changes nothing: any fading exponential beats it.'][i]}`, `The largest rate is $${c}$. For $s > ${c}$ every part fades. For a smaller $s$ this part grows, and the area has no end.`]);
};
const areaUnderSlope = (r) => {
  const s = int(r, 2, 9), p = nonzero(r, -12, 12), F = int(r, -20, 40) / 4, two = r() < 0.4, v = nonzero(r, -9, 9), K = two ? s * s * F - s * p - v : s * F - p;
  return num(`A signal $f$ ${two ? "and its slope $f'$ stay" : 'stays'} bounded. It starts at $f(0) = ${p}$${two ? ` with the slope $f'(0) = ${v}$` : ''}, and $\\int_0^{\\infty} f(t)e^{-${s}t}\\,dt = ${F}$. Find $\\int_0^{\\infty} f'${two ? "'" : ''}(t)e^{-${s}t}\\,dt$.`, K, [
    `By parts: $\\int_0^{\\infty} f'(t)e^{-${s}t}\\,dt = \\left[f(t)e^{-${s}t}\\right]_0^{\\infty} + ${s}\\int_0^{\\infty} f(t)e^{-${s}t}\\,dt$.`, `Far out the bracket is 0, because $f$ stays bounded. At 0 it is $f(0)$, and that is taken away.`, `So the area for $f'$ is $${s} \\cdot ${paren(F)} - ${paren(p)} = ${s * F - p}$.`, ...(two ? [`Once more, now from $f'$ to $f''$: $${s} \\cdot ${paren(s * F - p)} - ${paren(v)} = ${K}$.`] : []), `Taking the slope has become multiplying by ${s} and taking away the start.`]);
};
const lawToArea = (r) => {
  const a = int(r, 1, 9), b = nonzero(r, -12, 12), c = int(r, -9, 9), s = int(r, 1, 9), n = c * s + b, d = s * (s + a); if (!n) return null;
  return ratio(`A signal obeys $y' + ${times(a, 'y')} = ${b}$ and starts at $y(0) = ${c}$. Without solving for $y(t)$, find $Y(${s}) = \\int_0^{\\infty} y(t)e^{-${term(s, 't')}}\\,dt$.`, n, d, [
    "Multiply the law by $e^{-st}$ and take the area of every part. The slope $y'$ gives $sY(s) - y(0)$.", `The constant ${b} gives $\\frac{${b}}{s}$. So $sY - ${paren(c)} + ${times(a, 'Y')} = \\frac{${b}}{s}$.`.replace('The constant -', 'The constant −'), `At $s = ${s}$ this is $${s + a}\\,Y = ${paren(c)} + ${fr(b, s)} = ${fr(n, s)}$.`, `So $Y(${s}) = ${fr(n, d)}$. A law with a slope in it has become plain algebra.`]);
};
const readBack = (r) => {
  const a = nonzero(r, -9, 9), b = nonzero(r, -9, 9), A = nonzero(r, -12, 12), B = nonzero(r, -12, 12); if (a === b) return null; const p = A + B, q = A * b + B * a; if (!p && !q) return null;
  const top = join(term(p, 's'), term(q)), E = (z) => `e^{${term(-z, 't')}}`;
  return nums(`$F(s) = \\int_0^{\\infty} f(t)e^{-st}\\,dt$ is $\\frac{${top}}{${off(-a, 's')}${off(-b, 's')}}$ for all large $s$. Which signal is that? Write it as $f(t) = A${E(a)} + B${E(b)}$ and find $A$ and $B$.`, [['$A$', A], ['$B$', B]], [
    `The signal $${E(a)}$ has the area $\\frac{1}{${join('s', `${a}`)}}$, and $${E(b)}$ has $\\frac{1}{${join('s', `${b}`)}}$.`, `So split the fraction: $\\frac{${top}}{${off(-a, 's')}${off(-b, 's')}} = \\frac{A}{${join('s', `${a}`)}} + \\frac{B}{${join('s', `${b}`)}}$.`, `Multiply by $${join('s', `${a}`)}$ and put $s = ${-a}$: $A = \\frac{${p * -a + q}}{${b - a}} = ${A}$.`, `In the same way $s = ${-b}$ gives $B = \\frac{${p * -b + q}}{${a - b}} = ${B}$.`, `A check: the start $f(0) = A + B = ${p}$ is the number in front of $s$ on top.`]);
};
const timesT = (r) => {
  const k = int(r, 1, 20), m = int(r, 1, 30), s = int(r, 1, 6), cos = r() < 0.5, D = s * s + m, n = cos ? k * (s * s - m) : 2 * k * s, d = D * D; if (!n || d / gcd(n, d) > 1500) return null;
  const top = cos ? term(k, 's') : `${k}`;
  return ratio(`A bounded signal $f$ has $\\int_0^{\\infty} f(t)e^{-st}\\,dt = \\frac{${top}}{s^2 + ${m}}$ for all $s > 0$. Find $\\int_0^{\\infty} t\\,f(t)e^{-${term(s, 't')}}\\,dt$.`, n, d, [
    'Call the first area $F(s)$ and differentiate it by $s$. On the left only $e^{-st}$ holds an $s$, and its derivative is $-t\\,e^{-st}$.', `So $\\int_0^{\\infty} t\\,f(t)e^{-st}\\,dt = -F'(s)$. The derivative may go inside, because the fading keeps the tails small.`, cos ? `$-F'(s) = -\\frac{${k}(s^2 + ${m}) - ${term(k, 's')} \\cdot 2s}{(s^2 + ${m})^2} = \\frac{${k}(s^2 - ${m})}{(s^2 + ${m})^2}$.` : `$-F'(s) = \\frac{${k} \\cdot 2s}{(s^2 + ${m})^2}$.`, `At $s = ${s}$ that is $${fr(n, d)}$.`]);
};
const slopeProof = (r) => {
  const a = int(r, 0, 12), M = int(r, 2, 40), p = nonzero(r, -M, M), bound = a ? `${M}e^{${term(a, 't')}}` : `${M}`;
  return orderQ(`Let $f$ have a continuous derivative, with $f(0) = ${p}$ and $|f(t)| \\le ${bound}$ for all $t \\ge 0$. Let $F(s) = \\int_0^{\\infty} f(t)e^{-st}\\,dt$. Then $\\int_0^{\\infty} f'(t)e^{-st}\\,dt = sF(s) ${p < 0 ? '+' : '-'} ${Math.abs(p)}$ for every $s > ${a}$.`, [
    "Stop at a wall $T$ and integrate by parts: $\\int_0^T f'(t)e^{-st}\\,dt = \\left[f(t)e^{-st}\\right]_0^T + s\\int_0^T f(t)e^{-st}\\,dt$.", `At its lower end $t = 0$ the bracket has the value $f(0) = ${p}$, whatever $T$ is.`, `At its upper end its size is $|f(T)|e^{-sT} \\le ${a ? `${M}e^{-(s - ${a})T}` : `${M}e^{-sT}`}$.`, `As $s > ${a}$, this bound tends to 0 when $T \\to \\infty$. So the upper end drops out.`, `So the bracket tends to $${-p}$, and the last integral tends to $F(s)$. The left side has a limit too, and it is the one claimed.`], [
    'It is only integration by parts. The bound on $f$ is there to kill the far end.', 'Taking a slope has become multiplying by $s$. That is what makes this area useful for differential equations.']);
};

// ---------- Chapter 26: chains and bridges
const chainSlope = (r) => {
  const w = int(r, 2, 40), H = 5 * int(r, 4, 120), s = int(r, 1, 30);
  return ratio(`A chain weighs ${w} N per metre and hangs between two posts. At its lowest point it is pulled sideways with ${H} N. What is its slope at the point you reach by following it ${s} m upwards from there?`, w * s, H, [
    `Take the piece in between. It weighs $${w} \\cdot ${s} = ${w * s}$ N.`, `It hangs still. So the pull at its upper end carries this weight and also balances the ${H} N at its lower end.`, 'That pull points along the chain. So the slope of the chain is its upward part divided by its sideways part.', `The slope is $\\frac{${w * s}}{${H}} = ${fr(w * s, H)}$.`]);
};
const chainPull = (r) => {
  const [a, b, h] = pick(r, TRI), m = int(r, 1, 6), w = int(r, 2, 30), s = b * m, H = a * m * w, T = h * m * w, back = r() < 0.5;
  return num(`A chain weighs ${w} N per metre. A piece of it ${s} m long runs from the lowest point up to a post. ${back ? `The post feels a pull of ${T} N along the chain. How strong is the pull at the lowest point, in N?` : `At the lowest point the pull is ${H} N. How strongly does the chain pull at the post, along itself, in N?`}`, back ? H : T, [
    `The piece weighs $${w} \\cdot ${s} = ${w * s}$ N. Three forces act on it: this weight, the level pull at the bottom, and the pull at the post.`, 'They balance. So they form a triangle, with a right angle between the weight and the level pull.', back ? `$\\sqrt{${T}^2 - ${w * s}^2} = ${H}$ N.` : `$\\sqrt{${H}^2 + ${w * s}^2} = ${T}$ N.`, 'The level part of the pull is the same all along the chain. Only the upward part grows, so the pull is largest at the posts.']);
};
const bridgeCable = (r) => {
  const w = int(r, 2, 60), H = 10 * int(r, 5, 200), x = 5 * int(r, 2, 40), n = w * x * x, d = 2 * H; if (n / d > 300 || n / d < 1 || d / gcd(n, d) > 40) return null;
  return ratio(`The road of a hanging bridge weighs ${w} kN per metre and is carried by one light cable. At its lowest point the cable is pulled sideways with ${H} kN. How many metres above its lowest point is the cable ${x} m further along the road?`, n, d, [
    `Now the load is the road, and it is spread evenly along the ground, not along the cable. Over $x$ metres it weighs $${w}x$.`, `So the slope of the cable is $\\frac{${w}x}{${H}}$, and it grows evenly with $x$.`, `Add up the slope: $y = \\int_0^{${x}} \\frac{${w}x}{${H}}\\,dx = \\frac{${w} \\cdot ${x}^2}{2 \\cdot ${H}} = ${fr(n, d)}$ m.`, 'This cable is a parabola. A free chain is not, since its own weight is spread along its length.']);
};
const bendThere = (r) => {
  const [a, b, h] = pick(r, TRI), A = int(r, 2, 60);
  return ratio(`A free chain bends so that at its lowest point its slope grows by $\\frac{1}{${A}}$ per metre of ground. By how much does the slope grow per metre of ground at the place where it is $${fr(b, a)}$?`, h, a * A, [
    `The slope is weight over sideways pull, so it grows by $\\frac{1}{${A}}$ for every metre of chain, everywhere.`, `But where the slope is $${fr(b, a)}$, one metre of ground lies under $\\sqrt{1 + \\left(${fr(b, a)}\\right)^2} = ${fr(h, a)}$ metres of chain.`, `So the slope grows by $${fr(h, a)} \\cdot \\frac{1}{${A}} = ${fr(h, a * A)}$ per metre of ground. In letters: $y'' = \\frac{1}{${A}}\\sqrt{1 + (y')^2}$.`, "On a parabola $y''$ is the same everywhere. So the chain climbs faster than the parabola with the same bend at the bottom."]);
};
const fromTheSag = (r) => {
  const s = int(r, 5, 60), d = int(r, 1, s - 1), w = int(r, 1, 20), n = w * (s * s - d * d), D = 2 * d; if (n / D > 9000) return null;
  return ratio(`A cable ${2 * s} m long hangs between two equally high posts. Its middle is ${d} m lower than its ends. It weighs ${w} N per metre. How strong is the sideways pull at the middle, in N?`, n, D, [
    'Take the curve as $y = a\\cosh\\frac xa$. The length from the middle to $x$ is $s = a\\sinh\\frac xa$, and the sideways pull is $a$ times the weight per metre.', '$\\cosh^2 - \\sinh^2 = 1$ says $y^2 - s^2 = a^2$. There is no $x$ in it.', `At a post $s = ${s}$ and $y = a + ${d}$. So $(a + ${d})^2 = a^2 + ${s * s}$, which gives $a = \\frac{${s * s} - ${d * d}}{${2 * d}} = ${fr(s * s - d * d, 2 * d)}$ m.`, `Times ${w} N per metre: $${fr(n, D)}$ N. The less it sags, the harder it pulls.`]);
};
const fromThePulls = (r) => {
  const [a, b, h] = pick(r, TRI), m = int(r, 1, 6), w = int(r, 2, 25), H = a * m * w, T = h * m * w;
  return nums(`A chain that weighs ${w} N per metre is pulled with ${H} N at its lowest point and with ${T} N at a post. How much higher is the post than the lowest point, and how long is the chain between them, both in metres?`, [['Height', (h - a) * m], ['Length', b * m]], [
    'The pull at any point is the length of $(H,\\ ws)$, where $H$ is the level pull and $ws$ the weight of the chain below.', `So $w^2s^2 = ${T}^2 - ${H}^2 = ${w * b * m}^2$, and the length is $s = \\frac{${w * b * m}}{${w}} = ${b * m}$ m.`, `With $H = wa$ the pull is $w\\sqrt{a^2 + s^2}$. On the chain curve $\\sqrt{a^2 + s^2} = y$, the height over the level that lies $a$ below the lowest point.`, `So the pull grows by ${w} N for every metre of height: $\\frac{${T} - ${H}}{${w}} = ${(h - a) * m}$ m.`, 'If the chain runs over a smooth peg at any point, a free end hanging down to that level holds it in balance.']);
};
const groundUnderChain = (r) => {
  const [a, b, h] = pick(r, TRI), k = int(r, 1, 25), i = int(r, 0, 2), A = a * k, S = b * k, y = (h - a) * k;
  return ratio(`A free chain has the shape $y = ${A}\\cosh\\frac{x}{${A}}$, in metres, with its lowest point at $x = 0$. A post stands ${[`where the chain has gone ${S} m along itself`, `where the chain has climbed ${y} m`, `where the slope of the chain is $${fr(b, a)}$`][i]}. The post stands at $x = ${A}\\ln K$. Find $K$.`, h + b, a, [
    `The length is $${A}\\sinh\\frac{x}{${A}}$, the slope is $\\sinh\\frac{x}{${A}}$ and the height over the lowest point is $${A}\\cosh\\frac{x}{${A}} - ${A}$.`, i === 1 ? `So at the post $\\cosh\\frac{x}{${A}} = \\frac{${A + y}}{${A}} = ${fr(h, a)}$. Then $\\sinh\\frac{x}{${A}} = \\sqrt{\\left(${fr(h, a)}\\right)^2 - 1} = ${fr(b, a)}$.` : `So at the post $\\sinh\\frac{x}{${A}} = ${fr(b, a)}$. Then $\\cosh\\frac{x}{${A}} = \\sqrt{1 + \\left(${fr(b, a)}\\right)^2} = ${fr(h, a)}$.`, `Add the two. The parts with the minus sign cancel: $\\cosh u + \\sinh u = e^u$.`, `So $e^{x/${A}} = ${fr(h, a)} + ${fr(b, a)} = ${fr(h + b, a)}$, and that is $K$.`]);
};
const chainProof = (r) => {
  const w = int(r, 2, 40), a = int(r, 2, 40), H = w * a;
  return orderQ(`A chain weighs ${w} N per metre and hangs still. At its lowest point, at $x = 0$, the pull is ${H} N. Then its shape is $y = ${a}\\cosh\\frac{x}{${a}} + c$ for some constant $c$.`, [
    `Look at the piece from the lowest point to a point at $x > 0$, and let $s$ be its length. It hangs still, so the pull at $x$ has the level part ${H} and the upward part $${w}s$.`, `The pull points along the chain. So the slope there is $v = \\frac{${w}s}{${H}} = \\frac{s}{${a}}$.`, `A step $dx$ makes the piece longer by $\\sqrt{1 + v^2}\\,dx$. So $v' = \\frac{1}{${a}}\\sqrt{1 + v^2}$.`, `Separate the variables and start from $v = 0$ at $x = 0$. The solution is $v = \\sinh\\frac{x}{${a}}$.`, `Integrate this slope once more. The height is $${a}\\cosh\\frac{x}{${a}}$ plus a constant, and to the left of $x = 0$ it is the same by symmetry.`], [
    'The physics is all in the first line. After that it is only calculus.', `The number ${a} is the pull at the bottom divided by the weight per metre: ${a} m of this chain weigh as much as that pull.`]);
};

// ---------- Chapter 29: the same terms in another order
const ODD = Array.from({ length: 12 }, (_, i) => { let s = 0; for (let j = 0; j <= i; j++) s += 1 / (2 * j + 1); return s; });
const twoRuns = (r) => {
  const c = 2 * int(r, 1, 30), T = Math.round(c * (1.05 + 0.6 * r()) * 10) / 10, run = (x) => ODD.findIndex((s) => c * s > x) + 1, n1 = run(T), n2 = run(T + c / 2); if (!n1 || !n2 || ODD.some((s) => Math.abs(c * s - T) < 0.02 || Math.abs(c * s - T - c / 2) < 0.02)) return null;
  const at = (n) => Math.round(c * ODD[n - 1] * 100) / 100, sum = Math.round((at(n1) - c / 2) * 100) / 100;
  return nums(`The terms of $${c}\\left(1 - \\frac12 + \\frac13 - \\frac14 + \\dots\\right)$ are put in a new order, to reach the sum ${T}. Take positive terms until the total is above ${T}, then negative ones until it is below, and so on. How many positive terms come in the first run, and how many in the second? The table has the positive terms added up.`, [['First run', n1], ['Second run', n2 - n1]], [
    `The totals first pass ${T} at ${at(n1)}, after ${n1} positive terms.`, `Then comes the first negative term, $-${c / 2}$. The total drops to ${sum}, which is below ${T} already. So one is enough.`, `Now positive terms again. All of them together must pass $${T} + ${c / 2} = ${Math.round((T + c / 2) * 10) / 10}$, because ${c / 2} has been taken away.`, `That happens after ${n2} of them. So the second run has $${n2} - ${n1} = ${n2 - n1}$.`], { show: { table: { head: ['positive terms', 'added up'], rows: ODD.map((s, i) => [`${i + 1}`, (c * s).toFixed(2)]).slice(0, Math.max(n2 + 1, 10)) } } });
};
const whichCanMove = (r) => {
  const c = () => int(r, 1, 20), T = nonzero(r, -2000, 2000), S =(x) => `$\\sum_{n=1}^{\\infty} ${x}$`, pow = (p, a) => (p === 1 ? join('n', `${a}`) : p === 0.5 ? `\\sqrt{${join('n', `${a}`)}}` : `(${join('n', `${a}`)})^{${p}}`);
  const good = S(`(-1)^n\\frac{${c()}}{${pow(pick(r, [1, 0.5, 0.3, 0.7, 0.9]), c())}}`), wrong = [S(`(-1)^n\\frac{${c()}}{${pow(pick(r, [1.5, 2, 3, 1.1, 2.5]), c())}}`), S(`\\frac{${c()}}{${pow(pick(r, [1, 0.5, 0.8, 0.6]), c())}}`), S(`(-1)^n\\frac{${c()}n}{${join(times(int(r, 2, 9), 'n'), `${c()}`)}}`)];
  return pickQ(r, `The terms of one of these series can be put in another order so that the sum becomes ${T}. Which one is it?`.replace(' -', ' −'), good, wrong, [
    'To reach any target you need three things: positive terms without a finite total, negative ones without a finite total, and terms that tend to 0.', `${good}: the signs alternate and the sizes sink to 0. The power below is not above 1, so neither kind has a finite total. Here every target can be reached.`, 'With a power above 1 both kinds have finite totals. Then every order gives the same sum.', 'With only positive terms every order runs off to infinity.', 'Where the terms do not tend to 0, no order gives a sum at all.']);
};
const neverPassed = (r) => {
  const c = int(r, 1, 40), v = int(r, 2, 9), u = int(r, 1, v - 1), up = r() < 0.6, d = v * v - u * u; if (gcd(u, v) > 1) return null; const n = up ? c * v * v : -c * u * v, q = `\\frac{${u}}{${v}}`;
  return ratio(`The terms of $${c} - ${c} \\cdot ${q} + ${c} \\cdot \\left(${q}\\right)^2 - ${c} \\cdot \\left(${q}\\right)^3 + \\dots$ may be added in any order you like. ${up ? 'Which is the smallest number that no running total can ever exceed?' : 'Which is the largest number that no running total can ever fall below?'}`, n, d, [
    `The ${up ? 'highest' : 'lowest'} totals come from taking only the ${up ? 'positive' : 'negative'} terms first.`, up ? `They are $${c}$, $${c} \\cdot ${q}^2$, $${c} \\cdot ${q}^4$ and so on: a geometric series with the ratio $${fr(u * u, v * v)}$.`.replace(/(\\frac\{\d+\}\{\d+\})\^/g, '\\left($1\\right)^') : `They start with $-${c} \\cdot ${q}$, and each is $${fr(u * u, v * v)}$ of the one before: a geometric series.`, `Its sum is $\\frac{${up ? c : fr(-c * u, v)}}{1 - ${fr(u * u, v * v)}} = ${fr(n, d)}$. The totals come as close to it as you like, but never go beyond.`, 'So here you cannot aim at any height. When both kinds of terms have finite totals, every order gives the same sum.']);
};
const bestBound = (r) => {
  const c = pick(r, [1, 3, 5, 7, 11, 13]), t = int(r, 4, 145), T = Math.round(c * t) / 100, N = int(r, 4, 9), cross = []; let s = 0, p = 1, n = 2, up = true;
  for (let i = 1; i < 90 && cross.length < 10; i++) { const d = up ? p : -n; if (up) p += 2; else n += 2; s += 1 / d; if (Math.abs(s - t / 100) < 1e-9) return null; if (up ? s > t / 100 : s < t / 100) { cross.push([d, i]); up = !up; } }
  const size = (i) => Math.abs(cross[i][0]), k = cross.findIndex((_, i) => i < 9 && size(i) >= N && size(i + 1) >= N); if (cross.length < 10 || k < 2) return null; const f = (d) => `$\\frac{${c}}{${d}}$`;
  return num(`The terms of $${c} - \\frac{${c}}{2} + \\frac{${c}}{3} - \\frac{${c}}{4} + \\dots$ get a new order that aims at ${T}: positive ones until the total is above it, negative ones until it is below, and so on. The table shows the terms that crossed it. After how many terms do they first guarantee that the total stays at most ${f(N)} away?`.replace(/ -(\d)/g, ' −$1'), cross[k][1], [
    'Just before a crossing the total was on the other side. So a crossing term carries it at most its own size beyond the target.', 'From there the total comes back, and it is closer all the time until the next crossing. That one overshoots by at most its own term.', 'The crossing terms of each kind get smaller and smaller. So after any crossing two terms give the bound: that one and the next one.', `Both must be at most ${f(N)}. This happens first after ${cross[k][1]} terms, with ${f(size(k))} and then ${f(size(k + 1))}.`, `The crossing before, after ${cross[k - 1][1]} terms, is too early: ${f(Math.min(size(k - 1), size(k)))} is still larger than ${f(N)}.`], { show: { table: { head: ['terms so far', 'crossing term'], rows: cross.map(([d, i]) => [`${i}`, d === 1 ? `${c}` : `${d < 0 ? '−' : ''}${c}/${Math.abs(d)}`]) } } });
};
const steadyPattern = (r) => {
  const p = int(r, 1, 12), q = int(r, 1, 12), m = int(r, 1, 20), many = (n, w) => `${n} ${w} term${n > 1 ? 's' : ''}`;
  return ratio(`Take the terms of $${2 * m}\\left(1 - \\frac12 + \\frac13 - \\frac14 + \\dots\\right)$ in this order: the first ${many(p, 'positive').replace(/^1 /, '')}, the first ${many(q, 'negative').replace(/^1 /, '')}, then the next ${p} and the next ${q}, and so on for ever. The sum is $${m === 1 ? '' : m}\\ln K$. Find $K$.`, 4 * p, q, [
    'Use $1 + \\frac12 + \\dots + \\frac1n = \\ln n + \\gamma + e_n$, where $\\gamma$ is a fixed number and $e_n \\to 0$.', `The first $n$ even places give half of that: $\\frac12\\ln n + \\frac12\\gamma$, nearly. The first $n$ odd ones give the sum up to $2n$ without them: $\\ln 2n - \\frac12\\ln n + \\frac12\\gamma = \\frac12\\ln n + \\ln 2 + \\frac12\\gamma$.`, `After $N$ rounds there are $${times(p, 'N')}$ positive and $${times(q, 'N')}$ negative terms. The difference tends to $\\ln 2 + \\frac12\\ln ${fr(p, q)}$. $N$ and $\\gamma$ have cancelled.`, `Times ${2 * m}: $${m === 1 ? '' : m}\\left(\\ln 4 + \\ln ${fr(p, q)}\\right) = ${m === 1 ? '' : m}\\ln ${fr(4 * p, q)}$.`, p === q ? 'Equal shares of both kinds change nothing: this is the old sum.' : 'The terms are the same as before. Only the shares of the two kinds along the way have changed, and with them the sum.']);
};
const targetProof = (r) => {
  const c = int(r, 1, 20), a = int(r, 0, 12), p = pick(r, [1, 0.5, 0.7, 0.9]), T = int(r, -40, 40), n = join('n', `${a || ''}`), low = p === 1 ? n : p === 0.5 ? `\\sqrt{${n}}` : a ? `(${n})^{${p}}` : `n^{${p}}`;
  return orderQ(`The terms of $\\sum_{n=1}^{\\infty} (-1)^{n-1}\\frac{${c}}{${low}}$ can be put in an order that has the sum ${T}.`.replace('sum -', 'sum −'), [
    'The positive terms alone add up past every height. The negative ones alone fall past every depth. This is so because the power below is not above 1.', `So this recipe never gets stuck: add positive terms until the total is above ${T}, then negative ones until it is below ${T}, and so on for ever.`, 'The recipe uses both kinds again and again, each in its old order. So every term gets its turn, and exactly once.', `The term that crosses ${T} carries the total beyond it by at most its own size. Until the next crossing the total comes no farther away.`, `The crossing terms come from farther and farther along the series, and there the terms tend to 0. So the total tends to ${T}.`].map((x) => x.replace(/ -(\d+)/g, ' $-$1$')), [
    'This is the rearrangement theorem of Riemann. It holds for every series that converges, while its sizes have no finite total.', 'It fails when the sizes have a finite total. Then the first line is false, and every order gives the same sum.']);
};

// ---------- Chapter 35: one rim, many surfaces
const missingMesh = (r) => {
  const cell = Array.from({ length: 6 }, () => int(r, -9, 19)), k = int(r, 0, 5), rim = cell.reduce((a, b) => a + b, 0), rest = rim - cell[k];
  return num(`A net of six meshes hangs in a flow. The table shows how much the flow pushes along a walk once round each mesh, all in the same sense. One walk was not measured. A walk round the rim of the whole net gives ${rim}. What does the missing one give?`.replace('gives -', 'gives −'), cell[k], [
    'Every inner thread is walked twice, once in each direction. So its two pushes cancel, and all six walks together are the walk round the rim.', `The five known walks add up to $${rest}$.`, `So the sixth gives $${rim} - ${paren(rest)} = ${cell[k]}$.`, 'It does not matter how the net sags. Only the rim counts.'], { show: { table: { head: ['', 'left', 'middle', 'right'], rows: [0, 1].map((j) => [j ? 'lower row' : 'upper row', ...[0, 1, 2].map((i) => (3 * j + i === k ? '?' : `${cell[3 * j + i]}`))]) } } });
};
const netInWind = (r) => {
  const L = int(r, 2, 15), W = int(r, 2, 15), h = int(r, 2, 9), v = [nonzero(r, -9, 9), nonzero(r, -9, 9), -int(r, 1, 9)], K = -v[2] * L * W;
  return num(`Air moves everywhere with the velocity $${V(...v)}$ in metres per second. A net is stretched over hoops ${h} m high. Its rim is a rectangle ${L} m by ${W} m on the ground, the plane $z = 0$. How many cubic metres of air pass inwards through the net each second, on balance?`, K, [
    'Air that comes in through the net at one place and leaves through it at another counts as nothing.', 'The air is neither made nor lost inside. So what comes in through the net is what would pass down through the flat rectangle, if the ground were open.', `Only the downward speed ${-v[2]} m/s crosses that rectangle: $${-v[2]} \\cdot ${L} \\cdot ${W} = ${K}$ m³ each second.`, `The height ${h} m and the two level parts of the wind do not matter. A surface with the same rim lets the same amount through.`]);
};
const anySurfaceWillDo = (r) => {
  const make = (d) => { const a = nonzero(r, -9, 9), b = nonzero(r, -9, 9), k = [0, 1, 2].map(() => nonzero(r, -9, 9)); return { a, b, c: d - a - b, k }; }, off_ = sample(r, [-6, -5, -4, -3, -2, -1, 1, 2, 3, 4, 5, 6], 3), all = [0, ...off_].map(make); if (all.some((f) => !f.c)) return null;
  const [P, Q, R] = [0, 1, 2].map(() => [0, 1, 2].map(() => int(r, -5, 5))), e = Q.map((t, i) => t - P[i]), f = R.map((t, i) => t - P[i]); if (e[0] * f[1] === e[1] * f[0]) return null;
  const say = ({ a, b, c, k }) => `$${V(join(term(a, 'x'), term(k[0], 'yz')), join(term(b, 'y'), term(k[1], 'x^2')), join(term(c, 'z'), term(k[2], 'xy')))}$`, [g, x, y, z] = all;
  return pickQ(r, `A wire is bent into a triangle with the corners $${V(...P)}$, $${V(...Q)}$ and $${V(...R)}$. You may hang any net into it, flat or sagging. For one of these flows the flux through the net is the same, whatever the net looks like. Which flow is it?`, say(g), [x, y, z].map(say), [
    'It is not about this triangle. Two nets in the same loop close off a solid between them. They catch the same if as much flows into this solid as out of it.', 'By the divergence theorem that difference is the divergence added up over the solid. So the divergence must be 0 everywhere.', `Add the three slopes: the first component by $x$, the second by $y$ and the third by $z$. For ${say(g)} this is $${g.a} + ${paren(g.b)} + ${paren(g.c)} = 0$.`, `For the others it is ${off_.map((d) => `$${d}$`).join(', ')}. The terms such as $yz$ and $x^2$ give nothing.`, 'The curl of any field has this property. That is why Stokes\' theorem can speak of any surface with the given rim.']);
};
const tubeWall = (r) => {
  const A = int(r, -60, 60), B = int(r, -60, 60), i = int(r, 0, 2), F = A - B; if (!A || !B || !F) return null;
  const ask = [`The work of $\\mathbf F$ once round the lower rim is ${A}, and once round the upper rim ${B}. What is the flux of $\\operatorname{curl}\\mathbf F$ outwards through the wall?`, `The work of $\\mathbf F$ once round the lower rim is ${A}, and the flux of $\\operatorname{curl}\\mathbf F$ outwards through the wall is ${F}. What is the work once round the upper rim?`, `The work of $\\mathbf F$ once round the upper rim is ${B}, and the flux of $\\operatorname{curl}\\mathbf F$ outwards through the wall is ${F}. What is the work once round the lower rim?`][i];
  return num(`A tube stands upright and is open at both ends. Both rims are walked anticlockwise, as seen from above. ${ask}`.replace(/ -(\d)/g, ' −$1'), [F, B, A][i], [
    'Cover the wall with small meshes and walk round each one, anticlockwise as seen from outside. Inside the wall every thread cancels. The two rims are left.', 'At the lower rim these walks go round anticlockwise as seen from above. At the upper rim they go the other way round.', 'So the flux outwards through the wall is the work round the lower rim minus the work round the upper one.', [`$${A} - ${paren(B)} = ${F}$.`, `$${F} = ${A} - B$, so $B = ${B}$.`, `$${F} = A - ${paren(B)}$, so $A = ${A}$.`][i], 'With no curl in the wall both rims give the same. Then a loop may slide along the tube without changing its work.']);
};
const onTheRimOnly = (r) => {
  const a = nonzero(r, -9, 9), b = nonzero(r, -9, 9), R = int(r, 1, 9), h = int(r, 0, 5), H = R + int(r, 1, 6), z = h ? `(z - ${h})` : 'z', m1 = pick(r, ['e^{xy}', '\\cos y', 'x^2', 'e^{x}']), m2 = pick(r, ['\\sin x', 'y^3', 'e^{y}', 'xy']), m3 = pick(r, ['x^2y', 'xy', '\\sin xy', 'x - y']); if (a === b) return null; const K = (b - a) * R * R;
  return num(`$\\mathbf F = ${V(join(term(a, 'y'), `${z}${m1}`), join(term(b, 'x'), `${z}${m2}`), m3)}$. A dome with its top at $z = ${h + H}$ has the circle $x^2 + y^2 = ${R * R}$ in the plane $z = ${h}$ as its rim. The flux of $\\operatorname{curl}\\mathbf F$ upwards through the dome is $K\\pi$. Find $K$.`, K, [
    "Don't work out the curl on the dome. By Stokes' theorem the flux is the work of $\\mathbf F$ round the rim.", `On the rim $z = ${h}$. So the parts with $${z}$ are 0 there. The walk stays level, so the third component does nothing.`, `What is left is the field $(${term(a, 'y')},\\ ${term(b, 'x')})$ round a circle of radius ${R}. By Green's theorem its work is the spin $${b} - ${paren(a)} = ${b - a}$ times the area $${R * R}\\pi$.`, `So $K = ${K}$. The shape of the dome never came in.`]);
};
const tiltedRim = (r) => {
  const p = 2 * int(r, -3, 3), q = 2 * int(r, -3, 3), k = int(r, 1, 12), c = k - (p * p + q * q) / 4, [u, v, w] = [0, 1, 2].map(() => nonzero(r, -6, 6)), K = k * (w - p * u - q * v); if ((!p && !q) || !K) return null;
  return num(`The surface $z = x^2 + y^2$ and the plane $z = ${join(term(p, 'x'), term(q, 'y'), term(c))}$ cut each other in a closed curve $C$. The work of $\\mathbf F = ${V(term(v, 'z'), term(w, 'x'), term(u, 'y'))}$ once round $C$, anticlockwise as seen from above, is $K\\pi$. Find $K$.`, K, [
    `$\\operatorname{curl}\\mathbf F = ${V(u, v, w)}$, the same everywhere. By Stokes' theorem take any surface with the rim $C$. The easiest is the flat piece of the plane.`, `Its normal points along $${V(-p, -q, 1)}$. This arrow has the length that makes up for the slant: the flux is its product with the curl, times the area of the shadow on the ground.`, `The shadow is $x^2 + y^2 \\le ${join(term(p, 'x'), term(q, 'y'), term(c))}$. Completing squares makes it a disc with the squared radius $${c} + ${(p * p + q * q) / 4} = ${k}$.`, `The product is $${u} \\cdot ${paren(-p)} + ${paren(v)} \\cdot ${paren(-q)} + ${paren(w)} = ${w - p * u - q * v}$.`, `So $K = ${paren(w - p * u - q * v)} \\cdot ${k} = ${K}$.`]);
};

export default [
  { n: 1, skills: [{ id: 'rings-and-strips', name: 'A disc as a stack of strips', lesson: '1', rungs: [[1100, 45, keptStrips], [1200, 45, sliceByCrust], [1300, 70, paperRoll], [1450, 80, howManyRings], [1600, 110, ringProof]] }] },
  { n: 25, skills: [{ id: 'fading-areas', name: 'Signals, fading and their areas', lesson: '25.3', rungs: [[1250, 60, sumOfSignals], [1350, 45, whereItStarts], [1450, 70, areaUnderSlope], [1600, 80, lawToArea], [1700, 100, readBack], [1800, 90, timesT], [1850, 110, slopeProof]] }] },
  { n: 26, skills: [{ id: 'hanging-by-its-weight', name: 'Chains, cables and bridges', lesson: '26.5', rungs: [[1200, 50, chainSlope], [1300, 60, chainPull], [1450, 70, bridgeCable], [1550, 80, bendThere], [1650, 100, fromTheSag], [1700, 100, fromThePulls], [1800, 110, groundUnderChain], [1900, 120, chainProof]] }] },
  { n: 29, skills: [{ id: 'another-order', name: 'The same terms in another order', lesson: '29.2', rungs: [[1300, 90, twoRuns], [1450, 60, whichCanMove], [1550, 80, neverPassed], [1650, 80, bestBound], [1750, 110, targetProof], [1900, 120, steadyPattern]] }] },
  { n: 34, skills: [{ id: 'the-extra-r', name: 'What the extra r is for', lesson: '34', rungs: [[1200, 55, twoTiles], [1300, 60, missingShare], [1400, 55, dartInRing], [1500, 80, averageDistance], [1600, 70, crowdedCentre], [1750, 120, polarProof]] }] },
  { n: 35, skills: [{ id: 'same-rim', name: 'One rim, many surfaces', lesson: '35.5', rungs: [[1250, 50, missingMesh], [1400, 60, netInWind], [1550, 90, anySurfaceWillDo], [1650, 70, tubeWall], [1750, 90, onTheRimOnly], [1950, 130, tiltedRim]] }] },
  { n: 39, lessons: { 'a-state-that-moves': '39' } },
];
