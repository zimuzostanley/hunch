// Third pass, chapters 25 to 39: levels for the ideas that had a lesson or nothing, but no problem of their own.
import { By, F, Fl, J, K, L, M, N, P, Rn, S, T, V, by, choose, co, det, dot, eye, fact, frame, full, gcd, int, inverse, mT, minus, mix, mod, mul, mv, nonzero, par, pick, plus, power, rankOf, sample, sg, shuffle, skill, sq, sum, tick, vec } from './lib.js';
import { an, choose4 } from './e.js';

const cplx = (a, b) => L([a, b], ['', 'i']), cm = ([a, b], [c, d]) => [a * c - b * d, a * d + b * c], ca = ([a, b], [c, d]) => [a + c, b + d], n2 = ([a, b]) => a * a + b * b;
const list = (n, f = (i) => i) => Array.from({ length: n }, (_, i) => f(i)), sg1 = (k) => sg(k).replace(/ 1$/, ' '), two = (x) => String(Math.round(x * 100) / 100), many = (n, one, more = `${one}s`) => `${n} ${n === 1 ? one : more}`;
const cf = (ps, x = 'x') => { const w = ps.map(([c, n]) => [c, n]).filter(([c]) => c); return L(w.map(([c]) => c), w.map(([, n]) => (n === 0 ? '' : n === 1 ? x : `${x}^{${n}}`))); }; // a polynomial from [number, power] pairs

// ---------- 25: what the flow looks like
const FLOWS = ['In to the origin, without circling', 'Out from the origin, without circling', 'In along one line, out along another', 'Spirals in', 'Spirals out', 'Closed loops'];
const portraits = [
  [1500, 50, (r) => {
    const A = [vec(r, 2, 7), vec(r, 2, 7)], want = int(r, 0, 5); if (want === 5) A[1][1] = -A[0][0]; const t = A[0][0] + A[1][1], d = det(A), disc = t * t - 4 * d; if (!d || !disc || !t !== (want === 5) || (want === 5 && d < 0)) return null;
    const right = d < 0 ? 2 : disc > 0 ? (t < 0 ? 0 : 1) : t < 0 ? 3 : t > 0 ? 4 : 5; if (right !== want) return null; const opts = shuffle(r, [right, ...sample(r, [0, 1, 2, 3, 4, 5].filter((i) => i !== right), 3)]);
    return choose4(`$\\frac{d\\vec x}{dt} = ${M(A)}\\vec x$. How do the solutions move?`, opts.map((i) => FLOWS[i]), opts.indexOf(right), [`Trace ${t}, determinant ${d}`, d < 0 ? 'The determinant is the product of the eigenvalues. It is negative, so one eigenvalue is positive and one negative: a saddle' : `$\\lambda^2 ${t < 0 ? '+' : '-'} ${Math.abs(t)}\\lambda + ${d} = 0$ has discriminant $${P(t)}^2 - 4 \\cdot ${d} = ${disc}$`, d < 0 ? 'Along one line paths come in, along the other they go out. Almost every path ends up going out' : disc > 0 ? `Two real eigenvalues of the same sign, with sum ${t}: both are ${t < 0 ? 'negative, so everything dies away' : 'positive, so everything grows'}` : `The eigenvalues are complex, so the arrows turn. Their real part is ${t / 2}: ${t < 0 ? 'the size shrinks' : t > 0 ? 'the size grows' : 'the size is kept'}`]);
  }],
  [1600, 60, (r) => {
    const a = nonzero(r, -9, 9), b = nonzero(r, -14, 14), c = nonzero(r, -14, 14), z = b * c / a; if (!Number.isInteger(z) || b * c > 0 || -a * -a + b * c >= 0 || -a === z) return null;
    return F(`$\\frac{d\\vec x}{dt} = \\begin{bmatrix}${a} & ${b} \\\\ ${c} & k\\end{bmatrix}\\vec x$. For which $k$ are the paths closed loops? And for which $k$ do some solutions stand still away from the origin?`, [['closed loops', -a], ['standing still', z]], [`Closed loops need purely imaginary eigenvalues: trace 0 and a positive determinant. The trace is $${a} + k$, so $k = ${-a}$`, `There the determinant is $${J(a, -a)} - ${J(b, c)} = ${-a * a - b * c}$, which is positive, so it works`, `Standing still means $A\\vec x = \\vec 0$ with $\\vec x \\ne \\vec 0$: the determinant is 0`, `$${co(a)}k - ${J(b, c)} = 0$ gives $k = ${z}$`]);
  }],
];

// ---------- 29: the whole factorisation
const PAIRS = [[1, 2], [1, 1], [1, 3], [2, 3], [1, 4], [3, 4], [2, 5], [1, 5], [3, 5]], place = (r, [a, b]) => { const w = r() < 0.5 ? [a, b] : [b, a]; return [w[0], r() < 0.5 ? w[1] : -w[1]]; };
const fullSvd = [
  [1550, 80, (r) => {
    const p = pick(r, PAIRS), nn = sq(p), v = place(r, p), u = by(r() < 0.5 ? 1 : -1, place(r, p)), [s2, s1] = sample(r, [1, 2, 3, 4, 5, 6, 7, 8, 9], 2).sort((a, b) => a - b), v2 = [-v[1], v[0]], u2 = [-u[1], u[0]], A = u.map((x, i) => v.map((y, j) => s1 * x * y + s2 * u2[i] * v2[j])); if (Math.max(...A.flat().map(Math.abs)) > 90 || A.flat().includes(0)) return null;
    const S1 = s1 * nn;
    return F(`The largest singular value $\\sigma_1$ of $A = ${M(A)}$ belongs to $\\vec v_1 = \\frac{1}{\\sqrt{${nn}}}${V(v)}$. Find $\\sigma_1$, and $x$ and $y$ in $\\vec u_1 = \\frac{1}{\\sqrt{${nn}}}(x, y)$.`, [['$\\sigma_1$', S1], ['$x$', u[0]], ['$y$', u[1]]], [`$A\\vec v_1 = \\sigma_1\\vec u_1$, so multiply: $A${V(v)} = ${V(mv(A, v))}$`, `$\\vec u_1$ has length 1, so $(x, y)$ has length $\\sqrt{${nn}}$. The product is $${S1}$ times $${V(u)}$, which has just that length`, `So $\\sigma_1 = ${S1}$. The second pair is found in the same way, at right angles to the first`]);
  }],
  [1600, 55, (r) => {
    const m = int(r, 4, 40), n = int(r, 4, 40), k = int(r, 1, Math.min(m, n) - 2), p = { m, n, k }; if (m === n) return null; const s = (t, ok, why, i) => S(t, ok, why, 'svd', { ...p, i }), cs = (c, X) => `The ${c > 0 ? 'first' : 'last'} ${many(Math.abs(c), 'column')} of $${X}$ ${Math.abs(c) === 1 ? 'is' : 'are'} a basis of the `;
    const st = [s(`${cs(k, 'U')}column space of $A$.`, true, '$A\\vec v_i = \\sigma_i\\vec u_i$, and these $\\sigma_i$ are not 0.', 0), s(`${cs(k, 'V')}row space of $A$.`, true, `$A${mT}\\vec u_i = \\sigma_i\\vec v_i$.`, 1), s(`${cs(k - n, 'V')}nullspace of $A$.`, true, 'They are sent to 0 times something.', 2), s(`${cs(k - m, 'U')}left nullspace of $A$.`, true, 'They are perpendicular to the column space.', 3), s(`${cs(k, 'V')}column space of $A$.`, false, '$V$ belongs to the inputs, and the column space to the outputs.', 4), s(`${cs(k - m, 'U')}nullspace of $A$.`, false, `Those are outputs. They fill the left nullspace.`, 5), s(`${cs(k - n, 'V')}row space of $A$.`, false, 'These are the inputs that $A$ destroys: the nullspace.', 6)];
    return tick(r, `$A = U\\Sigma V${mT}$ is $${m} \\times ${n}$, with exactly ${k} singular value${k > 1 ? 's' : ''} above 0. $U$ is $${m} \\times ${m}$ and $V$ is $${n} \\times ${n}$. Which are true?`, st);
  }],
  [1700, 100, (r) => {
    const a = frame(r, [3, 7]), b = frame(r, [a.N]), [s2, s1] = sample(r, [1, 2, 3, 4, 5, 6], 2).sort((x, y) => x - y), d = [nonzero(r, -2, 2), nonzero(r, -2, 2)], U = T(a.Q), W = T(b.Q), z = nonzero(r, -2, 2), B = mix([s1 * d[0], s2 * d[1], z], U), x = mix(d, W); if (Math.max(...B.map(Math.abs)) > 60) return null; const fr = (w) => `\\frac{1}{${a.N}}${V(w)}`;
    return F(`$A = ${co(s1)}\\vec u_1\\vec v_1${mT} + ${co(s2)}\\vec u_2\\vec v_2${mT}$ with $\\vec u_1 = ${fr(U[0])}$, $\\vec u_2 = ${fr(U[1])}$, $\\vec v_1 = ${fr(W[0])}$, $\\vec v_2 = ${fr(W[1])}$. Find the shortest least-squares solution of $A\\vec x = ${V(B)}$.`, x.map((t, i) => [`$x_{${i + 1}}$`, t]), ['Each layer is undone on its own: measure along $\\vec u_i$, divide by $\\sigma_i$, walk along $\\vec v_i$', `$\\vec u_1 \\cdot \\vec b = ${a.N * s1 * d[0]}$, divided by ${s1}: $${a.N * d[0]}$`, `$\\vec u_2 \\cdot \\vec b = ${a.N * s2 * d[1]}$, divided by ${s2}: $${a.N * d[1]}$`, `$\\vec x = ${L(by(a.N, d), ['\\vec v_1', '\\vec v_2'])} = ${V(x)}$`, 'The part of $\\vec b$ outside the column space can’t be reached, and nothing from the nullspace is added. That is the pseudoinverse']);
  }],
];

