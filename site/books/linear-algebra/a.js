// The second pass, chapters 1 to 10: judgement, proofs and the arguments behind the computations.
import { D, F, Fl, K, L, M, N, Or, P, S, T, V, cross, det, dot, eye, frac, full, gcd, grid, int, inverse, mix, mul, mv, nonzero, nth, pick, rankOf, sample, shuffle, skill, sq, system, tick, uni, vec, which, wholeRoot } from './lib.js';

const R2 = '\\mathbb{R}^2', R3 = '\\mathbb{R}^3', sg = (k) => `${k < 0 ? '-' : '+'} ${Math.abs(k)}`, co = (k) => (k === 1 ? '' : k === -1 ? '-' : k);
const add = (u, v) => u.map((x, i) => x + v[i]), sub = (u, v) => u.map((x, i) => x - v[i]), by = (k, u) => u.map((x) => k * x), par = (u, v) => rankOf([u, v]) < 2;
const NAMES = [['u', 'v'], ['p', 'q'], ['a', 'b'], ['x', 'y'], ['v', 'w'], ['r', 's']], SOLUTIONS = [['p', 'q'], ['u', 'v'], ['r', 's'], ['v', 'w']]; // no b or x beside Ax = b

// ---------- Chapter 1
/** One entry of a map of the plane, and why it is or is not linear. */
const entry = (r, lin) => {
  const a = int(r, -4, 4), b = int(r, -4, 4), k = nonzero(r, -5, 5); if (lin) return { e: L([a, b], ['x', 'y']) };
  return pick(r, [
    () => (a || b ? { e: `${L([a, b], ['x', 'y'])} ${sg(k)}`, why: `the constant $${k}$ moves the origin, and a linear map must send $(0, 0)$ to $(0, 0)$` } : null),
    () => ({ e: `${co(k)}xy`, why: 'doubling the input multiplies $xy$ by 4, not by 2' }),
    () => ({ e: `${co(k)}${pick(r, ['x', 'y'])}^2`, why: 'doubling the input multiplies a square by 4, not by 2' }),
    () => ({ e: `${k}`, why: `the constant $${k}$ moves the origin, and a linear map must send $(0, 0)$ to $(0, 0)$` }),
  ])();
};
const aMap = (r) => {
  const lin = r() < 0.45, at = int(r, 0, 1), e = [0, 1].map((i) => entry(r, lin || i !== at)); if (e.some((x) => !x)) return null;
  return S(`$T(x, y) = (${e[0].e}, ${e[1].e})$`, lin, lin ? (e.every((x) => x.e === '0') ? 'Sending everything to the origin is linear: it is the zero matrix.' : 'Each entry is a fixed multiple of $x$ plus a fixed multiple of $y$, so $T$ is multiplication by a matrix.') : `The ${nth(at + 1)} entry fails: ${e[at].why}.`, 'lin', { e: e.map((x) => x.e) });
};
const isLinear = [
  [1200, 45, (r) => { const st = [0, 1, 2, 3].map(() => aMap(r)); if (st.some((x) => !x)) return null; return tick(r, `Which of these maps from $${R2}$ to $${R2}$ are linear?`, st, { head: 'Map', words: ['linear', 'not linear'] }); }],
  [1500, 80, (r) => {
    const [a, b, c, d] = full(r, 4, 3), k = nonzero(r, -4, 4), u = full(r, 2, 4), v = full(r, 2, 4), w = add(u, v), kind = int(r, 0, 2);
    if (kind === 0) {
      const Tm = (x) => [a * x[0] + b * x[1] + k, c * x[0] + d * x[1]], lie = Tm(w), truth = add(Tm(u), Tm(v));
      return Fl(r, `$T(x, y) = (${L([a, b], ['x', 'y'])} ${sg(k)}, ${L([c, d], ['x', 'y'])})$ is linear.`, [`Take $u = ${V(u)}$ and $v = ${V(v)}$, so $u + v = ${V(w)}$.`, `$T(u) = ${V(Tm(u))}$ and $T(v) = ${V(Tm(v))}$.`, `$T(u + v) = ${V(lie)}$.`, `$T(u) + T(v) = ${V(lie)}$, the same vector.`, 'The same happens for every pair and for scaling, so $T$ is linear.'], 3,
        [`$T(u) + T(v)$ is really $${V(truth)}$: the constant $${k}$ is counted twice.`, `$T(u + v)$ is really $${V(truth)}$.`, 'Adding outputs is only allowed once $T$ is known to be linear, and that is what we want to show.'],
        [`Line 4 adds wrongly: $${V(Tm(u))} + ${V(Tm(v))} = ${V(truth)}$, not $${V(lie)}$`, `The two differ by the constant $${k}$, which is added once in $T(u + v)$ and twice in $T(u) + T(v)$`, 'A map with a constant term moves the origin, so it is never linear'], { data: { kind, a, b, c, d, k, u, v } });
    }
    if (kind === 1) {
      const p = u[0], q = v[0], Tm = (x) => [a * x[0] * x[1], c * x[0] + d * x[1]], U = [p, 0], W = [q, 0]; if (p + q === 0) return null;
      return Fl(r, `$T(x, y) = (${co(a)}xy, ${L([c, d], ['x', 'y'])})$ is linear.`, [`Take $u = ${V(U)}$ and $v = ${V(W)}$, so $u + v = ${V(add(U, W))}$.`, `$T(u) = ${V(Tm(U))}$ and $T(v) = ${V(Tm(W))}$.`, `$T(u + v) = ${V(Tm(add(U, W)))}$.`, `$T(u) + T(v) = ${V(add(Tm(U), Tm(W)))}$, the same vector.`, 'So $T$ respects addition, and $T$ is linear.'], 4,
        [`One pair that passes proves nothing. With $u = (1, 1)$: $T(2u) = ${V(Tm([2, 2]))}$ but $2T(u) = ${V(by(2, Tm([1, 1])))}$.`, `$T(u) + T(v)$ is not $${V(add(Tm(U), Tm(W)))}$.`, 'The second entry has two terms, and a linear map may have only one term in each of its entries, so $T$ fails there.'],
        ['Every computation is right, but both test vectors lie on the $x$-axis, where $xy = 0$', 'Linearity is a claim about every pair of vectors; one example can refute it but never prove it', `Off the axis it fails: $T(2, 2) = ${V(Tm([2, 2]))}$ is not $2T(1, 1) = ${V(by(2, Tm([1, 1])))}$`], { data: { kind, a, c, d, u: U, v: W } });
    }
    return Fl(r, `$T(x, y) = (${L([a, b], ['x', 'y'])}, ${L([c, d], ['x', 'y'])})$ is linear.`, ['Take any $u = (u_1, u_2)$ and $v = (v_1, v_2)$.', `The first entry of $T(u + v)$ is $${a}(u_1 + v_1) ${sg(b)}(u_2 + v_2)$.`, `Regroup: $(${L([a, b], ['u_1', 'u_2'])}) + (${L([a, b], ['v_1', 'v_2'])})$, the first entry of $T(u) + T(v)$.`, 'The second entry regroups the same way, so $T(u + v) = T(u) + T(v)$.', `Each entry of $T(ku)$ has a factor $k$ to pull out, so $T(ku) = kT(u)$, and $T$ is linear.`], -1,
      ['Letters prove nothing: the vectors must be numbers.', 'Regrouping the terms is not allowed.', 'Scaling does not need to be checked.'],
      ['Every line holds', 'The proof uses letters, so it covers every pair of vectors at once', 'Both promises are checked: sums and scalar multiples'], { data: { kind, a, b, c, d } });
  }],
  [1650, 60, (r) => {
    const u = full(r, 2, 4), p = full(r, 2, 5), k = pick(r, [-3, -2, 2, 3, 4]), m = pick(r, [-2, -1, 2, 3, 5].filter((x) => x !== k)), w = full(r, 2, 4), e = pick(r, [[1, 0], [0, 1], [1, 1]]), sqr = (x) => x.map((t) => t * t);
    if (par(u, p) || par(u, w) || u[0] === u[1]) return null;
    return which(r, `$T$ is a linear map of the plane, and all that is known is $T${V(u)} = ${V(p)}$.`, [
      S(`$T${V(by(k, u))} = ${V(by(k, p))}$.`, true, `$${V(by(k, u))} = ${k}${V(u)}$, and a linear map carries the multiple through.`, 'forced', { u, p, x: by(k, u), y: by(k, p) }),
      S('$T(0, 0) = (0, 0)$.', true, '$T(0u) = 0T(u)$. Every linear map fixes the origin.', 'forced', { u, p, x: [0, 0], y: [0, 0] }),
      S(`$T${V(by(m, u))}$ is fixed by this information.`, true, `It is $${m}T${V(u)} = ${V(by(m, p))}$.`, 'fixed', { u, x: by(m, u) }),
      S(`$T${V(add(u, e))} = ${V(add(p, e))}$.`, false, `$T(u + e) = T(u) + T(e)$, and nothing says $T${V(e)} = ${V(e)}$. Adding the same vector to both sides is what a shift does.`, 'forced', { u, p, x: add(u, e), y: add(p, e) }),
      S(`$T${V(w)}$ is fixed by this information.`, false, `$${V(w)}$ is not a multiple of $${V(u)}$, so $T$ is free there. A second, independent input is needed to pin $T$ down.`, 'fixed', { u, x: w }),
      S(`$T${V(p)} = ${V(u)}$.`, false, 'That would say $T$ undoes itself. Linearity says nothing of the kind.', 'forced', { u, p, x: p, y: u }),
      S(`$T${V(sqr(u))} = ${V(sqr(p))}$.`, false, 'Squaring entries is not scaling or adding, so linearity does not carry it through.', 'forced', { u, p, x: sqr(u), y: sqr(p) }),
      S(`$T${V(by(k, u))} = ${V(p)}$.`, false, `Same direction is not enough: the output scales by $${k}$ as well.`, 'forced', { u, p, x: by(k, u), y: p }),
    ], { lead: [`Linearity fixes $T$ on every multiple of $${V(u)}$ and nowhere else`] });
  }],
];
const pictures = [
  [1150, 40, (r) => {
    const A = [full(r, 2, 5), full(r, 2, 5)], x = full(r, 2, 4), b = mv(A, x), [[a, bb], [c, d]] = A; if (!det(A) || bb === c || b[0] === b[1] || (a === bb && c === d) || x[0] === x[1] || String(mv(T(A), x)) === String(b)) return null;
    const eq = (p, q, t) => `$x${V(p)} + y${V(q)} = ${V(t)}$`;
    return K(r, `In the row picture, ${system(A, b, ['x', 'y'])} are two lines. Which equation is the column picture of the same system?`, eq([a, c], [bb, d], b), [eq([a, bb], [c, d], b), eq([a, c], [bb, d], [b[1], b[0]]), eq([bb, d], [a, c], b), eq([a, bb], [c, d], [b[1], b[0]])],
      [`Collect the coefficients of $x$ from both equations into one vector, $${V([a, c])}$, and those of $y$ into another, $${V([bb, d])}$`, `The right-hand sides make the target $${V(b)}$`, `Reading along a row gives $${V([a, bb])}$, which belongs to one line of the row picture, not to a column`, 'The same $x$ and $y$ answer both pictures: the crossing point of the lines is the recipe for mixing the columns']);
  }],
  [1600, 70, (r) => {
    const kind = int(r, 0, 2), row = full(r, 2, 4), m = pick(r, [-3, -2, 2, 3]), e = nonzero(r, -6, 6), A = [row, kind ? by(m, row) : full(r, 2, 4)], b = [e, kind === 1 ? m * e : kind === 2 ? m * e + nonzero(r, -3, 3) : nonzero(r, -6, 6)]; if (!kind && !det(A)) return null;
    const p = { A, b }, is = (...ks) => ks.includes(kind), col = `$${V([A[0][0], A[1][0]])}$ and $${V([A[0][1], A[1][1]])}$`, slope = kind ? `Row 2's left side is $${m}$ times row 1's, so the lines have the same slope.` : 'The rows are not multiples of each other, so the lines have different slopes.';
    return which(r, `Take the system ${system(A, b, ['x', 'y'])}.`, [
      S('In the row picture, the lines cross at exactly one point.', is(0), slope, 'cross', p),
      S('In the row picture, the lines are parallel and never meet.', is(2), kind === 1 ? `Same slope, and $${b[1]} = ${m} \\cdot ${P(b[0])}$ too: they are one line.` : kind ? `Same slope, but $${b[1]} \\ne ${m} \\cdot ${P(b[0])}$, so they are different lines.` : slope, 'parallel', p),
      S('In the row picture, both equations give the same line.', is(1), kind === 1 ? `The whole of row 2 is $${m}$ times row 1.` : kind ? `The right-hand side breaks the pattern: $${b[1]} \\ne ${m} \\cdot ${P(b[0])}$.` : slope, 'same', p),
      S(`The columns lie along one line through the origin, and the target $${V(b)}$ is on it.`, is(1), kind ? `The columns ${col} are parallel. The target is ${kind === 1 ? 'a multiple of them' : 'not a multiple of them'}.` : `The columns ${col} point in different directions.`, 'col-on', p),
      S(`The columns lie along one line through the origin, and the target $${V(b)}$ is off it.`, is(2), kind ? `The columns ${col} are parallel. The target is ${kind === 1 ? 'a multiple of them' : 'not a multiple of them'}.` : `The columns ${col} point in different directions.`, 'col-off', p),
      S('The columns point in different directions, so some mix of them reaches any target.', is(0), kind ? `The columns ${col} are parallel: they reach only one line.` : `The columns ${col} are not parallel.`, 'col-any', p),
      S(`Exactly one mix of the columns gives $${V(b)}$.`, is(0), kind === 1 ? 'Parallel columns reach the target in infinitely many ways.' : kind ? 'No mix of parallel columns leaves their line.' : 'Two independent columns give every target exactly one recipe.', 'one', p),
      S(`More than one mix of the columns gives $${V(b)}$.`, is(1), kind === 1 ? 'Any amount of one column can be traded for the other, since they are parallel.' : kind ? 'There is no mix at all.' : 'Independent columns allow only one recipe.', 'many', p),
    ]);
  }],
];

