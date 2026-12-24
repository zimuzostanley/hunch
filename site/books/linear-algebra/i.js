// Fifth pass: hard problems with a short key, taught in site/lessons/linear-algebra/o.js.
import { F, K, L, M, N, Or, P, S, V, by, co, dot, gcd, int, minus, nonzero, par, pick, plus, sample, skill, sum, tick } from './lib.js';
import { an } from './e.js';

const list = (n, f = (i) => i) => Array.from({ length: n }, (_, i) => f(i)), $ = (s) => `$${s}$`, range = (a, b) => list(b - a + 1, (i) => a + i), rising = (v) => [...v].sort((a, b) => a - b), many = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;
const TRI = [[3, 4, 5], [4, 3, 5], [-3, 4, 5], [4, -3, 5], [5, 12, 13], [12, -5, 13], [8, 15, 17], [-8, 15, 17]], WIDE = [[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25]];

// ---------- 16: how much is lost at each step
const powerLoss = [
  [1850, 85, (r) => {
    const n = int(r, 5, 60), k = int(r, 2, 9), c = Math.ceil(n / k), A = pick(r, ['A', 'B', 'M', 'N']); if (k >= n) return null;
    return Or(`If the $${n} \\times ${n}$ matrix $${A}$ has $${A}^${k} = 0$, then its rank is at most ${n - c}.`, [`Call the dimension of the nullspace $d$. The rank of $${A}$ is then $${n} - d$.`, `One more factor $${A}$ loses only what lies in the nullspace: at most $d$ dimensions.`, `So of the ${n} dimensions at least $${n} - ${k}d$ are left after ${k} factors.`, `But nothing is left, so $${k}d \\ge ${n}$${n % k ? `, and since $d$ is whole,` : ', so'} $d \\ge ${c}$.`, `So the rank $${n} - d$ is at most $${n} - ${c} = ${n - c}$.`], ['Every step can lose the same amount again, never more than the first one did', 'The bound is reached when the losses are as equal as they can be'], { data: { n, k, c } });
  }],
  [2100, 110, (r) => {
    const n = int(r, 7, 150), k = int(r, 3, 9), j = int(r, 1, Math.min(3, k - 1)), q = Math.floor(n / k), s = n % k, loss = list(k, (i) => q + (i < s ? 1 : 0)), rk = sum(loss.slice(j)), p = j === 1 ? 'A' : `A^${j}`; if (!s || k > n) return null;
    return N(`$A$ is ${an(n)} $${n} \\times ${n}$ matrix with $A^${k} = 0$. What is the largest rank that $${p}$ can have?`, rk, [`Each factor $A$ loses the part of what is left that lies in the nullspace. What is left only shrinks, so the losses never grow from step to step`, `After ${k} steps all ${n} dimensions are gone: the ${k} losses add up to ${n}`, `To keep much after ${many(j, 'step')}, lose as evenly as possible: $${n} = ${loss.join(' + ')}$`, `What is left after ${many(j, 'step')} is what is still to be lost: $${loss.slice(j).join(' + ')} = ${rk}$`], { data: { n, k, j } });
  }],
];