// ---------- 31: a basis on each side, and when no basis helps
const twoBases = [
  [1550, 70, (r) => {
    const a = nonzero(r, -4, 4), c3 = nonzero(r, -4, 4), c2 = int(r, -6, 6), c1 = int(r, -9, 9), q = `(x ${sg(-a)})`, out = [3 * c3 * a * a + 2 * c2 * a + c1, 6 * c3 * a + 2 * c2, 3 * c3];
    return F(`$D$ takes the derivative: cubics in, quadratics out. The output basis is $1,\\ ${q},\\ ${q}^2$. One input basis vector is $p = ${cf([[c3, 3], [c2, 2], [c1, 1]])}$. Find its column in the matrix of $D$.`, out.map((x, i) => [['top', 'middle', 'bottom'][i], x]), [`$Dp = ${cf([[3 * c3, 2], [2 * c2, 1], [c1, 0]])}$`, `Write it in powers of $${q}$. The $x^2$ needs $${3 * c3}${q}^2$`, `What is left is $${cf([[6 * c3 * a + 2 * c2, 1], [c1 - 3 * c3 * a * a, 0]]) || 0}$, and that is $${L([out[1], out[0]], [q, ''])}$`, 'The column holds these three weights, lowest first. The matrix is $3 \\times 4$: one row for each output basis vector, one column for each input one']);
  }],
  [1650, 80, (r) => {
    const A = [full(r, 3, 4), full(r, 3, 4)], b = vec(r, 3, 3), c1 = vec(r, 2, 3), c2 = vec(r, 2, 3), d = det(T([c1, c2])), y = mv(A, b); if (Math.abs(d) !== 1 || !b.some(Boolean) || b.filter(Boolean).length < 2) return null; const w = mv(inverse(T([c1, c2])), y).map(Math.round); if (Math.max(...w.map(Math.abs)) > 60 || !w.some(Boolean)) return null; const j = int(r, 1, 3);
    return F(`$T: ${Rn(3)} \\to ${Rn(2)}$ is $T(\\vec x) = ${M(A)}\\vec x$. The output basis is $\\vec c_1 = ${V(c1)}$, $\\vec c_2 = ${V(c2)}$, and input basis vector number ${j} is $\\vec b_{${j}} = ${V(b)}$. Find column ${j} of the matrix of $T$ in these bases.`, [['top', w[0]], ['bottom', w[1]]], [`$T(\\vec b_{${j}}) = ${V(y)}$, in ordinary coordinates`, `Now write that in the output basis: $x${V(c1)} + y${V(c2)} = ${V(y)}$`, `The solution is $x = ${w[0]}$, $y = ${w[1]}$`, 'The other basis vectors play no part in this column. In all the matrix is $2 \\times 3$']);
  }],
  [1700, 60, (r) => {
    const st = list(6, () => { const A = [vec(r, 2, 6), vec(r, 2, 6)], k = int(r, 0, 2); if (k === 0) { const b = nonzero(r, -6, 6); A[1] = [r() < 0.5 ? 0 : -Math.sign(b), 0]; A[0][1] = b; A[1][1] = A[1][0] ? A[0][0] + (Math.abs(b) === 1 ? 2 : Math.abs(b) === 4 ? 4 : 0) : A[0][0]; } const t = A[0][0] + A[1][1], z = t * t - 4 * det(A), ok = z > 0 || (z === 0 && !A[0][1] && !A[1][0]); return S(`$${M(A)}$`, ok, z > 0 ? `$t^2 - 4d = ${z}$: two different real eigenvalues, so two independent directions stay on their lines.` : z < 0 ? `$t^2 - 4d = ${z}$: every real arrow is turned.` : ok ? 'It is already diagonal.' : '$t^2 - 4d = 0$: one eigenvalue, and only one line of eigenvectors.', 'realdiag', { A }); });
    return tick(r, 'Which of these maps of the plane become diagonal in a suitable real basis?', st, { head: 'Matrix', words: ['one of them', 'not'], lead: ['A diagonal matrix needs a basis of eigenvectors. With trace $t$ and determinant $d$, look at $t^2 - 4d$'] });
  }],
];

// ---------- 32: the fast Fourier transform, and qubits
const fft = [
  [1450, 40, (r) => {
    const k = int(r, 3, 16), n = 2 ** k, j = int(r, 1, 400);
    return N(`Each butterfly takes one multiplication. ${j === 1 ? 'One signal' : `${j} signals`} of ${n} samples ${j === 1 ? 'goes' : 'go'} through the fast Fourier transform. How many multiplications are needed in all?`, j * n / 2 * k, [`$${n} = 2^{${k}}$, so the halving goes on for ${k} levels`, `Each level has $${n} \\div 2 = ${n / 2}$ butterflies`, `$${j === 1 ? '' : `${j} \\cdot `}${n / 2} \\cdot ${k} = ${j * n / 2 * k}$`, `Multiplying by the full Fourier matrix would take about $${n}^2 = ${n * n}$ for each signal`]);
  }],
  [1600, 80, (r) => {
    const x = list(4, () => int(r, -9, 9)), E = [x[0] + x[2], x[0] - x[2]], O = [x[1] + x[3], x[1] - x[3]], big = r() < 0.5; if (!O[1] || !E[1] || !x.every(Boolean)) return null;
    return big ? F(`$F_4$ has the entries $\\omega^{jk}$ with $\\omega = i$, numbered from 0. A signal $(x_0, x_1, x_2, x_3)$ has the half transforms $E = ${V(E)}$ for its even places and $O = ${V(O)}$ for its odd places. Find $X_0$, $X_2$, and the two parts of $X_1$.`, [['$X_0$', E[0] + O[0]], ['$X_2$', E[0] - O[0]], ['real part of $X_1$', E[1]], ['imaginary part of $X_1$', O[1]]], ['The butterfly: $X_k = E_k + \\omega^kO_k$ and $X_{k+2} = E_k - \\omega^kO_k$', `$k = 0$: $${E[0]} ${sg(O[0])}$ and $${E[0]} ${sg(-O[0])}$`, `$k = 1$: the factor is $i$, so $X_1 = ${cplx(E[1], O[1])}$`, 'The half transforms were computed once and used twice']) :
      F(`Split $\\vec x = ${V(x)}$ into even and odd places, numbered from 0, and transform each half: $E_0, E_1$ and $O_0, O_1$. Give all four.`, [['$E_0$', E[0]], ['$E_1$', E[1]], ['$O_0$', O[0]], ['$O_1$', O[1]]], [`The even places hold $${V([x[0], x[2]])}$ and the odd places $${V([x[1], x[3]])}$`, 'A transform of length 2 is a sum and a difference', `$E = ${V(E)}$ and $O = ${V(O)}$`, 'With $X_k = E_k + \\omega^kO_k$ and $X_{k+2} = E_k - \\omega^kO_k$ they give the transform of length 4']);
  }],
  [1700, 85, (r) => {
    const m = 2 ** int(r, 1, 11), n = 2 * m, [x, X, w, j, k] = [pick(r, ['x', 'a', 'f', 's']), pick(r, ['X', 'Y', 'F', 'S']), pick(r, ['\\omega', 'w', '\\zeta']), pick(r, ['j', 'm']), pick(r, ['k', 'p'])], S1 = `\\sum_{${j}=0}^{${m - 1}}`;
    return By('- 0 1 - 23')(`$${X}_${k} = \\sum_n ${x}_n${w}^{n${k}}$ with $n$ from 0 to ${n - 1} and $${w} = e^{2\\pi i/${n}}$. Let $E$ and $O$ be the transforms of length ${m} of the even and of the odd places. Then $${X}_{${k}+${m}} = E_${k} - ${w}^${k}O_${k}$.`.replace(/ $/, ''), [`Sort the sum by even and odd places: $${X}_${k} = ${S1} ${x}_{2${j}}${w}^{2${j}${k}} + ${S1} ${x}_{2${j}+1}${w}^{(2${j}+1)${k}}$.`, `Take $${w}^${k}$ out of the second sum. Now both sums hold only powers of $${w}^2$.`, `$${w}^2 = e^{2\\pi i/${m}}$ is the number for length ${m}, so the two sums are $E_${k}$ and $O_${k}$: $${X}_${k} = E_${k} + ${w}^${k}O_${k}$.`, `$${w}^{${m}}$ is half a turn: $${w}^{${k}+${m}} = -${w}^${k}$.`, `Put $${k} + ${m}$ for $${k}$. $E$ and $O$ repeat after ${m} steps, and only the factor changes sign.`], ['So each pair of half results gives two outputs for one multiplication', 'Do the same to $E$ and $O$, and go on until nothing is left to split'], { data: { n, m } });
  }],
];
const GATES = { X: [[[0, 0], [1, 0]], [[1, 0], [0, 0]]], Z: [[[1, 0], [0, 0]], [[0, 0], [-1, 0]]], S: [[[1, 0], [0, 0]], [[0, 0], [0, 1]]] }, HG = [[[1, 0], [1, 0]], [[1, 0], [-1, 0]]], act = (G, v) => G.map((w) => ca(cm(w[0], v[0]), cm(w[1], v[1]))), ket = (v) => `(${v.map((z) => cplx(...z)).join(',\\ ')})`;
const qubits = [
  [1450, 40, (r) => {
    const v = [[int(r, -6, 6), int(r, -6, 6)], [int(r, -6, 6), int(r, -6, 6)]], n = n2(v[0]) + n2(v[1]), k = int(r, 0, 1); if (!n2(v[0]) || !n2(v[1]) || v.some((z) => !z[0] && !z[1])) return null;
    return N(`A qubit is in the state $\\frac{1}{\\sqrt{${n}}}${ket(v)}$. It is measured. What is the probability of the outcome ${k}?`, n2(v[k]) / n, [`The two entries belong to the outcomes 0 and 1. A probability is the squared size of its entry`, `$|${cplx(...v[k])}|^2 = ${n2(v[k])}$, and the factor in front squares to $\\frac{1}{${n}}$`, `$${n2(v[k])} \\div ${n} = ${two(n2(v[k]) / n)}$${Number.isInteger(n2(v[k]) / n * 100) ? '' : ', rounded'}. The two probabilities add up to 1, because the state is a unit vector`]);
  }],
  [1550, 60, (r) => {
    const v = [[int(r, -4, 4), int(r, -4, 4)], [int(r, -4, 4), int(r, -4, 4)]], n = n2(v[0]) + n2(v[1]), g = pick(r, ['X', 'Z', 'S']), first = r() < 0.5; if (!n2(v[0]) || !n2(v[1])) return null; const a = first ? act(HG, act(GATES[g], v)) : act(GATES[g], act(HG, v)), w = first ? act(GATES[g], act(HG, v)) : act(HG, act(GATES[g], v)), f = (z) => `$\\frac{1}{\\sqrt{${2 * n}}}${ket(z)}$`, mid = first ? act(GATES[g], v) : act(HG, v), G = { X: M([[0, 1], [1, 0]]), Z: M([[1, 0], [0, -1]]), S: M([[1, 0], [0, 'i']]) }[g];
    return K(r, `$H = \\frac{1}{\\sqrt2}${M([[1, 1], [1, -1]])}$ and $${g} = ${G}$. A qubit in the state $\\frac{1}{\\sqrt{${n}}}${ket(v)}$ passes ${first ? `$${g}$ first, then $H$` : `$H$ first, then $${g}$`}. What is its state?`, f(a), [f(w), f(act(HG, v)), f([a[1], a[0]]), f(act(HG, a).map((z) => [z[0] / 2, z[1] / 2])), f([a[0], a[1].map((x) => -x + 0)])], [`A gate is a matrix, and the first gate acts first`, `After ${first ? `$${g}$` : '$H$'}: $\\frac{1}{\\sqrt{${first ? n : 2 * n}}}${ket(mid)}$`, `After ${first ? '$H$' : `$${g}$`}: $\\frac{1}{\\sqrt{${2 * n}}}${ket(a)}$`, 'Both matrices are unitary, so the state still has length 1 and the probabilities still add up to 1'], { data: { v, g, first } });
  }],
  [1650, 75, (r) => {
    const a = int(r, -9, 9), d = int(r, -9, 9), b = [int(r, -5, 5), nonzero(r, -5, 5)], v = pick(r, [[[1, 0], [0, 1]], [[1, 0], [1, 0]], [[1, 0], [0, -1]], [[1, 0], [-1, 0]], [[1, 1], [1, -1]], [[1, 1], [1, 1]], [[2, 0], [0, 1]], [[1, 0], [0, 2]], [[2, 0], [1, 0]], [[1, 0], [0, 3]], [[3, 0], [1, 0]]]), n = n2(v[0]) + n2(v[1]), A = [[[a, 0], b], [[b[0], -b[1]], [d, 0]]], y = act(A, v), e = ca(cm([v[0][0], -v[0][1]], y[0]), cm([v[1][0], -v[1][1]], y[1])); if (a === d || !Number.isInteger(e[0] / n * 100)) return null;
    return N(`Measuring the quantity $A = ${M([[a, cplx(...b)], [cplx(b[0], -b[1]), d]])}$ in the state $\\vec\\psi = \\frac{1}{\\sqrt{${n}}}${ket(v)}$ gives $\\vec\\psi^*A\\vec\\psi$ on average. How much is that?`, e[0] / n, [`$A${ket(v)} = ${ket(y)}$`, `Multiply by the conjugates of $${ket(v)}$ and add: $${e[0]}$. The imaginary parts cancel, because $A$ is Hermitian`, `The two factors $\\frac{1}{\\sqrt{${n}}}$ give $${e[0]} \\div ${n} = ${two(e[0] / n)}$`, 'A single measurement always gives an eigenvalue of $A$. This is the average over many']);
  }],
];