// ---------- Chapter 2
const PYTH = [[3, 4, 5], [5, 12, 13], [8, 15, 17], [6, 8, 10], [7, 24, 25]];
const vectorRules = [
  [1200, 45, (r) => {
    const [a, b, n] = pick(r, PYTH), v = shuffle(r, [a, b]).map((x) => (r() < 0.5 ? -x : x)), u = full(r, 2, 5), w = full(r, 2, 5), s = full(r, 2, 4), k = pick(r, [-4, -3, -2, 2, 3]), t = pick(r, [2, 3]), yes = r() < 0.5, P1 = vec(r, 2, 6), Q1 = add(P1, by(2, full(r, 2, 3)));
    if (par(u, w) || (u[0] === 2 && u[1] === 2) || !P1.some(Boolean)) return null;
    return which(r, `Let $u = ${V(u)}$, $v = ${V(v)}$ and $w = ${V(w)}$.`, [
      S(`Exactly ${yes ? 'two scalars' : 'one scalar'} $c$ make${yes ? '' : 's'} $cv$ a unit vector.`, yes, `$\\|cv\\| = |c| \\cdot ${n}$, so $c = \\pm\\frac{1}{${n}}$: one unit vector each way along the line.`, 'unitc', { v, n: yes ? 2 : 1 }),
      S(`$2u = ${V(yes ? add(u, [2, 2]) : by(2, u))}$.`, !yes, yes ? 'Scaling multiplies each entry. Adding 2 to each entry is a shift, and it changes the direction.' : 'Scaling multiplies each entry.', 'veq', { a: by(2, u), b: yes ? add(u, [2, 2]) : by(2, u) }),
      S(`The arrow from $${V(P1)}$ to $${V(add(P1, u))}$ and the arrow from $${V(s)}$ to $${V(add(s, yes ? u : w))}$ are the same vector.`, yes, yes ? `Both are the displacement $${V(u)}$. A vector has no fixed starting point.` : `The first is the displacement $${V(u)}$ and the second is $${V(w)}$.`, 'arrows', {}),
      S(`The displacement from the point $${V(P1)}$ to the point $${V(Q1)}$ is $${V(yes ? sub(Q1, P1) : sub(P1, Q1))}$.`, yes, `Tip minus tail: $${V(Q1)} - ${V(P1)} = ${V(sub(Q1, P1))}$.${yes ? '' : ' The other order points backwards.'}`, 'disp', {}),
      S(`$\\|${k}v\\| = ${yes ? Math.abs(k) * n : k * n}$.`, yes || k > 0, `$\\|cv\\| = |c|\\,\\|v\\|$, and $\\|v\\| = ${n}$. A length is never negative.`, 'norm', { v, k, n: yes ? Math.abs(k) * n : k * n }),
      S(`$\\|v + ${t}v\\| = \\|v\\| + \\|${t}v\\|$.`, true, 'The two arrows point the same way, so walking one then the other is a straight path. This is the equality case of the triangle inequality.', 'trieq', { u: v, v: by(t, v) }),
      S('$\\|u + w\\| = \\|u\\| + \\|w\\|$.', false, 'They point in different directions, so $u$ then $w$ is a detour: the sum is strictly shorter.', 'trieq', { u, v: w }),
      S(`The midpoint of the points $${V(P1)}$ and $${V(Q1)}$ is $${V(yes ? by(0.5, add(P1, Q1)) : by(0.5, sub(Q1, P1)))}$.`, yes, `Start at $P$ and go half of the displacement: $P + \\frac12(Q - P) = \\frac12(P + Q) = ${V(by(0.5, add(P1, Q1)))}$.${yes ? '' : ' Half the displacement alone is an arrow, not the place.'}`, 'mid', {}),
    ], { want: r() < 0.5 });
  }],
  [1400, 70, (r) => {
    const d = full(r, 3, 3), A = vec(r, 3, 5), t = pick(r, [-3, -2, 2, 3, 4]), B = add(A, d), kind = int(r, 0, 2), off = nonzero(r, -2, 2), C = add(A, by(t, d)), claim = (c) => `The points $A = ${V(A)}$, $B = ${V(B)}$ and $C = ${V(c)}$ lie on one straight line.`;
    if (gcd(gcd(d[0], d[1]), d[2]) > 1 && r() < 0.5) return null;
    if (kind === 0) return Fl(r, claim(C), [`$B - A = ${V(d)}$.`, `$C - A = ${V(by(t, d))}$.`, `Each entry of $C - A$ is $${t}$ times the matching entry of $B - A$.`, `So $C - A = ${t}(B - A)$: both arrows leave $A$ along the same line.`], -1, ['Three points are on one line only when the two arrows from $A$ are equal, not just multiples.', '$B - A$ is subtracted the wrong way round.', 'Three points are always on one line.'], ['Every line holds', `Collinear means the displacement from $A$ to $C$ is a multiple of the one from $A$ to $B$: here the multiple is $${t}$`], { data: { A, B, C, bad: -1 } });
    if (kind === 1) { const C2 = add(C, [0, 0, off]), e = sub(C2, A); return Fl(r, claim(C2), [`$B - A = ${V(d)}$.`, `$C - A = ${V(e)}$.`, `Each entry of $C - A$ is $${t}$ times the matching entry of $B - A$.`, `So $C - A = ${t}(B - A)$: both arrows leave $A$ along the same line.`], 2, [`The third entries break it: $${e[2]} \\ne ${t} \\cdot ${P(d[2])}$.`, 'Three points are on one line only when the two arrows from $A$ are equal, not just multiples.', '$C - A$ is subtracted wrongly in line 2.'], [`The first two entries do have ratio $${t}$, but the third has $${e[2]}$ against $${t * d[2]}$`, 'One multiple has to work for every entry at once', 'The points are not collinear'], { data: { A, B, C: C2, bad: 2 } }); }
    const C3 = add(C, [0, 0, 0]), slip = sub(C3, A).map((x, i) => (i === 1 ? C3[1] + A[1] : x)), tt = `\\frac{${slip[0]}}{${d[0]}}`; if (!A[1] || slip[1] === t * d[1]) return null;
    return Fl(r, claim(C3), [`$B - A = ${V(d)}$.`, `$C - A = ${V(slip)}$.`, `The first entries have ratio $${t}$, but the second entries do not: $${slip[1]} \\ne ${t} \\cdot ${P(d[1])}$.`, 'So $C - A$ is not a multiple of $B - A$, and the claim is false.'], 1, [`$C - A = ${V(sub(C3, A))}$: the second entry was added, not subtracted.`, 'The ratio of first entries is wrong.', 'Two arrows cannot be compared entry by entry. Only their lengths and directions can be compared.'], [`Line 2 should read $${V(sub(C3, A))}$`, `With that fixed, $C - A = ${t}(B - A)$ and the points are collinear after all`], { data: { A, B, C: C3, bad: 1, slip } });
  }],
  [1500, 50, (r) => {
    const a = int(r, 2, 9), b = int(r, 2, 9), m = pick(r, [1, 2, 3]), n = pick(r, [-3, -2, -1, 1, 2, 3]), [x, y] = pick(r, NAMES); if (m * a === Math.abs(n) * b || (m === 1 && Math.abs(n) === 1 && r() < 0.6)) return null;
    const e = `${co(m)}${x} ${n < 0 ? '-' : '+'} ${co(Math.abs(n))}${y}`;
    return F(`$\\|${x}\\| = ${a}$ and $\\|${y}\\| = ${b}$, and nothing else is known about them. Find the largest and the smallest possible value of $\\|${e}\\|$.`, [['largest', m * a + Math.abs(n) * b], ['smallest', Math.abs(m * a - Math.abs(n) * b)]],
      [`The two pieces have lengths $${m * a}$ and $${Math.abs(n) * b}$, whatever their directions`, `Triangle inequality: the sum is longest when the pieces point the same way, $${m * a} + ${Math.abs(n) * b} = ${m * a + Math.abs(n) * b}$`, `It is shortest when they point opposite ways: $|${m * a} - ${Math.abs(n) * b}| = ${Math.abs(m * a - Math.abs(n) * b)}$`, 'Every length in between happens too, as the angle between them opens'], { data: { a, b, m, n } });
  }],
];

