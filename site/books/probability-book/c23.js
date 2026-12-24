// Chapter 23, second pass: what a state must hold, leaving and returning, and the rhythm of a chain.
import { int, pick, sample, round, gcd, shuffle } from '../kit.js';
import { Q, T, val, add, mul, sub, div, tidy, range, split, num, dp, nums, exact, truths, faulty, S } from './tools.js';

const grid = (P, names = P.map((_, i) => String(i + 1))) => ({ table: { head: ['from \\ to', ...(names.length === P[0].length ? names : names.concat())], rows: P.map((row, i) => [names[i], ...row]) } });
const tenths = (r, n) => shuffle(r, split(r, 10, n));

const remember = [
  [1350, 100, (r) => {
    const k = int(r, 3, 6), t = int(r, 2, k), m = int(r, 2, 6), j = int(r, 1, k), lap = (n) => `The remainder when ${n ? 'the latest roll minus the one before' : 'the sum of the last two rolls'} is divided by `, mod = () => (r() < 0.5 ? pick(r, range(2, k).filter((x) => k % x === 0)) : int(r, 2, k)), two = (n) => { const q = mod(); return [`${lap(n)}${q}`, k % q === 0, k % q === 0 ? `Divided by ${q}, a roll leaves each remainder equally often. So the next entry is a fresh one, whatever came before.` : `Divided by ${q}, a roll does not leave each remainder equally often. Older entries help you to work out the latest roll.`, { t: n ? 'dmod' : 'smod', m: q }]; };
    const it = sample(r, [two(0), two(0), two(1), two(1),
      ['The total of all rolls so far', true, 'The next total is this total plus a fresh roll.', { t: 'sum' }],
      ['The largest roll so far', true, 'The next one is the larger of this and a fresh roll.', { t: 'max' }],
      ['The smallest roll so far', true, 'The next one is the smaller of this and a fresh roll.', { t: 'min' }],
      [`The remainder when the total so far is divided by ${m}`, true, 'The next remainder needs only this one and a fresh roll.', { t: 'mod', m }],
      [`How many rolls so far were at least ${t}`, true, 'The count goes up by 1 or not, depending only on a fresh roll.', { t: 'count', j: t }],
      [`Whether the latest roll is at least ${t}`, true, 'These are independent of one another. Independence is a special case.', { t: 'ind', j: t }],
      ['The sum of the last two rolls', false, 'The next sum keeps the latest roll, and older sums help you to work out what that was.', { t: 'two' }],
      ['Whether the latest roll beat the one before', false, 'A run of rises means that the latest roll is probably high, so another rise is less likely.', { t: 'rise' }],
      ['The larger of the last two rolls', false, 'The past tells you which of the two it was, and so whether it is about to drop out.', { t: 'big' }],
      ['How many different numbers have come up so far', true, 'With $d$ of them seen, a new one comes with the same chance whatever the order was.', { t: 'dis' }],
      [`How many rolls since the last ${j}, or since the start`, true, 'It goes up by 1 or back to 0, depending only on a fresh roll.', { t: 'since', j }],
      ['The latest roll minus the one before', false, 'The next difference depends on the latest roll itself, and older differences help to pin it down.', { t: 'diff' }],
    ], 4); if (new Set(it.map((x) => x[1])).size < 2 || new Set(it.map((x) => x[0])).size < 4) return null;
    return truths(r, `You roll a fair die with ${k} sides, numbered 1 to ${k}, again and again. After each roll you write down one thing. Which of these records form a Markov chain?`, it.map((x) => x.slice(0, 3)), { head: 'What you write down', yes: 'does', no: 'does not', end: 'Ask whether older entries would still help you to predict the next one, once you know the latest entry.', data: { k, it: it.map((x) => x[3]) } });
  }],
  [1650, 110, (r) => {
    const P = [0, 1, 2].map(() => tenths(r, 3)), i = int(r, 0, 2), j = int(r, 0, 2), k = int(r, 0, 2), den = [0, 1, 2].reduce((s, m) => s + P[i][m] * P[m][k], 0), y = Q(P[i][j] * P[j][k], den);
    return exact(`The table gives the one-step probabilities of a Markov chain. It was in state ${i + 1} two steps ago and is in state ${k + 1} now. What is the probability that it was in state ${j + 1} in between?`, y, [`Weigh every way through: ${[0, 1, 2].map((m) => `by ${m + 1}, $${P[i][m] / 10} \\times ${P[m][k] / 10} = ${P[i][m] * P[m][k] / 100}$`).join('; ')}.`, `State ${j + 1} has a share of $\\frac{${P[i][j] * P[j][k] / 100}}{${den / 100}} = ${T(y)}$.`, `The first step alone gave it ${P[i][j] / 10}. Knowing the present changes your view of the past, by Bayes’ theorem.`], { show: grid(P.map((w) => w.map((x) => x / 10))), data: { P, i, j, k } });
  }],
  [1850, 130, (r) => {
    const a = int(r, 2, 8), b = int(r, 2, 8), row = (into, first) => { const u = 10 - into, x = int(r, 0, into), y = int(r, 0, u); return first ? [y, u - y, x, into - x] : [x, into - x, y, u - y]; }, P = [row(a, true), row(a, true), row(b, false), row(b, false)]; const ans2 = ((10 - a) * a + a * (10 - b)) / 100, x = P[1][2]; if (P[1][0] === 0 && x === 0) return null;
    const show = P.map((w, i) => w.map((v, j) => (i === 1 && j === 2 ? 'x' : i === 1 && j === 0 ? '?' : v / 10)));
    return nums('You watch this Markov chain, but you can only see whether it is in $A = \\{1, 2\\}$ or $B = \\{3, 4\\}$. For which $x$ is the record of A’s and B’s itself a Markov chain, whatever the starting distribution? For that $x$, what is the probability of B two steps after A?', [['x', x / 10], ['B two steps later', ans2]], [`From state 1 the chain goes to B with probability $${P[0][2] / 10} + ${P[0][3] / 10} = ${a / 10}$. State 2 must do the same, or it would matter which state of A you are in.`, `$x + ${P[1][3] / 10} = ${a / 10}$, so $x = ${x / 10}$. States 3 and 4 already agree: both go to A with probability ${b / 10}.`, `Now use the two-state chain: $${(10 - a) / 10} \\times ${a / 10} + ${a / 10} \\times ${(10 - b) / 10} = ${ans2}$.`, 'States can be merged when they send the same chance to every group.'], { show: grid(show), data: { P, x } });
  }],
];

