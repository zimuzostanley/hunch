// Chapter 24, second pass: flows that balance, chains that settle and chains that do not, and chains built on purpose.
import { int, pick, sample, round, shuffle } from '../kit.js';
import { Q, T, val, sum, tidy, range, split, list, num, nums, exact, truths, faulty, S } from './tools.js';

const tenths = (r, n) => shuffle(r, split(r, 10, n));
const table = (P) => ({ table: { head: ['from \\ to', ...P[0].map((_, i) => String(i + 1))], rows: P.map((row, i) => [i + 1, ...row]) } });

const flows = [
  [1350, 100],
  [1500, 90, (r) => {
    const P = [0, 1].map(() => tenths(r, 3)), c = [0, 1, 2].map((j) => 10 - P[0][j] - P[1][j]); if (c.some((x) => x < 0)) return null; const hide = sample(r, [0, 1, 2], 2).sort((a, b) => a - b), rows = P.map((w) => w.map((x) => x / 10)); rows.push(c.map((x, j) => (j === hide[0] ? 'x' : j === hide[1] ? 'y' : x / 10)));
    return nums('In the long run this Markov chain spends equal time in all three states. What are $x$ and $y$?', [['x', c[hide[0]] / 10], ['y', c[hide[1]] / 10]], ['Equal shares mean $\\pi = \\left(\\frac13, \\frac13, \\frac13\\right)$, and $\\pi P = \\pi$ says that the inflow to each state is $\\frac13$.', 'So $\\frac13 \\times$ (sum of a column) $= \\frac13$: every column must add to 1.', `Column ${hide[0] + 1} gives $x = 1 - ${P[0][hide[0]] / 10} - ${P[1][hide[0]] / 10} = ${c[hide[0]] / 10}$, and column ${hide[1] + 1} gives $y = ${c[hide[1]] / 10}$.`, 'Rows adding to 1 say that nothing is lost. Columns adding to 1 say that nothing piles up.'], { show: table(rows), data: { P, hide } });
  }],
  [1750, 130, (r) => {
    const [a, b, c] = tenths(r, 3), [d, e, f] = tenths(r, 3), h = int(r, 1, 7), s = 10 - h, A = c * d, B = b * f, x = Q(s * A, 10 * (A + B)); void a; void e;
    return exact('For which $x$ do the flows of this Markov chain balance across every pair of states, so that a film of it in equilibrium looks the same played backwards?', x, ['Balance on each pair means $\\pi_1P_{12} = \\pi_2P_{21}$, $\\pi_2P_{23} = \\pi_3P_{32}$ and $\\pi_3P_{31} = \\pi_1P_{13}$.', 'Multiply the three: every $\\pi$ cancels, and $P_{12}P_{23}P_{31} = P_{13}P_{32}P_{21}$. Going round the loop is equally likely both ways.', `$${b / 10} \\times ${f / 10} \\times x = ${c / 10} \\times (${s / 10} - x) \\times ${d / 10}$`, `$x = ${T(x)}$`], { show: table([[a, b, c].map((v) => v / 10), [d, e, f].map((v) => v / 10), ['x', `${s / 10} - x`, h / 10]]), data: { P: [[a, b, c], [d, e, f]], h } });
  }],
  [1900, 140],
];