// ---------- 33: conjugate directions, and cancelled digits
const conjugate = [
  [1600, 60, (r) => {
    const a = int(r, 2, 9), c = int(r, 2, 9), b = nonzero(r, -6, 6), A = [[a, b], [b, c]], p = full(r, 2, 4), q = mv(A, p), g = gcd(Math.abs(q[0]), Math.abs(q[1])) || 1, w = by(1 / g, [q[1], -q[0]]); if (det(A) <= 0 || w.includes(0) || gcd(Math.abs(p[0]), Math.abs(p[1])) > 1 || par(q, p)) return null; const s = w[0] < 0 ? by(-1, w) : w, fix = (u) => (u[0] < 0 ? by(-1, u) : u);
    return K(r, `Conjugate directions for $A = ${M(A)}$: the first step went along $${V(p)}$. Along which direction should the second go?`, `$${V(s)}$`, [fix([p[1], -p[0]]), fix(by(1 / g, q)), fix([-w[1], w[0]]), fix([w[1], w[0]]), fix([w[0], -w[1]]), fix(p)].filter((u) => !par(u, s) && dot(u, q)).map((u) => `$${V(u)}$`), [`The new direction $\\vec d$ must have $\\vec d${mT}A\\vec p = 0$, so that the second step doesn’t spoil the first`, `$A\\vec p = A${V(p)} = ${V(q)}$`, `Perpendicular to that is $${V(s)}$`, `Perpendicular to $${V(p)}$ itself would be wrong: that only works for round bowls`]);
  }],
  [1700, 60, (r) => {
    const n = int(r, 20, 900) * 10, k = int(r, 2, 15), z = int(r, 3, 12), p = { n, k }, s = (t, ok, why, i) => S(t, ok, why, 'cg', { ...p, i });
    const st = [s(`Without rounding it is finished after at most ${n} steps.`, true, 'Each step settles one direction for good, and there are only that many conjugate directions.', 0), s(`If $A$ has only ${k} different eigenvalues, it is finished after at most ${k} steps without rounding.`, true, `A polynomial of degree ${k} can be 0 at all of them.`, 1), s('The search directions are perpendicular to each other.', false, `They are conjugate: $\\vec p_i${mT}A\\vec p_j = 0$. Perpendicular are the residuals.`, 2), s('Each new residual is perpendicular to all the earlier ones.', true, 'Nothing is left to gain in the directions already used.', 3), s('It needs the inverse of $A$.', false, 'It only multiplies $A$ by vectors, so $A$ may be large and mostly zeros.', 4), s('It works for every invertible matrix.', false, '$A$ has to be symmetric and positive definite, so that there is a bowl to walk down.', 5), s(`One step costs about as much as solving the ${n} equations by elimination.`, false, 'One step is one product with $A$ and a few dot products.', 6), s('The stretched bowl needs more steps the larger the condition number is.', true, 'The usual bound shrinks slowly when $\\sqrt{\\kappa}$ is large.', 7)];
    return tick(r, `Conjugate gradient solves $A\\vec x = \\vec b$ for a symmetric positive definite $${n} \\times ${n}$ matrix with about ${z} numbers other than 0 in each row. Which are true?`, st);
  }],
];
const cancelDigits = [
  [1450, 40, (r) => {
    const n = int(r, 6, 12), m = int(r, 2, n - 2), head = String(int(r, 1, 9)) + list(m - 1, () => int(r, 0, 9)).join(''), t1 = String(int(r, 5, 9)) + list(n - m - 1, () => int(r, 0, 9)).join(''), t2 = String(int(r, 1, 3)) + list(n - m - 1, () => int(r, 0, 9)).join(''), f = (t) => `${head[0]}.${head.slice(1)}${t}`, right = n - m, opts = [...new Set([n, m, n - m, n - m + 1, n - m - 1, n - 1])].filter((x) => x > 0 && x !== right); if (n - m > 6) return null;
    return K(r, `$${f(t1)}$ and $${f(t2)}$ are rounded, and correct to all ${n} digits shown. You subtract the second from the first. About how many digits of the result can you trust?`, right, opts, [`The first ${m} digits agree, so they cancel`, `The difference starts at digit ${m + 1}. Only the last ${n - m} digits of each number are left to feed it`, 'The subtraction itself is exact. It just uncovers the rounding that was already there']);
  }],
  [1600, 60, (r) => {
    const k = int(r, 0, 3), a = int(r, 1, 60), x = pick(r, ['x', 't', 'n', 's']);
    const [ask, right, wrongs, why] = [
      () => [`$\\sqrt{${x} + ${a}} - \\sqrt{${x}}$ for very large $${x}$`, `\\frac{${a}}{\\sqrt{${x} + ${a}} + \\sqrt{${x}}}`, [`\\sqrt{${x}}(\\sqrt{1 + \\frac{${a}}{${x}}} - 1)`, `\\sqrt{${a}}`, `\\frac{${a}}{\\sqrt{${x} + ${a}} - \\sqrt{${x}}}`, `\\frac{1}{\\sqrt{${x} + ${a}} + \\sqrt{${x}}}`.replace('1}', a === 1 ? '2}' : '1}')], `Multiply above and below by the sum of the roots: the top becomes $(${x} + ${a}) - ${x} = ${a}$`],
      () => { const u = a + 1; return [`$\\frac{${u}}{${x}} - \\frac{${u}}{${x} + ${a}}$ for very large $${x}$`, `\\frac{${u * a}}{${x}(${x} + ${a})}`, [`\\frac{${u}}{${x}}(1 - \\frac{${x}}{${x} + ${a}})`, `\\frac{${u * a}}{${x} + ${a}}`, `\\frac{${u + a}}{${x}(${x} + ${a})}`, `\\frac{${u}}{${x}(${x} + ${a})}`], `Bring them over one denominator: the top becomes $${u}(${x} + ${a}) - ${u}${x} = ${u * a}$`]; },
      () => { const b = 2 * a; return [`the solution $${x} = ${a} - \\sqrt{${a * a} - c}$ of $${x}^2 - ${b}${x} + c = 0$ for very small $c$`, `\\frac{c}{${a} + \\sqrt{${a * a} - c}}`, [`${a}(1 - \\sqrt{1 - \\frac{c}{${a * a}}})`, `\\frac{c}{${a} - \\sqrt{${a * a} - c}}`, `\\frac{${a + 1}c}{${a} + \\sqrt{${a * a} - c}}`, `${a} + \\sqrt{${a * a} - c}`], `The product of the two solutions is $c$. Compute the large one, where nothing cancels, and divide $c$ by it`]; },
      () => { const b = a + 1; return [`$(${x} + ${b})^2 - ${x}^2$ for very large $${x}$`, `${b}(2${x} + ${b})`, [`(${x}^2 + ${2 * b}${x} + ${b * b}) - ${x}^2`, `${b * b}`, `${2 * b}(${x} + ${b})`, `${b}(${x} + ${b})`], `A difference of squares is the difference times the sum: $${b}(${x} + ${b} + ${x})$`]; },
    ][k](), lead = pick(r, ['A computer has to find', 'You need many digits of', 'A program must compute']);
    return K(r, `${lead} ${ask}. As written, two nearly equal numbers are subtracted. Which form is equal to it and safe?`, `$${right}$`, wrongs.map((w) => `$${w}$`), ['Digits get lost where two nearly equal rounded numbers are subtracted. So look for an equal form without that subtraction', why, 'One of the others may be equal too, but still subtracts nearly equal numbers'], { data: { k, x } });
  }],
];

