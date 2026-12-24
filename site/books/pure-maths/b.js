// Chapters 4 to 6, the deeper pass: quantifier games, negation, and definitions used in both directions.
import { chain, gcd, int, lcm, mc, nonzero, num, pick, plus, range, sample, shuffle, sort, tf, times, uniq } from './lib.js';

// ---------- 4. Quantifiers
const DOM = { N: '\\mathbb{N}', Z: '\\mathbb{Z}', R: '\\mathbb{R}' };
/** Two-move games over the domain D. q: who is written first ('AE' is for-all-x, exists-y; 'EA' is exists-y, for-all-x), p: the condition, win: P or C, move: the winner's reply, as TeX. */
const GAMES = [
  (r, D) => { const c = int(r, 2, 9); return { q: 'AE', p: `x + y = ${c}`, ...(D === 'N' ? { win: 'C', move: `${c}`, why: `$x = ${c}$ would need $y = 0$` } : { win: 'P', move: `${c} - x`, why: `reply $y = ${c} - x$` }) }; },
  (r, D) => { const c = int(r, 2, 9), m = D === 'N' ? `${c}` : `${c + 1} - y`; return { q: 'EA', p: `x + y = ${c}`, win: 'C', move: m, why: `against any $y$, play $x = ${m}$` }; },
  () => ({ q: 'AE', p: 'x < y', win: 'P', move: 'x + 1', why: 'reply $y = x + 1$' }),
  () => ({ q: 'EA', p: 'x < y', win: 'C', move: 'y', why: 'against any $y$, play $x = y$' }),
  (r, D) => ({ q: 'EA', p: 'y \\le x', ...(D === 'N' ? { win: 'P', move: '1', why: '$y = 1$ is the smallest natural number' } : { win: 'C', move: 'y - 1', why: 'against any $y$, play $x = y - 1$' }) }),
  (r, D) => ({ q: 'AE', p: 'y < x', ...(D === 'N' ? { win: 'C', move: '1', why: 'nothing in $\\mathbb{N}$ is below $x = 1$' } : { win: 'P', move: 'x - 1', why: 'reply $y = x - 1$' }) }),
  (r, D) => { const c = int(r, 1, 8); return { q: 'AE', p: `xy = ${c}`, win: 'C', move: D === 'N' ? `${c + 1}` : '0', why: D === 'N' ? `$x = ${c + 1}$ is too big to divide $${c}$` : '$x = 0$ makes the product $0$' }; },
  (r, D) => ({ q: 'EA', p: 'xy = 0', ...(D === 'N' ? { win: 'C', move: '1', why: 'a product of natural numbers is at least $1$' } : { win: 'P', move: '0', why: '$y = 0$ works for every $x$' }) }),
  (r, D) => { const a = int(r, 2, 6); return { q: 'AE', p: `${a}y = x`, ...(D === 'R' ? { win: 'P', move: `\\frac{x}{${a}}`, why: `reply $y = \\frac{x}{${a}}$` } : { win: 'C', move: '1', why: `$x = 1$ is not a multiple of $${a}$` }) }; },
  (r) => { const a = int(r, 2, 6); return { q: 'AE', p: `y = ${a}x`, win: 'P', move: `${a}x`, why: `reply $y = ${a}x$` }; },
  (r, D) => ({ q: 'AE', p: 'y^2 = x', win: 'C', move: D === 'R' ? '-1' : '2', why: D === 'R' ? '$x = -1$ is not a square' : '$x = 2$ is not a square of a whole number' }),
  (r, D) => { const c = int(r, 1, 9); return { q: 'EA', p: `x^2 + y \\ge ${c}`, win: 'P', move: `${c}`, why: `$y = ${c}$ works, since $x^2 \\ge 0$` }; },
  (r, D) => { const c = int(r, 1, 9); return { q: 'EA', p: `x + y > ${c}`, ...(D === 'N' ? { win: 'P', move: `${c}`, why: `$y = ${c}$ works, since $x \\ge 1$` } : { win: 'C', move: `${c} - y`, why: `against any $y$, play $x = ${c} - y$` }) }; },
  (r, D) => ({ q: 'AE', p: 'x < y < x + 1', ...(D === 'R' ? { win: 'P', move: 'x + \\frac{1}{2}', why: 'reply $y = x + \\frac{1}{2}$' } : { win: 'C', move: '1', why: 'no whole number lies strictly between $1$ and $2$' }) }),
  () => ({ q: 'AE', p: 'y^2 > x', win: 'P', move: 'x^2 + 1', why: 'reply $y = x^2 + 1$' }),
  () => ({ q: 'EA', p: 'xy = x', win: 'P', move: '1', why: '$y = 1$ works for every $x$' }),
  (r, D) => ({ q: 'EA', p: 'x + y = x', ...(D === 'N' ? { win: 'C', move: '1', why: 'it would need $y = 0$, which is not in $\\mathbb{N}$' } : { win: 'P', move: '0', why: '$y = 0$ works for every $x$' }) }),
];
const gameTex = (g) => (g.q === 'AE' ? `\\forall x\\,\\exists y\\; ${g.p}` : `\\exists y\\,\\forall x\\; ${g.p}`);
/** Three moves, over Z or R. vars in the order written; moves: the winner's replies. */
const GAMES3 = [
  (r) => { const c = int(r, 0, 9); return { t: `\\forall x\\,\\exists y\\,\\forall z\\; x + y + z > ${c}`, win: 'C', moves: { x: '0', z: `${c} - y` }, why: `after $y$ is named, $z = ${c} - x - y$ gives exactly $${c}$` }; },
  () => ({ t: '\\forall x\\,\\exists y\\,\\forall z\\; (x - y)z = 0', win: 'P', moves: { y: 'x' }, why: '$y = x$ makes the bracket $0$' }),
  (r) => { const c = int(r, 0, 9); return { t: `\\exists x\\,\\forall y\\,\\exists z\\; y + z = x + ${c}`, win: 'P', moves: { x: '0', z: `${c} - y` }, why: `any $x$ will do: $z$ is chosen after $y$` }; },
  (r) => { const c = int(r, 1, 9); return { t: `\\forall x\\,\\exists y\\,\\forall z\\; z^2 + y \\ge x + ${c}`, win: 'P', moves: { y: `x + ${c}` }, why: `$y = x + ${c}$, since $z^2 \\ge 0$` }; },
  (r) => { const c = int(r, 1, 9); return { t: `\\exists x\\,\\forall y\\,\\exists z\\; yz = x + ${c}`, win: 'P', moves: { x: `-${c}`, z: '0' }, why: `$x = -${c}$ makes the target $0$, and $z = 0$ reaches it` }; },
  (r) => { const c = int(r, 1, 9); return { t: `\\exists x\\,\\forall y\\,\\exists z\\; yz = x^2 + ${c}`, win: 'C', moves: { y: '0' }, why: `$y = 0$ makes the product $0$, and $x^2 + ${c} > 0$` }; },
  () => ({ t: '\\forall x\\,\\exists y\\,\\forall z\\; y > z', win: 'C', moves: { x: '0', z: 'y' }, why: '$z = y$ beats any $y$' }),
  () => ({ t: '\\forall x\\,\\forall y\\,\\exists z\\; x < z < y', win: 'C', moves: { x: '0', y: '0' }, why: 'nothing lies strictly between $0$ and $0$' }),
  (r) => { const c = int(r, 0, 9); return { t: `\\exists x\\,\\forall y\\,\\exists z\\; z > x + y + ${c}`, win: 'P', moves: { x: '0', z: `y + ${c + 1}` }, why: `$z = x + y + ${c + 1}$ is chosen last` }; },
  (r) => { const c = int(r, 1, 9); return { t: `\\exists x\\,\\forall y\\,\\forall z\\; x(y + z) = ${c}`, win: 'C', moves: { y: '0', z: '0' }, why: `$y = z = 0$ gives $0 \\ne ${c}$` }; },
  () => ({ t: '\\forall x\\,\\exists y\\,\\exists z\\; y - z = x', win: 'P', moves: { y: 'x', z: '0' }, why: '$y = x$, $z = 0$' }),
  () => ({ t: '\\exists x\\,\\exists y\\,\\forall z\\; xz = y', win: 'P', moves: { x: '0', y: '0' }, why: '$x = y = 0$' }),
];
const wins = [
  [1450, 80, (r) => {
    const D = pick(r, ['N', 'Z', 'R', 'R']), gs = sample(r, GAMES, 4).map((f) => f(r, D));
    return tf(r, `Every variable ranges over $${DOM[D]}$${D === 'N' ? ' $= \\{1, 2, \\dots\\}$' : ''}. Which are true?`, gs.map((g) => [`$${gameTex(g)}$`, g.win === 'P']), ['The order written is the order of play. Whoever moves second has seen the first move.', ...gs.map((g, i) => `(${i + 1}) ${g.win === 'P' ? 'True' : 'False'}: ${g.why}.`)].slice(0, 5), { data: { D, certs: gs.map((g) => ({ win: g.win, moves: { [g.win === 'P' ? 'y' : 'x']: g.move } })) } });
  }],
  [1800, 120, (r) => {
    const D = pick(r, ['Z', 'R']), gs = sample(r, GAMES3, 3).map((f) => f(r));
    return tf(r, `Every variable ranges over $${DOM[D]}$. Which are true?`, gs.map((g) => [`$${g.t}$`, g.win === 'P']), ['Play the moves in the order written. A "for all" player tries to break the condition, and may use everything already chosen.', ...gs.map((g, i) => `(${i + 1}) ${g.win === 'P' ? 'True' : 'False'}: ${g.why}.`)], { data: { D, certs: gs.map((g) => ({ win: g.win, moves: g.moves })) } });
  }],
];
const replies = [[1550, 80, (r) => {
  const c = int(r, 2, 15), a = int(r, 2, 6), D = pick(r, ['Z', 'R']), [X, Y] = pick(r, [['x', 'y'], ['s', 't'], ['u', 'v'], ['a', 'b'], ['m', 'n'], ['p', 'q'], ['y', 'x'], ['t', 's'], ['b', 'a'], ['n', 'm'], ['v', 'u'], ['q', 'p']]);
  const sw = (s) => s.replace(/\\[a-zA-Z]+|[xy]/g, (m) => (m === 'x' ? X : m === 'y' ? Y : m)), swm = (s) => s.split('$').map((p, i) => (i % 2 ? sw(p) : p)).join('$');
  const [t0, who, right0, wrongs] = pick(r, [
    [`\\exists y\\,\\forall x\\; x + y = ${c}`, 'C', `x = ${c + 1} - y`, [[`x = ${c} - y`, `That makes the sum exactly $${c}$, which helps the other side.`], [`x = ${c + 1}`, 'It loses to $y = -1$.'], [`x = y - ${c}`, `It loses to $y = ${c}$.`], [`x = ${c}`, 'It loses to $y = 0$.']]],
    [`\\exists y\\,\\forall x\\; x < y + ${c}`, 'C', `x = y + ${c}`, [[`x = y + ${c - 1}`, 'That $x$ is still below the bound.'], [`x = ${c}`, 'It loses to any $y > 0$.'], ['x = y', `That $x$ is below $y + ${c}$.`], [`x = y - ${c}`, 'That $x$ is far below the bound.']]],
    [`\\forall x\\,\\exists y\\; ${a}x - y = ${c}`, 'P', `y = ${a}x - ${c}`, [[`y = ${a}x + ${c}`, `That gives $-${c}$.`], [`y = ${c} - ${a}x`, 'The sign of the whole reply is wrong.'], [`y = ${a * 1 - c}`, 'A constant reply cannot follow $x$.'], [`y = x - ${c}`, `The factor $${a}$ is lost.`]]],
    [`\\exists y\\,\\forall x\\; x^2 > y`, 'P', 'y = -1', [['y = 0', 'It fails at $x = 0$.'], ['y = x^2 - 1', 'The reply must be chosen before $x$ is known.'], ['y = 1', 'It fails at $x = 0$ and $x = 1$.'], ['y = x - 1', 'The reply must be chosen before $x$ is known.']]],
    [`\\forall x\\,\\exists y\\; x < y < x + ${c}`, 'P', 'y = x + 1', [['y = x', 'That $y$ is not above $x$.'], [`y = x + ${c}`, 'That $y$ is not below the upper bound.'], [`y = ${c}`, 'A constant reply fails for large $x$.'], ['y = x - 1', 'That $y$ is below $x$.']]],
    [`\\forall x\\,\\exists y\\; x + y = ${a + 1}x`, 'P', `y = ${a}x`, [[`y = ${a + 1}x`, 'That overshoots by $x$.'], [`y = ${a + 1} - x`, `That gives $${a + 1}$, not $${a + 1}x$.`], [`y = ${a}`, 'A constant reply cannot follow $x$.'], ['y = -x', 'That gives $0$.']]],
    [`\\exists y\\,\\forall x\\; xy = ${c}y`, 'P', 'y = 0', [['y = 1', `It fails unless $x = ${c}$.`], [`y = ${c}`, `It fails unless $x = ${c}$.`], [`y = \\frac{${c}}{x}`, 'The reply must be chosen before $x$ is known.'], ['y = x', 'The reply must be chosen before $x$ is known.']]],
    [`\\exists y\\,\\forall x\\; x + y \\ne ${c}`, 'C', `x = ${c} - y`, [[`x = ${c + 1} - y`, `That makes the sum $${c + 1}$, which the other side wants.`], [`x = ${c}`, 'It loses to any $y \\ne 0$.'], ['x = y', `It loses unless $2y = ${c}$.`], ['x = -y', 'That makes the sum $0$.']]],
  ]), t = sw(t0), right = sw(right0);
  return mc(r, `Variables range over $${DOM[D]}$. The statement $${t}$ is ${who === 'P' ? 'true' : 'false'}. Which move for the ${who === 'P' ? 'Prover' : 'Challenger'} wins every time?`, `$${right}$`, wrongs.map(([o, y]) => [`$${sw(o)}$`, swm(y)]), [who === 'P' ? 'The Prover owns the "there is" letter, and must make the condition true.' : 'The Challenger owns the "for all" letter, and must make the condition false.', `A move may use only letters written before it in $${t}$.`, `$${right}$ does it against every move of the other side.`], { data: { D, t, who } });
}]];
const skeleton = [[1400, 90, (r) => {
  const [x, y] = pick(r, [['x', 'y'], ['s', 't'], ['u', 'v'], ['a', 'b'], ['y', 'x'], ['t', 's'], ['p', 'q'], ['m', 'n']]), kind = pick(r, ['AE', 'AE', 'AE', 'AE', 'EA', 'EA', 'swap']), a = nonzero(r, -6, 6), c = int(r, -9, 12), P = pick(r, ['P', 'Q', 'R', 'S', 'T']);
  if (kind === 'swap') { const w = pick(r, [`${y}^*`, `${y}_0`]), x0 = `${x}_${pick(r, [1, 2])}`; return chain(r, `If $\\exists ${y}\\,\\forall ${x}\\; ${P}(${x}, ${y})$, then $\\forall ${x}\\,\\exists ${y}\\; ${P}(${x}, ${y})$.`, [
    [`Assume $\\exists ${y}\\,\\forall ${x}\\; ${P}(${x}, ${y})$, and take such a $${y}$: call it $${w}$.`, `$${w}$`],
    [`For this $${w}$, the assumption says that $${P}(${x}, ${w})$ holds for every $${x}$.`, `$${P}(${x}, ${w})$`, `$${w}$`],
    [`To prove the conclusion, let $${x0}$ be arbitrary. Since $${P}(${x}, ${w})$ holds for every $${x}$, it holds at $${x0}$.`, x0, `$${P}(${x}, ${w})$`],
    [`So $${P}(${x0}, ${w})$ is true, which makes $${w}$ a witness for the statement $\\exists ${y}\\; ${P}(${x0}, ${y})$.`, `$\\exists ${y}\\; ${P}(${x0}, ${y})$`, x0],
    [`As $\\exists ${y}\\; ${P}(${x0}, ${y})$ was shown with nothing assumed about the point, it holds at every point.`, null, `$\\exists ${y}\\; ${P}(${x0}, ${y})$`],
  ], ['One full column gives a dot in every row.', 'The witness is fixed first, from the assumption. Only then does the arbitrary letter arrive, and the same witness answers it.']); }
  if (kind === 'AE') { const w = plus([`${c}`, times(-a, x)]), ax = times(a, x); return chain(r, `For every real $${x}$ there is a real $${y}$ with $${ax} + ${y} = ${c}$.`, [
    [`Let $${x} \\in \\mathbb{R}$ be arbitrary.`, `$${x} \\in \\mathbb{R}$`],
    [`Since $${x} \\in \\mathbb{R}$, the number $${y} = ${w}$ is real as well. Choose it.`, `$${y} = ${w}$`, `$${x} \\in \\mathbb{R}$`],
    [`With $${y} = ${w}$, the left side is $${ax} + (${w})$.`, `$${ax} + (${w})$`, `$${y} = ${w}$`],
    [`And $${ax} + (${w})$ simplifies to $${c}$, so this $${y}$ is a witness.`, `a witness`, `$${ax} + (${w})$`],
    [`We found a witness for a number about which nothing was assumed, so the claim holds for every real $${x}$.`, null, 'a witness'],
  ], [`"For every $${x}$" comes first, so $${x}$ is introduced first and left arbitrary.`, `"There is a $${y}$" comes second, so $${y}$ may be built from $${x}$.`, 'Then check the condition, and close the scope.']); }
  const k = int(r, 2, 9), m = int(r, -7, 7), sq = m ? `(${plus([x, `${-m}`])})^2` : `${x}^2`; return chain(r, `There is a real $${y}$ such that for every real $${x}$, $${sq} + ${y} \\ge ${k}$.`, [
    [`Choose $${y} = ${k}$, before any $${x}$ is named.`, `$${y} = ${k}$`],
    [`With $${y} = ${k}$ fixed, let $${x} \\in \\mathbb{R}$ be arbitrary.`, `$${x} \\in \\mathbb{R}$`, `$${y} = ${k}$`],
    [`Since $${x} \\in \\mathbb{R}$, the square of a real number gives $${sq} \\ge 0$.`, `$${sq} \\ge 0$`, `$${x} \\in \\mathbb{R}$`],
    [`Adding $${k}$ to both sides of $${sq} \\ge 0$ gives $${sq} + ${k} \\ge ${k}$, which is the condition.`, `the condition`, `$${sq} \\ge 0$`],
    [`So the condition holds for every $${x}$ with the one number chosen at the start.`, null, 'the condition'],
  ], [`"There is a $${y}$" comes first, so $${y}$ must be a constant, chosen before $${x}$ exists.`, `Only then is $${x}$ introduced, and it must stay arbitrary.`]);
}]];

