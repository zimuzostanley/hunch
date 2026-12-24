// Ideas of the source that had a section and a lesson but no question of their own: the crowded box with a rounded-up
// share, the covering relation, strong induction out of ordinary induction, and how often a meeting point counts.
import { ASK, SOUND, cast, decoys, int, num, order, pick, plus, range, sample, shuffle, sort, tf, times, uniq } from './lib.js';

const ceil = (m, k) => Math.ceil(m / k);

// ---------- 13: how full the fullest box must be
const SHARE = [['letters are put into', 'pigeonholes', 'pigeonhole', 'letters'], ['guests sit down at', 'tables', 'table', 'guests'], ['files are stored on', 'servers', 'server', 'files'], ['tasks are given to', 'workers', 'worker', 'tasks'], ['integers are sorted by their remainder modulo', null, 'remainder', 'integers']];
const fullest = (r) => {
  const [verb, many, one, things] = pick(r, SHARE), k = int(r, 3, 24), m = int(r, k + 1, 9 * k), t = ceil(m, k);
  return num(`$${m}$ ${verb} $${k}$${many ? ` ${many}` : ''}, in any way at all. What is the largest number $t$ for which this is certain: some ${one} gets at least $t$ ${things}?`, t, [`If every ${one} got at most $${t - 1}$, there would be at most $${k} \\cdot ${t - 1} = ${k * (t - 1)}$ ${things}. But there are $${m}$. So some ${one} gets at least $${t}$.`, `More is not certain: share as evenly as you can, and no ${one} gets more than $${t}$.`, `In one formula: $${m}$ divided by $${k}$, rounded up, is $\\lceil \\frac{${m}}{${k}} \\rceil = ${t}$.`]);
};
const COLOURS = ['red', 'blue', 'green', 'white', 'black'];
const drawEnough = (r) => {
  const k = int(r, 3, 5), have = range(1, k).map(() => int(r, 1, 14)), t = int(r, 2, 8); if (have.filter((x) => x >= t).length < 2 || !have.some((x) => x < t - 1)) return null;
  const worst = have.map((x) => Math.min(x, t - 1)), total = worst.reduce((a, b) => a + b, 0), list = have.map((x, i) => `$${x}$ ${COLOURS[i]}`), few = have.map((x, i) => (x < t - 1 ? COLOURS[i] : null)).filter(Boolean);
  return num(`A bag holds ${list.slice(0, -1).join(', ')} and ${list.at(-1)} balls. You draw without looking. How many must you draw to be certain of $${t}$ balls of one colour?`, total + 1, [`Think of the worst luck: as many balls as possible without $${t}$ of one colour.`, `That is at most $${t - 1}$ of each colour, but no more than there are: $${worst.join(' + ')} = ${total}$.`, `With ${few.join(' and ')} the supply runs out first, so the plain formula with $${k} \\cdot ${t - 1}$ would ask for too many.`, `One more ball has to complete a set: $${total} + 1 = ${total + 1}$.`]);
};

