// Third pass, part three: practice for ideas that whole sections of the book rest on, taught in site/lessons/linear-algebra/k.js.
import { By, F, K, L, M, N, Or, P, S, V, by, co, dot, full, gcd, int, mT, mul, mv, nonzero, par, pick, plus, sample, sg, shuffle, skill, sq, sum, tick, vec } from './lib.js';
import { an, choose4 } from './e.js';

const list = (n, f = (i) => i) => Array.from({ length: n }, (_, i) => f(i)), same = (A, B) => String(A) === String(B), two = (x) => String(Math.round(x * 100) / 100), ten = (k) => `10^{${k}}`;

// ---------- 25: products of flows
const flowRules = [
  [1500, 45, (r) => {
    const A = [vec(r, 2, 5), vec(r, 2, 5)], p = pick(r, [-3, -2, -1, 2, 3]), q = nonzero(r, -4, 4), [[a, b], [c, d]] = A; if (!b && !c) return null; const right = [[p * a + q, p * b + 0], [p * c + 0, p * d + q]], wrongs = [[[a, c], [b, d]], [[d, b], [c, a]], [[a, -b], [c, d]], [[p, 0], [0, q]], [[a, b + q], [c, d]], [[a + q, b], [c, d]]].map((B) => B.map((w) => w.map((x) => x + 0))).filter((B) => !same(mul(A, B), mul(B, A)));
    return K(r, `$A = ${M(A)}$. For which $B$ does the rule $e^{A+B} = e^Ae^B$ hold because $A$ and $B$ commute?`, `$${M(right)}$`, wrongs.map((B) => `$${M(B)}$`), [`Any mix of $A$ and $I$ commutes with $A$, since $A \\cdot A = A \\cdot A$ and $AI = IA$`, `This one is $${co(p)}A ${sg(q)}I$`.replace(/ (\d)I/, (_, n) => ` ${n === '1' ? '' : n}I`), 'For the others $AB \\ne BA$: compare one entry of each product']);
  }],
  [1600, 70, (r) => {
    const nil = () => { const u = [int(r, -2, 2), int(r, -2, 2)], k = pick(r, [-2, -1, 1, 2]); return [[k * u[0] * u[1], -k * u[0] * u[0]], [k * u[1] * u[1], -k * u[0] * u[1]]].map((w) => w.map((x) => x + 0)); }, A = nil(), B = nil(), ab = mul(A, B), ba = mul(B, A), I = (X) => X.map((w, i) => w.map((x, j) => x + (i === j ? 1 : 0))); if (same(ab, ba) || ab[0][0] === ba[0][0] || !A.flat().some(Boolean) || !B.flat().some(Boolean)) return null;
    const one = mul(I(A), I(B))[0][0], other = mul(I(B), I(A))[0][0], row = (X, Y) => `${P(X[0][0])} \\cdot ${P(Y[0][0])} + ${P(X[0][1])} \\cdot ${P(Y[1][0])}`;
    return F(`$A = ${M(A)}$ and $B = ${M(B)}$ have $A^2 = 0$ and $B^2 = 0$. Find the top left entry of $e^Ae^B$ and of $e^Be^A$.`, [['$e^Ae^B$', one], ['$e^Be^A$', other]], ['The series $e^A = I + A + \\frac12A^2 + \\dots$ stops after two terms, because $A^2 = 0$', `$e^A = I + A = ${M(I(A))}$ and $e^B = ${M(I(B))}$`, `$e^Ae^B$: $${row(I(A), I(B))} = ${one}$`, `$e^Be^A$: $${row(I(B), I(A))} = ${other}$. The order counts, because $AB \\ne BA$`]);
  }],
];