// ---------- 5. Negation
/** Statements about a function f on a small set of numbers, with their negations and the usual wrong negations. Checked by the test over every such f. */
const DEFS = [
  ['bounded above', '\\exists M\\,\\forall x\\; f(x) \\le M', '\\forall M\\,\\exists x\\; f(x) > M', ['\\exists M\\,\\forall x\\; f(x) > M', '\\forall M\\,\\forall x\\; f(x) > M', '\\forall M\\,\\exists x\\; f(x) \\ge M', '\\exists M\\,\\exists x\\; f(x) > M']],
  ['injective', '\\forall x\\,\\forall y\\; (f(x) = f(y) \\Rightarrow x = y)', '\\exists x\\,\\exists y\\; (f(x) = f(y) \\land x \\ne y)', ['\\exists x\\,\\exists y\\; (f(x) = f(y) \\Rightarrow x \\ne y)', '\\forall x\\,\\forall y\\; (f(x) = f(y) \\Rightarrow x \\ne y)', '\\exists x\\,\\exists y\\; (f(x) \\ne f(y) \\land x \\ne y)', '\\forall x\\,\\forall y\\; (f(x) \\ne f(y) \\Rightarrow x \\ne y)']],
  ['surjective', '\\forall y\\,\\exists x\\; f(x) = y', '\\exists y\\,\\forall x\\; f(x) \\ne y', ['\\forall y\\,\\exists x\\; f(x) \\ne y', '\\exists y\\,\\exists x\\; f(x) \\ne y', '\\forall y\\,\\forall x\\; f(x) \\ne y', '\\exists x\\,\\forall y\\; f(x) \\ne y']],
  ['increasing', '\\forall x\\,\\forall y\\; (x < y \\Rightarrow f(x) < f(y))', '\\exists x\\,\\exists y\\; (x < y \\land f(x) \\ge f(y))', ['\\exists x\\,\\exists y\\; (x \\ge y \\land f(x) \\ge f(y))', '\\exists x\\,\\exists y\\; (x < y \\Rightarrow f(x) \\ge f(y))', '\\forall x\\,\\forall y\\; (x < y \\Rightarrow f(x) \\ge f(y))', '\\exists x\\,\\exists y\\; (x < y \\land f(x) > f(y))']],
  ['peaked', '\\exists m\\,\\forall x\\; (x \\ne m \\Rightarrow f(x) < f(m))', '\\forall m\\,\\exists x\\; (x \\ne m \\land f(x) \\ge f(m))', ['\\forall m\\,\\exists x\\; (x \\ne m \\Rightarrow f(x) \\ge f(m))', '\\forall m\\,\\exists x\\; (x = m \\land f(x) \\ge f(m))', '\\exists m\\,\\forall x\\; (x \\ne m \\Rightarrow f(x) \\ge f(m))', '\\forall m\\,\\exists x\\; (x \\ne m \\land f(x) > f(m))']],
  ['bounded below', '\\exists M\\,\\forall x\\; f(x) \\ge M', '\\forall M\\,\\exists x\\; f(x) < M', ['\\exists M\\,\\forall x\\; f(x) < M', '\\forall M\\,\\forall x\\; f(x) < M', '\\forall M\\,\\exists x\\; f(x) \\le M', '\\exists M\\,\\exists x\\; f(x) < M']],
  ['decreasing', '\\forall x\\,\\forall y\\; (x < y \\Rightarrow f(x) > f(y))', '\\exists x\\,\\exists y\\; (x < y \\land f(x) \\le f(y))', ['\\exists x\\,\\exists y\\; (x \\ge y \\land f(x) \\le f(y))', '\\exists x\\,\\exists y\\; (x < y \\Rightarrow f(x) \\le f(y))', '\\forall x\\,\\forall y\\; (x < y \\Rightarrow f(x) \\le f(y))', '\\exists x\\,\\exists y\\; (x < y \\land f(x) < f(y))']],
  ['constant', '\\forall x\\,\\forall y\\; f(x) = f(y)', '\\exists x\\,\\exists y\\; f(x) \\ne f(y)', ['\\forall x\\,\\forall y\\; f(x) \\ne f(y)', '\\exists x\\,\\exists y\\; f(x) = f(y)', '\\exists x\\,\\forall y\\; f(x) \\ne f(y)', '\\exists x\\,\\exists y\\; (x \\ne y \\Rightarrow f(x) \\ne f(y))']],
  ['pinned', '\\exists N\\,\\forall n\\; (n \\ge N \\Rightarrow f(n) = N)', '\\forall N\\,\\exists n\\; (n \\ge N \\land f(n) \\ne N)', ['\\forall N\\,\\exists n\\; (n < N \\land f(n) \\ne N)', '\\forall N\\,\\exists n\\; (n \\ge N \\Rightarrow f(n) \\ne N)', '\\exists N\\,\\forall n\\; (n \\ge N \\Rightarrow f(n) \\ne N)', '\\forall N\\,\\forall n\\; (n \\ge N \\land f(n) \\ne N)']],
  ['shadowed', '\\forall x\\,\\exists y\\; (y \\ne x \\land f(y) \\ge f(x))', '\\exists x\\,\\forall y\\; (y = x \\lor f(y) < f(x))', ['\\exists x\\,\\forall y\\; (y = x \\land f(y) < f(x))', '\\exists x\\,\\forall y\\; (y \\ne x \\land f(y) < f(x))', '\\exists x\\,\\exists y\\; (y = x \\lor f(y) < f(x))', '\\exists x\\,\\forall y\\; (y = x \\lor f(y) \\le f(x))']],
  ['fading', '\\forall e\\,\\exists N\\,\\forall n\\; (n \\ge N \\Rightarrow f(n) < e)', '\\exists e\\,\\forall N\\,\\exists n\\; (n \\ge N \\land f(n) \\ge e)', ['\\exists e\\,\\forall N\\,\\exists n\\; (n < N \\land f(n) \\ge e)', '\\exists e\\,\\forall N\\,\\exists n\\; (n \\ge N \\Rightarrow f(n) \\ge e)', '\\exists e\\,\\exists N\\,\\exists n\\; (n \\ge N \\land f(n) \\ge e)', '\\forall e\\,\\exists N\\,\\forall n\\; (n \\ge N \\Rightarrow f(n) \\ge e)', '\\exists e\\,\\forall N\\,\\forall n\\; (n \\ge N \\land f(n) \\ge e)']],
  ['tame', '\\forall e\\,\\exists d\\,\\forall x\\; (x \\ne d \\Rightarrow f(x) < e)', '\\exists e\\,\\forall d\\,\\exists x\\; (x \\ne d \\land f(x) \\ge e)', ['\\exists e\\,\\forall d\\,\\exists x\\; (x = d \\land f(x) \\ge e)', '\\exists e\\,\\forall d\\,\\exists x\\; (x \\ne d \\Rightarrow f(x) \\ge e)', '\\forall e\\,\\exists d\\,\\forall x\\; (x \\ne d \\Rightarrow f(x) \\ge e)', '\\exists e\\,\\exists d\\,\\forall x\\; (x \\ne d \\land f(x) \\ge e)']],
  ['anchored', '\\exists x\\; (f(x) = x \\land \\forall y\\; f(y) \\ge x)', '\\forall x\\; (f(x) \\ne x \\lor \\exists y\\; f(y) < x)', ['\\forall x\\; (f(x) \\ne x \\land \\exists y\\; f(y) < x)', '\\forall x\\; (f(x) \\ne x \\lor \\forall y\\; f(y) < x)', '\\exists x\\; (f(x) \\ne x \\lor \\exists y\\; f(y) < x)', '\\forall x\\; (f(x) \\ne x \\lor \\exists y\\; f(y) \\le x)']],
  ['guarded', '\\forall x\\; (f(x) > x \\lor \\exists y\\; f(y) = x)', '\\exists x\\; (f(x) \\le x \\land \\forall y\\; f(y) \\ne x)', ['\\exists x\\; (f(x) \\le x \\lor \\forall y\\; f(y) \\ne x)', '\\exists x\\; (f(x) \\le x \\land \\forall y\\; f(y) = x)', '\\exists x\\; (f(x) \\le x \\land \\exists y\\; f(y) \\ne x)', '\\forall x\\; (f(x) \\le x \\land \\forall y\\; f(y) \\ne x)']],
];
/** The same statements with other letters: every small letter but f and e is renamed, M and f get one of several names, and e becomes epsilon. */
const rename = (r, t) => {
  const pool = shuffle(r, [...'xystuvabpq']), M = pick(r, ['M', 'K', 'B', 'C', 'L', 'N']), g =pick(r, ['f', 'g', 'h', 'F', 'G', '\\varphi']);
  const used = uniq(t.join(' ').replace(/\\[a-zA-Z]+/g, ' ').match(/[a-z]/g)).filter((c) => c !== 'f' && c !== 'e'), map = Object.fromEntries(used.map((c, i) => [c, pool[i]]));
  return t.map((s) => s.replace(/\\[a-zA-Z]+|[a-zA-Z]/g, (c) => (c.length > 1 ? c : c === 'f' ? g : c === 'M' || c === 'N' ? M : c === 'e' ? '\\varepsilon' : map[c] ?? c)));
};
const negDefs = (lo, hi) => (r) => {
  const [name, def, neg, wrong] = pick(r, DEFS.slice(lo, hi)), [d, n, ...w] = rename(r, [def, neg, ...wrong]);
  return mc(r, `Call a function ${name} if $${d}$. Which statement says exactly that the function is not ${name}?`, `$${n}$`, w.map((x) => `$${x}$`), ['Push the "not" through from left to right. Each quantifier it passes flips.', 'At the bracket: "not (if $A$ then $B$)" is "$A$ and not $B$". The condition $A$ stays as it is. "Not ($A$ and $B$)" is "not $A$, or not $B$".', 'Then negate only the last comparison: the opposite of $<$ is $\\ge$, and the opposite of $=$ is $\\ne$.'], { data: { def: d } });
};
const PROPS = ['even', 'odd', 'prime', 'a multiple of $3$', 'greater than $4$', 'less than $4$', 'a square', 'a power of $2$', 'greater than $6$', 'less than $3$'];
const MEMBERS = { even: [2, 4, 6, 8, 10], odd: [1, 3, 5, 7, 9], prime: [2, 3, 5, 7], 'a multiple of $3$': [3, 6, 9], 'greater than $4$': [5, 6, 7, 8, 9, 10], 'less than $4$': [1, 2, 3], 'a square': [1, 4, 9], 'a power of $2$': [1, 2, 4, 8], 'greater than $6$': [7, 8, 9, 10], 'less than $3$': [1, 2] };
/** Some number up to top has both properties, some just the one, some just the other, some neither. Otherwise two findings can say the same: everything less than 3 is a power of 2. */
const free = (P, Q, top) => new Set(range(1, top).map((n) => 2 * MEMBERS[P].includes(n) + MEMBERS[Q].includes(n))).size === 4;
const refutes = [[1500, 70, (r) => {
  const [P, Q] = sample(r, PROPS, 2), S = pick(r, ['S', 'A', 'T', 'X']), el = (q) => `${q} element of $${S}$`, form = pick(r, ['Aimp', 'Aor', 'Aand', 'Eand', 'Eor', 'None', 'Anot']), no = (p) => `not ${p}`, top = pick(r, [8, 9, 10]);
  if (!free(P, Q, top)) return null;
  const [claim, right, wrongs] = {
    None: [`No element of $${S}$ is both ${P} and ${Q}`, `${el('Some')} is ${P} and ${Q}`, [[`${el('Every')} is ${P} and ${Q}`, 'Asking every element to break the claim is far too much: one is enough.'], [`${el('Some')} is ${P} or ${Q}`, 'An element with just one of the two properties does not break the claim.'], [`${el('Some')} is ${no(P)} and ${no(Q)}`, 'An element with neither property agrees with the claim.'], [`${el('Every')} is ${P} or ${Q}`, 'Elements with one property each do not break the claim, however many there are.']]],
    Anot: [`Every element of $${S}$ that is ${P} is ${no(Q)}`, `${el('Some')} is ${P} and ${Q}`, [[`${el('Some')} is ${P} and ${no(Q)}`, 'An element that keeps the promise agrees with the claim.'], [`${el('Every')} is ${P} and ${Q}`, 'Asking every element to break the claim is far too much: one is enough.'], [`${el('Some')} is ${no(P)} and ${Q}`, 'An element that fails the "if" part tests nothing.'], [`${el('Some')} is ${Q}`, 'Having the forbidden property is not enough: the element must also satisfy the "if" part.']]],
    Aimp: [`Every element of $${S}$ that is ${P} is ${Q}`, `${el('Some')} is ${P} and ${no(Q)}`, [[`${el('Some')} is ${no(P)} and ${no(Q)}`, 'An element that fails the "if" part tests nothing.'], [`${el('Every')} is ${P} and ${no(Q)}`, 'Asking every element to break the claim is far too much: one is enough.'], [`${el('Some')} is ${no(P)} and ${Q}`, 'An element with the "then" part but without the "if" part would refute the converse.'], [`${el('Some')} is ${no(Q)}`, 'Failing the "then" part is not enough: the element must also satisfy the "if" part.']]],
    Aor: [`Every element of $${S}$ is ${P} or ${Q}`, `${el('Some')} is ${no(P)} and ${no(Q)}`, [[`${el('Some')} is ${no(P)} or ${no(Q)}`, 'Failing just one half of an "or" does not break it.'], [`${el('Every')} is ${no(P)} and ${no(Q)}`, 'Asking every element to fail both halves is far too much: one element is enough.'], [`${el('Some')} is ${no(P)}`, 'Failing the first half alone is not enough: the element might satisfy the other half.'], [`${el('Every')} is ${no(P)} or ${no(Q)}`, 'Every element failing one half each is neither needed nor enough.']]],
    Aand: [`Every element of $${S}$ is ${P} and ${Q}`, `${el('Some')} is ${no(P)} or ${no(Q)}`, [[`${el('Some')} is ${no(P)} and ${no(Q)}`, 'Asking for both halves to fail is more than is needed: one failed half breaks an "and".'], [`${el('Every')} is ${no(P)} or ${no(Q)}`, 'Asking every element to fail is too much: one is enough.'], [`${el('Every')} is ${no(P)} and ${no(Q)}`, 'Asking every element to fail both halves is far too much.'], [`${el('Some')} is ${P} and ${no(Q)}`, 'Failing the second half only is one way to refute it, but not the only way.']]],
    Eand: [`Some element of $${S}$ is ${P} and ${Q}`, `${el('Every')} is ${no(P)} or ${no(Q)}`, [[`${el('Some')} is ${no(P)} or ${no(Q)}`, 'One element that fails one half says nothing about the others.'], [`${el('Every')} is ${no(P)} and ${no(Q)}`, 'Each element need fail only one half, not both.'], [`${el('Some')} is ${no(P)} and ${no(Q)}`, 'One element that fails both halves says nothing about the others.'], [`${el('Every')} is ${no(P)}`, 'Every element failing the first half is one way to refute it, but not the only way.']]],
    Eor: [`Some element of $${S}$ is ${P} or ${Q}`, `${el('Every')} is ${no(P)} and ${no(Q)}`, [[`${el('Every')} is ${no(P)} or ${no(Q)}`, 'If each element fails only one half, some element may still have the other property.'], [`${el('Some')} is ${no(P)} and ${no(Q)}`, 'One element that fails both halves says nothing about the others.'], [`${el('Some')} is ${no(P)} or ${no(Q)}`, 'One element that fails one half says nothing about the others.'], [`${el('Every')} is ${no(P)}`, 'If every element fails the first half, some might still have the second.']]],
  }[form];
  return mc(r, `$${S}$ is a set of whole numbers from $1$ to $${top}$. Someone claims: "${claim}." Which finding is true exactly when the claim is false?`, `${right}.`, wrongs.map(([o, y]) => [`${o}.`, y]), ['Negation flips "every" to "some" and "some" to "every", then negates the property.', 'A failed "and" needs one half to fail. A failed "or" needs both. A failed "if $A$ then $B$" needs $A$ true and $B$ false.']);
}]];
const cmp = (r) => { const x = pick(r, ['x', 'y', 't', 'n']), a = int(r, -5, 6), b = a + int(r, 2, 9); return { x, a, b }; };
const inWords = [[1300, 50, (r) => {
  const { x, a, b } = cmp(r), k = pick(r, [0, 1, 2, 3]);
  const [st, right, wrongs] = [
    [`$${x} > ${a}$ and $${x} < ${b}$`, `$${x} \\le ${a}$ or $${x} \\ge ${b}$`, [[`$${x} < ${a}$ or $${x} > ${b}$`, 'The end points themselves are lost: the opposite of $>$ is $\\le$.'], [`$${x} \\le ${a}$ and $${x} \\ge ${b}$`, '"And" must turn into "or".'], [`$${x} < ${a}$ and $${x} > ${b}$`, '"And" must turn into "or", and the end points are lost.'], [`$${x} \\le ${a}$ or $${x} < ${b}$`, 'Only one of the two comparisons was negated.']]],
    [`$${x} < ${a}$ or $${x} \\ge ${b}$`, `$${x} \\ge ${a}$ and $${x} < ${b}$`, [[`$${x} \\ge ${a}$ or $${x} < ${b}$`, '"Or" must turn into "and".'], [`$${x} > ${a}$ and $${x} < ${b}$`, 'The opposite of $<$ is $\\ge$, which keeps the end point.'], [`$${x} \\ge ${a}$ and $${x} \\le ${b}$`, 'The opposite of $\\ge$ is $<$.'], [`$${x} > ${a}$ or $${x} \\le ${b}$`, '"Or" must turn into "and", and the end points are wrong.']]],
    [`If $${x} > ${a}$, then $${x}^2 > ${b * b}$`, `$${x} > ${a}$ and $${x}^2 \\le ${b * b}$`, [[`If $${x} > ${a}$, then $${x}^2 \\le ${b * b}$`, 'This is another promise, not a broken one. Both can hold when the "if" part fails.'], [`If $${x} \\le ${a}$, then $${x}^2 \\le ${b * b}$`, 'This is the inverse, a different promise.'], [`$${x} \\le ${a}$ and $${x}^2 \\le ${b * b}$`, 'A promise is broken only when its "if" part holds.'], [`$${x} > ${a}$ or $${x}^2 \\le ${b * b}$`, 'Both things must happen together.']]],
    [`If $${x} \\ge ${a}$ and $${x} \\le ${b}$, then $${x}^2 < ${b * b}$`, `$${x} \\ge ${a}$ and $${x} \\le ${b}$ and $${x}^2 \\ge ${b * b}$`, [[`$${x} < ${a}$ or $${x} > ${b}$ or $${x}^2 \\ge ${b * b}$`, 'The "if" part must stay as it is.'], [`If $${x} \\ge ${a}$ and $${x} \\le ${b}$, then $${x}^2 \\ge ${b * b}$`, 'This is another promise, not a broken one.'], [`$${x} < ${a}$ and $${x} > ${b}$ and $${x}^2 \\ge ${b * b}$`, 'The "if" part must stay as it is.'], [`$${x} \\ge ${a}$ and $${x} \\le ${b}$ and $${x}^2 > ${b * b}$`, 'The opposite of $<$ is $\\ge$.']]],
  ][k];
  return mc(r, `Here $${x}$ is a real number. Which statement is true exactly when "${st}" is false?`, `${right}.`, wrongs.map(([o, y]) => [`${o}.`, y]), ['"Not ($A$ and $B$)" is "not $A$, or not $B$". "Not ($A$ or $B$)" is "not $A$, and not $B$".', '"Not (if $A$ then $B$)" is "$A$, and not $B$": the promise was tested and broken.', 'The opposite of $>$ is $\\le$, and the opposite of $<$ is $\\ge$.']);
}]];

