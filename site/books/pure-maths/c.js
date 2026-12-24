// Chapters 7 to 9, the deeper pass: implications, proof by contradiction, counterexamples.
import { chain, gcd, int, isPrime, mc, nonzero, pick, plus, range, sample, shuffle, sort, spot, tf, times, uniq, ASK } from './lib.js';

// ---------- 7. If and then
/** Properties of a whole number, as [words, test]. */
const NP = (r) => { const k = pick(r, [3, 4, 5, 6]), c = int(r, 4, 20), d = int(r, 4, 20); return [['even', (n) => n % 2 === 0], ['odd', (n) => n % 2 === 1], ['prime', (n) => isPrime(n)], [`a multiple of $${k}$`, (n) => n % k === 0], [`greater than $${c}$`, (n) => n > c], [`less than $${d}$`, (n) => n < d], ['a square', (n) => Number.isInteger(Math.sqrt(n))]]; };
/** Ways to say an implication about n. Each gives [sentence, hypothesis, conclusion]. */
const SAY = [
  (p, q) => [`If $n$ is ${p[0]}, then $n$ is ${q[0]}`, p, q],
  (p, q) => [`$n$ is ${p[0]} only if $n$ is ${q[0]}`, p, q],
  (p, q) => [`$n$ is ${p[0]} if $n$ is ${q[0]}`, q, p],
  (p, q) => [`For $n$ to be ${p[0]}, it is necessary that $n$ is ${q[0]}`, p, q],
  (p, q) => [`For $n$ to be ${p[0]}, it is sufficient that $n$ is ${q[0]}`, q, p],
];
const implications = [
  [1250, 60, (r) => {
    const n = int(r, 2, 40), P = NP(r), its = range(1, 4).map(() => { const [p, q] = sample(r, P, 2); return pick(r, SAY.slice(0, 3))(p, q); });
    return tf(r, `Take $n = ${n}$. Which are true?`, its.map(([s, h, c]) => [s, !h[1](n) || c[1](n)]), ['"If $A$ then $B$" is false in one case only: $A$ true and $B$ false. "$A$ only if $B$" is the same promise. "$A$ if $B$" is the promise "if $B$ then $A$".', ...its.map(([, h, c], i) => (!h[1](n) ? `(${i + 1}) True: $${n}$ is not ${h[0]}, so the promise is not tested.` : c[1](n) ? `(${i + 1}) True: $${n}$ is ${h[0]} and ${c[0]}.` : `(${i + 1}) False: $${n}$ is ${h[0]} but not ${c[0]}.`))]);
  }],
  [1550, 90, (r) => {
    const lo = int(r, 2, 30), hi = lo + int(r, 3, 6), ns = range(lo, hi), P = NP(r), its = range(1, 3).map(() => { const [p, q] = sample(r, P, 2); return pick(r, SAY)(p, q); });
    const bad = its.map(([, h, c]) => ns.find((n) => h[1](n) && !c[1](n)));
    return tf(r, `Each statement is about every whole number $n$ from $${lo}$ to $${hi}$. Which are true?`, its.map(([s], i) => [s, bad[i] === undefined]), ['"$A$ only if $B$" and "$B$ is necessary for $A$" both say: if $A$ then $B$. "$A$ if $B$" and "$B$ is sufficient for $A$" both say: if $B$ then $A$.', ...its.map(([, h, c], i) => (bad[i] !== undefined ? `(${i + 1}) False: $n = ${bad[i]}$ is ${h[0]} but not ${c[0]}.` : ns.some((n) => h[1](n)) ? `(${i + 1}) True: every $n$ in the range that is ${h[0]} is ${c[0]}.` : `(${i + 1}) True, vacuously: no $n$ in the range is ${h[0]}.`))]);
  }],
];
/** Statements about two integers, as [words, the opposite in words, test]. */
const ATOMS = (a, b) => [
  [`$${a}$ is even`, `$${a}$ is odd`, (x) => x % 2 === 0], [`$${b}$ is even`, `$${b}$ is odd`, (x, y) => y % 2 === 0], [`$${a}${b}$ is even`, `$${a}${b}$ is odd`, (x, y) => (x * y) % 2 === 0], [`$${a} + ${b}$ is even`, `$${a} + ${b}$ is odd`, (x, y) => (x + y) % 2 === 0],
  [`$${a}$ is a multiple of $3$`, `$${a}$ is not a multiple of $3$`, (x) => x % 3 === 0], [`$${a}${b}$ is a multiple of $3$`, `$${a}${b}$ is not a multiple of $3$`, (x, y) => (x * y) % 3 === 0],
  [`$${a} > 0$`, `$${a} \\le 0$`, (x) => x > 0], [`$${b} > 0$`, `$${b} \\le 0$`, (x, y) => y > 0], [`$${a}${b} > 0$`, `$${a}${b} \\le 0$`, (x, y) => x * y > 0], [`$${a} + ${b} > 0$`, `$${a} + ${b} \\le 0$`, (x, y) => x + y > 0],
  [`$${a} = ${b}$`, `$${a} \\ne ${b}$`, (x, y) => x === y], [`$${a} > ${b}$`, `$${a} \\le ${b}$`, (x, y) => x > y], [`$${a}^2 > ${b}^2$`, `$${a}^2 \\le ${b}^2$`, (x, y) => x * x > y * y],
].flatMap(([s, t, f]) => [[s, t, f], [t, s, (x, y) => !f(x, y)]]);
const GRID = range(-4, 4).flatMap((x) => range(-4, 4).map((y) => [x, y]));
const contra = [[1450, 70, (r) => {
  const [a, b] = pick(r, [['a', 'b'], ['m', 'n'], ['x', 'y'], ['s', 't'], ['p', 'q'], ['u', 'v']]), A = ATOMS(a, b), [X, Y, Z] = sample(r, A, 3), and = r() < 0.5, front = r() < 0.6;
  if (uniq([X, Y, Z].map((t) => [t[0], t[1]].sort()[0])).length < 3) return null;
  const j = and ? 'and' : 'or', nj = and ? 'or' : 'and', comp = (k, w) => `${X[k]} ${w} ${Y[k]}`, cf = (x, y) => (and ? X[2](x, y) && Y[2](x, y) : X[2](x, y) || Y[2](x, y));
  const If = (h, c) => `If ${h}, then ${c}.`, imp = (h, c) => (x, y) => !h(x, y) || c(x, y), not = (f) => (x, y) => !f(x, y);
  // front: the compound statement is the hypothesis. Otherwise it is the conclusion.
  const [st, right, wrongs] = front
    ? [[If(comp(0, j), Z[0]), imp(cf, Z[2])], [If(Z[1], comp(1, nj)), imp(not(Z[2]), not(cf))], [[If(Z[0], comp(0, j)), 'This is the converse: the two parts are swapped but not negated.', imp(Z[2], cf)], [If(comp(1, nj), Z[1]), 'This is the inverse: the two parts are negated but not swapped.', imp(not(cf), not(Z[2]))], [If(Z[1], comp(1, j)), `The parts are swapped and negated, but "${j}" must turn into "${nj}".`, imp(not(Z[2]), (x, y) => (and ? !X[2](x, y) && !Y[2](x, y) : !X[2](x, y) || !Y[2](x, y)))], [If(Z[1], comp(0, j)), 'The hypothesis was moved but not negated.', imp(not(Z[2]), cf)]]]
    : [[If(Z[0], comp(0, j)), imp(Z[2], cf)], [If(comp(1, nj), Z[1]), imp(not(cf), not(Z[2]))], [[If(comp(0, j), Z[0]), 'This is the converse: the two parts are swapped but not negated.', imp(cf, Z[2])], [If(Z[1], comp(1, nj)), 'This is the inverse: the two parts are negated but not swapped.', imp(not(Z[2]), not(cf))], [If(comp(1, j), Z[1]), `The parts are swapped and negated, but "${j}" must turn into "${nj}".`, imp((x, y) => (and ? !X[2](x, y) && !Y[2](x, y) : !X[2](x, y) || !Y[2](x, y)), not(Z[2]))], [If(comp(0, j), Z[1]), 'Only one of the two parts was negated.', imp(cf, not(Z[2]))]]];
  const same = (f) => GRID.every(([x, y]) => f(x, y) === st[1](x, y));
  if (!same(right[1]) || wrongs.some((w) => same(w[2])) || GRID.every(([x, y]) => st[1](x, y))) return null;
  return mc(r, `Here $${a}$ and $${b}$ are integers. Which statement is the contrapositive of: "${st[0].slice(0, -1)}"?`, right[0], wrongs.map(([o, y]) => [o, y]), ['The contrapositive of "if $A$ then $B$" is "if not $B$ then not $A$": swap the parts and negate both.', `Negating "$P$ ${j} $Q$" gives "not $P$ ${nj} not $Q$".`, 'It says the same thing as the original. The converse and the inverse do not.']);
}]];
const direction = [
  [1600, 100, (r) => {
    const a = pick(r, [3, 5, 7, 9, 11]), b = int(r, 0, 12), n = pick(r, ['n', 'm', 'x', 't']), k = pick(r, ['k', 'j', 'q']), e = (b + 1) % 2, word = (v) => (v ? 'odd' : 'even'), E = plus([times(a, n), `${b}`].filter((s) => s !== '0'));
    // an + b is even exactly when n has the parity of b. We prove: if n has the other parity e, then an + b is odd.
    const form = e ? `2${k} + 1` : `2${k}`, c = (a * e + b - 1) / 2, br = (c2) => `2(${plus([times(a, k), `${c2}`].filter((s) => s !== '0'))}) + 1`, sub = `${a}(${form})${b ? ` + ${b}` : ''}`;
    return spot(r, { claim: `If $${E}$ is even, then $${n}$ is ${word(1 - e)}.`, rows: [
      [`We prove the contrapositive: if $${n}$ is ${word(e)}, then $${E}$ is odd.`, [`We prove the contrapositive: if $${E}$ is odd, then $${n}$ is ${word(e)}.`, 'That is not the contrapositive of the claim', `It states the inverse. The contrapositive swaps the two parts as well as negating them, and it is what lines 2 to 4 go on to prove.`]],
      [`Suppose $${n}$ is ${word(e)}, so $${n} = ${form}$ for some integer $${k}$.`, [`Suppose $${n}$ is ${word(e)}, so $${n} = ${e ? `2${k}` : `2${k} + 1`}$ for some integer $${k}$.`, 'The definition is unpacked wrongly', `${e ? 'An odd' : 'An even'} number has the form $${form}$.`]],
      [`Then $${E} = ${sub} = ${br(c)}$.`, [`Then $${E} = ${sub} = ${br(c + 1)}$.`, 'The algebra does not hold', `Expanding gives $${2 * a}${k} + ${a * e + b}$, which is $${br(c)}$.`]],
      [`The bracket is an integer, so $${E}$ is odd.`],
      ['The contrapositive is proved, and it says the same as the claim.'],
    ], extra: ['It assumes what it set out to prove', 'A case is missing'], steps: ['A claim "if $A$ then $B$" can be proved as "if not $B$ then not $A$".'], sound: ['The contrapositive is stated correctly, the definition of the parity is unpacked correctly, and the algebra holds.'] });
  }],
  [1750, 110, (r) => {
    const p = int(r, 1, 7), q = int(r, 1, 12), x = pick(r, ['x', 't', 'u', 'y', 's', 'a']), px = times(p, x), lhs = `${times(p * p, x)} + \\frac{${q * q}}{${x}}`, C = `${lhs} \\ge ${2 * p * q}`, kind = pick(r, ['back', 'back', 'fwd', 'fwd', 'fwd']);
    const sq = `(${px} - ${q})^2`, ex = (m) => `${times(p * p, `${x}^2`)} - ${times(m, x)} + ${q * q}`, claim = `For every real $${x} > 0$, $${C}$.`;
    if (kind === 'back') return { kind: 'flaw', ask: ASK, claim, lines: [`Start from $${C}$.`, `Multiply both sides by $${x}$, which is positive: $${times(p * p, `${x}^2`)} + ${q * q} \\ge ${times(2 * p * q, x)}$.`, `Move everything to the left: $${ex(2 * p * q)} \\ge 0$.`, `The left side is $${sq}$, and a square is never negative. So the last inequality is true.`, 'We have reached a true statement, so the claim holds.'], bad: 0, ...(() => { const because = shuffle(r, ['It assumes what it set out to prove', 'The algebra does not hold', 'Multiplying may reverse the inequality']); return { because, right: because.indexOf('It assumes what it set out to prove') }; })(), steps: ['Line 1 fails: it starts from the claim itself. Deducing something true from a statement does not prove the statement: false statements also imply true ones.', `Every step can be reversed here, so the repair is to run it backwards: start from $${sq} \\ge 0$ and end at the claim.`], data: { kind } };
    const out = spot(r, { claim, rows: [
      [`A square is never negative, so $${sq} \\ge 0$.`],
      [`Expand: $${ex(2 * p * q)} \\ge 0$.`, [`Expand: $${ex(p * q)} \\ge 0$.`, 'The algebra does not hold', `The middle term of $${sq}$ is twice the product: $${times(2 * p * q, x)}$.`]],
      [`Add $${times(2 * p * q, x)}$ to both sides: $${times(p * p, `${x}^2`)} + ${q * q} \\ge ${times(2 * p * q, x)}$.`],
      [`Divide both sides by $${x}$, which is positive: $${C}$.`, [`Divide both sides by $${x}$, which is positive: $${lhs} \\le ${2 * p * q}$.`, 'The inequality is turned round without cause', 'Dividing by a positive number keeps the direction.'], [`Divide both sides by $${x}$, which is positive: $${times(p * p, x)} + ${q * q} \\ge ${2 * p * q}$.`, 'The algebra does not hold', `Every term must be divided, so $${q * q}$ becomes $\\frac{${q * q}}{${x}}$.`]],
      ['That is the claim.'],
    ], extra: ['It assumes what it set out to prove', 'Multiplying may reverse the inequality'], steps: ['A proof must start from what is known and end at the claim.'], sound: ['It starts from a known fact and every step is allowed: the division is by a positive number.'], data: { kind } });
    return out && { ...out, because: out.because.map((s) => s) };
  }],
];