// ---------- 16: unknown matrices between two conditions
const bothSides = [
  [1850, 60, (r) => {
    const m = int(r, 2, 9), n = int(r, 3, 9), a = int(r, 1, Math.min(m, n - 1)), p = int(r, 2, 9), right = r() < 0.5, d = n - a; if (m === n || n === p) return null;
    const wrongs = [n * p - a, a * p, d, d * d, d * m, n * p, (n - a) * p + 1].filter((x) => x > 0);
    return right ? K(r, `$A$ is a fixed $${m} \\times ${n}$ matrix of rank ${a}. The $${n} \\times ${p}$ matrices $X$ with $AX = 0$ form a space. What is its dimension?`, d * p, wrongs, [`$AX = 0$ says: every column of $X$ lies in the nullspace of $A$`, `The nullspace has dimension $${n} - ${a} = ${d}$, so each column is chosen with ${many(d, 'free number')}`, `$X$ has ${p} columns: $${d} \\cdot ${p} = ${d * p}$`], { data: { side: 'left' } })
      : K(r, `$B$ is a fixed $${n} \\times ${m}$ matrix of rank ${a}. The $${p} \\times ${n}$ matrices $X$ with $XB = 0$ form a space. What is its dimension?`, d * p, wrongs, [`$XB = 0$ says: every row of $X$ is perpendicular to the columns of $B$, so it lies in the left nullspace of $B$`, `That space has dimension $${n} - ${a} = ${d}$, so each row is chosen with ${many(d, 'free number')}`, `$X$ has ${p} rows: $${d} \\cdot ${p} = ${d * p}$`], { data: { side: 'right' } });
  }],
  [2150, 110, (r) => {
    const n = int(r, 3, 12), p = int(r, 3, 12), a = int(r, 1, n - 1), b = int(r, 1, p - 1), c = n - a, d = p - b; if (c === 1 && d === 1) return null; const same = n === p, sq = same ? `$A$ and $B$ are both $${n} \\times ${n}$, with ranks ${a} and ${b}` : `$A$ is $${n} \\times ${n}$ with rank ${a} and $B$ is $${p} \\times ${p}$ with rank ${b}`;
    return F(`${sq}. All $${n} \\times ${p}$ matrices $X$ with $AX = 0$ and $XB = 0$ form a space. Find its dimension, and the largest rank such an $X$ can have.`, [['dimension', c * d], ['largest rank', Math.min(c, d)]], [`The columns of $X$ lie in the nullspace of $A$, of dimension $${n} - ${a} = ${c}$. The rows lie in the left nullspace of $B$, of dimension $${p} - ${b} = ${d}$`, `Put a basis of the first into the columns of $U$ and a basis of the second into the rows of $W$. Then $X = UCW$ with a free $${c} \\times ${d}$ matrix $C$ in the middle`, `Different $C$ give different $X$, so the dimension is $${c} \\cdot ${d} = ${c * d}$`, `$U$ and $W$ lose nothing, so $X$ has the rank of $C$: at most ${Math.min(c, d)}`], { data: { n, p, a, b } });
  }],
];

// ---------- 21: Vandermonde's determinant
const row3 = (x) => [1, x, x * x];
const vandermonde = [
  [1650, 50, (r) => {
    const [a, b] = sample(r, range(-12, 12), 2), t = (x, y) => { const [p, q] = rising([x, y]); return `$${p}$ and $${q}$`; }, at = int(r, 0, 2), rows = [row3(a), row3(b)]; rows.splice(at, 0, [1, 't', 't^2']); if (a === -b || !a || !b) return null;
    return K(r, `For which values of $t$ is the determinant of $${M(rows)}$ zero?`, t(a, b), [t(-a, -b), `only $${a}$`, `only $${b}$`, t(0, a), t(a + b, a * b), t(a * a, b * b)].filter((x) => x !== t(a, b)), [`Put $t = ${a}$: two rows are equal, so the determinant is 0. The same happens for $t = ${b}$`, 'Expanded along the row with $t$, the determinant is a polynomial of degree 2 in $t$', `The number in front of $t^2$ is $\\pm(${b} - ${P(a)}) \\ne 0$, so it has no more than two zeros`]);
  }],
  [2000, 100, (r) => {
    const x = sample(r, range(-4, 8), 4), use = r() < 0.6 ? rising(x) : x, f = []; for (let j = 1; j < 4; j++) for (let i = 0; i < j; i++) f.push(use[j] - use[i]); const d = f.reduce((a, b) => a * b, 1); if (Math.abs(d) > 9000) return null;
    return N(`Find the determinant of $${M(use.map((t) => [1, t, t * t, t ** 3]))}$. Look at how the rows are made before you eliminate.`, d, [`Each row is $1, x, x^2, x^3$ for $x = ${use.join(', ')}$`, 'Let the last $x$ vary. The determinant is a cubic in it, and it is 0 when the last row equals an earlier one. So it contains a factor (last $x$ minus earlier $x$) for each earlier row', 'The number in front of the cubic is the same determinant one size smaller. So the whole is the product of all differences, later minus earlier', `$${f.map(P).join(' \\cdot ')} = ${d}$`], { data: { use } });
  }],
];

