// Chapter 35, third pass: why the divergence theorem and Stokes' theorem hold, and what counts as flow through a surface.
import { int, nonzero, num, pick, plus, term } from './lib.js';
import { orderQ, pickQ } from './dk.js';

const par = (x) => (x < 0 ? `(${x})` : `${x}`), vec3 = (a) => `(${a.join(',\\ ')})`;
/** A field whose divergence is easy to read off, with parts that add nothing to it. */
const spreading = (r) => { const [a, b, c] = [nonzero(r, -6, 6), nonzero(r, -9, 9), nonzero(r, -6, 6)], [p, q, s] = pick(r, [['yz', 'e^z', 'xy^2'], ['e^y', 'x^2z', '\\cos x'], ['z^3', 'x', 'x^2y'], ['y^2', '\\sin z', 'e^x']]); return { F: vec3([plus(term(a, 'x^2'), p), plus(term(b, 'y'), q), plus(term(c, 'z^2'), s)]), parts: [term(2 * a, 'x'), term(b), term(2 * c, 'z')], div: plus(term(2 * a, 'x'), term(b), term(2 * c, 'z')) }; };
/** F = (az + by, cx + dz, ex + fy): its curl is the constant (f - d, a - e, c - b). */
const turning = (r) => { const [a, b, c, d, e, f] = [0, 0, 0, 0, 0, 0].map(() => int(r, -5, 5)), P = [plus(term(b, 'y'), term(a, 'z')), plus(term(c, 'x'), term(d, 'z')), plus(term(e, 'x'), term(f, 'y'))]; return { F: vec3(P.map((p) => p || '0')), curl: [f - d, a - e, c - b] }; };