// ---------- 8. Contradiction
/** Pairs of facts about a number v. dom: Z, Q or R. Each is [words, can both hold?] and the test finds out again by search. */
const PAIRS = (r, v, dom) => {
  const c = int(r, 2, 12), m = int(r, 2, 40), k = pick(r, [2, 3, 4, 5]), j = int(r, 1, 9), o = 2 * int(r, 1, 9) + 1, sq = int(r, 2, 7) ** 2, Z = dom === 'Z', R = dom === 'R', isSq = (t) => Number.isInteger(Math.sqrt(t));
  return [
    ...[1, 2].map((d) => [`$${v} > ${c}$ and $${v} < ${c + d}$`, !Z || d > 1]),
    [`$${v}^2 < ${v}$`, !Z], [`$${v} > 0$ and $${v}^2 < ${v}$`, !Z], [`$${v} > 1$ and $${v}^2 < ${v}$`, false],
    [`$${v} > ${c}$ and $${v}^2 < ${m}$`, Z ? (c + 1) ** 2 < m : c * c < m],
    [`$${v}^2 = ${m}$`, R || isSq(m)], [`$${v}^2 = ${sq}$ and $${v} < 0$`, true], [`$${v}^2 = -${c}$`, false],
    [`$${v} < 0$ and $${v}^2 > ${m}$`, true], [`$${v}^2 = ${v} + ${m}$`, R || isSq(1 + 4 * m)],
    [`$${v}^2 \\le 0$ and $${v} \\ne 0$`, false], [`$2${v} = ${o}$`, !Z], [`$${k}${v} = ${k * j}$ and $${v} \\ne ${j}$`, false],
    [`$${v}^2 > ${c * c}$ and $${v} < ${c}$`, true], [`$${v}^3 < 0$ and $${v} > 0$`, false], [`$${v}^2 = ${v}$ and $${v} > 1$`, false], [`$${v}^3 = ${v}$ and $${v} < 0$`, true],
    ...(Z ? [[`$${v}$ is even and $${v} + ${o}$ is even`, false], [`$${v}$ is even and $${v} + ${2 * j}$ is even`, true], [`$${k} \\mid ${v}$ and $${k} \\mid ${v} + ${j}$`, j % k === 0], [`$${v} \\mid ${m}$ and $${v} > ${m}$`, false], [`$${v} \\mid ${m}$ and $${v} < 0$`, true], [`$${v}$ is odd and $${v}^2$ is even`, false], [`$2 \\mid ${v}$ and $3 \\mid ${v} + 1$`, true]] : []),
  ];
};
const phantom = (doms, v, n, rate, secs) => [rate, secs, (r) => {
  const dom = pick(r, doms), its = sample(r, PAIRS(r, v, dom), n), name = { Z: 'an integer', Q: 'a rational number', R: 'a real number' }[dom];
  if (its.every((x) => x[1]) || its.every((x) => !x[1])) return null;
  return tf(r, `A proof by contradiction must end in facts that cannot both hold. Here $${v}$ is ${name}. Which of these are impossible?`, its.map(([s, ok]) => [s, !ok]), ['Surprising is not the same as impossible. Before calling something a contradiction, look for a number that fits.', `The kind of number matters: $${v}^2 < ${v}$ fails for every integer, but holds at $\\frac{1}{2}$.`, 'T marks the pairs that no such number satisfies.']);
}];
const rootReach = [[1700, 100, (r) => {
  const ps = [2, 3, 5, 7], its = uniq(range(1, 12).map(() => { const p = pick(r, ps), e = pick(r, [1, 1, 2, 0]), s = pick(r, [1, 1, 2, 3, 5, 6, 7, 10].filter((t) => t % p)), N = p ** e * s; return `${N},${p}`; })).map((t) => t.split(',').map(Number)).filter(([N]) => N > 1 && !Number.isInteger(Math.sqrt(N)));
  if (its.length < 4) return null; const four = sample(r, its, 4), works = ([N, p]) => N % p === 0 && (N / p) % p !== 0, [N0, p0] = four[0];
  return tf(r, 'The classic proof that $\\sqrt{N}$ is irrational writes $a^2 = Nb^2$, shows that a prime $p$ divides $a$, puts $a = pc$, divides the equation by $p$ once, and concludes that $p$ divides $b$. For which $N$ and $p$ does every step go through?', four.map(([N, p]) => [`$N = ${N}$, $p = ${p}$`, works([N, p])]), ['After $a = pc$ the equation is $p^2c^2 = Nb^2$. Dividing by $p$ once leaves $pc^2 = \\frac{N}{p}b^2$.', 'To conclude that $p$ divides $b$, the prime $p$ must divide $N$ and must not divide $\\frac{N}{p}$. So $p$ must divide $N$ exactly once.', `For $N = ${N0}$, $p = ${p0}$: ${N0 % p0 ? `$${p0}$ does not divide $${N0}$, so the first step already fails` : (N0 / p0) % p0 ? `$\\frac{N}{p} = ${N0 / p0}$ is not a multiple of $${p0}$, so it works` : `$\\frac{N}{p} = ${N0 / p0}$ is still a multiple of $${p0}$, so nothing forces $${p0}$ to divide $b$`}.`, 'When the argument stalls for one prime, another prime of $N$ may still work.']);
}]];
const LETS = [['m', 'n'], ['s', 't'], ['j', 'k'], ['u', 'v'], ['x', 'y'], ['h', 'l']];
const byContra = {
  lin: (r) => {
    const d = pick(r, [2, 3, 4, 5, 6, 7]), a1 = int(r, 1, 6), b1 = nonzero(r, -6, 6), rem = int(r, 1, d - 1), c = d * int(r, -6, 9) + rem, [m, n] = pick(r, LETS), a = d * a1, b = d * b1;
    const eq = `${plus([times(a, m), times(b, n)])} = ${c}`, fac = `${d}(${plus([times(a1, m), times(b1, n)])})`;
    return chain(r, `There are no integers $${m}$ and $${n}$ with $${eq}$.`, [
      [`Suppose, for contradiction, that there are integers $${m}$ and $${n}$ with $${eq}$.`, `integers $${m}$ and $${n}$ with $${eq}$`],
      [`For such integers $${m}$ and $${n}$ with $${eq}$, the left side can be written as $${fac}$.`, `$${fac}$`, `integers $${m}$ and $${n}$ with $${eq}$`],
      [`Since $${fac}$ is $${d}$ times an integer, the left side is a multiple of $${d}$. Call this fact (L).`, '(L)', `$${fac}$`],
      [`By (L), the right side $${c}$ would be a multiple of $${d}$ as well. But $${c} = ${d} \\times ${br((c - rem) / d)} + ${rem}$ leaves remainder $${rem}$.`, `remainder $${rem}$`, '(L)'],
      [`A number that leaves remainder $${rem}$ on division by $${d}$ is not a multiple of $${d}$: contradiction. So there are no such integers.`, null, `remainder $${rem}$`],
    ], ['Assume the thing exists, and look for something it would force that is false.', `Here both coefficients share the factor $${d}$, and $${c}$ does not have it.`]);
  },
  sum: (r) => {
    const q = int(r, 2, 9), p = pick(r, range(1, 12).filter((t) => gcd(t, q) === 1)), x = pick(r, ['x', 'y', 't', 'w', 'z']), [a, b] = pick(r, [['a', 'b'], ['m', 'n'], ['u', 'v']]), s = `${x} + \\frac{${p}}{${q}}`, top = `${q}${a} - ${p}${b}`, bot = `${q}${b}`;
    return chain(r, `If $${x}$ is irrational, then $${s}$ is irrational.`, [
      [`Suppose, for contradiction, that $${x}$ is irrational but $${s}$ is rational.`, `$${s}$ is rational`],
      [`Since $${s}$ is rational, write $${s} = \\frac{${a}}{${b}}$ with integers $${a}$, $${b}$ and $${b} \\ne 0$.`, `= \\frac{${a}}{${b}}$`, `$${s}$ is rational`],
      [`Subtract $\\frac{${p}}{${q}}$ from both sides of $${s} = \\frac{${a}}{${b}}$: this gives $${x} = \\frac{${top}}{${bot}}$.`, `\\frac{${top}}{${bot}}$`, `= \\frac{${a}}{${b}}$`],
      [`In $\\frac{${top}}{${bot}}$ the top and the bottom are integers, and the bottom is not $0$. So $${x}$ is rational.`, `$${x}$ is rational`, `\\frac{${top}}{${bot}}$`],
      [`But "$${x}$ is rational" contradicts the hypothesis. So the sum is irrational after all.`, null, `$${x}$ is rational`],
    ], ['"Irrational" is a negative property: it only says that no fraction works. Contradiction turns it into something positive to work with.', 'Assume the sum is rational, and solve for the irrational number.']);
  },
  least: (r) => {
    const c = int(r, -20, 20), [q, t] = pick(r, [['q', 't'], ['r', 's'], ['x', 'y'], ['a', 'b']]), mid = `${t} = \\frac{${plus([q, `${c}`].filter((z) => z !== '0'))}}{2}`, bet = `${c} < ${t} < ${q}`;
    return chain(r, `There is no smallest rational number greater than $${c}$.`, [
      [`Suppose, for contradiction, that $${q}$ is the smallest rational number greater than $${c}$.`, `$${q}$ is the smallest`],
      [`Since $${q}$ is the smallest such number, in particular $${q} > ${c}$. Consider the midpoint $${mid}$.`, `$${mid}$`, `$${q}$ is the smallest`],
      [`The midpoint $${mid}$ is rational, because $${q}$ and $${c}$ are.`],
      [`The midpoint $${mid}$ lies strictly between the two numbers: $${bet}$.`],
      [`So the midpoint is a rational number with $${bet}$, against the choice of $${q}$: contradiction.`],
    ], ['Assume a smallest one exists, then build a smaller one.', 'The midpoint must be checked twice: it is rational, and it lies in the right place. Those two checks can come in either order.'], [[], [0], [1], [1], [2, 3]]);
  },
  log: (r) => {
    const a = int(r, 2, 30), b = pick(r, range(2, 30).filter((t) => gcd(t, a) === 1)), [m, n] = pick(r, LETS), p = pick(r, ['p', 'q', 'r']), lg = `\\log_{${a}} ${b}`;
    return chain(r, `$${lg}$ is irrational.`, [
      [`Suppose, for contradiction, that $${lg} = \\frac{${m}}{${n}}$ with positive integers $${m}$ and $${n}$. (The logarithm is positive because $${b} > 1$.)`, `= \\frac{${m}}{${n}}$`],
      [`By the meaning of a logarithm, $${lg} = \\frac{${m}}{${n}}$ says that $${a}^{${m}/${n}} = ${b}$.`, `$${a}^{${m}/${n}} = ${b}$`, `= \\frac{${m}}{${n}}$`],
      [`Raise both sides of $${a}^{${m}/${n}} = ${b}$ to the power $${n}$: $${a}^${m} = ${b}^${n}$.`, `$${a}^${m} = ${b}^${n}$`, `$${a}^{${m}/${n}} = ${b}$`],
      [`Take a prime $${p}$ that divides $${a}$. In $${a}^${m} = ${b}^${n}$ it divides the left side, because $${m} \\ge 1$. So $${p} \\mid ${b}^${n}$.`, `$${p} \\mid ${b}^${n}$`, `$${a}^${m} = ${b}^${n}$`],
      [`A prime with $${p} \\mid ${b}^${n}$ divides $${b}$ itself. So $${p}$ is a common factor of the two numbers.`, 'a common factor', `$${p} \\mid ${b}^${n}$`],
      [`But $${a}$ and $${b}$ have no prime as a common factor: contradiction.`, null, 'a common factor'],
    ], ['Turn "irrational" into an equation between whole numbers, then look at prime factors.', `The two sides of $${a}^${m} = ${b}^${n}$ are built from different primes, so they cannot be equal.`]);
  },
  root: (r) => {
    const p = pick(r, [2, 3, 5, 7, 11, 13]), s = pick(r, [1, 1, 2, 3, 5, 6, 7, 10, 11, 13, 14, 15].filter((t) => t % p)), N = p * s, [a, b, c] = pick(r, [['a', 'b', 'c'], ['m', 'n', 'k'], ['u', 'v', 'w'], ['x', 'y', 'z']]), sb = s === 1 ? `${b}^2` : `${s}${b}^2`;
    return chain(r, `$\\sqrt{${N}}$ is irrational.`, [
      [`Suppose, for contradiction, that $\\sqrt{${N}} = \\frac{${a}}{${b}}$ with integers $${a}$ and $${b}$ that share no common factor.`, `= \\frac{${a}}{${b}}$`],
      [`Square $\\sqrt{${N}} = \\frac{${a}}{${b}}$ and clear the fraction: $${a}^2 = ${N}${b}^2$.`, `$${a}^2 = ${N}${b}^2$`, `= \\frac{${a}}{${b}}$`],
      [`In $${a}^2 = ${N}${b}^2$ the right side is a multiple of the prime $${p}$. So $${p}$ divides $${a}^2$, and hence $${a}$. Write $${a} = ${p}${c}$.`, `$${a} = ${p}${c}$`, `$${a}^2 = ${N}${b}^2$`],
      [`Put $${a} = ${p}${c}$ into the equation and divide by $${p}$: $${p}${c}^2 = ${sb}$.`, `$${p}${c}^2 = ${sb}$`, `$${a} = ${p}${c}$`],
      [`By $${p}${c}^2 = ${sb}$, the prime $${p}$ divides $${sb}$${s === 1 ? '' : `. It does not divide $${s}$, so it divides $${b}^2$`}. Hence $${p} \\mid ${b}$.`, `$${p} \\mid ${b}$`, `$${p}${c}^2 = ${sb}$`],
      [`With $${p} \\mid ${b}$, the prime $${p}$ is a common factor of $${a}$ and $${b}$, which were chosen to have none: contradiction.`, null, `$${p} \\mid ${b}$`],
    ], [`The prime $${p}$ divides $${N}$ exactly once. That is what makes the second half work.`, 'A prime that divides a square divides the number itself.']);
  },
  euclid: (r) => {
    const N = pick(r, ['N', 'M', 'Q', 'P']), q = pick(r, ['q', 'r']), list = 'p_1, p_2, \\dots, p_k', prod = 'p_1p_2\\cdots p_k';
    return chain(r, 'There are infinitely many primes.', [
      [`Suppose, for contradiction, that there are only finitely many primes, and list them all: $${list}$.`, `$${list}$`],
      [`Multiply the whole list $${list}$ together and add one: $${N} = ${prod} + 1$.`, `$${N} = ${prod} + 1$`, `$${list}$`],
      [`The number $${N} = ${prod} + 1$ is greater than $1$, so it has a prime factor $${q}$.`, `prime factor $${q}$`, `$${N} = ${prod} + 1$`],
      [`The prime factor $${q}$ is on the list, because the list holds every prime. So it divides the product as well as $${N}$. Call this fact (D).`, '(D)', `prime factor $${q}$`],
      [`By (D), $${q}$ divides the difference of the two numbers, which is $1$. No prime divides $1$: contradiction.`, null, '(D)'],
    ], [`$${N}$ need not be prime itself. The proof only needs one prime factor of it.`, 'That factor cannot be on the list, since dividing by a listed prime leaves remainder $1$.']);
  },
};
const br = (n) => (n < 0 ? `(${n})` : `${n}`);
const builds = [
  [1500, 100, (r) => { const t = r(); return byContra[t < 0.55 ? 'lin' : t < 0.8 ? 'sum' : 'least'](r); }],
  [1800, 130, (r) => { const t = r(); return byContra[t < 0.68 ? 'log' : t < 0.97 ? 'root' : 'euclid'](r); }],
];