// ---------- Chapter 3
const SHAPES = ['A single point', 'A line through the origin', 'A plane through the origin', `All of $${R3}$`];
const spanShape = [
  [1250, 50, (r) => {
    const want = pick(r, [1, 2, 2, 3, 3]), a = full(r, 3, 3), b = vec(r, 3, 3), c = nonzero(r, -2, 2), d = nonzero(r, -2, 2); let vs, why;
    if (want === 1) { vs = [a, by(pick(r, [-2, 2, 3]), a), by(pick(r, [-1, 0, 4]), a)]; why = [`Every vector is a multiple of $${V(a)}$`, 'So all their combinations stay on one line through the origin']; }
    else if (want === 2) { if (par(a, b)) return null; const w = mix([c, d], [a, b]); vs = shuffle(r, [a, b, w]); why = [`$${V(w)} = ${L([c, d], [V(a), V(b)])}$, so it adds nothing new`, `$${V(a)}$ and $${V(b)}$ are not parallel, so together they sweep out a plane`]; }
    else { vs = [a, b, vec(r, 3, 3)]; if (!det(vs)) return null; why = [`The determinant of the three is $${det(vs)}$, not zero`, 'So none of them lies in the plane of the other two, and each adds a new direction: point, line, plane, space']; }
    if (new Set(vs.map(String)).size < 3) return null;
    return K(r, `What is the span of $${V(vs[0])}$, $${V(vs[1])}$ and $${V(vs[2])}$?`, SHAPES[want], SHAPES.filter((_, i) => i !== want), ['Go through the vectors asking of each: is it already reachable from the ones before?', ...why]);
  }],
  [1450, 70, (r) => {
    const v1 = full(r, 2, 4), v2 = full(r, 2, 4), p = nonzero(r, -2, 2), q = nonzero(r, -2, 2), v3 = mix([p, q], [v1, v2]), c = full(r, 2, 4), b = mix(c, [v1, v2]), t = pick(r, [-2, -1, 1, 2, 3]); if (Math.abs(det([v1, v2])) < 2 || v3.some((x) => !x)) return null;
    return F(`One way to reach $${V(b)}$ is $${L(c, [V(v1), V(v2)])}$. Find $x$ and $y$ in a different recipe that uses a third vector: $x${V(v1)} + y${V(v2)} ${sg(t).replace(/(\d+)$/, (m) => co(Number(m)))}${V(v3)} = ${V(b)}$.`, [['$x$', c[0] - t * p], ['$y$', c[1] - t * q]],
      [`The third vector is redundant: $${V(v3)} = ${L([p, q], [V(v1), V(v2)])}$`, `So $${t}$ of it can be paid for by removing $${t} \\cdot ${P(p)}$ of the first and $${t} \\cdot ${P(q)}$ of the second`, `$x = ${c[0]} - ${P(t * p)} = ${c[0] - t * p}$ and $y = ${c[1]} - ${P(t * q)} = ${c[1] - t * q}$`, 'A redundant vector is exactly what makes more than one recipe possible'], { data: { v1, v2, v3, b, t } });
  }],
  [1700, 90, (r) => {
    const a = full(r, 3, 3), b = full(r, 3, 3), yes = () => r() < 0.5, k = pick(r, [-2, 2, 3]), c = nonzero(r, -2, 2), d = nonzero(r, -2, 2), u = full(r, 2, 4), w = full(r, 2, 4), off = [0, 0, 0].map((_, i) => (i === 2 ? 1 : 0)); if (par(a, b) || par(u, w)) return null;
    const y1 = yes(), y2 = yes(), y3 = yes(), y4 = yes(), y5 = yes(), tgt = y2 ? mix([c, d], [a, b]) : add(mix([c, d], [a, b]), cross(a, b).map((x) => Math.sign(x))), s1 = add(u, w), s2 = y3 ? sub(u, w) : by(2, s1), third = y4 ? mix([d, c], [a, b]) : add(a, cross(a, b)), line = by(k, u), t5 = y5 ? by(c, u) : add(by(c, u), [1, 0]);
    return tick(r, 'Which of these are true?', [
      S(`The span of $${V(a)}$ and $${V(y1 ? b : by(k, a))}$ is a plane.`, y1, y1 ? 'Neither is a multiple of the other, so the second adds a direction.' : `The second is $${k}$ times the first. Two vectors on one line span only that line.`, 'spandim', { d: 2 }),
      S(`$${V(tgt)}$ is in the span of $${V(a)}$ and $${V(b)}$.`, y2, y2 ? `It is $${L([c, d], [V(a), V(b)])}$.` : 'Solve for the weights with two entries; the third entry then fails. The system has no solution, which is what "outside the span" means.', 'inspan', {}),
      S(`$\\operatorname{span}\\{${V(u)}, ${V(w)}\\} = \\operatorname{span}\\{${V(s1)}, ${V(s2)}\\}$.`, y3, y3 ? `The new pair is the sum and the difference of the first pair, and is not parallel, so both pairs span all of $${R2}$.` : 'The second pair are parallel, so they span only a line.', 'samespan', {}),
      S(`Removing $${V(third)}$ from the set $\\{${V(a)}, ${V(b)}, ${V(third)}\\}$ leaves its span unchanged.`, y4, y4 ? `It is $${L([d, c], [V(a), V(b)])}$: redundant, so the span was already there.` : 'It is not in the plane of the other two, so removing it drops the span from space to a plane.', 'redundant', {}),
      S(`$x${V(u)} + y${V(line)} = ${V(t5)}$ has a solution.`, y5, `Both columns lie on the line through $${V(u)}$. ${y5 ? 'So does the target.' : 'The target does not. A square matrix does not guarantee a solution.'}`, 'solvable', {}),
      S(`Some pair of vectors spans $${R3}$.`, false, 'Each vector raises the dimension of the span by at most one: two vectors reach a plane at most.', 'fact', 'two-span-r3'),
      S(`Any three vectors in $${R2}$ are linearly dependent.`, true, 'Once two of them span the plane (or fail to), the third is already reachable, or the first two were parallel.', 'fact', 'three-in-r2'),
      S(`The line $y = x ${sg(k)}$ is the span of a single vector.`, false, 'Every span contains the origin (take all weights zero), and this line misses it.', 'fact', 'shifted-line'),
    ]);
  }],
  [1800, 100, (r) => {
    const [a, b, c, d] = full(r, 4, 6), Dt = a * d - b * c; if (!Dt || Math.abs(Dt) === 1) return null;
    return Or(`$${V([a, c])}$ and $${V([b, d])}$ span all of $${R2}$.`, [`Take any target $(p, q)$. Weights $x, y$ must satisfy $${L([a, b], ['x', 'y'])} = p$ and $${L([c, d], ['x', 'y'])} = q$.`, `Multiply the first equation by $${d}$ and the second by $${b}$, then subtract to remove $y$: $${Dt}x = ${L([d, -b], ['p', 'q'])}$.`, `The number in front of $x$ is $ad - bc$ for these vectors. It is not zero because they are not parallel, so $x = \\frac{${L([d, -b], ['p', 'q'])}}{${Dt}}$.`, `Put that $x$ back into either equation to find $y = \\frac{${L([-c, a], ['p', 'q'])}}{${Dt}}$.`, 'Weights exist for every target, so every vector of the plane is in the span.'],
      ['A proof that a span is everything must start from an arbitrary target', `Elimination leaves $${Dt}x$ on the left, where $${Dt} = ${a} \\cdot ${P(d)} - ${P(b)} \\cdot ${P(c)}$`, 'Not parallel, $ad - bc \\ne 0$, columns span the plane, and the system always has a solution: four ways of saying one thing'], { data: { a, b, c, d } });
  }],
];

// ---------- Chapter 4
const KINDS = ['Acute', 'A right angle', 'Obtuse', 'Opposite directions', 'The same direction'];
const NORMED = [[1, 2, 2, 3], [2, 3, 6, 7], [0, 3, 4, 5], [4, 4, 7, 9], [1, 4, 8, 9], [2, 6, 9, 11], [6, 6, 7, 11], [0, 6, 8, 10], [2, 4, 4, 6], [3, 4, 12, 13], [0, 5, 12, 13], [2, 10, 11, 15]];
const angles = [
  [1150, 35, (r) => {
    const u = full(r, 3, 4); let v = vec(r, 3, 4), kind; const k = pick(r, [-3, -2, 2, 3]);
    if (r() < 0.25) v = by(k, u); else if (r() < 0.45) { v = cross(u, full(r, 3, 2)); if (Math.max(...v.map(Math.abs)) > 9) return null; }
    const d = dot(u, v); if (!sq(v)) return null; kind = par(u, v) ? (d > 0 ? 4 : 3) : d > 0 ? 0 : d < 0 ? 2 : 1;
    return K(r, `What kind of angle is there between $${V(u)}$ and $${V(v)}$?`, KINDS[kind], KINDS.filter((_, i) => i !== kind), [`$u \\cdot v = ${D(u, v)} = ${d}$`, '$u \\cdot v = \\|u\\|\\|v\\|\\cos\\theta$ and lengths are positive, so the sign of the dot product is the sign of $\\cos\\theta$', kind > 2 ? `Here $v = ${k}u$, so the angle is ${kind === 4 ? '$0^\\circ$' : '$180^\\circ$'}, the equality case of Cauchy-Schwarz` : `${d > 0 ? 'Positive: acute' : d < 0 ? 'Negative: obtuse' : 'Zero: perpendicular'}`]);
  }],
  [1350, 60, (r) => {
    const u = vec(r, 3, 2), v = vec(r, 3, 2), d = dot(u, v), c2 = (d * d) / (sq(u) * sq(v) || 1), ang = { 0: 90, 0.25: 60, 0.5: 45, 0.75: 30 }[c2]; if (!sq(u) || !sq(v) || ang === undefined || par(u, v)) return null;
    const deg = d < 0 ? 180 - ang : ang, cos = { 90: '0', 60: '\\frac12', 45: '\\frac{1}{\\sqrt2}', 30: '\\frac{\\sqrt3}{2}' }[ang];
    return N(`Find the angle between $${V(u)}$ and $${V(v)}$, in degrees.`, deg, [`$u \\cdot v = ${d}$, $\\|u\\| = \\sqrt{${sq(u)}}$ and $\\|v\\| = \\sqrt{${sq(v)}}$`, `$\\cos\\theta = \\frac{${d}}{\\sqrt{${sq(u) * sq(v)}}} = ${d < 0 ? '-' : ''}${cos}$`, `So $\\theta = ${deg}^\\circ$`], { unit: 'degrees' });
  }],
  [1450, 75, (r) => {
    const docs = sample(r, NORMED, 4).map((x) => ({ v: shuffle(r, x.slice(0, 3)), n: x[3] })), q = vec(r, 3, 4).map(Math.abs); if (!sq(q)) return null;
    const dots = docs.map((x) => dot(q, x.v)), cs = dots.map((x, i) => x / docs[i].n), best = cs.indexOf(Math.max(...cs)), sorted = [...cs].sort((a, b) => b - a), names = ['A', 'B', 'C', 'D']; if (sorted[0] - sorted[1] < 0.08 * Math.sqrt(sq(q)) || dots.indexOf(Math.max(...dots)) === best || dots.filter((x) => x === Math.max(...dots)).length > 1) return null;
    return K(r, `A query has word counts $q = ${V(q)}$. Four documents have counts $A = ${V(docs[0].v)}$, $B = ${V(docs[1].v)}$, $C = ${V(docs[2].v)}$ and $D = ${V(docs[3].v)}$. Which is closest to $q$ by cosine similarity?`, names[best], names.filter((_, i) => i !== best),
      ['Cosine similarity is $\\frac{q \\cdot d}{\\|q\\|\\|d\\|}$. $\\|q\\|$ is shared, so compare $\\frac{q \\cdot d}{\\|d\\|}$', `Dot products: ${dots.map((x, i) => `$${names[i]}$: $${x}$`).join(', ')}. Lengths: ${docs.map((x, i) => `$${names[i]}$: $${x.n}$`).join(', ')}`, `Ratios: ${cs.map((x, i) => `$${names[i]}$: $${frac(dots[i], docs[i].n)}$`).join(', ')}, so $${names[best]}$ wins`, `$${names[dots.indexOf(Math.max(...dots))]}$ has the largest raw dot product only because it is long. Dividing by length compares direction alone`], { data: { q, docs: docs.map((x) => x.v) } });
  }],
  [1850, 90, (r) => {
    const al = 5 * int(r, 2, 17), be = 5 * int(r, 2, 17), [x, y] = pick(r, NAMES), z = pick(r, ['c', 'n', 'z']); if (al === be || al + be > 180) return null;
    return F(`In $\\mathbb{R}^3$, the angle between $${x}$ and $${y}$ is $${al}^\\circ$, and the angle between $${y}$ and $${z}$ is $${be}^\\circ$. Find the smallest and the largest possible angle between $${x}$ and $${z}$, in degrees.`, [['smallest', Math.abs(al - be)], ['largest', al + be]],
      ['Scale all three to unit length: angles are unchanged, and the vectors become points on a sphere', 'The angle between two unit vectors is the length of the arc joining them, and arcs obey the triangle inequality', `So the angle is at most $${al} + ${be} = ${al + be}$ and at least $|${al} - ${be}| = ${Math.abs(al - be)}$`, `Both happen when the three lie in one plane: $${z}$ on the far side of $${y}$ from $${x}$, or on the same side`], { data: { al, be } });
  }],
];
const dotProofs = [
  [1550, 80, (r) => {
    const u = full(r, 3, 3), w = full(r, 3, 3), k = pick(r, [-3, -2, 2, 3]), yes = () => r() < 0.5, y1 = yes(), y2 = yes(), y3 = yes(), y4 = yes(), perp = cross(u, w), e = pick(r, [[0, 0, 3], [0, -4, 0], [5, 0, 0]]); if (par(u, w) || !dot(u, w) || Math.max(...perp.map(Math.abs)) > 9) return null;
    const v1 = y1 ? by(k, u) : w, v2 = y2 ? perp : w, v3 = y3 ? by(Math.abs(k), u) : by(-Math.abs(k), u), n4 = y4 ? e : u;
    return tick(r, 'Which of these are true?', [
      S(`$|u \\cdot v| = \\|u\\|\\|v\\|$ for $u = ${V(u)}$ and $v = ${V(v1)}$.`, y1, y1 ? `$v = ${k}u$. Parallel vectors are exactly the equality case of Cauchy-Schwarz.` : 'They are not parallel, so $|\\cos\\theta| < 1$ and the inequality is strict.', 'cs-eq', {}),
      S(`$\\|u + v\\|^2 = \\|u\\|^2 + \\|v\\|^2$ for $u = ${V(u)}$ and $v = ${V(v2)}$.`, y2, `$\\|u + v\\|^2 = \\|u\\|^2 + 2u \\cdot v + \\|v\\|^2$, and here $u \\cdot v = ${dot(u, v2)}$.${y2 ? ' Pythagoras holds exactly when the cross term vanishes.' : ''}`, 'pyth', {}),
      S(`$\\|u + v\\| = \\|u\\| + \\|v\\|$ for $u = ${V(u)}$ and $v = ${V(v3)}$.`, y3, y3 ? 'Same direction: the equality case of the triangle inequality.' : `$v$ points the opposite way, so $u + v$ is shorter than $u$ alone would suggest: $\\|u + v\\| = ${Math.abs(k) - 1}\\|u\\|$.`, 'tri-eq', {}),
      S(`$\\|v\\| = |v_1| + |v_2| + |v_3|$ for $v = ${V(n4)}$.`, y4, y4 ? 'True here only because two entries are zero.' : 'There is one square root around the whole sum of squares. Adding absolute values measures a walk along the axes, which is longer.', 'norm1', {}),
      S(`$(u \\cdot v)\\,w = u\\,(v \\cdot w)$ for $u = ${V(u)}$, $v = ${V(e)}$ and $w = ${V(w)}$.`, false, 'The left side is a multiple of $w$ and the right side a multiple of $u$. The dot product is not an associative product.', 'assoc', {}),
      S('If $u \\cdot v = 0$, then $u$ or $v$ is the zero vector.', false, 'Any perpendicular pair has dot product zero. Numbers have no such pairs, which is why this feels true.', 'fact', 'dot-zero'),
      S('The zero vector is orthogonal to every vector.', true, '$0 \\cdot v = 0$ always, and orthogonal is defined as dot product zero.', 'fact', 'zero-orth'),
      S(`Replacing $u$ by $${Math.abs(k)}u$ leaves its cosine similarity with every $v$ unchanged.`, true, 'The factor appears in $u \\cdot v$ and in $\\|u\\|$, and cancels. Cosine similarity ignores length on purpose.', 'fact', 'cos-scale'),
      S(`Replacing $u$ by $-${Math.abs(k)}u$ leaves its cosine similarity with every $v$ unchanged.`, false, 'A negative factor reverses the direction: the cosine changes sign.', 'fact', 'cos-neg'),
    ]);
  }],
  [1650, 80, (r) => {
    const u = full(r, 2, 7), kind = int(r, 0, 2), a = int(r, 2, 12), b = int(r, 2, 12), w = full(r, 2, 6), x = full(r, 2, 4), [nu, nv, nw] = pick(r, [['u', 'v', 'w'], ['a', 'b', 'c'], ['p', 'q', 'r'], ['n', 'x', 'y'], ['w', 'u', 'v']]);
    const rn = (t) => (typeof t === 'string' ? t.replace(/(?<![a-zA-Z\\])[uvw](?![a-zA-Z])/g, (m) => ({ u: nu, v: nv, w: nw })[m]) : Array.isArray(t) ? t.map(rn) : t);
    if (kind === 0) { const p = [-u[1], u[0]], v = add(x, p); return Fl(r, ...rn([`Let $u = ${V(u)}$. If $u \\cdot v = u \\cdot w$, then $v = w$.`, ['Subtract: $u \\cdot v - u \\cdot w = 0$.', 'The dot product is linear in each slot, so $u \\cdot (v - w) = 0$.', '$u$ is not the zero vector, so $v - w$ must be the zero vector.', 'Therefore $v = w$.'], 2, [`A dot product can vanish with neither factor zero: take $v - w = ${V(p)}$, perpendicular to $u$.`, 'The dot product is linear only in its first slot, so the difference cannot be taken inside the second one.', 'Subtracting two dot products is not allowed.'], [`Line 3 treats the dot product like a product of numbers. $u \\cdot (v - w) = 0$ only says $v - w$ is perpendicular to $u$`, `For example $v = ${V(v)}$ and $w = ${V(x)}$ have $u \\cdot v = u \\cdot w = ${dot(u, x)}$`, 'You cannot cancel a vector from a dot product']]), { data: { kind, u, v, w: x } }); }
    if (kind === 1) { const d = dot(u, w); if (!d) return null; return Fl(r, `For $u = ${V(u)}$ and $v = ${V(w)}$, $\\|u + v\\|^2 = ${sq(u) + sq(w)}$.`, ['$\\|u + v\\|^2 = (u + v) \\cdot (u + v)$.', 'Expand: $(u + v) \\cdot (u + v) = u \\cdot u + v \\cdot v$.', `$u \\cdot u = ${sq(u)}$ and $v \\cdot v = ${sq(w)}$.`, `So $\\|u + v\\|^2 = ${sq(u)} + ${sq(w)} = ${sq(u) + sq(w)}$.`], 1, [`The expansion has a cross term $2u \\cdot v$, which is $${2 * d}$ here.`, 'A squared length is not a dot product, because a dot product needs two different vectors.', '$u \\cdot u$ is the length, not its square.'], [`$(u + v) \\cdot (u + v) = u \\cdot u + 2u \\cdot v + v \\cdot v$, and $u \\cdot v = ${d}$`, `The true value is $${sq(u) + sq(w) + 2 * d}$`, 'Dropping the cross term is Pythagoras, which needs $u \\cdot v = 0$'], { data: { kind, u, v: w } }); }
    return Fl(r, ...rn([`If $u$ is orthogonal to $v$ and to $w$, then $u$ is orthogonal to $${a}v + ${b}w$.`, [`$u \\cdot (${a}v + ${b}w) = u \\cdot (${a}v) + u \\cdot (${b}w)$, since the dot product splits over sums.`, `$= ${a}(u \\cdot v) + ${b}(u \\cdot w)$, since scalars come out.`, `$= ${a} \\cdot 0 + ${b} \\cdot 0 = 0$, by the two assumptions.`, 'A zero dot product is the definition of orthogonal.'], -1, ['Scalars cannot be taken out of a dot product.', 'Orthogonal to each does not give orthogonal to the sum.', 'The proof needs the lengths of $v$ and $w$.'], ['Every line holds', 'Linearity of the dot product carries orthogonality from two vectors to every combination of them, which is why "orthogonal to a subspace" makes sense later']]), { data: { kind, a, b } });
  }],
  [1800, 90, (r) => {
    const a = int(r, 2, 15), b = int(r, 2, 15), [x, y] = pick(r, NAMES), s = pick(r, ['+', '-']), n = (t) => `\\|${t}\\|`;
    return Or(`$\\|${a}${x} ${s} ${b}${y}\\| \\le ${a}${n(x)} + ${b}${n(y)}$ for all vectors $${x}$ and $${y}$.`, [`Start by squaring: $\\|${a}${x} ${s} ${b}${y}\\|^2 = ${a * a}${n(x)}^2 ${s} ${2 * a * b}\\,${x} \\cdot ${y} + ${b * b}${n(y)}^2$.`, `Only the middle term depends on the angle. By Cauchy-Schwarz, $${s === '-' ? '-' : ''}${x} \\cdot ${y} \\le ${n(x)}${n(y)}$.`, `So the square is at most $${a * a}${n(x)}^2 + ${2 * a * b}${n(x)}${n(y)} + ${b * b}${n(y)}^2$.`, `That bound is the perfect square $(${a}${n(x)} + ${b}${n(y)})^2$.`, 'Neither side is negative, so the square roots keep the same order.'],
      ['Lengths have no algebra of their own, so square to get a dot product, which does', 'Cauchy-Schwarz is the only inequality used: it replaces the angle-dependent term by its worst case', 'The triangle inequality is Cauchy-Schwarz seen from the side of the triangle'], { data: { a, b, s } });
  }],
];