// ---------- 29: the thin SVD
const thinSvd = [
  [1500, 55, (r) => {
    const m = int(r, 5, 90), n = int(r, 5, 90), k = int(r, 2, Math.min(m, n) - 2), s = (t, ok, why) => S(t, ok, why, 'thin', {}); if (m === n || k > 40) return null;
    const st = [s(`$U_r$ is $${m} \\times ${k}$.`, true, 'One column for each singular value above 0, each as long as a column of $A$.'), s(`$U_r$ is $${k} \\times ${m}$.`, false, 'Its columns are as long as those of $A$.'), s(`$V_r${mT}$ is $${k} \\times ${n}$.`, true, 'One row for each singular value above 0.'), s(`$V_r${mT}$ is $${n} \\times ${n}$.`, false, 'That is the full version, with rows that only meet zeros.'), s(`$U_r${mT}U_r$ is the $${k} \\times ${k}$ identity.`, true, 'The columns kept are still perpendicular and of length 1.'), s(`$U_rU_r${mT}$ is the $${m} \\times ${m}$ identity.`, false, `Its rank is only ${k}. It projects onto the column space.`), s('$U_r\\Sigma_rV_r' + mT + '$ is exactly $A$.', true, 'What was cut only met zeros.'), s('$U_r\\Sigma_rV_r' + mT + '$ is only close to $A$.', false, 'Nothing is lost until a singular value above 0 is dropped.'), s('The columns of $V_r$ are a basis of the nullspace of $A$.', false, 'Those are the columns that were cut. The ones kept span the row space.'), s('The columns of $U_r$ are a basis of the column space of $A$.', true, 'Each is $A\\vec v_i \\div \\sigma_i$.')];
    return tick(r, `$A$ is $${m} \\times ${n}$ and has rank ${k}. Its thin SVD keeps only the ${k} singular values above 0: $A = U_r\\Sigma_rV_r${mT}$. Which are true?`, st);
  }],
  [1550, 50, (r) => {
    const m = int(r, 10, 120) * 10, n = int(r, 10, 120) * 10, c = pick(r, [1, 2, 4, 5, 10]), k = Math.floor(m * n / c / (m + n + 1)); if (k < 2) return null;
    return N(`A grey picture has $${m} \\times ${n}$ points. You keep $k$ layers of its SVD: a column, a row and one number for each. What is the largest $k$ that needs at most ${c === 1 ? 'as many numbers as the picture itself' : `$\\frac{1}{${c}}$ of the numbers of the picture`}?`, k, [`One layer takes $${m} + ${n} + 1 = ${m + n + 1}$ numbers`, `The picture has $${m} \\cdot ${n} = ${m * n}$${c === 1 ? '' : `, and $\\frac{1}{${c}}$ of that is $${two(m * n / c)}$`}`, `$${two(m * n / c)} \\div ${m + n + 1} \\approx ${two(m * n / c / (m + n + 1))}$, rounded down`]);
  }],
];