// ---------- 9. Counterexamples
const testObjects = [[1300, 60, (r) => {
  const [H, C] = sample(r, NP(r), 2), cls = (n) => (!H[1](n) ? 'N' : C[1](n) ? 'E' : 'C'), all = range(1, 40), by = { C: all.filter((n) => cls(n) === 'C'), E: all.filter((n) => cls(n) === 'E'), N: all.filter((n) => cls(n) === 'N') };
  if (!by.N.length || by.C.length + by.E.length < 2) return null;
  const ns = shuffle(r, uniq([...sample(r, by.N, Math.min(2, by.N.length)), ...sample(r, by.C, Math.min(2, by.C.length)), ...sample(r, by.E, Math.min(2, by.E.length))])).slice(0, 4);
  if (ns.length < 4 || uniq(ns.map(cls)).length < 2) return null;
  return sort(r, `Claim: every whole number that is ${H[0]} is ${C[0]}. What does each number do to the claim?`, 'C counterexample, E example that fits, N says nothing', ns.map((n) => [`$${n}$`, cls(n)]), ['A counterexample must satisfy the hypothesis and fail the conclusion.', `A number that is not ${H[0]} says nothing about the claim, whatever else is true of it.`, ...ns.map((n, i) => `(${i + 1}) $${n}$ is ${H[1](n) ? '' : 'not '}${H[0]}${H[1](n) ? ` and ${C[1](n) ? '' : 'not '}${C[0]}` : ''}.`)].slice(0, 5));
}]];
/** Statements about real numbers: [statement, true?, why or where it fails]. */
const REALS = (r) => {
  const k = int(r, 1, 7), c = int(r, 2, 9);
  return [
    [`$x^2 + ${k * k} \\ge ${2 * k}x$`, true, `it is $(x - ${k})^2 \\ge 0$ rearranged`], ['$|x| \\ge x$', true, 'equal for $x \\ge 0$, and a positive number beats a negative one otherwise'], [`$x^2 - x + ${c} > 0$`, true, `it is $(x - \\frac{1}{2})^2$ plus a positive number`],
    ['$|x + y| \\le |x| + |y|$', true, 'the triangle inequality'], ['$x^2 + y^2 \\ge 2xy$', true, 'it is $(x - y)^2 \\ge 0$ rearranged'], ['$(x + y)^2 \\ge 4xy$', true, 'it is $(x - y)^2 \\ge 0$ rearranged'], ['$|x|^2 = x^2$', true, 'squaring removes the sign'],
    ['If $x > y$, then $x^3 > y^3$', true, 'cubing keeps the order of all real numbers'], [`If $x^2 < ${c * c}$, then $x < ${c}$`, true, `$x \\ge ${c}$ would give $x^2 \\ge ${c * c}$`], [`If $x > ${c}$, then $x^2 > ${c * c}$`, true, 'both sides are positive, so squaring keeps the order'],
    ['$x^2 \\ge x$', false, '$x = \\frac{1}{2}$'], ['$x^2 > 0$', false, '$x = 0$'], ['$\\sqrt{x^2} = x$', false, '$x = -1$'], ['$|x + y| = |x| + |y|$', false, '$x = 1$, $y = -1$'], ['$(x + y)^2 = x^2 + y^2$', false, '$x = y = 1$'], ['$(x + y)^2 \\ge x^2 + y^2$', false, '$x = 1$, $y = -1$'],
    ['$x^3 \\ge x$', false, '$x = \\frac{1}{2}$'], [`$x^2 \\ge ${c}x$`, false, '$x = 1$'], [`$${c}x \\ge x$`, false, '$x = -1$'], ['$x^4 \\ge x^2$', false, '$x = \\frac{1}{2}$'],
    ['If $x > y$, then $x^2 > y^2$', false, '$x = 0$, $y = -1$'], ['If $x^2 = y^2$, then $x = y$', false, '$x = 1$, $y = -1$'], ['If $xy = 0$, then $x = 0$', false, '$x = 1$, $y = 0$'], [`If $x^2 > ${c * c}$, then $x > ${c}$`, false, `$x = -${c + 1}$`],
    [`If $x < y$, then $-${c}x < -${c}y$`, false, '$x = 0$, $y = 1$'], [`If $x < ${k}$, then $x^2 < ${k * k}$`, false, `$x = -${k + 1}$`], ['If $x < y$, then $\\frac{1}{x} > \\frac{1}{y}$', false, '$x = -1$, $y = 1$'],
  ];
};
const testCases = [[1600, 90, (r) => {
  const its = sample(r, REALS(r), 4); if (its.every((x) => x[1])) return null;
  return tf(r, 'Here $x$ and $y$ stand for arbitrary real numbers. Which statements hold for all of them?', its.map(([s, v]) => [s, v]), ['Before believing a claim about all real numbers, try the standard test cases: $0$, $1$, $-1$, a fraction between $0$ and $1$, a large negative number, and two numbers of opposite sign.', ...its.map(([, v, why], i) => (v ? `(${i + 1}) True: ${why}.` : `(${i + 1}) False: try ${why}.`))]);
}]];
const dropped = [
  [1450, 80, (r) => {
    const kind = pick(r, ['prime', 'prime', 'coprime', 'lcm']), row = [];
    const spec = { prime: ['if a prime $p$ divides $ab$, then $p$ divides $a$ or $b$', 'prime', 'if $n$ divides $ab$, then $n$ divides $a$ or $b$', '(n, a, b)', (n, a, b) => ((a * b) % n ? 'N' : a % n === 0 || b % n === 0 ? 'K' : 'R')], coprime: ['if $\\gcd(n, a) = 1$ and $n$ divides $ab$, then $n$ divides $b$', 'the condition on the greatest common divisor', 'if $n$ divides $ab$, then $n$ divides $b$', '(n, a, b)', (n, a, b) => ((a * b) % n ? 'N' : b % n === 0 ? 'K' : 'R')], lcm: ['if $\\gcd(a, b) = 1$ and both $a$ and $b$ divide $n$, then $ab$ divides $n$', 'the condition on the greatest common divisor', 'if $a$ and $b$ both divide $n$, then $ab$ divides $n$', '(a, b, n)', (a, b, n) => (n % a || n % b ? 'N' : n % (a * b) === 0 ? 'K' : 'R')] }[kind];
    for (let i = 0; i < 60 && row.length < 4; i++) { const t = kind === 'lcm' ? [int(r, 2, 9), int(r, 2, 9), int(r, 4, 48)] : [int(r, 2, 15), int(r, 2, 12), int(r, 2, 12)], v = spec[4](...t), want = ['R', 'K', 'N', pick(r, ['R', 'K'])][row.length]; if (v === want && !row.some((x) => x[0].join() === t.join())) row.push([t, v]); }
    if (row.length < 4) return null; const its = shuffle(r, row);
    return sort(r, `Theorem: ${spec[0]}. Someone drops ${spec[1]} and claims: ${spec[2]}. What does each triple $${spec[3]}$ do to the new claim?`, 'R refutes it, K keeps it (hypothesis and conclusion both hold), N tests nothing', its.map(([t, v]) => [`$(${t.join(', ')})$`, v]), ['A hypothesis is needed if, without it, some object meets what is left of the hypotheses and fails the conclusion.', 'An object that fails the remaining hypothesis tests nothing. An object for which the conclusion holds anyway shows nothing either.', `Here ${its.map(([t, v]) => `$(${t.join(', ')})$ is ${v}`).join(', ')}.`]);
  }],
  [1750, 100, (r) => {
    const mk = () => { const a = int(r, -6, 6), b = a + int(r, 2, 8), c = nonzero(r, -5, 5), d = int(r, -6, 6), m = int(r, a + 1, b - 1), lin = plus([times(c, 'x'), `${d}`].filter((s) => s !== '0')); return pick(r, [
      [`$f(x) = ${lin}$ on $[${a}, ${b}]$`, 'M'], [`$f(x) = ${lin}$ on $(${a}, ${b})$`, 'E'], [`$f(x) = ${lin}$ on $[${a}, ${b})$`, c > 0 ? 'E' : 'M'], [`$f(x) = ${lin}$ on $(${a}, ${b}]$`, c > 0 ? 'M' : 'E'],
      [`$f(x) = -(x ${m < 0 ? '+' : '-'} ${Math.abs(m)})^2$ on $(${a}, ${b})$`.replace('(x - 0)', 'x').replace('(x + 0)', 'x'), 'M'], [`$f(x) = ${lin}$ on $[${a}, \\infty)$`, c > 0 ? 'B' : 'M'], [`$f(x) = ${lin}$ on $(-\\infty, ${b}]$`, c > 0 ? 'M' : 'B'],
      [`$f(x) = x$ for $x < ${b}$ and $f(${b}) = ${a}$, on $[${a}, ${b}]$`, 'C'], [`$f(x) = x$ for $x < ${b}$ and $f(${b}) = ${b + 1}$, on $[${a}, ${b}]$`, 'M'], [`$f(x) = \\frac{1}{x ${a < 0 ? '+' : '-'} ${Math.abs(a)}}$ on $(${a}, ${b}]$`.replace('x - 0', 'x').replace('x + 0', 'x'), 'E'],
    ]); };
    const its = range(1, 4).map(mk); if (uniq(its.map((x) => x[1])).length < 3 || uniq(its.map((x) => x[0].replace(/[-\d]/g, ''))).length < 4) return null;
    return sort(r, 'A continuous function on a closed, bounded interval has a maximum. For each function below: does it have a maximum on the set given, and if not, which hypothesis fails?', 'M has a maximum, else what fails: C continuity, E closed ends, B bounded interval', its, ['Each hypothesis blocks one way of escaping: a jump (continuity), creeping up to a missing end point (closed), running off for ever (bounded).', 'Dropping a hypothesis lets the conclusion fail. It does not force it to: a function that falls towards the open end still has its maximum.', ...its.map(([s, v], i) => `(${i + 1}) ${v === 'M' ? 'has a maximum' : v === 'C' ? 'jumps down at the right end, so the values creep up to a number never reached' : v === 'E' ? 'creeps up towards an end point that is missing' : 'grows without bound'}${s.length < 0 ? '' : ''}.`)].slice(0, 6));
  }],
];
const pm = (M) => `\\begin{pmatrix} ${M[0][0]} & ${M[0][1]} \\\\ ${M[1][0]} & ${M[1][1]} \\end{pmatrix}`, mul = (A, B) => [0, 1].map((i) => [0, 1].map((j) => A[i][0] * B[0][j] + A[i][1] * B[1][j])), zero = (M) => M.flat().every((t) => t === 0), eq = (A, B) => A.flat().join() === B.flat().join();
const matrices = [[1650, 100, (r) => {
  if (r() < 0.4) {
    const a = nonzero(r, -4, 4), b = nonzero(r, -4, 4), k = int(r, -3, 3), t = nonzero(r, -2, 2), A = [[a, b], [k * a, k * b]], R = [[b, t * b], [-a, -t * a]], s = nonzero(r, -3, 3);
    const W = [[[[0, 0], [0, 0]], 'The zero matrix proves nothing: the claim allows $B = 0$.'], [[[k, -1], [t * k, -t]], 'For this one $BA = 0$, but the product asked about is $AB$.'], [[[a, k * a], [b, k * b]], 'This is the transpose of $A$, and $A$ times it is not zero.'], [[[s, 0], [0, s]], 'A multiple of the identity just rescales $A$.'], [[[b, a], [-a, b]], 'Only its first column is sent to zero.']].filter(([M]) => !zero(mul(A, M)) || zero(M));
    return mc(r, `Let $A = ${pm(A)}$. Which $B$ shows that $AB = 0$ does not force $A = 0$ or $B = 0$?`, `$${pm(R)}$`, W.map(([M, y]) => [`$${pm(M)}$`, y]), [`A counterexample needs $B \\ne 0$ with $AB = 0$. Each column of $B$ must be sent to zero by $A$.`, `Both rows of $A$ are multiples of $(${a}, ${b})$, so $A$ kills the column $(${b}, ${-a})$ and its multiples.`, 'Numbers have no such pairs: this is a counterexample to carrying a rule over from numbers to matrices.']);
  }
  const A = [[int(r, -3, 4), nonzero(r, -3, 4)], [nonzero(r, -3, 4), int(r, -3, 4)]], s = nonzero(r, -3, 3), u = nonzero(r, -2, 2), R = [[int(r, -2, 3), nonzero(r, -3, 3)], [int(r, -3, 3), int(r, -2, 3)]], AA = mul(A, A);
  if (eq(mul(A, R), mul(R, A))) return null;
  const W = [[[[s, 0], [0, s]], 'A multiple of the identity commutes with every matrix.'], [AA, 'This is $A^2$, and $A$ commutes with its own powers.'], [[[A[0][0] + s, A[0][1]], [A[1][0], A[1][1] + s]], 'This is $A$ plus a multiple of the identity, which commutes with $A$.'], [[[u * A[0][0], u * A[0][1]], [u * A[1][0], u * A[1][1]]], 'This is a multiple of $A$, which commutes with $A$.']].filter(([M]) => !eq(M, R));
  return mc(r, `Let $A = ${pm(A)}$. Which $B$ is a counterexample to the claim "$AB = BA$ for all $2 \\times 2$ matrices"?`, `$${pm(R)}$`, W.map(([M, y]) => [`$${pm(M)}$`, y]), ['A counterexample needs one $B$ with $AB \\ne BA$. Most matrices will do, but the natural first guesses will not.', 'Multiples of the identity, and anything built from $A$ itself (its powers, its multiples, $A$ plus a multiple of the identity), all commute with $A$.', `For the right choice, $AB = ${pm(mul(A, R))}$ and $BA = ${pm(mul(R, A))}$.`]);
}]];

export default {
  7: [
    { id: 'truth-of-implications', name: 'When is "if ... then" true?', lesson: '7', rungs: implications },
    { id: 'contrapositive-statements', name: 'Write the contrapositive', lesson: '7', rungs: contra },
    { id: 'direction-errors', name: 'Proofs that run the wrong way', rungs: direction },
  ],
  8: [
    { id: 'phantom-contradictions', name: 'Surprising or impossible?', rungs: [phantom(['Z'], 'n', 4, 1450, 80), phantom(['Q', 'R'], 'x', 4, 1700, 100)] },
    { id: 'root-argument-reach', name: 'Where the root argument works', lesson: '8', rungs: rootReach },
    { id: 'build-contradictions', name: 'Order a proof by contradiction', lesson: '8', rungs: builds },
  ],
  9: [
    { id: 'test-objects', name: 'Counterexample, example or neither', rungs: testObjects },
    { id: 'standard-test-cases', name: 'Try the standard test cases', rungs: testCases },
    { id: 'drop-a-hypothesis', name: 'Which hypothesis is needed?', lesson: '9', rungs: dropped },
    { id: 'matrix-counterexamples', name: 'Counterexamples among matrices', rungs: matrices },
  ],
};