// ---------- Chapter 5
const I2 = [[1, 0], [0, 1]], same2 = (A, B) => String(A) === String(B);
const special = (r) => { const k = nonzero(r, -3, 3), a = int(r, 2, 4); return pick(r, [[[0, -1], [1, 0]], [[0, 1], [-1, 0]], [[-1, 0], [0, -1]], [[0, 1], [1, 0]], [[1, 0], [0, -1]], [[-1, 0], [0, 1]], [[0, -1], [-1, 0]], [[1, k], [0, 1]], [[1, 0], [k, 1]], [[1, k], [0, -1]], [[-1, 0], [k, 1]], [[a, 0], [0, 1]], [[1, 0], [0, 0]], [[1, k], [0, 0]], [[a, a * a - 1], [-1, -a]], [[a, 0], [0, a]], [[1, k], [k, k * k]]]); };
const machines = [
  [1400, 70, (r) => {
    const A = r() < 0.6 ? special(r) : [vec(r, 2, 3), vec(r, 2, 3)], d = det(A), [[a, b], [c, e]] = A, G = mul(T(A), A), A2 = mul(A, A), yes = r() < 0.5, wrongArea = Math.abs(a * e) + Math.abs(b * c) + (Math.abs(a * e) + Math.abs(b * c) === Math.abs(d) ? 1 : 0), p = { A };
    if (!A.flat().some((x) => x)) return null;
    return tick(r, `Let $A = ${M(A)}$, acting on the plane. Which of these are true?`, [
      S(`$A$ sends $(1, 0)$ to $${V(yes || b === c ? [a, c] : [a, b])}$.`, yes || b === c, `The first column is where $(1, 0)$ lands: $${V([a, c])}$. ${yes || b === c ? '' : 'The first row is not an image of anything.'}`, 'e1img', { A, x: yes || b === c ? [a, c] : [a, b] }),
      S('$A$ leaves the area of every shape unchanged.', Math.abs(d) === 1, `Areas are multiplied by $|\\det A| = ${Math.abs(d)}$.`, 'area1', p),
      S('$A$ reverses orientation: an anticlockwise loop comes out clockwise.', d < 0, `$\\det A = ${d}$. Its sign says whether the image of the unit square is flipped over.`, 'flip', p),
      S('$A$ sends two different points to the same point.', d === 0, d ? `$\\det A = ${d} \\ne 0$, so the columns point in different directions and nothing is lost.` : 'The columns are parallel, so the whole plane is squashed onto a line, or a point.', 'collapse', p),
      S('$A$ preserves the length of every vector.', same2(G, I2), `That needs perpendicular columns of length 1. Here the columns have squared lengths $${G[0][0]}$ and $${G[1][1]}$ and dot product $${G[0][1]}$.`, 'iso', p),
      S('Applying $A$ twice returns every point to where it started.', same2(A2, I2), `$A^2 = ${M(A2)}$.`, 'invol', p),
      S('$A$ leaves every point of the $x$-axis where it is.', a === 1 && c === 0, `Points of the $x$-axis are multiples of $(1, 0)$, which goes to the first column $${V([a, c])}$.`, 'fixx', p),
      S(`The unit square goes to a parallelogram of area $${yes ? Math.abs(d) : wrongArea}$.`, yes, `The area is $|ad - bc| = |${a} \\cdot ${P(e)} - ${P(b)} \\cdot ${P(c)}| = ${Math.abs(d)}$.`, 'area', { A, n: yes ? Math.abs(d) : wrongArea }),
    ]);
  }],
  [1550, 70, (r) => {
    const a = int(r, 2, 15), b = int(r, 2, 15), [x, y] = pick(r, NAMES), [Sn, Tn] = pick(r, [['S', 'T'], ['F', 'G'], ['P', 'Q'], ['A', 'B']]), in1 = `${a}${x} + ${b}${y}`;
    return Or(`If $${Sn}$ and $${Tn}$ are linear, then $${Sn}(${Tn}(${in1})) = ${a}${Sn}(${Tn}(${x})) + ${b}${Sn}(${Tn}(${y}))$.`, [`Work from the inside. $${Tn}$ is linear, so $${Tn}(${in1}) = ${a}${Tn}(${x}) + ${b}${Tn}(${y})$.`, `Apply $${Sn}$ to both sides of that: $${Sn}(${Tn}(${in1})) = ${Sn}(${a}${Tn}(${x}) + ${b}${Tn}(${y}))$.`, `The inputs to $${Sn}$ on the right are $${a}$ and $${b}$ times the vectors $${Tn}(${x})$ and $${Tn}(${y})$, so linearity of $${Sn}$ splits it up.`, `That gives $${a}${Sn}(${Tn}(${x})) + ${b}${Sn}(${Tn}(${y}))$, as claimed.`],
      ['Each map is linear separately, so use one promise at a time, inside first', `The composition "first $${Tn}$, then $${Sn}$" respects every combination, so it is linear`, 'A linear map is a matrix, so the composition has a matrix too. That matrix is what the product of two matrices is defined to be'], { data: { a, b } });
  }],
  [1700, 80, (r) => {
    const A = [full(r, 2, 3), full(r, 2, 3)], U = uni(r, 2, 2, 4), u = [U[0][0], U[1][0]], v = [U[0][1], U[1][1]], p = mv(A, u), q = mv(A, v), d = det(A); if (!d || Math.abs(d) > 14 || r() < 0.5 && d > 0) return null;
    const s = pick(r, [1, 1, 2]), u2 = by(s, u), p2 = by(s, p);
    return N(`A linear map sends $${V(u2)}$ to $${V(p2)}$ and $${V(v)}$ to $${V(q)}$. By what factor does it multiply areas? Give a negative answer if it reverses orientation.`, d, [`The parallelogram on the two inputs has signed area $${D([u2[0], -v[0]], [v[1], u2[1]])} = ${det(T([u2, v]))}$`, `Its image is the parallelogram on the two outputs, with signed area $${D([p2[0], -q[0]], [q[1], p2[1]])} = ${det(T([p2, q]))}$`, `A linear map scales every area by the same factor: $\\frac{${det(T([p2, q]))}}{${det(T([u2, v]))}} = ${d}$`, 'That factor is the determinant of the matrix, found here without finding the matrix']);
  }],
  [1800, 100, (r) => {
    const [a, b, c] = pick(r, [[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25], [4, 3, 5], [12, 5, 13]]), k = nonzero(r, -4, 4), y = () => r() < 0.5, y1 = y(), y2 = y(), y3 = y(), y4 = y(), y5 = y(), al = 5 * int(r, 1, 8), be = al + 5 * int(r, 1, 9), th = 10 * int(r, 1, 17);
    const fr = (A) => `\\frac{1}{${c}}${M(A)}`, A1 = y1 ? pick(r, [[[a, -b], [b, a]], [[a, b], [b, -a]]]) : [[a, b], [b, a]], A3 = y3 ? pick(r, [[[0, 1], [1, 0]], [[1, 0], [0, -1]], [[0, -1], [-1, 0]]]) : [[1, k], [0, -1]], A5 = y5 ? [[a, -b], [b, a]] : [[a, b], [b, a]], sc = (A) => A.map((w) => w.map((x) => x / c));
    return tick(r, 'Angles are measured anticlockwise from the $x$-axis, and lines pass through the origin. Which of these are true?', [
      S(`$${fr(A1)}$ preserves the length of every vector.`, y1, y1 ? 'Its columns are perpendicular unit vectors, which is exactly what preserving lengths needs.' : `Both columns have length 1, but they are not perpendicular: their dot product is $\\frac{${2 * a * b}}{${c * c}}$. Unit columns are not enough.`, 'iso', { A: sc(A1) }),
      S(`$${M([[1, k], [0, 1]])}$ preserves ${y2 ? 'every area but not every length' : 'every area, and so every length'}.`, y2, `Its determinant is 1, so areas survive. But a shear tilts $(0, 1)$ to $${V([k, 1])}$, which is longer.`, y2 ? 'area-not-len' : 'iso', { A: [[1, k], [0, 1]] }),
      S(`$${M(A3)}$ undoes itself and preserves the length of every vector.`, y3, y3 ? 'It is a reflection in a line: its own inverse, with perpendicular unit columns.' : `It does square to the identity, but it sends $(0, 1)$ to $${V([k, -1])}$. It is a slanted flip, not a mirror.`, 'invol-iso', { A: A3 }),
      S(`Reflecting in the $${al}^\\circ$ line and then in the $${be}^\\circ$ line is a rotation by $${y4 ? 2 * (be - al) : be - al}^\\circ$.`, y4, `Two flips restore orientation, so the result is a rotation. A point on the first line is fixed by the first flip and then moved through twice the angle between the lines: $2(${be} - ${al}) = ${2 * (be - al)}^\\circ$.`, 'refl-refl', { al, be, by: y4 ? 2 * (be - al) : be - al }),
      S(`$${M(A5)}$ preserves every angle between vectors, but not every length.`, y5, y5 ? `It is ${c} times a rotation: a turn and a uniform stretch.` : 'Its columns have the same length but are not perpendicular, so the right angle between $(1, 0)$ and $(0, 1)$ is lost.', 'conformal', { A: A5 }),
      S(`Rotating by $${th}^\\circ$ and then reflecting in the $x$-axis is a ${y1 ? 'reflection' : 'rotation'}.`, y1, 'A rotation keeps orientation and a reflection reverses it, so the result reverses it: the determinant is $-1$, which no rotation has.', 'rot-refl', { th, says: y1 ? 'reflection' : 'rotation' }),
    ]);
  }],
];