// ---------- 30: most spread, least error
const spreadError = [
  [1500, 75, (r) => {
    const X = list(3, () => vec(r, 2, 6)), u = pick(r, [[3, 4], [4, 3], [-3, 4], [4, -3]]); X.push(by(-1, X.reduce(plus)).map((x) => x + 0)); if (X.some((p) => !p[0] && !p[1]) || X[3].some((x) => Math.abs(x) > 8)) return null; const d = X.map((p) => dot(p, u)), s = sum(d.map((x) => x * x)) / 25, t = sum(X.map(sq)); if (t - s < 0.01) return null;
    return F(`Four centred points: $${X.map(V).join(',\\ ')}$. They are projected onto the line through $\\vec 0$ along $\\vec u = \\frac15${V(u)}$. Find the sum of the squared shadows, and the sum of the squared distances to the line.`, [['shadows', s], ['distances', t - s]], [`The lengths of the shadows are the dot products with $\\vec u$: $\\frac15${V(d)}$`, `Squared and added: $${sum(d.map((x) => x * x))} \\div 25 = ${two(s)}$`, `The squared distances to $\\vec 0$ add up to $${X.map(sq).join(' + ')} = ${t}$`, `Pythagoras for each point: $${t} - ${two(s)} = ${two(t - s)}$`]);
  }],
  [1650, 75, (r) => {
    const [p, q] = pick(r, [[1, 1], [1, 2], [2, 1], [1, 3], [3, 1], [2, 3], [3, 2], [1, -1], [1, -2], [2, -1], [3, -1], [1, -3]]), n = p * p + q * q, [b, a] = sample(r, list(14, (i) => i + 1), 2).sort((x, y) => x - y), G = [[a * p * p + b * q * q, (a - b) * p * q], [(a - b) * p * q, a * q * q + b * p * p]], l1 = a * n, l2 = b * n, what = r() < 0.5; if (G.flat().some((x) => Math.abs(x) > 150)) return null;
    return K(r, `The rows of $X$ are centred points of the plane, and $X${mT}X = ${M(G)}$. ${what ? 'What is the least possible sum of squared distances from the points to a line through the centre?' : 'Along the best line, how large is the sum of the squared shadows?'}`, what ? l2 : l1, [what ? l1 : l2, l1 + l2, G[0][0], G[1][1], Math.abs(G[0][1]), l1 - l2, G[0][0] + 2 * G[0][1]].filter((x) => x > 0), [`Along a unit vector $\\vec u$ the squared shadows add up to $\\vec u \\cdot X${mT}X\\vec u$. The largest value of this is the largest eigenvalue`, `Trace ${l1 + l2}, determinant ${l1 * l2}: the eigenvalues are ${l1} and ${l2}`, `All squared distances to the centre add up to the trace. So shadows ${l1} and error ${l2} belong to the same line`]);
  }],
  [1700, 90, (r) => {
    const n = int(r, 5, 400), d = int(r, 2, 60), x = pick(r, ['x', 'a', 'p']), u = pick(r, ['u', 'v', 'w']), X = `\\vec ${x}_i`, U = `\\vec ${u}`, kind = int(r, 0, 3), G = `X${mT}X`;
    if (kind === 1) return By('- - 01 2')(`The ${n} rows of $X$ are the points $${X}$ in $\\mathbb{R}^{${d}}$. For a unit vector $${U}$, their squared shadows on the line along $${U}$ add up to $${U} \\cdot ${G}${U}$.`, [`The shadow of $${X}$ has the length $|${X} \\cdot ${U}|$, so the sum is $\\sum(${X} \\cdot ${U})^2$.`, `Row $i$ of $X$ is $${X}$, so $${X} \\cdot ${U}$ is entry $i$ of $X${U}$.`, `So the sum of the squared shadows is $\\|X${U}\\|^2 = X${U} \\cdot X${U}$.`, `Move the first $X$ of this to the other side of the dot: $${U} \\cdot ${G}${U}$.`], ['All the points now sit in one small matrix, and the direction can still be chosen', 'Divided by the number of points this is the spread along the line'], { data: { proof: 'shadow-form', n, d } });
    if (kind === 2) return Or(`$${n}$ points $${X}$ in $\\mathbb{R}^{${d}}$ have the mean $\\vec m$. Among all points $\\vec c$, the sum $\\sum\\|${X} - \\vec c\\|^2$ is smallest for $\\vec c = \\vec m$.`, [`Go by way of the mean: $${X} - \\vec c = (${X} - \\vec m) + (\\vec m - \\vec c)$.`, `Square that and add up: $\\sum\\|${X} - \\vec m\\|^2 + 2(\\vec m - \\vec c) \\cdot \\sum(${X} - \\vec m) + ${n}\\|\\vec m - \\vec c\\|^2$.`, `The middle term drops out, because the differences $${X} - \\vec m$ add up to $\\vec 0$.`, `What is left is a part without $\\vec c$ and $${n}\\|\\vec m - \\vec c\\|^2$, which is smallest, namely 0, for $\\vec c = \\vec m$.`], ['This is why the points are centred first', 'The step in the middle works only for the mean: no other point has differences that add up to $\\vec 0$'], { data: { proof: 'mean-best', n, d } });
    if (kind === 3) return Or(`$${G}$ is $${d} \\times ${d}$ with perpendicular unit eigenvectors $\\vec q_i$ and eigenvalues $\\lambda_1 \\ge \\dots \\ge \\lambda_{${d}}$. No unit vector $${U}$ makes $${U} \\cdot ${G}${U}$ larger than $\\vec q_1$ does.`, [`Write $${U} = \\sum c_i\\vec q_i$. The $\\vec q_i$ are perpendicular with length 1, so $\\sum c_i^2 = \\|${U}\\|^2 = 1$.`, `With these $c_i$, $${U} \\cdot ${G}${U} = \\sum\\lambda_ic_i^2$.`, 'Every $\\lambda_i$ in that sum is at most $\\lambda_1$, so it is at most $\\lambda_1\\sum c_i^2 = \\lambda_1$.', `And $${U} = \\vec q_1$ reaches this bound: there $c_1 = 1$ and the other $c_i$ are 0.`], ['The sum is a weighted average of the eigenvalues, and no average is above the largest number in it', 'So the direction of the largest spread is the first eigenvector: the first principal component'], { data: { proof: 'top-direction', n, d } });
    return By('- 0 1 2 3')(`$${n}$ centred points $${X}$ in $\\mathbb{R}^{${d}}$: the line through $\\vec 0$ with the largest sum of squared shadows is also the line with the smallest sum of squared distances.`, [`Let $${U}$ be a unit vector. The shadow of $${X}$ on its line is $(${X} \\cdot ${U})${U}$, and the rest of $${X}$ is perpendicular to it.`, `From this right angle Pythagoras gives $\\|${X}\\|^2 = (${X} \\cdot ${U})^2 + d_i^2$, where $d_i$ is the distance to the line.`, `Add this up over all ${n} points: $\\sum\\|${X}\\|^2 = \\sum(${X} \\cdot ${U})^2 + \\sum d_i^2$.`, `The left side of this sum doesn’t contain $${U}$, so it is the same for every line.`, 'So when the first sum on the right goes up, the second goes down by the same amount. The largest of one comes with the smallest of the other.'], ['The two aims look different, but their sum is fixed', 'Everything rests on the right angle between a point’s shadow and its error', 'Centring matters: the best line must pass through the mean, and here that is $\\vec 0$'], { data: { proof: 'spread' } });
  }],
];