// ---------- 34: probabilities, words, and where it stops
const sig = (s) => 1 / (1 + Math.exp(-s));
const logistic = [
  [1450, 50, (r) => {
    const w = full(r, 2, 5), x = [nonzero(r, -9, 9), nonzero(r, -9, 9)], s10 = int(r, -20, 20), b = s10 / 10 - Math.round(dot(w, x) / 10), xx = x.map((t) => t / 10), s = Math.round((dot(w, xx) + b) * 100) / 100; if (Math.abs(s) > 3 || Math.abs(s) < 0.1) return null; const bb = two(b);
    return N(`A classifier uses $\\vec w = ${V(w)}$ and $b = ${bb}$. With the score $s = \\vec w \\cdot \\vec x + b$, the probability of class 1 is $\\frac{1}{1 + e^{-s}}$. Find it for $\\vec x = ${V(xx)}$.`, sig(s), [`The score is $${D2(w, xx)} ${sg(+bb)} = ${two(s)}$`, `$e^{${two(-s)}} \\approx ${Math.exp(-s).toFixed(3)}$`, `$\\frac{1}{1 + ${Math.exp(-s).toFixed(3)}} \\approx ${sig(s).toFixed(3)}$`, `The score is ${s > 0 ? 'positive, so the point is on the side of class 1' : 'negative, so the point is on the side of class 0'}`]);
  }],
  [1600, 75, (r) => {
    const n = int(r, 2, 3), X = list(n, () => vec(r, 2, 6)), y = list(n, () => int(r, 0, 1)), h = pick(r, [0.2, 0.4, 0.6, 1, 2]); if (new Set(y).size < 2 || X.some((x) => !x.some(Boolean))) return null; const step = mix(y.map((t) => t - 0.5), X), db = sum(y) - n / 2, out = [...step, db].map((t) => Math.round(t * h * 100) / 100 + 0);
    return F(`Logistic regression starts at $\\vec w = (0, 0)$, $b = 0$. The data are ${X.map((x, i) => `$${V(x)}$ in class ${y[i]}`).join(', ')}. Take one gradient step with step size ${h}: subtract ${h} times $\\sum (p_i - y_i)\\vec x_i$ from $\\vec w$, and ${h} times $\\sum (p_i - y_i)$ from $b$.`, [['$w_1$', out[0]], ['$w_2$', out[1]], ['$b$', out[2]]], ['All scores are 0 at the start, so every $p_i$ is 0.5', `The errors $p_i - y_i$ are $${V(y.map((t) => 0.5 - t))}$`, `$\\sum (p_i - y_i)\\vec x_i = ${V(by(-1, step).map((t) => t + 0))}$ and $\\sum (p_i - y_i) = ${-db + 0}$`, `Times $-${h}$: $\\vec w = ${V(out.slice(0, 2))}$, $b = ${out[2]}$`, 'Points of class 1 pull the score up, points of class 0 push it down']);
  }],
  [1700, 60, (r) => {
    const w = full(r, 2, 5), b = int(r, -6, 6), k = int(r, 2, 9), pts = list(7, () => vec(r, 2, 5)), st = pts.map((x) => { const s = dot(w, x) + b, up = r() < 0.5, kind = r() < 0.25 ? 'same' : up ? 'up' : 'down'; return S(`The probability of class 1 at $${V(x)}$ ${{ same: 'stays the same', up: 'goes up', down: 'goes down' }[kind]}.`, kind === 'same' ? s === 0 : kind === 'up' ? s > 0 : s < 0, `The score there was ${s}, and becomes ${k * s}.`, 'sharper', { w, b, k, x, kind }); });
    return tick(r, `The score of a point is $s = ${L(w, ['x', 'y'])}${b ? ` ${sg(b)}` : ''}$ and the probability of class 1 is $\\frac{1}{1 + e^{-s}}$. Now every number in the score is multiplied by ${k}. Which are true?`, st, { lead: ['The line $s = 0$ stays where it is, but every score is multiplied: the change from one class to the other gets sharper'] });
  }],
];
function D2(u, v) { return u.map((x, i) => J(x, v[i])).join(' + '); }
const QUADS = [['king', 'man', 'woman', 'queen', 'throne'], ['Paris', 'France', 'Italy', 'Rome', 'Europe'], ['walked', 'walk', 'swim', 'swam', 'water'], ['uncle', 'man', 'woman', 'aunt', 'family'], ['Berlin', 'Germany', 'Spain', 'Madrid', 'Vienna'], ['better', 'good', 'bad', 'worse', 'best']];
const words = [
  [1450, 50, (r) => {
    const [A, B, C, D, E] = pick(r, QUADS), b = vec(r, 3, 6), c = vec(r, 3, 6), e = full(r, 3, 4), a = plus(b, e), d = plus(plus(c, e), eye(3)[int(r, 0, 2)]), x = vec(r, 3, 8), t = plus(minus(a, b), c), cos = (u) => dot(u, t) / Math.sqrt(sq(u) * sq(t)), all = [[D, d], [E, x], [A, a], [C, c]]; if (!sq(t) || !sq(x) || !sq(c) || !sq(a) || !sq(d) || all.slice(1).some(([, u]) => cos(u) > cos(d) - 0.12)) return null; const o = shuffle(r, all);
    return choose4(`Words as vectors. Which of the four words is closest in direction to ${A} minus ${B} plus ${C}?`, o.map(([w]) => w), o.findIndex(([w]) => w === D), [`${A} minus ${B} is $${V(e)}$: what separates the two`, `Add ${C}: $${V(t)}$`, `The cosines are ${o.map(([w, u]) => `${two(cos(u))} for ${w}`).join(', ')}`, 'A difference of vectors carries a meaning of its own, and the same difference turns up in other pairs. It is a tendency in real data, not a law'], { show: { table: { head: ['word', 'vector'], rows: shuffle(r, [[A, a], [B, b], [C, c], [D, d], [E, x]]).map(([w, u]) => [w, `$${V(u)}$`]) } }, data: { D } });
  }],
  [1500, 60, (r) => {
    const s = pick(r, [['cat', 'cats', 'dog', 'dogs', 'horse', 'horses'], ['big', 'bigger', 'fast', 'faster', 'tall', 'taller'], ['sing', 'singer', 'teach', 'teacher', 'paint', 'painter'], ['run', 'running', 'eat', 'eating', 'read', 'reading']]), a = vec(r, 3, 7), b = vec(r, 3, 7), c = vec(r, 3, 7), d1 = vec(r, 3, 4), d2 = vec(r, 3, 4), m = plus(d1, d2).map((x) => x / 2); if (!m.every(Number.isInteger) || !m.some(Boolean) || String(d1) === String(d2) || dot(d1, d2) <= 0) return null; const out = plus(c, m);
    return F(`Take the average difference from the first word to the second, over the two pairs in the table. Use it to guess the vector of “${s[5]}” from ${s[4]} $= ${V(c)}$.`, out.map((x, i) => [['first', 'second', 'third'][i], x]), [`${s[1]} minus ${s[0]} is $${V(d1)}$, and ${s[3]} minus ${s[2]} is $${V(d2)}$`, `Their average is $${V(m)}$`, `$${V(c)} + ${V(m)} = ${V(out)}$`, 'Averaging takes out what is special to one pair and keeps what they share'], { show: { table: { head: ['first', 'vector', 'second', 'vector'], rows: [[s[0], `$${V(a)}$`, s[1], `$${V(plus(a, d1))}$`], [s[2], `$${V(b)}$`, s[3], `$${V(plus(b, d2))}$`]] } } });
  }],
];
const scaleLimits = [
  [1450, 45, (r) => {
    const n = int(r, 2, 200) * 1000, h = pick(r, [2, 4, 8, 12, 16, 32]), k = pick(r, [2, 3, 4, 5, 10]), g = (n * n * h * 4) / 1e9, f = (x) => `${x >= 100 ? Math.round(x) : x >= 10 ? Math.round(x * 10) / 10 : Math.round(x * 100) / 100} GB`;
    return K(r, `Attention stores one score of 4 bytes for every pair of words, in each of its ${h} heads. A text of ${n} words needs ${f(g)}. About how much does a text ${k} times as long need?`, f(g * k * k), [f(g * k), f(g * 2 * k), f(g * k ** 3), f(g * (k + 1)), f(g * k * k * 2)], [`${k} times as many words give $${k}^2 = ${k * k}$ times as many pairs`, `$${k * k} \\cdot ${f(g).replace(' GB', '')} \\approx ${f(g * k * k).replace(' GB', '')}$`, 'The number of heads has no part in this: it was the same before']);
  }],
  [1500, 45, (r) => {
    const s = pick(r, [0.5, 0.7, 0.8, 0.9, 0.95, 0.97, 0.98, 0.99, 0.995, 1.005, 1.01, 1.02, 1.03, 1.05, 1.1, 1.2, 1.3, 1.5]), n = int(r, 5, 200), k = r() < 0.4 ? Math.min(...[2, 3, 4, 5]) : 1, e = n * Math.log10(s) , right = e < -2 ? 0 : e > 2 ? 2 : 1; if ([-2, 2].some((c) => Math.abs(e - c) < 0.3) || k > 2) return null;
    return choose4(`Each of ${n} layers multiplies the size of a gradient by about ${s}. What is left after all of them, compared with the start?`, ['Less than a hundredth', 'Between a hundredth and a hundred times', 'More than a hundred times'], right, [`The factor is $${s}^{${n}}$`, `Its base-10 logarithm is ${n} times $${Math.log10(s).toFixed(4)}$, about $${e.toFixed(1)}$. So the factor is about $10^{${e.toFixed(1)}}$`, right === 1 ? 'The factor of one layer is close enough to 1 for this depth' : `The gradient ${right ? 'explodes' : 'vanishes'}. A shortcut around each layer, $\\vec x + F(\\vec x)$, keeps the factors near 1`], { data: { right } });
  }],
];