// ---------- Chapter 6
const solutionSets = [
  [1350, 60, (r) => {
    const p = vec(r, 3, 5), d = full(r, 3, 3), q = add(p, d), t = pick(r, [-3, -2, -1, 2, 3, 4]), x = add(p, by(t, d));
    return F(`$${V(p)}$ and $${V(q)}$ both solve $A\\vec x = \\vec b$, for a matrix $A$ and a vector $\\vec b$ that you are not shown. Which point $(${x[0]}, y, z)$ is then certain to be a solution too?`, [['$y$', x[1]], ['$z$', x[2]]], [`The difference $\\vec d = ${V(d)}$ of two solutions satisfies $A\\vec d = \\vec b - \\vec b = \\vec 0$`, `So $A(${V(p)} + t\\vec d) = \\vec b + t\\vec 0 = \\vec b$ for every $t$: the whole line through the two solutions is made of solutions`, `First entry: $${p[0]} ${sg(d[0]).replace(/1$/, '')}${Math.abs(d[0]) === 1 ? '' : ''}t = ${x[0]}$ gives $t = ${t}$`, `The point is $${V(p)} ${sg(t)}${V(d)} = ${V(x)}$`], { data: { p, q } });
  }],
  [1500, 60, (r) => {
    const kind = int(r, 0, 2), row = full(r, 2, 4), m = pick(r, [-3, -2, 2, 3]), e = nonzero(r, -6, 6), A = [row, kind ? by(m, row) : full(r, 2, 4)], b = [e, kind === 1 ? m * e : kind === 2 ? m * e + nonzero(r, -3, 3) : nonzero(r, -6, 6)], d = det(A), p = { A, b }; if (!kind && !d) return null;
    const sing = kind ? 'The columns are parallel, so they reach only a line of right-hand sides.' : 'The columns are not parallel, so they reach everything, once each.';
    return which(r, `Let $A = ${M(A)}$ and $\\vec b = ${V(b)}$.`, [
      S('$A\\vec x = \\vec b$ has no solution.', kind === 2, kind === 2 ? '$\\vec b$ is off the line of the columns.' : kind ? '$\\vec b$ is on the line of the columns. $\\det A = 0$ alone never says "no solution": look at $\\vec b$.' : `$\\det A = ${d} \\ne 0$.`, 'parallel', p),
      S('$A\\vec x = \\vec b$ has infinitely many solutions.', kind === 1, kind === 1 ? '$\\vec b$ is on the line of the parallel columns, and $A\\vec x = \\vec 0$ has non-zero solutions to add.' : kind ? 'There is not even one.' : `$\\det A = ${d} \\ne 0$ gives exactly one.`, 'many', p),
      S('$A\\vec x = \\vec 0$ has a solution other than $\\vec x = \\vec 0$.', kind > 0, `That happens exactly when $A$ is singular, and $\\det A = ${d}$.`, 'col-on0', p),
      S('$A\\vec x = \\vec c$ has exactly one solution for every $\\vec c$.', !kind, sing, 'col-any', p),
      S('For some $\\vec c$, $A\\vec x = \\vec c$ has no solution.', kind > 0, sing, 'some-none', p),
      S('For some $\\vec c$, $A\\vec x = \\vec c$ has exactly two solutions.', false, 'Two solutions bring the whole line through them. The count is 0, 1 or infinity for every linear system.', 'fact', 'exactly-two'),
    ], { want: r() < 0.6 });
  }],
  [1600, 70, (r) => {
    const m = int(r, 2, 99), [x, y] = pick(r, SOLUTIONS), An = pick(r, ['A', 'B', 'M', 'C']);
    return Or(`If $${An}${x} = \\vec b$ and $${An}${y} = \\vec b$, then $${m}${x} - ${m - 1}${y}$ also solves $${An}\\vec x = \\vec b$.`, [`Multiplying by $${An}$ is linear, so $${An}(${m}${x} - ${m - 1}${y}) = ${m}${An}${x} - ${m - 1}${An}${y}$.`, `Both products on the right are $\\vec b$, so this equals $${m}\\vec b - ${m - 1}\\vec b$.`, `The two weights add up to 1, so that is exactly $\\vec b$.`, `The same works for any weights $t$ and $1 - t$, so there is a solution for every $t$: infinitely many, never just two.`],
      ['Push the matrix through the combination first: that is all linearity is', `The weights $${m}$ and $-${m - 1}$ sum to 1, which is what keeps the right-hand side at $\\vec b$`, `As a picture, $t${x} + (1 - t)${y}$ runs along the whole line through $${x}$ and $${y}$`], { data: { m } });
  }],
  [1750, 80, (r) => {
    const kind = int(r, 0, 2), a = int(r, 2, 40), c0 = nonzero(r, -40, 40), c = kind === 1 ? 1 - a : c0, [x, y] = pick(r, SOLUTIONS), rhs = kind === 2 ? '\\vec 0' : '\\vec b', sum = a + c; if (kind !== 1 && (sum === 1 || sum === 0)) return null;
    const e = `${a}${x} ${sg(c).replace(/ 1$/, ' ')}${y}`.replace('  ', ' '), lines = [`Multiplying by $A$ is linear, so $A(${e}) = ${a}A${x} ${sg(c).replace(/ 1$/, ' ')}A${y}$.`, `Both $A${x}$ and $A${y}$ equal $${rhs}$, so this is $${a}${rhs} ${sg(c).replace(/ 1$/, ' ')}${rhs}$.`, `That adds up to $${rhs}$.`, `So $${e}$ is a solution.`];
    return Fl(r, `If $${x}$ and $${y}$ both solve $A\\vec x = ${rhs}$, then so does $${e}$.`, lines, kind ? -1 : 2, kind ? ['Linearity does not apply to solutions.', 'The weights must both be positive.', 'A sum of solutions is never a solution.'] : [`It adds up to $${sum}\\vec b$, which is $\\vec b$ only if the weights sum to 1 (or $\\vec b = \\vec 0$).`, 'Multiplying by $A$ can be split over a sum, but the two weights cannot be taken out in front of it.', `$A${y}$ need not equal $\\vec b$.`],
      kind === 0 ? [`$${a}\\vec b ${sg(c)}\\vec b = ${sum}\\vec b$, not $\\vec b$`, 'Combinations of solutions are solutions only when the weights add up to 1', 'The exception is $\\vec b = \\vec 0$: solutions of $A\\vec x = \\vec 0$ are closed under every combination, which is why they form a subspace and these do not'] : kind === 1 ? ['Every line holds', `The weights $${a}$ and $${c}$ add up to 1, so the right-hand side stays $\\vec b$`] : ['Every line holds', 'With $\\vec 0$ on the right, any weights work: $a\\vec 0 + c\\vec 0 = \\vec 0$. Solutions of a homogeneous system form a subspace'], { data: { kind, a, c } });
  }],
  [1850, 110, (r) => {
    const p = vec(r, 3, 4), d1 = full(r, 3, 3), d2 = full(r, 3, 3), s = pick(r, [-2, -1, 2, 3]), t = pick(r, [-2, -1, 1, 2]), dd = d1[0] * d2[1] - d1[1] * d2[0], x = add(add(p, by(s, d1)), by(t, d2)); if (!dd || Math.abs(dd) > 9 || rankOf([d1, d2]) < 2) return null;
    const q = add(p, d1), w = add(p, d2);
    return F(`$A$ is a non-zero $3 \\times 3$ matrix, and $P = ${V(p)}$, $Q = ${V(q)}$ and $R = ${V(w)}$ all solve $A\\vec x = \\vec b$. What is the rank of $A$, and for which $z$ is $(${x[0]}, ${x[1]}, z)$ certain to be a solution?`, [['rank', 1], ['$z$', x[2]]], [`$Q - P = ${V(d1)}$ and $R - P = ${V(d2)}$ both solve $A\\vec x = \\vec 0$, and they are not parallel`, 'So $A$ kills a whole plane. A $3 \\times 3$ matrix that kills a plane and is not zero has rank 1', `Every $P + s(Q - P) + t(R - P)$ is a solution. Match the first two entries: $s = ${s}$, $t = ${t}$`, `Third entry: $${p[2]} ${sg(s * d1[2])} ${sg(t * d2[2])} = ${x[2]}$`], { data: { p, q, w } });
  }],
];