// ---------- 16: b covers a
const divs = (n) => range(1, n).filter((d) => n % d === 0), between = (S, a, b) => S.find((c) => c !== a && c !== b && c % a === 0 && b % c === 0);
const someDivisors = (r, low, high) => { const n = pick(r, [24, 30, 36, 40, 42, 48, 54, 56, 60, 66, 70, 72, 80, 84, 90, 96, 100, 108, 120, 126, 132, 140, 144, 150, 168, 180]), D = divs(n), S = sample(r, D, Math.min(D.length, int(r, low, high))).sort((a, b) => a - b); return S.length < low ? null : S; };
const covers = (r) => {
  const S = someDivisors(r, 6, 8); if (!S) return null; const all = S.flatMap((a) => S.filter((b) => b !== a).map((b) => [a, b])), up = shuffle(r, all.filter(([a, b]) => b % a === 0)), yes = up.filter(([a, b]) => !between(S, a, b)), no = up.filter(([a, b]) => between(S, a, b)), apart = shuffle(r, all.filter(([a, b]) => b > a && b % a !== 0)); if (yes.length < 2 || !no.length || !apart.length) return null;
  const its = shuffle(r, [yes[0], no[0], r() < 0.5 ? yes[1] : apart[0], r() < 0.5 && no[1] ? no[1] : r() < 0.5 ? apart[1] ?? apart[0] : yes[1]]).map(([a, b]) => [`$${b}$ covers $${a}$`, b % a === 0 && !between(S, a, b), b % a ? `$${a}$ does not divide $${b}$` : between(S, a, b) ? `$${between(S, a, b)}$ lies between: $${a} \\mid ${between(S, a, b)} \\mid ${b}$` : 'it is a multiple, and nothing in $S$ lies between']); if (uniq(its.map((x) => x[0])).length < 4) return null;
  return tf(r, `Order $S = \\{${S.join(', ')}\\}$ by divisibility. We say that $b$ covers $a$ if $b$ is above $a$ and nothing in $S$ lies strictly between them. True or false?`, its, ['These are the pairs joined by a line in the diagram. Everything else follows from them by paths.', ...its.map((x, i) => `(${i + 1}) ${x[1] ? 'True' : 'False'}: ${x[2]}.`)]);
};
const countLines = (r) => {
  const S = someDivisors(r, 5, 8); if (!S) return null; const L = S.flatMap((a) => S.filter((b) => b !== a && b % a === 0 && !between(S, a, b)).map((b) => [a, b])), all = S.flatMap((a) => S.filter((b) => b !== a && b % a === 0)).length; if (all === L.length || L.length < 4) return null;
  return num(`Draw the diagram of $S = \\{${S.join(', ')}\\}$, ordered by divisibility: a line from $a$ up to $b$ if $a \\mid b$, $a \\ne b$ and no other member of $S$ lies between. How many lines are there?`, L.length, [`Of the $${all}$ pairs with $a \\mid b$ and $a \\ne b$, leave out those with something between.`, `The lines, from bottom to top: ${S.map((a) => [a, L.filter((x) => x[0] === a).map((x) => x[1])]).filter((x) => x[1].length).map(([a, bs]) => `$${a}$ to $${bs.join(', ')}$`).join('; ')}.`, `That makes $${L.length}$. ${all - L.length === 1 ? 'The one pair left out is a path of lines.' : `The $${all - L.length}$ pairs left out are paths of lines.`}`]);
};

