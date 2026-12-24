// Chapter 26, fifth pass: the skin of a curve that is spun, and why its bands are as wide as the curve is long.
import { fr, gcd, int, nums, pick, pw, ratio, term } from './lib.js';
import { join, orderQ, pickQ, times } from './dk.js';

/** dx, dy and the slanted length of a right triangle with whole sides. */
const SLANT = [[4, 3, 5], [3, 4, 5], [12, 5, 13], [5, 12, 13], [15, 8, 17], [8, 15, 17], [24, 7, 25]];
const share = (p, q) => { const g = gcd(p, q); return `\\frac{${p / g}}{${q / g}}`; };

const oneBand = (r) => {
  const k = int(r, 1, 12), c = int(r, 0, 40), t = int(r, 0, 4), [f, d] = [[term(k, 'x^2'), term(2 * k, 'x')], [term(k, 'x^3'), term(3 * k, 'x^2')], [`e^{${term(k, 'x')}}`, `${term(k, `e^{${term(k, 'x')}}`)}`], [term(k, '\\sqrt{x}'), `\\frac{${k}}{2\\sqrt{x}}`], [term(k, 'x^4'), term(4 * k, 'x^3')]][t], y = join(f, c ? `${c}` : ''), Y = c ? `(${y})` : f, root = `\\sqrt{1 + ${t === 3 ? `\\left(${d}\\right)^2` : `(${d})^2`}}`, dot = t === 3 || t === 2 || c ? '' : '\\,';
  return pickQ(r, `The curve $y = ${y}$, for $x > 0$, is spun about the $x$-axis. Look at the thin band of its skin between $x$ and $x + dx$. What is the area of this band?`, `$2\\pi ${Y}${dot}${root}\\,dx$`, [`$2\\pi ${Y}\\,dx$`, `$\\pi ${c || t ? `\\left(${y}\\right)` : `(${y})`}^2\\,${root}\\,dx$`, `$2\\pi\\,${root}\\,dx$`], [
    'Cut the band open and lay it flat. It is a long thin strip, as long as the way round and as wide as the piece of curve that made it.', `The way round is $2\\pi$ times the radius, and the radius is the height $y = ${y}$.`, `The piece of curve is slanted. It runs $dx$ along and $dy = ${d}\\,dx$ up, so by Pythagoras its length is $${root}\\,dx$. That is the width.`, 'With $dx$ as the width the band would be too narrow wherever the curve is steep.']);
};
const coneBand = (r) => {
  const [a, b, h] = pick(r, SLANT), k = int(r, 1, 4), p = int(r, 0, 20), u = int(r, -9, 9), up = r() < 0.5, [y0, y1] = up ? [p, p + b * k] : [p + b * k, p], K = (y0 + y1) * h * k;
  return { kind: 'num', ask: `The straight line from $(${u}, ${y0})$ to $(${u + a * k}, ${y1})$ is spun about the $x$-axis. The skin that it sweeps out has the area $K\\pi$. Find $K$.`, answer: K, steps: [
    `The line goes ${a * k} along and ${b * k} ${up ? 'up' : 'down'}. So it is $\\sqrt{${a * k}^2 + ${b * k}^2} = ${h * k}$ long, and all its bands together are ${h * k} wide.`, `The radius changes evenly from ${y0} to ${y1}. On average it is $${(y0 + y1) / 2}$, so the average way round is $${y0 + y1}\\pi$.`, `The skin is $${y0 + y1}\\pi \\times ${h * k} = ${K}\\pi$.`, `The integral says the same: $\\int 2\\pi y\\,ds$, with $ds = ${share(h, a)}\\,dx$ on this line.`] };
};
const forgotSlant = (r) => {
  const [a, b, h] = pick(r, SLANT), S = h * int(r, 2, 250), v = (S * a) / h, back = r() < 0.5;
  return { kind: 'num', ask: `The side of a cone moves ${b} cm away from the axis for every ${a} cm along it. ${back ? `A student adds up thin bands of the area $2\\pi y\\,dx$ and finds ${v} cm² for the curved skin. What is its true area, in cm²?` : `Its curved skin has the area ${S} cm². A student adds up thin bands of the area $2\\pi y\\,dx$ instead. What area does he find, in cm²?`}`, answer: back ? S : v, steps: [
    `For every ${a} cm along the axis the side is $\\sqrt{${a}^2 + ${b}^2} = ${h}$ cm long. So each true band is $${share(h, a)}\\,dx$ wide.`, `The student makes every band too narrow, by the same factor $${share(a, h)}$.`, back ? `So the true area is $${share(h, a)} \\times ${v} = ${S}$ cm². Thinner bands would not have helped him: the factor stays.` : `He finds $${share(a, h)} \\times ${S} = ${v}$ cm². Thinner bands do not help: the factor stays.`] };
};
const stackOfDiscs = (r) => {
  const [a, b, h] = pick(r, SLANT), H = a * int(r, 1, 50), n = pick(r, [10, 12, 15, 20, 25, 30, 40, 50, 100]), q = share(a, h), R = (H * b) / a, ends = [`The volume to the cone's, the skin to $${q}$ of the cone's`, `The volume to $${q}$ of the cone's, the skin to the cone's`, "Both to those of the cone", `Both to $${q}$ of those of the cone`];
  return pickQ(r, `A cone is ${H} cm long and its end has the radius ${R} cm. Cut it across into ${n} slices of equal thickness, and replace each slice by a flat round disc just as thick. Now take more and more slices. Where do the total volume and the total area of the round edges tend?`, ends[0], ends.slice(1), [
    'Volume: a slice and its disc differ only by a thin ring at the rim. The ring is thin in two directions, so all rings together tend to 0.', `Skin: the edge of a disc is $dx$ wide. The skin of the slice is slanted and $${share(h, a)}\\,dx$ wide.`, `This share does not change when the slices get thinner. So the edges tend to $${q}$ of the skin.`, 'That is why $dx$ will do for a volume, but a skin needs the length $ds$ of the curve.']);
};
const cubicSkin = (r) => {
  const [q, p, h] = pick(r, SLANT), b = int(r, 1, 15), s = int(r, 1, 60), top = s * b * b * (h ** 3 - q ** 3), bot = 9 * p * q * q, g = gcd(p, 3 * q * b * b), P = p / g, Q = (3 * q * b * b) / g; if (bot / gcd(top, bot) > 60 || top / gcd(top, bot) > 20000) return null;
  return ratio(`The curve $y = \\frac{${P === 1 ? '' : P}x^3}{${Q}}$ from $x = 0$ to $x = ${b}$ is spun about the $x$-axis. Lengths are in cm. The skin gets a coat that weighs ${s === 1 ? '1 gram' : `${s} grams`} per cm². The coat weighs $K\\pi$ grams. Find $K$.`, top, bot, [
    `$y' = ${share(p, q)} \\cdot \\frac{x^2}{${b * b}}$. So a band has the area $2\\pi y\\sqrt{1 + (y')^2}\\,dx$.`, `Put $u = 1 + (y')^2$. Then $du = 2y'y''\\,dx$ is a fixed multiple of $y\\,dx$, because $y$ holds $x^3$: $y\\,dx = ${fr(b * b * q, 12 * p)}\\,du$.`, `$u$ runs from 1 to $1 + ${share(p, q)}^2 = ${share(h, q)}^2$.`.replace(/(\\frac\{\d+\}\{\d+\})\^2/g, '\\left($1\\right)^2'), `The area is $2\\pi \\cdot ${fr(b * b * q, 12 * p)} \\cdot \\frac23\\left(\\left(${share(h, q)}\\right)^3 - 1\\right) = ${fr(top / s, bot)}\\pi$ cm².`, ...(s > 1 ? [`Times ${s}: $K = ${fr(top, bot)}$.`] : [])]);
};
const aboutTheOther = (r) => {
  const [q, p, h] = pick(r, SLANT), m = int(r, 1, 8), s = int(r, 1, 40), a = q * m, b = p * m, top = 2 * s * m * m * (h ** 3 - q ** 3), bot = 3 * q; if (bot / gcd(top, bot) > 60 || top / gcd(top, bot) > 60000) return null;
  return ratio(`A bowl is made by spinning the curve $y = \\frac{x^2}{${2 * a}}$, from $x = 0$ to $x = ${b}$, about the $y$-axis. Lengths are in cm. The inside gets a coat of ${s === 1 ? '1 gram' : `${s} grams`} per cm². The coat weighs $K\\pi$ grams. Find $K$.`, top, bot, [
    'The axis is another one, but the piece of curve is the same. So the width of a band is still $\\sqrt{1 + (y\')^2}\\,dx$.', 'Only the radius is new. It is the distance from the $y$-axis, and that is $x$.', `The area is $\\int_0^{${b}} 2\\pi x\\sqrt{1 + \\frac{x^2}{${a * a}}}\\,dx$. With $u = 1 + \\frac{x^2}{${a * a}}$ this is $\\pi \\cdot ${a * a}\\int \\sqrt u\\,du$.`, `$u$ runs from 1 to $\\left(${share(h, q)}\\right)^2$. The area is $${fr(2 * a * a, 3)}\\pi\\left(\\left(${share(h, q)}\\right)^3 - 1\\right) = ${fr(top / s, bot)}\\pi$ cm².`, ...(s > 1 ? [`Times ${s}: $K = ${fr(top, bot)}$.`] : [])]);
};
const skinProof = (r) => {
  const a = int(r, 0, 9), b = a + int(r, 1, 9), k = int(r, 1, 9), n = int(r, 2, 5), f = term(k, pw('x', n)), d = term(k * n, pw('x', n - 1));
  return orderQ(`The curve $y = ${f}$ from $x = ${a}$ to $x = ${b}$ is spun about the $x$-axis. Its skin has the area $\\int_{${a}}^{${b}} 2\\pi \\cdot ${f}\\sqrt{1 + (${d})^2}\\,dx$.`, [
    'Mark points on the curve, a small step $\\Delta x$ apart, and join neighbours by straight pieces.', 'Spun round, a straight piece makes a band of a cone. Unrolled, its area is $2\\pi$ times its middle radius times its slanted length.', "The Mean Value Theorem gives the slanted length: $\\sqrt{1 + f'(x^*)^2}\\,\\Delta x$, for some $x^*$ in the step.", "On a short step $f$ hardly changes, so the middle radius is as good as $f(x^*)$. The band is about $2\\pi f(x^*)\\sqrt{1 + f'(x^*)^2}\\,\\Delta x$.", `Added up from $${a}$ to $${b}$ this is a Riemann sum. As $\\Delta x \\to 0$ it tends to the integral, with $f(x) = ${f}$ and $f'(x) = ${d}$.`], [
    'The slant stays in the formula, because it is a fixed share of every band. The error in the radius goes away, because it shrinks with the step.', 'Flat edges instead of cones would lose the root, and the sum would tend to something too small.']);
};
const halfRing = (r) => {
  const s = int(r, 1, 15), R = s + int(r, 1, 25), out = r() < 0.5;
  return nums(`A circle of radius ${s} cm has its centre ${R} cm from an axis in its plane. Spun about the axis it makes a ring, like a tyre. The skin of the half that is ${out ? 'farther from' : 'nearer to'} the axis than the centre has the area $A\\pi^2 + B\\pi$ cm². Find $A$ and $B$.`, [['$A$', 2 * R * s], ['$B$', out ? 4 * s * s : -4 * s * s]], [
    `Go round the small circle by the angle $t$, and let $t = 0$ be the point that is farthest from the axis. There the distance from the axis is $${R} + ${s === 1 ? '' : s}\\cos t$.`, `A step $dt$ along the circle is $${s === 1 ? '' : s}\\,dt$ long. That is the width of the band, whatever its slant.`.replace('$\\,dt$', '$dt$'), `This half has $t$ from $${out ? '-\\frac{\\pi}{2}$ to $\\frac{\\pi}{2}' : '\\frac{\\pi}{2}$ to $\\frac{3\\pi}{2}'}$. So its area is $\\int 2\\pi(${R} + ${s === 1 ? '' : s}\\cos t) \\cdot ${s}\\,dt$ over these angles.`, `The first part is $2\\pi \\cdot ${R} \\cdot ${s} \\cdot \\pi$. The integral of $\\cos t$ is $${out ? 2 : -2}$, so the second is $${out ? '' : '-'}2\\pi \\cdot ${s}^2 \\cdot 2$.`, `So $A = ${2 * R * s}$ and $B = ${out ? 4 * s * s : -4 * s * s}$. Both halves together have $${4 * R * s}\\pi^2$: the way round of the small circle times the way its centre goes.`]);
};
const chainSkin = (r) => {
  const a = int(r, 2, 20), V = a * int(r, 1, 60), way = r() < 0.5, S = (2 * V) / a, C = `y = ${a}\\cosh\\frac{x}{${a}}`;
  return { kind: 'num', ask: `The chain curve $${C}$, between two values of $x$, is spun about the $x$-axis. ${way ? `The solid inside has the volume $${V}\\pi$. The skin has the area $K\\pi$.` : `Its skin has the area $${S}\\pi$. The solid inside has the volume $K\\pi$.`} Find $K$.`, answer: way ? S : V, steps: [
    `The slope is $\\sinh\\frac{x}{${a}}$. Under the root stands $1 + \\sinh^2\\frac{x}{${a}} = \\cosh^2\\frac{x}{${a}}$, so $ds = \\cosh\\frac{x}{${a}}\\,dx$.`, `That is $\\frac{y}{${a}}\\,dx$: the higher the curve, the steeper it is.`, `So a band of the skin is $2\\pi y\\,ds = ${fr(2, a)} \\cdot \\pi y^2\\,dx$, and $\\pi y^2\\,dx$ is the disc inside it.`, `Skin and volume differ by the factor $${fr(2, a)}$ in every slice, so also as a whole: ${way ? `$${fr(2, a)} \\cdot ${V}\\pi = ${S}\\pi$` : `$${S}\\pi : ${fr(2, a)} = ${V}\\pi$`}.`, 'A soap film between two rings takes this shape, because it pulls itself together to as little skin as it can.'] };
};

