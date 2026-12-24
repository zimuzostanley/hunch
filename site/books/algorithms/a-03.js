// Chapter 3: the five notations, their algebra, and reading growth off a program.
import { S, arrange, big, co, code, fixed, flawed, int, lg, num, nums, pick, pickOf, range, sample, shuffle } from './a-kit.js';
import { HARD } from './a-hard.js';

const SETS = ['O, Ω and Θ', 'O and o only', 'Ω and ω only', 'O only', 'Ω only', 'none of the five'];
const pw = (c, p) => `${co(c)}n${p === 1 ? '' : p > 9 ? `^{${p}}` : `^${p}`}`;
/** Two functions and which of the five relations hold between them. */
const five = (r) => { const p = int(r, 2, 4), c = int(r, 2, 30), d = int(r, 2, 90), e = int(r, 1, 40), kind = int(r, 0, 5), parity = r() < 0.5 ? ['even', 'odd'] : ['odd', 'even'], split = (a, b) => `${a} for ${parity[0]} n and ${b} for ${parity[1]} n`, up = p + int(r, 1, 2);
  const cases = [
    [`$f(n) = ${pw(c, p)} + ${pw(d, p - 1)}$`, `$g(n) = ${pw(e, p)}$`, 'The top powers agree, so f/g settles at a positive constant. Each bounds the other.'],
    r() < 0.5 ? [`$f(n) = ${pw(d, p)} \\lg n$`, `$g(n) = ${pw(1, p + 1)}$`, 'The ratio is a constant times (lg n)/n, which tends to 0. So f is O of g and even little-o.'] : [`$f(n) = ${pw(d, p)}$`, `$g(n) = ${pw(1, p)} \\lg n$`, 'The ratio is a constant over lg n. It tends to 0, slowly, and slowly is enough.'],
    r() < 0.5 ? [`$f(n) = ${pw(1, p)} \\lg n$`, `$g(n) = ${pw(d, p)}$`, 'The ratio is lg n over a constant. It grows without bound, so no constant can cap f by g.'] : [`$f(n) = 2^n$`, `$g(n) = ${pw(d, p + 6)}$`, 'An exponential outgrows every power, so f/g grows without bound.'],
    [`f(n) = ${split(`$${pw(c, p)}$`, `$${pw(d, p - 1)}$`)}`, `$g(n) = ${pw(e, p)}$`, `f never exceeds a constant times g, so O holds. For ${parity[0]} n the ratio stays constant, which rules out little-o. For ${parity[1]} n it sinks to 0, which rules out Ω.`],
    [`f(n) = ${split(`$${pw(c, up)}$`, `$${pw(d, p)}$`)}`, `$g(n) = ${pw(e, p)}$`, `f is never below a constant times g, so Ω holds. For ${parity[1]} n the ratio stays constant, so ω fails. For ${parity[0]} n it grows without bound, so O fails.`],
    [`f(n) = ${split(`$${pw(c, p + 1)}$`, `$${pw(d, p - 1)}$`)}`, `$g(n) = ${pw(e, p)}$`, `For ${parity[0]} n the ratio f/g grows without bound, for ${parity[1]} n it sinks to 0. Neither function bounds the other: growth has no trichotomy.`],
  ][kind];
  return fixed(`Let ${cases[0]}, and ${cases[1]}. Which of the statements f = O(g), f = Ω(g), f = Θ(g), f = o(g), f = ω(g) are true?`, SETS, kind, [cases[2], 'O and Ω need one constant from some point on, for every later n. The little ones need the inequality for every constant.', 'Exceptions that never stop coming count, even if they are only every second n.'], { data: { kind } }); };