// ---------- 35: the incidence matrix
const wire = (r, n, m) => { const all = []; for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) all.push(r() < 0.5 ? [i, j] : [j, i]); return sample(r, all, m); }, parts = (n, es) => { const id = list(n); for (const [a, b] of es) { const [x, y] = [id[a], id[b]]; id.forEach((v, i) => { if (v === x) id[i] = y; }); } return new Set(id).size; };
const incidence = [
  [1500, 60, (r) => {
    const n = int(r, 4, 5), m = int(r, 3, n + 1), es = wire(r, n, m), B = es.map(([a, b]) => list(n, (i) => (i === a ? -1 : i === b ? 1 : 0))), Lm = mul(T(B), B), c = parts(n, es), [i, j] = sample(r, list(n), 2);
    return F(`Each row of $B = ${M(B)}$ is a link: $-1$ where it starts, 1 where it ends. For $L = B${mT}B$, find two entries, and the dimension of the nullspace.`, [[`row ${i + 1}, column ${i + 1}`, Lm[i][i]], [`row ${i + 1}, column ${j + 1}`, Lm[i][j]], ['nullspace', c]], [`The entry in row ${i + 1}, column ${i + 1} is column ${i + 1} dotted with itself: the number of links at node ${i + 1}, which is ${Lm[i][i]}`, `Columns ${i + 1} and ${j + 1} are both non-zero in ${Lm[i][j] ? 'one row, where they are 1 and $-1$: the two nodes are linked' : 'no row: the two nodes are not linked'}`, `$L\\vec x = \\vec 0$ means equal values at both ends of each link. So $\\vec x$ is constant on each connected piece, and there ${c === 1 ? 'is 1 piece' : `are ${c} pieces`}`]);
  }],
  [1600, 60, (r) => {
    const n = int(r, 5, 60), c = int(r, 1, 4), m = n - c + int(r, 0, 30), p = { n, m, c }, l = m - n + c, s = (t, ok, why, i) => S(t, ok, why, 'inc', { ...p, i }); if (n < 3 * c || (l && m > (n - c) * 2)) return null;
    const st = [s(`The rank of $B$ is ${n - c}.`, true, `Rank plus nullity is ${n}, and the nullspace has one dimension for each piece.`, 0), s(`The rank of $B$ is ${n - 1}.`, c === 1, `It is $n$ minus the number of pieces: ${n - c}.`, 1), s(`The nullspace of $B$ has dimension ${c}.`, true, 'One constant for each piece.', 2), s(`The left nullspace of $B$ has dimension ${l}.`, true, `It is $m - r = ${m} - ${n - c}$: the independent loops of the network.`, 3), s(`$B$ is $${n} \\times ${m}$.`, n === m, 'Links are rows and nodes are columns.', 4), s('The columns of $B$ add up to $\\vec 0$.', true, 'Each row holds one 1 and one $-1$.', 5), s('Turning one arrow round changes $L$.', false, `One row of $B$ changes sign, and $B${mT}B$ does not notice.`, 6), s('The rows of $B$ are independent.', l === 0, l ? 'A loop gives a combination of rows that is $\\vec 0$.' : 'There is no loop, so no combination cancels.', 7)];
    return tick(r, `A network has ${n} nodes, ${m} links with an arrow on each, and falls into ${c} connected piece${c > 1 ? 's' : ''}. $B$ has one row for each link: $-1$ at its start, 1 at its end. $L = B${mT}B$. Which are true?`, st);
  }],
  [1700, 80, (r) => {
    const n = int(r, 4, 90), m = int(r, n - 1, n + 40), z = pick(r, ['x', 'v', 'u', 'y', 'w']);
    return pick(r, [
      () => By('- 0 1 2')(`A network of ${n} nodes and ${m} links has the incidence matrix $B$ and $L = B${mT}B$. Then $\\vec ${z}${mT}L\\vec ${z} \\ge 0$ for every $\\vec ${z}$.`, [`$\\vec ${z}${mT}L\\vec ${z} = \\vec ${z}${mT}B${mT}B\\vec ${z} = \\|B\\vec ${z}\\|^2$.`, `The entry of $B\\vec ${z}$ for a link from $i$ to $j$ is $${z}_j - ${z}_i$.`, `So the squared length is the sum of $(${z}_j - ${z}_i)^2$ over all ${m} links.`, 'A sum of squares is never negative.'], ['The sum is the energy of the network: it measures how much neighbours differ'], { data: { kind: 0, n, m } }),
      () => By('- 0 1 2 3')(`A connected network of ${n} nodes and ${m} links has the incidence matrix $B$ and $L = B${mT}B$. If $L\\vec ${z} = \\vec 0$, all entries of $\\vec ${z}$ are equal.`, [`Multiply $L\\vec ${z} = \\vec 0$ by $\\vec ${z}${mT}$: $\\vec ${z}${mT}B${mT}B\\vec ${z} = \\|B\\vec ${z}\\|^2 = 0$.`, `A vector of length 0 is $\\vec 0$, so $B\\vec ${z} = \\vec 0$.`, 'Read it row by row: the two ends of each link have the same value.', 'Walk along links: all nodes that can be reached from one another have the same value.', 'The network is connected, so that is every node.'], ['A network in several pieces has one free constant for each piece'], { data: { kind: 1, n, m } }),
    ])();
  }],
];

// ---------- 36: the conditions with a name, and where they fail
const kktCheck = [
  [1600, 65, (r) => {
    const g = full(r, 2, 5), k = int(r, 0, 4), p = [int(r, -5, 5), int(r, -5, 5)], act0 = dot(g, p); let c = act0, l = int(r, 1, 5), slope = by(-l, g);
    if (k === 1) { c = act0 - int(r, 1, 5); } if (k === 2) { l = -l; slope = by(-l, g); } if (k === 3) { c = act0 + int(r, 1, 6); } if (k === 0) slope = plus(slope, r() < 0.5 ? [nonzero(r, -3, 3), 0] : [0, nonzero(r, -3, 3)]); const t = minus(p, by(0.5, slope)); if (!t.every((x) => Number.isInteger(x * 2))) return null;
    const names = ['The slopes don’t balance: $\\nabla f + \\lambda\\nabla g \\ne \\vec 0$', 'The point breaks the constraint', 'The multiplier is negative', 'The constraint has room to spare, but its multiplier is not 0', 'None: all the KKT conditions hold'], o = [k, ...sample(r, [0, 1, 2, 3, 4].filter((x) => x !== k), 3)].sort((a, b) => a - b), sq1 = (x, a) => (a ? `(${x} ${sg(-a)})^2` : `${x}^2`), f = `${sq1('x', t[0])} + ${sq1('y', t[1])}`;
    return choose4(`Minimise $f = ${f}$ subject to $${L(g, ['x', 'y'])} \\le ${c}$. Someone proposes the point $${V(p)}$ with multiplier $\\lambda = ${l}$. Which KKT condition fails?`, o.map((i) => names[i]), o.indexOf(k), [`Write the constraint as $g = ${L(g, ['x', 'y'])} ${sg(-c)} \\le 0$. At the point $g = ${act0 - c}$${act0 > c ? ': not allowed' : act0 < c ? ': there is room to spare' : ': it holds with equality'}`, `$\\nabla f = ${V(by(-1, slope).map((x) => x * -1 + 0))}$ there, and $\\lambda\\nabla g = ${V(by(l, g))}$. ${k ? 'They cancel' : 'They do not cancel'}`, `The conditions: the slopes balance, the point is allowed, $\\lambda \\ge 0$, and $\\lambda g = 0$`, k === 4 ? 'All four hold, and this problem is convex, so the point is the minimum' : 'So this pair proves nothing about the minimum'], { data: { k } });
  }],
  [1700, 85, (r) => {
    const a = nonzero(r, -9, 9), c = nonzero(r, -9, 9), d = int(r, 1, 9), ok = r() < 0.3, q = `(x ${sg(-a)})^2`, y = pick(r, [0, 1]); const low = c > 0 ? a - d : a + d, lam = Math.abs(c) / (2 * d);
    if (ok) { if (!Number.isInteger(lam * 100)) return null; return Fl(r, `Minimise $${co(c)}x$ subject to $${q} \\le ${d * d}$. The minimum has a multiplier $\\lambda \\ge 0$ with $${c} + \\lambda \\cdot 2(x ${sg(-a)}) = 0$.`, ['Both functions are convex, so this is a convex problem.', `At $x = ${a}$ the left side of the constraint is 0, which is strictly below ${d * d}. So Slater’s condition holds.`, 'So the minimum has a multiplier that balances the slopes.', `The minimum is at $x = ${low}$, and there $\\lambda = ${two(lam)}$ does it.`], -1, ['No point is strictly inside the constraint', 'A straight line is not a convex function', 'Slater’s condition needs an interior minimum'], [`Check: $${c} + ${two(lam)} \\cdot 2 \\cdot ${P(low - a)} = 0$`, 'One point strictly inside is enough for Slater’s condition'], { data: { ok, a, c, d } }); }
    return Fl(r, `Minimise $${co(c)}x$ subject to $${q} \\le 0$. The minimum has a multiplier $\\lambda \\ge 0$ with $${c} + \\lambda \\cdot 2(x ${sg(-a)}) = 0$.`, y ? [`A square is never negative, so $x = ${a}$ is the only allowed point.`, `So the minimum is $${co(c)}x = ${c * a}$, reached at $x = ${a}$.`, 'The problem is convex, so the minimum has a multiplier that balances the slopes.', `So at $x = ${a}$ there is a $\\lambda$ with $${c} + \\lambda \\cdot 0 = 0$.`] : ['Both functions are convex, so this is a convex problem.', `$x = ${a}$ satisfies the constraint, so Slater’s condition holds.`, 'So the minimum has a multiplier that balances the slopes.', `The only allowed point is $x = ${a}$, so there is a $\\lambda$ with $${c} + \\lambda \\cdot 0 = 0$.`], y ? 2 : 1, ['No point is strictly inside, so Slater’s condition fails', 'The problem is not convex, because of the square', pick(r, [`The minimum is not at $x = ${a}$, since the slope there is not 0`, 'Multipliers exist only for constraints that are equations'])], [`At $x = ${a}$ the slope of the constraint is 0, so it can’t balance the slope $${c}$, whatever $\\lambda$ is`, 'Slater’s condition asks for a point where the constraint holds with room to spare. Here there is none', 'Convexity alone does not promise a multiplier'], { data: { ok, a, c, d } });
  }],
];