const settle = [
  [1450, 110, (r) => {
    const n = int(r, 3, 12), n2 = int(r, 3, 12), m = int(r, 3, 9), c = int(r, 3, 5), p = int(r, 1, 19) / 20, k = int(r, 2, 9), b = int(r, 4, 8), u = int(r, 2, 6), v = int(r, 2, 6);
    const it = sample(r, [
      [`${n} places in a ring: one place left or right, each with chance $\\frac12$`, n % 2 === 1, n % 2 ? `Going back and forth takes 2 steps and going round takes ${n}. These have no common factor.` : 'Colour the places alternately. Every step changes the colour, so odd and even times never mix.', { t: 'ring', n }],
      [`${n2} places in a ring: always one place clockwise`, false, 'It is a clock. The position at any time is certain, for ever.', { t: 'clock', n: n2, p: 1 }],
      [`${n2} places in a ring: one place clockwise with probability ${p}, otherwise stay`, true, 'Staying put breaks the rhythm, and every place can be reached.', { t: 'clock', n: n2, p }],
      [`${m} places in a line: a random neighbour each time`, false, 'Odd and even places alternate, so the period is 2.', { t: 'line', n: m }],
      [`${c} cards: swap two different cards, chosen at random`, false, 'Each swap turns an even order into an odd one and back, so the period is 2.', { t: 'swap', c }],
      [`${c} cards: choose a position, then again a position (perhaps the same), and swap the two cards`, true, 'Nothing may happen, so the rhythm is broken. Swaps reach every order.', { t: 'lazy', c }],
      [`${c} cards: cut the pack at a random place and exchange the two parts`, false, `Cuts only turn the pack round. From one order you reach ${c} orders and never the rest.`, { t: 'cut', c }],
      [`${c} cards: move the top card to a random position, perhaps back to the top`, true, 'Every order can be reached, and the pack may stay as it is.', { t: 'top', c }],
      [`${k} balls in two boxes: move one random ball to the other box, and count the first box`, false, 'The count changes by exactly 1 each time, so it alternates between odd and even.', { t: 'ehr', n: k }],
      [`A king on an empty ${b} by ${b} board, a random legal move each time`, true, 'It can come back in 2 moves or in 3, and it can reach every square.', { t: 'king', n: b }],
      [`A bishop on an empty ${b} by ${b} board, a random legal move each time`, false, 'It never leaves squares of its own colour, so the start always matters.', { t: 'bishop', n: b }],
      [`Two separate groups of ${u} and ${v} places: a random place in its own group each time`, false, 'The group it starts in is never left, so the start always matters.', { t: 'groups', u, v }],
    ], 4); if (new Set(it.map((x) => x[1])).size < 2) return null;
    return truths(r, 'For which chains does the distribution after $n$ steps settle to one limit, the same from every start?', it.map((x) => x.slice(0, 3)), { head: 'Chain', yes: 'does', no: 'does not', end: 'Two questions decide it for a finite chain: can it get from anywhere to anywhere, and do the return times have no common factor?', data: { it: it.map((x) => x[3]) } });
  }],
  [1850, 120, (r) => {
    const d = int(r, 3, 60), del = pick(r, [0.5, 0.25, 0.2, 0.1, 0.05, 0.02, 0.01, 0.005, 0.001]), x = Math.log(del / d) / Math.log(1 - 1 / d), n = Math.ceil(x), [what, act] = pick(r, [['switches', 'on or off'], ['coins', 'heads or tails'], ['lamps', 'red or green']]); if (x - Math.floor(x) < 0.02 || x - Math.floor(x) > 0.98) return null;
    return num(`A row has ${d} ${what}. Each step picks one at random and sets it ${act} by a fair coin. Run two copies from different starts, always with the same pick and the same setting. Bound the chance that some position has not yet been picked by adding the ${d} chances. From which step on is that bound at most ${del}?`, n, [`Once a position is picked, the two copies agree there for ever. So they agree entirely once all ${d} have been picked.`, `One given position is still untouched after $n$ steps with probability $\\left(1 - \\frac{1}{${d}}\\right)^n$.`, `Solve $${d}\\left(1 - \\frac{1}{${d}}\\right)^n \\le ${del}$: $n \\ge ${round(x, 2)}$, so ${n}.`, 'If one copy starts in equilibrium, the other is now within this distance of it. Two copies that meet are a proof that the start is forgotten.'], { data: { d, del } });
  }],
  [2000, 130, (r) => {
    const n = 2 * int(r, 2, 250), m = int(r, 3, 60), p = int(r, 5, 95) / 100, a = int(r, 10, 980) / 1000, b = 0, c = int(r, 2, 365);
    return faulty(r, [
      { bad: 2, claim: `${n} places form a ring, and each step goes one place left or right with chance $\\frac12$. Then the chance of being at the start after $k$ steps tends to $\\frac{1}{${n}}$.`, lines: ['Every place can be reached from every other.', `The equal shares $\\frac{1}{${n}}$ are stationary, as each place gains half from each neighbour.`, 'So the distribution after $k$ steps tends to these equal shares.'], why: `${n} is even, so the walk is at an even distance from the start after an even number of steps, and at an odd distance otherwise. The chance is 0 for every odd $k$.`, fix: 'Convergence also needs period 1. The share of time at each place does tend to the equal shares.' },
      { bad: 1, claim: `${m} places form a ring. Each step goes one place clockwise with probability ${p}, otherwise it stays. Then in equilibrium the flows between any two places are equal in both directions.`, lines: [`The equal shares $\\frac{1}{${m}}$ are stationary: each place gains $\\frac{${p}}{${m}}$ and loses $\\frac{${p}}{${m}}$.`, 'Since $\\pi$ is stationary, $\\pi_iP_{ij} = \\pi_jP_{ji}$ for all $i$ and $j$.', 'So the flows are equal in both directions between any two places.'], why: `From one place to the next flows $\\frac{${p}}{${m}}$, and back flows 0. Stationary means that the total in equals the total out.`, fix: 'Balance on each pair gives a stationary distribution, but not the other way round.' },
      { bad: 2, claim: `From state 1 a chain stays with probability ${a}, otherwise it goes to 2. States 2 and 3 are never left. Then the chance of ending in state 3 does not depend on the start.`, lines: ['The chain has finitely many states, so it has a stationary distribution.', 'States 2 and 3 return to themselves in one step, so their period is 1.', 'So the chain tends to its one stationary distribution from every start.'], why: 'There are two states that are never left. All the mass on 2 is stationary, and so is all the mass on 3.', fix: 'One limit for every start needs a chain in which every state can reach every other.' },
      { bad: -1, claim: `A chain on ${c} states always moves from $i$ to $i + 1$, and from ${c} back to 1. Then in the long run the share of time spent in state 1 is $\\frac{1}{${c}}$.`, lines: [`From any start, state 1 is visited exactly once in every ${c} steps in a row.`, `So the number of visits in the first $k$ steps differs from $\\frac{k}{${c}}$ by at most 1.`, `Divide by $k$: the share of time tends to $\\frac{1}{${c}}$.`], steps: ['The distribution at step $k$ never settles here, yet the share of time does.'] },
    ], ['The stationary distribution can’t have equal entries.', 'The chain has no stationary distribution.', 'The first step must be drawn from the stationary distribution.'], { data: { n, m, p, a, b, c } });
  }],
];