// ---------- 32: clicks and notes
const waveClick = [
  [1450, 45, (r) => {
    const N0 = 2 ** int(r, 3, 10), c = nonzero(r, -9, 9), f = int(r, 1, N0 / 2 - 1), g = int(r, 1, N0 / 2 - 1), p = int(r, 0, N0 - 1), k = int(r, 0, 5), cos = (h, a) => `${co(a)}\\cos\\frac{2\\pi \\cdot ${h}n}{${N0}}`; if (f === g) return null; const q = int(r, 0, N0 / 2 - 1);
    const [x, ans, why] = [
      [`$x_{${p}} = ${c}$ and all the others are 0`, N0, 'A single click has $X_k = ' + `${co(c)}\\omega^{${p}k}$. Its size is ${Math.abs(c)} for every $k$`],
      [`$x_n = ${c}$ for every $n$`, 1, 'A constant is the wave with $k = 0$'],
      [`$x_n = ${cos(f, c)}$`, 2, `A cosine is half the sum of two turning waves, $k = ${f}$ and $k = ${N0 - f}$`],
      [`$x_n = ${c} + ${cos(f, 1)}$`, 3, `The constant gives $k = 0$, the cosine gives $k = ${f}$ and $k = ${N0 - f}$`],
      [`$x_n = ${cos(f, c)} + ${cos(g, 1)}$`, 4, 'Each cosine gives two entries, at $k$ and at $N - k$, and these four places are different'],
      [`$x_{${q}} = x_{${q + N0 / 2}} = ${c}$ and all the others are 0`, N0 / 2, 'The two clicks are half a turn apart: they add up for even $k$ and cancel for odd $k$'],
    ][k];
    return N(`A signal has ${N0} samples $x_n$, numbered from 0: ${x}. How many of its ${N0} Fourier entries $X_k$ are not 0?`, ans, [why, k === 0 ? 'A signal that is short in time is spread over all frequencies' : k < 5 ? 'A signal that goes on for ever needs only a few frequencies' : 'Half of the entries are left']);
  }],
  [1600, 55, (r) => {
    const n = pick(r, [8, 12, 24, 36, 40, 60, 72, 90, 120, 180]), p = int(r, 0, n - 1), q = int(r, 0, n - 1), k = int(r, 1, n - 1), a = ((((q - p) * k) % n + n) % n) * 360 / n; if (!a || q <= p) return null;
    return N(`A signal of ${n} samples is one single click at place ${p}. Its Fourier entries are $X_k = \\sum_n x_n\\omega^{nk}$ with $\\omega = e^{2\\pi i/${n}}$. The click moves to place ${q}. By how many degrees does $X_{${k}}$ turn? Answer between 0 and 360.`, a, [`Before: $\\omega^{${p} \\cdot ${k}}$ times the height. After: $\\omega^{${q} \\cdot ${k}}$ times the same height`, `So $X_{${k}}$ is multiplied by $\\omega^{${(q - p) * k}}$. Its size stays the same`, `One $\\omega$ is $360^\\circ \\div ${n} = ${360 / n}^\\circ$. $${(q - p) * k} \\cdot ${360 / n} = ${(q - p) * k * 360 / n}$${(q - p) * k >= n ? `, and without full turns $${a}$` : ''}`]);
  }],
];

