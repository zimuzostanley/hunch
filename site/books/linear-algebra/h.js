// Fourth pass: practice for the ideas in the book's boxes and applications, taught in site/lessons/linear-algebra/l.js and m.js.
import { F, K, L, M, N, P, S, V, adj, by, co, cross, det, dot, eqM, exact, full, gcd, grid, int, mT, mul, mv, nonzero, pick, plus, rankOf, sample, sg, shuffle, skill, sq, sum, tick, vec } from './lib.js';
import { an, choose4 } from './e.js'; import { polarFlip, qrBlock } from './i.js';

const list = (n, f = (i) => i) => Array.from({ length: n }, (_, i) => f(i)), T2 = (A) => A[0].map((_, j) => A.map((w) => w[j])), same = (a, b) => String(a) === String(b), two = (x) => String(Math.round(x * 100) / 100 + 0), $ = (s) => `$${s}$`, ten = (k) => `10^{${k}}`, is = (x) => (exact(x) ? '=' : '\\approx');
/** The square root of a whole number: 3 for 9, and a root sign for 10. */
const rt = (n) => (Number.isInteger(Math.sqrt(n)) ? `${Math.sqrt(n)}` : `\\sqrt{${n}}`), swing = (n) => (n === 1 ? '\\cos t' : Number.isInteger(Math.sqrt(n)) ? `\\cos ${Math.sqrt(n)}t` : `\\cos\\sqrt{${n}}\\,t`);
/** A fraction in lowest terms, as TeX. */
const fr = (a, b) => { const g = gcd(Math.abs(a), Math.abs(b)) || 1, s = a * b < 0 ? '-' : '', [p, q] = [Math.abs(a) / g, Math.abs(b) / g]; return q === 1 ? `${s}${p}` : `${s}\\frac{${p}}{${q}}`; };
const TRI = [[3, 4, 5], [4, 3, 5], [-3, 4, 5], [4, -3, 5], [5, 12, 13], [12, -5, 13], [8, 15, 17], [-8, 15, 17]], diag = (v) => v.map((x, i) => v.map((_, j) => (i === j ? x : 0)));

// ---------- 3: weights with limits
const limits = [
  [1000, 40, (r) => {
    const u = by(4, full(r, 2, 3)), w = by(4, full(r, 2, 3)), d = u[0] * w[1] - u[1] * w[0]; if (Math.abs(d) < 32) return null; const at = (a, b) => u.map((x, i) => (a * x + b * w[i]) / 4 + 0), good = [int(r, 1, 3), int(r, 1, 3)], bad = [[5, int(r, 1, 3)], [int(r, 1, 3), -1], [6, int(r, 0, 4)], [-1, int(r, 1, 3)], [int(r, 0, 3), 5], [int(r, 1, 3), -2]];
    return K(r, `Two lamps give the light $\\vec u = ${V(u)}$ and $\\vec w = ${V(w)}$ at full power. Each can be set anywhere from 0 to 1, and the lights add up. Which of these can be reached?`, $(V(at(...good))), bad.map((x) => $(V(at(...x)))), ['Write each target as $a\\vec u + b\\vec w$ and look at $a$ and $b$', `$${V(at(...good))} = ${fr(good[0], 4)}\\vec u + ${fr(good[1], 4)}\\vec w$: both weights lie between 0 and 1`, 'The others are in the span too, but need a weight below 0 or above 1']);
  }],
  [1150, 60, (r) => {
    const [a, b, c] = list(3, () => by(4, vec(r, 2, 4))), d = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]); if (Math.abs(d) < 64) return null; const s = int(r, 1, 2), t = int(r, 1, 3 - s), q = 4 - s - t, p = [0, 1].map((i) => (s * a[i] + t * b[i] + q * c[i]) / 4 + 0);
    return F(`The point $${V(p)}$ is a mix $a${V(a)} + b${V(b)} + c${V(c)}$ with $a + b + c = 1$. Find the three weights.`, [['$a$', s / 4], ['$b$', t / 4], ['$c$', q / 4]], ['Put $c = 1 - a - b$: two equations are left for $a$ and $b$', `$a${V(a.map((x, i) => x - c[i]))} + b${V(b.map((x, i) => x - c[i]))} = ${V(p.map((x, i) => x - c[i]))}$`, `So $a = ${s / 4}$, $b = ${t / 4}$ and $c = ${q / 4}$`, 'All are at least 0, so the point lies in the triangle of the three']);
  }],
];

// ---------- 5: a turn from three leans
const threeShears = [
  [1200, 45, (r) => {
    const q = int(r, 3, 80), p = int(r, 1, q - 1), k = pick(r, [1, -1]); if (gcd(p, q) > 1) return null; const lean = `\\begin{bmatrix}1 & ${fr(-k * p, q)} \\\\ 0 & 1\\end{bmatrix}`, d = q * q + p * p;
    return K(r, `Choose $s$ so that $${lean} \\begin{bmatrix}1 & 0 \\\\ s & 1\\end{bmatrix} ${lean}$ is a pure turn.`, $(fr(2 * k * p * q, d)), [[k * p, q], [2 * k * p, q], [k * (q * q - p * p), d], [-2 * k * p * q, d], [k * p * q, d]].map(([a, b]) => $(fr(a, b))), [`In a turn by $\\theta$ the outer leans are $-\\tan\\frac{\\theta}{2}$, so $t = \\tan\\frac{\\theta}{2} = ${fr(k * p, q)}$`, 'The middle lean is $\\sin\\theta = \\frac{2t}{1 + t^2}$', `$s = ${fr(2 * k * p * q, d)}$. Then the columns of the product have length 1 and are perpendicular`]);
  }],
  [1300, 60, (r) => {
    const x = int(r, 3, 40), y = int(r, 3, 40), a = int(r, 2, 9) / 10, b = int(r, 3, 9) / 10, half = (z) => Math.abs((Math.abs(z) % 1) - 0.5) < 1e-6; if (half(a * y)) return null; const x1 = x - Math.round(a * y); if (half(b * x1)) return null; const y1 = y + Math.round(b * x1); if (half(a * y1)) return null; const x2 = x1 - Math.round(a * y1);
    return F(`A picture is turned by three leans, and each lean moves a dot by a whole number of places. First $x \\to x - ${a}y$, then $y \\to y + ${b}x$, then $x \\to x - ${a}y$, with every shift rounded to the nearest whole number. Where does the dot $(${x}, ${y})$ end?`, [['$x$', x2 + 0], ['$y$', y1 + 0]], [`Shift by $${two(a * y)}$, rounded ${Math.round(a * y)}: $x = ${x1}$`, `Shift by $${two(b * x1)}$, rounded ${Math.round(b * x1)}: $y = ${y1}$`, `Shift by $${two(a * y1)}$, rounded ${Math.round(a * y1)}: $x = ${x2}$`, 'Each step slides whole rows or columns, so no two dots ever land on the same place']);
  }],
];

// ---------- 9: factor and solve
const neverInvert = [
  [1250, 50, (r) => {
    const n = int(r, 1, 90) * 30, c = int(r, 1, 8), m = (c * n) / pick(r, [1, 2, 3, 5, 6, 10]), lu = n ** 3 / 3 + m * n * n, inv = n ** 3 + m * n * n;
    return N(`Factoring ${an(n)} $${n} \\times ${n}$ matrix takes about $\\frac{n^3}{3}$ multiplications, working out its inverse about $n^3$. After that each right side costs $n^2$ either way. There are ${m} right sides. How many times as much work is the way over the inverse?`, inv / lu, [`Divide everything by $n^2$: factoring costs $\\frac{${n}}{3} = ${n / 3}$, inverting ${n}, and the right sides ${m}`, `$\\frac{${n} + ${m}}{${n / 3} + ${m}} ${is(inv / lu)} ${two(inv / lu)}$`, 'So the inverse never catches up, however many right sides there are']);
  }],
  [1350, 60, (r) => {
    const n = int(r, 6, 900), s = (t, ok, why) => S(t, ok, why, 'inv', {});
    const st = [s('$L$ and $U$ stay almost empty, with at most two diagonals each.', true, 'Without row swaps nothing appears outside the band.'), s('The inverse is as empty as the matrix.', false, 'In general the inverse of a band matrix is completely full.'), s(`Solving with $L$ and $U$ takes at most $4 \\cdot ${n} = ${4 * n}$ multiplications and divisions.`, true, 'Each row holds at most two numbers.'), s(`Multiplying a vector by the inverse takes about $${n}^2 = ${n * n}$ multiplications.`, true, 'All of its entries can be different from 0.'), s('Once $L$ and $U$ are known, every new right side needs a new factorisation.', false, 'The factors depend only on the matrix.'), s('Working out the inverse means solving a system for every column of $I$.', true, 'Column $k$ of the inverse solves $A\\vec x = \\vec e_k$.'), s('Solving usually leaves a larger error in $A\\vec x = \\vec b$ than multiplying by the computed inverse.', false, 'It is the other way round.')];
    return tick(r, `$A$ is an invertible $${n} \\times ${n}$ matrix with numbers only on the diagonal and next to it, and elimination needs no row swaps. Which are true?`, st);
  }],
];

// ---------- 14: growing a list into a basis
const extend = [
  [1250, 55, (r) => {
    // First choose which two standard arrows drop out: a mix of u and v that ends at place d makes e_d superfluous.
    const n = 4, [d1, d2] = sample(r, [1, 2, 3, 4], 2).sort((x, y) => x - y), ends = (d) => list(n, (i) => (i + 1 < d ? int(r, -3, 3) : i + 1 === d ? nonzero(r, -3, 3) : 0)), a = ends(d1), b = ends(d2), [al, be, ga, de] = [int(r, -2, 2), int(r, -2, 2), int(r, -2, 2), int(r, -2, 2)], dd = al * de - be * ga; if (Math.abs(dd) !== 1) return null; const mixed = (x, y) => list(n, (i) => x * a[i] + y * b[i] + 0), u = mixed(al, be), v = mixed(ga, de); if ([u, v].some((x) => x.filter(Boolean).length < 2 || x.some((t) => Math.abs(t) > 7))) return null; const back = (x, y) => L([x * dd + 0, y * dd + 0], ['\\vec u', '\\vec v']); const kept = [], have = [u, v]; list(n).forEach((i) => { const e = list(n, (j) => Number(i === j)); if (rankOf([...have, e]) > have.length) { have.push(e); kept.push(i + 1); } }); const all = [[1, 2], [1, 3], [1, 4], [2, 3], [2, 4], [3, 4]], name = (p) => `$\\vec e_${p[0]}$ and $\\vec e_${p[1]}$`;
    return K(r, `Go through the list $\\vec u, \\vec v, \\vec e_1, \\vec e_2, \\vec e_3, \\vec e_4$ from left to right and keep each arrow that is not a mix of the ones before. $\\vec u = ${V(u)}$ and $\\vec v = ${V(v)}$. Which standard arrows are kept?`, name(kept), all.filter((p) => !same(p, kept)).map(name), ['Put the six arrows into a matrix as columns and eliminate. The pivot columns are the ones that are kept. Or look for mixes of $\\vec u$ and $\\vec v$ that end early', `$${back(de, -be)} = ${V(a)}$. Its last entry that isn’t 0 is entry ${d1}, so $\\vec e_${d1}$ is a mix of $\\vec u$, $\\vec v$ and the standard arrows before it: dropped`, `$${back(-ga, al)} = ${V(b)}$ ends at entry ${d2}, so $\\vec e_${d2}$ is dropped too`, `A basis of $\\mathbb{R}^{4}$ has four arrows, so ${name(kept)} stay`]);
  }],
  [1350, 55, (r) => {
    const u = full(r, 3, 4), v = full(r, 3, 4), n = cross(u, v); if (!n.some(Boolean)) return null; const mixes = []; for (let a = -2; a <= 2; a++) for (let b = -2; b <= 2; b++) if (a && b) mixes.push([a, b]); const bad = sample(r, mixes, 3).map(([a, b]) => u.map((x, i) => a * x + b * v[i])), w = plus(pick(r, bad), pick(r, [[1, 0, 0], [0, 1, 0], [0, 0, 1], [-1, 0, 0], [0, -1, 0], [0, 0, -1]])).map((x) => x + 0); if (!dot(n, w)) return null;
    return K(r, `$\\vec u = ${V(u)}$ and $\\vec v = ${V(v)}$ are independent. Which arrow completes them to a basis of $\\mathbb{R}^{3}$?`, $(V(w)), bad.map((x) => $(V(x.map((y) => y + 0)))), ['It must stick out of the plane of $\\vec u$ and $\\vec v$', `A normal of that plane is $\\vec u \\times \\vec v = ${V(n)}$`, `$${V(n)} \\cdot ${V(w)} = ${dot(n, w)}$, which is not 0. The other three give 0, so they lie in the plane`]);
  }],
];