export default { n: 35, lessons: { 'skins-and-rims': '35.4', 'line-integrals': '35.6' }, rungs: {
  'line-integrals': [
    [1300, 60, (r) => {
      const S = Array.from({ length: 4 }, () => [int(r, -4, 4), int(r, -4, 4)]), F = Array.from({ length: 4 }, () => [int(r, -5, 5), int(r, -5, 5)]), W = S.map((s, i) => s[0] * F[i][0] + s[1] * F[i][1]), v = W.reduce((a, b) => a + b, 0); if (S.some((s) => !s[0] && !s[1]) || !W.some((w) => w < 0) || !W.some((w) => w > 0) || S.reduce((a, s) => a + s[0], 0) === 0) return null;
      return num('A bending path is replaced by four short straight steps. The table gives each step and the force measured there. About how much work does the force do along the path?', v, ['Only the part of the force along the step counts. Force dot step gives just that part times the length of the step.', `Step by step: ${W.map((w, i) => `$${S[i][0]} \\cdot ${par(F[i][0])} + ${par(S[i][1])} \\cdot ${par(F[i][1])} = ${w}$`).join(', ')}.`, `Together: $${W.map((w, i) => (i ? par(w) : w)).join(' + ')} = ${v}$. Where the number is negative the force holds back.`, 'The line integral $\\int_C \\mathbf F \\cdot d\\mathbf r$ is what such sums tend to when the steps get shorter.'], { show: { table: { head: ['step', 'force'], rows: S.map((s, i) => [`(${s.join(', ')})`, `(${F[i].join(', ')})`]) } } });
    }],
  ],
  'skins-and-rims': [
    [1250, 50, (r) => {
      const [n, L] = pick(r, [[[1, 2, 2], 3], [[2, 1, 2], 3], [[2, 2, 1], 3], [[2, 3, 6], 7], [[6, 2, 3], 7], [[1, 4, 8], 9], [[4, 4, 7], 9], [[3, 4, 0], 5], [[0, 3, 4], 5], [[-2, 1, 2], 3], [[1, -2, 2], 3], [[2, 6, -3], 7]]), v = [int(r, -6, 6), int(r, -6, 6), int(r, -6, 6)], A = L * int(r, 1, 8), d = v[0] * n[0] + v[1] * n[1] + v[2] * n[2]; if (v.every((x) => !x)) return null; const ans = (A / L) * d;
      return num(`Water flows everywhere with the velocity $${vec3(v)}$ in metres per second. A flat window of ${A} square metres stands at a right angle to $${vec3(n)}$. How many cubic metres pass through it each second, counted as positive in the direction of that arrow?`, ans, ['Water that slides along the window does not pass through it. Only the part of the velocity at a right angle to the window counts.', `The arrow has the length ${L}. So the unit normal is $\\mathbf n = \\frac{1}{${L}}${vec3(n)}$.`, `$\\mathbf v \\cdot \\mathbf n = \\frac{${v.map((x, i) => `${i ? par(x) : x} \\cdot ${par(n[i])}`).join(' + ')}}{${L}} = \\frac{${d}}{${L}}$. Times the area ${A}: ${ans}.`, 'For a curved surface the same is done on each small piece, and the pieces are added up: $\\iint_S \\mathbf F \\cdot \\mathbf n\\,dS$.']);
    }],
    [1450, 90, (r) => {
      const { F, parts, div } = spreading(r), S = pick(r, ['a ball', 'a cube', 'a solid cone', 'a pyramid', 'an egg']);
      return orderQ(`Let $V$ be ${S}, and $\\mathbf F = ${F}$. The flux of $\\mathbf F$ outwards through the whole surface of $V$ is $\\iiint_V (${div})\\,dV$.`, [
        `Take one small box with the sides $dx$, $dy$ and $dz$. From its left to its right face the first component grows by about $${parts[0]}\\,dx$.`,
        `So this pair of faces lets out $${parts[0]}\\,dx\\,dy\\,dz$ in all. With the other two pairs the box lets out about $(${div})\\,dx\\,dy\\,dz$.`,
        `Fill $V$ with such boxes and add up what they let out. The total tends to $\\iiint_V (${div})\\,dV$ as the boxes shrink.`,
        'In this total every inner face is counted twice: what leaves one box there enters the next. These pairs cancel.',
        'So only the faces on the surface of $V$ are left in the total, and it is also the flux out of $V$.'], ['One total is read in two ways: box by box, and face by face.', 'This is the divergence theorem, also called the theorem of Gauss: $\\iint_{\\partial V} \\mathbf F \\cdot \\mathbf n\\,dS = \\iiint_V \\operatorname{div}\\mathbf F\\,dV$.', 'It is the fundamental theorem of calculus in space: inside things cancel, and the edge is left.']);
    }],
    [1550, 70, (r) => {
      const { F, curl } = turning(r), k = r() < 0.5, [a, b, c] = curl; if (!c || (!a && !b)) return null; const R = int(r, 1, 6), v = c * R * R, O = (x) => x === 0 ? '$0$' : `$${x === 1 ? '' : x === -1 ? '-' : x}\\pi$`, h = int(r, 2, 9);
      return pickQ(r, `$\\mathbf F = ${F}$. A ${k ? `dome with its top at the height ${h}` : `cone with its tip at the height ${h}`} stands on the circle $x^2 + y^2 = ${R * R}$ in the plane $z = 0$. What is the flux of $\\operatorname{curl}\\mathbf F$ upwards through it?`, O(v), [O(c), O(v * h), O((a + b + c) * R * R), O(2 * v), O(-v)], [`$\\operatorname{curl}\\mathbf F = ${vec3(curl)}$, the same everywhere.`, 'By the theorem of Stokes this flux is the work of $\\mathbf F$ round the rim. So it is the same for every surface with this rim, and the height does not matter.', `Take the easiest one, the flat disc. Its normal is $(0, 0, 1)$ and its area is $${R * R === 1 ? '' : R * R}\\pi$.`, `So the flux is $${c} \\times ${R * R}\\pi = ${v}\\pi$.`]);
    }],
    [1650, 100, (r) => {
      const { F, curl } = turning(r), S = pick(r, ['a dome', 'a cone without its base', 'a bent sheet', 'a bowl', 'a butterfly net']); if (curl.every((x) => !x)) return null;
      return orderQ(`Let $S$ be ${S} with the rim $C$, and $\\mathbf F = ${F}$. The work of $\\mathbf F$ once round $C$ is the flux of $${vec3(curl)}$ through $S$. (Seen from the side to which the normals of $S$ point, the round is anticlockwise.)`, [
        'Cut $S$ into tiles so small that each is almost flat, and walk once round the edge of every tile, always the same way round.',
        `Round one tile of area $dS$ with the normal $\\mathbf n$ the work is about $${vec3(curl)} \\cdot \\mathbf n\\,dS$. That is Green's theorem in the plane of the tile.`,
        `Add this up over all the tiles. The total tends to the flux of $${vec3(curl)}$ through $S$.`,
        'In this total every inner edge is walked twice, once in each direction. These two parts cancel.',
        'So only the edges on the rim are left in the total, and it is also the work round $C$.'], [`$${vec3(curl)}$ is $\\operatorname{curl}\\mathbf F$, whose three components are the spins in the three coordinate planes.`, "This is Stokes' theorem: $\\oint_{C} \\mathbf F \\cdot d\\mathbf r = \\iint_S \\operatorname{curl}\\mathbf F \\cdot \\mathbf n\\,dS$. Green's theorem is the case in which $S$ is flat.", 'The proof never asks what $S$ looks like inside. So two surfaces with the same rim give the same flux.']);
    }],
  ],
} };