// ---------- Chapter 7
const OUT = ['No solution', 'Exactly one solution', 'Infinitely many solutions, with one free variable', 'Infinitely many solutions, with two free variables'];
const echelon = [
  [1250, 50, (r) => {
    const n = pick(r, [3, 3, 4]), piv = sample(r, [...Array(n).keys()], pick(r, n === 3 ? [3, 2, 2, 1] : [3, 2, 2])).sort((a, b) => a - b), bad = piv.length < 3 && r() < 0.4;
    const rows = [0, 1, 2].map((i) => (i < piv.length ? [...Array.from({ length: n }, (_, j) => (j < piv[i] ? 0 : j === piv[i] ? nonzero(r, -4, 4) : int(r, -4, 4))), int(r, -6, 6)] : [...Array(n).fill(0), bad && i === piv.length ? nonzero(r, -5, 5) : 0]));
    const free = n - piv.length, ans = bad ? 0 : free === 0 ? 1 : free === 1 ? 2 : 3; if (free > 2) return null;
    return K(r, `Elimination has brought an augmented matrix to the form shown. Its last column is the right-hand side, and the other ${n} columns belong to the unknowns. What does the system have?`, OUT[ans], OUT.filter((_, i) => i !== ans), [`Pivots sit in column${piv.length > 1 ? 's' : ''} ${piv.map((x) => x + 1).join(', ')}: ${piv.length} pivot${piv.length > 1 ? 's' : ''} for ${n} unknowns`, bad ? `Row ${piv.length + 1} reads $0 = ${rows[piv.length][n]}$, which nothing satisfies. Always read the right-hand side of a zero row first` : piv.length < 3 ? 'Each zero row reads $0 = 0$: no contradiction, and no information' : 'No row is all zeros on the left, so there is no contradiction', bad ? 'So there is no solution, whatever the other rows say' : free ? `The ${free === 1 ? 'column' : 'columns'} without a pivot ${free === 1 ? 'gives a free variable' : 'give free variables'}: ${n} - ${piv.length} = ${free}` : 'Every column has a pivot, so back-substitution gives exactly one answer'], { show: { matrix: rows } });
  }],
  [1450, 70, (r) => {
    const A = grid(r, 3, 3, 4), [i, j] = pick(r, [[0, 1], [0, 2], [1, 0], [1, 2], [2, 0], [2, 1]]), l = nonzero(r, -4, 4), B = A.map((w, k) => (k === i ? add(w, by(l, A[j])) : w)), k3 = 3 - i - j; if (par(A[j], A[k3]) || A.some((w) => !sq(w)) || A.flat().filter((x) => !x).length > 2) return null;
    return F(`$B = EA$, where $E$ is the identity matrix with one off-diagonal entry changed. $A = ${M(A)}$ and $B = ${M(B)}$. Give the row and column of that entry, and its value.`, [['row', i + 1], ['column', j + 1], ['value', l]], [`Only row ${i + 1} has changed, so the entry is in row ${i + 1} of $E$`, `Row ${i + 1} of $B$ minus row ${i + 1} of $A$ is $${V(by(l, A[j]))}$, which is $${l}$ times row ${j + 1} of $A$`, `Multiplying on the left by $E$ acts on rows: its entry in row ${i + 1}, column ${j + 1} says how much of row ${j + 1} to add to row ${i + 1}`, `So that entry is $${l}$. To undo the step, use $${-l}$ in the same place`], { data: { A, B } });
  }],
  [1600, 90, (r) => {
    const k = pick(r, [-3, -2, 2, 3, 5]), c = nonzero(r, -6, 6), y = () => r() < 0.5, y1 = y(), y2 = y(), y3 = y(), y4 = y(), y5 = y(), b = nonzero(r, -4, 4), d = nonzero(r, -4, 4), cc = nonzero(r, -4, 4), a = y2 ? 0 : nonzero(r, -3, 3), A = [[a, b], [cc, d]], l = int(r, 2, 6), piv2 = a ? `\\frac{${a * d - b * cc}}{${a}}` : '';
    return tick(r, 'Which of these are true?', [
      S(`A row $(0 \\ \\ 0 \\ \\ 0 \\mid ${y1 ? c : 0})$ in an eliminated augmented matrix shows that the system has no solution.`, y1, y1 ? `It reads $0 = ${c}$.` : 'It reads $0 = 0$: true, and empty. It signals a free variable or a redundant equation, not a contradiction.', 'zero-row', { c: y1 ? c : 0 }),
      S(`Elimination on $${M(A)}$ cannot start without a row exchange.`, y2, y2 ? 'The first pivot position holds 0, with a non-zero entry below it. Swap, and carry on: nothing is wrong with the matrix.' : `The first pivot is $${a}$, which is not zero.`, 'needs-swap', { A }),
      S(`Multiplying one equation of a system by $${k}$ changes the plane that the equation describes.`, false, 'The same points satisfy it before and after. That is why scaling by a non-zero number is a legal move.', 'fact', 'scale-plane'),
      S('Multiplying an equation by 0 is a legal row operation, since it keeps every solution.', false, 'It keeps the solutions but lets new ones in: the equation becomes $0 = 0$. A legal move must be undoable.', 'fact', 'times-zero'),
      S(`The elementary matrix that subtracts $${l}$ times row 1 from row 3 is undone by the one that ${y3 ? 'adds' : 'subtracts'} $${y3 ? l : `\\frac{1}{${l}}`}$ times row 1 ${y3 ? 'to' : 'from'} row 3.`, y3, `Put back what was taken: add $${l}$ times row 1. The inverse has $+${l}$ where the original has $-${l}$.`, 'e-inv', { l, m: y3 ? l : -1 / l }),
      S(`Every way of row-reducing a given matrix ends at the same ${y4 ? 'reduced row echelon form' : 'upper triangular matrix'}.`, y4, y4 ? 'The reduced form is unique: pivot columns and the entries of the others are fixed by the dependencies among the columns.' : 'Scale a row and the triangle changes. Only the fully reduced form is unique.', 'fact', y4 ? 'rref-unique' : 'u-unique'),
      S(`Row operations never change the ${y5 ? 'solutions of $A\\vec x = \\vec 0$' : 'span of the columns'}.`, y5, y5 ? 'Each operation is reversible and keeps every solution.' : 'Rows are mixed, so each column changes. $\\begin{bmatrix}1 \\\\ 1\\end{bmatrix}$ becomes $\\begin{bmatrix}1 \\\\ 0\\end{bmatrix}$ after one step, and they span different lines.', 'fact', y5 ? 'rowops-null' : 'rowops-col'),
      ...(a ? [S(`With no exchanges, the pivots of $${M(A)}$ are $${a}$ and $${y5 ? piv2 : d}$.`, y5, `The multiplier is $\\frac{${cc}}{${a}}$, and the second pivot is $${d} - \\frac{${cc}}{${a}} \\cdot ${P(b)} = ${piv2}$. It is the corner entry only when nothing is subtracted from it.`, 'pivots2', { A, says: y5 ? (a * d - b * cc) / a : d })] : []),
    ]);
  }],
  [1850, 120, (r) => {
    const c = int(r, 2, 9), y0 = int(r, 1, 9), b = int(r, 2, 20), k = pick(r, [5, 6, 7]), a = c * y0; if (b === y0) return null;
    return F(`A machine keeps 3 significant digits after every operation. It solves $10^{-${k}}x + ${c}y = ${a}$, $x + y = ${b}$ by elimination. What $x$ does it report if it uses the tiny number as its first pivot, and what $x$ if it swaps the rows first?`, [['tiny pivot', 0], ['rows swapped', b - y0]], [`Tiny pivot: the multiplier is $10^{${k}}$. Row 2 becomes $(1 - ${c} \\cdot 10^{${k}})y = ${b} - ${a} \\cdot 10^{${k}}$, and at 3 digits the $1$ and the $${b}$ vanish: $y = ${y0}$`, `Back-substitute: $10^{-${k}}x = ${a} - ${c} \\cdot ${y0} = 0$, so $x = 0$. The small error in $y$ was multiplied by $10^{${k}}$`, `Swapped: the multiplier is $10^{-${k}}$. Row 2 becomes $(${c} - 10^{-${k}})y = ${a} - ${b} \\cdot 10^{-${k}}$, which rounds to $${c}y = ${a}$, so $y = ${y0}$`, `Then $x = ${b} - ${y0} = ${b - y0}$, right to 3 digits. The true answer is $x \\approx ${b - y0}$`, 'A small pivot means a huge multiplier, which swamps the other row. Partial pivoting picks the largest entry in the column to avoid it'], { data: { c, a, b, k } });
  }],
];

// ---------- Chapter 8
const mT = '^{\\mathsf T}', eqM = (A, B) => A.every((w, i) => w.every((x, j) => Math.abs(x - B[i][j]) < 1e-9)), addM = (A, B, t = 1) => A.map((w, i) => w.map((x, j) => x + t * B[i][j])), LETTERS = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'K', 'M', 'N', 'P', 'Q', 'R', 'S', 'W'];
const shapeOf = (ds) => { let [m, n] = ds[0]; for (const [p, q] of ds.slice(1)) { if (n !== p) return null; n = q; } return [m, n]; };
const matrixAlgebra = [
  [1250, 60, (r) => {
    const [a, b, c] = sample(r, [2, 3, 4, 5], 3), dims = { A: [a, b], B: [b, c], C: r() < 0.7 ? [c, a] : [c, pick(r, [2, 3, 4, 5])] }, words = sample(r, ['AB', 'BA', 'BC', 'CA', 'AC', 'ABC', 'CAB', 'BCA', 'CB'], 4), sz = (d) => `${d[0]} \\times ${d[1]}`;
    const st = words.map((w) => { const ds = [...w].map((x) => dims[x]), t = shapeOf(ds), chain = ds.map((d) => `(${sz(d)})`).join(''), yes = r() < 0.5, lie = t ? pick(r, [null, [ds[0][1], ds.at(-1)[0]], [t[1], t[0]]]) : [ds[0][0], ds.at(-1)[1]], says = yes ? t : lie; if (!yes && String(says) === String(t)) return null;
      return S(says ? `$${w}$ is $${sz(says)}$.` : `$${w}$ is not defined.`, yes, `The sizes in order are $${chain}$. ${t ? `Each inner pair matches, and the outer numbers give $${sz(t)}$.` : 'An inner pair does not match: the columns of one factor must equal the rows of the next.'}`, 'shape', { ds, says }); });
    if (st.some((x) => !x)) return null;
    return tick(r, `$A$ is $${sz(dims.A)}$, $B$ is $${sz(dims.B)}$ and $C$ is $${sz(dims.C)}$. Which of these are true?`, st, { lead: ['A product is a composition: the output of the right-hand factor must fit the input of the one on its left'] });
  }],
  [1450, 60, (r) => {
    const [p, q, s] = sample(r, LETTERS, 3), i = (x) => `${x}^{-1}`;
    return Or(`If $${p}$, $${q}$ and $${s}$ are invertible matrices of the same size, then $(${p}${q}${s})^{-1} = ${i(s)}${i(q)}${i(p)}$.`, [`Test the candidate by multiplying: $(${p}${q}${s})(${i(s)}${i(q)}${i(p)})$.`, `By associativity the innermost pair can go first: $${s}${i(s)} = I$, which leaves $${p}${q}\\,${i(q)}${i(p)}$.`, `Now $${q}${i(q)} = I$ drops out, which leaves $${p}${i(p)}$.`, 'That last pair is $I$ as well, so the whole product is $I$.', 'For square matrices a one-sided inverse is the inverse, so the candidate is the inverse of the product.'],
      ['Nobody can guess an inverse by solving; propose one and check that the product is $I$', 'The order must reverse so that each matrix meets its own inverse in the middle', `The other order, $${i(p)}${i(q)}${i(s)}$, leaves $${s}$ next to $${i(p)}$, and nothing cancels`], { data: { p, q, s } });
  }],
  [1550, 90, (r) => {
    const A = [vec(r, 2, 3), vec(r, 2, 3)], x = nonzero(r, -2, 2), y = int(r, -2, 2), B = r() < 0.45 ? addM(A.map((w) => w.map((t) => t * x)), eye(2), y) : [vec(r, 2, 3), vec(r, 2, 3)], AB = mul(A, B), BA = mul(B, A), com = eqM(AB, BA), S2 = addM(A, B), D2 = addM(A, B, -1), A2 = mul(A, A), B2 = mul(B, B), p = { A, B }, inv = det(A) && det(B);
    if (!A.flat().some((t) => t) || eqM(B, eye(2)) || !B.flat().some((t) => t) || eqM(A, B)) return null; const show = com ? 'Here $AB = BA$, so the usual algebra goes through.' : `Here $AB = ${M(AB)}$ but $BA = ${M(BA)}$.`;
    return tick(r, `Let $A = ${M(A)}$ and $B = ${M(B)}$. Which of these are true?`, [
      S('$(A + B)^2 = A^2 + 2AB + B^2$.', eqM(mul(S2, S2), addM(addM(A2, AB, 2), B2)), `The honest expansion is $A^2 + AB + BA + B^2$. ${show}`, 'sq-sum', p),
      S('$(A + B)(A - B) = A^2 - B^2$.', eqM(mul(S2, D2), addM(A2, B2, -1)), `The honest expansion is $A^2 - AB + BA - B^2$. ${show}`, 'diff-sq', p),
      S('$(AB)^2 = A^2B^2$.', eqM(mul(AB, AB), mul(A2, B2)), `$(AB)^2 = ABAB$, and turning that into $AABB$ needs the middle pair to swap. ${show}`, 'prod-sq', p),
      S('$AB = BA$.', com, show, 'comm', p),
      S(`$A(${x + 3}I) = (${x + 3}I)A$.`, true, 'A multiple of the identity scales every vector, before or after $A$ acts. It commutes with every matrix.', 'scal', { A, k: x + 3 }),
      ...(inv ? [S('$(AB)^{-1} = A^{-1}B^{-1}$.', eqM(mul(inverse(B), inverse(A)), mul(inverse(A), inverse(B))), `Undo the last step first: $(AB)^{-1} = B^{-1}A^{-1}$. That equals $A^{-1}B^{-1}$ only if they commute. ${show}`, 'inv-wrong', p), S('$(AB)^{-1} = B^{-1}A^{-1}$.', true, 'Always, when both inverses exist: undo the last step first.', 'inv-right', p)] : [S('$AB$ is invertible.', false, `$\\det A = ${det(A)}$ and $\\det B = ${det(B)}$. A product is invertible only when every factor is.`, 'prod-inv', p)]),
    ]);
  }],
  [1650, 80, (r) => {
    const kind = int(r, 0, 2), row = full(r, 2, 6), k = pick(r, [-5, -4, -3, -2, 2, 3, 4, 5]), A = kind ? [vec(r, 2, 6), vec(r, 2, 6)] : [row, by(k, row)], n = [row[1], -row[0]], d = det(A); if (kind && (!d || A[0][1] === 0 && A[1][0] === 0)) return null;
    if (kind === 0) return Fl(r, `Let $A = ${M(A)}$. If $AB = AC$, then $B = C$.`, ['Subtract: $AB - AC = 0$.', 'Factor out $A$ on the left: $A(B - C) = 0$.', '$A$ is not the zero matrix, so $B - C = 0$.', 'Therefore $B = C$.'], 2, [`A non-zero matrix can still kill non-zero vectors. This $A$ sends $${V(n)}$ to zero.`, 'A matrix can be factored out of a sum of matrices, but never out of a difference such as this one.', '$AB - AC$ need not be zero.'], ['Line 3 treats matrices like numbers, where a product is zero only if a factor is', `$A$ is singular: row 2 is $${k}$ times row 1. With $B - C = \\begin{bmatrix}${n[0]} & 0 \\\\ ${n[1]} & 0\\end{bmatrix}$, $A(B - C) = 0$ and $B \\ne C$`, 'Cancelling $A$ means multiplying by $A^{-1}$, so it is allowed exactly when $A$ is invertible'], { data: { kind, A } });
    if (kind === 1) return Fl(r, `Let $A = ${M(A)}$. If $AB = AC$, then $B = C$.`, ['Subtract and factor out $A$ on the left: $A(B - C) = 0$.', `$\\det A = ${d}$, which is not zero, so $A^{-1}$ exists.`, 'Multiply both sides on the left by $A^{-1}$: $A^{-1}A(B - C) = A^{-1}0$.', 'The left side is $B - C$ and the right side is $0$, so $B = C$.'], -1, ['A matrix can never be cancelled.', 'The inverse must multiply on the right.', '$A^{-1}0$ need not be zero.'], ['Every line holds', 'Cancelling means multiplying by the inverse, on the same side of both products', 'For a singular $A$ the claim is false'], { data: { kind, A } });
    return Fl(r, `Let $A = ${M(A)}$. If $AB = CA$, then $B = C$.`, [`$\\det A = ${d}$, which is not zero, so $A^{-1}$ exists.`, 'Multiply both sides on the left by $A^{-1}$: $A^{-1}AB = A^{-1}CA$.', 'On the left that leaves $B$. On the right $A^{-1}$ and $A$ cancel, leaving $C$.', 'Therefore $B = C$.'], 2, ['$A^{-1}CA$ is not $C$: the two cannot meet, because $C$ stands between them and matrices do not commute.', 'The inverse of $A$ does not exist.', 'Multiplying both sides of an equation by the same matrix is only allowed when it commutes with both sides.'], ['$A^{-1}$ and $A$ cancel only when they are next to each other', '$AB = CA$ says $B = A^{-1}CA$: the same map as $C$ described in another basis, usually a different matrix', 'Left and right are different sides. Keep every factor on the side it was put'], { data: { kind, A } });
  }],
  [1900, 110, (r) => {
    const groups = pick(r, [[2, 1, 1], [2, 2], [3, 1], [2, 2, 1], [3, 2], [3, 1, 1], [2, 1, 1, 1], [3, 2, 1], [2, 2, 2], [4, 1, 1], [3, 3], [4, 2], [2, 2, 1, 1], [3, 2, 2], [4, 2, 1], [3, 3, 1]]), vals = sample(r, [-3, -2, -1, 0, 1, 2, 3, 4, 5, 6, 7, 8, 9], groups.length), d = shuffle(r, groups.flatMap((m, i) => Array(m).fill(vals[i]))), n = d.length, ans = groups.reduce((t, m) => t + m * m, 0);
    return N(`$D$ is the diagonal matrix with diagonal entries $${d.join(', ')}$, in that order. The $${n} \\times ${n}$ matrices $X$ with $XD = DX$ form a vector space. What is its dimension?`, ans, ['Compare entries. Entry $(i, j)$ of $XD$ is $x_{ij}d_j$, because $D$ on the right scales columns. Entry $(i, j)$ of $DX$ is $d_ix_{ij}$, because $D$ on the left scales rows', 'So $x_{ij}(d_i - d_j) = 0$: the entry is free where $d_i = d_j$ and must be zero elsewhere', `The values repeat ${groups.join(', ')} times, and a value that appears $m$ times allows $m^2$ free entries`, `$${groups.map((m) => `${m}^2`).join(' + ')} = ${ans}$`, 'With all entries different only diagonal matrices commute with $D$; with all equal, $D = cI$ and everything does'], { data: { d } });
  }],
];