// ---------- 33: stability, the power method, fill-in
const BLAME = ['The problem: it magnifies even tiny errors', 'The method: it isn’t backward stable', 'Neither: it is just rounding, hardly magnified', 'The report: these three numbers can’t all be right'];
const backwardError = [
  [1500, 50, (r) => {
    const n = int(r, 10, 5000), k = int(r, 0, 3), b = k === 1 ? int(r, 5, 9) : int(r, 15, 16), c = k === 0 ? int(r, 7, 13) : k === 3 ? int(r, 1, 4) : int(r, 0, 2), f = k === 3 ? int(r, 1, b - c - 3) : b - c + int(r, 0, k ? Math.min(1, c) : 1);
    return choose4(`A computer rounds at about $${ten(-16)}$. It solves a system of ${n} equations with condition number $${c ? ten(c) : 1}$. The backward error is $${ten(-b)}$, the forward error $${ten(-f)}$. Where does the error in the answer come from?`, BLAME, k, [`Forward error is at most about condition number times backward error: $${ten(c - b)}$`, k === 3 ? `But $${ten(-f)}$ was reported, and that is far more. Something was measured wrongly` : k === 1 ? `A backward error of $${ten(-b)}$ is far above rounding, so the method solved a problem that is not the one it was given` : `The backward error is as small as rounding: the method did its job`, ...(k === 0 ? [`The factor $${ten(c)}$ belongs to the matrix. No method can avoid it without more digits`] : k === 2 ? ['And the condition number is small, so nothing was magnified much'] : [])]);
  }],
  [1650, 60, (r) => {
    const c = int(r, 2, 7), n = int(r, 10, 900), s = (t, ok, why) => S(t, ok, why, 'back', {});
    const st = [s(`$A${mT}A$ has condition number $${ten(2 * c)}$.`, true, 'Its singular values are the squares of those of $A$.'), s(`$A${mT}A$ has condition number $${ten(c)}$ as well.`, false, 'Its singular values are the squares of those of $A$.'), s('Multiplying by the orthogonal $Q$ of a QR factorisation magnifies relative errors up to $' + ten(c) + '$ times.', false, 'A turn keeps every length, so its condition number is 1.'), s('Multiplying by the orthogonal $Q$ of a QR factorisation leaves the size of an error unchanged.', true, 'A turn keeps every length.'), s(`With a backward error of $${ten(-16)}$, the forward error can be as large as about $${ten(c - 16)}$.`, true, 'It is at most the condition number times the backward error.'), s(`A backward error of $${ten(-16)}$ guarantees a forward error of about $${ten(-16)}$.`, false, `The condition number can magnify it to $${ten(c - 16)}$.`), s(`A better method could lower the condition number of $A$.`, false, 'It belongs to the matrix, not to the method.')];
    return tick(r, `$A$ is $${n} \\times ${n}$ with condition number $${ten(c)}$. Which are true?`, st);
  }],
];
const powerMethod = [
  [1450, 45, (r) => {
    const l = list(3, () => nonzero(r, -9, 9)), x = list(3, () => (r() < 0.25 ? 0 : nonzero(r, -9, 9))); if (r() < 0.45) l[1] = -l[0]; const on = [0, 1, 2].filter((i) => x[i]); if (new Set(l).size < 3 || on.length < 2) return null; const top = Math.max(...on.map((i) => Math.abs(l[i]))), win = on.filter((i) => Math.abs(l[i]) === top), right = win.length > 1 ? 3 : win[0]; if (right < 3 && r() < 0.3 && on.length === 3) return null;
    return choose4(`$A\\vec v_1 = ${co(l[0])}\\vec v_1$, $A\\vec v_2 = ${co(l[1])}\\vec v_2$, $A\\vec v_3 = ${co(l[2])}\\vec v_3$, and the start is $${L(x, ['\\vec v_1', '\\vec v_2', '\\vec v_3'])}$. Multiply by $A$ again and again, rescaling each time. On which line does the arrow settle, without rounding?`, ['The line of $\\vec v_1$', 'The line of $\\vec v_2$', 'The line of $\\vec v_3$', 'On none of them'], right, [`After $n$ steps each part has been multiplied by its eigenvalue $n$ times. Only the size of the eigenvalue decides, not its sign`, on.length < 3 ? `The start has no part along $\\vec v_{${x.indexOf(0) + 1}}$, so that eigenvalue never plays a role` : 'All three parts are there at the start', right === 3 ? `$${l[win[0]]}$ and $${l[win[1]]}$ have the same size. One part flips its sign each time and the other doesn’t, so the arrow jumps between two lines` : `The largest in size is $${l[right]}$. The other parts shrink compared with this one`]);
  }],
  [1550, 60, (r) => {
    const a = int(r, 5, 60), b = int(r, 2, a - 1), d = int(r, 2, 6), q = b / a, n = Math.ceil(d / -Math.log10(q)), raw = d / -Math.log10(q); if (Math.abs(raw - Math.round(raw)) < 0.02 || n > 400) return null;
    return N(`The two largest eigenvalues of a matrix are ${a} and ${b}. The power method starts with equal parts along both eigenvectors. After how many steps is the second part for the first time less than $${ten(-d)}$ of the first?`, n, [`Each step multiplies the ratio of the two parts by $${b} \\div ${a} \\approx ${q.toFixed(4)}$`, `You need $n\\log_{10}(${a} \\div ${b}) > ${d}$`, `$${d} \\div ${(-Math.log10(q)).toFixed(4)} \\approx ${two(raw)}$, so ${n} steps`]);
  }],
  [1650, 60, (r) => {
    const A = [[int(r, 1, 9), nonzero(r, -5, 5)], [0, int(r, 1, 9)]]; A[1][0] = A[0][1]; const v = [int(r, 1, 4), nonzero(r, -4, 4)], w = mv(A, v), e = dot(v, w) / sq(v); if (par(v, w) || gcd(v[0], Math.abs(v[1])) > 1) return null;
    return F(`The power method on $A = ${M(A)}$ has reached the direction $\\vec v = ${V(v)}$. Which direction $A\\vec v$ comes next, before rescaling? And what is the estimate $\\frac{\\vec v \\cdot A\\vec v}{\\vec v \\cdot \\vec v}$ of the eigenvalue?`, [['first entry', w[0]], ['second entry', w[1]], ['estimate', e]], [`$A\\vec v = ${V(w)}$`, `$\\vec v \\cdot A\\vec v = ${dot(v, w)}$ and $\\vec v \\cdot \\vec v = ${sq(v)}$`, `$${dot(v, w)} \\div ${sq(v)} \\approx ${two(e)}$. For an exact eigenvector $A\\vec v = \\lambda\\vec v$, and this would be exactly $\\lambda$`]);
  }],
];
const fillIn = [
  [1450, 45, (r) => {
    const n = int(r, 6, 60), p = int(r, 1, n), k = n - p, a = Math.max(0, k * (k - 1));
    return N(`In a system of ${n} equations unknown ${p} appears in all of them. Every other unknown appears only in its own equation and in equation ${p}. You eliminate in the given order. How many entries of the matrix that were 0 become different from 0 in general?`, a, [`Eliminating one of the unknowns before number ${p} changes only the entry in row ${p}, column ${p}`, `Step ${p} subtracts row ${p} from the ${k} rows below it. All $${k} \\cdot ${k}$ entries there are filled`, `The ${k} on the diagonal were not 0 before. $${k} \\cdot ${k} - ${k} = ${a}$${a ? '. With the busy unknown last, nothing would be filled' : ''}`]);
  }],
  [1550, 45, (r) => {
    const n = int(r, 2, 90) * 100, k = pick(r, [2, 3, 4, 5, 10]), band = r() < 0.4, right = band ? n * k ** 3 : n * k;
    return K(r, `A computer solves ${n} equations by elimination in one minute. ${band ? 'Each unknown appears only in its own equation and in the two next to it.' : 'All entries of the matrix are different from 0.'} A new computer is ${k ** 3} times as fast. About how many equations of this kind can it solve in one minute?`, right, [n * k, n * k ** 3, n * k * k, n * k ** 3 * 3, n + k ** 3, n * (k + 1)], band ? ['Here every step touches only one row, and there are $n$ steps. The work grows like $n$', `So ${k ** 3} times the speed means ${k ** 3} times as many equations`] : ['The work grows like $\\frac13n^3$', `$${k}^3 = ${k ** 3}$, so ${k} times as many equations take ${k ** 3} times as many steps`, `$${k} \\cdot ${n} = ${n * k}$. Speed alone doesn’t get you far here`]);
  }],
];