// ---------- 19: redundant features, held-out data, outliers, correlation
const redundant = [
  [1300, 45, (r) => {
    const c = pick(r, [-3, -2, 2, 3, 4, 5, 10]), w = vec(r, 2, 9), t = nonzero(r, -4, 4), g = ([a, b]) => a + c * b, right = [w[0] + c * t, w[1] - t].map((x) => x + 0), wrongs = [[w[0] + t, w[1] - t], [w[0] - t, w[1] - c * t], [w[0] + c * t, w[1] + t], [w[1], w[0]], [w[0] + c * t, w[1] - c * t]].filter((x) => g(x) !== g(w)).map((x) => $(V(x.map((y) => y + 0))));
    return K(r, `In a data table the second column is ${c} times the first. The weights $${V(w)}$ fit the data best. Which other weights give exactly the same predictions?`, $(V(right)), wrongs, [`A prediction is $w_1x + w_2 \\cdot ${P(c)}x = (w_1 ${sg(c)}w_2)x$`, `Only $w_1 ${sg(c)}w_2$ counts, and here it is $${g(w)}$`, `$${right[0]} ${sg(c)} \\cdot ${P(right[1])} = ${g(w)}$ as well. The step between them is a multiple of $${V([c, -1])}$, the nullspace of the table`]);
  }],
  [1400, 55, (r) => {
    const w = vec(r, 4, 20), b = nonzero(r, -9, 9); w[3] = b; const names = pick(r, [['red', 'green', 'blue'], ['bus', 'train', 'car'], ['north', 'south', 'west'], ['cat', 'dog', 'horse']]);
    return F(`A model predicts $w_0$ plus a bonus for the kind: $w_0 = ${w[0]}$, ${names[0]} ${w[1]}, ${names[1]} ${w[2]}, ${names[2]} ${b}. Every item has exactly one kind. Someone wants the bonus of ${names[2]} to be 0, with all predictions unchanged. What do the other three become?`, [['$w_0$', w[0] + b], [names[0], w[1] - b], [names[1], w[2] - b]], ['The three columns of 0s and 1s add up to the column of ones, so weights can be moved between them', `Take $${b}$ off all three bonuses and add it to $w_0$`, `A ${names[0]} item still gets $${w[0]} ${sg(w[1])} = ${w[0] + b} ${sg(w[1] - b)}$`, 'Leaving out one kind makes the weights unique']);
  }],
];
const heldOut = [
  [1200, 40, (r) => {
    const n = 5, tr = [int(r, 60, 95)], te = []; for (let i = 1; i < n; i++) tr.push(Math.max(1, Math.round(tr[i - 1] * (0.35 + 0.4 * r())))); const best = int(r, 1, 3), low = tr[best] + int(r, 3, 12); list(n).forEach((i) => { te[i] = i === best ? low : low + Math.abs(i - best) * int(r, 6, 14) + int(r, 1, 5); }); if (new Set(tr).size < n) return null; const o = (i) => `Degree ${i + 1}`;
    const opts = [best, 4, ...sample(r, [0, 1, 2, 3].filter((i) => i !== best), 2)].sort((a, b) => a - b);
    return choose4('Five curves were fitted to the same data. The table shows the error on the data used for the fit and on data kept back. Which degree should be used?', opts.map(o), opts.indexOf(best), ['The error on the used data only falls as the degree grows, so it can’t warn you', `The error on the data kept back is smallest for degree ${best + 1}: ${te[best]}`, 'After that the curve learns the noise, and new points are missed by more'], { show: { table: { head: ['Degree', 'Used', 'Kept back'], rows: list(n, (i) => [String(i + 1), String(tr[i]), String(te[i])]) } } });
  }],
  [1350, 60, (r) => {
    const n = int(r, 5, 40), d = int(r, 1, n - 3), e = int(r, d + 1, n - 2), s = (t, ok, why) => S(t, ok, why, 'fit', {});
    const st = [s(`On these points degree ${e} never has a larger error than degree ${d}.`, true, `Every curve of degree ${d} is also allowed at degree ${e}.`), s(`On new points degree ${e} never has a larger error than degree ${d}.`, false, 'It may have fitted the noise.'), s(`Degree ${n - 1} can hit all ${n} points exactly.`, true, `That gives ${n} weights and an invertible matrix, since the places differ.`), s(`Degree ${n - 1} is the best choice, since its error is 0.`, false, 'An error of 0 on the points used says nothing about new ones.'), s(`The matrix for degree ${e} has ${e + 1} columns.`, true, 'One for each power, and one for the constant.'), s(`The matrix for degree ${e} has ${n} columns.`, false, `It has ${n} rows. The columns are the powers.`), s('To choose the degree, compare errors on points that were kept back.', true, 'They play the part of new data.')];
    return tick(r, `You fit polynomials to ${n} measured points, all at different places. Which are true?`, st);
  }],
];
const outlier = [
  [1150, 45, (r) => {
    const n = 5, a = sample(r, list(40, (i) => i + 1), n).sort((x, y) => x - y), top = a[n - 1], jump = 5 * int(r, 2, 40), mean = sum(a) / n;
    return F(`Five measurements: ${a.join(', ')}. Then the ${top} is mistyped as ${top + jump}. How much does the best constant move under least squares, and how much under the least sum of $|e|$?`, [['least $\\sum e^2$', jump / n], ['least $\\sum |e|$', 0]], [`Least squares gives the mean. It was ${two(mean)} and becomes ${two(mean + jump / n)}: it moves by $\\frac{${jump}}{5} = ${jump / n}$`, `The least sum of sizes gives the middle value, ${a[2]}`, 'The largest value only became larger, so the middle one stays where it is']);
  }],
  [1250, 45, (r) => {
    // Half the time the two measures agree. Which line has the large miss is left to chance.
    const s1 = (v) => sum(v.map(Math.abs)), agree = r() < 0.5, turn = r() < 0.5; let A, B, diff, ok = false;
    for (let t = 0; t < 80 && !ok; t++) { const even = vec(r, 4, 6), wild = shuffle(r, vec(r, 4, 9).map((x, i) => (i ? Math.sign(x) * (Math.abs(x) % 3) + 0 : x))); [A, B] = turn ? [wild, even] : [even, wild]; diff = [Math.sign(sq(B) - sq(A)), Math.sign(s1(B) - s1(A))]; ok = diff[0] !== 0 && diff[1] !== 0 && (diff[0] === diff[1]) === agree; }
    if (!ok) return null; const o = ['The first line by both measures', 'The second line by both measures', 'The first line by squares, the second by sizes', 'The second line by squares, the first by sizes'], right = diff[0] > 0 ? (diff[1] > 0 ? 0 : 2) : diff[1] < 0 ? 1 : 3;
    return choose4(`Two lines miss four points by $${V(A)}$ and by $${V(B)}$. Which line is better, by the sum of squares and by the sum of sizes?`, o, right, [`Squares: ${sq(A)} against ${sq(B)}`, `Sizes: ${s1(A)} against ${s1(B)}`, 'Squares punish one large miss much harder than several small ones']);
  }],
];
const correlation = [
  [1300, 60, (r) => {
    const n = 4, half = () => { const v = vec(r, n - 1, 5), last = -sum(v); return Math.abs(last) > 6 ? null : [...v, last + 0]; }, x = half(), y = half(); if (!x || !y || !x.some(Boolean) || !y.some(Boolean)) return null; const m = [int(r, 5, 30), int(r, 5, 30)], c = dot(x, y) / Math.sqrt(sq(x) * sq(y));
    return N(`Find the correlation of the lists $${V(x.map((t) => t + m[0]))}$ and $${V(y.map((t) => t + m[1]))}$.`, c, [`Take away the means ${m[0]} and ${m[1]}: $\\vec x = ${V(x)}$ and $\\vec y = ${V(y)}$`, `$\\vec x \\cdot \\vec y = ${dot(x, y)}$, $\\|\\vec x\\|^2 = ${sq(x)}$, $\\|\\vec y\\|^2 = ${sq(y)}$`, `$r = \\frac{${dot(x, y)}}{\\sqrt{${sq(x)} \\cdot ${sq(y)}}} ${is(c)} ${two(c)}$, the cosine of the angle between them`]);
  }],
  [1400, 45, (r) => {
    const c = nonzero(r, -95, 95) / 100, a = nonzero(r, -9, 9), b = nonzero(r, -9, 9), p = nonzero(r, -20, 20), q = nonzero(r, -20, 20), s = Math.sign(a * b), o = (x, y) => `$r = ${two(x)}$, and a line explains ${two(100 * y)} %`; if (Math.abs(c) < 0.12) return null;
    return K(r, `Two lists have the correlation $r = ${c}$. Now every $x$ becomes $${co(a)}x ${sg(p)}$ and every $y$ becomes $${co(b)}y ${sg(q)}$. What is the new correlation, and what share of the spread of $y$ does a straight line explain?`, o(s * c, c * c), [o(-s * c, c * c), o(s * c, Math.abs(c)), o(-s * c, Math.abs(c)), o(s * c, 1 - c * c)], ['Adding a number changes only the mean, and centring removes it', `A factor changes the length of an arrow, not its line. ${s < 0 ? 'A negative factor turns one arrow round, so the sign of $r$ flips' : a > 0 ? 'Both factors are positive, so the sign of $r$ stays' : 'Both factors are negative: each turns its arrow round, and two flips cancel'}`, `The share explained is $r^2 = ${Math.round(c * c * 1e4) / 1e4}$, that is ${two(100 * c * c)} %`]);
  }],
];