// ---------- 23: two projections added
const twoShadows = [
  [1700, 60, (r) => {
    const line = () => { const [x, y, n] = pick(r, WIDE), j = int(r, 1, 4), s = pick(r, [1, -1]); return r() < 0.5 ? [j * x, s * j * y, j * n, n] : [s * j * y, j * x, j * n, n]; }, a = line(), b = line(), k = a[3] * b[3] / gcd(a[3], b[3]); if (k > 100) return null; const to = (w) => w.slice(0, 2).map((x) => Math.round((x * k) / w[2])), u = to(a), v = to(b), c = dot(u, v); if (!c || par(u, v)) return null; const low = (w) => { const g = gcd(Math.abs(w[0]), Math.abs(w[1])) || 1; return w.map((x) => x / g + 0); }, good = [plus(u, v), minus(u, v)].map(low), right = pick(r, good), bad = [a.slice(0, 2), b.slice(0, 2), plus(u, by(2, v)), minus(by(2, u), v), [-v[1], v[0]], [-u[1], u[0]]].map(low).filter((w) => !good.some((g) => par(g, w)) && w.some(Boolean));
    return K(r, `$P$ projects the plane onto the line through $${V(a.slice(0, 2))}$, and $Q$ onto the line through $${V(b.slice(0, 2))}$. Which vector is an eigenvector of $P + Q$?`, $(V(right)), bad.map((w) => $(V(w))), [`The arrows have lengths ${a[2]} and ${b[2]}. Make them equally long: $\\vec u = ${V(u)}$ and $\\vec v = ${V(v)}$. Then $\\vec u + \\vec v$ and $\\vec u - \\vec v$ point halfway between the two lines`, 'An arrow halfway between the lines has equally long shadows on both. The shadows lean to opposite sides by the same angle, so their sum points along the arrow again', `$\\vec u + \\vec v = ${V(plus(u, v))}$ and $\\vec u - \\vec v = ${V(minus(u, v))}$ are the two directions`]);
  }],
  [2100, 110, (r) => {
    const angle = r() < 0.5, diff = r() < 0.45, t = int(r, 3, 17) * 5, [a, b] = sample(r, TRI, 2), c = angle ? Math.cos((t * Math.PI) / 180) : Math.abs(dot(a.slice(0, 2), b.slice(0, 2))) / (a[2] * b[2]), s = Math.sqrt(1 - c * c); if (c < 0.05 || s < 0.05) return null; const n = int(r, 1, 9), op = diff ? `${co(n)}P - ${co(n)}Q` : `${co(n)}P + ${co(n)}Q`, where = angle ? `two lines that meet at $${t}^\\circ$` : `the lines through $${V(a.slice(0, 2))}$ and $${V(b.slice(0, 2))}$`, hi = n * (diff ? s : 1 + c), lo = n * (diff ? -s : 1 - c);
    return F(`$P$ and $Q$ project the plane onto ${where}. Find the two eigenvalues of $${op}$.`, [['larger', hi], ['smaller', lo]], diff ? [`${angle ? '' : `The angle $\\theta$ between the lines has $\\cos\\theta = \\frac{${Math.abs(dot(a.slice(0, 2), b.slice(0, 2)))}}{${a[2] * b[2]}}$. `}Both projections have trace 1, so $P - Q$ has trace 0: its eigenvalues are $\\mu$ and $-\\mu$`, '$2\\mu^2$ is the trace of $(P - Q)^2$. With $P^2 = P$ and $Q^2 = Q$ that is $1 + 1 - 2\\operatorname{tr}(PQ)$', '$\\operatorname{tr}(PQ) = \\cos^2\\theta$: down to one line and back costs a factor $\\cos\\theta$ twice', `So $\\mu = \\sin\\theta \\approx ${s.toFixed(4)}$${n > 1 ? `, and the factor ${n} multiplies both` : ''}`] : [`${angle ? '' : `The angle $\\theta$ between the lines has $\\cos\\theta = \\frac{${Math.abs(dot(a.slice(0, 2), b.slice(0, 2)))}}{${a[2] * b[2]}}$. `}Take a unit arrow halfway between the lines. Each shadow has length $\\cos\\frac\\theta2$`, 'The two shadows add up to an arrow in the same direction, of length $2\\cos^2\\frac\\theta2 = 1 + \\cos\\theta$', 'The arrow halfway the other way round gives $2\\sin^2\\frac\\theta2 = 1 - \\cos\\theta$. Check: together 2, the trace', `$1 \\pm ${c.toFixed(4)}$${n > 1 ? `, and the factor ${n} multiplies both` : ''}`], { data: { c, s, n, diff } });
  }],
];

