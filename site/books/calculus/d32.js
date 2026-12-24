// Chapter 32, deeper: reading a map of heights, limits from every side at once, and what two slopes do and do not say.
import { fr, int, nonzero, nums, num, pick, plus, ratio, red, round, term } from './lib.js';
import { flawQ, pickQ } from './dk.js';

const N = (x) => round(x, 6), K = (k) => (k === 1 ? '' : k === -1 ? '-' : `${k}`), par = (x) => (x < 0 ? `(${x})` : `${x}`), pw = (v, n) => (n === 0 ? '' : n === 1 ? v : `${v}^${n}`);

export default {
  32: [
    { id: 'reading-a-map', name: 'Reading a map of heights', lesson: 32, rungs: [
      [1200, 50, (r) => {
        const a = int(r, 1, 6), b = int(r, 1, 9), p = int(r, 0, 9), q = nonzero(r, -9, 9), s = p * p + (b * q * q) / a, x = Math.sqrt(s), c = int(r, -9, 9); if (!Number.isInteger(x) || p === x) return null;
        return num(`$f(x, y) = ${plus(term(a, 'x^2'), term(b, 'y^2'), term(c))}$. The level curve through $(${p}, ${q})$ crosses the positive $x$-axis at $x = d$. Find $d$.`, x, [`On a level curve $f$ keeps one value. At $(${p}, ${q})$ it is ${a * p * p + b * q * q + c}.`, `On the axis $y = 0$, so $${plus(term(a, 'd^2'), term(c))} = ${a * p * p + b * q * q + c}$${c ? '. The constant plays no part' : ''}.`, `$d^2 = ${s}$ and $d = ${x}$.`]);
      }],
    [1350, 55, (r) => {
        const a = int(r, 1, 9), b = int(r, 1, 9), s = r() < 0.6 ? -1 : 1, z = int(r, -9, 9), k = pick(r, [-1, 0, 1]) * int(r, 1, 9), t = r() < 0.5 && s < 0 ? -1 : 1, f = plus(term(t * a, 'x^2'), term(t * s * b, 'y^2'), term(z)), c = z + k, u = t * k;
        const O = ['An ellipse or a circle', 'Two lines that cross', 'A curve in two pieces, one to the left and one to the right', 'A curve in two pieces, one above and one below', 'A single point', 'Nothing at all'], i = s > 0 ? (u > 0 ? 0 : u === 0 ? 4 : 5) : u > 0 ? 2 : u === 0 ? 1 : 3;
        return pickQ(r, `What does the level set $f(x, y) = ${c}$ look like for $f(x, y) = ${f}$?`, O[i], (s > 0 ? [0, 4, 5, 1] : [2, 3, 1, 0]).filter((j) => j !== i).map((j) => O[j]), [`The set is $${plus(term(t * a, 'x^2'), term(t * s * b, 'y^2'))} = ${k}$.`, s > 0 ? 'Both squares have the same sign, so the graph is a bowl. Cut it above, at or below its lowest point.' : `The squares have opposite signs, so the graph is a saddle, with height ${z} at its middle.`, [`The cut is above the lowest point, so it goes round it.`, `This cut goes through the pass itself: $${K(a)}x^2 = ${K(b)}y^2$ gives $y = \\pm$ a multiple of $x$.`, `Here $x = 0$ is impossible and $y = 0$ is possible. So the pieces lie left and right.`, `Here $y = 0$ is impossible and $x = 0$ is possible. So the pieces lie above and below.`, 'A sum of squares is 0 only when both are 0.', 'A sum of squares cannot be negative.'][i]]);
      }],
      [1500, 70, (r) => {
        const h = pick(r, [0.1, 0.2, 0.5]), k = pick(r, [0.1, 0.2, 0.5]), fx = nonzero(r, -9, 9), fy = nonzero(r, -9, 9), m = nonzero(r, -9, 9), v = int(r, 1, 60), a = int(r, 0, 9), b = int(r, 0, 9), A = N(v + fx * h), B = N(v + fy * k), C = N(v + fx * h + fy * k + m * h * k);
        return nums(`Measured heights: $f(${a}, ${b}) = ${v}$, $f(${N(a + h)}, ${b}) = ${A}$, $f(${a}, ${N(b + k)}) = ${B}$, $f(${N(a + h)}, ${N(b + k)}) = ${C}$. Estimate $f_y$ and $f_{xy}$ at $(${a}, ${b})$.`, [['$f_y$', fy], ['$f_{xy}$', m]], [`For $f_y$ keep $x = ${a}$: $\\frac{${B} - ${v}}{${k}} = ${fy}$.`, `The same slope a little farther east, at $x = ${N(a + h)}$: $\\frac{${C} - ${A}}{${k}} = ${N((C - A) / k)}$.`, `It has changed by $${N((C - A) / k - fy)}$ over a step of ${h}, so $f_{xy} \\approx ${m}$.`, 'Taking the $x$ slopes first and comparing them farther north uses the same four numbers, and gives the same answer.']);
      }],
      [1650, 75, (r) => {
        const [a, b] = [int(r, -4, 6), int(r, -4, 6)], [A, B, C] = [nonzero(r, -5, 5), int(r, -5, 5), int(r, -5, 5)], [D, E] = [int(r, -9, 9), int(r, -9, 9)], fx = 2 * A * a + B * b + D, fy = B * a + 2 * C * b + E, d = pick(r, [0.01, 0.02, 0.03, 0.05, 0.1]); if (!fx || !fy || !B) return null; const v = (-fy * d) / fx; if (Math.abs(v * 1e4 - Math.round(v * 1e4)) > 1e-7) return null;
        return num(`$f(x, y) = ${plus(term(A, 'x^2'), term(B, 'xy'), term(C, 'y^2'), term(D, 'x'), term(E, 'y'))}$. You are at $(${a}, ${b})$, and $y$ grows by ${d}. By about how much must $x$ change so that $f$ stays the same?`, N(v), [`$f_x = ${plus(term(2 * A, 'x'), term(B, 'y'), term(D))}$, which is $${fx}$ here. $f_y = ${plus(term(B, 'x'), term(2 * C, 'y'), term(E))}$, which is $${fy}$.`, `Small changes add up: $${K(fx)}\\,dx ${fy < 0 ? '-' : '+'} ${K(Math.abs(fy))}\\,dy = 0$.`, `So $dx = ${fr(-fy, fx)}\\,dy = ${N(v)}$.`, 'You are walking along a level curve. Its direction is fixed by the ratio of the two slopes.'], { near: Math.abs(v) * 0.01 });
      }],
    ] },
    { id: 'limits-from-all-sides', name: 'Limits from every side', lesson: '32.1', rungs: [
      [1400, 60, (r) => {
        const c = nonzero(r, -20, 20), d = int(r, 1, 9), t = int(r, 0, 5), [f, i, why] = [
          [`\\frac{${K(c)}xy}{x^2+${K(d * d)}y^2}`, 1, `Along $y = 0$ it is 0. Along $y = x$ it is always $${fr(c, 1 + d * d)}$.`],
          [`\\frac{${K(c)}x^2y}{x^2+${K(d)}y^2}`, 0, `$x^2$ is at most the bottom, so the size is at most $${Math.abs(c) === 1 ? '' : Math.abs(c)}|y|$, whatever the direction.`],
          [`\\frac{${K(c)}x^2+${K(d)}y^2}{x^2+y^2}`, c === d ? 3 : 1, `Along $y = 0$ it is ${c}, and along $x = 0$ it is ${d}.`],
          [`\\frac{${K(c)}x^2y}{x^4+${K(d)}y^2}`, 1, `Along every straight line it tends to 0. But along $y = x^2$ it is always $${fr(c, 1 + d)}$.`],
          [`\\frac{${K(c)}(x^4-${K(d ** 4)}y^4)}{x^2+${K(d * d)}y^2}`, 0, `The top is $${K(c)}(x^2 - ${K(d * d)}y^2)$ times the bottom, so this is a polynomial in disguise. It tends to 0.`],
          [`\\frac{\\sin(${K(d)}(x^2+y^2))}{x^2+y^2}${c < 0 ? ' - ' : ' + '}${Math.abs(c)}`, 2, `It depends only on $s = x^2 + y^2$, and $\\frac{\\sin ${K(d)}s}{s} \\to ${d}$.`]][t]; if (i === 3 || (t === 5 && !(c + d))) return null;
        const O = ['It tends to 0', 'It has no limit', `It tends to $${t === 5 ? c + d : fr(c, d)}$`, `It tends to $${t === 5 ? c : fr(c, 1 + d)}$`]; return pickQ(r, `What happens to $${f}$ as $(x, y) \\to (0, 0)$?`, O[i], O.filter((_, j) => j !== i), ['One value must be reached from every direction, along straight and curved paths alike. Two paths that disagree are enough to say no.', why]);
      }],
      [1650, 90, (r) => {
        const c = int(r, 2, 40), d = int(r, 1, 20), good = r() < 0.4;
        if (good) return flawQ(r, { claim: `What happens to $f = \\frac{${c}x^2y}{x^2+y^2}${d > 1 ? `+${d}` : ''}$ as $(x, y) \\to (0, 0)$?`, lines: [`Put $x = r\\cos\\theta$ and $y = r\\sin\\theta$. The fraction becomes $${c}r\\cos^2\\theta\\sin\\theta$.`, `Its size is at most $${c}r$, whatever $\\theta$ is.`, `As $r \\to 0$ this bound tends to 0, so $f \\to ${d > 1 ? d : 0}$ from every side.`], sound: 0.35, decoys: ['Polar coordinates cannot be used at the origin', 'The bound must not depend on $r$', 'Every path must be tried one by one'], faults: [
          { at: 1, line: 'The angle $\\theta$ still appears, so the value depends on the direction.', then: ['Different directions give different limits, so there is no limit.'], why: 'The factor $r$ shrinks it to nothing in every direction', fix: `The size is at most $${c}r$, and $r \\to 0$.` },
          { at: 0, line: `Put $x = r\\cos\\theta$ and $y = r\\sin\\theta$. The fraction becomes $${c}\\cos^2\\theta\\sin\\theta$.`, then: ['This does not contain $r$, so it is constant along each ray.', 'The rays have different values, so there is no limit.'], why: 'The top has three factors $r$ and the bottom only two', fix: `One factor $r$ is left: $${c}r\\cos^2\\theta\\sin\\theta$.` }] });
        const v = fr(c, 1 + d); return flawQ(r, { claim: `What happens to $f = \\frac{${c}x^2y}{x^4+${K(d)}y^2}$ as $(x, y) \\to (0, 0)$?`, lines: [`Along $y = mx$, $f = \\frac{${c}mx}{x^2 + ${K(d)}m^2}$, and this tends to 0 for every $m \\ne 0$.`, 'Along both axes $f = 0$. So the limit is 0 along every straight line.', `Along $y = x^2$, $f = \\frac{${c}x^4}{x^4 + ${K(d)}x^4} = ${v}$ all the way in.`, 'Two paths give different limits, so $f$ has no limit.'], sound: 0.15, decoys: ['A line with $m = 0$ gives a different value', 'A curved path does not count as an approach', 'The function is not defined at the origin, so it cannot have a limit there'], faults: [
          { at: 2, line: 'Every way in has now been tried, so $f \\to 0$.', then: [], why: 'Paths may bend, and lines do not cover them', fix: `Along $y = x^2$ the value is $${v}$ all the way in.` },
          { at: 2, line: `Along $y = x^2$, $f = \\frac{${c}x^4}{x^4 + ${K(d)}x^4}$, and this tends to 0 too.`, then: ['So $f$ tends to 0 along lines and along curves, and its limit is 0.'], why: 'The powers of $x$ cancel, and a constant is left', fix: `$\\frac{${c}x^4}{x^4 + ${K(d)}x^4} = ${v}$ for every $x \\ne 0$.` }] });
      }],
      [1900, 120, (r) => {
        const m = int(r, 1, 3), n = int(r, 1, 4), c = int(r, 1, 3), b = int(r, 1, 6), [p, q] = red(2 * m * (2 * n * c - b), 2 * n), k = int(r, 2, 12); if (p <= 0) return null;
        const bot = `x^${2 * m} + ${k}y^${2 * n}`;
        return ratio(`$\\frac{|x|^a |y|${b > 1 ? `^${b}` : ''}}{${c > 1 ? `(${bot})^${c}` : bot}}$ tends to 0 as $(x, y) \\to (0, 0)$ exactly when $a > c$. Find $c$.`, p, q, [`Look for the paths on which neither part of the bottom wins: $x^${2 * m}$ and $y^${2 * n}$ of the same size, say $s$.`, `There $|x|$ is about $s^{1/${2 * m}}$ and $|y|$ about $s^{1/${2 * n}}$, so the top is about $s^{a/${2 * m} + ${b}/${2 * n}}$ and the bottom about $s${c > 1 ? `^${c}` : ''}$.`, `It tends to 0 when $\\frac{a}{${2 * m}} + ${fr(b, 2 * n)} > ${c}$, that is, $a > ${fr(p, q)}$.`, `This is enough for all paths, because $|x| \\le B^{1/${2 * m}}$ and $|y| \\le B^{1/${2 * n}}$ always, where $B$ is $${bot}$.`]);
      }],
    ] },
    { id: 'slopes-and-planes', name: 'What two slopes tell you', lesson: '32.2', rungs: [
      [1450, 65, (r) => {
        const a = int(r, 1, 4), b = int(r, 1, 4), k = nonzero(r, -6, 6), p = nonzero(r, -9, 9), q = nonzero(r, -9, 9), [n, d] = red(k * (b + 1), a + 1); if (Math.abs(k) < 1) return null; const swap = r() < 0.5;
        const fx = plus(term(k, `${pw('x', a)}${pw('y', b + 1)}`), term(p, 'x')), fy = plus(`${'K'}${pw('x', a + 1)}${pw('y', b)}`, term(q, 'y^2')); void swap;
        return ratio(`A smooth function has $f_x = ${fx}$ and $f_y = ${fy}$. Find $K$.`, n, d, [`For a smooth function the two mixed derivatives agree: $(f_x)_y = (f_y)_x$.`, `$(f_x)_y = ${K(k * (b + 1))}${pw('x', a)}${pw('y', b)}$.`, `$(f_y)_x = ${a + 1}K${pw('x', a)}${pw('y', b)}$.`, `So $${a + 1}K = ${k * (b + 1)}$ and $K = ${fr(n, d)}$. With any other $K$ no such function exists.`]);
      }],
      [1600, 75, (r) => {
        const n = int(r, 2, 4), a = int(r, -3, 3), b = nonzero(r, -3, 3), A = nonzero(r, -5, 5), B = nonzero(r, -5, 5), c = int(r, -9, 9), m = int(r, 1, n - 1), v = A * a ** n + B * a ** m * b ** (n - m), z = (1 - n) * v + c; if (!a || !v) return null;
        return num(`The tangent plane to $z = ${plus(term(A, `x^${n}`), term(B, `${pw('x', m)}${pw('y', n - m)}`), term(c))}$ at the point above $(${a}, ${b})$ meets the $z$-axis at height $h$. Find $h$.`, z, [`The plane is $z = f + f_x \\cdot (x - ${par(a)}) + f_y \\cdot (y - ${par(b)})$. On the axis $x = y = 0$, so $h = f - ${par(a)}f_x - ${par(b)}f_y$.`, `$f_x = ${plus(term(n * A, pw('x', n - 1)), term(m * B, `${pw('x', m - 1)}${pw('y', n - m)}`))}$ and $f_y = ${term((n - m) * B, `${pw('x', m)}${pw('y', n - m - 1)}`)}$.`, `Without the constant, $f = ${v}$, and $xf_x + yf_y = ${n * v}$: every term has degree ${n}, so each is counted ${n} times.`, `$h = ${v} - ${par(n * v)}${c ? ` ${c < 0 ? '-' : '+'} ${Math.abs(c)}` : ''} = ${z}$.`]);
      }],
    [1800, 100, (r) => {
        const a = nonzero(r, -9, 9), b = nonzero(r, -9, 9), [p, q, h] = pick(r, [[3, 4, 5], [4, 3, 5], [-3, 4, 5], [3, -4, 5], [6, 8, 10], [-4, 3, 5]]), v = (a * p ** 3 + b * q ** 3) / h ** 3; const c = int(r, 1, 3), V = fr(a * p ** 3 + b * q ** 3, c * h ** 3);
        return nums(`$f(x, y) = \\frac{${plus(term(a, 'x^3'), term(b, 'y^3'))}}{${c > 1 ? `${c}(x^2+y^2)` : 'x^2+y^2'}}$ and $f(0, 0) = 0$. Find $f_x(0, 0)$, $f_y(0, 0)$, and the slope at the origin when you walk towards $(${p}, ${q})$. Give fractions, or 3 decimals.`, [['$f_x$', N(a / c), 0.0006], ['$f_y$', N(b / c), 0.0006], ['Slope', N(v / c), 0.0006]], [`Along the $x$-axis $f = ${fr(a, c)}x$, and along the $y$-axis $f = ${fr(b, c)}y$. These give the two partial derivatives.`, `Towards $(${p}, ${q})$, at distance $s$, $x = ${fr(p, h)}s$ and $y = ${fr(q, h)}s$. Then $f = ${V}s$.`, `A plane with those two slopes would rise by $${fr(a * p + b * q, h * c)}$ for each unit in that direction, not $${V}$.`, 'So both partial derivatives exist, and still there is no tangent plane. The partial derivatives are not continuous here.']);
      }],
      [1950, 130, (r) => {
        const a = nonzero(r, -9, 9), b = nonzero(r, -9, 9), c = nonzero(r, -9, 9), d = int(r, 1, 4), U = fr(b + c * d * d, d * d); if (b === a * d * d || !(b + c * d * d) || !(a + c)) return null;
        return nums(`$f(x, y) = \\frac{xy(${plus(term(a, 'x^2'), term(b, 'y^2'))})}{x^2 + ${d === 1 ? '' : d * d}y^2} ${c < 0 ? '-' : '+'} ${K(Math.abs(c))}xy$ and $f(0, 0) = 0$. Find $f_{xy}(0, 0)$, first $x$ and then $y$, and $f_{yx}(0, 0)$. Give fractions, or 3 decimals.`, [['$f_{xy}$', N(b / d ** 2 + c), 0.0006], ['$f_{yx}$', a + c]], [`For $f_{xy}$ we need $f_x$ along the $y$-axis. Near $x = 0$, $f$ is close to $x \\cdot \\frac{${K(b)}y^3}{${d === 1 ? '' : d * d}y^2} ${c < 0 ? '-' : '+'} ${K(Math.abs(c))}xy$, so $f_x(0, y) = ${U === '1' ? '' : U === '-1' ? '-' : U}y$.`, `Its slope in $y$ is $f_{xy}(0, 0) = ${U}$.`, `For $f_{yx}$ we need $f_y$ along the $x$-axis. Near $y = 0$, $f$ is close to $${K(a)}xy ${c < 0 ? '-' : '+'} ${K(Math.abs(c))}xy$, so $f_y(x, 0) = ${K(a + c)}x$ and $f_{yx}(0, 0) = ${a + c}$.`, 'They differ, because the second derivatives are not continuous at the origin. The theorem needs that.']);
      }],
    ] },
  ],
};
