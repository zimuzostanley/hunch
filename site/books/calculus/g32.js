// Chapter 32, third pass: functions of three variables through their level surfaces, and a limit proved from all sides at once.
import { int, nonzero, pick, shuffle } from './lib.js';
import { join, orderQ, pickQ, times, xm } from './dk.js';

const KINDS = ['Parallel planes', 'Spheres round one point', 'Round pipes about one line', 'Equal round bowls, one above the other'];
const sq = (k, a, v) => times(k, a ? `(${xm(a, v)})^2` : `${v}^2`);

export default { n: 32, rungs: {
  'reading-a-map': [[1400, 60, (r) => {
    const t = int(r, 0, 3), k = int(r, 1, 6), [a, b, c] = [int(r, -5, 5), int(r, -5, 5), int(r, -5, 5)], V = shuffle(r, ['x', 'y', 'z']), two = V.slice(0, 2).sort(), m = -int(r, 1, 6), p = [nonzero(r, -8, 8), nonzero(r, -8, 8), nonzero(r, -8, 8)];
    const f = [() => join(times(p[0], 'x'), times(p[1], 'y'), times(p[2], 'z')), () => join(sq(k, a, 'x'), sq(k, b, 'y'), sq(k, c, 'z')), () => join(sq(k, a, two[0]), sq(k, b, two[1])), () => join(sq(k, a, 'x'), sq(k, b, 'y'), times(m, 'z'))][t]();
    return pickQ(r, `$w = ${f}$ gives a number at every point $(x, y, z)$ of space. What do its level surfaces look like?`, KINDS[t], KINDS.filter((_, i) => i !== t), [
      'The graph of $w$ would need four dimensions. But all the points where $w$ has one value $C$ form a surface in ordinary space, and that can be pictured.', [
        'Here $w = C$ is a linear equation. A change of $C$ shifts the plane and does not tilt it.', `Here $w = C$ fixes the distance from $(${a}, ${b}, ${c})$${k > 1 ? `: its square is $\\frac{C}{${k}}$` : ''}. A larger $C$ gives a larger sphere.`, `The letter $${['x', 'y', 'z'].find((v) => !two.includes(v))}$ does not occur. So $w = C$ is a circle in the other two, carried along that axis without change.`, `Solve $w = C$ for $z$: it is a round bowl $z = ${join(m === -1 && k === 1 ? 'r^2' : m === -k ? 'r^2' : `\\frac{${k}}{${-m}}r^2`)}$, shifted by a number that depends on $C$. Here $r$ is the distance from the axis of the bowl.`][t],
      'Level surfaces do for three variables what the lines of a map do for two.']);
  }]],
  'limits-from-all-sides': [[1500, 110, (r) => {
    const n = pick(r, [2, 3, 3]), at = shuffle(r, [0, 1, 2, 3]).slice(0, n).sort((x, y) => x - y), c = at.map(() => nonzero(r, -7, 7)), xy = ['x^3', 'x^2y', 'xy^2', 'y^3'], cs = ['\\cos^3\\theta', '\\cos^2\\theta\\sin\\theta', '\\cos\\theta\\sin^2\\theta', '\\sin^3\\theta'], sum = (w) => join(at.map((i, j) => times(c[j], w[i]))), M = c.reduce((s, x) => s + Math.abs(x), 0);
    return orderQ(`$f(x, y) = \\frac{${sum(xy)}}{x^2+y^2}$ tends to 0 as $(x, y) \\to (0, 0)$.`, [
      'Give the point by its distance $\\rho > 0$ from the origin and its angle $\\theta$: $x = \\rho\\cos\\theta$ and $y = \\rho\\sin\\theta$. Then $x^2+y^2 = \\rho^2$.', `Every term on top now has the factor $\\rho^3$. So $f = \\rho\\,(${sum(cs)})$.`, `Sines and cosines lie between $-1$ and $1$. So the bracket is at most $${M}$ in size, and $|f| \\le ${M}\\rho$, whatever $\\theta$ is.`, `Let $\\varepsilon > 0$ be given, and take the disc of radius $\\delta = \\frac{\\varepsilon}{${M}}$. In it $|f| \\le ${M}\\rho < \\varepsilon$, from every side at once.`], [
      'These are polar coordinates. They turn "the point comes closer" into one number, $\\rho \\to 0$, and leave the direction to $\\theta$.', `This is the squeeze: $|f|$ is caught between 0 and $${M}\\rho$.`, 'The bound must not contain $\\theta$. A bound for each direction by itself would only deal with straight lines, and they are not enough.']);
  }]],
} };
