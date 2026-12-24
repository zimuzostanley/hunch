// Levels that ask for a judgement instead of a number: chapters 24, 26, 34, 35 and 40.
// Keyed by skill, then by the position of the level in its skill. The level's rating and time stand in the skill itself.
import { int, pick, sample, shuffle, round, texMatrix } from '../kit.js';
import { Q, T, val, range, tidy, truths, changes, either, ranking, oneTrue, faulty, plural, list } from './tools.js';

const hund = (r, a, b) => int(r, a, b) / 100, mat = (P) => texMatrix(P.map((x) => x.map((y) => String(tidy(y)))));

/** A 3-state chain in hundredths with every move possible. */
const chain3 = (r) => range(1, 3).map(() => { const a = int(r, 2, 14), b = int(r, 2, 18 - a); return shuffle(r, [a, b, 20 - a - b]).map((x) => x / 20); });
const shifted = (P, i, from, to, d) => P.map((row, k) => (k === i ? row.map((x, j) => tidy(j === from ? x - d : j === to ? x + d : x)) : row));
const lazyRow = (P, i) => P.map((row, k) => (k === i ? row.map((x, j) => tidy(j === i ? (1 + x) / 2 : x / 2)) : row));


export default {
  // ---------- Chapter 24
  stationary: { 2: (r) => {
    const P = chain3(r), d = pick(r, [0.05, 0.1]), k = int(r, 2, 3), o = 5 - k; if (P[0][0] <= d || P[1][2] <= d || P[2][0] <= d) return null;
    return changes(r, `A Markov chain on states 1, 2, 3 has $P = ${mat(P)}$.`, 'the long-run share of state 1', [
      ['Before each step flip a fair coin, and stay put on heads.', 0, 'Every flow is halved, so the balance between them is as before.', { P: P.map((row, i) => row.map((x, j) => (x + (i === j ? 1 : 0)) / 2)) }],
      [`Start the chain in state ${k} instead of state 1.`, 0, 'The start is forgotten.', { start: k - 1 }],
      ['Halve both chances of leaving state 1, and stay there otherwise.', 1, 'Each stay in 1 gets longer, and nothing else changes.', { P: lazyRow(P, 0) }],
      [`Halve both chances of leaving state ${k}, and stay there otherwise.`, -1, `Each stay in ${k} gets longer, at the cost of the others.`, { P: lazyRow(P, k - 1) }],
      [`In row 2, move ${d} from the third entry to the first.`, 1, 'The way back to 1 gets shorter, so its visits come more often.', { P: shifted(P, 1, 2, 0, d) }],
      [`In row 3, move ${d} from the first entry to the second.`, -1, 'The way back to 1 gets longer.', { P: shifted(P, 2, 0, 1, d) }],
      [`In row 1, move ${d} from the first entry to entry ${o}.`, -1, 'The chain leaves 1 more often.', { P: shifted(P, 0, 0, o - 1, d) }],
    ], { P, start: 0 }, { end: 'The share of a state is 1 divided by the mean time between two visits to it. Ask what happens to that time.' });
  } },
  mixing: { 1: (r) => {
    const items = range(1, 4).map(() => { const a = hund(r, 2, 98), b = hund(r, 2, 98), l = tidy(1 - a - b); return [`leaves 1 with probability ${a}, leaves 2 with probability ${b}`, Math.abs(l), [a, b], `the factor is $1 - ${a} - ${b} = ${l}$.`]; });
    if (items.some((x) => x[1] < 0.03)) return null;
    return ranking(r, 'Four Markov chains on the states 1 and 2. Put them in order, from the one that remembers its start longest to the one that forgets it fastest.', items, { gap: 1.3, head: 'Chain', steps: ['At each step the distance from the long-run shares is multiplied by 1 minus the two leaving probabilities. Only the size of this factor counts.'], end: 'A chain that nearly always leaves remembers as well as one that hardly ever does. It forgets at once when the two probabilities add up to 1.' });
  } },
  'flows-in-balance': {
    0: (r) => {
      const ids = ['A', 'B', 'C', 'D', 'E', 'F', 'G'], edges = [], deg = Object.fromEntries(ids.map((x) => [x, 0])); ids.forEach((a, i) => ids.slice(i + 1).forEach((b, j) => { if (r() < (j === 0 ? 0.85 : 0.33)) { edges.push([a, b]); deg[a]++; deg[b]++; } }));
      const seen = new Set(['A']); for (let k = 0; k < 7; k++) for (const [a, b] of edges) { if (seen.has(a)) seen.add(b); if (seen.has(b)) seen.add(a); } if (seen.size < 7) return null;
      const by = {}; for (const x of shuffle(r, ids)) by[deg[x]] = x; const on = Object.values(by); if (on.length < 4) return null; const four = sample(r, on, 4).sort(), answer = [...four].sort((a, b) => deg[b] - deg[a]);
      const nodes = ids.map((id, i) => ({ id, x: round(0.5 + 0.48 * Math.cos((2 * Math.PI * i) / 7), 3), y: round(0.5 + 0.48 * Math.sin((2 * Math.PI * i) / 7), 3) }));
      return { kind: 'text', ask: `A walker on this network moves at each step to one of the joined places, all equally likely. Put ${list(four)} in order, from the place visited most often in the long run to the one visited least often. Give the letters in that order.`, show: { graph: { nodes, edges } }, answer: answer.join(''), hint: 'four letters, like CADB', steps: ['Suppose each place holds as much probability as it has edges. Then each edge carries 1 in both directions at each step, and nothing changes.', `So the shares are in proportion to the numbers of edges: ${answer.map((x) => `${x} has ${deg[x]}`).join(', ')}.`, 'Where the neighbours lie plays no part, only how many there are.'], data: { edges, four } };
    },
    3: (r) => {
      const b = int(r, 1, 10), c = int(r, 1, 10), a = r() < 0.4 ? b : int(r, 1, 10), e = int(r, 1, 10), p31 = b + c - a, p32 = a + e - b; if (p31 < 1 || p32 < 1 || b + c > 18 || a + e > 18 || p31 + p32 > 18) return null;
      const P = [[20 - b - c, b, c], [a, 20 - a - e, e], [p31, p32, 20 - p31 - p32]].map((x) => x.map((y) => y / 20)), d = Math.sign(b - a), [i, j] = sample(r, [1, 2, 3], 2);
      const items = sample(r, [
        either(r, 'the flow from 1 to 2', 'the flow from 2 to 1', 'is larger than', d, `The shares are equal, so compare ${b / 20} with ${a / 20}.`, ['flow', 0, 1]),
        either(r, 'the flow from 1 to 3', 'the flow from 3 to 1', 'is larger than', -d, `The shares are equal, so compare ${c / 20} with ${p31 / 20}.`, ['flow', 0, 2]),
        either(r, `State ${i}`, `state ${j}`, 'is visited more often than', 0, 'All columns add up to 1, so equal shares stay equal.', ['share', i - 1, j - 1]),
        ['A film of the chain looks the same when it is played backwards.', d === 0, d ? 'More goes round one way than the other.' : 'The flows between each pair are equal.', ['film']],
        ['The net flow from 1 to 2 is the same as the net flow from 2 to 3.', true, 'What comes net into state 2 must leave it again.', ['net', 1]],
        ['The net flow from 1 to 2 is the same as the net flow from 1 to 3.', d === 0, 'One goes into state 1 and the other out of it, so they have opposite signs.', ['net', 2]],
      ], 4);
      return truths(r, `Every row and every column of $P = ${mat(P)}$ adds up to 1. A chain on states 1, 2, 3 has moved by $P$ for a long time. Which statements are true?`, items, { end: 'Equal shares do not make a chain reversible. For that, each single pair must be in balance.', data: { P, items: items.map((x) => x[3]) } });
    },
  },
  'chains-on-purpose': { 0: (r) => {
    const items = range(1, 4).map(() => { const w = int(r, 1, 12), v = int(r, 1, 12), p = int(r, 1, 9) / 10, q = r() < 0.35 ? p : int(r, 1, 9) / 10, a = v * q, b = w * p; return Math.abs(a - b) < 0.05 && r() < 0.7 ? null : [`weight ${w} to weight ${v}, proposed with probability ${p}, the way back with ${q}`, a >= b - 1e-9, v === w && p === q ? `The same flow both ways, ${tidy(a)}.` : `$${v} \\cdot ${q} = ${tidy(a)}$ against $${w} \\cdot ${p} = ${tidy(b)}$.`, ['sure', w, v, p, q]]; });
    if (items.some((x) => !x)) return null;
    return truths(r, 'A chain is built by the Metropolis-Hastings rule, so that its long-run shares are in proportion to given weights. Which of these proposed moves are accepted for certain?', items, { head: 'From', yes: 'is certain', no: 'is not', end: 'Compare the flow back with the flow there. A move is held up only when it would carry more than the way back does. The total of all weights is never needed.', data: { items: items.map((x) => x[3]) } });
  } },
  // ---------- Chapter 26
  reflection: {
    1: (r) => {
      const n = int(r, 6, 13), m = int(r, 1, 5), odd = (n + m) % 2 === 1, j = int(r, 1, 4), k = Math.max(1, j + pick(r, [0, 0, -2, 2])), c = int(r, 1, 3); if ((n + m + j) % 2 || m + Math.max(j, k) > n) return null;
      const items = sample(r, [
        [`Reaching ${m} at some time and ending at ${m - j} is as likely as ending at ${m + k}.`, j === k, `Reflect the path from its first visit to ${m} on. An end ${j} below ${m} becomes an end ${j} above it.`, ['pair', n, m, j, k]],
        [`Reaching ${m} is exactly twice as likely as ending above ${m}.`, odd, odd ? `After ${n} steps the walk cannot be at ${m}, so half of the paths that reach it end above.` : `Paths that end exactly at ${m} have also reached it.`, ['twice', n, m]],
        [`Never reaching ${m} is as likely as ending strictly between $-${m}$ and ${m}.`, odd, `Never reaching ${m} is as likely as ending at least at $-${m}$ and below ${m}. ${odd ? `The walk cannot end at $-${m}$.` : `The end $-${m}$ is possible and counts too.`}`, ['between', n, m]],
        either(r, `reaching ${m}`, `reaching $-${m + c}$`, 'is more likely than', 1, 'By symmetry only the distance matters.', ['reach', n, m, m + c]),
        either(r, `reaching ${m + c}`, `ending at ${m} or higher`, 'is more likely than', signOf(reach(n, m + c) - tail(n, m)), 'Reaching a level is as likely as ending at it or above, plus ending above it.', ['reachEnd', n, m + c, m]),
      ], 4);
      return truths(r, `A fair walk starts at 0 and takes ${n} steps, each 1 up or 1 down. Which statements are true?`, items, { end: 'Everything comes from one trick: flip the path after its first visit to the level.', data: { items: items.map((x) => x[3]) } });
    },
    2: (r) => {
      const b = int(r, 3, 40), a = b + int(r, 2, 40), n = a + b, win = T(Q(a - b, n)), first = Q(a, n), tie = Q(b, n), claim = (x) => `Red beats Blue by ${a} votes to ${b}. If the votes are counted in random order, Red is ahead from the first vote to the last with probability $${x}$.`, half = Q(n - 2 * b, 2 * n), next = Q(a * b, n * (n - 1)), slow = Q(a * (n - 1) - a * b, n * (n - 1));
      const L1 = `The first vote must be for Red. This has probability $${T(first)}$.`, L2 = `From the orders that begin with Red, take away those with a tie later. Swap the two names up to the first tie: this pairs them with the orders that begin with Blue, so they have probability $${T(tie)}$.`;
      if (half[0] <= 0) return null;
      return faulty(r, [
        { bad: -1, claim: claim(win), lines: [L1, L2, `What is left has probability $${T(first)} - ${T(tie)} = ${win}$.`], says: [['first', val(first)], ['tie', val(tie)], ['ahead', (a - b) / n]] },
        { bad: 0, claim: claim(T(half)), lines: ['The first vote must be for Red. This has probability $\\frac{1}{2}$.', L2, `What is left has probability $\\frac{1}{2} - ${T(tie)} = ${T(half)}$.`], says: [['first', 0.5], ['tie', val(tie)], ['ahead', val(half)]], why: 'In a random order each vote is equally likely to be the first, and more of them are for Red.' },
        { bad: 1, claim: claim(T(slow)), lines: [L1, `From the orders that begin with Red, take away those with a tie later. The tie comes when Blue takes the second vote, so they have probability $${T(next)}$.`, `What is left has probability $${T(first)} - ${T(next)} = ${T(slow)}$.`], says: [['first', val(first)], ['tie', val(next)], ['ahead', val(slow)]], why: 'A tie after two votes is only one way to lose the lead. It can also be lost later.' },
        { bad: 2, claim: claim(T(first)), lines: [L1, L2, `So Red is ahead throughout with probability $1 - ${T(tie)} = ${T(first)}$.`], says: [['first', val(first)], ['tie', val(tie)], ['ahead', val(first)]], why: 'The orders that begin with Blue have to be taken away too, not only those with a later tie.' },
      ], ['The order of counting changes who wins in the end.', 'Orders with a later tie are more likely than orders that begin with Blue.', 'The answer cannot depend on the size of the lead.', 'Swapping the names up to the first tie changes the final result.'], { sound: 0.25, data: { a, b } });
    },
  },
  'gamblers-ruin': { 1: (r) => {
    const h = int(r, 4, 15), N = 2 * h, k = 2 * int(r, 1, h - 1), k2 = int(r, 1, N - 1), m = int(r, 1, 9), c = int(r, 2, 9), at = (x, y) => x * (y - x), s = Math.sign(at(k2, N) - at(k, N)); if (k === h || k2 === k || k2 === N - k) return null;
    return changes(r, `A fair walk on the whole numbers starts at ${k} and moves 1 up or 1 down at each step, until it reaches 0 or ${N}.`, 'the expected number of steps', [
      [`Start at ${k2}.`, s, `The mean number is the product of the distances to the two ends: ${at(k2, N)} against ${at(k, N)}.`, { k: k2 }],
      [`Start at ${N - k}.`, 0, 'The two distances only change places.', { k: N - k }],
      [`Move the upper end to ${N + m}.`, 1, 'One of the two distances grows, and so does their product.', { N: N + m }],
      [`Move the upper end to ${N - 1}.`, k === N - 1 ? 0 : -1, 'One of the two distances shrinks.', { N: N - 1 }],
      [`Add ${c} to the start and to both ends.`, 0, 'The distances are the same.', { shift: c }],
      ['Move by 2 at each step instead of 1.', -1, 'Both distances are halved, counted in steps, so the time is divided by 4.', { N: N / 2, k: k / 2 }],
      ['Before each step rest one turn with probability $\\frac{1}{2}$, and count the rests as steps.', 1, 'Each real step now takes two turns on average.', { rest: 0.5 }],
    ], { N, k, shift: 0, rest: 0 }, { end: 'For a fair walk the mean time is the product of the distances to the two ends.' });
  } },
  'coming-home': { 0: (r) => {
    const items = sample(r, [
      () => { const u = int(r, 1, 6), v = int(r, 1, 6), ok = r() < 0.5, p = ok ? Q(v, u + v) : Q(u, u + v); if (u === v && r() < 0.6) return null; const m = u * val(p) - v * (1 - val(p)); return [`on a line: ${u} up with probability $${T(p)}$, else ${v} down`, Math.abs(m) < 1e-9, `The mean step is $${T(Q(u * p[0] - v * (p[1] - p[0]), p[1]))}$.`, ['line', [[u, val(p)], [-v, 1 - val(p)]]]]; },
      () => { const s = int(r, 1, 9) / 10, e = r() < 0.6 ? 0 : 0.05, up = tidy((1 - s) / 2 + e), dn = tidy(1 - s - up); if (dn <= 0) return null; return [`on a line: stay with probability ${s}, 1 up with ${up}, 1 down with ${dn}`, up === dn, up === dn ? 'The mean step is 0. Resting only delays the return.' : 'There is a drift.', ['line', [[0, s], [1, up], [-1, dn]]]]; },
      () => { const d = int(r, 2, 6); return [`on the grid in ${d} dimensions: to one of the ${2 * d} neighbours, all equally likely`, d === 2, d === 2 ? 'In the plane the chances of being home still add up to infinity.' : `In ${d} dimensions the chances of being home have a finite sum.`, ['grid', d]]; },
      () => { const p = int(r, 51, 60) / 100; return [`on a line: 1 up with probability ${p}, else 1 down`, false, 'Any drift, however small, carries it away in the end.', ['line', [[1, p], [-1, 1 - p]]]]; },
      () => { const a = int(r, 1, 9), b = int(r, 1, 9); return [`in the plane: ${a} left or right with probability $\\frac{1}{4}$ each, ${b} up or down with $\\frac{1}{4}$ each`, true, 'Only the dimension and the mean step matter, not the lengths.', ['grid', 2]]; },
    ], 4).map((f) => f()); if (items.some((x) => !x)) return null;
    return truths(r, 'Each walk repeats the same kind of independent step for ever. Which of them are certain to come back to their start?', items, { head: 'Walk', yes: 'is certain to', no: 'is not', end: 'A walk returns for certain if its mean step is 0 and it has at most two dimensions.', data: { items: items.map((x) => x[3]) } });
  } },
  'stakes-and-edges': { 0: (r) => {
    const good = r() < 0.4, p = good ? int(r, 505, 530) / 1000 : int(r, 470, 495) / 1000, rho = (1 - p) / p, items = range(1, 4).map(() => { const bet = pick(r, [1, 2, 5, 10, 20, 25, 50]), k = pick(r, [1, 2, 3, 4, 5, 6, 8, 10, 12, 15, 20, 30, 40]); return [`from £${bet * k} to £${2 * bet * k}, betting £${bet} at a time`, 1 / (1 + rho ** k), [bet * k, bet], `${plural(k, 'lost bet')} in a row would end it.`]; });
    return ranking(r, `You bet at even money and win each bet with probability ${p}, independently. In each case you stop when you have doubled your money or have nothing. Put the cases in order, from the best chance of doubling to the worst.`, items, { gap: 1.004, steps: [`Only the number of bets between you and either end counts. The more there are, the more surely the ${good ? 'edge in your favour' : 'edge of the house'} shows.`], end: good ? 'With the edge on your side, bet small and play long.' : 'With the edge against you, bet big and play short.', data: { p } });
  } },
  // ---------- Chapter 34
  'naive-bayes': { 0: (r) => {
    const W = sample(r, ['offer', 'meeting', 'prize', 'hello', 'invoice', 'photo', 'lunch', 'urgent'], 3), n = int(r, 6, 20) * 5, V = int(r, 4, 20), S = W.map(() => int(r, 0, 12)), H = W.map(() => int(r, 0, 12)), pr = pick(r, [[1, 1], [2, 1], [1, 2], [3, 2], [2, 3], [3, 1], [1, 3]]); H[int(r, 0, 2)] *= r() < 0.5 ? 0 : 1;
    const f = (i) => (S[i] + 1) / (H[i] + 1), base = pr[0] / pr[1], [i, j] = sample(r, [0, 1, 2], 2), near = (x) => Math.abs(Math.log(x)) < 0.05; if ([base * f(i), base * f(j), base * f(i) * f(j), f(i) / f(j)].some(near)) return null;
    const line = (i) => `“${W[i]}” counts for $${T(Q(S[i] + 1, H[i] + 1))}$ in the odds.`, items = sample(r, [
      [`The message “${W[i]}” goes to spam.`, base * f(i) > 1, `${line(i)} The odds start at $${T(Q(...pr))}$.`, ['msg', [i]]],
      [`The message “${W[j]}” goes to spam.`, base * f(j) > 1, `${line(j)} The odds start at $${T(Q(...pr))}$.`, ['msg', [j]]],
      [`The message “${W[i]} ${W[j]}” goes to spam.`, base * f(i) * f(j) > 1, `The odds are $${T(Q(...pr))} \\cdot ${T(Q(S[i] + 1, H[i] + 1))} \\cdot ${T(Q(S[j] + 1, H[j] + 1))}$.`, ['msg', [i, j]]],
      either(r, `“${W[i]}”`, `“${W[j]}”`, 'speaks for spam more strongly than', Math.sign(f(i) - f(j)), `Compare $${T(Q(S[i] + 1, H[i] + 1))}$ with $${T(Q(S[j] + 1, H[j] + 1))}$.`, ['more', i, j]),
      // not asked of a word that neither pile has seen: it would rule out both
      H[i] + S[i] > 0 && [`Without the added 1, one “${W[i]}” would rule out ham, whatever else a message says.`, H[i] === 0, H[i] === 0 ? 'It was never seen in ham, so ham would get probability 0.' : 'It has been seen in ham.', ['veto', i]],
    ].filter(Boolean), 4);
    return truths(r, `Spam to ham is ${pr[0]} to ${pr[1]}. Among ${n} words of spam, ${list(W.map((w, i) => `“${w}” came ${S[i]}`))} times. Among ${n} words of ham it was ${list(H)}. The vocabulary has ${V} words. Naive Bayes adds 1 to every word count. Which statements are true?`, items, { end: 'Equal totals below the line cancel, so each word just multiplies the odds by the ratio of its two counts.', data: { S, H, n, V, pr, items: items.map((x) => x[3]) } });
  } },
  'training-as-climbing': {
    0: (r) => {
      const w = pick(r, [-2, -1.5, -1, -0.5, 0.5, 1, 1.5, 2]), b = int(r, -4, 4) / 2, sig = (x) => 1 / (1 + Math.exp(-(w * x + b))), pt = () => [pick(r, [-4, -3, -2, -1, 1, 2, 3, 4]), int(r, 0, 1)], [A, B, C, D] = range(1, 4).map(pt), say = ([x, y]) => `$(${x}, ${y})$`, gap = ([x, y]) => Math.abs(y - sig(x)), diff = gap(C) - gap(D); if (Math.abs(diff) < 0.04 || new Set([A, B, C, D].map(String)).size < 4) return null;
      const items = shuffle(r, [[`The point ${say(A)} pushes $w$ up.`, (A[1] - 0.5) * A[0] > 0, `The push on $w$ is the error times $x$. The label ${A[1]} lies ${A[1] ? 'above' : 'below'} every forecast, and $x$ is ${A[0] > 0 ? 'positive' : 'negative'}.`, ['w', ...A]], [`The point ${say(B)} pushes $b$ up.`, B[1] === 1, `The push on $b$ is the error alone, and the label ${B[1]} lies ${B[1] ? 'above' : 'below'} every forecast.`, ['b', ...B]], either(r, `the point ${say(C)}`, `the point ${say(D)}`, 'pushes $b$ harder than', Math.sign(diff), `The errors have sizes ${round(gap(C), 2)} and ${round(gap(D), 2)}.`, ['hard', C, D]), [`The point ${say(D)} pushes $w$ and $b$ the same way.`, D[0] > 0, `The two pushes differ by the factor $x = ${D[0]}$.`, ['same', ...D]]]);
      return truths(r, `A model says $P(y = 1) = \\frac{1}{1 + e^{-(wx + b)}}$, and now $w = ${w}$ and $b = ${b}$. The likelihood is climbed by its gradient. Each data point $(x, y)$ adds a push. Which statements are true?`, items, { end: 'The push of a point is label minus forecast, times what the weight is multiplied by.', data: { w, b, items: items.map((z) => z[3]) } });
    },
    2: (r) => {
      const m0 = int(r, 10, 60), g = int(r, 3, 15), s = int(r, 2, 12), pi = int(r, 5, 40) / 100, c = int(r, 2, 20), up = Math.min(0.48, round(pi + int(r, 2, 12) / 100, 2)), s2 = s + int(r, 1, 4), k = int(r, 2, 9); if (up <= pi || 2 * g < s) return null;
      return changes(r, `A score is normal with mean ${m0 + g} among fraudsters and ${m0} among others, both with standard deviation ${s}. A share ${pi} are fraudsters. A case is flagged when fraud is the more likely, that is, above some threshold.`, 'the threshold', [
        [`Fraudsters make up ${up}.`, -1, 'Fraud is more likely beforehand, so a lower score is enough.', { pi: up }],
        [`Both standard deviations are ${s2}.`, 1, 'Scores say less, so it takes a more extreme one to overcome the small share.', { s: s2 }],
        [`Both standard deviations are ${s - 1}.`, -1, 'Scores say more, so the threshold moves towards the midpoint of the means.', { s: s - 1 }],
        [`All scores go up by ${c}.`, 1, 'The threshold moves along.', { m0: m0 + c, m1: m0 + g + c }],
        [`A missed fraud costs ${k} times as much as a false alarm, and you flag when that is cheaper.`, -1, 'You flag at a smaller probability.', { cost: k }],
        [`A false alarm costs ${k} times as much as a missed fraud, and you flag when that is cheaper.`, 1, 'You flag only at a larger probability.', { cost: 1 / k }],
        ['Twice as many cases come in, of both kinds.', 0, 'The share is the same.', { cases: 2 }],
      ], { m0, m1: m0 + g, s, pi, cost: 1, cases: 1 }, { up: 'higher', down: 'lower', end: 'The threshold is where the likelihood ratio makes up for the prior odds and the costs.' });
    },
  },
  'hidden-groups': { 0: (r) => {
    const a = int(r, 0, 40), g = int(r, 3, 14), b = a + g, s = int(r, 2, 8), pi = int(r, 15, 80) / 100, x = a + int(r, -1, g + 1), c = int(r, 2, 15), pi2 = round(pi + int(r, 3, 12) / 100, 2), side = Math.sign(a + b - 2 * x), m = int(r, 1, 4); if (!side) return null;
    return changes(r, `A mixture has two normal groups, both with standard deviation ${s}: A with mean ${a} and share ${pi}, and B with mean ${b}. A data point lies at ${x}.`, 'the probability that this point is from A', [
      [`The share of A is ${pi2}.`, 1, 'More of everything comes from A.', { pi: pi2 }],
      [`The point lies at ${x - 1}.`, 1, 'It moves away from the mean of B faster than from that of A.', { x: x - 1 }],
      [`The point lies at ${x + 1}.`, -1, 'It moves towards B.', { x: x + 1 }],
      [`Both standard deviations are ${s - 1}.`, side, `The place says more, and it is nearer to ${side > 0 ? 'A' : 'B'}.`, { s: s - 1 }],
      [`Both standard deviations are ${s + 1}.`, -side, `The place says less, and it is nearer to ${side > 0 ? 'A' : 'B'}.`, { s: s + 1 }],
      [`The point and both means go up by ${c}.`, 0, 'Only distances count.', { a: a + c, b: b + c, x: x + c }],
      ['Everything is measured in half the unit: all lengths double, the standard deviations too.', 0, 'A change of units says nothing new.', { a: 2 * a, b: 2 * b, x: 2 * x, s: 2 * s }],
      x < b ? [`The mean of B is ${b + m}.`, 1, 'B is farther from the point.', { b: b + m }] : null,
    ], { a, b, s, pi, x }, { end: 'The odds are the ratio of the shares times the ratio of the two densities at the point.' });
  } },
  'honest-probabilities': {
    0: (r) => {
      const type = int(r, 0, 3), F = [10, 30, 50, 70, 90], k = pick(r, [0.45, 0.55, 0.65, 0.75]), d = int(r, 5, 9), S = F.map((f) => Math.round([50 + (f - 50) * k, 50 + (f - 50) * (f % 80 === 10 ? 1.18 : 1.45), f - d, f + d][type] + int(r, -2, 2))), n = F.map(() => int(r, 40, 400));
      const say = [['It is too sure of itself: every forecast should move towards 50%.', 0], ['It is too timid: every forecast should move away from 50%.', 1], ['It is too high throughout: every forecast should move down.', 2], ['It is too low throughout: every forecast should move up.', 3]]; if (S.some((x) => x < 1 || x > 99)) return null;
      return oneTrue(r, 'This is a model’s reliability diagram. Its forecasts are sorted by the probability it gave, read across. The bent line shows in what share of those cases the event then happened, read upwards. A calibrated model would lie on the straight diagonal. What is wrong with this one?', [say[type]], say.filter((_, i) => i !== type), [`Forecast minus result in percent, from left to right: ${F.map((f, i) => f - S[i]).join(', ')}.`, ['The errors have opposite signs at the two ends. It says 90% for things that happen less often, and 10% for things that happen more often.', 'The errors have opposite signs at the two ends. What it calls 90% happens more often than that, and what it calls 10% less often.', 'The line lies below the diagonal all the way: things happen less often than it says.', 'The line lies above the diagonal all the way: things happen more often than it says.'][type], 'Read on which side of the diagonal the line lies along its whole length, not how far off it is at one point.'], { show: { plot: { x: [0, 1], y: [0, 1], curves: [[[0, 0], [1, 1]], F.map((f, i) => [f / 100, S[i] / 100])], points: F.map((f, i) => [f / 100, S[i] / 100, '']) } }, data: { F, S, n } });
    },
    2: (r) => {
      const items = range(1, 4).map(() => { const p = int(r, 55, 96) / 100, k = int(r, 1, 4), dup = k > 1 && r() < 0.45, m = dup ? 1 : k, o = p / (1 - p); return [k === 1 ? `one clue that alone makes spam ${p} likely` : dup ? `${k} copies of one and the same clue that alone makes spam ${p} likely` : `${k} independent clues that each alone make spam ${p} likely`, o ** m, [p, k, dup], `$${m > 1 ? `\\left(\\frac{${p}}{${tidy(1 - p)}}\\right)^{${m}}` : `\\frac{${p}}{${tidy(1 - p)}}`} \\approx ${round(o ** m, 1)}$`]; });
      return ranking(r, 'Spam and ham are equally common at first. Independent means independent within spam and within ham. Put the messages in order, from the most likely spam to the least likely.', items, { gap: 1.25, head: 'Message', steps: ['Work with odds. Each independent clue multiplies them by its own odds, and a repeated clue adds nothing.'], end: 'Naive Bayes would count each copy as new evidence. That is why its probabilities are too extreme.' });
    },
  },
  // ---------- Chapter 35
  'monte-carlo': { 0: (r) => {
    const n = int(r, 1, 40) * 100, b = int(r, 1, 6), k = int(r, 1, 4), a = int(r, 2, 9), c = int(r, 1, 20), h = int(r, 5, 90), m = int(r, 2, 9), F = `${a}x${k > 1 ? `^{${k}}` : ''} + ${c}`;
    return changes(r, `The integral $\\int_0^{${b}} (${F})\\,dx$ is estimated by ${b === 1 ? '' : `${b} times `}the average of the integrand at ${n} independent uniform points of $(0, ${b})$.`, 'the standard deviation of the estimate', [
      [`Use ${n * m} points.`, -1, `It is divided by $\\sqrt{${m}}$.`, { n: n * m }],
      [`Use ${n / 2} points.`, 1, 'Fewer points, more noise.', { n: n / 2 }],
      [`Add ${h} to the integrand.`, 0, 'All the values move together, so their spread is the same. The integral grows by a known amount.', { c: c + h }],
      ['Turn the integrand into its negative.', 0, 'The values are mirrored, and their spread is the same.', { a: -a, c: -c }],
      [`Multiply the integrand by ${m}.`, 1, `Every deviation is ${m} times as large.`, { a: a * m, c: c * m }],
      [`Integrate from 0 to ${b + 1} instead, with as many points.`, 1, 'The values spread more, and their average is multiplied by a larger length.', { b: b + 1 }],
      ['At each point $u$ use the integrand at the mirrored point, at the same distance from the other end.', 0, 'The mirrored point is uniform too.', { mirror: true }],
    ], { n, b, k, a, c, mirror: false }, { end: 'The error is the spread of the values over the interval, divided by the root of the number of points. The height of the function has no part in it.' });
  } },
  'sampling-methods': { 2: (r) => {
    const A = int(r, 2, 9), B = int(r, 1, 9), k = int(r, 2, 6), s = r() < 0.5 ? '-' : '', n1 = int(r, 1, 7), n2 = int(r, 1, 7), [c, d] = [0, 1].map(() => pick(r, [1, 2, 3, 4, 5, 5, 6, 7, 8, 9])), e = int(r, -9, 12), mid = (x) => (x === 5 ? '\\frac{1}{2}' : String(x / 10));
    // Better in pairs when the two values of a pair pull in opposite directions on the whole.
    const wins = (f) => { const at = range(0, 399).map((i) => (i + 0.5) / 400), mean = (g) => at.reduce((t, u) => t + g(u), 0) / 400, m = mean(f), both = mean((u) => (f(u) - m) * (f(1 - u) - m)), v = mean((u) => (f(u) - m) ** 2); return Math.abs(both) < 0.02 * v ? null : both < 0; }, W = [(u) => (u - c / 10) ** 2, (u) => Math.abs(u - d / 10), (u) => A * u * (1 - u) + e * u].map(wins); if (W.includes(null)) return null;
    const lean = (x, what) => (x === 5 ? 'It is symmetric about the middle, so both values of a pair are equal. Half of the work is wasted.' : `${what} ${x / 10}. ${W[what === 'The lowest point is at' ? 0 : 1] ? 'That is far enough from the middle: mostly one value of a pair is large when the other is small.' : 'That is near the middle, so the two values of a pair are mostly large together or small together.'}`);
    const items = sample(r, [
      [`$f(u) = ${s}${A}u + ${B}$`, true, 'It is a straight line, so each pair averages to the same number and the error is 0.', ['line', s ? -A : A, B]],
      [`$f(u) = ${s}${A}u^{${k}}$`, true, 'It only rises or only falls. When one value of a pair is large, the other is small.', ['pow', s ? -A : A, k]],
      [`$f(u) = ${A}\\left(u - ${mid(c)}\\right)^{2}$`, W[0], lean(c, 'The lowest point is at'), ['sym', A, c / 10]],
      [`$f(u) = ${A}u(1 - u)${e ? ` ${e < 0 ? '-' : '+'} ${Math.abs(e)}u` : ''}$`, W[2], W[2] ? 'The slanted part outweighs the bump, and it pulls the two values of a pair apart.' : e ? 'The bump, equal for both values of a pair, outweighs the slanted part.' : 'Both values of a pair are equal.', ['bump', A, e]],
      [`$f(u) = e^{${s}${k}u}$`, true, 'It only rises or only falls.', ['exp', s ? -k : k]],
      [`$f(u) = ${A}\\cos(${n1}\\pi u)$`, n1 % 2 === 1, n1 % 2 ? 'Mirrored about the middle, it changes its sign, so each pair averages to 0.' : 'Mirrored about the middle, it is the same function.', ['cos', A, n1]],
      [`$f(u) = ${A}\\sin(${n2}\\pi u) + ${B}$`, n2 % 2 === 0, n2 % 2 ? 'Mirrored about the middle, it is the same function.' : 'Mirrored about the middle, the sine changes its sign, so each pair averages to the same number.', ['sin', A, n2, B]],
      [`$f(u) = \\frac{${A}}{u + ${B}}$`, true, 'It only falls.', ['inv', A, B]],
      [`$f(u) = ${A}\\left|u - ${mid(d)}\\right|$`, W[1], lean(d, 'The corner is at'), ['abs', A, d / 10]],
    ], 4);
    return truths(r, 'The mean of $f(U)$, with $U$ uniform on $(0, 1)$, is estimated from $m$ independent pairs $U, 1 - U$, or else from $2m$ independent draws. For which functions are the pairs better?', items, { head: 'Function', yes: 'is better in pairs', no: 'is worse in pairs', end: 'Pairs help when the two values of a pair pull in opposite directions. For a symmetric function they do the reverse.', data: { items: items.map((x) => x[3]) } });
  } },
  'spending-draws': {
    0: (r) => {
      const hits = sample(r, [3, 6, 12, 25, 50, 100, 200, 400, 900], 4), items = hits.map((h) => { const p = pick(r, [0.00002, 0.00005, 0.0001, 0.0002, 0.0005, 0.001, 0.002, 0.005, 0.01, 0.02]), n = Math.round(h / p); return [`probability ${String(p).includes('e') ? (p === 0.00002 ? '0.00002' : '0.00005') : p}, ${n} runs`, h, [n, p], `about ${h} hits are expected.`]; });
      return ranking(r, 'Four rare events are each simulated many times, and the probability is estimated by the share of hits. Put the cases in order, from the smallest relative error to the largest.', items, { steps: ['The relative error is the standard deviation divided by the probability, close to 1 over the root of the expected number of hits.'], end: 'A million runs are few if the event has probability one in a million. Count the hits, not the runs.' });
    },
    3: (r) => {
      const items = sample(r, [
        () => { const a = int(r, 1, 12) / 4, b = int(r, 1, 24) / 4; return Math.abs(b - 2 * a) < 0.2 ? null : [`exponential with rate ${a}, drawn from an exponential with rate ${b}`, b < 2 * a, `$2 \\cdot ${a}$ against ${b}: the squared weight times the density of the draws behaves like $e^{-(2 \\cdot ${a} - ${b})x}$.`, ['exp', a, b]]; },
        () => { const s = int(r, 2, 9), t = int(r, 1, 12); return Math.abs(2 * t * t - s * s) < 2 ? null : [`normal with mean 0 and standard deviation ${s}, drawn from one with ${t}`, 2 * t * t > s * s, `The variance of the draws, ${t * t}, must be more than half of ${s * s}.`, ['bell', s, t]]; },
        () => { const a = int(r, 2, 14) / 2, b = int(r, 2, 24) / 2; return Math.abs(b - 2 * a) < 0.3 ? null : [`density like $x^{-${a + 1}}$ for large $x$, drawn from one like $x^{-${b + 1}}$`, b < 2 * a, `The squared weight times the density of the draws behaves like ${2 * a - b + 1 === 0 ? 'a constant' : `$x^{${tidy(b - 2 * a - 1)}}$`}.`, ['power', a, b]]; },
        () => { const s = int(r, 1, 9), g = int(r, 1, 9); return [`normal with standard deviation ${s}, drawn from a Cauchy with scale ${g}`, true, 'The Cauchy tails are far heavier, so the weights are even bounded.', ['bellCauchy', s, g]]; },
        () => { const s = int(r, 1, 9), g = int(r, 1, 9); return [`Cauchy with scale ${g}, drawn from a normal with standard deviation ${s}`, false, 'The normal hardly ever goes where the Cauchy still has much weight.', ['cauchyBell', g, s]]; },
      ], 4).map((f) => f()); if (items.some((x) => !x)) return null;
      return truths(r, 'In importance sampling a draw $X$ gets the weight target density over drawing density. In which rows do the weights have a finite variance?', items, { head: 'Target, and how it is drawn', yes: 'is finite', no: 'is infinite', end: 'Tails decide. Draw from something with tails at least as heavy as the target, and you are safe.', data: { items: items.map((x) => x[3]) } });
    },
  },
  'walks-that-sample': { 0: (r) => {
    const k = int(r, 3, 12), below = () => int(r, 1, k - 1), above = () => k + int(r, 1, 12), two = (f) => { const a = f(), b = f(); return a === b ? null : [a, b]; }, c = int(r, 2, 90), A = two(below), B = two(above), D = two(above); if (!A || !B || !D) return null; const lo = Math.max(...D), hi = Math.min(...D), far = lo + int(r, 1, 6);
    const items = sample(r, [
      [`A step from ${A[0]} to ${A[1]} is accepted for certain.`, A[1] > A[0], `Below ${k} the density rises.`, ['sure', A[0], A[1]]],
      [`A step from ${B[0]} to ${B[1]} is accepted for certain.`, B[1] < B[0], `Above ${k} the density falls.`, ['sure', B[0], B[1]]],
      [`A step from ${D[0]} to ${k} is accepted for certain.`, true, `The density has its peak at ${k}.`, ['sure', D[0], k]],
      either(r, `a step from ${hi} to ${lo}`, `a step from ${hi} to ${far}`, 'is accepted more often than', 1, `Both lead downhill, and ${far} lies lower.`, ['often', hi, lo, far]),
      [`With the density multiplied by ${c}, a step from ${hi} to ${lo} would be accepted more often.`, false, 'Only the ratio of the two heights counts, and it is the same.', ['scale', hi, lo, c]],
      [`If a step from ${hi} to ${lo} is refused, ${hi} is counted once more.`, true, 'Without this the high places would get too little time.', ['again']],
    ], 4);
    return truths(r, `A Metropolis walk shall sample a density on $x > 0$ proportional to $x^{${k}}e^{-x}$, which has its peak at ${k}. It proposes steps up and down with equal chance. Which statements are true?`, items, { end: 'Uphill always, downhill sometimes: with probability new height over old.', data: { k, items: items.map((x) => x[3]) } });
  } },
  // ---------- Chapter 40
  'calculus-at-work': {
    0: (r) => {
      const p = int(r, -9, 4), w = int(r, 3, 9), q = p + w, s = r() < 0.5 ? 1 : -1, k = int(r, 2, 9) / 10, m = (p + q) / 2, g = (x) => s * k * (x - p) * (x - q), up = s > 0, xs = range(0, 60).map((i) => p - 1.6 + ((w + 3.2) * i) / 60), top = Math.max(...xs.map((x) => Math.abs(g(x)))) * 1.1, big = up ? 'maximum' : 'minimum', small = up ? 'minimum' : 'maximum', falls = up ? 'falls' : 'rises', rises = up ? 'rises' : 'falls';
      return oneTrue(r, 'The curve is the slope $f\'(x)$, not $f$ itself. Which statement about $f$ is true?', [
        [`$f$ has a local ${big} at $x = ${p}$.`, [up ? 'max' : 'min', p]], [`$f$ has a local ${small} at $x = ${q}$.`, [up ? 'min' : 'max', q]], [`$f$ ${falls} all the way from ${p} to ${q}.`, [up ? 'down' : 'up', p, q]], [`Between ${p} and ${q}, $f$ is steepest at $x = ${m}$.`, ['steep', p, q, m]],
      ], [
        [`$f$ has a local ${small} at $x = ${p}$.`, [up ? 'min' : 'max', p]], [`$f$ has a local ${big} at $x = ${q}$.`, [up ? 'max' : 'min', q]], [`$f$ has a local ${small} at $x = ${m}$.`, [up ? 'min' : 'max', m]], [`$f$ ${falls} from ${p} to ${m}, then ${rises} to ${q}.`, ['turn', p, m, q, up ? -1 : 1]], [`$f$ is level all around $x = ${m}$.`, ['level', m]],
      ], [`Where the curve is ${up ? 'below' : 'above'} the axis, $f$ ${falls}. That is so between ${p} and ${q}.`, `At ${p} and at ${q} the slope is 0 and changes its sign, so $f$ turns there: a ${big} at ${p}, a ${small} at ${q}.`, `At ${m} the slope is not 0. It has its extreme value, so there $f$ is steepest.`, 'Read the height of this curve as the steepness of the other one.'], { show: { plot: { x: [xs[0], xs.at(-1)], y: [-top, top], curves: [xs.map((x) => [x, g(x)])] } }, data: { p, q, s, k } });
    },
    4: (r) => {
      const a = int(r, 1, 9), b = int(r, -8, 8), c = int(r, 1, 9), x = int(r, -4, 4), y = int(r, -4, 4), gx = 2 * a * x + b * y, gy = b * x + 2 * c * y, dirs = [[3, 4], [4, 3], [-3, 4], [3, -4], [-4, 3], [4, -3], [-4, -3], [-3, -4]], [d, e, h] = sample(r, dirs, 3), dot = ([u, v]) => gx * u + gy * v, g = Math.abs(gcd2(gx, gy)) || 1, lev = r() < 0.55 ? [-gy / g, gx / g] : [gx / g, gy / g], V = (v) => `$(${v.join(', ')})$`; if (!b || (!gx && !gy) || !dot(d) || Math.abs(dot(e) - dot(h)) < 1) return null; const flat = gx * y === gy * x;
      const items = sample(r, [
        [`A small step in the direction ${V(d)} leads uphill.`, dot(d) > 0, `The dot product with the gradient is ${dot(d) > 0 ? 'positive' : 'negative'}.`, ['up', ...d]],
        either(r, `the direction ${V(e)}`, `the direction ${V(h)}`, 'climbs faster than', Math.sign(dot(e) - dot(h)), `Both arrows have length 5. The dot products are $${dot(e)}$ and $${dot(h)}$.`, ['faster', e, h]),
        [`In the direction ${V(lev)} the slope is 0.`, lev[0] * gx + lev[1] * gy === 0, 'The slope is 0 exactly at a right angle to the gradient.', ['flat', ...lev]],
        [`In the direction ${V(lev.map((z) => -z))} the slope is as large as it can be here.`, false, lev[0] * gx + lev[1] * gy === 0 ? 'It is 0 there.' : 'This is straight downhill, the least slope of all.', ['top', ...lev.map((z) => -z)]],
        ['Straight against the gradient, you walk through $(0, 0)$.', flat, flat ? 'Here the gradient lies on the line through the centre.' : 'The gradient does not lie on the line through the centre. The hill is steeper one way than the other.', ['home']],
      ], 4);
      return truths(r, `Let $g(x, y) = ${poly2(a, b, c)}$. You stand at $(${x}, ${y})$, where the gradient is $(${gx}, ${gy})$. Which statements are true?`, items, { end: 'The slope in a direction is the part of the gradient that lies along it.', data: { a, b, c, x, y, items: items.map((z) => z[3]) } });
    },
  },
  'covariance-matrices': { 1: (r) => {
    const A = int(r, 2, 40), D = int(r, 2, 40), B = pick(r, [-1, 1]) * int(r, 1, 30); if (A === D || B * B >= 0.95 * A * D) return null; const same = r() < 0.5 ? A + D : A + D + 2 * B;
    const items = sample(r, [
      either(r, 'the first principal component', A > D ? '$X$' : '$Y$', 'has a larger variance than', 1, 'It has the largest variance of all combinations with weights of total square 1, and here the off-diagonal entry is not 0.', ['first', A > D ? 1 : 0]),
      ['In the first component, $X$ and $Y$ have weights with the same sign.', B > 0, `The covariance is ${B > 0 ? 'positive, so moving together adds up' : 'negative, so opposite signs add up'}.`, ['sign']],
      either(r, 'the size of the weight of $X$', 'the size of the weight of $Y$', 'is larger, in the first component, than', Math.sign(A - D), 'It leans to the variable with the larger variance.', ['lean']),
      [`The variances of the two components add up to ${same}.`, same === A + D, 'A turn of the axes leaves the total variance as it was, the sum of the diagonal.', ['total', same]],
      ['The two components are uncorrelated.', true, 'They belong to the axes of the ellipse, where the covariance is 0.', ['free']],
      either(r, '$X + Y$', '$X - Y$', 'has a larger variance than', Math.sign(B), 'The two variances differ by 4 times the covariance.', ['pm']),
    ], 4);
    return truths(r, `$X$ and $Y$ have the covariance matrix $${texMatrix([[A, B], [B, D]])}$. The first principal component is the combination with weights of total square 1 that has the largest variance, and the second is at a right angle to it. Which statements are true?`, items, { end: 'You can tell the tilt of the ellipse from the signs and sizes in the matrix, before any eigenvalue is worked out.', data: { A, B, D, items: items.map((x) => x[3]) } });
  } },
  'matrices-at-work': { 0: (r) => {
    const x = range(1, 4).map(() => int(r, 0, 9)), y = range(1, 4).map(() => int(r, 0, 9)), n = 4, dot = (u, v) => u.reduce((s, z, i) => s + z * v[i], 0), S = (u) => u.reduce((s, z) => s + z, 0), cv = (u, v) => n * dot(u, v) - S(u) * S(v), rho = cv(x, y) / Math.sqrt(cv(x, x) * cv(y, y)), c = int(r, 2, 9), m = int(r, 1, 3); if (!(Math.abs(rho) > 0.08 && Math.abs(rho) < 0.97)) return null; const pos = rho > 0;
    return changes(r, `Four pairs of data: $x = (${x.join(', ')})$ and $y = (${y.join(', ')})$. Their correlation is ${pos ? 'positive' : 'negative'}.`, 'the correlation', [
      [`Add ${c} to every $y$.`, 0, 'The mean is taken away first, so the angle between the vectors is the same.', { y: y.map((z) => z + c) }],
      [`Multiply every $y$ by ${c}.`, 0, 'The arrow gets longer and points the same way.', { y: y.map((z) => z * c) }],
      [`Multiply every $x$ by $-${c}$.`, pos ? -1 : 1, `The arrow turns round, so the sign changes from ${pos ? 'plus to minus' : 'minus to plus'}.`, { x: x.map((z) => -z * c) }],
      ['Let $x$ and $y$ change places.', 0, 'The angle is the same from both sides.', { x: y, y: x }],
      [`Replace each $y$ by $y + ${m === 1 ? '' : m}x$.`, 1, 'The arrow of $y$ turns towards that of $x$.', { y: y.map((z, i) => z + m * x[i]) }],
      [`Replace each $y$ by $y - ${m === 1 ? '' : m}x$.`, -1, 'The arrow of $y$ turns away from that of $x$.', { y: y.map((z, i) => z - m * x[i]) }],
      [`Replace each $x$ by $x + ${m === 1 ? '' : m}y$.`, 1, 'The arrow of $x$ turns towards that of $y$.', { x: x.map((z, i) => z + m * y[i]) }],
      [`Replace each $x$ by $x - ${m === 1 ? '' : m}y$.`, -1, 'The arrow of $x$ turns away from that of $y$.', { x: x.map((z, i) => z - m * y[i]) }],
    ], { x, y }, { end: 'The correlation is the cosine of the angle between the two vectors with their means taken away.' });
  } },
};

// ---------- Small tools of this file
function gcd2(a, b) { return b ? gcd2(b, a % b) : a; }
function signOf(x) { return Math.abs(x) < 1e-12 ? 0 : Math.sign(x); }
function ways(n, k) { let c = 1; for (let i = 1; i <= k; i++) c = (c * (n - k + i)) / i; return c; }
/** Chance that a fair walk of n steps ends at m or higher, and that it reaches m. */
function tail(n, m) { let s = 0; for (let k = 0; k <= n; k++) if (2 * k - n >= m) s += ways(n, k); return s / 2 ** n; }
function reach(n, m) { return tail(n, m) + tail(n, m + 1); }
function poly2(a, b, c) { const t = (k, x) => (Math.abs(k) === 1 ? x : `${Math.abs(k)}${x}`); return `${t(a, 'x^2')} ${b < 0 ? '-' : '+'} ${t(b, 'xy')} + ${t(c, 'y^2')}`; }