// ---------- 26: interlacing
const interlace = [
  [1850, 70, (r) => {
    const l = rising(sample(r, range(-6, 20), 4)), inside = () => list(3, (i) => int(r, l[i], l[i + 1])), right = inside(); if (l.slice(1).some((x, i) => x - l[i] < 2)) return null;
    const bad = []; for (let t = 0; t < 40 && bad.length < 6; t++) { const w = inside(), i = int(r, 0, 2); w[i] = r() < 0.5 ? l[i] - int(r, 1, 3) : l[i + 1] + int(r, 1, 3); if (w[0] <= w[1] && w[1] <= w[2]) bad.push(w.join(', ')); }
    return K(r, `A symmetric $4 \\times 4$ matrix has the eigenvalues $${l.join(',\\ ')}$. Its last row and column are deleted. Which list can be the eigenvalues of the $3 \\times 3$ matrix that is left?`, $(right.join(',\\ ')), bad.map((w) => $(w.replaceAll(', ', ',\\ '))), ['The new eigenvalues lie between the old ones, one in each gap. Ends are allowed', `The gaps here: $${list(3, (i) => `[${l[i]}, ${l[i + 1]}]`).join(',\\ ')}$`, 'Why: the small matrix takes the same values $\\vec x \\cdot A\\vec x$, but only on unit vectors whose last entry is 0. One condition can shift a rank in the list by one place, no further']);
  }],
  [2200, 100, (r) => {
    const n = int(r, 4, 6), cut = n > 4 && r() < 0.5 ? 2 : 1, m = n - cut, l = rising(sample(r, range(-9, 30), n)), i = int(r, 0, m - 1), top = r() < 0.5, k = top ? m - i : i + 1, name = ['', 'smallest', 'second smallest', 'third smallest', 'fourth smallest', 'fifth smallest'], big = ['', 'largest', 'second largest', 'third largest', 'fourth largest', 'fifth largest'];
    return F(`A symmetric $${n} \\times ${n}$ matrix has the eigenvalues $${l.join(',\\ ')}$. ${cut === 1 ? 'Its last row and last column are' : 'Its last two rows and last two columns are'} deleted. Between which numbers must the ${(top ? big : name)[k]} eigenvalue of the rest lie?`, [['from', l[i]], ['to', l[i + cut]]], [`${cut === 1 ? 'One deletion' : 'Each deletion'} puts the new eigenvalues between the old ones: one in each gap`, `Counted from below, it is number ${i + 1} of the ${m} that are left`, cut === 1 ? `Number ${i + 1} lies between the old numbers ${i + 1} and ${i + 2}: $${l[i]}$ and $${l[i + 1]}$` : `After one deletion number ${i + 1} lies between the old numbers ${i + 1} and ${i + 2}. After the second it lies between numbers ${i + 1} and ${i + 2} of that list, so between the old numbers ${i + 1} and ${i + 3}: $${l[i]}$ and $${l[i + 2]}$`, 'Both ends can be reached: a diagonal matrix keeps every eigenvalue except the deleted ones'], { data: { l, m, i } });
  }],
];