// ---------- 18: strong induction is no new axiom
const IND = { S: 'PQF', n: 'nkj' };
const strongClaim = (b) => `Let $P(${b})$ hold. For each integer $n \\ge ${b}$, let $P(${b}), \\dots, P(n)$ together give $P(n + 1)$. Then $P(n)$ holds for all $n \\ge ${b}$.`;
const byOrdinary = (b) => [`Let $Q(n)$ say that $P(k)$ holds for every integer $k$ with $${b} \\le k \\le n$.`, `The start: $Q(${b})$ says no more than $P(${b})$, which is given.`, `For the step, take any $n \\ge ${b}$ and suppose that $Q(n)$ holds.`, `By $Q(n)$ all of $P(${b}), \\dots, P(n)$ hold. Together they give $P(n + 1)$.`, 'With $Q(n)$ and $P(n + 1)$, every $P(k)$ up to $k = n + 1$ holds. That is $Q(n + 1)$.', `By ordinary induction $Q(n)$ holds for all $n \\ge ${b}$, and $Q(n)$ contains $P(n)$.`];
const byLeast = (b) => [`Suppose that $P(n)$ fails for some $n \\ge ${b}$, and let $F$ be the set of all $n \\ge ${b}$ where it fails.`, `$F$ is a non-empty set of integers that are at least $${b}$, so it has a smallest member $k$.`, `As $P(${b})$ is given, $k > ${b}$.`, `Nothing smaller than $k$ is in $F$, so $P(j)$ holds for every integer $j$ with $${b} \\le j < k$.`, `As $k > ${b}$, these statements start with $P(${b})$ and end with $P(k - 1)$. Together they give $P(k)$.`, 'But $k \\in F$ means that $P(k)$ fails. This is impossible, so $F$ is empty.'];
const STEPS = ['Strong induction only looks stronger. Put all earlier cases into one statement, or look at the smallest failure, and ordinary tools do the work.'];
const noNewAxiom = (r) => { const b = int(r, 0, 12), one = r() < 0.5, T = cast(r, IND, { c: strongClaim(b), l: one ? byOrdinary(b) : byLeast(b), s: [...STEPS, one ? 'The start and the step are two separate jobs, so either may come first. The last line needs both.' : 'That $k$ is not the first number and that everything below it holds are two facts, in either order. The step needs both.'] }); return order(r, T.c, T.l.map((l) => [l]), T.s, one ? [[], [0], [0], [2], [3], [1, 4]] : [[], [0], [1], [1], [2, 3], [4]]); };
const axiomFlaw = (r) => {
  const b = int(r, 0, 12), A = byOrdinary(b), B = byLeast(b), put = (L, o) => L.map((l, i) => o[i] ?? l), bare = strongClaim(b).replace(`Let $P(${b})$ hold. `, '');
  const T = cast(r, IND, { c: strongClaim(b), forms: [{ lines: A }, { lines: B },
    { lines: put(A, { 0: 'Let $Q(n)$ be another name for the statement $P(n)$.', 4: 'As $Q(n + 1)$ is the statement $P(n + 1)$, it holds as well.', 5: `By ordinary induction $Q(n)$ holds for all $n \\ge ${b}$, and that is $P(n)$.` }), bad: 3, why: 'Here $Q(n)$ says nothing about earlier numbers', say: `This $Q(n)$ is only $P(n)$. The step needs all of $P(${b}), \\dots, P(n)$, so $Q(n)$ has to contain them.` },
    { lines: put(A, { 2: `For the step, suppose that $Q(n)$ holds for every $n \\ge ${b}$.` }), bad: 2, why: 'This supposes what is to be proved', say: 'The step may suppose $Q(n)$ for one $n$, whichever it is. To suppose it for all of them leaves nothing to prove.' },
    { claim: `Let $P(n)$ be a statement for each integer $n$. For each $n$, let all $P(k)$ with $k < n$ together give $P(n)$. Then $P(n)$ holds for every integer $n$.`, lines: ['Suppose that $P(n)$ fails for some integer $n$, and let $F$ be the set of all integers where it fails.', '$F$ is a non-empty set of integers, so it has a smallest member $k$.', 'Nothing smaller than $k$ is in $F$, so all earlier statements hold.', 'All statements before $P(k)$ together give $P(k)$.', 'But $k \\in F$ means that $P(k)$ fails. This is impossible, so $F$ is empty.'], bad: 1, why: 'A set of integers may have no smallest member', say: 'The integers go down for ever. If $P(n)$ is false for every $n$, the condition of the claim is met and its end is not.' },
    { claim: bare, lines: [B[0], B[1], B[3], `By the step, all of $P(${b}), \\dots, P(k - 1)$ together give $P(k)$.`, B[5]], bad: 3, why: `The smallest failure may be $${b}$ itself`, say: `For $k = ${b}$ there are no earlier statements, and the step starts only with $P(${b})$. The claim forgot to ask for $P(${b})$.` },
    { lines: put(B, { 1: '$F$ is a non-empty set of integers, so it has a largest member $k$.', 3: `So $P(j)$ holds for every integer $j$ with $${b} \\le j < k$.` }), bad: 1, why: 'A set of integers may have no largest member', say: 'The failures could go on for ever. The argument needs the smallest one, because only then does everything before it hold.' }],
  extra: ['The statement $P(n + 1)$ has not been defined', 'Two different numbers could both be the smallest'], s: STEPS });
  const good = T.forms.filter((f) => f.bad === undefined), wrong = T.forms.filter((f) => f.bad !== undefined), f = r() < 0.3 ? pick(r, good) : pick(r, wrong), isBad = f.bad !== undefined, pool = uniq([...wrong.map((x) => x.why), ...T.extra]).filter((w) => w !== f.why), because = isBad ? shuffle(r, [f.why, ...decoys(r, f.why, pool)]) : sample(r, pool, 3);
  return { kind: 'flaw', ask: ASK, claim: f.claim ?? T.c, lines: f.lines, bad: isBad ? f.bad : -1, because, right: isBad ? because.indexOf(f.why) : -1, steps: isBad ? [`Line ${f.bad + 1} fails. ${f.say}`, ...T.s] : [SOUND, ...T.s] };
};