// ---------- 35: neighbours, heat and bottlenecks
const linkTable = (E) => ({ table: { head: ['link', 'weight'], rows: E.map(([a, b, w]) => [`${a} to ${b}`, `${w}`]) } });
const laplacianFlow = [
  [1500, 75, (r) => {
    const all = [[1, 2], [1, 3], [1, 4], [2, 3], [2, 4], [3, 4]], E = sample(r, all, 4).sort((a, b) => a[0] - b[0] || a[1] - b[1]).map((e) => [...e, int(r, 1, 5)]), x = vec(r, 4, 9), i = int(r, 1, 4), near = E.filter((e) => e[0] === i || e[1] === i); if (near.length < 2 || new Set(x).size < 4) return null; const d = near.map(([a, b, w]) => [w, x[i - 1] - x[(a === i ? b : a) - 1]]), y = sum(d.map(([w, t]) => w * t)), en = E.map(([a, b, w]) => [w, x[a - 1] - x[b - 1]]);
    return F(`The points 1 to 4 have the temperatures $\\vec x = ${V(x)}$. The table lists the links and their weights. Find entry ${i} of $L\\vec x$, and the energy $\\vec x \\cdot L\\vec x$.`, [[`entry ${i}`, y], ['energy', sum(en.map(([w, t]) => w * t * t))]], [`Entry ${i} adds up weight times (own temperature minus neighbour’s): $${d.map(([w, t]) => `${w} \\cdot ${P(t)}`).join(' + ')} = ${y}$`, y > 0 ? 'It is positive: the point is hotter than its neighbours, and it will cool' : y < 0 ? 'It is negative: the point is colder than its neighbours, and it will warm up' : 'It is 0: the pulls of the neighbours cancel', `The energy adds weight times squared difference over all links: $${en.map(([w, t]) => `${w} \\cdot ${P(t)}^2`).join(' + ')} = ${sum(en.map(([w, t]) => w * t * t))}$`], { show: linkTable(E) });
  }],
  [1600, 60, (r) => {
    const q = shuffle(r, [1, 2, 3, 4, 5, 6]), G = [q.slice(0, 3), q.slice(3)], E = []; for (const [a, b, c] of G) for (const e of [[a, b], [b, c], [a, c]]) E.push([...e, int(r, 6, 9)]); for (const i of sample(r, [0, 1, 2], int(r, 1, 2))) E.push([G[0][i], G[1][int(r, 0, 2)], 1]); const T = shuffle(r, E.map(([a, b, w]) => [Math.min(a, b), Math.max(a, b), w])), split = (A) => { const s = [...A].sort(), t = [1, 2, 3, 4, 5, 6].filter((x) => !s.includes(x)); return (s.includes(1) ? [s, t] : [t, s]).map((x) => x.join(', ')).join(' against '); };
    const swap = (i, j) => split([...G[0].filter((_, a) => a !== i), G[1][j]]); return K(r, 'Heat flows along the links of this network. In the slowest pattern to die out, the eigenvector of the second smallest eigenvalue of $L$, some points are positive and the others negative. Which points are against which?', split(G[0]), [swap(0, 0), swap(1, 1), swap(2, 2), swap(0, 1), swap(1, 2)], ['Between strongly linked points the heat evens out at once. The slow part is what has to pass a bottleneck', `Look for the weak links: ${T.filter((e) => e[2] === 1).map(([a, b]) => `${a} to ${b}`).join(' and ')}. Without ${T.filter((e) => e[2] === 1).length > 1 ? 'them' : 'it'} the network falls into two groups`, `The groups are ${split(G[0])}. The energy $\\sum w(x_i - x_j)^2$ stays small if only weak links join different values`], { show: linkTable(T) });
  }],
];