// ---------- 20: perpendicular polynomials
const legendre = [
  [1450, 50, (r) => {
    const a = 5 * nonzero(r, -12, 12), b = nonzero(r, -15, 15), odd = r() < 0.5, p = odd ? `${a}x^3 ${sg(b)}x` : `${(a / 5) * 3}x^2 ${sg(b)}`, c = odd ? b + (3 * a) / 5 : b + a / 5;
    return N(`Functions on the interval from $-1$ to 1 have the dot product $\\int_{-1}^{1} fg\\,dx$. Which number $c$ makes $${p} - ${odd ? 'cx' : 'c'}$ perpendicular to $${odd ? 'x' : '1'}$?`, c, odd ? [`$\\int (${p})x\\,dx = \\frac{2 \\cdot ${P(a)}}{5} + \\frac{2 \\cdot ${P(b)}}{3}$`, '$\\int x \\cdot x\\,dx = \\frac23$', `$c = \\frac{3 \\cdot ${P(a)}}{5} + ${P(b)} = ${c}$: the shadow on $x$, as in Gram-Schmidt`] : [`$\\int (${p})\\,dx = \\frac{2 \\cdot ${P((a / 5) * 3)}}{3} + 2 \\cdot ${P(b)}$`, '$\\int 1 \\cdot 1\\,dx = 2$', `$c = ${P(a / 5)} + ${P(b)} = ${c}$: the shadow on 1, as in Gram-Schmidt`]);
  }],
  [1550, 60, (r) => {
    const a = nonzero(r, -12, 12), b = nonzero(r, -12, 12), w = ([c, d]) => $(L([d, c], ['x', ''])), g = L([5 * b, 3 * a], ['x^3', 'x^2']);
    return K(r, `Use the dot product $\\int_{-1}^{1} fg\\,dx$. Which straight line must be added to $${g}$ to make it perpendicular to every straight line?`, w([-a, -3 * b]), [[a, 3 * b], [-3 * a, -5 * b], [-a, 3 * b], [a, -3 * b], [-a, -5 * b], [-3 * a, -3 * b]].map(w), ['It must become perpendicular to $1$ and to $x$. Call the line $c + dx$', `Against 1: $\\frac23 \\cdot ${P(3 * a)} + 2c = 0$ gives $c = ${-a}$`, `Against $x$: $\\frac25 \\cdot ${P(5 * b)} + \\frac23d = 0$ gives $d = ${-3 * b}$`, 'Such polynomials are mixes of the Legendre polynomials $3x^2 - 1$ and $5x^3 - 3x$']);
  }],
];

// ---------- 21: curved maps and density
const areaScale = [
  [1450, 60, (r) => {
    const a = nonzero(r, -3, 3), b = nonzero(r, -4, 4), c = nonzero(r, -3, 3), d = nonzero(r, -4, 4), u = nonzero(r, -3, 3), v = nonzero(r, -3, 3), J = [[2 * a * u, b], [c * v, c * u + 2 * d * v]], k = det(J); if (!k) return null;
    return N(`The map $x = ${co(a)}u^2 ${sg(b).replace(/ 1$/, ' ')}v$, $y = ${co(c)}uv ${sg(d).replace(/ 1$/, ' ')}v^2$ is curved. By what factor does it change the area of a tiny tile at $(u, v) = (${u}, ${v})$?`, Math.abs(k), [`The matrix of slopes is $J = \\begin{bmatrix}${co(2 * a)}u & ${b} \\\\ ${co(c)}v & ${co(c)}u ${sg(2 * d)}v\\end{bmatrix}$`, `At the point: $J = ${M(J)}$`, `$\\det J = ${k}$, and the factor for areas is $|\\det J| = ${Math.abs(k)}$`]);
  }],
  [1500, 45, (r) => {
    if (r() < 0.5) { const D = int(r, 2, 90) * 12, R = pick(r, [2, 3, 4, 6, 12]); return K(r, `Dots are spread evenly in distance $r$ and angle $\\theta$: ${D} for each unit of $r$ times $\\theta$. Seen in the plane, how many dots per unit of area lie around distance ${R} from the centre?`, String(D / R), [D * R, D, D / R + R, D - R, (2 * D) / R], [`At distance $r$ the map to the plane enlarges areas by $|\\det J| = r = ${R}$`, `The same dots lie on ${R} times the area: $${D} \\div ${R} = ${D / R}$`]); }
    const A = grid(r, 2, 2, 5), k = Math.abs(det(A)), D = k * int(r, 2, 12); if (k < 2) return null; return K(r, `A cloud has ${D} points per unit of area. Every point is moved by the matrix $${M(A)}$. What is the density afterwards?`, String(D / k), [D * k, D, D / k + k, D - k, 2 * D / k].filter((x) => x > 0), [`Areas grow by $|\\det| = ${k}$`, `The same points share ${k} times the area, so the density is divided: $${D} \\div ${k} = ${D / k}$`]);
  }],
];

// ---------- 22: normals
const normals = [
  [1500, 60, (r) => {
    const A = grid(r, 2, 2, 3), n = full(r, 2, 4), d = det(A); if (Math.abs(d) < 1 || !A.flat().filter(Boolean).length) return null; const m = mv(T2(adj(A)), n), t = [-n[1], n[0]], At = mv(A, t), ok = (v) => dot(v, At) === 0, V2 = (v) => { const g = gcd(Math.abs(v[0]), Math.abs(v[1])) || 1; return v.map((x) => x / g + 0); }; const w = [mv(A, n), mv(adj(A), n), mv(T2(A), n), n, At, plus(m, [1, 0])].filter((v) => v.some(Boolean) && !ok(v)).map((v) => $(V(V2(v))));
    return K(r, `A wall has the normal $\\vec n = ${V(n)}$. The whole scene is moved by $A = ${M(A)}$. Which arrow is perpendicular to the wall afterwards?`, $(V(V2(m))), w, [`A direction along the wall is $\\vec t = ${V(t.map((x) => x + 0))}$, and it moves to $A\\vec t = ${V(At)}$`, `The normal travels with $(A^{-1})${mT}$. Up to a factor that is the table of cofactors $${M(T2(adj(A)).map((q) => q.map((x) => x + 0)))}$`, `It gives $${V(m)}$, along $${V(V2(m))}$. Its dot product with $A\\vec t$ is 0`]);
  }],
  [1600, 55, (r) => {
    const s = list(3, () => int(r, 1, 6)), n = full(r, 3, 6), c = int(r, 1, 9), k = s[0] * s[1] * s[2]; if (new Set(s).size < 3) return null; const g = n.map((x, i) => x * (k / s[i])), q = [...g, k * c].reduce((a, b) => gcd(a, Math.abs(b)), 0), show = (v, e) => `$${L(v, ['x', 'y', 'z'])} = ${e}$`, right = show(g.map((x) => x / q), (k * c) / q), mist = [show(n.map((x, i) => x * s[i]), c), show(n, c), show(n, c * k), show(n.map((x, i) => x * s[i]), c * k), show(g.map((x) => x / q), c)];
    return K(r, `The points of the plane $${L(n, ['x', 'y', 'z'])} = ${c}$ are stretched by ${s[0]}, ${s[1]} and ${s[2]} along the three axes. Which plane do they form now?`, right, mist, [`A new point $(x, y, z)$ came from $(${s.map((a, i) => (a === 1 ? 'xyz'[i] : `\\frac{${'xyz'[i]}}{${a}}`)).join(', ')})$`, 'Put that into the old equation: each number in front is divided by its stretch', `Clear the fractions: ${right}. So a normal is divided where arrows are multiplied`]);
  }],
];