// ---------- 29: a changed matrix and its stretches
const stretchChange = [
  [1800, 75, (r) => {
    const v = sample(r, range(2, 40), 3).sort((a, b) => b - a), e = int(r, 1, 12), [a, b, c] = v, s = (t, ok, why) => S(t, ok, why, 'weyl', {}); if (a - b < 2 || b - c < 2 || e === c) return null;
    const st = [s(`$A + E$ is invertible.`, e < c, e < c ? `The nearest singular matrix is at distance ${c}, and $E$ is smaller than that.` : `The nearest singular matrix is at distance ${c}, and $E$ may reach that far.`), s(`The largest singular value of $A + E$ is at most ${a + e}.`, true, 'A vector gets at most the stretch of $A$ plus the stretch of $E$.'), s(`The largest singular value of $A + E$ is at least ${a}.`, false, `It can fall as far as ${Math.max(a - e, 0)}: $E$ may work against $A$.`), s(`The second singular value of $A + E$ is at most ${b + e}.`, true, `$A$ is at distance ${b} from a matrix of rank 1, so $A + E$ is at distance at most ${b + e} from it.`), s(`The second singular value of $A + E$ is less than the largest singular value of $A$.`, b + e < a, b + e < a ? `It is at most ${b} + ${e} = ${b + e}.` : `It can be as large as ${b} + ${e} = ${b + e}.`), s(`Every singular value of $A + E$ differs from that of $A$ by exactly ${e}.`, false, `By at most ${e}. Some may not move at all.`), s('$A + E$ has the same singular vectors as $A$.', false, 'Only the lengths are held in place. The directions may turn.')];
    return tick(r, `The $3 \\times 3$ matrix $A$ has singular values ${v.join(', ')}. A matrix $E$ is added. All you know about $E$ is that its largest singular value is at most ${e}. Which must be true?`, st, { words: ['true', 'not always true'] });
  }],
  [2200, 100, (r) => {
    const n = int(r, 3, 5), v = sample(r, range(1, 60), n).sort((a, b) => b - a), name = ['largest', 'second', 'third', 'fourth', 'fifth'], i = int(r, 0, n - 1), kind = r() < 0.65;
    if (kind) { const e = int(r, 2, 14); return F(`$A$ is $${n} \\times ${n}$ with singular values ${v.join(', ')}. A matrix $E$ is added whose largest singular value is at most ${e}. Between which numbers must the ${name[i]} singular value of $A + E$ lie?`, [['from', Math.max(0, v[i] - e)], ['to', v[i] + e]], [`Singular value number ${i + 1} is the distance from ${i ? `the matrices of rank ${i}${i > 1 ? ' or less' : ''}` : 'the zero matrix'}, measured by the largest stretch`, `Adding $E$ is a step of length at most ${e}. A step of ${e} changes a distance by at most ${e}`, `So it stays between $${v[i]} - ${e}${v[i] < e ? `$, which is below 0 and so means 0, and $` : ` = ${v[i] - e}$ and $`}${v[i]} + ${e} = ${v[i] + e}$`, 'The other singular values play no part'], { data: { kind: 0, v, i, e } }); }
    const j = Math.min(i, n - 2), gap = v[j] - v[j + 1]; return F(`$A$ is $${n} \\times ${n}$ with singular values ${v.join(', ')}. You add a matrix $E$ so that the ${name[j]} and the ${name[j + 1]} singular value of $A + E$ are equal. How large must the largest singular value of $E$ be at least? And how large to make $A + E$ singular?`, [['equal', gap / 2], ['singular', v[n - 1]]], [`Adding $E$ moves no singular value by more than the largest stretch $e$ of $E$`, `To meet, $${v[j]}$ and $${v[j + 1]}$ must together move ${gap}. Each moves at most $e$, so $2e \\ge ${gap}$`, `$e = ${gap / 2}$ is enough: change only these two stretches, to $${(v[j] + v[j + 1]) / 2}$ both`, `Singular means that the smallest one, ${v[n - 1]}, reaches 0. That takes ${v[n - 1]}`], { data: { kind: 1, v, j } });
  }],
];