// ---------- 36: the nearest allowed point
const nearest = [
  [1550, 80, (r) => {
    const [p, q] = pick(r, [[1, 1], [1, 2], [2, 1], [1, -1], [1, 3], [3, 1], [2, -1], [-1, 2], [2, 3], [3, 2]]), a = int(r, -6, 6), b = int(r, -6, 6), m = r() < 0.25 ? 0 : 2 * int(r, 1, 4), z = [a - m / 2 * p, b - m / 2 * q], c = p * z[0] + q * z[1] + (m ? 0 : int(r, 1, 6)), at = (x, t) => (t ? `(${x} ${sg(-t)})^2` : `${x}^2`), v0 = p * a + q * b;
    return F(`Minimise $${at('x', a)} + ${at('y', b)}$ subject to $${L([p, q], ['x', 'y'])} \\le ${c}$. Find the point, and its multiplier $\\mu$.`, [['$x$', z[0]], ['$y$', z[1]], ['$\\mu$', m]], m ? [`The bowl’s own lowest point $${V([a, b])}$ gives ${v0}, more than ${c}. So the answer is on the border`, `Balance the slopes: $2(x ${sg(-a)}) ${sg(p)}\\mu = 0$ and $2(y ${sg(-b)}) ${sg(q)}\\mu = 0$`.replaceAll(' 1\\mu', ' \\mu').replaceAll('x + 0', 'x').replaceAll('x - 0', 'x').replaceAll('y + 0', 'y').replaceAll('y - 0', 'y'), `So you go from $${V([a, b])}$ against $${V([p, q])}$: $${V([a, b])} - \\frac{\\mu}{2}${V([p, q])}$. On the border: $${v0} - \\frac{\\mu}{2} \\cdot ${p * p + q * q} = ${c}$, so $\\mu = ${m}$`, `The point is $${V(z)}$`] : [`The bowl’s own lowest point $${V([a, b])}$ gives $${v0}$, less than ${c}. It is allowed`, 'So the constraint does nothing here, and its multiplier is 0']);
  }],
];