// ---------- 25: normal modes, resting points, rates, resonance
const modes = [
  [1450, 50, (r) => {
    const p = int(r, 3, 40), q = int(r, 1, p - 1), o = (a, b) => `$${rt(a)}$ and $${rt(b)}$`;
    return K(r, `Two coupled weights obey $\\vec x^{\\prime\\prime} = -K\\vec x$ with $K = ${M([[p, -q], [-q, p]])}$. With which rates $\\omega$ do the two pure motions $\\cos\\omega t$ swing?`, o(p - q, p + q), [`${$(p - q)} and ${$(p + q)}`, o(p, q), o(p + q, p * p - q * q), `$${rt(p)}$ twice`, o(p - q, p)], [`$K(1, 1) = ${p - q}\\,(1, 1)$ and $K(1, -1) = ${p + q}\\,(1, -1)$`, 'Along an eigenvector the system is $x^{\\prime\\prime} = -\\lambda x$, solved by $\\cos\\sqrt\\lambda\\,t$', `So the rates are $${rt(p - q)}$ (together) and $${rt(p + q)}$ (against each other)`]);
  }],
  [1550, 60, (r) => {
    const [l, m] = pick(r, [[1, 9], [4, 16], [9, 25], [1, 25], [16, 36], [4, 36]]), p = (l + m) / 2, q = (m - l) / 2, a = 2 * int(r, -7, 7), b = 2 * int(r, -7, 7), s = (a + b) / 2, d = (a - b) / 2; if (!s || !d) return null; const j = pick(r, [[1, '\\pi'], [2, '2\\pi']]), c1 = j[0] === 1 ? (Math.sqrt(l) % 2 ? -1 : 1) : 1, c2 = j[0] === 1 ? (Math.sqrt(m) % 2 ? -1 : 1) : 1, x = [s * c1 + d * c2, s * c1 - d * c2].map((t) => t + 0);
    return F(`Two coupled weights obey $\\vec x^{\\prime\\prime} = -${M([[p, -q], [-q, p]])}\\vec x$. They start at rest from $${V([a, b])}$. Where are they at the time $t = ${j[1]}$?`, [['$x_1$', x[0]], ['$x_2$', x[1]]], [`Split the start: $${V([a, b])} = ${s}\\,(1, 1) ${sg(d)}\\,(1, -1)$`, `The eigenvalues are ${l} and ${m}, so the parts swing as $\\cos ${Math.sqrt(l) === 1 ? '' : Math.sqrt(l)}t$ and $\\cos ${Math.sqrt(m)}t$`, `At $t = ${j[1]}$ these are ${c1} and ${c2}`, `$${P(s * c1)}(1, 1) + ${P(d * c2)}(1, -1) = ${V(x)}$`]);
  }],
];
const resting = [
  [1500, 45, (r) => {
    const A = grid(r, 2, 2, 5), t = A[0][0] + A[1][1], d = det(A), D = t * t - 4 * d; if (!d && t < 0) return null; const kind = d < 0 || t > 0 ? 2 : t === 0 ? 3 : D < 0 ? 1 : 0; if (D === 0 || (kind === 2 && r() < 0.6)) return null; if (!d) return null; const o = ['It dies out, without circling', 'It dies out in a spiral', 'In most directions it grows', 'The matrix alone can’t decide'];
    return choose4(`A curved system $\\vec x^{\\prime} = \\vec F(\\vec x)$ rests at a point, and the matrix of slopes there is $J = ${M(A)}$. What becomes of a small push?`, o, kind, [`Trace ${t} and determinant ${d}: $\\lambda^2 ${sg(-t)}\\lambda ${sg(d)} = 0$`, kind === 2 ? (d < 0 ? 'A negative determinant means one positive and one negative eigenvalue: a saddle' : 'The eigenvalues have a positive real part') : kind === 3 ? 'The eigenvalues are purely imaginary, with real part 0. Then the terms that were left out decide' : `Both real parts are negative, and $t^2 - 4d = ${D}$ is ${D < 0 ? 'negative: the eigenvalues are complex, a spiral' : 'positive: two real eigenvalues'}`]);
  }],
  [1650, 60, (r) => {
    const [a, b, c, d] = list(4, () => int(r, 1, 9)), e = d * pick(r, [1, 2, 3]), x = e / c, y = a / b; if (!Number.isInteger(x) || !Number.isInteger(y)) return null; const right = [[0, -b * x], [c * y, 0]], w = [[[a, 0], [0, -e]], [[0, b * x], [-c * y, 0]], [[a, -b * x], [c * y, -e]], [[0, -b * y], [c * x, 0]], [[a, -b], [c, -e]]].filter((B) => !eqM(B, right));
    return K(r, `Hares and foxes: $x^{\\prime} = ${co(a)}x - ${co(b)}xy$ and $y^{\\prime} = ${co(c)}xy - ${co(e)}y$. They rest at $(x, y) = (${x}, ${y})$. What is the matrix of slopes there?`, $(M(right)), w.map((B) => $(M(B.map((q) => q.map((z) => z + 0))))), [`$J = \\begin{bmatrix}${a} - ${co(b)}y & -${co(b)}x \\\\ ${co(c)}y & ${co(c)}x - ${e}\\end{bmatrix}$`, `At $(${x}, ${y})$: $${a} - ${b * y} = 0$ and $${c * x} - ${e} = 0$, so the diagonal is 0`, `The other entries are $${-b * x}$ and $${c * y}$. The eigenvalues are purely imaginary: near this point both numbers go round and round`]);
  }],
];
const rates = [
  [1450, 40, (r) => {
    const a = int(r, 1, 30) / 10, b = int(r, 1, 30) / 10; if (a === b) return null; const [s, t, u] = pick(r, [['A machine', 'fails', 'is repaired'], ['A line', 'gets busy', 'gets free'], ['A lamp', 'goes out', 'is lit again'], ['A server', 'crashes', 'comes back']]), first = r() < 0.5;
    return N(`${s} ${t} at the rate ${a} an hour while it is in the first state, and ${u} at the rate ${b} an hour while in the second. In the long run, what share of the time is it in the ${first ? 'first' : 'second'} state?`, (first ? b : a) / (a + b), [`Here $Q = ${M([[-a, a], [b, -b]])}$, and the long run has $\\vec\\pi Q = \\vec 0$`, `As much flows out of the first state as into it: $${a}\\pi_1 = ${b}\\pi_2$`, `With $\\pi_1 + \\pi_2 = 1$: $\\pi_1 = \\frac{${b}}{${two(a + b)}}$ and $\\pi_2 = \\frac{${a}}{${two(a + b)}}$`]);
  }],
  [1550, 50, (r) => {
    const A = list(3, (i) => list(3, (j) => (i === j ? 0 : int(r, 0, 6)))), out = A.map((w) => sum(w)), into = T2(A).map((w) => sum(w)), o = (v) => v.map((x) => $(x + 0)).join(', '); if (out.includes(0) || same(out, into)) return null;
    return K(r, `Chances flow between three states with $\\vec p^{\\prime} = \\vec pQ$, where $\\vec p$ is a row. The rates are in $Q = ${M(A.map((w, i) => w.map((x, j) => (i === j ? '?' : x))))}$. What stands on the diagonal, from top to bottom?`, o(out.map((x) => -x)), [out, into.map((x) => -x), [0, 0, 0], out.map((x) => 1 - x), [1, 1, 1]].map(o), ['In row $i$, column $j$ stands the rate of moving from state $i$ to state $j$', 'What leaves a state arrives in another. So every row adds up to 0, and the diagonal holds minus the total rate of leaving', `The rows give ${o(out.map((x) => -x))}. With 1 instead of 0 as the sum it would be a matrix of chances for one step, not of rates`]);
  }],
];
const resonance = [
  [1500, 45, (r) => {
    const w = int(r, 2, 30), F0 = int(r, 1, 40), c = int(r, 1, 20) / 10; return N(`A swing with friction obeys $x^{\\prime\\prime} + ${c === 1 ? '' : c}x^{\\prime} + ${w * w}x = ${co(F0)}\\cos ${w}t$: it is pushed at its own rhythm. How far does it swing to each side in the long run?`, F0 / (c * w), [`At its own rhythm $x^{\\prime\\prime}$ and $${w * w}x$ cancel. Only friction is left to balance the push: $${c}x^{\\prime} = ${co(F0)}\\cos ${w}t$`, `So $x = A\\sin ${w}t$ with $${c} \\cdot ${w}A = ${F0}$`, `$A = \\frac{${F0}}{${two(c * w)}} \\approx ${two(F0 / (c * w))}$. Less friction, a wider swing`]);
  }],
  [1600, 55, (r) => {
    const p = int(r, 3, 60), q = int(r, 1, p - 1), top = r() < 0.5, k = top ? p + q : p - q, one = r() < 0.5, o = (x) => $(swing(x)); const wrongs = [p, q, p * p - q * q, 2 * p, 2 * q].filter((x) => x !== p + q && x !== p - q);
    return K(r, `Two weights without friction: $\\vec x^{\\prime\\prime} = -${M([[p, -q], [-q, p]])}\\vec x + f(t)\\,${one ? '(1, 0)' : top ? '(1, -1)' : '(1, 1)'}$. For which push $f(t)$ does the swing grow without limit?`, o(k), wrongs.map(o), [`The eigenvalues are ${p - q} for $(1, 1)$ and ${p + q} for $(1, -1)$`, 'The swing grows for ever when the push has the rhythm $\\sqrt\\lambda$ of a mode that it touches', `${o(k)} meets the mode of ${k}. The factor $t$ appears, because the same eigenvalue comes twice`]);
  }],
];

// ---------- 27: covariance under a map, inertia
const correlated = [
  [1450, 55, (r) => {
    const A = grid(r, 2, 2, 3), s = [int(r, 1, 5), int(r, 1, 5)], S0 = r() < 0.4 ? diag([1, 1]) : diag(s), right = mul(mul(A, S0), T2(A)), w = [mul(mul(T2(A), S0), A), mul(A, S0), mul(mul(A, S0), A), mul(A, T2(A)), mul(T2(A), A), mul(right, [[2, 0], [0, 2]])].filter((B) => !eqM(B, right)); if (!det(A) || eqM(A, T2(A))) return null;
    return K(r, `A cloud of points has the covariance $S = ${M(S0)}$. Every point $\\vec x$ is replaced by $${M(A)}\\vec x$. What is the new covariance?`, $(M(right)), w.map((B) => $(M(B))), ['The covariance is the average of $\\vec x\\vec x' + mT + '$', '$(A\\vec x)(A\\vec x)' + mT + ' = A(\\vec x\\vec x' + mT + ')A' + mT + '$, so the new one is $ASA' + mT + '$', `$ASA${mT} = ${M(right)}$, symmetric as it must be`]);
  }],
  [1600, 60, (r) => {
    const a = int(r, 1, 4), b = nonzero(r, -4, 4), c = int(r, 1, 4), z = vec(r, 2, 5), Lw = [[a, 0], [b, c]], x = mv(Lw, z), S0 = mul(Lw, T2(Lw)); if (!z.some(Boolean)) return null;
    return N(`Data around $\\vec 0$ have the covariance $S = ${M(S0)}$. Find the squared Mahalanobis distance $\\vec x \\cdot S^{-1}\\vec x$ of the point $\\vec x = ${V(x)}$.`, sq(z), [`Cholesky: $S = LL${mT}$ with $L = ${M(Lw)}$`, `Undo the lean: $L\\vec z = \\vec x$ gives $\\vec z = ${V(z)}$, from the top down`, `$\\vec x \\cdot S^{-1}\\vec x = \\|\\vec z\\|^2 = ${sq(z)}$, plain distance in the round cloud`]);
  }],
];
const inertia = [
  [1600, 60, (r) => {
    const s = list(3, () => pick(r, [-3, -2, -1, 1, 2, 3])), Lw = [[1, 0, 0], [int(r, -2, 2), 1, 0], [int(r, -2, 2), int(r, -2, 2), 1]], A = mul(mul(Lw, diag(s)), T2(Lw)), n = s.filter((x) => x < 0).length;
    return choose4(`How many eigenvalues of $${M(A)}$ are negative?`, ['None', 'One', 'Two', 'Three'], n, [`Eliminate without swaps. The pivots are ${s.join(', ')}`, `$A = LDL${mT}$ changes the variables of the form, and that never changes the signs`, `So the signs of the pivots are the signs of the eigenvalues: ${n} negative`]);
  }],
  [1700, 45, (r) => {
    const A = sample(r, list(31, (i) => i - 15).filter(Boolean), 3), neg = A.filter((x) => x < 0).length, make = (k) => list(3, (i) => (i < k ? -int(r, 1, 40) : int(r, 1, 40))).sort((a, b) => a - b), o = (v) => v.join(', '), right = make(neg), w = [0, 1, 2, 3].filter((k) => k !== neg).map(make); w.push([0, ...right.slice(1)]);
    return K(r, `A symmetric matrix $A$ has the eigenvalues ${A.sort((a, b) => a - b).join(', ')}. $C$ is some invertible matrix. Which numbers can be the eigenvalues of $C${mT}AC$?`, o(right), w.map(o), ['$C' + mT + 'AC$ is the same form in other coordinates. The eigenvalues may change', `The number of positive and of negative ones may not: here ${3 - neg} and ${neg}`, 'An eigenvalue 0 is impossible too, since $C' + mT + 'AC$ is invertible']);
  }],
];