const REL = ['O', 'Ω', 'Θ', 'o', 'ω'], holds = { O: (a, b) => a <= b, Ω: (a, b) => a >= b, Θ: (a, b) => a === b, o: (a, b) => a < b, ω: (a, b) => a > b };
/** What must hold, given two or three facts. Decided by trying every order of the growth rates. */
const follow = (r) => { const nm = shuffle(r, pick(r, [['f', 'g', 'h'], ['p', 'q', 's'], ['f', 'g', 'T'], ['a', 'b', 'c'], ['u', 'v', 'w']])), k = int(r, 2, 3), tight = r() < 0.3, turn = { O: 'Ω', Ω: 'O', Θ: 'Θ' }, [A, B, C] = shuffle(r, [0, 1, 2]), facts = tight ? shuffle(r, pick(r, [[[A, 'Θ', B], [B, 'Θ', C]], [[A, 'O', B], [B, 'O', C], [C, 'O', A]], [[A, 'Θ', B], [A, 'O', C], [C, 'O', B]], [[A, 'O', B], [B, 'O', A], [B, pick(r, REL), C]]])).map(([a, x, b]) => (turn[x] && r() < 0.5 ? [b, turn[x], a] : [a, x, b])) : range(1, k).map((i) => { const [a, b] = i === 1 ? [0, 1] : i === 2 ? (r() < 0.5 ? [1, 2] : [2, 1]) : pick(r, [[0, 2], [2, 0]]); return [a, pick(r, REL), b]; });
  const worlds = range(1, 27).map((i) => [i % 3, Math.floor(i / 3) % 3, Math.floor(i / 9) % 3]).filter((w) => facts.every(([a, x, b]) => holds[x](w[a], w[b]))); if (!worlds.length) return null;
  const say = ([a, x, b]) => `$${nm[a]} = ${{ O: 'O', Ω: '\\Omega', Θ: '\\Theta', o: 'o', ω: '\\omega' }[x]}(${nm[b]})$`, plus = ([a, b]) => `$${nm[a]} + ${nm[b]} = \\Theta(${nm[b]})$`;
  const all = [[0, 2], [2, 0], [0, 1], [1, 0], [1, 2], [2, 1]].flatMap(([a, b]) => [...REL.map((x) => [say([a, x, b]), worlds.every((w) => holds[x](w[a], w[b]))]), [plus([a, b]), worlds.every((w) => w[a] <= w[b])]]), given = facts.map(say), far = all.filter(([s]) => !given.includes(s)), yes = far.filter((c) => c[1]), no = far.filter((c) => !c[1]), link = yes.filter(([s]) => s.includes(nm[0]) && s.includes(nm[2])); if (!yes.length || no.length < 3) return null;
  const equal = tight ? yes.filter(([s]) => /^\$\w = \\Theta/.test(s)) : []; if (tight && !equal.length) return null;
  const strict = (link.length ? link : yes).filter(([s]) => /= (o|\\omega)\(/.test(s));
  const right = pick(r, tight ? equal : strict.length && r() < 0.7 ? strict : link.length ? link : yes)[0], w =sample(r, no, 3).map((c) => c[0]);
  return pickOf(r, `All functions here are positive powers of n times constants. Given that ${given.length > 2 ? `${given[0]}, ${given[1]} and ${given[2]}` : given.join(' and ')}, which of these must be true?`, right, w, ['Read the five as comparisons of growth rates: O is ≤, Ω is ≥, Θ is =, o is <, ω is >.', `The facts become ${facts.map(([a, x, b]) => `${nm[a]} ${{ O: '≤', Ω: '≥', Θ: '=', o: '<', ω: '>' }[x]} ${nm[b]}`).join(', ')}.`, `${right} follows${right.includes('+') ? ', because a sum grows like its larger part' : ''}. For each of the others there are growth rates that fit the facts and make it false.`, 'Chains carry over as they do for numbers. So does a strict step anywhere in a chain: it makes the whole chain strict.'], { data: { facts } }); };

/** Three short proofs from the definition, with constants that can be mixed up. */
const combine = (r) => { const a = int(r, 2, 12), b = int(r, 2, 12), n1 = int(r, 2, 60), n2 = int(r, 2, 60), M = Math.max(n1, n2), m = Math.min(n1, n2); if (n1 === n2 || a + b === a * b || a === b) return null; const late = `At n = ${m} only one of the two bounds has started. Both hold together from the larger threshold, ${M}.`, k = int(r, 0, 2);
  if (k === 0) return flawed(r, `If $f(n) \\le ${a}g(n)$ for all $n \\ge ${n1}$, and $g(n) \\le ${b}h(n)$ for all $n \\ge ${n2}$, then $f = O(h)$. All functions are positive.`, [
    [`From $n_0 = ${M}$ on, both inequalities hold.`, `From $n_0 = ${m}$ on, both inequalities hold.`, late],
    [`Multiply the second by ${a}: $${a}g(n) \\le ${a * b}h(n)$.`, `Multiply the second by ${a}: $${a}g(n) \\le ${a + b}h(n)$.`, `${a} times ${b}h(n) is ${a * b}h(n). Constants multiply along a chain; they add for a sum of functions.`],
    [`Chaining the two gives $f(n) \\le ${a * b}h(n)$ for all $n \\ge n_0$.`], ['That is the definition of $f = O(h)$: one constant and one threshold.', 'That is the definition of $f = \\Theta(h)$: one constant and one threshold.', 'Only an upper bound was shown. Nothing here keeps f from growing more slowly than h.'],
  ], ['The definition asks for the smallest possible constant.', 'Two inequalities with different constants cannot be chained.'], { data: { a, b, n1, n2 }, moral: 'Every rule about O is proved this way: take the larger threshold, and work out one constant from the old ones.' });
  if (k === 1) return flawed(r, `If $f(n) \\le ${a}g(n)$ for all $n \\ge ${n1}$, and $h(n) \\le ${b}g(n)$ for all $n \\ge ${n2}$, then $f + h = O(g)$. All functions are positive.`, [
    [`Take $n_0 = ${M}$. From there on both inequalities hold.`, `Take $n_0 = ${m}$. From there on both inequalities hold.`, late],
    [`Add them: $f(n) + h(n) \\le ${a}g(n) + ${b}g(n) = ${a + b}g(n)$.`, `Add them: $f(n) + h(n) \\le ${a}g(n) + ${b}g(n) \\le ${Math.max(a, b)}g(n)$.`, `Both terms can be at their limit at once. The sum then needs ${a} + ${b} = ${a + b}, not the larger of the two.`],
    [`So $c = ${a + b}$ and $n_0 = ${M}$ satisfy the definition.`], ['This works for any fixed number of functions, but not for a number of them that grows with n.', 'This works for any number of functions, even for n of them.', 'With n functions the constants add up to something that grows with n, and that is no constant.'],
  ], ['Adding inequalities is allowed only when their thresholds are equal.', 'A sum of two functions grows faster than either, so O(g) is too small.'], { data: { a, b, n1, n2 }, moral: 'This is why only the slowest phase of a program counts. And why it must be a fixed number of phases.' });
  const lo = Math.min(a, b), hi = Math.max(a, b);
  return flawed(r, `If $${lo}g(n) \\le f(n) \\le ${hi}g(n)$ for all $n \\ge ${n1}$, then $g = \\Theta(f)$. All functions are positive.`, [
    [`Divide the left inequality by ${lo}: $g(n) \\le \\tfrac{1}{${lo}}f(n)$.`, `Divide the left inequality by ${lo}: $g(n) \\ge \\tfrac{1}{${lo}}f(n)$.`, `Dividing by a positive number keeps the direction: ${lo}g ≤ f gives an upper bound on g.`],
    [`Divide the right one by ${hi}: $\\tfrac{1}{${hi}}f(n) \\le g(n)$.`],
    [`So $\\tfrac{1}{${hi}}f(n) \\le g(n) \\le \\tfrac{1}{${lo}}f(n)$ for all $n \\ge ${n1}$: the constants for g are $c_1 = \\tfrac{1}{${hi}}$ and $c_2 = \\tfrac{1}{${lo}}$.`, `So the constants for g are $c_1 = \\tfrac{1}{${lo}}$ and $c_2 = \\tfrac{1}{${hi}}$, for all $n \\ge ${n1}$.`, `The lower constant must be the smaller one, and 1/${hi} is smaller than 1/${lo}. Turning the relation round swaps their roles.`],
    ['The same trick fails for O alone: an upper bound on f turns into a lower bound on g.', 'The same trick works for O alone: $f = O(g)$ always gives $g = O(f)$.', `f = O(g) says f ≤ cg, which is g ≥ f/c, a lower bound on g. For example n = O(n²), but n² is not O(n).`],
  ], ['Θ is only defined for functions that grow, so the constants cannot be below 1.', 'The threshold changes when the inequality is turned round.'], { data: { lo, hi, n1 }, moral: 'Θ is symmetric, like = for numbers. O is not, like ≤.' }); };

const contradiction = (r) => { const k = int(r, 1, 6), a = int(r, 1, 30), b = int(r, 2, 40), kind = int(r, 0, 1);
  if (kind === 0) return arrange(r, `$${co(a)}n^${k + 1}$ is not $O(${k === 1 ? 'n' : `n^${k}`})$.`, [
    [`Suppose it were. Then there are constants c and $n_0$ with $${co(a)}n^${k + 1} \\le c\\,${k === 1 ? 'n' : `n^${k}`}$ for all $n \\ge n_0$.`, []],
    [`Divide by $${k === 1 ? 'n' : `n^${k}`}$, which is positive: now $${co(a)}n \\le c$ for all $n \\ge n_0$.`, [0]],
    [`Pick a whole number m larger than both $n_0$ and ${a === 1 ? 'c' : `c/${a}`}.`, [1]],
    [`For n = m this inequality is false, because $${co(a)}m > c$.`, [2]],
    ['So no such constants exist, whichever were proposed.', [3]],
  ], ['To show that no constants work, assume that some do.', 'Then simplify the inequality until it says that a growing thing stays below a fixed one.', 'One n that breaks it, and lies beyond n₀, finishes the argument.'], { data: { k, a } });
  return arrange(r, `$${co(a)}n^{${b}} = o(2^n)$.`, [
    [`Let $q(n) = ${co(a)}n^{${b}} / 2^n$. The claim says that $q(n) \\to 0$.`, []],
    [`Take logarithms of q: $\\lg q(n) = ${a > 1 ? `\\lg ${a} + ` : ''}${b}\\lg n - n$.`, [0]],
    [`Since $\\lg n / n \\to 0$, there is a point after which $${b}\\lg n \\le n/2$.`, []],
    [`From that point on, the logarithm is at most $${a > 1 ? `\\lg ${a} ` : ''}- n/2$, so it tends to $-\\infty$.`, [1, 2]],
    ['A quantity whose logarithm tends to $-\\infty$ tends to 0, which is the claim.', [3]],
  ], ['State what has to be shown as a limit of a ratio, and give the ratio a name.', 'Logarithms turn the power into a factor and the exponential into n.', 'Half of the n is enough to pay for the bent curve. The other half carries the logarithm down.', 'The size of the power never mattered: only that it is fixed.'], { data: { a, b } }); };

// ---------- Growth read off a program.
const G = { 1: '$\\Theta(1)$', lg: '$\\Theta(\\lg n)$', lg2: '$\\Theta(\\lg^2 n)$', n: '$\\Theta(n)$', nlg: '$\\Theta(n \\lg n)$', n2: '$\\Theta(n^2)$', n2lg: '$\\Theta(n^2 \\lg n)$', n3: '$\\Theta(n^3)$' };
const NEAR = { lg: ['lg2', 'n', 'nlg'], lg2: ['lg', 'n', 'nlg', 'n2'], n: ['nlg', 'lg', 'n2', 'lg2'], nlg: ['n', 'n2', 'lg2', 'n2lg'], n2: ['nlg', 'n', 'lg2', 'n3', 'n2lg'], n2lg: ['n2', 'n3', 'nlg'], n3: ['n2', 'n2lg', 'nlg'] };
const loops = (r, deep) => { const [i, j] = pick(r, [['i', 'j'], ['p', 'q'], ['a', 'b'], ['x', 'y'], ['u', 'v'], ['k', 'm'], ['row', 'col']]), m = int(r, 2, 9), k = int(r, 2, 99), s = int(r, 1, 20), z = int(r, 1, 9), forI = `for ${i} = ${s} to n:`, grow_ = [`${i} = 1`, `while ${i} <= n:`], shrink = [`${i} = n`, `while ${i} >= 1:`], inc = `    ${i} = ${m} * ${i}`, dec = `    ${i} = floor(${i} / ${m})`, work = 'work = work + 1';
  const inner = { n: [`    for ${j} = ${z} to n:`, `        ${work}`], i: [`    for ${j} = 1 to ${i}:`, `        ${work}`], rest: [`    for ${j} = ${i} to n:`, `        ${work}`], dbl: [`    ${j} = 1`, `    while ${j} <= n:`, `        ${work}`, `        ${j} = ${m} * ${j}`], dbli: [`    ${j} = 1`, `    while ${j} <= ${i}:`, `        ${work}`, `        ${j} = ${m} * ${j}`], c: [`    for ${j} = 1 to ${k}:`, `        ${work}`] };
  const all = [
    [[forI, ...inner.n], 'n2', 'About n rounds of n steps each.'], [[forI, ...inner.i], 'n2', 'The rounds cost 1, 2, 3 and so on up to n: half a square.'], [[forI, ...inner.rest], 'n2', 'The rounds cost n, n − 1 and so on down to 1: half a square.'],
    [[forI, ...inner.dbl], 'nlg', `Each round multiplies ${j} by ${m} until it passes n: about log n turns.`], [[forI, ...inner.dbli], 'nlg', `Round ${i} takes about log ${i} turns. Half of the rounds have ${i} above n/2, so the total is still n lg n.`], [[forI, ...inner.c], 'n', `Each round costs ${k}, however large n is. A constant, not a growth.`],
    [[...grow_, ...inner.n, inc], 'nlg', `The outer loop has about log n rounds, and each costs n.`], [[...grow_, ...inner.i, inc], 'n', `The rounds cost 1, ${m}, ${m ** 2} and so on up to n. The last one is about as large as all the others together, or larger.`], [[...shrink, ...inner.i, dec], 'n', `The rounds cost n, n/${m}, n/${m ** 2} and so on. That sum stays below 2n.`],
    [[...grow_, ...inner.dbl, inc], 'lg2', `About log n rounds of about log n turns each.`], [[...shrink, ...inner.c, dec], 'lg', `The outer loop has about log n rounds, and each costs ${k}.`], [[...grow_, ...inner.dbli, inc], 'lg2', `The rounds take 1, 2, 3 and so on up to about log n turns: half a square of side log n.`],
    [[...grow_, ...inner.c, inc], 'lg', `The outer loop has about log n rounds, and each costs ${k}.`]];
  if (!deep) return pick(r, all);
  const [a, b] = r() < 0.12 ? shuffle(r, all.filter((x) => x[1] === 'lg')) : sample(r, all, 2), RANK = ['1', 'lg', 'lg2', 'n', 'nlg', 'n2'], top = RANK.indexOf(a[1]) >= RANK.indexOf(b[1]) ? a : b, cls = { n: 1, lg: 0, nlg: 1.1, n2: 2, lg2: 0.1 };
  if (r() < 0.5) { const w = (x) => x.map((l) => l); void cls; return [[...w(a[0]), ...w(b[0])], top[1], `First part: ${G[a[1]]}. Second part: ${G[b[1]]}. They run one after the other, so ${a[1] === b[1] ? 'the sum has the same growth' : 'the larger one is the answer'}.`]; }
  const mul = { n: 'n2', lg: 'nlg', nlg: 'n2lg', n2: 'n3' }, one = pick(r, all.filter((x) => mul[x[1]])); return [[`for t = 1 to n:`, ...one[0].map((l) => `    ${l}`)], mul[one[1]], `The inner part costs ${G[one[1]]}. ${one[2]} It runs n times, so multiply by n.`]; };
const growthOf = (r, deep) => { const want = pick(r, ['lg', 'lg2', 'lg2', 'n', 'nlg', 'n2', 'n2lg', 'n3']); let got = loops(r, deep); if (deep) for (let i = 0; i < 300 && got[1] !== want; i++) got = loops(r, deep); const [lines, cls, why] = got, right = G[cls], wrongs = shuffle(r, NEAR[cls].filter((x) => deep || !['n3', 'n2lg'].includes(x))).slice(0, 3).map((k) => G[k]);
  return pickOf(r, 'How does the final value of work grow with n? It starts at 0.', right, wrongs, [why, `So the count is ${right}.`, deep ? 'One after another: take the larger. One inside the other: multiply, if the inner cost is the same each time.' : 'Add up the rounds. Do not multiply the longest round by the number of rounds without checking that most rounds are that long.'], { ...code(lines), data: { cls } }); };

export default [
  [3, 'The growth of functions',
    S('five-notations', 'O, Ω, Θ, o and ω', '3.2',
      [1350, 70, (r) => { const p = int(r, 1, 3), gap = pick(r, [1, 1, 2]), a = int(r, 1, 40), M = pick(r, [2, 5, 10, 20, 50, 100, 1000]), lim = a * M, N = gap === 1 ? lim + 1 : Math.floor(Math.sqrt(lim)) + 1;
        return num(`To show $${pw(a, p)} = o(${pw(1, p + gap)})$, every constant c > 0 needs its own threshold. For $c = 1/${M}$, what is the smallest whole $n_0$ such that $${pw(a, p)} < \\tfrac{1}{${M}}${pw(1, p + gap)}$ for all $n \\ge n_0$?`, N, [`Divide both sides by $${pw(1, p)}$ and multiply by ${M}: the inequality becomes $${lim} < ${pw(1, gap)}$.`, gap === 1 ? `That holds from n = ${lim} + 1 = ${N} on.` : `${N - 1}² = ${big((N - 1) ** 2)} is not above ${big(lim)}, and ${N}² = ${big(N * N)} is. So $n_0 = ${N}$.`, 'A smaller c needs a larger threshold, but there always is one. That is what separates o from O.'], { data: { p, gap, a, M } }); }],
      [1550, 80, five]),
    S('growth-algebra', 'What follows from what', '3.3',
      [1500, 70, follow],
      [1700, 110, combine]),
    S('growth-by-logs', 'Powers against exponentials', '3.6',
      [1450, 90, (r) => { const a = r() < 0.5 ? int(r, 5, 400) : 10 * int(r, 41, 900), b = pick(r, [2, 2, 4, 8]), e = lg(b); let k = 1; for (let i = 60; i >= 1; i--) if (e * 2 ** i <= a * i) { k = i + 1; break; }
        return num(`At n = 2 the power $n^{${a}}$ is far larger than $${b}^n$. Take $n = 2^k$. What is the smallest whole k from which on $${b}^n > n^{${a}}$, for this k and every larger one?`, k, [`Take logarithms: $${b}^n$ becomes ${e === 1 ? 'n' : `${e}n`}, and $n^{${a}}$ becomes $${a} \\lg n$.`, `With $n = 2^k$ the question is when $${e === 1 ? '' : `${e} \\cdot `}2^k > ${a}k$.`, `At k = ${k - 1}: ${big(e * 2 ** (k - 1))} against ${big(a * (k - 1))}. At k = ${k}: ${big(e * 2 ** k)} against ${big(a * k)}. After that the left side doubles each time and the right side hardly moves.`, 'Compare logarithms, and any power loses to any exponential. The size of the power only decides when.'], { data: { a, b } }); }],
      [1650, 100, contradiction],
      [1950, 150, HARD.slowFast]),
    S('growth-of-loops', 'Reading growth off a program', '3.4',
      [1400, 70, (r) => growthOf(r, false)],
      [1600, 100, (r) => growthOf(r, true)]),
    S('best-and-worst', 'Best case, worst case, every case', '3.5',
      [1400, 70, (r) => { const n = int(r, 5, 60), i = int(r, 1, n - 1), j = int(r, i + 1, n), before = ((i - 1) * (2 * n - i)) / 2, c = before + j - i;
        return nums(`A list has ${n} values, all different except that positions ${i} and ${j} hold the same one. How many comparisons does the code make on this list, and how many on a list of ${n} values that are all different?`, [['This list', c], ['All different', (n * (n - 1)) / 2]], [i > 1 ? `Rows 1 to ${i - 1} find nothing. Row i costs n − i comparisons, together ${before}.` : 'The match is found in row 1.', `Row ${i} stops at j = ${j}, after ${j - i} ${j - i === 1 ? 'comparison' : 'comparisons'}. Total ${c}.`, `With no match every pair is compared: ${n}·${n - 1}/2 = ${(n * (n - 1)) / 2}.`, 'The time depends on the input, not only on its length. It is O(n²) and Ω(1), and no single Θ describes every input.'], { ...code(['for i = 1 to n - 1:', '    for j = i + 1 to n:', '        if A[i] = A[j]:', '            return true', 'return false']), data: { n, i, j } }); }],
      [1600, 100, (r) => { const a = int(r, 1, 9), b = int(r, 6, 400); if (b < 3 * a) return null; let k = 2; while (a * 2 ** k <= b * k) k++; if (k > 16) return null; const n = 2 ** k;
        return nums(`On one machine insertion sort takes exactly $${co(a)}n^2$ ns in the worst case, and merge sort takes exactly $${b}n\\lg n$ ns. From which power of two $n \\ge 4$ on is merge sort always faster? And how many times as fast is it at 16 times that n?`, [['n', n], ['Times as fast', (a * 16 * n) / (b * (k + 4)), 0.01]], [`Divide by n: compare $${co(a)}n$ with $${b}\\lg n$. With $n = 2^k$, that is ${a > 1 ? `${a} · ` : ''}2ᵏ against ${b}k.`, `k = ${k - 1}: ${a * 2 ** (k - 1)} ≤ ${b * (k - 1)}. k = ${k}: ${a * n} > ${b * k}. So n = ${big(n)}.`, `At 16n, k is ${k + 4}: ${big(a * 16 * n)} / ${big(b * (k + 4))} = ${((a * 16 * n) / (b * (k + 4))).toFixed(2)}.`, 'Other constants would move the crossing, but could not remove it: n outgrows any constant times lg n.'], { data: { a, b } }); }]),
  ],
];