// ---------- Chapter 9
const luInsight = [
  [1300, 50, (r) => {
    const ks = [0, 1, 2].map(() => [r() < 0.5, int(r, 2, 7)]), where = [[2, 1], [3, 1], [3, 2]], l = ks.map(([sub2, k]) => (sub2 ? k : -k));
    return F(`Elimination on a $3 \\times 3$ matrix $A$ took three steps, in this order: ${ks.map(([sub2, k], i) => (sub2 ? `subtract ${k} times row ${where[i][1]} from row ${where[i][0]}` : `add ${k} times row ${where[i][1]} to row ${where[i][0]}`)).join('; ')}. No rows were exchanged. In $A = LU$, find $\\ell_{21}$, $\\ell_{31}$ and $\\ell_{32}$.`, [['$\\ell_{21}$', l[0]], ['$\\ell_{31}$', l[1]], ['$\\ell_{32}$', l[2]]],
      ['$L$ records the multiple of the pivot row that was subtracted at each step, in the position it cleared', 'Subtracting $k$ times a row puts $+k$ into $L$. Adding $k$ times a row is subtracting $-k$ times it, so it puts $-k$', `So $\\ell_{21} = ${l[0]}$, $\\ell_{31} = ${l[1]}$, $\\ell_{32} = ${l[2]}$`, 'The matrices that carry out the steps have the opposite signs. $L$ is the product of their inverses, which is why no sign changes and no arithmetic are needed'], { data: { l } });
  }],
  [1500, 70, (r) => {
    const u = full(r, 4, 4), order = shuffle(r, [1, 2, 3, 4]), seen = new Set(); let cycles = 0; if (String(order) === '1,2,3,4' || u.filter((x) => Math.abs(x) === 1).length > 2) return null;
    for (let i = 1; i <= 4; i++) if (!seen.has(i)) { cycles++; for (let j = i; !seen.has(j); j = order[j - 1]) seen.add(j); }
    const sign = (4 - cycles) % 2 ? -1 : 1, prod = u.reduce((a, b) => a * b, 1);
    return N(`$PA = LU$, where $L$ has 1s on its diagonal, $U$ has diagonal entries $${u.join(', ')}$, and $P$ rearranges the rows of $A$ into the order ${order.join(', ')} (row ${order[0]} of $A$ comes first). Find $\\det A$.`, sign * prod, ['$\\det L = 1$, and $\\det U$ is the product of its diagonal, the pivots', `$\\det U = ${u.map(P).join(' \\cdot ')} = ${prod}$`, `The order ${order.join(', ')} can be reached by ${4 - cycles} exchange${4 - cycles === 1 ? '' : 's'} of two rows, and each exchange flips the sign: $\\det P = ${sign}$`, `$\\det P \\det A = \\det L \\det U$, so $\\det A = ${sign * prod}$`], { data: { u, order } });
  }],
  [1650, 90, (r) => {
    const y = () => r() < 0.5, y1 = y(), y2 = y(), y3 = y(), y4 = y(), a = nonzero(r, -4, 4), b = nonzero(r, -4, 4), c = nonzero(r, -4, 4), d = nonzero(r, -4, 4), k = pick(r, [-3, -2, 2, 3]), A1 = [[y1 ? a : 0, b], [c, d]], A2 = [[a, b], [k * a, d]], d1 = int(r, 1, 4), d2 = int(r, 1, 5), l = pick(r, [-2, 2, 3]), A3 = [[d1, l * d1], [l * d1, l * l * d1 + d2]], n = 10 * int(r, 2, 30);
    return tick(r, 'In every factorisation below, $L$ has 1s on its diagonal. Which of these are true?', [
      S(`$${M(A1)}$ has a factorisation $LU$ with no row exchange.`, y1, y1 ? `The first pivot is $${a}$, and a $2 \\times 2$ matrix needs nothing more.` : 'The first pivot position holds 0, and no multiple of 0 can clear the entry below it. Exchange the rows first: $PA = LU$.', 'has-lu', { A: A1 }),
      S(`For $A = ${M(A2)}$, the factor $L$ is $${M([[1, 0], [y2 ? k : -k, 1]])}$.`, y2, `The multiplier is $${k * a} \\div ${P(a)} = ${k}$, and it goes into $L$ with no change of sign. The matrix that performs the step has $${-k}$.`, 'l-of', { A: A2, Lm: [[1, 0], [y2 ? k : -k, 1]] }),
      S(`$${M(A3)} = LDL${mT}$ with $D$ diagonal, holding $${d1}$ and $${y3 ? d2 : A3[1][1]}$.`, y3, `$D$ holds the pivots: $${d1}$, then $${A3[1][1]} - ${P(l)} \\cdot ${P(l * d1)} = ${d2}$. For a symmetric matrix the upper factor is the transpose of the lower one.`, 'ldl', { A: A3, D: [d1, y3 ? d2 : A3[1][1]] }),
      S(`Once $L$ and $U$ are known for a $${n} \\times ${n}$ matrix, each new right-hand side costs about $${y4 ? n * n : (n * n * n) / 3 >= 1e6 ? `${Math.round((n * n * n) / 3)}` : `${Math.round((n * n * n) / 3)}`}$ steps.`, y4, `Two triangular solves, each about $\\frac12n^2$ steps: $n^2 = ${n * n}$ in all. The $\\frac13n^3$ is paid once, in the factoring.`, 'solve-cost', { n, says: y4 ? n * n : Math.round((n * n * n) / 3) }),
      S('If $A$ is already upper triangular, then $L = I$ and $U = A$.', true, 'There is nothing to eliminate, so every multiplier is 0.', 'fact', 'tri-l-i'),
      S('Every invertible matrix has a factorisation $A = LU$.', false, '$\\begin{bmatrix}0 & 1 \\\\ 1 & 0\\end{bmatrix}$ is invertible and has none. What every invertible matrix has is $PA = LU$.', 'fact', 'inv-has-lu'),
      S('Row exchanges are recorded as $A = LUP$, with the permutation on the right.', false, 'Exchanges act on rows, and row operations multiply on the left: $PA = LU$. On the right, $P$ would reorder columns.', 'fact', 'perm-right'),
      S('To solve $A\\vec x = \\vec b$, forming $A^{-1}$ and multiplying is cheaper than elimination.', false, 'Finding $A^{-1}$ means solving $n$ systems, one for each column of $I$. Elimination solves the one you want.', 'fact', 'inv-cheaper'),
    ]);
  }],
  [1850, 120, (r) => {
    const B = grid(r, 2, 2, 2), Cm = grid(r, 2, 2, 2), Dm = grid(r, 2, 2, 3), Sc = addM(Dm, mul(Cm, B), -1), A = [[1, 0, ...B[0]], [0, 1, ...B[1]], [...Cm[0], ...Dm[0]], [...Cm[1], ...Dm[1]]]; if ([B, Cm].some((x) => x.flat().filter((t) => !t).length > 1) || !det(Sc)) return null;
    return N('Find the determinant of the matrix shown. Its top left block is the identity.', det(Sc), ['Call the blocks $\\begin{bmatrix}I & B \\\\ C & D\\end{bmatrix}$. Subtract $C$ times the top two rows from the bottom two: this is elimination done a block at a time, and row replacements leave the determinant alone', `The result is $\\begin{bmatrix}I & B \\\\ 0 & D - CB\\end{bmatrix}$, with $CB = ${M(mul(Cm, B))}$ and $D - CB = ${M(Sc)}$`, `A block triangular matrix has determinant $\\det I \\cdot \\det(D - CB) = ${det(Sc)}$`, 'This is $A = LU$ with blocks for entries. $D - CB$ is called the Schur complement'], { show: { matrix: A } });
  }],
];