// ---------- 37: groups of matrices, and tables of products
const FIN = [[[0, -1], [1, 0]], [[0, 1], [-1, 0]], [[-1, 0], [0, -1]], [[1, 0], [0, -1]], [[-1, 0], [0, 1]], [[0, 1], [1, 0]], [[0, -1], [-1, 0]], [[0, -1], [1, -1]], [[-1, 1], [-1, 0]], [[0, -1], [1, 1]], [[1, 1], [-1, 0]], [[1, 1], [0, 1]], [[1, 0], [1, 1]], [[1, 1], [1, 0]], [[1, 0], [0, 1]], [[2, 0], [0, 1]], [[-1, 1], [0, 1]], [[1, -1], [0, -1]]], isEye = (A) => String(A.flat()) === '1,0,0,1';
const orderOf = (A) => { let Q = A; for (let k = 1; k < 13; k++) { if (isEye(Q)) return k; Q = mul(Q, A); } return 0; };
const representations = [
  [1550, 60, (r) => {
    const n = int(r, 2, 24), g = sample(r, FIN, 7), Qs = g.map((A) => { const c = pick(r, [[[1, 0], [0, 1]], [[1, 1], [0, 1]], [[1, 0], [1, 1]], [[2, 1], [1, 1]]]); return mul(mul(c, A), inverse(c)).map((w) => w.map((x) => Math.round(x) + 0)); });
    const st = Qs.map((A) => { const o = orderOf(A); return S(`$${M(A)}$`, o && n % o === 0, o ? `Its power number ${o} is the first that is $I$, and ${o} ${n % o ? `does not divide ${n}` : `divides ${n}`}.` : 'No power of it is $I$.', 'zrep', { n, A }); });
    return tick(r, `The turns of a clock with ${n} hours form a group: ${n} steps bring you home. One step is to act on the plane as a matrix $A$, and $k$ steps as $A^k$. For which $A$ is that a representation?`, st, { head: '$A$', words: ['one', 'not one'], lead: [`Products must match: ${n} steps are no step at all, so $A^{${n}}$ must be $I$. That is all there is to check`] });
  }],
  [1650, 65, (r) => {
    const n = int(r, 3, 12), w = [], len = int(r, 3, 5); for (let i = 0; i < len; i++) w.push(i % 2 === 0 ? ['r', int(r, 1, n - 1)] : ['s', 1]); if (r() < 0.5) w.unshift(['s', 1]); let k = 0, f = 0; for (const [c, e] of w) if (c === 's') f ^= 1; else k += f ? -e : e; k = mod(k, n); // word = r^k s^f
    const nm = (k0, f0) => { const a = mod(k0, n); return `$${(a ? (a === 1 ? 'r' : `r^{${a}}`) : '') + (f0 ? 's' : '') || 'e'}$`; }, tot = w.reduce((t, [c, e]) => t + (c === 'r' ? e : 0), 0), word = w.map(([c, e]) => (c === 's' ? 's' : e === 1 ? 'r' : `r^{${e}}`)).join('\\,');
    return K(r, `$r$ turns a regular polygon with ${n} corners by one corner, $s$ is a flip, and $e$ leaves it alone. As matrices they satisfy $R^{${n}} = I$, $S^2 = I$ and $SR = R^{-1}S$. What is $${word}$?`, nm(k, f), [nm(tot, f), nm(-k, f), nm(k, 1 - f), nm(tot, 1 - f), nm(k + 1, f), nm(k + 2, f)], ['A representation turns this into a product of matrices, so the rules for $R$ and $S$ decide it', 'Move each flip to the right. Whenever it passes a turn, the turn changes direction: $s\\,r^k = r^{-k}s$', `The turns add up to ${k} modulo ${n}, and ${f ? 'one flip is left' : 'the flips cancel in pairs'}: ${nm(k, f)}`], { data: { n, k, f } });
  }],
];
const kron = (A, B) => A.flatMap((a) => B.map((b) => a.flatMap((x) => b.map((y) => x * y))));
const tensor = [
  [1500, 50, (r) => {
    const A = [vec(r, 2, 4), vec(r, 2, 4)], B = [vec(r, 2, 4), vec(r, 2, 4)], f = (X) => `$${M(X)}$`, z = [[0, 0], [0, 0]], blk = (P1, Q1, R1, S1) => [...P1.map((w, i) => [...w, ...Q1[i]]), ...R1.map((w, i) => [...w, ...S1[i]])]; if (A.flat().filter((x) => !x).length > 1 || B.flat().filter((x) => !x).length > 1 || String(A) === String(B)) return null;
    return K(r, `$A = ${M(A)}$ and $B = ${M(B)}$. Which matrix is $A \\otimes B$?`, f(kron(A, B)), [f(kron(B, A)), f(blk(A, z, z, B)), f(kron(A, T(B))), f(kron(T(A), B)), f(blk(mul(A, B), z, z, mul(A, B)))], ['Each entry of $A$ is replaced by that entry times the whole of $B$', `So the top left block is $${A[0][0]} \\cdot B$, and next to it stands $${A[0][1]} \\cdot B$`, '$B \\otimes A$ holds the same numbers in another order']);
  }],
  [1550, 50, (r) => {
    const m = int(r, 2, 9), n = int(r, 2, 9), a = int(r, 1, m), b = int(r, 1, n), ta = nonzero(r, -9, 9), tb = nonzero(r, -9, 9);
    return F(`$A$ is $${m} \\times ${m}$ with rank ${a} and trace ${ta}. $B$ is $${n} \\times ${n}$ with rank ${b} and trace ${tb}. For $A \\otimes B$, find the number of rows, the rank and the trace.`, [['rows', m * n], ['rank', a * b], ['trace', ta * tb]], [`One basis vector for each pair: $${m} \\cdot ${n} = ${m * n}$. Side by side, in a direct sum, it would be $${m} + ${n}$`, `The images multiply in the same way: rank $${a} \\cdot ${b} = ${a * b}$`, `The diagonal holds every product of a diagonal entry of $A$ and one of $B$: $${J(ta, tb)} = ${ta * tb}$`]);
  }],
  [1600, 55, (r) => {
    const u = full(r, 2, 6), v = full(r, 2, 6), g = u.flatMap((x) => v.map((y) => x * y)), at = int(r, 0, 3), q = r() < 0.5, o = [3, 2, 1, 0][at], rest = [0, 1, 2, 3].filter((i) => i !== at && i !== o);
    return N(`$(a, b) \\otimes (c, d) = (ac, ad, bc, bd)$. For which $k$ is $${V(g.map((x, i) => (i === at ? 'k' : x)))}$ a product of two single vectors?`, g[at], ['Write the four numbers as a $2 \\times 2$ table: $ac, ad$ above $bc, bd$', 'A product has proportional rows, so its table has determinant 0', `$${P(g[o])}k = ${J(g[rest[0]], g[rest[1]])}$, so $k = ${g[at]}$, and the vector is $${V(u)} \\otimes ${V(v)}$`, `With any other $k$ it is only a sum of products. ${q ? 'For two qubits those are the entangled states' : 'The products span the space, but they don’t fill it'}`]);
  }],
];