// ---------- 37: an equation whose unknown is a matrix
const matrixUnknown = [
  [1850, 60, (r) => {
    const l = nonzero(r, -9, 9), m = nonzero(r, -9, 9), kind = int(r, 0, 2), a = pick(r, [1, 1, 2, 3]), b = pick(r, [1, 1, 2, 3]), val = kind === 0 ? a * l + b * m : kind === 1 ? a * l - b * m : l * m, name = kind === 2 ? 'AXB' : `${co(a)}AX ${kind ? '-' : '+'} ${co(b)}XB`, o = (x) => (x === 0 ? '$0$' : `$${co(x)}X$`), wrongs = [a * l + b * m, a * l - b * m, l * m, a * l, b * m, l + m, l - m, a * b * l * m, -val, val + 1].filter((x) => x !== val).map(o);
    return K(r, `$A\\vec v = ${co(l)}\\vec v$ and $\\vec w^{\\mathsf T}B = ${co(m)}\\vec w^{\\mathsf T}$. Let $X = \\vec v\\vec w^{\\mathsf T}$, a column times a row. What is $${name}$?`, o(val), wrongs, [`$A$ meets only the column: $AX = (A\\vec v)\\vec w^{\\mathsf T} = ${co(l)}X$`, `$B$ meets only the row: $XB = \\vec v(\\vec w^{\\mathsf T}B) = ${co(m)}X$`, kind === 2 ? `One after the other: $${P(l)} \\cdot ${P(m)} = ${val}$` : `Together: $${a === 1 ? '' : `${a} \\cdot `}${P(l)} ${kind ? '-' : '+'} ${b === 1 ? '' : `${b} \\cdot `}${P(m)} = ${val}$`, '$X$ is an eigenvector of the whole operation, though it is a matrix']);
  }],
  [2250, 120, (r) => {
    const n = int(r, 3, 5), m = int(r, 3, 5), kind = int(r, 0, 1), a = list(n, () => int(r, -5, 5)), b = list(m, () => int(r, -5, 5)), hit = (x, y) => (kind ? x === y : x + y === 0), pairs = a.flatMap((x) => b.filter((y) => hit(x, y)).map((y) => [x, y])), ask = (v) => rising(v).join(',\\ '); if (pairs.length < 1 && r() < 0.8) return null; if (pairs.length === 1 && r() < 0.5) return null;
    const eq = kind ? 'AX = XB' : 'AX + XB = 0', seen = [...new Set(pairs.map((p) => p.join()))].map((p) => p.split(',').map(Number)), cnt = (v, x) => v.filter((y) => y === x).length;
    return N(`$A$ is $${n} \\times ${n}$ with the eigenvalues $${ask(a)}$, and $B$ is $${m} \\times ${m}$ with the eigenvalues $${ask(b)}$, each written as often as it counts. Both can be diagonalised. What is the dimension of the space of all $${n} \\times ${m}$ matrices $X$ with $${eq}$?`, pairs.length, [`Take an eigenvector $\\vec v$ of $A$ for $\\lambda$ and a row $\\vec w^{\\mathsf T}$ with $\\vec w^{\\mathsf T}B = \\mu\\vec w^{\\mathsf T}$. For $X = \\vec v\\vec w^{\\mathsf T}$ the ${kind ? 'difference $AX - XB$ is $(\\lambda - \\mu)X$' : 'sum $AX + XB$ is $(\\lambda + \\mu)X$'}`, `These ${n * m} products are a basis of all $${n} \\times ${m}$ matrices. So the solutions are spanned by the products with ${kind ? '$\\lambda = \\mu$' : '$\\lambda + \\mu = 0$'}`, seen.length ? `Such pairs: ${seen.map(([x, y]) => { const p = cnt(a, x), q = cnt(b, y); return `$${x}$ with $${y}$${p * q > 1 ? ` ($${p} \\cdot ${q}$ products)` : ''}`; }).join(', ')}` : 'There is no such pair', `The dimension is ${pairs.length}${pairs.length ? '' : ', so only $X = 0$ solves it'}`], { data: { a, b, kind } });
  }],
];