// ---------- The skin of a ball
const paintedCap = (r) => {
  const [a, b, h] = pick(r, SLANT), k = int(r, 1, 6), d = a * k, p = b * k, R = h * k, small = r() < 0.5, H = small ? R - d : R + d, s = int(r, 1, 30), K = 2 * R * H * s;
  return { kind: 'num', ask: `A ball of radius ${R} cm is cut by a plane. The cut is a circle of radius ${p} cm. The ${small ? 'smaller' : 'larger'} part of the ball's skin is painted with ${s === 1 ? '1 milligram' : `${s} milligrams`} per cm². The paint weighs $K\\pi$ milligrams. Find $K$.`, answer: K, steps: [
    `The plane is $\\sqrt{${R}^2 - ${p}^2} = ${d}$ cm from the centre.`, `So the ${small ? 'smaller' : 'larger'} part is $${R} ${small ? '-' : '+'} ${d} = ${H}$ cm thick.`, `Every slice of a ball has skin of the area $2\\pi R$ times its thickness, wherever it is. Here that is $2\\pi \\cdot ${R} \\cdot ${H} = ${2 * R * H}\\pi$ cm².`, ...(s > 1 ? [`Times ${s}: $K = ${K}$.`] : [])] };
};
const viewFromAbove = (r) => {
  const R = 100 * int(r, 10, 90), h = 100 * int(r, 1, 90); if ((2 * (R + h)) / gcd(h, 2 * (R + h)) > 400) return null;
  return ratio(`A planet is a ball of radius ${R} km. An astronaut is ${h} km above the ground. At most what share of the planet's surface can he see?`, h, 2 * (R + h), [
    `His view ends where his line of sight touches the ball. That line is square to the radius there.`, `Similar right triangles give the distance of the touching circle's plane from the centre: $\\frac{R^2}{R + h}$, with $R = ${R}$ and $h = ${h}$.`, `So the cap he sees is $R - \\frac{R^2}{R + h} = \\frac{Rh}{R + h}$ thick.`, `Skin goes by thickness. The whole ball is $2R$ thick, so his share is $\\frac{h}{2(R + h)} = ${fr(h, 2 * (R + h))}$.`, 'Even from very far away the share stays below one half.']);
};
const hatBoxProof = (r) => {
  const R = int(r, 3, 40), a = int(r, -R + 1, R - 2), b = int(r, a + 1, R - 1), Q = R * R;
  return orderQ(`Cut a ball of radius ${R}, with its centre at $x = 0$, by the planes $x = ${a}$ and $x = ${b}$. The skin between them has the area $2\\pi \\cdot ${R} \\cdot ${b - a}$.`, [
    `The skin comes from spinning the curve $y = \\sqrt{${Q} - x^2}$ about the $x$-axis. On it, $x^2 + y^2 = ${Q}$.`, "Differentiate this equation: $2x + 2yy' = 0$, so $y' = -\\frac xy$.", `So $1 + (y')^2 = \\frac{y^2 + x^2}{y^2} = \\frac{${Q}}{y^2}$, and the slanted width of a band is $\\frac{${R}}{y}\\,dx$.`, `Its area is $2\\pi y \\cdot \\frac{${R}}{y}\\,dx = 2\\pi \\cdot ${R}\\,dx$. The height $y$ has cancelled.`, `Add the bands up from $x = ${a}$ to $x = ${b}$. Each gives the same for the same $dx$, so only the distance ${b - a} counts.`], [
    'Near the ends the bands are shorter, but they lean more. The two effects cancel exactly.', 'Archimedes knew this. A round box that just holds the ball has the same skin between the same two planes.']);
};
const withinReach = (r) => {
  const R = int(r, 2, 40), s = int(r, 1, 2 * R - 1);
  return ratio(`A point is chosen at random on the surface of a ball of radius ${R} cm, evenly by area. What is the chance that its straight distance from the north pole, through the ball, is less than ${s} cm?`, s * s, 4 * R * R, [
    `The points nearer than $s$ form a cap round the pole. We need its thickness $h$.`, `A point at the depth $h$ below the pole is $\\sqrt{R^2 - (R - h)^2}$ from the axis. So $s^2 = h^2 + R^2 - (R - h)^2 = 2Rh$.`, `The skin of the cap is $2\\pi Rh = \\pi s^2$: just the area of a flat disc of radius $s$.`, `Out of $4\\pi R^2$ this is $\\frac{s^2}{4R^2} = ${fr(s * s, 4 * R * R)}$, with $s = ${s}$ and $R = ${R}$.`]);
};
const bead = (r) => {
  const [a, b, h] = pick(r, SLANT), k = int(r, 1, 6), H = a * k, q = b * k, R = h * k, s = int(r, 1, 30), K = 4 * H * (R + q) * s;
  return { kind: 'num', ask: `A round hole is drilled right through the centre of a ball of radius ${R} mm. What is left is a bead with a hole ${2 * H} mm long. All of the bead, outside and inside the hole, gets a coat of ${s === 1 ? '1 microgram' : `${s} micrograms`} per mm². The coat weighs $K\\pi$ micrograms. Find $K$.`, answer: K, steps: [
    `Half the length of the hole, its radius $q$ and the ball's radius make a right triangle: $q = \\sqrt{${R}^2 - ${H}^2} = ${q}$ mm.`, `Outside, a slice of the ball ${2 * H} mm thick is left. Its skin is $2\\pi \\cdot ${R} \\cdot ${2 * H} = ${4 * R * H}\\pi$ mm².`, `The wall of the hole is a tube: $2\\pi \\cdot ${q} \\cdot ${2 * H} = ${4 * q * H}\\pi$ mm².`, `Together $${4 * H * (R + q)}\\pi$ mm²${s > 1 ? `, times ${s}: $K = ${K}$` : `, so $K = ${K}$`}.`] };
};

export default { n: 26, skills: [
  { id: 'skin-of-a-ball', name: 'The skin of a ball, slice by slice', lesson: '26.1', rungs: [
    [1400, 70, paintedCap], [1550, 100, viewFromAbove], [1600, 100, hatBoxProof], [1700, 100, withinReach], [1800, 110, bead],
  ] },
  { id: 'bands-of-skin', name: 'The skin of a spun curve', lesson: '26.6', rungs: [
    [1250, 50, oneBand], [1400, 60, coneBand], [1450, 55, forgotSlant], [1550, 65, stackOfDiscs], [1650, 120, cubicSkin], [1750, 110, aboutTheOther], [1800, 100, skinProof], [1900, 110, halfRing], [1950, 90, chainSkin],
  ] },
] };