// ---------- 38: sets, logic and proof
const SETS = [['A \\cup B', (a, b) => a | b], ['A \\cap B', (a, b) => a & b], ['A \\setminus B', (a, b) => a & ~b], ['B \\setminus A', (a, b) => b & ~a]], bits = (m) => list(9, (i) => i + 1).filter((x) => m >> x & 1), nameSet = (m) => `\\{${bits(m).join(', ')}\\}`;
const TRUES = [['A \\setminus (B \\cup C)', '(A \\setminus B) \\cap (A \\setminus C)'], ['A \\setminus (B \\cap C)', '(A \\setminus B) \\cup (A \\setminus C)'], ['A \\cap (B \\cup C)', '(A \\cap B) \\cup (A \\cap C)'], ['A \\cup (B \\cap C)', '(A \\cup B) \\cap (A \\cup C)'], ['(A \\cup B) \\setminus C', '(A \\setminus C) \\cup (B \\setminus C)'], ['A \\setminus (A \\setminus B)', 'A \\cap B'], ['(A \\setminus B) \\cup B', 'A \\cup B'], ['(A \\setminus B) \\setminus C', 'A \\setminus (B \\cup C)'], ['A \\cap (B \\setminus C)', '(A \\cap B) \\setminus C']];
const FALSES = [['A \\setminus (B \\cup C)', '(A \\setminus B) \\cup (A \\setminus C)'], ['A \\setminus (B \\cap C)', '(A \\setminus B) \\cap (A \\setminus C)'], ['A \\cap (B \\cup C)', '(A \\cap B) \\cup C'], ['A \\cup (B \\cap C)', '(A \\cup B) \\cap C'], ['A \\setminus (A \\setminus B)', 'B'], ['(A \\cup B) \\setminus B', 'A'], ['A \\setminus (B \\setminus C)', '(A \\setminus B) \\setminus C'], ['A \\setminus B', 'B \\setminus A'], ['(A \\cap B) \\cup C', 'A \\cap (B \\cup C)']];
const setOperations = [
  [1300, 45, (r) => {
    const m = () => { let x = 0; for (let i = 1; i < 10; i++) if (r() < 0.5) x |= 1 << i; return x; }, [a, b, c] = [m(), m(), m()], [s1, f1] = pick(r, SETS), op = int(r, 0, 2), left = r() < 0.5, u = f1(a, b), v = [u | c, u & c, left ? c & ~u : u & ~c][op], e = [`(${s1}) \\cup C`, `(${s1}) \\cap C`, left ? `C \\setminus (${s1})` : `(${s1}) \\setminus C`][op]; if ([a, b, c].some((x) => bits(x).length < 3 || bits(x).length > 6) || !v || bits(v).length > 7 || !u) return null;
    return { kind: 'text', ask: `$A = ${nameSet(a)}$, $B = ${nameSet(b)}$, $C = ${nameSet(c)}$. List the members of $${e}$, smallest first.`, answer: bits(v).join(' '), hint: 'like 1 3 4', steps: [`The bracket first: $${s1} = ${nameSet(u)}$`, `Then $${e} = ${nameSet(v)}$`, '$\\cup$ means in at least one, $\\cap$ in both, and $A \\setminus B$ in $A$ but not in $B$'] };
  }],
  [1500, 60, (r) => {
    const n = shuffle(r, ['A', 'B', 'C']), pool = pick(r, [['A', 'B', 'C'], ['P', 'Q', 'R'], ['X', 'Y', 'Z'], ['U', 'V', 'W']]), sw = (s) => s.replace(/[ABC]/g, (x) => pool[n.indexOf(x)]), f = (ok, why) => ([x, y]) => S(`$${sw(x)} = ${sw(y)}$`, ok, why, 'sets', {});
    return tick(r, `$${pool[0]}$, $${pool[1]}$ and $${pool[2]}$ are sets. Which equations hold whatever the sets are?`, [...sample(r, TRUES, 3).map(f(true, 'Follow one element: it is in the left side exactly when it is in the right side.')), ...sample(r, FALSES, 3).map(f(false, 'Draw the three circles: one of the regions belongs to one side only.'))], { words: ['always true', 'not always true'], lead: ['An element may be in or out of each set: 8 cases. Two sides are equal if they agree in all of them'] });
  }],
];
const FACTS2 = [ // [if, then, not if, not then]: about a whole number n with a number k in it
  (k) => [`$n$ is divisible by ${2 * k}`, '$n$ is even', `$n$ is not divisible by ${2 * k}`, '$n$ is odd'], (k) => [`$n > ${k}$`, `$n^2 > ${k * k}$`, `$n \\le ${k}$`, `$n^2 \\le ${k * k}$`], (k) => [`$n$ ends in the digit 0`, `$${k}n$ ends in the digit 0`, '$n$ does not end in the digit 0', `$${k}n$ does not end in the digit 0`], (k) => [`the $${k} \\times ${k}$ matrix $A$ has a zero row`, '$\\det A = 0$', `the $${k} \\times ${k}$ matrix $A$ has no zero row`, '$\\det A \\ne 0$'], (k) => [`the ${k} vectors are orthonormal`, `the ${k} vectors are independent`, `the ${k} vectors are not orthonormal`, `the ${k} vectors are dependent`], (k) => [`the $${k} \\times ${k}$ matrix $A$ is symmetric`, '$A$ has a real eigenvalue', `the $${k} \\times ${k}$ matrix $A$ is not symmetric`, '$A$ has no real eigenvalue'], (k) => [`the ${k} columns of $A$ are independent`, `$A\\vec x = \\vec 0$ has just one solution`, `the ${k} columns of $A$ are dependent`, `$A\\vec x = \\vec 0$ has more than one solution`]];
const ifThen = (a, b) => `If ${a}, then ${b}.`;
const METHODS = ['Direct', 'By the contrapositive', 'By contradiction', 'By induction'];
const logic = [
  [1400, 40, (r) => {
    const k = int(r, 2, 99), [p, q, np, nq] = pick(r, FACTS2)(k), want = r() < 0.75 ? 0 : 1, all = [ifThen(nq, np), ifThen(q, p), ifThen(np, nq), ifThen(p, nq), ifThen(np, q)];
    return K(r, `Take the statement: ${ifThen(p, q)} ${want ? 'Which one is its converse?' : 'Which one is its contrapositive, the form that says exactly the same?'}`, all[want ? 1 : 0], all.filter((_, i) => i !== (want ? 1 : 0)), want ? ['The converse swaps the two parts', 'It is a different claim. It may be false even when the first is true'] : ['A statement “if P, then Q” only forbids P without Q', '“If not Q, then not P” forbids the same thing: that is the contrapositive', '“If Q, then P” is the converse, a different claim']);
  }],
  [1500, 50, (r) => {
    const a = int(r, 1, 60), b = int(r, 1, 60), X = Rn(int(r, 2, 40)), k = int(r, 0, 4);
    const [s, right, w] = [
      () => [`For every real $x$, $x^2 ${sg(a)} > ${co(b)}x$.`, `There is a real $x$ with $x^2 ${sg(a)} \\le ${co(b)}x$.`, [`For every real $x$, $x^2 ${sg(a)} \\le ${co(b)}x$.`, `There is a real $x$ with $x^2 ${sg(a)} > ${co(b)}x$.`, `There is no real $x$ with $x^2 ${sg(a)} \\le ${co(b)}x$.`]],
      () => [`There is a vector in $${X}$ with length ${a} that $A$ sends to $\\vec 0$.`, `$A$ sends no vector of $${X}$ with length ${a} to $\\vec 0$.`, [`$A$ sends every vector of $${X}$ with length ${a} to $\\vec 0$.`, `Some vector of $${X}$ with length ${a} is not sent to $\\vec 0$ by $A$.`, `$A$ sends a vector of $${X}$ to $\\vec 0$, but its length is not ${a}.`]],
      () => [`For every $\\vec b$ in $${X}$ there is an $\\vec x$ with $A\\vec x = \\vec b$.`, `There is a $\\vec b$ in $${X}$ such that $A\\vec x \\ne \\vec b$ for every $\\vec x$.`, [`For every $\\vec b$ in $${X}$ there is an $\\vec x$ with $A\\vec x \\ne \\vec b$.`, `There is a $\\vec b$ in $${X}$ and an $\\vec x$ with $A\\vec x \\ne \\vec b$.`, `For every $\\vec b$ in $${X}$ and every $\\vec x$, $A\\vec x \\ne \\vec b$.`]],
      () => [`$n$ is divisible by ${a + 1} and by ${b + 1}.`, `$n$ is not divisible by ${a + 1}, or not by ${b + 1}, or by neither.`, [`$n$ is divisible by neither ${a + 1} nor ${b + 1}.`, `$n$ is divisible by exactly one of ${a + 1} and ${b + 1}.`, `$n$ is divisible by ${a + 1} or by ${b + 1}.`]],
      () => [`If $n > ${a}$, then $A^n$ has rank ${b}.`, `$n > ${a}$, and $A^n$ does not have rank ${b}.`, [`If $n > ${a}$, then $A^n$ does not have rank ${b}.`, `If $n \\le ${a}$, then $A^n$ does not have rank ${b}.`, `If $A^n$ does not have rank ${b}, then $n \\le ${a}$.`]],
    ][k]();
    return K(r, `Which one is the negation of this statement? ${s}`, right, w, ['The negation is true exactly when the statement is false', ['One failure is enough to break “for every”', 'To break “there is one” every case has to fail', 'One $\\vec b$ that nothing reaches is enough. “For every” and “there is” swap places', '“Both” is broken as soon as one of the two fails', 'An “if, then” is only broken by a case where the first part holds and the second fails'][k]]);
  }],
  [1600, 45, (r) => {
    const m = int(r, 2, 150), p = pick(r, [2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37, 41, 43]), k = int(r, 0, 3), bank = [
      [`Claim: a sum of two multiples of ${m} is a multiple of ${m}. Proof: the numbers are $${m}a$ and $${m}b$. Their sum is $${m}(a + b)$.`, `Claim: if $A$ and $B$ are symmetric $${m} \\times ${m}$ matrices, so is $A + B$. Proof: $(A + B)${mT} = A${mT} + B${mT} = A + B$.`, `Claim: if $P^2 = P$ for an $m \\times m$ matrix with $m = ${m}$, then $(I - P)^2 = I - P$. Proof: $I - 2P + P^2 = I - 2P + P = I - P$.`],
      [`Claim: if $n^2$ is not divisible by ${m * m}, then $n$ is not divisible by ${m}. Proof: let $n = ${m}a$. Then $n^2 = ${m * m}a^2$ is divisible by ${m * m}.`, `Claim: if $AB$ is invertible, for $${m} \\times ${m}$ matrices, then $B$ is invertible. Proof: let $B$ be singular. Then $B\\vec x = \\vec 0$ for some $\\vec x \\ne \\vec 0$, so $AB\\vec x = \\vec 0$ and $AB$ is singular.`, `Claim: if $a + b > ${2 * m}$, then $a > ${m}$ or $b > ${m}$. Proof: let $a \\le ${m}$ and $b \\le ${m}$. Then $a + b \\le ${2 * m}$.`],
      [`Claim: $\\sqrt{${p}}$ is not a fraction. Proof: suppose $\\sqrt{${p}} = \\frac{a}{b}$ in lowest terms. Then ${p} divides $a$ and also $b$, which can’t be.`, `Claim: there is no largest multiple of ${m}. Proof: suppose $M$ is the largest. Then $M + ${m}$ is a larger one, which can’t be.`, `Claim: $${m} + \\sqrt{2}$ is not a fraction. Proof: suppose it equals a fraction $q$. Then $\\sqrt2 = q - ${m}$ would be a fraction, but it is known not to be.`],
      [`Claim: $A^n\\vec v = ${m}^n\\vec v$ if $A\\vec v = ${m}\\vec v$. Proof: it holds for $n = 1$. If it holds for $n$, then $A^{n+1}\\vec v = A(${m}^n\\vec v) = ${m}^{n+1}\\vec v$.`, `Claim: ${m} divides $${m + 1}^n - 1$. Proof: it holds for $n = 1$. If it holds for $n$, then $${m + 1}^{n+1} - 1 = ${m + 1}(${m + 1}^n - 1) + ${m}$ is divisible as well.`, `Claim: $1 + ${m + 1} + \\dots + ${m + 1}^n = \\frac{${m + 1}^{n+1} - 1}{${m}}$. Proof: true for $n = 0$. If it is true for $n$, add $${m + 1}^{n+1}$ to both sides.`]][k];
    return choose4(`${pick(r, bank)} What kind of proof is this?`, METHODS, k, [['It starts from what is given and calculates its way to the claim', 'It assumes that the conclusion is false and shows that then the condition is false: “if not Q, then not P”', 'It assumes that the claim is false and runs into something impossible', 'It checks the first case and shows that each case brings the next'][k], k === 1 ? 'By contradiction would also start from “not Q”, but would use P as well and end in a clash' : k === 2 ? 'There is no separate condition whose opposite is reached. The end is a clash' : 'Naming the shape tells you what may be assumed and what has to be reached'], { data: { k } });
  }],
];