// ---------- 28: the hump, Schur
const hump = [
  [1500, 50, (r) => {
    const l = int(r, 5, 9) / 10, c = nonzero(r, -9, 9), t = int(r, 3, 12), right = c * t * l ** (t - 1), o = (x) => $(x.toFixed(3)); if (Math.abs(right) < 0.02) return null;
    return K(r, `What is the top right entry of $${M([[l, c], [0, l]])}^{${t}}$, to three decimal places?`, o(right), [c * l ** (t - 1), c * t * l ** t, t * l ** (t - 1) * Math.sign(c) + 0.001, (c * l) ** 1 * t, c * l ** t].filter((x) => Math.abs(x - right) > 0.01).map(o), ['Each step adds one more way for the second entry to pour into the first', `The entry is $c\\,t\\,\\lambda^{t-1} = ${P(c)} \\cdot ${t} \\cdot ${l}^{${t - 1}}$`, `$\\approx ${right.toFixed(3)}$. The factor $t$ grows, the power falls, and in the end the power wins`]);
  }],
  [1600, 50, (r) => {
    const q = int(r, 5, 990), l = q / 1000, c = int(r, 1, 9), e = l / (1 - l); if (l < 0.6 || Math.abs(e - Math.round(e)) < 0.02) return null; const t = Math.ceil(e);
    return N(`$A = ${M([[l, c], [0, l]])}$. The top right entry of $A^t$ first grows and then fades. For which whole number $t$ is it largest?`, t, [`The entry is $${co(c)}t\\,\\lambda^{t-1}$. One more step multiplies it by $\\frac{t+1}{t}\\lambda$`, `That is above 1 as long as $t < \\frac{\\lambda}{1 - \\lambda} \\approx ${two(e)}$`, `So it grows up to $t = ${t}$ and falls from then on. Both eigenvalues are below 1 all the time`]);
  }],
];
const schur = [
  [1650, 60, (r) => {
    const [p, q] = pick(r, [[3, 4], [4, 3], [-3, 4], [4, -3]]), c = nonzero(r, -4, 4), l0 = int(r, -9, 9), out = []; for (let g = -30; g <= 30; g++) { const A = [[g * p * p - c * p * q, g * p * q + c * p * p], [g * p * q - c * q * q, g * q * q + c * p * q]]; if (g && A.flat().every((x) => x % 25 === 0)) out.push([g, A]); } if (!out.length) return null; const [g, A0] = pick(r, out), A = A0.map((w, i) => w.map((x, j) => x / 25 + (i === j ? l0 : 0))), T1 = [[l0 + g, c], [0, l0]];
    return K(r, `$A = ${M(A)}$ has the unit eigenvector $\\vec q_1 = \\frac15${V([p, q])}$. Take $\\vec q_2 = \\frac15${V([-q, p])}$ as second axis. What is $T = Q${mT}AQ$?`, $(M(T1)), [[[l0, c], [0, l0 + g]], [[l0 + g, -c], [0, l0]], [[l0 + g, 0], [0, l0]], [[l0 + g, c], [c, l0]], [[l0 + g, 0], [c, l0]]].map((B) => $(M(B))), [`$A\\vec q_1 = ${l0 + g}\\vec q_1$, so the first column is $(${l0 + g}, 0)$`, `The trace stays: $${A[0][0]} ${sg(A[1][1])} = ${A[0][0] + A[1][1]}$, which leaves ${l0} for the other corner`, `Top right: $\\vec q_1 \\cdot A\\vec q_2 = ${c}$`, 'Not 0, so the form is a triangle and not a diagonal']);
  }],
  [1700, 65, (r) => {
    const d = vec(r, 3, 6), u = vec(r, 3, 5), T1 = [[d[0], u[0], u[1]], [0, d[1], u[2]], [0, 0, d[2]]], t = sum(d), k = d[0] * d[1] * d[2], s = (x, ok, why) => S(x, ok, why, 'schur', {}), dist = new Set(d).size === 3, sym = !u.some(Boolean); if (!dist && r() < 0.5) return null;
    const st = [s(`The eigenvalues of $A$ are ${d.join(', ')}.`, true, 'They stand on the diagonal of a triangle, and a turn of the axes keeps them.'), s(`The trace of $A$ is ${t}.`, true, 'The same as the trace of $T$.'), s(`$\\det A = ${k}$.`, true, 'The product of the diagonal of $T$, since $\\det Q \\cdot \\det Q' + mT + ' = 1$.'), s(`$\\det A = ${-k || 5}$.`, false, `The two factors of $Q$ cancel, so it is the product ${k}.`), s('$A$ is symmetric.', sym, sym ? '$T$ is diagonal.' : `Then $T = Q${mT}AQ$ would be symmetric too, and it is not.`), s(`The sum of the squares of all entries of $A$ is ${sum(T1.flat().map((x) => x * x))}.`, true, 'Turning the axes keeps the length of every row and column.'), s('The three columns of $Q$ must all be eigenvectors of $A$.', sym, sym ? 'With $T$ diagonal they are.' : 'Only the first one surely is.')];
    return tick(r, `$A = QTQ${mT}$ with an orthogonal $Q$ and $T = ${M(T1)}$. Which are true?`, st);
  }],
];

// ---------- 29: polar decomposition
const polar = [
  [1550, 60, (r) => {
    const [a, b, n] = pick(r, TRI), p = int(r, 1, 6), q = nonzero(r, -4, 4), s = int(r, 1, 6), S0 = [[p, q], [q, s]]; if (p * s - q * q < 1) return null; const A = mul([[a, -b], [b, a]], S0), k = [[n * p, n * q], [n * q, n * s]], x = (B) => $(M(B));
    return K(r, `$A = ${M(A)}$ is a stretch $P$ along two perpendicular lines, followed by a turn by the matrix $Q = \\frac{1}{${n}}${M([[a, -b], [b, a]])}$. What is $P$?`, x(k), [S0, [[n * s, n * q], [n * q, n * p]], [[n * p, -n * q], [-n * q, n * s]], T2(A), mul(T2(A), A)].filter((B) => !eqM(B, k)).map(x), [`$A = QP$, so $P = Q${mT}A$`, `$P = \\frac{1}{${n}}${M([[a, b], [-b, a]])}${M(A)} = ${M(k)}$`, 'It is symmetric with positive eigenvalues, as it must be']);
  }],
  [1650, 60, (r) => {
    const a = nonzero(r, -12, 12), b = nonzero(r, -12, 12), k = pick(r, [1, 2, 3]), len2 = a * a + b * b, s = (t, ok, why) => S(t, ok, why, 'polar', {}), A = [[a, -k * b], [b, k * a]];
    const st = [s(`$P^2 = ${M(diag([len2, k * k * len2]))}$.`, true, `$A${mT}A = PQ${mT}QP = P^2$, and that is this matrix.`), s(`$P^2 = AA${mT}$.`, k === 1, k === 1 ? `Here $A${mT}A = AA${mT}$, since $A$ is a turn times a number.` : `$P^2 = A${mT}A$. The other order belongs to $A = P'Q$.`), s('$Q$ keeps every length.', true, 'It is orthogonal.'), s('$P$ is a turn.', false, 'It is symmetric with positive eigenvalues: a stretch.'), s(`$\\det P = ${k * len2}$.`, true, '$\\det A = \\det Q \\cdot \\det P$, and $\\det Q = 1$ here.'), s(`$\\det P = ${k * len2 + 1}$.`, false, `$\\det P = |\\det A| = ${k * len2}$.`), s('The eigenvalues of $P$ are the singular values of $A$.', true, `$P = V\\Sigma V${mT}$.`), s('The eigenvalues of $P$ are the eigenvalues of $A$.', false, 'Those are complex here, because $A$ turns.')];
    if (k !== 1 && (a * (1 + k)) ** 2 >= 4 * k * len2) return null; return tick(r, `$A = ${M(A)} = QP$ is the polar decomposition, with $Q$ orthogonal and $P$ symmetric with positive eigenvalues. Which are true?`, st);
  }],
  polarFlip,
];

// ---------- 30: whitening, limits of PCA
const whiten = [
  [1550, 60, (r) => {
    const [a, b, n] = pick(r, TRI.slice(0, 6)), s = int(r, 1, 6), t = int(r, 1, 6), z = vec(r, 2, 5), x = [a * s * z[0] - b * t * z[1], b * s * z[0] + a * t * z[1]]; if (s === t || !z.some(Boolean)) return null;
    return F(`The covariance of a cloud has the unit eigenvectors $\\frac{1}{${n}}${V([a, b])}$ and $\\frac{1}{${n}}${V([-b, a])}$ with the eigenvalues ${s * s} and ${t * t}. Whiten the point $\\vec x = ${V(x)}$: find its two new coordinates.`, [['first', n * z[0]], ['second', n * z[1]]], [`Along the axes: $\\vec x \\cdot \\vec q_1 = \\frac{${dot(x, [a, b])}}{${n}} = ${n * s * z[0]}$ and $\\vec x \\cdot \\vec q_2 = ${n * t * z[1]}$`, `Divide by the spreads $\\sqrt{${s * s}} = ${s}$ and $\\sqrt{${t * t}} = ${t}$`, `The whitened point is $${V([n * z[0], n * z[1]])}$. In these coordinates the covariance is $I$`]);
  }],
  [1600, 45, (r) => {
    const m = int(r, 1, 6), k = int(r, 1, 9), l = Number(`${k * k}e-${2 * m}`), n = Number(`${int(r, 1, 9)}e-${int(r, 1, 4)}`), add = r() < 0.5, eps = add ? Number(`${int(r, 1, 9) ** 2}e-${2 * int(r, 0, 1)}`) : 0, root = Math.sqrt(l + eps), out = n / root; if (out > 1e6 || Math.abs(root - 1) < 0.1) return null; const three = (x) => Number(x.toPrecision(3)), rough = Math.abs(three(out) / out - 1) > 1e-9;
    return N(`A direction has the variance $\\lambda = ${k * k} \\cdot 10^{${-2 * m}}$, and the noise in it is ${n}. Whitening divides by $${add ? '\\sqrt{\\lambda + \\varepsilon}' : '\\sqrt\\lambda'}$${add ? ` with $\\varepsilon = ${eps}$` : ''}. How large is the noise afterwards? Give 3 significant digits.`, out, [`$${add ? `\\sqrt{\\lambda + ${eps}}` : '\\sqrt\\lambda'} ${Math.abs(root / Number(root.toPrecision(4)) - 1) > 1e-9 ? '\\approx' : '='} ${Number(root.toPrecision(4))}$`, `$${n} \\div ${Number(root.toPrecision(4))} ${rough ? '\\approx' : '='} ${three(out)}$`, add ? 'The small number added keeps a thin direction from blowing up' : 'A thin direction is blown up, and its noise with it. Adding a little to $\\lambda$ prevents that'], { near: out * 0.01 });
  }],
];
const pcaLimits = [
  [1450, 40, (r) => {
    const l = [int(r, 60, 99)]; const near = int(r, 0, 2); for (let i = 0; i < 4; i++) l.push(i === near ? l[i] - 1 : Math.floor(l[i] * (0.35 + 0.3 * r()))); if (l[4] < 2 || new Set(l).size < 5) return null; const gap = list(4, (i) => l[i] / l[i + 1]); if (gap.some((g, i) => i !== near && g < 1.35) || gap[near] > 1.15) return null; const o = (i) => `Numbers ${i + 1} and ${i + 2}`;
    return choose4(`PCA gives the eigenvalues ${l.join(', ')}. A few new measurements arrive. Which two components can turn completely, while their common plane stays about the same?`, [0, 1, 2, 3].map(o), near, [`${l[near]} and ${l[near + 1]} are almost equal`, 'In that plane the cloud is nearly round, and a few points decide where the longer axis lies', 'The other eigenvalues have large gaps, so their directions are reliable']);
  }],
  [1550, 60, (r) => {
    // With a and b also a + b and a - b: their squares and products add up to twice as much, so each of the first counts twice.
    const cov = (X) => String([sum(X.map((p) => p[0] * p[0])), sum(X.map((p) => p[0] * p[1])), sum(X.map((p) => p[1] * p[1]))]), a = full(r, 2, 5), b = full(r, 2, 5), both = (p, q) => [p, q, by(-1, p), by(-1, q)], A = both(a, b), R = both(plus(a, b), plus(a, by(-1, b))), want = cov(R), show = (Z) => Z.map((p) => $(V(p.map((x) => x + 0)))).join(', '); if (rankOf([a, b]) < 2) return null;
    const wrongs = list(8, () => { const Z = R.map((p) => [...p]), i = int(r, 0, 1), d = nonzero(r, -2, 2), j = int(r, 0, 1); Z[i][j] += d; Z[i + 2][j] -= d; return Z; }).filter((Z) => cov(Z) !== want).map(show);
    return K(r, `A cloud has eight points: ${show(A)}, each of them twice. Which four points, with mean $\\vec 0$, give the same matrix $X${mT}X$, so that PCA finds the same directions?`, show(R), wrongs, ['PCA sees only three sums: of $x^2$, of $xy$ and of $y^2$', `For the eight points they are ${want.split(',').join(', ')}`, `${show(R)} give the same three sums`, 'The clouds are different, and PCA can’t tell']);
  }],
];