const build = [
  [1600, 120],
  [1800, 120, (r) => {
    const n = int(r, 3, 5), w = range(1, n).map(() => int(r, 1, 15)), W = w.reduce((a, b) => a + b), pairs = range(0, n - 1).flatMap((i) => range(i + 1, n - 1).map((j) => Math.min(w[i], w[j]))), t = pairs.reduce((a, b) => a + b), ans = Q(2 * t, (n - 1) * W); if (new Set(w).size === 1) return null;
    return exact(`A Metropolis chain aims at shares proportional to ${list(w)} on ${n} states. Each step proposes one of the other states, all equally likely, and accepts a move from weight $w$ to weight $v$ with probability $\\min(1, v/w)$. In the long run, what fraction of proposals is accepted?`, ans, [`In equilibrium the accepted flow from $i$ to $j$ is $\\frac{w_i}{${W}} \\cdot \\frac{1}{${n - 1}} \\cdot \\min\\left(1, \\frac{w_j}{w_i}\\right) = \\frac{\\min(w_i, w_j)}{${W * (n - 1)}}$.`, `The smaller weights of the ${pairs.length} pairs add to ${t}, and each pair counts in both directions.`, `$\\frac{2 \\times ${t}}{${W * (n - 1)}} = ${T(ans)}$`, 'Flat targets accept nearly everything. Uneven ones refuse a lot, and those refusals are what holds the chain at the heavy states.'], { data: { w } });
  }],
  [1950, 130, (r) => {
    const n = int(r, 3, 4), w = range(1, n).map(() => int(r, 1, 15)), W = w.reduce((a, b) => a + b), i = int(r, 0, n - 1), m = w.map((x, a) => w.reduce((s, y, b) => (b === a ? s : s + Math.min(x, y)), 0)), M = m.reduce((a, b) => a + b), ans = Q(m[i], M); if (ans[0] * W === ans[1] * w[i]) return null;
    return exact(`A Metropolis chain aims at shares proportional to ${list(w)} on states 1 to ${n}, proposing each other state with equal chance. By mistake you record its state only after an accepted move, so refusals leave no entry. In the long run, what share of your entries is state ${i + 1}?`, ans, ['Entries follow the accepted moves. In equilibrium the flow of accepted moves into state $i$ is proportional to $\\sum_{j \\ne i} \\min(w_i, w_j)$.', `These sums are $${m.join(', ')}$, with total ${M}.`, `State ${i + 1} gets $\\frac{${m[i]}}{${M}} = ${T(ans)}$, instead of $${T(Q(w[i], W))}$.`, 'Refusals are part of the sample. Each one is another step spent where the chain is.'], { data: { w, i } });
  }],
];
void sum; void num;

export default [
  S('flows-in-balance', 'Balancing the flows', flows, '24.1'),
  S('settling-or-not', 'Will it settle?', settle, 24),
  S('chains-on-purpose', 'Building a chain with a given share', build, '24.2'),
];