// ---------- 39: slopes, sums over strips, and the fine print
const derivatives = [
  [1450, 50, (r) => {
    const a = nonzero(r, -5, 5), x = nonzero(r, -4, 4), u = nonzero(r, -3, 3), b = u - a * x, n = int(r, 2, 6), c = nonzero(r, -5, 5), k = int(r, 0, 1), inn = L([a, b], ['x', '']);
    if (k) { const e = int(r, 1, 3), v = n * a * u ** (n - 1) * x ** e + u ** n * e * x ** (e - 1); if (Math.abs(v) > 9999 || !b) return null; return N(`Find the slope of $f(x) = ${e === 1 ? 'x' : `x^{${e}}`}(${inn})^{${n}}$ at $x = ${x}$.`, v, [`Two factors: slope of the first times the second, plus the first times the slope of the second`, `$(${inn})^{${n}}$ has slope $${n}(${inn})^{${n - 1}} \\cdot ${P(a)}$: the outer slope times the inner one`, `At $x = ${x}$ the bracket is $${u}$: $${J(e * x ** (e - 1), u ** n)} + ${J(x ** e, n * a * u ** (n - 1))} = ${v}$`]); }
    const v = c * n * a * u ** (n - 1); if (Math.abs(v) > 9999 || !b) return null; return N(`Find the slope of $f(x) = ${co(c)}(${inn})^{${n}}$ at $x = ${x}$.`, v, [`Outside: $${co(c)}u^{${n}}$ has slope $${c * n}${n === 2 ? 'u' : `u^{${n - 1}}`}$. Inside: $u = ${inn}$ has slope $${a}$`, `The chain rule multiplies them, like two stretches one after the other`, `At $x = ${x}$, $u = ${u}$: $${c * n} \\cdot ${P(u ** (n - 1))} \\cdot ${P(a)} = ${v}$`]);
  }],
  [1500, 50, (r) => {
    const k = int(r, 0, 2), s = int(r, 2, 15), h = nonzero(r, -9, 9) / pick(r, [10, 5]), [name, at, val, sl, why] = [[(x) => `\\sqrt{${x}}`, s * s, s, 1 / (2 * s), `\\frac{1}{2\\sqrt{x}} = \\frac{1}{${2 * s}}`], [(x) => `${x}^3`, s, s ** 3, 3 * s * s, `3x^2 = ${3 * s * s}`], [(x) => `${x}^2`, s * 5, 25 * s * s, 10 * s, `2x = ${10 * s}`]][k], x = Math.round((at + h) * 10) / 10, v = val + sl * h, f = (z) => String(Math.round(z * 1000) / 1000); if (!k && Math.abs(h) < 0.4) return null;
    return K(r, `Use the straight line that touches the curve at $x = ${at}$ to estimate $${name(x)}$.`, f(v), [f(val - sl * h), f(val + h), f(val + 2 * sl * h), f(val), f(val + sl * h / 2)], [`At $x = ${at}$ the height is $${val}$ and the slope is $${why}$`, `From there to ${x} it is $${two(h)}$: $${val} + ${P(two(h))} \\cdot ${k ? sl : `\\frac{1}{${2 * s}}`} \\approx ${f(v)}$`, 'Near a point every smooth curve looks like its tangent. The error shrinks with the square of the distance']);
  }],
  [1550, 60, (r) => {
    const p = [int(r, -5, 5), nonzero(r, -5, 5)], q = [int(r, -5, 5), nonzero(r, -5, 5)], b = pick(r, [1, 2, 3, 6]), c0 = p[0] * q[0], c1 = p[0] * q[1] + p[1] * q[0], c2 = p[1] * q[1], v = c0 * b + (c1 * b * b) / 2 + (c2 * b ** 3) / 3, w = (s) => cf([[s[1], 1], [s[0], 0]]), up = p.some((x) => !x) && q.some((x) => !x); if (up || !Number.isInteger(v * 2)) return null;
    return N(`Functions on $[0, ${b}]$ have the dot product $\\int_0^{${b}} f(x)g(x)\\,dx$. Find it for $f = ${w(p)}$ and $g = ${w(q)}$.`, v, [`Multiply: $fg = ${cf([[c2, 2], [c1, 1], [c0, 0]])}$`, `A power $x^n$ is the slope of $\\frac{x^{n+1}}{n + 1}$. So the integral is the change of $${[[c2, '\\frac{x^3}{3}'], [c1, '\\frac{x^2}{2}'], [c0, 'x']].filter(([c]) => c).map(([c, t], i) => (i ? `${sg1(c)}${t}` : `${co(c)}${t}`)).join(' ')}$ from 0 to ${b}`, `That is $${two(v)}$${v === 0 ? '. The two functions are perpendicular on this interval' : ''}`]);
  }],
];
const conventions = [
  [1450, 50, (r) => {
    const n = int(r, 2, 60), m = int(r, 2, 60); if (n === m) return null; const p = { n, m }, s = (t, ok, why, i) => S(t, ok, why, 'layout', { ...p, i });
    const st = [s(`The Jacobian matrix of $\\vec f$ is $${m} \\times ${n}$.`, true, 'One row for each output, one column for each input.', 0), s(`The Jacobian matrix of $\\vec f$ is $${n} \\times ${m}$.`, false, 'Then it could not act on a small step of the input.', 1), s(`For $g: ${Rn(m)} \\to \\mathbb{R}$, the gradient of $g(\\vec f(\\vec x))$ is $J${mT}\\nabla g$, where $J$ is the Jacobian of $\\vec f$.`, true, 'Gradients are columns here, so the chain rule comes out transposed.', 2), s(`For $g: ${Rn(m)} \\to \\mathbb{R}$, the gradient of $g(\\vec f(\\vec x))$ is $J\\nabla g$, where $J$ is the Jacobian of $\\vec f$.`, false, 'The shapes do not fit.', 3), s(`For $g: ${Rn(m)} \\to \\mathbb{R}$, the gradient of $g(\\vec f(\\vec x))$ with respect to $\\vec x$ has ${n} entries.`, true, 'One slope for each input number.', 4), s(`The complex numbers $${n}i$ and $${m}i$ can be compared: $${Math.max(n, m)}i > ${Math.min(n, m)}i$.`, false, 'No order of the complex numbers respects multiplication. If $i > 0$, then $i^2 = -1 > 0$. Only sizes are compared.', 5), s(`$|${n} + ${m}i| > |${n}|$.`, true, 'Sizes are real numbers, so they can be compared.', 6)];
    return tick(r, `$\\vec f: ${Rn(n)} \\to ${Rn(m)}$ is smooth. Vectors and gradients are written as columns, and $J\\,d\\vec x$ is the change of $\\vec f$ for a small step $d\\vec x$. Which are true?`, st);
  }],
  [1600, 60, (r) => {
    const st = list(6, () => { const k = int(r, 0, 2), e = () => int(r, -9, 9) / 10; let A, big; if (k === 0) { const a = nonzero(r, -13, 13) / 10, d = nonzero(r, -13, 13) / 10; A = [[a, nonzero(r, -9, 9)], [0, d]]; big = Math.max(Math.abs(a), Math.abs(d)); } else { const a = e(), b = e(), s = k === 1 ? 1 : -1; A = [[a, b], [s * b, a]].map((w) => w.map((x) => x + 0)); big = k === 1 ? Math.abs(a) + Math.abs(b) : Math.hypot(a, b); } const ok = big < 1 - 1e-9; return S(`$${M(A)}$`, ok, `The largest eigenvalue in size is ${big.toFixed(2).replace(/\.?0+$/, '') || 0}, which is ${ok ? 'below 1' : 'not below 1'}.`, 'series', { A }); });
    return tick(r, 'For which of these $A$ does $I + A + A^2 + A^3 + \\dots$ settle down, to $(I - A)^{-1}$?', st, { head: '$A$', words: ['one', 'not one'], lead: ['For numbers $1 + a + a^2 + \\dots$ settles when $|a| < 1$. For matrices every eigenvalue must be smaller than 1 in size. Large entries off the diagonal do no harm'] });
  }],
];
void [choose, fact, power, rankOf, an];

/** Extra theorems for proof levels, as in e.js. */
export const more = {};
export default {
  25: [skill('portraits', 'Six ways to flow', '25.2', portraits)],
  29: [skill('full-svd', 'Both sides of the SVD', '29.2', fullSvd)],
  31: [skill('two-bases', 'A basis on each side', '31.2', twoBases)],
  32: [skill('fft', 'The fast Fourier transform', '32.2', fft), skill('qubits', 'Qubits and gates', '32.3', qubits)],
  33: [skill('conjugate', 'Conjugate directions', '33.5', conjugate), skill('cancel-digits', 'Digits lost in a subtraction', '33.2', cancelDigits)],
  34: [skill('logistic', 'From a score to a probability', '34.2', logistic), skill('word-arithmetic', 'Arithmetic with words', '34.7', words), skill('scale-limits', 'Where size becomes the problem', '34.8', scaleLimits)],
  35: [skill('incidence', 'The incidence matrix', '35.2', incidence)],
  36: [skill('kkt-check', 'KKT and Slater’s condition', '36.4', kktCheck)],
  37: [skill('representations', 'Groups acting as matrices', '37.2', representations), skill('tensor', 'Tensor products', '37.3', tensor)],
  38: [skill('set-operations', 'Combining sets', '38.2', setOperations), skill('logic', 'Statements, negations and proofs', '38.3', logic)],
  39: [skill('derivatives', 'Slopes, estimates and integrals', '39.3', derivatives), skill('conventions', 'Layouts and matrix series', '39.5', conventions)],
};