// ---------- 32: convolution
const convolve = [
  [1450, 50, (r) => {
    const n = int(r, 5, 8), x = vec(r, n, 9), w = [nonzero(r, -4, 4), nonzero(r, -5, 5), nonzero(r, -4, 4)], i = int(r, 0, n - 1), a = x[(i + n - 1) % n], b = x[i], c = x[(i + 1) % n], y = w[0] * a + w[1] * b + w[2] * c;
    return N(`The signal $${V(x)}$ lies on a circle, so its last value is next to its first. Each value is replaced by ${w[0]} times the one before it, plus ${w[1]} times itself, plus ${w[2]} times the one after it. What stands at place ${i + 1} then?`, y, [`Before it: ${a}, itself: ${b}, after it: ${c}${i === 0 || i === n - 1 ? ' (round the corner)' : ''}`, `$${P(w[0])} \\cdot ${P(a)} + ${P(w[1])} \\cdot ${P(b)} + ${P(w[2])} \\cdot ${P(c)} = ${y}$`, 'The same three weights are used at every place. As a matrix, each row is the row above, moved by one']);
  }],
  [1600, 55, (r) => {
    const n = pick(r, [4, 6, 8, 12]), f = int(r, 1, n / 2), a = int(r, -9, 9), b = nonzero(r, -9, 9), l = a + 2 * b * Math.cos((2 * Math.PI * f) / n);
    return N(`A filter replaces every $x_k$ by $${a}x_k ${sg(b)}x_{k-1} ${sg(b)}x_{k+1}$ on a circle of ${n} places. The wave $x_k = \\cos\\frac{2\\pi \\cdot ${f}k}{${n}}$ goes in. By which number is it multiplied?`, Math.abs(l) < 1e-9 ? 0 : l, ['The two neighbours of a wave add up to $2\\cos\\theta$ times the wave, where $\\theta$ is its angle per place', `$\\theta = \\frac{2\\pi \\cdot ${f}}{${n}}$, that is $${(360 * f) / n}^\\circ$`, `$${a} + 2 \\cdot ${P(b)}\\cos ${(360 * f) / n}^\\circ \\approx ${two(l)}$. The wave is an eigenvector, and this is its eigenvalue`]);
  }],
];

// ---------- 33: inverse iteration, QR algorithm, preconditioning
const near2 = (l, s) => l.map((x) => Math.abs(x - s)).sort((a, b) => a - b);
const inverseIter = [
  [1500, 40, (r) => {
    const l = sample(r, list(41, (i) => i - 20).filter(Boolean), 4).sort((a, b) => a - b), s = int(r, -205, 205) / 10, d = near2(l, s); if (d[1] - d[0] < 0.4 || d[0] < 0.05) return null; const win = l.find((x) => Math.abs(Math.abs(x - s) - d[0]) < 1e-9), top = l.reduce((a, b) => (Math.abs(b) > Math.abs(a) ? b : a)); if (win === top && r() < 0.7) return null;
    return choose4(`$A$ has the eigenvalues ${l.join(', ')}. You solve $(A ${s < 0 ? '+' : '-'} ${Math.abs(s)}I)\\vec y = \\vec x$ again and again, and scale each time. The eigenvector of which eigenvalue appears?`, l.map((x) => $(x)), l.indexOf(win), [`The matrix used is $(A - \\sigma I)^{-1}$ with $\\sigma = ${s}$, and its eigenvalues are $\\frac{1}{\\lambda - \\sigma}$`, `The largest belongs to the $\\lambda$ nearest to $${s}$`, `The distances are ${l.map((x) => two(Math.abs(x - s))).join(', ')}, so it is $${win}$`]);
  }],
  [1600, 50, (r) => {
    const l = sample(r, list(41, (i) => i - 20), 3).sort((a, b) => a - b), s = int(r, -205, 205) / 10, d = near2(l, s), q = d[0] / d[1], k = int(r, 1, 3); if (d[0] < 0.1 || q > 0.8 || q ** k < 0.02) return null;
    return N(`$A$ has the eigenvalues ${l.join(', ')}. Inverse iteration uses $(A - \\sigma I)^{-1}$ with $\\sigma = ${s}$. By what factor does the share of the strongest wrong eigenvector shrink in ${k} step${k > 1 ? 's' : ''}?`, q ** k, [`The distances to $\\sigma$ are ${l.map((x) => two(Math.abs(x - s))).join(', ')}`, `One step multiplies the share by nearest over second nearest: $\\frac{${two(d[0])}}{${two(d[1])}} \\approx ${q.toFixed(3)}$`, ...(k > 1 ? [`In ${k} steps: $${q.toFixed(3)}^{${k}} \\approx ${two(q ** k)}$`] : []), 'A better guess makes the first distance smaller, and the method faster']);
  }],
];
const qrAlg = [
  [1550, 55, (r) => {
    const [a, b, n] = pick(r, TRI), p = nonzero(r, -5, 5), q = int(r, -5, 5), s = nonzero(r, -5, 5), Q = [[a, -b], [b, a]], R = [[p, q], [0, s]], right = mul(R, Q), A = mul(Q, R), x = (B) => $(M(B.map((w) => w.map((z) => z + 0))));
    return K(r, `$A = QR$ with $Q = \\frac{1}{${n}}${M(Q)}$ and $R = ${M(R.map((w) => w.map((z) => z * n + 0)))}$. What is the next matrix of the QR algorithm?`, x(right), [A, T2(right), mul(T2(Q), R), diag([n * p, n * s]), mul(R, T2(Q))].filter((B) => !eqM(B, right)).map(x), ['Multiply in the other order: $A_1 = RQ$', `$RQ = ${M(right.map((w) => w.map((z) => z + 0)))}$`, `It equals $Q${mT}AQ$, so the eigenvalues are those of $A$: trace ${right[0][0] + right[1][1]} in both`]);
  }],
  [1650, 50, (r) => {
    const l = sample(r, list(30, (i) => i + 1), 3).sort((a, b) => b - a), k = int(r, 1, 5), pair = pick(r, [[0, 1], [1, 2], [0, 2]]), q = l[pair[1]] / l[pair[0]]; if (q ** k < 0.02) return null; const name = ['first', 'second', 'third'];
    return N(`The QR algorithm without shifts runs on a symmetric matrix with the eigenvalues ${l.join(', ')}. Late in the run, what is left of the entry in row ${pair[1] + 1}, column ${pair[0] + 1} after ${k} more step${k > 1 ? 's' : ''}, as a part of what it was?`, q ** k, [`On the diagonal the eigenvalues stand largest first, so this entry joins the ${name[pair[0]]} and the ${name[pair[1]]}: ${l[pair[0]]} and ${l[pair[1]]}`, `Each step multiplies it by $\\frac{${l[pair[1]]}}{${l[pair[0]]}} \\approx ${q.toFixed(3)}$`, k > 1 ? `$${q.toFixed(3)}^{${k}} \\approx ${two(q ** k)}$. It is the ratio of the power method` : 'It is the ratio of the power method']);
  }],
  qrBlock,
];
const precondition = [
  [1550, 50, (r) => {
    const A = grid(r, 3, 3, 3), b = vec(r, 3, 3), c = mv(A, b), n = cross(b, c); if (!n.some(Boolean)) return null; const s = nonzero(r, -3, 3), t = nonzero(r, -2, 2), x = b.map((y, i) => s * y + t * c[i] + 0), w = [mv(A, c), ...list(6, () => { const y = [...x]; y[int(r, 0, 2)] += nonzero(r, -2, 2); return y; }), plus(b, [1, 0, 0])].filter((y) => dot(n, y)); if (big3(x) > 40) return null;
    return K(r, `$A = ${M(A)}$ and $\\vec b = ${V(b)}$. A method starts from $\\vec b$, and after two steps it has used the matrix once. Which vector can it have built?`, $(V(x)), w.map((y) => $(V(y.map((z) => z + 0)))), [`It can only mix $\\vec b$ and $A\\vec b = ${V(c)}$: the Krylov space of dimension 2`, `$${V(x)} = ${s}\\vec b ${sg(t)}A\\vec b$`, 'The others are not in that plane. Reaching them takes another product with $A$']);
  }],
  [1650, 60, (r) => {
    const p = int(r, 2, 60), q = int(r, 2, 60), c = nonzero(r, -9, 9), a = c * c; if (p * q <= a) return null; const rho = Math.abs(c) / Math.sqrt(p * q), k = (1 + rho) / (1 - rho); if (k > 60) return null;
    return N(`$A = ${M([[p, c], [c, q]])}$ is prepared with its diagonal $M = ${M(diag([p, q]))}$. What is the ratio of the larger to the smaller eigenvalue of $M^{-1}A$? Give your answer to 2 decimal places.`, k, [`$M^{-1}A = \\begin{bmatrix}1 & ${fr(c, p)} \\\\ ${fr(c, q)} & 1\\end{bmatrix}$`, `Its eigenvalues are $1 \\pm \\sqrt{${fr(a, p * q)}} \\approx 1 \\pm ${rho.toFixed(6)}$`, `Their ratio is about ${two(k)}. The nearer to 1, the rounder the valley and the fewer steps`], { near: Math.max(0.015, k * 0.004) });
  }],
];
const big3 = (v) => Math.max(...v.map(Math.abs));

// ---------- 34: thin tables
const thinTables = [
  [1450, 55, (r) => {
    const U = [vec(r, 2, 3), vec(r, 2, 3), vec(r, 2, 3)], W = [vec(r, 2, 3), vec(r, 2, 3), vec(r, 2, 3)], A = U.map((u) => W.map((w) => dot(u, w) + 0)), i = int(r, 0, 2), j = int(r, 0, 2), c = det(A.filter((_, a) => a !== i).map((w) => w.filter((_, b) => b !== j))); if (!c || rankOf(A) !== 2) return null; const B = A.map((w, a) => w.map((x, b) => (a === i && b === j ? '?' : x)));
    return N(`A table of ratings has rank 2, because taste has two ingredients: $${M(B)}$. What must stand at the question mark?`, A[i][j], ['Rank 2 means that every $3 \\times 3$ determinant is 0', `Expand along row ${i + 1}. The $2 \\times 2$ block that belongs to the gap has the determinant ${c}, not 0, so there is exactly one solution`, `It is ${A[i][j]}`]);
  }],
  [1500, 45, (r) => {
    const m = 2 ** int(r, 7, 13), n = 2 ** int(r, 7, 13), k = 2 ** int(r, 0, 6), s = (100 * k * (m + n)) / (m * n), o = (x) => `${Number(x.toPrecision(3))} %`; if (2 * k >= Math.min(m, n)) return null;
    const extra = pick(r, ['', ' Everything else stays fixed.', ' Nothing else is learnt.', ' The old weights stay.', ' No other weight changes.']); return K(r, `A trained layer is a $${m} \\times ${n}$ matrix. It is tuned by adding $BC$, where $B$ has ${k} column${k > 1 ? 's' : ''} and $C$ has ${k} row${k > 1 ? 's' : ''}.${extra} How many new numbers are learnt, compared with the size of the layer?`, o(s), [o((100 * k * k) / (m * n)), o((100 * k) / Math.min(m, n)), o(s / 2), o((100 * m * n) / (m * n + k * (m + n))), o(s * k + 1), o(2 * s)], [`$B$ has $${m} \\cdot ${k}$ numbers and $C$ has $${k} \\cdot ${n}$: together ${k * (m + n)}`, `The layer has $${m} \\cdot ${n} = ${m * n}$`, `The share is about ${o(s)}`]);
  }],
];