// ---------- 24: how often a meeting point counts
const cubic = (c) => plus(c.map((k, i) => (!k ? '' : i < 3 ? times(k, ['x^3', 'x^2', 'x'][i]) : `${k}`)).filter(Boolean)), root = (a) => (a === 0 ? 'x' : `(x ${a < 0 ? '+' : '-'} ${Math.abs(a)})`);
const meets = (r) => {
  const shape = pick(r, [[2, 1], [2, 1], [3], [1, 1, 1], [1, 1, 1]]), rs = sample(r, range(-5, 5), shape.length), list = rs.flatMap((a, i) => Array(shape[i]).fill(a)), [a, b, c] = list, m = int(r, -6, 6), k = int(r, -9, 9), D = [1, -(a + b + c), a * b + b * c + c * a, -a * b * c], F = [1, D[1], D[2] + m, D[3] + k]; if (!m && !k) return null;
  const off = sample(r, range(-5, 5).filter((x) => !rs.includes(x)), rs.length === 1 ? 2 : 1), xs = shuffle(r, [...rs, ...off]), its = xs.map((x) => { const n = list.filter((y) => y === x).length; return [`$x = ${x}$`, 'NSDT'[n], n]; }); if (uniq(its.map((x) => x[1])).length < 2) return null;
  const fac = rs.map((x, i) => `${root(x)}${shape[i] > 1 ? `^${shape[i]}` : ''}`).join('');
  return sort(r, `The curve $y = ${cubic(F)}$ and the line $y = ${plus([m ? times(m, 'x') : '', k ? `${k}` : ''].filter(Boolean))}$. What happens at each place?`, 'N they do not meet, S they meet and it counts once, D it counts twice, T it counts three times', its, [`Subtract the line from the curve and factor: $${cubic(D)} = ${fac}$.`, 'The exponent of a factor says how often its point counts. At $1$ the curve crosses, at $2$ it touches and turns back, at $3$ it touches and crosses.', its.map((x, i) => `(${i + 1}) ${x[1]}: ${x[2] ? `the factor $${root(xs[i])}$ occurs ${['once', 'twice', 'three times'][x[2] - 1]}` : 'no factor is $0$ there'}.`).join(' '), 'Counted in this way there are $3 \\cdot 1 = 3$ meeting points, the product of the two degrees. That is a case of Bézout’s theorem.']);
};

const Sk = (id, name, lesson, rungs) => ({ id, name, lesson, rungs });
export default {
  13: [Sk('fullest-box', 'How full must the fullest box be?', '13.4', [[1450, 60, fullest], [1650, 100, drawEnough]])],
  16: [Sk('covering-pairs', 'What lies directly above', '16.2', [[1500, 100, covers], [1650, 130, countLines]])],
  18: [Sk('no-new-axiom', 'Strong induction out of ordinary', '18.1', [[1700, 150, noNewAxiom], [1850, 150, axiomFlaw]])],
  24: [Sk('how-often-they-meet', 'How often does a point count?', '24.1', [[1750, 150, meets]])],
};