const returns = [
  [1500, 110, (r) => {
    const [a, b, o] = tenths(r, 3), [c, d, e] = tenths(r, 3), f = add(Q(a, 10), mul(Q(b, 10), Q(c, 10 - d))), v = div(1, sub(1, f)); if (val(v) > 40 || a > 6 || d > 6) return null;
    const s = 1 + Math.floor(r() * 2), z = 3 - s, rows = s === 1 ? [[1, a, b, o], [2, c, d, e]] : [[1, d, c, e], [2, b, a, o]];
    return exact(`The table gives the one-step probabilities of a Markov chain. Out means that it never comes back. It starts in state ${s}. How many times is it in state ${s} on average, counting the start?`, v, [`From state ${z} it gets back to ${s} before leaving with probability $\\frac{${c / 10}}{1 - ${d / 10}} = ${T(Q(c, 10 - d))}$.`, `So from state ${s} it returns with probability $f = ${a / 10} + ${b / 10} \\times ${T(Q(c, 10 - d))} = ${T(f)}$.`, `Every visit is a fresh start, so the number of visits is geometric with mean $\\frac{1}{1 - f} = ${T(v)}$.`], { show: { table: { head: ['from \\ to', '1', '2', 'Out'], rows: rows.map(([k, ...w]) => [k, ...w.map((x) => x / 10)]) } }, data: { s, a: rows[0][1], b: rows[0][2], c: rows[1][1], d: rows[1][2] } });
  }],
  [1700, 130, (r) => {
    const A = tenths(r, 4), B = tenths(r, 4), c = Q(10 - A[0]), d = Q(10 - B[1]), det = sub(mul(c, d), A[1] * B[0]), h = div(add(mul(A[2], d), A[1] * B[2]), det);
    const rows = [[1, ...A.map((x) => x / 10)], [2, ...B.map((x) => x / 10)], ['A', 0, 0, 1, 0], ['B', 0, 0, 0, 1]];
    return exact('The table gives the one-step probabilities of a Markov chain. It starts in state 1. What is the probability that it ends up in A rather than B?', h, ['Let $h_1$ and $h_2$ be the chances of ending in A from states 1 and 2. Condition on the first step.', `$h_1 = ${A[2] / 10} + ${A[0] / 10}h_1 + ${A[1] / 10}h_2$ and $h_2 = ${B[2] / 10} + ${B[0] / 10}h_1 + ${B[1] / 10}h_2$`, `Solve the two equations: $h_1 = ${T(h)}$.`, 'States 1 and 2 have a way out, so the chain leaves them for ever with probability 1. Only the exit is in doubt.'], { show: { table: { head: ['from \\ to', '1', '2', 'A', 'B'], rows } }, data: { A, B } });
  }],
  [1900, 120, (r) => {
    const p = pick(r, [0.5, 0.5, 0.3, 0.4, 0.45, 0.49, 0.51, 0.55, 0.6]), k = int(r, 1, 4), a = pick(r, [0.5, 0.75, 1, 1.25, 1.5, 2]), b = pick(r, [0.5, 0.8, 1, 1, 1.2, 1.5, 2, 3]), m = int(r, 3, 60), c = int(r, 1, 9) / 10, dd = int(r, 1, 4), pw = (x, s) => (x === 1 ? s : `${s}^{${x}}`), l = int(r, 2, 9);
    const it = sample(r, [
      [`A walk on the whole numbers: up 1 with probability ${p}, down 1 otherwise`, p === 0.5, p === 0.5 ? 'The chance of being back after $2n$ steps falls like $\\frac{1}{\\sqrt n}$, and those add up to infinity.' : 'It drifts off, and the return chances fall like powers of a number below 1.', { t: 'walk', p }],
      [`${k === 1 ? 'One fair walker' : `${k} independent fair walkers`} on a line, one step each at a time. Back means ${k === 1 ? 'back at the start' : 'all at their starts at once'}`, k <= 2, `The chance falls like $n^{-${k}/2}$. The sum is ${k <= 2 ? 'infinite' : 'finite'}.`, { t: 'pow', a: k / 2 }],
      [`Back after $n$ steps with probability about $\\frac{${c}}{${pw(a, 'n')}}$`, a <= 1, `$\\sum ${a === 1 ? '\\frac1n' : `n^{-${a}}`}$ is ${a <= 1 ? 'infinite' : 'finite'}.`, { t: 'pow', a }],
      [`From $i \\ge 0$ go to 0 with probability $\\frac{1}{${pw(b, `(i + ${l})`)}}$, otherwise to $i + 1$. Start at 0`, b <= 1, b <= 1 ? 'The chance of climbing for ever is a product of factors whose losses add up to infinity, so it is 0.' : 'The losses have a finite sum, so the chance of climbing for ever is above 0.', { t: 'climb', b, l }],
      [`A chain with ${m} states, each of which can reach every other`, true, 'With finitely many states and no way out, there is nowhere to get lost.', { t: 'fin' }],
      [`A fair walk on a grid in ${dd} dimension${dd > 1 ? 's' : ''}, each step to a random neighbour`, dd <= 2, `The chance of being back falls like $n^{-${dd}/2}$. The sum is ${dd <= 2 ? 'infinite' : 'finite'}.`, { t: 'pow', a: dd / 2 }],
    ], 4); if (new Set(it.map((x) => x[1])).size < 2) return null;
    return truths(r, 'Which chains are sure to come back to their starting state?', it.map((x) => x.slice(0, 3)), { head: 'Chain', yes: 'is', no: 'is not', end: 'The test: add up the chances of being back at step $n$. An infinite sum means a certain return, and a finite sum means a chance of never returning.', data: { it: it.map((x) => x[3]) } });
  }],
  [2050, 130, (r) => {
    const a = int(r, 10, 90) / 10, b = int(r, 10, 90) / 10, c = int(r, 5, 990) / 1000, L = int(r, 2, 24), M = L + int(r, 1, 24), f = int(r, 50, 950) / 1000, u = tidy((1 - a / 10) ** 2 + (a * b) / 100), w = tidy((b / 10) * (1 - a / 10) + (1 - b / 10) * (b / 10)); if (Math.abs(a + b - 10) < 0.05 || M % L === 0) return null;
    return faulty(r, [
      { bad: 1, claim: `A chain on states 1 and 2 goes from 1 to 2 with probability ${tidy(a / 10)} and from 2 to 1 with probability ${tidy(b / 10)}. Then $P(X_2 = 1)$ is the same whatever $X_0$ was.`, lines: ['By the Markov property, $X_2$ depends on the past only through $X_1$.', 'So $X_2$ is independent of $X_0$.', 'So $P(X_2 = 1 \\mid X_0 = 1) = P(X_2 = 1 \\mid X_0 = 2)$.'], why: `Independence holds only once $X_1$ is known. Without it, $X_0$ still tells you about $X_1$: the two chances are ${u} and ${w}.`, fix: 'The past matters through the present. It is not useless by itself.' },
      { bad: 2, claim: `States 1 and 2 can reach each other. From state 2 there is also a step to state 3 with probability ${c}, and state 3 is never left. Then states 1 and 2 are recurrent.`, lines: ['States 1 and 2 can each reach the other, so they form one class.', 'The chain has finitely many states, so some state is visited infinitely often.', 'So the finite class $\\{1, 2\\}$ is visited infinitely often, and its states are recurrent.'], why: `The class has a way out. Each visit to state 2 risks ${c} of leaving for good, so there are only finitely many.`, fix: 'In a finite chain a class is recurrent exactly when no step leaves it. Here the recurrent state is 3.' },
      { bad: 1, claim: `A chain can return to state 1 in ${L} steps, and also in ${M} steps, but in no fewer than ${L}. Then state 1 has period ${L}.`, lines: [`The shortest possible return takes ${L} steps.`, `So every possible return takes a multiple of ${L} steps.`, `The greatest common divisor of the return times is therefore ${L}.`], why: `A return in ${M} steps is possible, and ${M} is not a multiple of ${L}.`, fix: `The period divides $\\gcd(${L}, ${M}) = ${gcd(L, M)}$.` },
      { bad: -1, claim: `From state 1 a chain comes back to state 1 with probability ${f}. Starting there, it is in state 1 on average $${T(div(1, sub(1, Q(Math.round(f * 1000), 1000))))}$ times, counting the start.`, lines: ['Each time the chain is in state 1, the future is a fresh copy, whatever came before.', `So after each visit there is another with probability ${f}, independently.`, `The number $N$ of visits has $P(N \\ge k) = ${f}^{k - 1}$ for $k \\ge 1$.`, `Its mean is $\\sum_{k \\ge 1} ${f}^{k - 1} = \\frac{1}{1 - ${f}}$.`], steps: ['A mean below infinity goes with a chance of never coming back.'] },
    ], ['The chain must be aperiodic for this.', 'The first line assumes the conclusion.', 'The rows of the matrix need not add to 1.'], { data: { a, b, c, L, M, f, u, w } });
  }],
];