// ---------- 35: loops and groups
const wires = (r, n, m) => { const all = []; for (let i = 1; i <= n; i++) for (let j = i + 1; j <= n; j++) all.push(r() < 0.5 ? [i, j] : [j, i]); return sample(r, all, m); };
const pieces = (n, E) => { const id = list(n); for (const [a, b] of E) { const [x, y] = [id[a - 1], id[b - 1]]; id.forEach((z, i) => { if (z === x) id[i] = y; }); } return new Set(id).size; };
const loops = [
  [1500, 50, (r) => {
    const n = int(r, 4, 7), m = int(r, 3, Math.min(9, (n * (n - 1)) / 2)), E = wires(r, n, m), p = pieces(n, E);
    return N(`A circuit has the junctions 1 to ${n} and the wires ${E.map((e) => e.join('–')).join(', ')}. How many independent loop currents does it have?`, m - n + p, [`The table of differences $B$ has ${m} rows, one for each wire, and ${n} columns`, `The circuit has ${p} separate part${p > 1 ? 's' : ''}, so $B$ has the rank $${n} - ${p} = ${n - p}$`, `The nullspace of $B${mT}$ has the dimension $${m} - ${n - p} = ${m - n + p}$. Its members are the flows round loops`]);
  }],
  [1600, 60, (r) => {
    const n = 4, m = 5, E = wires(r, n, m), net = (f) => list(n, (i) => sum(E.map(([a, b], k) => (b === i + 1 ? f[k] : 0) - (a === i + 1 ? f[k] : 0)))), ok = (f) => net(f).every((x) => !x), all = []; const go = (f) => { if (f.length === m) { if (f.some(Boolean) && ok(f)) all.push(f); return; } for (let x = -2; x <= 2; x++) go([...f, x]); }; go([]); if (!all.length) return null; const f = pick(r, all), w = list(8, () => { const g = [...f]; const i = int(r, 0, m - 1); g[i] = g[i] ? -g[i] : pick(r, [1, -1, 2]); return g; }).filter((g) => !ok(g)).map((g) => $(V(g)));
    return K(r, 'Current flows through five wires, listed in the table with their directions. A negative number means it flows against the arrow. Which list of currents, wire by wire, obeys Kirchhoff’s law at every junction?', $(V(f)), w, ['At every junction as much must flow in as out', `For $${V(f)}$ the differences at the four junctions are ${net(f).map((x) => x + 0).join(', ')}`, 'It is a mix of flows round loops. The others pile up current somewhere'], { show: { table: { head: ['Wire', 'From', 'To'], rows: E.map(([a, b], i) => [String(i + 1), String(a), String(b)]) } } });
  }],
];
const groups = [
  [1500, 40, (r) => {
    const g = int(r, 1, 4), n = 7, l = [0]; for (let i = 1; i < g; i++) l.push(int(r, 1, 9) / 100); for (let i = g; i < n; i++) l.push(int(r, 60, 400) / 100); l.sort((a, b) => a - b); if (new Set(l).size < n) return null; const gap = list(n - 1, (i) => l[i + 1] - l[i]); if (gap.some((x, i) => i !== g - 1 && 1.25 * x > gap[g - 1])) return null; // the largest gap must say the same
    return choose4(`The smallest eigenvalues of the Laplacian of a network are ${l.join(', ')}. How many groups with few links between them does that suggest?`, ['One', 'Two', 'Three', 'Four'], g - 1, [`${g === 1 ? 'Only 0 itself is small' : `${l.slice(0, g).join(', ')} lie near 0`}, and then comes the largest jump of the list, to ${l[g]}`, 'With no links between the groups each would give one eigenvalue 0. A few links lift them a little', `So use ${g === 1 ? 'no split at all: the network hangs together well' : `the first ${g} eigenvectors as coordinates and look for ${g} clumps`}`]);
  }],
  [1600, 60, (r) => {
    const c = [vec(r, 2, 6), vec(r, 2, 6)], p = list(5, () => vec(r, 2, 8)), d = (x, y) => sq(x.map((z, i) => z - y[i])), side = p.map((x) => Math.sign(d(x, c[0]) - d(x, c[1]))); if (side.includes(0) || same(...c)) return null; const mine = p.filter((_, i) => side[i] < 0); if (mine.length < 2 || mine.length > 4 || new Set(p.map(String)).size < 5) return null; const m = [0, 1].map((i) => sum(mine.map((x) => x[i])) / mine.length);
    return F(`One round of $k$-means. The points are ${p.map((x) => $(V(x))).join(', ')}, and the centres stand at $${V(c[0])}$ and $${V(c[1])}$. Where does the first centre move?`, [['$x$', m[0]], ['$y$', m[1]]], ['Give each point to the nearer centre', `Nearer to $${V(c[0])}$ are ${mine.map((x) => $(V(x))).join(', ')}`, `The centre moves to their mean, $${V(m.map(two))}$`]);
  }],
];

// ---------- 36: support vectors
const support = [
  [1450, 40, (r) => {
    const w = vec(r, 2, 12), n = sq(w), b = int(r, -9, 9); if (n < 2) return null;
    return N(`A corridor has the edges $${L([...w, b], ['x', 'y', ''])} = 1$ and $${L([...w, b], ['x', 'y', ''])} = -1$. How wide is it?`, 2 / Math.sqrt(n), [`$\\vec w = ${V(w)}$ has the length $\\sqrt{${n}}$`, `From one edge to the other $\\vec w \\cdot \\vec x$ changes by 2, so the width is $\\frac{2}{\\sqrt{${n}}} \\approx ${two(2 / Math.sqrt(n))}$`, 'That is why the widest corridor has the shortest $\\vec w$']);
  }],
  [1550, 55, (r) => {
    const w = full(r, 2, 5), b = int(r, -8, 8), at = (v) => { const pts = []; for (let x = -8; x <= 8; x++) for (let y = -8; y <= 8; y++) if (dot(w, [x, y]) + b === v) pts.push([x, y]); return pts; }, s = pick(r, [1, -1]), on = at(s), off = [2, 3, 4, 5, 6].flatMap((k) => at(s * k)); if (!on.length || off.length < 3) return null; const p = pick(r, on), wr = sample(r, off, 5);
    return K(r, `The widest corridor between two groups has the edges $\\vec w \\cdot \\vec x + b = \\pm1$ with $\\vec w = ${V(w)}$ and $b = ${b}$. These four points belong to the ${s > 0 ? 'positive' : 'negative'} group. Which one can have a push $\\mu$ above 0?`, $(V(p)), wr.map((x) => $(V(x))), ['By the KKT conditions $\\mu$ can only be above 0 where the fence is touched: on the edge of the corridor', `$${V(w)} \\cdot ${V(p)} ${sg(b)} = ${s}$: this one lies on the edge`, 'The others lie further out. Take them away, and the corridor stays']);
  }],
];

// ---------- 37: the Levi-Civita symbol
const levi = [
  [1500, 40, (r) => {
    const n = int(r, 5, 7), p = shuffle(r, list(n, (i) => i + 1)); if (r() < 0.25) p[int(r, 0, n - 1)] = pick(r, p); let c = 0; const rep = new Set(p).size < n; for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) if (p[i] > p[j]) c++; const x = rep ? 0 : c % 2 ? -1 : 1;
    return N(`The Levi-Civita symbol with ${n} indices is 1, $-1$ or 0. What is $\\varepsilon_{${p.join('')}}$?`, x, rep ? ['One number appears twice. Swapping the two equal indices changes nothing, but it must change the sign, so the value is 0'] : ['Count the pairs that stand in the wrong order', `There are ${c}, which is ${c % 2 ? 'odd' : 'even'}`, `So the value is $${x}$. It is the sign of that product in the determinant`]);
  }],
  [1600, 50, (r) => {
    const a = full(r, 3, 9), right = [[0, a[2], -a[1]], [-a[2], 0, a[0]], [a[1], -a[0], 0]], w = [T2(right), [[0, a[2], a[1]], [a[2], 0, a[0]], [a[1], a[0], 0]], diag(a), [[0, a[0], -a[1]], [-a[0], 0, a[2]], [a[1], -a[2], 0]], [[0, a[1], -a[2]], [-a[1], 0, a[0]], [a[2], -a[0], 0]]].filter((B) => !eqM(B, right));
    return K(r, `Feed $\\vec a = ${V(a)}$ into the first index of $\\varepsilon_{ijk}$: $M_{jk} = \\sum_i \\varepsilon_{ijk}a_i$. Which matrix is left?`, $(M(right)), w.map((B) => $(M(B))), ['$M_{12} = \\varepsilon_{312}a_3 = a_3$, since 312 takes two swaps', '$M_{13} = \\varepsilon_{213}a_2 = -a_2$, since 213 takes one swap', `$M_{23} = \\varepsilon_{123}a_1 = a_1$, and $M_{kj} = -M_{jk}$`, 'One index was used up by the sum: three indices became two']);
  }],
];