// ---------- 6. Definitions
const fr = (a, b) => `\\frac{${a}}{${b}}`;
/** Definitions as machines with two gates: is it the right kind of object, and does it meet the condition? */
const GATES = [
  (r) => { const p = pick(r, [5, 7, 11, 13]), a = int(r, 2, 6), b = int(r, 2, 6); return ['An integer $n$ is called composite if $n = ab$ for some integers $a > 1$ and $b > 1$.', [[`${a * b}`, 'A'], [`${p}`, 'R'], ['1', 'R'], ['0', 'R'], [`-${a * b}`, 'R'], [`${a}.5`, 'O'], [fr(2 * a + 1, 2), 'O'], [`${p * a}`, 'A']], 'Two integers above $1$ have a product of at least $4$, so $0$, $1$ and every negative integer are rejected.']; },
  (r) => { const a = int(r, 2, 9); return ['An integer $n$ is called even if $n = 2k$ for some integer $k$.', [['0', 'A'], [`-${2 * a}`, 'A'], [`${2 * a + 1}`, 'R'], [`-${2 * a + 1}`, 'R'], [`${2 * a}.4`, 'O'], [`${2 * a + 2}`, 'A'], [fr(2 * a, 2 * a + 1), 'O'], ['\\sqrt{2}', 'O']], '$k$ may be $0$ or negative, so $0$ and negative even numbers are accepted.']; },
  (r) => { const a = int(r, 2, 5), p = pick(r, [7, 11, 13, 17, 19]); return ['An integer $p$ is called prime if $p > 1$ and its only positive divisors are $1$ and $p$.', [['1', 'R'], ['2', 'A'], [`-${p}`, 'R'], [`${a * a}`, 'R'], [`${p}`, 'A'], [`${a}.5`, 'O'], ['0', 'R'], [fr(p, 2), 'O']], 'The condition $p > 1$ is a gate of its own: $1$ and the negative integers stop there.']; },
  (r) => { const a = int(r, 2, 7); return ['An integer $n$ is called a perfect square if $n = k^2$ for some integer $k$.', [['0', 'A'], [`-${a * a}`, 'R'], [`${a * a}`, 'A'], ['1', 'A'], [`${a * a + 1}`, 'R'], ['2.25', 'O'], [fr(1, 4), 'O'], [`${a * a - 1}`, 'R']], 'A number such as $2.25 = 1.5^2$ never reaches the condition: it is not an integer, and neither is $1.5$.']; },
  (r) => { const a = 2 * int(r, 1, 6) + 1, k = int(r, 1, 3); return ['A rational number $x$ is called dyadic if $x = \\frac{a}{2^k}$ for some integers $a$ and $k \\ge 0$.', [[fr(a, 2 ** k), 'A'], [fr(1, 3), 'R'], [`${a}`, 'A'], ['\\sqrt{2}', 'O'], ['0', 'A'], [fr(1, 6), 'R'], [`-${fr(a, 4)}`, 'A'], ['\\pi', 'O']], 'Whole numbers pass with $k = 0$. Irrational numbers are not the kind of object the definition speaks about.']; },
  (r) => { const m = int(r, 3, 9), k = int(r, 2, 6); return [`An integer $n$ is called a multiple of $${m}$ if $n = ${m}k$ for some integer $k$.`, [['0', 'A'], [`-${m * k}`, 'A'], [`${m * k + 1}`, 'R'], ['1', 'R'], [`${m * k}`, 'A'], [`${m}.5`, 'O'], [fr(m, 2 * m + 1), 'O'], [`${m - 1}`, 'R']], 'The witness $k$ may be $0$ or negative.']; },
];
const gates = [[1250, 60, (r) => {
  const [def, cands, note] = pick(r, GATES)(r), items = sample(r, cands, 5).map(([c, v]) => [`$${c}$`, v]);
  if (uniq(items.map((x) => x[1])).length < 3) return null;
  return sort(r, `${def} What does the definition do with each candidate?`, 'A accepts, R rejects, O not the kind of object it speaks about', items, ['A definition is a machine with two gates. First: is the candidate the kind of object it speaks about? Second: does it meet the condition?', note]);
}]];
const unpack = [
  [1350, 90, (r) => {
    const kind = pick(r, ['rem', 'div', 'rat']), [x, y] = pick(r, [['x', 'y'], ['a', 'b'], ['m', 'n'], ['u', 'v']]), [j, k] = pick(r, [['j', 'k'], ['s', 't'], ['h', 'l']]), m = int(r, 3, 9), s = int(r, 1, m - 1), t = int(r, 1, m - 1), p = int(r, 2, 6), q = nonzero(r, -6, 6);
    if (kind === 'rem') { const A = `(${m}${j} + ${s})(${m}${k} + ${t})`, E = `${m * m}${j}${k} + ${m * t}${j} + ${m * s}${k} + ${s * t}`, c = Math.floor((s * t) / m), rem = (s * t) % m, B = `${m}(${m}${j}${k} + ${times(t, j)} + ${times(s, k)}${c ? ` + ${c}` : ''})${rem ? ` + ${rem}` : ''}`; return chain(r, `If $${x}$ leaves remainder $${s}$ and $${y}$ leaves remainder $${t}$ on division by $${m}$, then $${x}${y}$ leaves remainder $${rem}$.`, [
      [`Unpack both hypotheses with separate letters: $${x} = ${m}${j} + ${s}$ and $${y} = ${m}${k} + ${t}$ for some integers $${j}$ and $${k}$.`, `$${y} = ${m}${k} + ${t}$`],
      [`Multiply $${x} = ${m}${j} + ${s}$ by $${y} = ${m}${k} + ${t}$: the product is $${x}${y} = ${A}$.`, `$${x}${y} = ${A}$`, `$${y} = ${m}${k} + ${t}$`],
      [`Expanding the brackets in $${x}${y} = ${A}$ gives $${E}$.`, `$${E}$`, `$${x}${y} = ${A}$`],
      [`Taking $${m}$ out of as much of $${E}$ as possible leaves $${x}${y} = ${B}$.`, `$${x}${y} = ${B}$`, `$${E}$`],
      [`In $${x}${y} = ${B}$ the bracket is an integer${rem ? `, and $0 \\le ${rem} < ${m}$` : ''}. That is the definition of leaving remainder $${rem}$.`, null, `$${x}${y} = ${B}$`],
    ], ['Unpack the hypotheses, do the algebra, then package the conclusion.', 'Each "there is an integer" gets its own letter.', `The last line checks the entry conditions of the definition: $${m}$ times an integer, plus a remainder below $${m}$.`]); }
    if (kind === 'div') { const d = pick(r, ['d', 'c', 'g']), E = `${p}(${d}${j}) ${q < 0 ? '-' : '+'} ${Math.abs(q)}(${d}${k})`, B = `${d}(${plus([times(p, j), times(q, k)])})`, tgt = plus([times(p, x), times(q, y)]); return chain(r, `If $${d} \\mid ${x}$ and $${d} \\mid ${y}$, then $${d} \\mid (${tgt})$.`, [
      [`Unpack both hypotheses with separate letters: $${x} = ${d}${j}$ and $${y} = ${d}${k}$ for some integers $${j}$ and $${k}$.`, `$${y} = ${d}${k}$`],
      [`Substitute $${x} = ${d}${j}$ and $${y} = ${d}${k}$ into the target: $${tgt} = ${E}$.`, `${E}$`, `$${y} = ${d}${k}$`],
      [`Regroup $${E}$ so that $${d}$ stands in front: it equals $${B}$.`, `$${B}$`, `${E}$`],
      [`The bracket in $${B}$ is built from integers by adding and multiplying, so it is an integer. Call it $w$.`, '$w$', `$${B}$`],
      [`So the target equals $${d}w$ for the integer $w$, which is what $${d} \\mid (${tgt})$ means.`, null, '$w$'],
    ], ['Unpack, do the algebra, package.', 'Closure matters in the packaging step: the witness must be an integer.']); }
    const [a, b, c, e] = pick(r, [['a', 'b', 'c', 'd'], ['p', 'q', 'r', 's'], ['k', 'l', 'm', 'n']].filter((z) => !z.includes(x) && !z.includes(y))), N = `${p === 1 ? '' : p}${a}${e} ${q < 0 ? '-' : '+'} ${Math.abs(q) === 1 ? '' : Math.abs(q)}${b}${c}`, tgt = plus([times(p, x), times(q, y)]);
    return chain(r, `If $${x}$ and $${y}$ are rational, then $${tgt}$ is rational.`, [
      [`Unpack: $${x} = \\frac{${a}}{${b}}$ and $${y} = \\frac{${c}}{${e}}$ for integers $${a}, ${b}, ${c}, ${e}$ with $${b} \\ne 0$ and $${e} \\ne 0$.`, `$${y} = \\frac{${c}}{${e}}$`],
      [`With $${x} = \\frac{${a}}{${b}}$ and $${y} = \\frac{${c}}{${e}}$, the target is $${plus([times(p, `\\frac{${a}}{${b}}`), times(q, `\\frac{${c}}{${e}}`)])}$, and over the common denominator it is $\\frac{${N}}{${b}${e}}$.`, `$\\frac{${N}}{${b}${e}}$`, `$${y} = \\frac{${c}}{${e}}$`],
      [`In $\\frac{${N}}{${b}${e}}$ the top and the bottom are integers, by closure. Write the bottom as $z = ${b}${e}$.`, `$z = ${b}${e}$`, `$\\frac{${N}}{${b}${e}}$`],
      [`Since neither factor of $z = ${b}${e}$ is $0$, we get $z \\ne 0$.`, `$z \\ne 0$`, `$z = ${b}${e}$`],
      [`An integer over an integer with $z \\ne 0$ underneath: by definition, $${tgt}$ is rational.`, null, `$z \\ne 0$`],
    ], ['Unpack, do the algebra, package.', 'The definition of rational has two entry conditions: integers on top and bottom, and a bottom that is not $0$. Both must be checked.']);
  }],
  [1650, 120, (r) => {
    const [a0, b] = pick(r, [['a', 'b'], ['m', 'n'], ['x', 'y'], ['u', 'v'], ['c', 'd'], ['w', 'z']]), [j, k] = pick(r, [['j', 'k'], ['s', 't'], ['h', 'l'], ['p', 'q'], ['e', 'f']]), c = int(r, 2, 9), c0 = int(r, 1, 9), a = times(c0, a0);
    return chain(r, `Let $${a0}$ and $${b}$ be integers that are not $0$. If $${a} \\mid ${c}${b}$ and $${c}${b} \\mid ${a}$, then $${a} = ${c}${b}$ or $${a} = -${c}${b}$.`, [
      [`Unpack both hypotheses: $${c}${b} = ${a}${j}$ and $${a} = ${c}${b}${k}$ for some integers $${j}$ and $${k}$.`, `$${a} = ${c}${b}${k}$`],
      [`Put $${c}${b} = ${a}${j}$ into $${a} = ${c}${b}${k}$: this gives $${a} = ${a}${j}${k}$.`, `$${a} = ${a}${j}${k}$`, `$${a} = ${c}${b}${k}$`],
      [`Since $${a} \\ne 0$, we may cancel it from $${a} = ${a}${j}${k}$, leaving $${j}${k} = 1$.`, `$${j}${k} = 1$`, `$${a} = ${a}${j}${k}$`],
      [`Two integers with $${j}${k} = 1$ are both $1$ or both $-1$. So $${k} = \\pm 1$.`, `$${k} = \\pm 1$`, `$${j}${k} = 1$`],
      [`With $${k} = \\pm 1$, the second equation of the first line says $${a} = ${c}${b}$ or $${a} = -${c}${b}$.`, null, `$${k} = \\pm 1$`],
    ], ['Unpack both divisibility statements with separate letters, then substitute one into the other.', `Cancelling needs $${a} \\ne 0$. That is where the hypothesis that $${a0}$ is not $0$ is used.`, `"$${j}${k} = 1$ forces $\\pm 1$" is true for integers and false for fractions: $2 \\times \\frac{1}{2} = 1$. That is where "integer" is used.`]);
  }],
];
const witness = [[1450, 70, (r) => {
  const p = int(r, 2, 7), q = nonzero(r, -6, 6), [j, k] = pick(r, [['j', 'k'], ['s', 't'], ['m', 'n'], ['u', 'v']]), d = pick(r, ['a', 'd', 'c']), sq = r() < 0.6, [x, y] = pick(r, [['b', 'e'], ['x', 'y'], ['p', 'q']]);
  const tgt = plus([times(p, x), times(q, sq ? `${y}^2` : `${x}${y}`)]), right = plus([times(p, j), times(q, sq ? `${d}${k}^2` : `${d}${j}${k}`)]);
  const wrongs = [[plus([times(p, j), times(q, sq ? `${k}^2` : `${j}${k}`)]), `One factor $${d}$ comes out of each term, but the second term has two of them, so one stays inside.`], [plus([times(p, j), times(q, sq ? `${d}^2${k}^2` : `${d}^2${j}${k}`)]), `Taking $${d}$ out lowers the power of $${d}$ in that term by one.`], [plus([times(p, `${d}${j}`), times(q, sq ? `${d}^2${k}^2` : `${d}^2${j}${k}`)]), `This is the whole number itself, not what multiplies $${d}$.`], [plus([times(p, j), times(q, k)]), 'The second term was not worked out.'], [plus([times(p, j), times(-q, sq ? `${d}${k}^2` : `${d}${j}${k}`)]), 'A sign has changed.']];
  return mc(r, `Suppose $${d} \\mid ${x}$ and $${d} \\mid ${y}$, unpacked as $${x} = ${d}${j}$ and $${y} = ${d}${k}$ with integers $${j}$, $${k}$. To package "$${d} \\mid (${tgt})$" you must write $${tgt} = ${d}w$ for an integer $w$. Which $w$?`, `$w = ${right}$`, wrongs.map(([o, y2]) => [`$w = ${o}$`, y2]), [`Substitute: $${tgt} = ${plus([times(p, `${d}${j}`), times(q, sq ? `${d}^2${k}^2` : `${d}^2${j}${k}`)])}$.`, `Take one factor $${d}$ out of every term: $${d}(${right})$.`, 'The bracket is an integer, so the definition of "divides" is met.'], { data: { d, j, k, x, y, tgt } });
}]];
const CONDS = (r) => { const base = pick(r, [2, 3]), ds = uniq([base, base * 2, base * pick(r, [3, 5]), pick(r, [4, 6, 9, 10, 12, 15]), base * base * pick(r, [1, 3])]), t = int(r, 2, 14); return shuffle(r, [...sample(r, ds, pick(r, [2, 3])).map((d) => [`$${d} \\mid n$`, (n) => n % d === 0]), ...sample(r, [[`$n > ${t}$`, (n) => n > t], [`$n \\ge ${t + 2}$`, (n) => n >= t + 2], [`$n^2 > ${t * t + 3}$`, (n) => n * n > t * t + 3], ['$n > 0$', (n) => n > 0]], 2)]).slice(0, 4); };
/** The integers tried, nearest to 0 first. Every list of conditions above repeats with period at most 540 away from 0. */
const TRY = range(0, 3000).flatMap((n) => (n ? [n, -n] : [0]));
/** An integer that meets every condition but the i-th, if there is one. */
const escapes = (cs, i) => TRY.find((n) => cs.every((c, j) => (j === i ? !c[1](n) : c[1](n))));
const redundant = [
  [1500, 80, (r) => {
    const cs = CONDS(r); if (cs.length < 4) return null; const out = cs.map((_, i) => escapes(cs, i));
    return tf(r, 'Call an integer $n$ fine if it meets all four conditions below. For each condition, say whether it follows from the other three (T) or not (F).', cs.map((c, i) => [c[0], out[i] === undefined]), ['A condition follows from the others if every integer that meets them meets it too. To show it does not, find one integer that meets the others and fails it.', ...cs.map((c, i) => (out[i] === undefined ? `(${i + 1}) follows: no integer meets the other three and fails ${c[0]}.` : `(${i + 1}) does not follow: $n = ${out[i]}$ meets the other three and fails it.`))]);
  }],
  [1750, 110, (r) => {
    const cs = CONDS(r); if (cs.length < 4) return null; const fine = TRY.map((n) => cs.every((c) => c[1](n))), same = (S) => TRY.every((n, at) => S.every((i) => cs[i][1](n)) === fine[at]);
    let best = [0, 1, 2, 3]; for (let m = 1; m < 15; m++) { const S = range(0, 3).filter((i) => (m >> i) & 1); if (S.length < best.length && same(S)) best = S; }
    const k = best.length;
    return num(`Call an integer $n$ fine if it meets all of: ${cs.map((c, i) => `(${i + 1}) ${c[0]}`).join('; ')}. A shorter definition keeps only some of these conditions and accepts exactly the same integers. What is the smallest number of conditions it can keep?`, k, ['Deleting a condition is safe only if it follows from the ones that are kept.', 'Two conditions may each follow from the rest and still not be deletable together: after the first is deleted, the second may no longer follow.', k === 4 ? 'Here no condition follows from the other three, so all $4$ must stay.' : `Keeping ${best.map((i) => `(${i + 1})`).join(', ')} accepts the same integers, and no shorter list does.`, 'Mathematicians prefer the minimal list: less to check, and nothing is lost.']);
  }],
];
export default {
  4: [
    { id: 'who-wins', name: 'Who wins the quantifier game?', lesson: '4', rungs: wins },
    { id: 'winning-replies', name: 'Find the winning move', lesson: '4', rungs: replies },
    { id: 'proof-skeletons', name: 'Order a proof by its quantifiers', rungs: skeleton },
  ],
  5: [
    { id: 'negate-in-words', name: 'Negate and, or, if', lesson: '5', rungs: inWords },
    { id: 'negate-definitions', name: 'Negate a definition', lesson: '5', rungs: [[1500, 70, negDefs(0, 8)], [1800, 90, negDefs(8, 14)]] },
    { id: 'what-refutes', name: 'What would refute it?', lesson: '5', rungs: refutes },
  ],
  6: [
    { id: 'definition-gates', name: 'Run a definition as a machine', rungs: gates },
    { id: 'unpack-then-package', name: 'Unpack, work, package', lesson: '6', rungs: unpack },
    { id: 'package-the-witness', name: 'Name the witness', lesson: '6', rungs: witness },
    { id: 'redundant-conditions', name: 'Conditions a definition can drop', rungs: redundant },
  ],
};
void gcd; void lcm;