// ---------- Chapter 10
const transposeRules = [
  [1300, 50, (r) => {
    const A = grid(r, 3, 3, 6), [i, j] = pick(r, [[0, 1], [0, 2], [1, 2], [1, 0], [2, 0], [2, 1]]); if ((A[i][j] + A[j][i]) % 2 || A[i][j] === A[j][i] || A[i][j] === -A[j][i]) return null;
    return F(`Write $A = ${M(A)}$ as $S + K$, with $S$ symmetric and $K$ antisymmetric ($K${mT} = -K$). Find the entries $s_{${i + 1}${j + 1}}$ and $k_{${i + 1}${j + 1}}$.`, [[`$s_{${i + 1}${j + 1}}$`, (A[i][j] + A[j][i]) / 2], [`$k_{${i + 1}${j + 1}}$`, (A[i][j] - A[j][i]) / 2]], [`Transpose $A = S + K$: $A${mT} = S - K$. Add and subtract the two equations`, `$S = \\frac12(A + A${mT})$ and $K = \\frac12(A - A${mT})$, and there is no other choice`, `The entry and its mirror image are $${A[i][j]}$ and $${A[j][i]}$`, `$s = \\frac{${A[i][j]} + ${P(A[j][i])}}{2} = ${(A[i][j] + A[j][i]) / 2}$ and $k = \\frac{${A[i][j]} - ${P(A[j][i])}}{2} = ${(A[i][j] - A[j][i]) / 2}$`]);
  }],
  [1400, 45, (r) => {
    const w = full(r, 2, 6), x = full(r, 2, 5), m = pick(r, [3, 4, 5]);
    return N(`$A$ is a $${m} \\times 2$ matrix and $\\vec y$ is a vector in $\\mathbb{R}^{${m}}$. You are not shown either, only that $A${mT}\\vec y = ${V(w)}$. For $\\vec x = ${V(x)}$, find $(A\\vec x) \\cdot \\vec y$.`, dot(w, x), [`A dot product is a matrix product: $(A\\vec x) \\cdot \\vec y = (A\\vec x)${mT}\\vec y = \\vec x${mT}A${mT}\\vec y$`, `So $(A\\vec x) \\cdot \\vec y = \\vec x \\cdot (A${mT}\\vec y)$: the matrix crosses the dot and becomes its transpose`, `$${V(x)} \\cdot ${V(w)} = ${dot(x, w)}$`], { data: { w, x, m } });
  }],
  [1550, 90, (r) => {
    const A = [vec(r, 2, 3), vec(r, 2, 3)], sym = r() < 0.3, A0 = sym ? [[A[0][0], A[0][1]], [A[0][1], A[1][1]]] : A, B = [vec(r, 2, 3), vec(r, 2, 3)], Cm = grid(r, 2, 3, 2), pm = shuffle(r, [0, 1, 2]), Pm = pm.map((k) => eye(3)[k]), u = full(r, 2, 3), yes = r() < 0.5, v = yes ? by(pick(r, [-2, 2, 3]), u) : full(r, 2, 3), AB = mul(A0, B);
    if (String(pm) === '0,1,2' || !sym && A[0][1] === A[1][0]) return null;
    return tick(r, `Let $A = ${M(A0)}$, $B = ${M(B)}$, $C = ${M(Cm)}$ and $P = ${M(Pm)}$. Which of these are true?`, [
      S(`$(AB)${mT} = A${mT}B${mT}$.`, eqM(T(AB), mul(T(A0), T(B))), eqM(T(AB), mul(T(A0), T(B))) ? `The rule is $(AB)${mT} = B${mT}A${mT}$. But here $AB = BA$, so the order makes no difference.` : `The order reverses: $(AB)${mT} = B${mT}A${mT} = ${M(T(AB))}$, while $A${mT}B${mT} = ${M(mul(T(A0), T(B)))}$.`, 'tr-prod', { A: A0, B }),
      S(`$C${mT}C$ is symmetric.`, true, `$(C${mT}C)${mT} = C${mT}(C${mT})${mT} = C${mT}C$, for any matrix of any shape.`, 'gram-sym', { C: Cm }),
      S(`$C${mT}C = CC${mT}$.`, false, `They are not even the same size: $C${mT}C$ is $3 \\times 3$ and $CC${mT}$ is $2 \\times 2$.`, 'gram-eq', { C: Cm }),
      S(`$A - A${mT}$ is symmetric.`, sym, sym ? 'Here $A$ is symmetric, so the difference is the zero matrix.' : `Its transpose is $A${mT} - A$, the negative. It is antisymmetric.`, 'minus-sym', { A: A0 }),
      S(`$P^{-1} = P${mT}$.`, true, 'The rows of a permutation matrix are perpendicular unit vectors, so $PP^{\\mathsf T} = I$.', 'p-orth', { P: Pm }),
      S('$P^2 = I$.', eqM(mul(Pm, Pm), eye(3)), eqM(mul(Pm, Pm), eye(3)) ? 'This $P$ swaps two rows, and swapping twice restores them.' : 'This $P$ moves three rows round a cycle, and takes three steps to come home.', 'p-invol', { P: Pm }),
      S(`$\\vec u\\vec v${mT}$ is symmetric, for $\\vec u = ${V(u)}$ and $\\vec v = ${V(v)}$.`, par(u, v), `Its $(i, j)$ entry is $u_iv_j$, so symmetry needs $u_1v_2 = u_2v_1$: the vectors must be parallel. ${par(u, v) ?'These are.' : 'These are not.'}`, 'outer-sym', { u, v }),
      S(`$PC${mT}$ has the columns of $C${mT}$ in a new order.`, false, 'A matrix on the left acts on rows. It is $C^{\\mathsf T}P$ that would reorder columns.', 'fact', 'pm-cols'),
    ]);
  }],
  [1650, 70, (r) => {
    const kind = int(r, 0, 2), [a, s] = sample(r, LETTERS, 2), k = int(r, 2, 12), t = (x) => `${x}${mT}`;
    if (kind === 0) return Fl(r, `If $${a}$ and $${s}$ are symmetric matrices of the same size, then $${k}${a}${s}$ is symmetric.`, [`Scalars pass through a transpose: $(${k}${a}${s})${mT} = ${k}(${a}${s})${mT}$.`, `$(${a}${s})${mT} = ${t(a)}${t(s)}$.`, `Both are symmetric, so $${t(a)}${t(s)} = ${a}${s}$.`, `So $(${k}${a}${s})${mT} = ${k}${a}${s}$, and it is symmetric.`], 1, [`A transpose reverses the order: $(${a}${s})${mT} = ${t(s)}${t(a)} = ${s}${a}$, and $${s}${a}$ need not equal $${a}${s}$.`, 'A scalar cannot be taken outside a transpose: it has to be transposed along with the matrices first.', 'A product of two matrices has no transpose.'], [`$(${a}${s})${mT} = ${s}${a}$, so the product is symmetric exactly when $${a}$ and $${s}$ commute`, 'Try $\\begin{bmatrix}1 & 0 \\\\ 0 & 2\\end{bmatrix}\\begin{bmatrix}0 & 1 \\\\ 1 & 0\\end{bmatrix} = \\begin{bmatrix}0 & 1 \\\\ 2 & 0\\end{bmatrix}$'], { data: { kind } });
    if (kind === 1) return Fl(r, `If $${s}$ is symmetric, then $${k}${t(a)}${s}${a}$ is symmetric for every matrix $${a}$ of the same size.`, [`Reverse the order of the three factors: $(${k}${t(a)}${s}${a})${mT} = ${k}\\,${t(a)}\\,${t(s)}\\,(${t(a)})${mT}$.`, `$${t(s)} = ${s}$ because $${s}$ is symmetric.`, `$(${t(a)})${mT} = ${a}$: transposing twice changes nothing.`, `So the transpose is $${k}${t(a)}${s}${a}$ again, and it is symmetric.`], -1, ['The order of three factors does not reverse.', `$${a}$ would have to be symmetric too.`, 'Transposing twice changes the sign.'], ['Every line holds', `With $${s} = I$ this is why $${t(a)}${a}$ is always symmetric`, 'Sandwiching between a matrix and its transpose keeps symmetry. It is how a quadratic form changes coordinates'], { data: { kind } });
    return Fl(r, `If $${a}$ and $${s}$ are symmetric and $${a}${s} = ${s}${a}$, then $${k}${a}${s}$ is symmetric.`, [`Reverse the order: $(${k}${a}${s})${mT} = ${k}${t(s)}${t(a)}$.`, `Both are symmetric, so this is $${k}${s}${a}$.`, `$${s}${a} = ${a}${s}$ by assumption, so the transpose is $${k}${a}${s}$.`], -1, ['The order does not reverse under a transpose.', 'Commuting matrices are never symmetric.', 'The scalar changes sign.'], ['Every line holds', 'Without the assumption that they commute, the last step fails and so does the claim'], { data: { kind } });
  }],
  [1750, 80, (r) => {
    const B = [full(r, 2, 7), full(r, 2, 7)], G = mul(T(B), B), d = Math.abs(det(B)); if (!d || d > 30 || !G[0][1]) return null;
    return F(`$A$ is a real $2 \\times 2$ matrix with $A${mT}A = ${M(G)}$. Find $|\\det A|$, and the sum of the squares of the four entries of $A$.`, [['$|\\det A|$', d], ['sum of squares', G[0][0] + G[1][1]]], [`$\\det(A${mT}A) = \\det A${mT} \\det A = (\\det A)^2$`, `$\\det(A${mT}A) = ${G[0][0]} \\cdot ${G[1][1]} - ${P(G[0][1])}^2 = ${d * d}$, so $|\\det A| = ${d}$`, `The diagonal entries of $A${mT}A$ are the squared lengths of the columns of $A$`, `So the sum of all four squares is the trace: $${G[0][0]} + ${G[1][1]} = ${G[0][0] + G[1][1]}$`, `$A${mT}A$ remembers every length and angle among the columns, and forgets only a rotation or reflection`], { data: { B } });
  }],
  [1900, 110, (r) => {
    const n = pick(r, [2, 3, 3]), y = () => r() < 0.5, y1 = y(), y2 = y(), y3 = y(), a = nonzero(r, -4, 4), b = nonzero(r, -4, 4), c = nonzero(r, -4, 4), Km = n === 2 ? [[0, a], [-a, 0]] : [[0, a, b], [-a, 0, c], [-b, -c, 0]], Sm = [[a, b], [b, c]], S2 = y2 ? [[c, 0], [0, c]] : [[b, a], [a, -b]], th = pick(r, [[3, 4, 5], [5, 12, 13], [8, 15, 17]]), Q = [[th[0], -th[1]], [th[1], th[0]]], Nm = y3 ? Q : [[a, b], [0, c]];
    return tick(r, `Let $K = ${M(Km)}$. Which of these are true?`, [
      S('$\\vec x^{\\mathsf T}K\\vec x = 0$ for every vector $\\vec x$.', true, `The number $\\vec x${mT}K\\vec x$ equals its own transpose, $\\vec x${mT}K${mT}\\vec x = -\\vec x${mT}K\\vec x$. Only 0 equals its own negative.`, 'quad-zero', { K: Km }),
      S('$\\det K = 0$.', n === 3, n === 3 ? `$\\det K = \\det K${mT} = \\det(-K) = (-1)^3\\det K$, so it is 0. Every antisymmetric matrix of odd size is singular.` : `Here $\\det K = ${a * a}$. The argument $\\det K = (-1)^n\\det K$ only bites when $n$ is odd.`, 'det-zero', { K: Km }),
      S(`$K^2$ is ${y1 ? 'symmetric' : 'antisymmetric'}.`, y1, `$(K^2)${mT} = (K${mT})^2 = (-K)^2 = K^2$. The two signs cancel.`, y1 ? 'sq-sym' : 'sq-anti', { K: Km }),
      S('$I + K$ is invertible.', true, `If $(I + K)\\vec x = \\vec 0$ then $0 = \\vec x${mT}(I + K)\\vec x = \\|\\vec x\\|^2 + 0$, so $\\vec x = \\vec 0$.`, 'i-plus', { K: Km }),
      S(`The product $${M(Sm)}${M(S2)}$ of two symmetric matrices is symmetric.`, eqM(mul(Sm, S2), T(mul(Sm, S2))), `$(ST)${mT} = TS$, so the product is symmetric exactly when the two commute. ${eqM(mul(Sm, S2), T(mul(Sm, S2))) ? 'These do.' : `These give $${M(mul(Sm, S2))}$.`}`, 'prod-sym', { A: Sm, B: S2 }),
      S(`$N = ${M(Nm)}$ satisfies $N${mT}N = NN${mT}$.`, y3, y3 ? `It is ${th[2]} times a rotation, so both products are $${th[2] * th[2]}I$. A matrix need not be symmetric to commute with its transpose.` : `$N${mT}N$ has top left entry $${a * a}$ and $NN${mT}$ has $${a * a + b * b}$.`, 'normal', { A: Nm }),
      S('Some square matrix can be split as symmetric plus antisymmetric in two different ways.', false, 'Transposing $A = S + K$ gives $A^{\\mathsf T} = S - K$, which forces $S = \\frac12(A + A^{\\mathsf T})$ and $K = \\frac12(A - A^{\\mathsf T})$.', 'fact', 'split-unique'),
    ]);
  }],
];

export default {
  1: [skill('is-linear', 'Is the map linear?', '1.1', isLinear), skill('two-pictures', 'Row picture and column picture', '1', pictures)],
  2: [skill('vector-rules', 'What vector arithmetic allows', '2', vectorRules)],
  3: [skill('span-shape', 'What a span looks like', '3', spanShape)],
  4: [skill('angles', 'Angles from dot products', '4', angles), skill('dot-proofs', 'Why the inequalities hold', '4.1', dotProofs)],
  5: [skill('machines', 'What a matrix does to the plane', '5', machines)],
  6: [skill('solution-sets', 'Why never exactly two', '6.1', solutionSets)],
  7: [skill('echelon', 'Read the echelon form', '7', echelon)],
  8: [skill('matrix-algebra', 'What matrix algebra allows', '8', matrixAlgebra)],
  9: [skill('lu-insight', 'What the factors tell you', '9.1', luInsight)],
  10: [skill('transpose-rules', 'Transposes, symmetry and order', '10.1', transposeRules)],
};