// ---------- 4: search scores
const search = [
  [1100, 45, (r) => {
    const D = list(4, () => full(r, 3, 4)), q = full(r, 3, 4), s = D.map((d) => dot(d, q) / Math.sqrt(sq(d))), best = s.indexOf(Math.max(...s)), raw = D.map((d) => dot(d, q)), long = raw.indexOf(Math.max(...raw)); if (s.some((x, i) => i !== best && s[best] - x < 0.15) || s[best] <= 0 || (long === best && r() < 0.6)) return null;
    return choose4(`Four texts are the rows of $D = ${M(D)}$, and the question is $\\vec q = ${V(q)}$. Which text points most nearly the way of the question?`, ['Text 1', 'Text 2', 'Text 3', 'Text 4'], best, [`$D\\vec q = ${V(raw)}$`, `Divide by the lengths of the rows: about ${s.map(two).join(', ')}. The length of $\\vec q$ is the same for all and can stay out`, `Text ${best + 1} has the largest${long === best ? '' : `. Text ${long + 1} has a larger dot product only because its arrow is long`}`]);
  }],
  [1200, 55, (r) => {
    const D = list(3, () => vec(r, 2, 6)), q = full(r, 2, 4); if (D.some((d) => !d.some(Boolean))) return null; const s = D.map((d) => dot(d, q) / Math.sqrt(sq(d))), ord = (z) => [0, 1, 2].sort((a, b) => z[b] - z[a]).map((i) => i + 1).join(', '), v = [...s].sort((a, b) => a - b); if (v[1] - v[0] < 0.2 || v[2] - v[1] < 0.2) return null; const all = ['1, 2, 3', '1, 3, 2', '2, 1, 3', '2, 3, 1', '3, 1, 2', '3, 2, 1'], right = ord(s), trap = ord(D.map((d) => dot(d, q)));
    return K(r, `Texts 1 to 3 are the arrows ${D.map((d) => $(V(d))).join(', ')}, and a question is $${V(q)}$. Sort the texts by cosine, best first.`, right, all.filter((x) => x !== right), [`Dot products: ${D.map((d) => dot(d, q)).join(', ')}`, `Divided by the lengths of the texts: about ${s.map(two).join(', ')}`, `So the order is ${right}${trap === right ? '' : `. By dot product alone it would be ${trap}, since long arrows get an advantage`}`]);
  }],
];

// ---------- 13: one solution plus the nullspace, for functions
const plusC = [
  [1300, 45, (r) => {
    const k = nonzero(r, -5, 5), a = nonzero(r, -6, 6), b = nonzero(r, -6, 6), c = nonzero(r, -9, 9), p = `${co(a)}x ${sg(b)}`, rhs = [a - k * b, -k * a], e = (s) => `e^{${co(s)}x}`, w = (s) => `$y = ${s}$`;
    return K(r, `$y = ${p}$ solves the equation $y^{\\prime} ${sg(-k).replace(/ 1$/, ' ')}y = ${L([rhs[1], rhs[0]], ['x', ''])}$. Which function solves it too?`, w(`${p} ${sg(c).replace(/ 1$/, ' ')}${e(k)}`), [`${p} ${sg(c)}`, `${p} ${sg(c).replace(/ 1$/, ' ')}${e(2 * k)}`, `${p} ${sg(c).replace(/ 1$/, ' ')}${e(-k)}`, `${co(2 * a)}x ${sg(2 * b)} ${sg(c).replace(/ 1$/, ' ')}${e(k)}`].map(w), ['The left side is a linear machine. All solutions are one solution plus its nullspace', `The nullspace holds the $y$ with $y^{\\prime} = ${co(k)}y$: the multiples of $${e(k)}$`, 'Twice a solution would give twice the right side']);
  }],
  [1400, 55, (r) => {
    const a = nonzero(r, -5, 5), c = int(r, -9, 9), d = nonzero(r, -9, 9), t = int(r, 1, 5), y = a * t * t + d * t + c;
    return F(`$y^{\\prime\\prime} = ${2 * a}$, $y(0) = ${c}$ and $y(${t}) = ${y}$. All solutions are $y = ${co(a)}x^2 + p + qx$. Find $p$ and $q$.`, [['$p$', c], ['$q$', d]], ['Taking two slopes kills constants and lines, so the nullspace has dimension 2 and two facts are needed', `$y(0) = p = ${c}$`, `$y(${t}) = ${a * t * t} ${sg(c)} + ${t === 1 ? '' : t}q = ${y}$ gives $q = ${d}$`]);
  }],
];

// ---------- 33: nearly zero
const nearZero = [
  [1500, 45, (r) => {
    const n = 6, m = int(r, 6, 900), top = int(r, 1, 3), k = int(r, 1, 5), ex = [top]; while (ex.length < k) ex.push(ex.at(-1) - int(r, 0, 3)); if (ex.at(-1) < -7) return null; const low = -16 + top; while (ex.length < n) ex.push(low - int(r, 0, 1)); const s = ex.map((e) => `$${int(r, 1, 9)} \\cdot ${ten(e)}$`), o = [k, n, k - 1, k + 1, n - k].filter((x) => x > 0 && x <= n);
    return K(r, `A measured $${m} \\times ${n}$ table has the computed singular values ${s.join(', ')}. The computer keeps about 16 digits. What is the numerical rank?`, String(k), [...o, 1, 2, 3, 4], [`Rounding errors have about the size $10^{-16}\\sigma_1$, times a factor for the size of the table: nothing below about $${ten(top - 12)}$ can be trusted`, `${k} singular value${k > 1 ? 's' : ''} stand${k > 1 ? '' : 's'} clearly above that`, 'The rest is noise. On paper those are probably 0']);
  }],
  [1550, 55, (r) => {
    const n = int(r, 3, 60), a = int(r, 1, 9), b = int(r, 1, 9), e = int(r, 3, 12), s = (t, ok, why) => S(t, ok, why, 'float', {});
    const st = [s(`To see whether a computed $x$ equals $0.${a}$, test $x = 0.${a}$ exactly.`, false, 'Two ways of rounding can differ in the last digit.'), s(`$|x - y| \\le ${ten(-e)}|x|$ is a sensible test for "equal" if $x$ and $y$ carry about ${e + 2} good digits.`, true, 'It compares the difference with the size of the numbers.'), s(`$|x - y| \\le ${ten(-e)}$ is a good test for numbers of every size.`, false, `For numbers near $${ten(-e - 5)}$ it always says yes.`), s(`The ${n} by ${n} Hilbert matrix is invertible on paper.`, true, 'It is, at every size. Only the computer loses sight of it.'), s(`A computed determinant of $${b} \\cdot ${ten(-e)}$ proves that a matrix is nearly singular.`, false, 'The determinant depends on the units. The ratio of singular values is the right measure.'), s('After rounding, a singular matrix usually has a smallest singular value that is tiny, but not 0.', true, 'That is why one counts the values above the noise.'), s('A pivot that should be 0 may come out tiny, and dividing by it ruins the result.', true, 'Hence row swaps, and a limit below which a pivot counts as 0.')];
    return tick(r, 'You work with numbers that a computer has rounded. Which are true?', st);
  }],
];

// ---------- 35: the jump as a matrix of rank one
const teleport = [
  [1550, 45, (r) => {
    const n = int(r, 2, 90) * 10 ** int(r, 3, 6), d = int(r, 3, 40), o = (x) => { const e = Math.floor(Math.log10(x) + 1e-9); return `about $${Number((x / 10 ** e).toPrecision(2))} \\cdot ${ten(e)}$`; }, right = n * (d + 1);
    return K(r, `A web has $${n}$ pages with ${d} links each on average. One step of PageRank with jumps is $\\vec\\pi \\to \\alpha\\vec\\pi P + \\frac{1 - \\alpha}{n}$. How many numbers must be added up, if the step is done cleverly?`, o(right), [o(n * n), o(n), o(n * n * d), o(n * d * d), o(n * n / d)], [`Along the links: $${n} \\cdot ${d}$ numbers`, 'The jump adds the same number to every page, one more for each', `Together ${o(right)}. Written out as a full matrix it would be ${o(n * n)}`]);
  }],
  [1600, 60, (r) => {
    const n = 4, A = list(n, (i) => sample(r, list(n).filter((j) => j !== i), int(r, 1, 3))), p = [int(r, 1, 8), int(r, 1, 8), int(r, 1, 8)], q = [...p, 20 - sum(p)].map((x) => x / 20), al = pick(r, [0.5, 0.6, 0.8, 0.85, 0.9]), j = int(r, 0, n - 1); if (q[3] <= 0) return null; const from = list(n).filter((i) => A[i].includes(j)); if (!from.length) return null; const link = sum(from.map((i) => q[i] / A[i].length)), x = al * link + (1 - al) / n;
    return N(`Four pages have the weights $${V(q)}$. The table shows their links. A reader follows a random link with probability $\\alpha = ${al}$ and jumps to any page otherwise. What is the weight of page ${j + 1} after one step?`, x, [`Along the links page ${j + 1} gets $${from.map((i) => (A[i].length === 1 ? q[i] : `\\frac{${q[i]}}{${A[i].length}}`)).join(' + ')} \\approx ${link.toFixed(4)}$`, `Times $\\alpha$: ${(al * link).toFixed(4)}`, `The jump adds $\\frac{1 - ${al}}{4} = ${two((1 - al) / 4 * 100)} \\cdot 10^{-2}$ to every page, since the weights add up to 1`, `Together about ${two(x)}`], { show: { table: { head: ['Page', 'Links to'], rows: A.map((w, i) => [String(i + 1), [...w].sort().map((z) => z + 1).join(', ')]) } } });
  }],
];

export default {
  4: [skill('search-scores', 'Scores for a search', '4.3', search)],
  13: [skill('plus-c', 'One solution plus the nullspace', '13.3', plusC)],
  3: [skill('limited-weights', 'Weights that have limits', '3.2', limits)],
  5: [skill('three-shears', 'A turn from three leans', '5.3', threeShears)],
  9: [skill('never-invert', 'Factor and solve', '9.4', neverInvert)],
  14: [skill('extend-basis', 'Completing a basis', '14.4', extend)],
  19: [skill('redundant-weights', 'Weights that aren’t unique', '19.5', redundant), skill('held-out', 'Data kept back', '19.6', heldOut), skill('outliers', 'Wild points', '19.7', outlier), skill('correlation', 'Correlation', '19.8', correlation)],
  20: [skill('legendre', 'Perpendicular polynomials', '20.4', legendre)],
  21: [skill('area-scale', 'Curved maps and density', '21.4', areaScale)],
  22: [skill('normals', 'How normals travel', '22.4', normals)],
  25: [skill('normal-modes', 'Normal modes', '25.5', modes), skill('resting-points', 'Near a place at rest', '25.6', resting), skill('rate-matrices', 'Rates between states', '25.7', rates), skill('resonance', 'Resonance', '25.8', resonance)],
  27: [skill('correlated', 'Covariance under a map', '27.4', correlated), skill('inertia', 'Signs that stay', '27.5', inertia)],
  28: [skill('hump', 'Growth before decay', '28.3', hump), skill('schur-form', 'Schur’s triangle', '28.4', schur)],
  29: [skill('polar-form', 'Polar decomposition', '29.6', polar)],
  30: [skill('whitening', 'Whitening', '30.6', whiten), skill('pca-limits', 'What PCA can’t see', '30.7', pcaLimits)],
  32: [skill('convolution', 'Filters and waves', '32.5', convolve)],
  33: [skill('inverse-iteration', 'Aiming at an eigenvalue', '33.9', inverseIter), skill('qr-algorithm', 'The QR algorithm', '33.10', qrAlg), skill('preconditioning', 'Krylov spaces and preconditioning', '33.11', precondition), skill('near-zero', 'Zero or nearly zero', '33.12', nearZero)],
  34: [skill('thin-tables', 'Big tables from thin ones', '34.9', thinTables)],
  35: [skill('loop-currents', 'Loop currents', '35.5', loops), skill('spectral-groups', 'Finding groups', '35.6', groups), skill('cheap-jump', 'The jump that costs nothing', '35.7', teleport)],
  36: [skill('support-vectors', 'Support vectors', '36.6', support)],
  37: [skill('levi-civita', 'The Levi-Civita symbol', '37.7', levi)],
};