// ---------- 29 and 33: one more level each for two skills of h.js
/** A polar decomposition whose first part turns the plane over. */
export const polarFlip = [1750, 65, (r) => {
  const [a, b, n] = pick(r, TRI), p = int(r, 1, 6), q = nonzero(r, -4, 4), s = int(r, 1, 6), S0 = [[p, q], [q, s]], refl = [[a, b], [b, -a]], turn = [[a, -b], [b, a]], times = (A, B) => A.map((w) => B[0].map((_, j) => w[0] * B[0][j] + w[1] * B[1][j])); if (p * s - q * q < 1) return null; const flip = r() < 0.7, Q = flip ? refl : turn, A = times(Q, S0), P0 = S0.map((w) => w.map((x) => n * x)), f = (X) => `\\frac{1}{${n}}${M(X)}`, o = (X, w) => `$${f(X)}$, ${w}`, neg = Q.map((w) => w.map((x) => -x)), D = A[0][0] * A[1][1] - A[0][1] * A[1][0], T2 = (X) => [[X[0][0], X[1][0]], [X[0][1], X[1][1]]];
  return K(r, `$A = ${M(A)}$ is split as $A = QP$ with $Q$ orthogonal and the stretch $P = ${M(P0)}$. What is $Q$, and what does it do?`, o(Q, flip ? 'a reflection' : 'a rotation'), [o(Q, flip ? 'a rotation' : 'a reflection'), o(flip ? turn : refl, flip ? 'a rotation' : 'a reflection'), o(neg, flip ? 'a rotation' : 'a reflection'), o(flip ? turn : T2(turn), flip ? 'a reflection' : 'a rotation')], [`$Q = AP^{-1} = ${f(Q)}$`, `$\\det P$ is always positive, so $\\det Q$ has the sign of $\\det A = ${D}$`, flip ? '$\\det Q = -1$: the plane is turned over. A stretch along two lines can never do that, so it has to be in $Q$' : '$\\det Q = 1$: a rotation'], { data: { flip } });
}];
/** What the QR algorithm leaves of a complex pair. */
export const qrBlock = [1800, 80, (r) => {
  const re = int(r, -6, 6), im = int(r, 1, 6), k = int(r, -4, 4), w = im * im + k * k, d = pick(r, range(1, w).filter((x) => w % x === 0)), sign = r() < 0.5 ? 1 : -1, B = [[re + k, -sign * (w / d)], [sign * d, re - k]], last = nonzero(r, -9, 9), up = [nonzero(r, -9, 9), nonzero(r, -9, 9)], low = last * last > re * re + im * im, A = low ? [[last, ...up], [0, ...B[0]], [0, ...B[1]]] : [[...B[0], up[0]], [...B[1], up[1]], [0, 0, last]]; if (Math.max(...B.flat().map(Math.abs)) > 30) return null; const z = re ** 2 + im ** 2; if (last * last === z) return null;
  return F(`The QR algorithm runs on a real $3 \\times 3$ matrix. After many steps the zeros below stay, but the other entry under the diagonal does not fade: $${M(A)}$. Find the real eigenvalue, and the complex pair $a \\pm bi$ with $b > 0$.`, [['real', last], ['$a$', re], ['$b$', im]], [`A corner of zeros splits the eigenvalues: ${last} stands alone, and the block $${M(B)}$ has the other two`, `The block has trace $${2 * re}$ and determinant $${P(B[0][0])} \\cdot ${P(B[1][1])} - ${P(B[0][1])} \\cdot ${P(B[1][0])} = ${z}$`, `$${L([1, -2 * re, z], ['\\lambda^2', '\\lambda', ''])} = 0$ gives $\\lambda = ${re} \\pm ${co(im)}i$`, 'The steps use real numbers only, so complex eigenvalues can never appear on the diagonal. They stay in a $2 \\times 2$ block'], { data: { A } });
}];

export default {
  16: [skill('power-loss', 'What is lost at each step', '16.3', powerLoss), skill('both-sides', 'Conditions from both sides', '16.4', bothSides)],
  21: [skill('vandermonde', 'Vandermonde’s determinant', '21.5', vandermonde)],
  23: [skill('two-shadows', 'Two projections added', '23.5', twoShadows)],
  26: [skill('interlacing', 'Eigenvalues between eigenvalues', '26.3', interlace)],
  29: [skill('stretch-change', 'How far a stretch can move', '29.7', stretchChange)],
  37: [skill('matrix-unknown', 'When the unknown is a matrix', '37.8', matrixUnknown)],
};