// ---------- 38: worlds of numbers
const WORLDS = ['Whole numbers $\\mathbb{Z}$', 'Fractions $\\mathbb{Q}$', 'Real numbers $\\mathbb{R}$', 'Complex numbers $\\mathbb{C}$'];
const numberWorlds = [
  [1450, 45, (r) => {
    const k = int(r, 0, 3), s0 = k === 1 ? int(r, 2, 5) : 1, t0 = k < 2 ? int(r, k + 1, 4) : 1, p0 = nonzero(r, -7, 7), q0 = nonzero(r, -7, 7), a = k < 2 ? s0 * t0 : int(r, 1, 6), b = k < 2 ? -s0 * q0 - t0 * p0 : int(r, -9, 9), c = k < 2 ? p0 * q0 : nonzero(r, -9, 9), z = b * b - 4 * a * c, s = Math.sqrt(z), right = z < 0 ? 3 : !Number.isInteger(s) ? 2 : [(-b + s) / (2 * a), (-b - s) / (2 * a)].some(Number.isInteger) ? 0 : 1; if (right !== k) return null;
    return choose4(`$${L([a, b, c], ['x^2', 'x', ''])} = 0$. Which is the smallest of these worlds with a solution?`, WORLDS, right, [`The number under the root is $${P(b)}^2 - 4 \\cdot ${a} \\cdot ${P(c)} = ${z}$`, z < 0 ? 'It is negative, so no real number works. In $\\mathbb{C}$ every polynomial has a root' : !Number.isInteger(s) ? 'It is positive but not a square, so the solutions are real but not fractions' : `$\\sqrt{${z}} = ${s}$, so the solutions are $${P(-b + s)} \\div ${2 * a}$ and $${P(-b - s)} \\div ${2 * a}$. ${right ? 'Neither is whole' : 'At least one is whole'}`], { data: { right } });
  }],
  [1600, 60, (r) => {
    const p = pick(r, [2, 3, 5, 7, 11, 13]), n = int(r, 2, 4), st = list(6, () => { const v = list(n, () => int(r, 0, p - 1)), t = sq(v); return S(`$${V(v)}$`, t % p === 0, `$${v.map((x) => `${x}^2`).join(' + ')} = ${t}$, and that is ${t % p ? `${t % p} on this clock` : '0 on this clock'}.`, 'iso', {}); }).filter((x) => /[1-9]/.test(x.s)); if (r() < 0.8 && !st.some((x) => x.ok)) return null;
    return tick(r, `Count on a clock with ${p} hours, so that $${p} = 0$. Which of these arrows are perpendicular to themselves?`, st, { head: 'Arrow', words: ['one of them', 'not'], lead: ['Perpendicular to itself means $\\vec v \\cdot \\vec v = 0$. With real numbers only $\\vec 0$ does that'] });
  }],
  [1700, 65, (r) => {
    const p = pick(r, [2, 3, 5, 7, 11, 13]), n = int(r, 3, 9), k = int(r, 1, n - 1), m = int(r, k, 12), s = (t, ok, why) => S(t, ok, why, 'clock', {}), W = `\\mathbb{F}_{${p}}`;
    const st = [s(`$${W}^{${n}}$ has $${p}^{${n}}$ vectors.`, true, `${p} choices for each of the ${n} entries.`), s(`A subspace of dimension ${k} has $${p}^{${k}}$ vectors.`, true, 'Each vector has its own coordinates in a basis.'), ...(p * k === p ** k ? [] : [s(`A subspace of dimension ${k} has $${k} \\cdot ${p}$ vectors.`, false, `The ${k} coordinates are chosen independently, so the choices multiply: $${p}^{${k}}$.`)]), s(`The nullspace of ${an(m)} $${m} \\times ${n}$ matrix of rank ${k} has $${p}^{${n - k}}$ vectors.`, true, 'Rank plus nullity is the number of columns, over every field.'), s(`Every $${n} \\times ${n}$ matrix has an eigenvalue in $${W}$.`, false, 'Some polynomials have no root there. That needs a world like $\\mathbb{C}$.'), s(`In $${W}^{${n}}$ only $\\vec 0$ is perpendicular to itself.`, false, 'Squares can add up to a multiple of the number of hours.'), s(`If the columns of $A$ are independent, then $A${mT}A$ is always invertible.`, false, 'The real proof uses $\\|A\\vec x\\|^2 = 0$ only for $A\\vec x = \\vec 0$, and that fails here.'), s(`Elimination works: every number of $${W}$ except 0 has an inverse.`, true, `${p} is prime.`)];
    return tick(r, `$${W}$ is the clock with ${p} hours: numbers 0 to ${p - 1}, added and multiplied with $${p} = 0$. Matrices have entries from it. Which are true?`, st);
  }],
];
void full;

export default {
  25: [skill('flow-rules', 'When exponentials multiply', '25.4', flowRules)],
  29: [skill('thin-svd', 'The thin SVD', '29.5', thinSvd)],
  30: [skill('spread-error', 'Spread against error', '30.5', spreadError)],
  32: [skill('wave-click', 'Clicks and notes', '32.4', waveClick)],
  33: [skill('backward-error', 'Whose fault is the error', '33.6', backwardError), skill('power-method', 'The power method', '33.7', powerMethod), skill('fill-in', 'The price of size', '33.8', fillIn)],
  35: [skill('laplacian-flow', 'Neighbours and bottlenecks', '35.4', laplacianFlow)],
  36: [skill('nearest-allowed', 'The nearest allowed point', '36.5', nearest)],
  38: [skill('number-worlds', 'Which numbers are allowed', '38.5', numberWorlds)],
};