const rhythm = [
  [1550, 110, (r) => {
    const g = pick(r, [1, 1, 2, 2, 3, 4]), k = pick(r, [2, 3, 3]), L = sample(r, range(2, 16), k).sort((x, y) => x - y).map((x) => x * g), d = L.reduce(gcd), ok = [true]; for (let n = 1; n < 900; n++) ok.push(L.some((x) => n >= x && ok[n - x])); const no = range(1, 899).filter((n) => n % d === 0 && !ok[n]); if (!no.length) return null; const big = no.at(-1), next = [1, 2, 3].map((i) => big + i * d);
    return nums(`From its start a chain chooses at random between ${k === 2 ? 'two' : 'three'} loops, of ${L.slice(0, -1).join(', ')} and ${L.at(-1)} steps. Each loop brings it back to the start only at its end, and then it chooses again. What is the period of the start? And which is the largest multiple of the period at which it cannot be back?`, [['Period', d], ['Largest gap', big]], [`Return times are sums of loops, so all are multiples of $\\gcd(${L.join(', ')}) = ${d}$.`, `List the possible returns: ${range(1, 399).filter((n) => ok[n]).slice(0, 8).join(', ')}, …`, `${big} can’t be made. ${next[0]}, ${next[1]}, ${next[2]} and all later multiples of ${d} can.`, 'After some point the rhythm is the only restriction left. That is why a chain with period 1 can settle.'], { data: { L } });
  }],
  [1700, 110, (r) => {
    const m = int(r, 2, 40), e = int(r, 0, 20), al = pick(r, [0.5, 0.6, 0.7, 0.75, 0.8, 0.85, 0.9, 0.95]), N = m + e + 1, t = (1 - al) / N, h = (t + al * (m * t + e * t)) / (1 - al * al);
    return dp(`A hub page links to ${m} pages, and each of those links only to the hub.${e ? ` ${e === 1 ? 'One more page links' : `Another ${e} pages link`} only to the hub, and nothing links to ${e === 1 ? 'it' : 'them'}.` : ''} A surfer follows a random link with probability ${al}, otherwise jumps to one of all ${N} pages at random. In the long run, what share of the time is spent at the hub?`, h, 3, [`Every page receives $\\frac{${tidy(1 - al)}}{${N}} \\approx ${round(t, 5)}$ from the jumps.`, `Let $h$ be the hub’s share. The ${m} linked pages together have $L = ${m} \\times ${round(t, 5)} + ${al}h$.${e ? ` The other${e === 1 ? '' : `s together`} ${e === 1 ? 'has' : 'have'} ${round(e * t, 5)}.` : ''}`, `$h = ${round(t, 5)} + ${al}(L${e ? ` + ${round(e * t, 5)}` : ''})$, so $h \\approx ${round(h, 4)}$.`, 'Without the jumps this chain would alternate between hub and others for ever. The jumps make it settle, which is the idea of PageRank.'], { data: { m, e, al } });
  }],
  [1850, 120, (r) => {
    const x = int(r, 5, 95), w = int(r, 5, 95), y = tidy((x * x + (100 - x) * w) / 1e4), l = tidy((x - w) / 100), pi = w / (100 - x + w); if (x === w) return null; const [A, B] = pick(r, [['open', 'shut'], ['on', 'off'], ['awake', 'asleep'], ['full', 'empty'], ['up', 'down']]);
    return nums(`A two-state Markov chain is either ${A} or ${B}. When it is ${A}, it is ${A} one step later with probability ${x / 100}, and ${A} two steps later with probability ${y}. When it is ${B}, what is the probability that it is ${A} one step later? And in the long run, what share of the time is it ${A}?`, [[`From ${B}`, w / 100], ['Long-run share', pi, 0.0015]], [`Let $w$ be the first unknown. Two steps go through ${A} or ${B}: $${x / 100}^2 + ${tidy(1 - x / 100)}w = ${y}$.`, `So $w = \\frac{${y} - ${tidy((x * x) / 1e4)}}{${tidy(1 - x / 100)}} = ${w / 100}$.`, `In the long run the flows balance: $${tidy(1 - x / 100)}\\pi = ${w / 100}(1 - \\pi)$, so $\\pi \\approx ${round(pi, 4)}$.`, `Every step multiplies the distance from that by $${x / 100} - ${w / 100} = ${l}$, whatever the start.`], { data: { x, y } });
  }],
];
void num;

export default [
  S('what-to-remember', 'What must the state remember?', remember, 23),
  S('visits-and-returns', 'Leaving, returning, getting lost', returns, '23.1'),
  S('rhythm-and-forgetting', 'Rhythm and forgetting', rhythm, '23.2'),
];
