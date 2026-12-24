// Levels that ask for a judgement instead of a number: chapters 25 to 33 and 36 to 39.
// Keyed by skill, then by the position of the level in its skill. The level's rating and time stand in the skill itself.
import { int, pick, sample, shuffle, round, choose } from '../kit.js';
import { Q, T, val, range, tidy, truths, claims, changes, ranking, oneTrue, faulty, proof, co, Phi, list, plural } from './tools.js';

const cent = (r, a, b) => int(r, a, b) / 100, tenth = (r, a, b) => int(r, a, b) / 10, tot = (xs) => xs.reduce((a, b) => a + b, 0);
/** Several different pairs of whole numbers. */
const events = (r) => pick(r, [['Calls', 'call'], ['Buses', 'bus'], ['Orders', 'order'], ['Visitors', 'visitor'], ['Emails', 'email']]);
/** Whole percentages that add up to 100. */
const shares = (r, n) => { const w = range(1, n).map(() => int(r, 1, 12)), s = tot(w), p = w.map((x) => Math.max(1, Math.round((100 * x) / s))); p[0] += 100 - tot(p); return p[0] > 0 ? p : null; };

export default {
  // ---------- Chapter 25
  'poisson-process': { 0: (r) => {
    const l = tenth(r, 2, 30), a = int(r, 2, 8), c = int(r, 1, a - 1), d = a + int(r, 1, 6), m = tidy(l * d), two = tidy(l * a + l * (d - c)), [Many, one] = events(r); if (m > 14) return null;
    const claim = (x) => `${Many} form a Poisson process at ${l} an hour. No ${one} comes in the first ${a} hours, and none from hour ${c} to hour ${d}, with probability $e^{-${x}}$.`, E = (x) => `So the probability of both is $e^{-${x}}$.`;
    return faulty(r, [
      { bad: -1, claim: claim(m), lines: [`Both together mean that there is no ${one} from the start to hour ${d}.`, `In this time ${m} are expected.`, E(m)], says: [null, ['mean', m], ['both', m]] },
      { bad: 1, claim: claim(two), lines: [`The first is that ${tidy(l * a)} are expected and none comes: $e^{-${tidy(l * a)}}$. The second in the same way has $e^{-${tidy(l * (d - c))}}$.`, `Counts in the two windows are independent, so multiply the two chances.`, E(two)], says: [['second', tidy(l * (d - c))], ['both', two], ['both', two]], why: 'The windows share some hours, so their counts depend on each other.' },
      { bad: 1, claim: claim(two), lines: [`Both together mean that there is no ${one} from the start to hour ${d}.`, `The windows have $${a} + ${d - c} = ${a + d - c}$ hours, so in this time ${two} are expected.`, E(two)], says: [null, ['mean', two], ['both', two]], why: 'The shared hours are counted twice in this length of time.' },
      { bad: 1, claim: claim(tidy(l * (d - a + c))), lines: [`Both together mean that there is no ${one} from the start to hour ${d}.`, `The hours that belong to one window only are $${c} + ${d - a} = ${c + d - a}$, so ${tidy(l * (d - a + c))} are expected.`, E(tidy(l * (d - a + c)))], says: [null, ['mean', tidy(l * (d - a + c))], ['both', tidy(l * (d - a + c))]], why: 'The shared hours must stay empty too, and here they are left out.' },
      { bad: 0, claim: claim(tidy(l * (d - c))), lines: [`Both together mean that there is no ${one} for ${d - c} hours, up to hour ${d}.`, `In this time ${tidy(l * (d - c))} are expected.`, E(tidy(l * (d - c)))], says: [['span', d - c], ['mean', tidy(l * (d - c))], ['both', tidy(l * (d - c))]], why: `The empty time begins at hour 0, not at hour ${c}.` },
    ], ['A Poisson count is never 0 when several are expected.', 'The rate changes once an hour has passed without any event.'], { data: { l, a, c, d } });
  }, 1: (r) => {
    const make = [
      () => { const a = int(r, 2, 40), b = int(r, 2, 40); return [`cars at ${a} an hour and lorries at ${b} an hour, two independent Poisson streams, counted together`, true, 'In a short window either one comes or the other. The rates add.', ['merge', a, b]]; },
      () => { const a = int(r, 5, 60), p = tenth(r, 1, 9); return [`the buyers in a Poisson stream of ${a} visitors an hour, when each buys with probability ${p}, independently`, true, 'Each visitor flips a private coin. That only makes the rate smaller.', ['thin', a, p]]; },
      () => { const a = int(r, 2, 40); return [`tourists who come in couples; the couples form a Poisson stream of ${a} an hour`, false, 'Two at the same moment are as likely as one couple. This is not negligible.', ['pairs', a]]; },
      () => { const a = int(r, 5, 60), k = int(r, 1, 9); return [`clicks of a counter at ${a} an hour that is deaf for ${k} seconds after each click`, false, 'Just after a click the chance is 0, so the past matters.', ['deaf', a, k]]; },
      () => { const a = int(r, 5, 30), b = r() < 0.5 ? a : a + int(r, 1, 60), h = int(r, 7, 9); return [`cyclists, independent of each other: ${a} an hour by night, ${b} an hour from ${h} to ${h + 1} in the morning`, a === b, a === b ? 'The chance in a short window is the same at any time of day.' : 'The chance in a short window depends on the time of day.', ['rush', a, b]]; },
      () => { const a = int(r, 5, 60), p = tenth(r, 1, 9), p2 = r() < 0.5 ? p : tenth(r, 1, 9), h = int(r, 9, 18); return [`the buyers in a Poisson stream of ${a} visitors an hour, when each buys with probability ${p} before ${h}:00 and ${p2} after it, independently`, p === p2, p === p2 ? 'Thinning by the same chance at all times leaves a constant rate.' : 'The rate of buyers changes with the time of day.', ['turn', a, p, p2]]; },
      () => { const a = int(r, 8, 40), b = int(r, 8, 40), d = int(r, 1, 6), e = r() < 0.5 ? d : int(r, 1, 6), h = int(r, 9, 18); return [`two independent Poisson streams counted together: at ${h}:00 the first goes from ${a} an hour up to ${a + d}, the second from ${b} an hour down to ${b - e}`, d === e, d === e ? `The sum of the rates stays ${a + b}.` : `The sum of the rates goes from ${a + b} to ${a + b + d - e}.`, ['turn', 1, a + b, a + d + b - e]]; },
      () => { const a = int(r, 5, 60), k = int(r, 2, 6); return [`every ${['', '', 'second', 'third', 'fourth', 'fifth', 'sixth'][k]} visitor of a Poisson stream of ${a} an hour, counted off in turn`, false, 'After one that counts, some others must come first. So the past matters.', ['nth', a, k]]; },
      () => { const k = int(r, 3, 20); return [`trains that leave exactly every ${k} minutes`, false, 'The last departure tells when the next one comes.', ['clock', k]]; },
      () => { const a = int(r, 2, 50); return [`decays in a large lump of a slowly decaying metal, ${a} an hour on average`, true, 'Every atom acts for itself, and over some hours their number hardly changes.', ['merge', a, 0]]; },
    ], items = sample(r, make, 4).map((f) => f());
    return truths(r, 'Take a very short window of length $h$. Three rules make a Poisson process with a constant rate $\\lambda$: one event has probability about $\\lambda h$, two or more are negligible, and the past plays no part. Which streams obey all three?', items, { head: 'Stream', yes: 'does', no: 'does not', end: 'Everything about the Poisson process follows from these three rules.', data: { items: items.map((x) => ['rules', ...x[3]]) } });
  } },
  'count-or-wait': { 1: (r) => {
    const l = tenth(r, 3, 60), t = int(r, 2, 12), c = tidy(l * t), [Many, one] = events(r);
    return proof(`${Many} come at a rate of ${l} an hour: in a tiny window of $h$ hours, one comes with probability about $${l}h$, whatever happened before. Let $W$ be the wait for the first. Then $P(W > ${t}) = e^{-${c}}$.`, [
      `Cut the first ${t} hours into $n$ equal windows, each $\\frac{${t}}{n}$ long.`,
      `In each of them one comes with probability about $${l} \\cdot \\frac{${t}}{n} = \\frac{${c}}{n}$.`,
      `The windows are independent, so all $n$ stay empty with probability about $\\left(1 - \\frac{${c}}{n}\\right)^n$.`,
      `With finer and finer windows this tends to $e^{-${c}}$, and the error of “about” vanishes.`,
      `$W > ${t}$ says just that every window stays empty, so its probability is $e^{-${c}}$.`,
    ], ['With $n$ windows the wait is geometric: the number of empty windows before the first event.', 'The exponential wait is the limit of the geometric one, when time is cut ever finer.'], { data: { l, t } });
  } },
  thinning: { 0: (r) => {
    const a = int(r, 1, 12), b = int(r, 1, 12), k = int(r, 2, 6), m = int(r, 2, 6), n = k + m - 1, [A, B, all] = pick(r, [['cars', 'lorries', 'vehicles'], ['letters', 'parcels', 'items'], ['adults', 'children', 'visitors'], ['texts', 'calls', 'messages']]), p = T(Q(a, a + b)), w = T(Q(b, a + b)); if (a === b || k === m) return null;
    const ord = ['', 'first', 'second', 'third', 'fourth', 'fifth', 'sixth'];
    return oneTrue(r, `${A[0].toUpperCase() + A.slice(1)} arrive as a Poisson process at ${a} an hour, and ${B} as an independent one at ${b} an hour. Which chance is equal to the chance that number ${k} of the ${A} comes before number ${m} of the ${B}?`, [
      [`At least ${k} heads in ${n} flips with heads probability $${p}$`, ['least', n, k, a / (a + b)]], [`At most ${m - 1} heads in ${n} flips with heads probability $${w}$`, ['most', n, m - 1, b / (a + b)]],
    ], [
      [`At least ${k} heads in ${n + 1} flips with heads probability $${p}$`, ['least', n + 1, k, a / (a + b)]], [`Exactly ${k} heads in ${n} flips with heads probability $${p}$`, ['exact', n, k, a / (a + b)]],
      [`At least ${k} heads in ${n} flips with heads probability $${w}$`, ['least', n, k, b / (a + b)]], [`At least ${m} heads in ${n} flips with heads probability $${p}$`, ['least', n, m, a / (a + b)]], [`At least ${k} heads in ${n} flips with heads probability $\\frac{1}{2}$`, ['least', n, k, 0.5]],
    ], [`Put both streams together. Each arrival is one of the ${A} with probability $\\frac{${a}}{${a} + ${b}} = ${p}$, independently of all others.`.replace(/ = (\\frac\{(\d+)\}\{(\d+)\})\$/, (s, f, x, y) => (Number(x) === a && Number(y) === a + b ? '$' : s)), `After ${n} arrivals the race is decided: either ${k} of the ${A} are among them, or ${m} of the ${B}, never both.`, `So look at the first ${n} arrivals and ask for at least the ${ord[k]} of the ${A}. Times play no part.`], { data: { a, b, k, m } });
  } },
  'mix-and-split': { 0: (r) => {
    const R = int(r, 4, 30) * 5, p = pick(r, [0.1, 0.2, 0.3, 0.4, 0.6, 0.7, 0.8]), k = int(r, 5, 60), S = int(r, 2, 30) * 5, [who, where, what, got] = pick(r, [['Requests', 'reach a server', 'is a write', 'writes'], ['Parcels', 'come to a depot', 'is damaged', 'damaged ones'], ['Visitors', 'come to a shop', 'buys something', 'buyers'], ['Calls', 'reach an office', 'is a complaint', 'complaints']]), q = tidy(1 - p), min = int(r, 1, 6), x = tidy((R * q * min) / 60); if (S === R) return null;
    return claims(r, `${who} ${where} as a Poisson process at ${R} an hour. Each ${what} with probability ${p}, independently. In the last hour there were ${k} ${got}. Which statements are true?`, [
      ['others', (v) => `In that hour, $${v}$ others are expected.`, tidy(R * q), [round((k * q) / p, 1), R - k > 0 ? R - k : R], 'The two parts are independent streams, so the count of one says nothing about the other.'],
      ['total', (v) => `In that hour, $${v}$ are expected in all.`, tidy(k + R * q), [R, round(k / p, 1)], `The ${k} are known, and the usual number of others comes on top.`],
      ['var', (v) => `The number of ${got} in an hour has variance $${v}$.`, tidy(R * p), [tidy(R * p * q)], 'It is a Poisson count, with variance equal to its mean.'],
      ['gap', (v) => `Between two ${got} pass $${v}$ minutes on average.`, round(60 / (R * p), 2), [round(60 / R, 2)], 'The thinned stream is a Poisson process with the smaller rate.'],
      ['quiet', (v) => `${plural(min, 'minute')} without any of the others has probability $e^{-${v}}$.`, x, [tidy((R * min) / 60)], 'Use the rate of the others alone.'],
      ['race', (v) => `If a second stream of ${S} an hour joins, the next arrival is from the first with probability $${v}$.`, Q(R, R + S), [Q(1, 2), Q(S, R + S)], 'Each arrival belongs to a stream with probability in proportion to its rate.'],
      ['alt', 'If every second one were taken instead, with no chance involved, the taken ones would form a Poisson process too.', false, 'Then two taken ones could never follow each other directly. The gaps would be too even.'],
      ['given', `If the total in an hour is known, the number of ${got} is binomial.`, true, 'Each one of the total still has its own independent chance.'],
    ], { data: { R, p, k, S, min } });
  } },
  // ---------- Chapter 26
  reflection: { 0: (r) => {
    const a = int(r, 1, 9), b = int(r, 1, 9), n = Math.abs(a - b) + 2 * int(r, 1, 9) + 2 * Math.min(a, b) - 2, U = (n + b - a) / 2, W = (n + b + a) / 2; if (n > 24 || n < 5 || W > n) return null; const all = choose(n, U), bad = choose(n, W), N = all - bad; if (bad < 2 || N - bad < 1) return null;
    const claim = (x) => `Take paths of ${n} steps, each 1 up or 1 down, from height ${a} to height ${b}. Of these, ${x} never touch height 0.`, A = `A path from ${a} to ${b} has ${U} steps up, so there are $\\binom{${n}}{${U}} = ${all}$ paths in all.`, B = `Take one that touches 0, and turn over its part before the first touch. Now it goes from $-${a}$ to ${b}.`, C = `Every path from $-${a}$ to ${b} arises like this, just once. So $\\binom{${n}}{${W}} = ${bad}$ paths touch 0.`, D = (x, y) => `What is left is $${x} - ${y} = ${x - y}$.`;
    return faulty(r, [
      { bad: -1, claim: claim(N), lines: [A, B, C, D(all, bad)], says: [['all', all], null, ['bad', bad], ['good', N]] },
      { bad: 0, claim: claim(2 ** n - bad), lines: [`Each step has two choices, so there are $2^{${n}} = ${2 ** n}$ paths from ${a} to ${b}.`, B, C, D(2 ** n, bad)], says: [['all', 2 ** n], null, ['bad', bad], ['good', 2 ** n - bad]], why: 'The end is given, and this fixes how many steps go up.' },
      { bad: 1, claim: claim(all), lines: [A, `The end ${b} lies above 0, so none of them touches 0.`, `What is left is all of them, ${all}.`], says: [['all', all], ['bad', 0], ['good', all]], why: 'A path may go down to 0 and come back up again before its end.' },
      { bad: 3, claim: claim(N - bad), lines: [A, B, C, `They may touch 0 from above or from below, so what is left is $${all} - 2 \\cdot ${bad} = ${N - bad}$.`], says: [['all', all], null, ['bad', bad], ['good', N - bad]], why: 'Each path that touches 0 has been counted once, so it is taken off once.' },
    ], ['A path that has been turned over has another number of steps.', 'Paths can’t be counted one by one, only their probabilities can be compared.'], { data: { a, b, n } });
  } },
  'gamblers-ruin': { 0: (r) => {
    const s = pick(r, [2, 4, 10, 20]), i = int(r, 2, 5), N = i + int(r, 2, 6), p = pick(r, [0.4, 0.42, 0.45, 0.47, 0.48, 0.52, 0.53, 0.55, 0.58, 0.6]), good = p > 0.5, S = i * s, G = N * s, k = int(r, 2, 5);
    return changes(r, `You have £${S} and bet £${s} at even money, round after round. Each bet wins with probability ${p}, independently. You stop at £${G} or at £0.`, `the chance to reach £${G}`.replace(`£${G}`, 'the target'), [
      [`you bet £${s / 2} at a time`, good ? 1 : -1, good ? 'The game is in your favour, and more bets let the edge work.' : 'The game is against you, and more bets give the edge more time.', { i: 2 * i, N: 2 * N }],
      [`each bet wins with probability ${tidy(p + 0.01)}`, 1, 'A better chance in each round.', { p: p + 0.01 }],
      [`you stop only at £${G + k * s}`, -1, 'You must pass the old target first, and then go on.', { N: N + k }],
      [`you start with £${S + s}`, 1, 'You are one step nearer to the target.', { i: i + 1 }],
      [`your money, the bet and the target are all ${k} times as large`, 0, 'Counted in bets, nothing has changed.', { scale: k }],
      [`one round in ${k + 1} is void, and you get your bet back`, 0, 'Void rounds only cost time.', { stay: 1 / (k + 1) }],
      [`your money and the target are twice as large, and the bet stays £${s}`, good ? 1 : -1, good ? 'It is like halving the bet, and the edge is on your side.' : 'It is like halving the bet, and the edge is against you.', { i: 2 * i, N: 2 * N }],
    ].filter((x) => x[0] !== `you start with £${G}`), { p, i, N, stay: 0, scale: 1 }, { end: 'Count money in units of the bet. With an edge against you bold play is best, with an edge for you timid play.' });
  } },
  // ---------- Chapter 27
  queues: { 0: (r) => {
    const items = range(1, 4).map(() => { const m = int(r, 4, 60), l = m - int(r, 1, Math.min(14, m - 1)); return [`${l} customers come an hour, the clerk can serve ${m}`, 1 / (m - l), [l, m], `$\\frac{1}{${m} - ${l}}$ hours, about ${round(60 / (m - l), 1)} minutes; busy ${Math.round((100 * l) / m)}% of the time.`]; });
    const load = items.map((x) => x[2][0] / x[2][1]), ord = (v) => v.map((_, i) => i).sort((a, b) => v[b] - v[a]).join(''); if (ord(load) === ord(items.map((x) => x[1]))) return null;
    return ranking(r, 'Four counters have one clerk each, Poisson arrivals and exponential service. Put them in order, from the longest average time that a customer spends there, waiting and being served, to the shortest.', items, { gap: 1.08, head: 'Counter', steps: ['In an M/M/1 queue this time is 1 over the spare capacity: service rate minus arrival rate.'], end: 'The share of busy time gives another order: a large counter can be nearly full and still quick.' });
  } },
  generators: { 1: (r) => {
    const u = range(1, 3).map(() => int(r, 1, 6)), d = range(1, 3).map(() => int(r, 1, 6)), w = [Q(1)]; for (let i = 0; i < 3; i++) w.push(Q(w[i][0] * u[i], w[i][1] * d[i])); const den = w.reduce((a, x) => Q(a[0] * x[1] + x[0] * a[1], a[1] * x[1]), Q(0)), ans = Q(den[1], den[0]), c = (x) => (x[1] === 1 ? (x[0] === 1 ? '' : x[0]) : T(x)); if (den[1] > 60) return null;
    const what = pick(r, ['machines that are broken', 'taxis at a rank', 'lines in use', 'boats at a jetty', 'beds taken']);
    return proof(`The number of ${what} is 0, 1, 2 or 3. From 0, 1, 2 it goes up by one at rates ${list(u)}, and from 1, 2, 3 down by one at rates ${list(d)}. In the long run it is 0 for a share $\\pi_0 = ${T(ans)}$ of the time.`, [
      'Between any two neighbouring numbers, there are as many steps up as down in the long run. They differ by one at most.',
      `So $${co(u[0])}\\pi_0 = ${co(d[0])}\\pi_1$, $${co(u[1])}\\pi_1 = ${co(d[1])}\\pi_2$ and $${co(u[2])}\\pi_2 = ${co(d[2])}\\pi_3$.`,
      `One after the other, this gives $\\pi_1 = ${c(w[1])}\\pi_0$, $\\pi_2 = ${c(w[2])}\\pi_0$ and $\\pi_3 = ${c(w[3])}\\pi_0$.`,
      `The four shares add up to 1, so $${T(den)}\\,\\pi_0 = 1$.`,
      `Hence $\\pi_0 = ${T(ans)}$.`,
    ], ['Cut the chain between two states. What crosses upwards must come back down before it can cross again.', 'So each cut gives one equation with only two unknowns, and no large system has to be solved.'], { data: { u, d } });
  } },
  'who-is-inside': { 0: (r) => {
    const items = sample(r, ['a museum', 'a library', 'a swimming pool', 'a car park', 'a bakery', 'a clinic', 'a gym'], 4).map((w) => { const l = int(r, 4, 90), m = int(r, 1, 30) * 5; return [`${w}: ${l} come an hour and stay ${m} minutes on average`, (l * m) / 60, [l, m], `$${l} \\cdot \\frac{${m}}{60} \\approx ${round((l * m) / 60, 1)}$ people`]; });
    return ranking(r, 'In the long run, how many people are inside? Put the places in order, from the fullest to the emptiest on average.', items, { gap: 1.05, head: 'Place', steps: ['Little’s law: the mean number inside is the arrival rate times the mean stay.'], end: 'No distribution is needed, and nobody has to be independent.' });
  } },
  // ---------- Chapter 28
  compensators: { 0: (r) => {
    const p = pick(r, [0.2, 0.25, 0.3, 0.35, 0.4, 0.45, 0.5, 0.5, 0.5, 0.55, 0.6, 0.65, 0.7, 0.75, 0.8]), q = tidy(1 - p), d = tidy(p - q), v = tidy(4 * p * q), ok = () => r() < 0.5, minus = (c) => (c === 0 ? '' : c < 0 ? ` + ${co(-c)}n` : ` - ${co(c)}n`), start = int(r, 0, 9);
    const make = [
      () => { const c = ok() ? d : pick(r, [p, -d]); return c && Math.abs(c) !== 1 && [`$S_n${minus(c)}$`, Math.abs(c - d) < 1e-9, `A step has mean ${d}, and exactly this must be taken off.`, ['lin', c]]; },
      () => [`$S_n$`, d === 0, `A step has mean ${d}.`, ['lin', 0]],
      () => [`$S_n^2 - n$`, d === 0, d === 0 ? 'Each step adds $1$ to the mean square.' : 'With a drift, the square also grows by the drift times the height.', ['sq', 0, 1]],
      () => { const c = ok() ? v : 1; return d !== 0 && [`$(S_n${minus(d)}${start ? ` - ${start}` : ''})^2${minus(c)}$`, Math.abs(c - v) < 1e-9, `Without its drift, a step has variance $1 - (${d})^2 = ${v}$.`, ['sq', d, c]]; },
      () => { const up = ok(), t = up ? Q(Math.round(q * 100), Math.round(p * 100)) : Q(Math.round(p * 100), Math.round(q * 100)); return d !== 0 && [`$\\left(${T(t)}\\right)^{S_n}$`, up, `The mean factor of one step is $${p} \\cdot \\rho + ${q} \\cdot \\frac{1}{\\rho}$. It is 1 for $\\rho = \\frac{${q}}{${p}}$.`, ['exp', val(t)]]; },
      () => { const e = pick(r, [2, 3]), g = tidy(p * e + q / e), h = ok() ? round(g, 6) : round(g + 0.1, 6); return Math.abs(p * e + q / e - h) !== 0 && h !== round(g, 6) ? [`$${e}^{S_n} \\div ${h}^n$`, false, `One step multiplies $${e}^{S_n}$ by $${p} \\cdot ${e} + ${q} \\cdot \\frac{1}{${e}} \\approx ${round(g, 3)}$ on average.`, ['pow', e, h]] : e === 2 && [`$${e}^{S_n} \\div ${g}^n$`, true, `One step multiplies $${e}^{S_n}$ by $${p} \\cdot ${e} + ${q} \\cdot \\frac{1}{${e}} = ${g}$ on average.`, ['pow', e, g]]; },
    ], items = sample(r, make, 4).map((f) => f()); if (items.some((x) => !x)) return null;
    return truths(r, `$S_n$ starts at ${start}. At each step it goes up by 1 with probability ${p} and down by 1 otherwise, independently. Which of these are martingales?`, items, { head: 'Process', yes: 'is one', no: 'is not', end: 'Test one step ahead: given the past, the mean of the next value must be the present value.', data: { p, start, items: items.map((x) => ['fair', ...x[3]]) } });
  } },
  'optional-stopping': { 0: (r) => {
    const s = int(r, 2, 6), a = int(r, 1, 12), b = int(r, 1, 12), A = a * s, B = b * s, P = Q(b, a + b), half = Q(A * A + B * B, 2), x = (t) => Q(t[0], t[1] * s * s); if (a === b) return null;
    const claim = (y) => `Independent steps are $+${s}$ or $-${s}$ with equal chance. The sum $S$ starts at 0 and stops at ${A} or at $-${B}$. The expected number of steps is $${T(y)}$.`, L1 = (t) => `$S$ is fair, so $0 = ${A}P - ${B}(1 - P)$ for the chance $P$ of ending at ${A}. This gives $P = ${T(t)}$.`, L2 = (t) => `So at the end $S^2$ has mean $${T(t)}$.`, L3 = (t) => `$S_n^2 - ${s * s}n$ is fair, so the expected number of steps is $${T(t)} \\div ${s * s} = ${T(x(t))}$.`, sq = Q(A * A * b + B * B * a, a + b), wrong = Q(A * A * a + B * B * b, a + b);
    return faulty(r, [
      { bad: -1, claim: claim(x(sq)), lines: [L1(P), L2(sq), L3(sq)], says: [['p', val(P)], ['sq', val(sq)], ['steps', val(x(sq))]] },
      { bad: 0, claim: claim(x(wrong)), lines: [L1(Q(a, a + b)), L2(wrong), L3(wrong)], says: [['p', a / (a + b)], ['sq', val(wrong)], ['steps', val(x(wrong))]], why: 'The nearer end is reached more often, and here it is the other way round.' },
      { bad: 1, claim: claim(x(half)), lines: [L1(P), `At the end $S^2$ is ${A * A} or ${B * B}, so it has mean $${T(half)}$.`, L3(half)], says: [['p', val(P)], ['sq', val(half)], ['steps', val(x(half))]], why: 'The two ends are not equally likely, so a plain middle is not the mean.' },
      { bad: 2, claim: claim(Q(sq[0], sq[1] * s)), lines: [L1(P), L2(sq), `$S_n^2 - ${s}n$ is fair, so the expected number of steps is $${T(sq)} \\div ${s} = ${T(Q(sq[0], sq[1] * s))}$.`], says: [['p', val(P)], ['sq', val(sq)], ['steps', val(sq) / s]], why: 'One step adds the square of its size to the mean of the squared sum.' },
    ], ['A fair game may not be stopped at a random time.', 'The square of a fair game is again a fair game.'], { data: { s, a, b } });
  } },
  'where-it-settles': { 3: (r) => {
    const b = int(r, 5, 60), a = b + int(r, 1, 40), n = a + b, [A, B] = sample(r, ['Ada', 'Ben', 'Cleo', 'Dan', 'Eve', 'Finn', 'Gus', 'Hana'], 2);
    return proof(`${A} gets ${a} votes and ${B} gets ${b}, counted in random order. Then ${A} is ahead all the way through the count with probability $${T(Q(a - b, n))}$. Let $D_k$ be ${A}’s lead when $k$ votes are counted.`, [
      `Watch the count backwards. From $k$ counted votes, a random one of them goes back, so its mean contribution $\\frac{D_k}{k}$ leaves the lead.`,
      `So given $D_k$, the mean of $D_{k-1}$ is $D_k - \\frac{D_k}{k} = \\frac{k - 1}{k}D_k$.`,
      `Divide by $k - 1$: run backwards, $M_k = \\frac{D_k}{k}$ is a martingale. It starts at $M_{${n}} = ${T(Q(a - b, n))}$.`,
      'Stop it at the first tie on the way back, or else at $k = 1$. This rule is bounded, so the mean of the stopped value is the starting value.',
      `If ${A} was always ahead, the stopped value is $M_1 = 1$. If not, there was a tie, and it is 0.`,
      `So the mean of the stopped value is the chance that ${A} was always ahead: $${T(Q(a - b, n))}$.`,
    ], ['The lead itself is not fair when it runs backwards, but the lead per vote is.', 'Stopping turns the question into a value that is only 0 or 1. Its mean is the chance.'], { needs: [[], [0], [1], [2], [3], [3, 4]], data: { a, b } });
  } },
  // ---------- Chapter 29
  brownian: { 1: (r) => {
    const s = int(r, 1, 6), t = pick(r, [1, 4, 9, 16, 25, 36, 49, 64]), z = tenth(r, 3, 24), a = tidy(z * s * Math.sqrt(t)), p = tidy(2 * (1 - Phi(z))), what = pick(r, ['A price', 'A particle', 'A temperature', 'A water level']), W = s === 1 ? 'W(t)' : `${s}W(t)`;
    return proof(`${what} moves from its start like $${W}$, where $W$ is a standard Brownian motion and $t$ is in hours. Within ${plural(t, 'hour')} it gets as high as ${a} above the start with probability about ${p}. The normal table gives $\\Phi(${z}) = ${Phi(z)}$.`, [
      `To be above ${a} after ${plural(t, 'hour')}, it must have reached ${a} before, as it can’t jump. Look at the first time it did.`,
      `From that time on it is a fresh Brownian motion that starts at ${a}, and so it ends above or below ${a} with equal chance.`,
      `So half of the paths that reached ${a} are above it at the end: $P(\\text{reached}) = 2P(\\text{above at the end})$.`,
      `At the end the height is normal with standard deviation $${s}\\sqrt{${t}} = ${s * Math.sqrt(t)}$, so ${a} is ${z} standard deviations up.`,
      `This gives $2(1 - ${Phi(z)}) = ${p}$.`,
    ], ['The path after the first visit has a mirror image, which is just as likely.', 'The maximum of a whole path is found from its end alone.'], { needs: [[], [0], [1], [], [2, 3]], data: { s, t, a, p } });
  } },
  'root-of-time': { 1: (r) => {
    const items = range(1, 4).map(() => { const s = int(r, 1, 9), a = r() < 0.5 ? 0 : int(r, 1, 60), l = int(r, 1, 60), x = s * Math.sqrt(l); return [a ? `$${co(s)}W(${a + l}) - ${co(s)}W(${a})$` : `$${co(s)}W(${l})$`, x, [s, a, a + l], `${a ? `a time of ${l}: ` : ''}$${co(s)}\\sqrt{${l}} ${Number.isInteger(x) ? '=' : '\\approx'} ${round(x, 2)}$`]; });
    return ranking(r, '$W$ is a standard Brownian motion with $W(0) = 0$. Put these in order, from the largest standard deviation to the smallest.', items, { gap: 1.05, head: 'Quantity', steps: ['Only the length of the time counts, not where it lies. The spread grows with its root, and with the factor in front.'], end: 'Twice the factor is worth as much as four times the time.' });
  } },
  'bridge-ito': { 1: (r) => {
    const x = int(r, 1, 9), s = int(r, 2, 5), t = int(r, 1, 9), c = 3 * s * s, V = x ** 3 + c * x * t, claim = (y) => `$X(t) = ${x} + ${s}W(t)$, where $W$ is a standard Brownian motion from 0. Then $E[X(${t})^3] = ${y}$.`, B = 'The first part has mean 0, since $W$ is a fair game.', C = (k) => `At all times $X$ has mean ${x}, so the second part adds $${k} \\cdot ${x} \\cdot ${t} = ${k * x * t}$.`, D = (k) => `The mean starts at $${x}^3 = ${x ** 3}$, so it ends at $${x ** 3} + ${k * x * t} = ${x ** 3 + k * x * t}$.`;
    return faulty(r, [
      { bad: -1, claim: claim(V), lines: [`$d(X^3) = 3X^2\\,dX + ${c}X\\,dt$.`, B, C(c), D(c)], says: [['drift', c], null, ['add', c * x * t], ['end', V]] },
      { bad: 0, claim: claim(x ** 3), lines: ['$d(X^3) = 3X^2\\,dX$.', 'This has mean 0, since $W$ is a fair game.', `So the mean stays at its start, $${x}^3 = ${x ** 3}$.`], says: [['drift', 0], null, ['end', x ** 3]], why: 'The squares of the tiny steps add up to the time, and this is left out.' },
      { bad: 0, claim: claim(x ** 3 + 2 * c * x * t), lines: [`$d(X^3) = 3X^2\\,dX + ${2 * c}X\\,dt$.`, B, C(2 * c), D(2 * c)], says: [['drift', 2 * c], null, ['add', 2 * c * x * t], ['end', x ** 3 + 2 * c * x * t]], why: 'The second-order part of the expansion carries a factor of one half.' },
      { bad: 0, claim: claim(x ** 3 + 3 * s * x * t), lines: [`$d(X^3) = 3X^2\\,dX + ${3 * s}X\\,dt$.`, B, C(3 * s), D(3 * s)], says: [['drift', 3 * s], null, ['add', 3 * s * x * t], ['end', x ** 3 + 3 * s * x * t]], why: 'The square of a step contains the square of the factor before $W$.' },
      { bad: 2, claim: claim(x ** 3 + c * x), lines: [`$d(X^3) = 3X^2\\,dX + ${c}X\\,dt$.`, B, `At all times $X$ has mean ${x}, so the second part adds $${c} \\cdot ${x} = ${c * x}$ in all.`, `The mean ends at $${x ** 3} + ${c * x} = ${x ** 3 + c * x}$.`], says: [['drift', c], null, ['add', c * x], ['end', x ** 3 + c * x]], why: 'The second part is a rate, so it must be added up over the whole time.' },
    ].filter((v) => v.bad !== 2 || t > 1), ['A Brownian path has no slope, so nothing about it may be differentiated.', 'The cube of a fair game is again a fair game.'], { data: { x, s, t } });
  } },
  // ---------- Chapter 30
  likelihood: { 0: (r) => {
    const n = int(r, 3, 6), xs = range(1, n).map(() => int(r, 1, 12)), s = tot(xs);
    if (r() < 0.5) return proof(`Independent exponential waits were ${list(xs)} minutes. The maximum likelihood estimate of their rate $\\lambda$ is $${T(Q(n, s))}$.`, [
      `The waits are independent, so their densities multiply: $L(\\lambda) = \\lambda^{${n}} e^{-${s}\\lambda}$.`, `Take the logarithm, which peaks at the same place: $${n}\\ln\\lambda - ${s}\\lambda$.`, `Its slope is $\\frac{${n}}{\\lambda} - ${s}$.`, `The slope is positive for small $\\lambda$, negative for large $\\lambda$, and it is 0 only at $\\frac{${n}}{${s}}$.`, `So the likelihood rises up to this place and falls after it: $\\hat\\lambda = ${T(Q(n, s))}$.`,
    ], ['First the likelihood, then its logarithm, then the slope.', 'A slope of 0 alone is not enough. The signs on both sides make it a peak.'], { data: { kind: 'exp', xs } });
    return proof(`Independent Poisson counts were ${list(xs)}. The maximum likelihood estimate of their mean $\\lambda$ is $${T(Q(s, n))}$.`, [
      `The counts are independent, so $L(\\lambda)$ is $\\lambda^{${s}} e^{-${n}\\lambda}$ times a number without $\\lambda$.`, `Take the logarithm, which peaks at the same place: $${s}\\ln\\lambda - ${n}\\lambda$ plus a constant.`, `Its slope is $\\frac{${s}}{\\lambda} - ${n}$.`, `The slope is positive for small $\\lambda$, negative for large $\\lambda$, and it is 0 only at $\\frac{${s}}{${n}}$.`, `So the likelihood rises up to this place and falls after it: $\\hat\\lambda = ${T(Q(s, n))}$, the average.`,
    ], ['First the likelihood, then its logarithm, then the slope.', 'Factors without $\\lambda$ don’t move the peak.'], { data: { kind: 'poi', xs } });
  } },
  fisher: { 0: (r) => {
    const make = [
      () => { const p = pick(r, [0.1, 0.2, 0.3, 0.5, 0.8]), n = int(r, 2, 40) * 5; return [`the heads probability, from ${n} flips, if it is ${p}`, (p * (1 - p)) / n, ['ber', p, n], `$\\frac{p(1 - p)}{n} \\approx ${round((p * (1 - p)) / n, 5)}$`]; },
      () => { const l = tenth(r, 1, 30), n = int(r, 2, 40) * 5; return [`the mean of ${n} Poisson counts, if it is ${l}`, l / n, ['poi', l, n], `$\\frac{\\lambda}{n} \\approx ${round(l / n, 5)}$`]; },
      () => { const v = tenth(r, 1, 40), n = int(r, 2, 40) * 5; return [`the mean of ${n} normal readings with known variance ${v}`, v / n, ['nor', v, n], `$\\frac{\\sigma^2}{n} \\approx ${round(v / n, 5)}$`]; },
      () => { const l = tenth(r, 2, 30), n = int(r, 2, 40) * 5; return [`the rate of ${n} exponential waits, if it is ${l}`, (l * l) / n, ['exp', l, n], `$\\frac{\\lambda^2}{n} \\approx ${round((l * l) / n, 5)}$`]; },
    ];
    return ranking(r, 'In each case an unbiased estimate is wanted, from independent data. How small can its variance be at best? Put the cases in order, from the largest of these limits to the smallest.', make.map((f) => f()), { gap: 1.06, head: 'To estimate', steps: ['The Cramér–Rao limit is 1 over the information, and the information of $n$ independent observations is $n$ times that of one.'], end: 'A noisy observation carries little information, however it is used.' });
  } },
  'bias-that-pays': { 3: (r) => {
    const n = int(r, 3, 9), v = int(r, 2, 60), what = pick(r, ['readings of a scale', 'reaction times', 'heights of plants', 'daily sales', 'lengths of bolts']);
    return proof(`${n} independent ${what} $X_1, \\dots, X_{${n}}$ have mean $\\mu$ and variance ${v}. Then $\\sum (X_i - \\bar X)^2$ has mean ${(n - 1) * v}.`, [
      'Split each deviation: $X_i - \\mu = (X_i - \\bar X) + (\\bar X - \\mu)$.',
      `Square and add up: $\\sum (X_i - \\mu)^2 = \\sum (X_i - \\bar X)^2 + 2(\\bar X - \\mu)\\sum (X_i - \\bar X) + ${n}(\\bar X - \\mu)^2$.`,
      'The deviations from the sample mean add up to 0, so the middle part falls away.',
      `Take means of what is left: $${n} \\cdot ${v} = E\\left[\\sum (X_i - \\bar X)^2\\right] + ${n} \\cdot \\frac{${v}}{${n}}$.`,
      `So the mean asked for is $${n * v} - ${v} = ${(n - 1) * v}$.`,
    ], ['The sample mean sits in the middle of its own data, so squares around it are too small.', `The shortfall is exactly one share of the variance. That is why one divides by ${n - 1}.`], { data: { n, v } });
  } },
  // ---------- Chapter 31
  conjugate: { 0: (r) => {
    const a = int(r, 1, 9), b = int(r, 1, 9), n = int(r, 4, 20), k = int(r, 1, n - 1), A = a + k, B = b + n - k, N = A + B, pm = a / (a + b), dm = k / n; if (Math.abs(pm - dm) < 0.02) return null;
    return claims(r, `Your belief about a success probability $p$ is $\\text{Beta}(${a}, ${b})$. Then you see ${k} successes in ${n} independent trials. Which statements are true now?`, [
      ['next', (v) => `The next trial succeeds with probability $${v}$.`, Q(A, N), [Q(k, n), Q(a, a + b)], 'It is the mean of the new belief: all successes over all trials, the imagined ones included.'],
      ['both', (v) => `The next two trials both succeed with probability $${v}$.`, Q(A * (A + 1), N * (N + 1)), [Q(A * A, N * N)], 'After a first success the belief moves up, so the second factor is larger than the first.'],
      ['peak', (v) => `The curve of your belief is highest at $${v}$.`, Q(A - 1, N - 2), [Q(A, N)], `The density is proportional to $p^{${A - 1}}(1 - p)^{${B - 1}}$.`],
      ['order', 'It would matter for your belief if all the successes had come first.', false, 'Only the numbers of successes and failures enter the likelihood.'],
      ['same', (v) => `You would believe the same after $\\text{Beta}(1, 1)$ and ${v} successes in ${N - 2} trials.`, A - 1, [k, A], `$\\text{Beta}(1, 1)$ needs ${A - 1} successes and ${B - 1} failures to become $\\text{Beta}(${A}, ${B})$.`],
      ['pull', `With ${2 * k} successes in ${2 * n} trials, the mean of your belief would be closer to $${T(Q(k, n))}$.`, true, 'More data with the same share of successes outweigh the prior more.'],
    ], { data: { a, b, n, k } });
  } },
  'updating-a-belief': { 0: (r) => {
    const p = pick(r, [0.6, 0.7, 0.75, 0.8]), q = pick(r, [0.5, 0.4, 0.3, 0.55]), items = range(1, 4).map(() => { const n = int(r, 1, 30), k = int(r, Math.floor(n * 0.4), n), l = k * Math.log(p / q) + (n - k) * Math.log((1 - p) / (1 - q)); return [`${plural(k, 'head')}, ${plural(n - k, 'tail')}`, Math.exp(l), [k, n - k], `factor ${Math.exp(l) > 999 ? Math.round(Math.exp(l)) : Number(Math.exp(l).toPrecision(3))}.`]; });
    const sh = items.map((x) => x[2][0] / (x[2][0] + x[2][1])), ord = (v) => v.map((_, i) => i).sort((x, y) => v[y] - v[x]).join(''); if (ord(sh) === ord(items.map((x) => x[1]))) return null;
    return ranking(r, `Coin A lands heads with probability ${p}, coin B with ${q}. One of them was picked at random and flipped. Put the possible results in order, from the strongest evidence for A to the weakest.`, items, { gap: 1.2, head: 'Result', steps: [`Each head multiplies the odds for A by $\\frac{${p}}{${q}} \\approx ${round(p / q, 3)}$, each tail by $\\frac{${tidy(1 - p)}}{${tidy(1 - q)}} \\approx ${round((1 - p) / (1 - q), 3)}$.`], end: 'The share of heads is not enough: a long record weighs more than a short one with the same share.', data: { p, q } });
  } },
  'what-to-report': { 0: (r) => {
    const n = 5, p = shares(r, n), x0 = int(r, 2, 30), gap = shuffle(r, [1, 1, 2, 3]), xs = gap.reduce((v, g) => [...v, v.at(-1) + g], [x0]); if (!p) return null; const cum = p.map((_, i) => tot(p.slice(0, i + 1))), at = (c) => xs[cum.findIndex((y) => y >= c)], top = Math.max(...p), mean = tidy(tot(xs.map((x, i) => (x * p[i]) / 100))), mode = xs[p.indexOf(top)], med = at(50), high = at(75); if (cum.some((c) => c === 50 || c === 75) || p.filter((y) => y === top).length > 1 || new Set([mean, mode, med]).size < 3) return null;
    return claims(r, `Your belief about a number: ${xs.map((x, i) => `${x} with ${p[i]}%`).join(', ')}. You must report a single value. Which reports are best?`, [
      ['sq', (v) => `Report $${v}$ if the penalty is the square of the error.`, mean, [med, mode], 'Squares are balanced at the mean.'], ['abs', (v) => `Report $${v}$ if the penalty is the size of the error.`, med, [mean, mode], 'Each step to one side helps with one half and hurts with the other. The balance is at the median.'],
      ['hit', (v) => `Report $${v}$ if only an exact hit counts.`, mode, [mean, med], 'Then the most likely value wins.'], ['low', (v) => `Report $${v}$ if each unit too low costs three times as much as each unit too high.`, high, [med, mean], 'Go up until only a quarter of your belief lies above.'],
    ], { data: { xs, p } });
  } },
  // ---------- Chapter 32
  intervals: { 1: (r) => {
    const Z = { 90: 1.645, 95: 1.96, 99: 2.576 }, items = range(1, 4).map(() => { const c = pick(r, [90, 95, 99]), n = pick(r, [16, 25, 36, 49, 64, 100, 144, 225, 400]), s = int(r, 2, 30), w = (2 * Z[c] * s) / Math.sqrt(n); return [`${c}% interval, ${n} readings, standard deviation ${s}`, w, [c, n, s], `$2 \\cdot ${Z[c]} \\cdot \\frac{${s}}{\\sqrt{${n}}} \\approx ${round(w, 2)}$`]; });
    return ranking(r, 'Each row describes a confidence interval for a mean, from independent readings with known spread. Put the rows in order, from the widest interval to the narrowest.', items, { gap: 1.05, head: 'Interval', steps: ['The width is made of three things: the confidence, the spread of a reading, and the root of the number of readings.'], end: 'More confidence costs width. Halving the width costs four times the readings.' });
  } },
  testing: { 0: (r) => {
    const z = cent(r, 40, 285) * pick(r, [-1, 1]), side = pick(r, ['larger', 'smaller', 'different']), a = Math.abs(z), m = int(r, 10, 200), what = pick(r, ['a filling machine', 'a new fertiliser', 'a train line', 'a thermometer', 'a school']), right = (x) => 1 - 0.5 * (1 + (2 * Phi(x) - 1)), areas = [[`The area to the right of ${z}`, ['right', z]], [`The area to the left of ${z}`, ['left', z]], [`Twice the area to the right of ${a}`, ['two', a]], [`The area between $-${a}$ and ${a}`, ['mid', a]], [`The area between 0 and ${z}`.replace(/between 0 and (-[\d.]+)/, 'between $1 and 0'), ['half', a]], [`One minus twice the area to the right of ${a}`.replace('One minus twice the area', 'Half of the area'), ['quarter', a]]];
    const ok = { larger: 0, smaller: 1, different: 2 }[side]; void right;
    return oneTrue(r, `For ${what} the hypothesis $H_0$ says that the mean is ${m}. The alternative says that it is ${side === 'different' ? 'different from' : `${side} than`} ${m}. The standardised average is ${z}, marked under the standard normal curve. Which area is the p-value?`, [areas[ok]], areas.filter((_, i) => i !== ok), [
      'The p-value is the chance, if $H_0$ is true, of a result at least as extreme as this one.', side === 'different' ? 'The alternative has two sides, so results far out on either side count as extreme.' : `Here only ${side} results speak for the alternative, so “more extreme” means further to the ${side === 'larger' ? 'right' : 'left'}.`, ...(side !== 'different' && (z > 0) !== (side === 'larger') ? ['This result points the other way, so the p-value is more than a half.'] : []),
    ], { data: { side, z }, show: { plot: { x: [-3.4, 3.4], y: [0, 0.44], curves: [range(-34, 34).map((i) => [i / 10, round(Math.exp(-((i / 10) ** 2) / 2) / Math.sqrt(2 * Math.PI), 4)]), [[z, 0], [z, 0.43]]] } } });
  } },
  'evidence-against-chance': { 1: (r) => {
    const root = int(r, 3, 15), n = root * root, s = int(r, 1, 9) * root, m = int(r, 20, 300), se = s / root, z = tenth(r, 17, 32), x = tidy(m + z * se), p = tidy(1 - Phi(z)), se2 = round(s / n, 4), z2 = round((x - m) / (s / n), 1), what = pick(r, ['bags of rice', 'light bulbs', 'pupils', 'batteries', 'seedlings']); if (p < 0.0005 || z2 <= 0) return null;
    const claim = (t) => `$H_0$ says that ${what} have mean ${m}, and the alternative says more. The standard deviation ${s} is known. ${n} independent ones average ${x}. ${t}`, no = claim('So $H_0$ is rejected at the 5% level.'), A = `If $H_0$ is true, the average has mean ${m} and standard deviation $\\frac{${s}}{\\sqrt{${n}}} = ${se}$.`, B = `The result lies $\\frac{${tidy(x - m)}}{${se}} = ${z}$ of these above the mean.`, C = `If $H_0$ is true, an average this large or larger has probability ${p}.`;
    return faulty(r, [
      { bad: -1, claim: no, lines: [A, B, C, 'This is less than 5%, so $H_0$ is rejected at that level.'], says: [['se', se], ['z', z], ['p', p], null] },
      { bad: 3, claim: claim(`So $H_0$ is true with probability only ${p}.`), lines: [A, B, C, `So $H_0$ is true with probability only ${p}.`], says: [['se', se], ['z', z], ['p', p], ['chanceOfNull', p]], why: 'The number was worked out by assuming the hypothesis; it can’t weigh it.' },
      { bad: 3, claim: claim(`So a repetition would also be significant with probability ${tidy(1 - p)}.`), lines: [A, B, C, `So a repetition would be significant too, with probability ${tidy(1 - p)}.`], says: [['se', se], ['z', z], ['p', p], ['repeat', tidy(1 - p)]], why: 'How a new sample turns out depends on the true mean, which is not known.' },
      { bad: 0, claim: no, lines: [`If $H_0$ is true, the average has mean ${m} and standard deviation $\\frac{${s}}{${n}} \\approx ${se2}$.`, `The result lies about ${z2} of these above the mean.`, 'If $H_0$ is true, that is practically impossible.', 'So $H_0$ is rejected at the 5% level.'], says: [['se', se2], ['z', z2], ['p', 0], null], why: 'The spread of an average falls only with the root of the number of values.' },
    ], ['A one-sided question may not be answered with a normal table.', 'The number of readings is too small for any statement about a mean.'], { data: { n, s, m, x } });
  } },
  // ---------- Chapter 33
  entropy: { 0: (r) => {
    const items = range(1, 4).map(() => { const p = shares(r, int(r, 2, 6)); if (!p) return null; const H = -tot(p.map((x) => (x / 100) * Math.log2(x / 100))); return [p.sort((a, b) => b - a).map((x) => `${x}%`).join(', '), H, p, `${round(H, 2)} bits, like ${round(2 ** H, 1)} equally likely results.`]; }); if (items.some((x) => !x)) return null;
    return ranking(r, 'Each row gives the probabilities of the results of an experiment. Put the rows in order, from the largest entropy to the smallest.', items, { gap: 1.05, head: 'Probabilities', steps: ['More results raise the entropy, and so does a more even spread. A dominant result lowers it.'], end: 'Many rare results count for little: what matters is how hard the result is to guess.' });
  } },
  divergence: { 0: (r) => {
    const n = pick(r, [4, 5]), base = n === 4 ? pick(r, [[1, 2, 3, 3], [2, 2, 2, 2]]) : [1, 2, 3, 4, 4], a = shuffle(r, base), b = shuffle(r, n === 4 ? pick(r, [[1, 2, 3, 3], [2, 2, 2, 2]]) : base), P = a.map((k) => 2 ** -k), S = (p, l) => tidy(tot(p.map((x, i) => x * l[i]))), q = b.map((k) => 2 ** -k), X = S(P, b), H = S(P, a), Xq = S(q, b), Hq = S(q, a), fr = (l) => l.map((k) => `\\frac{1}{${2 ** k}}`).join(', '), long = S(P, b.map((k) => 2 ** k)); if (Math.abs(X - H) < 0.01 || Math.abs(Xq - X) < 0.01 || Math.abs(Hq - H) < 0.01) return null;
    const claim = (y) => `Letters come with the probabilities $P = (${fr(a)})$, but you believe $Q = (${fr(b)})$. The price of the wrong belief is $D(P \\,\\|\\, Q) = ${y}$ bits a letter.`, L1 = `Your code gives the letters the lengths ${list(b)}.`, L2 = (t) => `On average it needs ${t} bits for a letter.`, L3 = (t) => `A code made for $P$ has the lengths ${list(a)}, and needs ${t} bits for these letters on average.`, L4 = (u, w) => `The price is the difference, $${u} - ${w} = ${tidy(u - w)}$.`;
    return faulty(r, [
      { bad: -1, claim: claim(tidy(X - H)), lines: [L1, L2(X), L3(H), L4(X, H)], says: [['first', b[0]], ['X', X], ['H', H], ['D', tidy(X - H)]] },
      { bad: 1, claim: claim(tidy(Xq - H)), lines: [L1, `So on the letters that really come it needs ${Xq} bits for a letter on average.`, L3(H), L4(Xq, H)], says: [['first', b[0]], ['X', Xq], ['H', H], ['D', tidy(Xq - H)]], why: 'That is the average under $Q$, but the letters come from $P$.', clash: 'mix' },
      { bad: 2, claim: claim(tidy(X - Hq)), lines: [L1, L2(X), `A code made for $P$ has the lengths ${list(a)}, and needs ${Hq} bits for these letters on average.`, L4(X, Hq)], says: [['first', b[0]], ['X', X], ['H', Hq], ['D', tidy(X - Hq)]], why: 'Here too the letters come from $P$, but $Q$ was used.', clash: 'mix' },
      { bad: 0, claim: claim(tidy(long - H)), lines: [`Your code gives the letters the lengths ${list(b.map((k) => 2 ** k))}.`, L2(long), L3(H), L4(long, H)], says: [['first', 2 ** b[0]], ['X', long], ['H', H], ['D', tidy(long - H)]], why: 'A length counts how often one must halve to get down to the probability.' },
    ].filter((v) => !v.claim.match(/= -/) || v.bad < 0), ['A price in bits for a whole alphabet can only ever be a whole number.', 'Two codes for the same letters always need the same number of bits.'], { data: { a, b } });
  } },
  'surprise-in-bits': { 0: (r) => {
    const sets = [[10, 'digits'], [2, 'flips of a fair coin'], [26, 'small letters'], [6, 'throws of a die'], [62, 'letters or digits (62 to choose from)'], [94, 'keys of a keyboard with 94'], [7776, 'words from a list of 7776'], [2048, 'words from a list of 2048']];
    const items = sample(r, sets, 4).map(([k, w]) => { const n = Math.max(2, Math.round(int(r, 24, 90) / Math.log2(k))), b = n * Math.log2(k); return [`${n} ${w}`, b, [n, k], `$${n} \\cdot \\log_2 ${k} ${Number.isInteger(Math.log2(k)) ? '=' : '\\approx'} ${round(b, 1)}$ bits`]; });
    return ranking(r, 'Each password is made by chance, with all choices equally likely and independent. Put them in order, from the hardest to guess to the easiest.', items, { gap: 1.05, head: 'Password', steps: ['Independent surprises add up. One choice out of $k$ equally likely ones holds $\\log_2 k$ bits.'], end: 'Each further bit doubles the number of guesses that are needed.' });
  } },
  'price-of-a-wrong-model': { 1: (r) => {
    const n = pick(r, [2, 3]), p = shares(r, n), q = shares(r, n); if (!p || !q || p.every((x, i) => x === q[i])) return null; const f = (v) => v.map((x) => x / 100).join(', ');
    return proof(`For $p = (${f(p)})$ and $q = (${f(q)})$, as for all distributions, the divergence $D(p \\,\\|\\, q) = \\sum p(k)\\log_2\\frac{p(k)}{q(k)}$ is not negative.`, [
      'Turn the fraction over: $-D(p \\,\\|\\, q)$ is the mean of $\\log_2 R$ with $R = \\frac{q(k)}{p(k)}$, where $k$ is drawn from $p$.',
      'The logarithm bends downwards, so by Jensen the mean of $\\log_2 R$ is at most $\\log_2$ of the mean of $R$.',
      `The mean of $R$ is $\\sum p(k) \\cdot \\frac{q(k)}{p(k)} = ${q.map((x) => x / 100).join(' + ')} = 1$.`,
      'Since $\\log_2 1 = 0$, this says $-D(p \\,\\|\\, q) \\le 0$.',
    ], ['Everything is averaged under $p$, the true distribution. That is why $p$ cancels in the mean of $R$.', 'Equality holds only if $R$ is constant, that is, if $q = p$.'], { needs: [[], [0], [0], [1, 2]], data: { p, q } });
  } },
  // ---------- Chapter 36
  'mixed-laws': { 0: (r) => {
    const a = int(r, 5, 30), c = int(r, 2, 6), L = c + int(r, 2, 6), g1 = int(r, 5, 25), j = int(r, 10, 30), top = 100 - a - g1 - j; if (top < 5) return null; const lo = a + g1, hi = lo + j, d = (x) => tidy(x / 100);
    const vals = { 'P(X = 0)': a, [`P(X = ${c})`]: j, [`P(X < ${c})`]: lo, [`P(X \\le ${c})`]: hi, [`P(X > ${c})`]: top, [`P(0 < X < ${c})`]: g1, [`P(X = ${L})`]: 0, [`P(X \\ge ${c})`]: 100 - lo }, keys = Object.keys(vals), pool = [a, j, lo, hi, top, g1, 100 - lo], code = { 'P(X = 0)': [0, 0, 1, 1], [`P(X = ${c})`]: [c, c, 1, 1], [`P(X < ${c})`]: [-9, c, 1, 0], [`P(X \\le ${c})`]: [-9, c, 1, 1], [`P(X > ${c})`]: [c, 99, 0, 1], [`P(0 < X < ${c})`]: [0, c, 0, 0], [`P(X = ${L})`]: [L, L, 1, 1], [`P(X \\ge ${c})`]: [c, 99, 1, 1] };
    const say = (k, v) => [`$${k} = ${d(v)}$`, [...code[k], d(v)]];
    return oneTrue(r, `The picture shows the distribution function $F(x) = P(X \\le x)$ of a variable. It is 0 before 0, and it reaches 1 at ${L}. At 0 it jumps to ${d(a)}, and at ${c} from ${d(lo)} to ${d(hi)}. Which statement is true?`, keys.map((k) => say(k, vals[k])), keys.flatMap((k) => pool.filter((v) => v !== vals[k]).map((v) => say(k, v))), [
      'A jump of $F$ is a lump: a single value with its own probability, the height of the jump.', `$F(${c})$ includes the lump at ${c}. To leave it out, take the height just before the jump.`, `Here the lumps are ${d(a)} at 0 and ${d(j)} at ${c}. The sloping parts hold ${d(g1)} and ${d(top)}, spread out, with no lump at ${L}.`,
    ], { show: { plot: { x: [-1, L + 1], y: [0, 1.05], curves: [[[-1, 0], [0, 0]], [[0, d(a)], [c, d(lo)]], [[c, d(hi)], [L, 1], [L + 1, 1]]] } } });
  } },
  'sizes-and-limits': { 0: (r) => {
    const w = Q(...pick(r, [[1, 2], [1, 3], [1, 4], [2, 5], [3, 10], [1, 5], [2, 3], [3, 4]])), L = int(r, 6, 14), b = int(r, 4, L - 1), a = int(r, 1, b - 2), c = int(r, 1, 5), e = int(r, 1, 5), rest = Q(w[1] - w[0], w[1]), u = Q(rest[0] * (b - a), rest[1] * L), add = (x, y) => Q(x[0] * y[1] + y[0] * x[1], x[1] * y[1]);
    const claim = (y) => `$X$ is exactly ${b} with probability $${T(w)}$, and otherwise uniform between 0 and ${L}. Let $I_n = \\left[${a} + \\frac{${c}}{n}, ${b} - \\frac{${e}}{n}\\right]$. Then $P(X \\in I_n) \\to ${T(y)}$.`, A = `The intervals grow, and all together they cover every $x$ with $${a} < x < ${b}$, and nothing else.`, B = `For growing events the probabilities converge, so the limit is $P(${a} < X < ${b})$.`, C = `The lump at ${b} stays outside. The spread-out part gives $${T(rest)} \\cdot \\frac{${b - a}}{${L}} = ${T(u)}$.`;
    return faulty(r, [
      { bad: -1, claim: claim(u), lines: [A, B, C], says: [['end', 0], ['end', 0], ['limit', val(u)]] },
      { bad: 0, claim: claim(add(u, w)), lines: [`The intervals grow, and all together they cover every $x$ with $${a} < x \\le ${b}$, as the right end tends to ${b}.`, `For growing events the probabilities converge, so the limit is $P(${a} < X \\le ${b})$.`, `The lump at ${b} gives $${T(w)}$ and the rest $${T(u)}$, together $${T(add(u, w))}$.`], says: [['end', 1], ['end', 1], ['limit', val(add(u, w))]], why: 'Each interval stops short of the right end, so this point is in none.' },
      { bad: 2, claim: claim(Q(b - a, L)), lines: [A, B, `The lump at ${b} stays outside. The spread-out part gives $${T(Q(b - a, L))}$.`], says: [['end', 0], ['end', 0], ['limit', (b - a) / L]], why: 'The spread-out part is only used in a share of all cases.' },
      { bad: 2, claim: claim(Q(rest[0] * b, rest[1] * L)), lines: [A, B, `The lump at ${b} stays outside. The spread-out part gives $${T(rest)} \\cdot \\frac{${b}}{${L}} = ${T(Q(rest[0] * b, rest[1] * L))}$.`], says: [['end', 0], ['end', 0], ['limit', (val(rest) * b) / L]], why: 'The stretch from 0 to the left end belongs to none of the intervals.' },
    ], ['A limit may never be moved past a probability.', 'A single point always has probability 0, for every variable.'], { data: { w: val(w), L, a, b, c, e } });
  } },
  // ---------- Chapter 37
  'lebesgue-integral': { 1: (r) => {
    const half = r() < 0.4, c = int(r, 2, 9), k = int(r, 1, 9), m = int(r, 2, 30), e = int(r, 1, 9);
    const on = [
      [`${c} at the rational numbers, ${c + k} at all others`, [1, 0], 'It jumps at every point. But the rationals have measure 0, so for Lebesgue it is a constant.', ['everywhere']],
      [`$\\frac{${c}}{q}$ at each fraction $\\frac{p}{q}$ in lowest terms, 0 at all other numbers`, [1, 1], 'It jumps only at the rationals, a set of measure 0.', ['rationals']],
      [`${c} on the Cantor set, ${c + k} elsewhere`, [1, 1], 'It jumps only at points of the Cantor set, and this has measure 0.', ['cantor', 0]],
      [`${c} on a Cantor-like set of length ${tidy(e / 10)}, ${c + k} elsewhere`, [1, 0], 'It jumps at every point of this set, and its length is not 0.', ['cantor', e / 10]],
      [`a staircase with ${m} jumps`, [1, 1], 'Only a few points are jumps.', ['steps', m]],
      [`${c} at $1, \\frac12, \\frac13, \\frac14, \\dots$, and ${c + k} elsewhere`, [1, 1], 'There are endlessly many jumps, but they are countable, so they have measure 0.', ['steps', 1e6]],
    ], far = [
      [`$\\frac{\\sin ${co(c)}x}{x}$ on $(0, \\infty)$`, [0, 1], 'Plus and minus cancel in a limit of columns, but the areas without signs add up to infinity.', ['sine', c]],
      [`$e^{-${co(k)}x}$ on $(0, \\infty)$`, [1, 1], 'It is positive with a finite area.', ['decay', k]],
      [`$\\frac{1}{x}$ on $(${c}, \\infty)$`, [0, 0], 'Each doubling of the length adds the same area.', ['tail', 1, c]], [`$\\frac{1}{x^2}$ on $(${c}, \\infty)$`, [1, 1], `It is positive with the finite area $\\frac{1}{${c}}$.`, ['tail', 2, c]],
    ];
    const items = half ? shuffle(r, [far[0], ...sample(r, [...far.slice(1), on[0]], 3)]) : sample(r, on, 4), q = half || r() < 0.25 ? 0 : 1; if (!half && q === 0) return null;
    return truths(r, q ? 'All these functions live on $[0, 1]$. For which of them do the sums of ever finer columns, highest and lowest, close in on one number, so that the Riemann integral exists?' : 'Which of these functions have a finite Lebesgue integral? Without a range, take $[0, 1]$.', items.map((x) => [x[0], Boolean(x[1][q]), x[2]]), { head: 'Function', yes: 'does', no: 'does not', end: q ? 'A bounded function has a Riemann integral exactly when its jumps form a set of measure 0.' : 'Lebesgue asks that the integral of $|f|$ is finite. It doesn’t mind jumps, but it takes no part in cancelling.', data: { items: items.map((x) => [q ? 'riemann' : 'lebesgue', ...x[3]]) } });
  } },
  // ---------- Chapter 38
  'given-sigma-algebra': { 0: (r) => {
    const n = int(r, 5, 14), c = int(r, 2, n - 2), s = (f, a, b) => tot(range(a, b).map(f)), W = s((x) => x, 1, n), lo = s((x) => x, 1, c), sq = (a, b) => s((x) => x * x, a, b), low = Q(sq(1, c), lo), high = Q(sq(c + 1, n), W - lo), all = Q(sq(1, n), W);
    return claims(r, `A number $X$ from 1 to ${n} is drawn, with probability proportional to its size. $\\mathcal G$ only knows whether $X \\le ${c}$. Which statements about $E[X \\mid \\mathcal G]$ are true?`, [
      ['low', (v) => `It is $${v}$ when 1 is drawn.`, low, [Q(1), Q(c + 1, 2), all], `It is one number for the whole group from 1 to ${c}: their mean, with their own weights.`], ['high', (v) => `It is $${v}$ when ${n} is drawn.`, high, [Q(n), Q(n + c + 1, 2)], `It is one number for the whole group from ${c + 1} to ${n}.`],
      ['mean', (v) => `Its own mean is $${v}$.`, all, [Q(low[0] * high[1] + high[0] * low[1], 2 * low[1] * high[1]), Q(n + 1, 2)], 'Averaging the averages with their weights gives the mean of $X$ back.'], ['prob', (v) => `It takes its smaller value with probability $${v}$.`, Q(lo, W), [Q(c, n), Q(1, 2)], 'The weights are the numbers themselves, so small numbers come less often.'],
      ['values', (v) => `It takes $${v}$ different values.`, 2, [n, 1], 'One for each thing that $\\mathcal G$ can see.'],
    ], { data: { n, c } });
  } },
  doob: { 0: (r) => {
    const N = int(r, 5, 20), k = int(r, 2, N - 2), m = int(r, 2, 20), v = int(r, 1, 15), s = k * m + int(r, -3 * k, 3 * k), f = s + (N - k) * m, x = m + int(r, 1, 9) * pick(r, [-1, 1]); if (s === k * m || Math.abs((s * N) / k - f) < 0.5 || s < 1) return null;
    return claims(r, `$${N}$ independent values are drawn one by one, each with mean ${m} and variance ${v}. The first ${k} add up to ${s}. After each draw you forecast the total of all ${N}, by its mean given what you have seen. Which statements are true?`, [
      ['now', (z) => `Your forecast is now $${z}$.`, f, [N * m, tidy(round((s * N) / k, 2))], 'What has been seen is fixed. The rest keep their mean, whatever came before.'],
      ['move', (z) => `If the next value is ${x}, your forecast changes by $${z}$.`, x - m, [x, 0], `You had already counted ${m} for it, so only the surprise moves the forecast.`],
      ['next', (z) => `On average, your next forecast will be $${z}$.`, f, [N * m, f + m], 'A forecast that could be expected to rise should rise at once. So forecasts are a martingale.'],
      ['left', (z) => `Given what you have seen, the total has variance $${z}$.`, (N - k) * v, [N * v, k * v], 'Only the values still to come are uncertain.'],
      ['last', (z) => `Before the first draw, your forecast was $${z}$.`, N * m, [f, 0], 'With nothing seen, it is the plain mean of the total.'],
    ], { data: { N, k, m, v, s, x } });
  } },
  'best-allowed-guess': { 2: (r) => {
    const h = int(r, 5, 60), d = int(r, 3, 40), g = h + d, y = g + int(r, 2, 40), m = int(r, 1, 30) * pick(r, [-1, 1]), [A, B] = sample(r, ['Ann', 'Ben', 'Cy', 'Dee', 'Eli', 'Fay', 'Gil', 'Ivy'], 2);
    return proof(`$Y$ has mean ${m} and variance ${y}. ${B} knows all that ${A} knows, and more. $H$ and $G$ are the means of $Y$ given what ${A} and ${B} know, with variances ${h} and ${g}. Then $E[(G - H)^2] = ${d}$.`, [
      `${A} knows less, so averaging ${B}’s guess over what ${A} can’t see gives ${A}’s guess: $E[G \\mid \\mathcal F] = H$, where $\\mathcal F$ is all that ${A} knows.`,
      `So $G - H$ has mean 0 given ${A}’s knowledge.`,
      `$H$ is known to ${A}, so it can be taken out: $E[(G - H)H] = 0$. The two are uncorrelated.`,
      'So in $G = H + (G - H)$ the variances add: $\\operatorname{Var}(G) = \\operatorname{Var}(H) + E[(G - H)^2]$.',
      `This gives $E[(G - H)^2] = ${g} - ${h} = ${d}$.`,
    ], ['It is Pythagoras: the step from one guess to the better one stands at a right angle to the first guess.', `The variance ${y} of $Y$ is not needed. It only limits how far guesses can go.`], { data: { h, g, d, y } });
  }, 4: (r) => {
    const e = cent(r, 1, 60), [V, W] = pick(r, [['V', 'W'], ['U', 'V'], ['G', 'H'], ['S', 'T'], ['Z', 'W']]), A = pick(r, ['A', 'B', 'C', 'D']), Y = pick(r, ['X', 'Y']);
    return proof(`$${V}$ and $${W}$ use only the knowledge $\\mathcal G$, and over every event of $\\mathcal G$ each has the same mean as $${Y}$. Then $${V}$ exceeds $${W}$ by ${e} or more only with probability 0.`, [
      `Let $${A}$ be the event $${V} - ${W} \\ge ${e}$. Both use only $\\mathcal G$, so $${A}$ is an event of $\\mathcal G$.`,
      `So both tests apply to it: $E[${V}\\mathbf 1_${A}] = E[${Y}\\mathbf 1_${A}] = E[${W}\\mathbf 1_${A}]$.`,
      `Subtract: $E[(${V} - ${W})\\mathbf 1_${A}] = 0$.`,
      `But on $${A}$ the difference is at least ${e}, so this mean is at least $${e} \\cdot P(${A})$.`,
      `So $${e} \\cdot P(${A}) \\le 0$, and $P(${A}) = 0$.`,
    ], [`The trick is to test the two guesses on the very event where they differ.`, `This works for every gap, however small, and also the other way round. So $${V} = ${W}$ except with probability 0.`], { needs: [[], [0], [1], [0], [2, 3]], data: { e } });
  } },
  // ---------- Chapter 39
  'sum-identities': { 1: (r) => {
    const a = int(r, 3, 12), b = int(r, 3, 12), k = int(r, 2, Math.min(5, a, b)), V = choose(a + b, k), [A, B] = pick(r, [['women', 'men'], ['pianists', 'singers'], ['red balls', 'blue balls'], ['teachers', 'pupils'], ['cats', 'dogs']]);
    return proof(`$\\displaystyle\\sum_{j=0}^{${k}} \\binom{${a}}{j}\\binom{${b}}{${k} - j} = ${V}$.`, [
      `Count the ways to choose ${k} from ${a} ${A} and ${b} ${B}, in two ways.`,
      `Choose from all ${a + b} at once: there are $\\binom{${a + b}}{${k}} = ${V}$ ways.`,
      `Or fix the number $j$ of ${A} first. Then there are $\\binom{${a}}{j}$ ways for them, and for each $\\binom{${b}}{${k} - j}$ ways for the ${B}.`,
      `Every choice has exactly one $j$, so adding over $j$ from 0 to ${k} counts each choice once.`,
      `Both counts are of the same thing, so the sum is ${V}.`,
    ], ['No algebra is needed. One collection is counted twice.', 'The sum sorts the choices into groups, and no choice is in two groups.'], { needs: [[], [0], [0], [2], [1, 3]], data: { a, b, k } });
  } },
  'bending-sums': { 2: (r) => {
    const n = int(r, 5, 40), c = int(r, 1, 6), d = int(r, 1, 9), S = (n * (n + 1) * (n + 2)) / 6, t = (n * (n + 1)) / 2, S2 = ((n - 1) * n * (n + 1)) / 6, claim = (x) => `$\\displaystyle\\sum_{i=1}^{${n}} \\sum_{j=1}^{i} (${co(c)}j + ${d}) = ${x}$`, A = `Swap the order: for a fixed $j$, the row $i$ goes from $j$ to ${n}. So $j$ comes up $${n + 1} - j$ times.`, B = (x) => `So all the $j$ add up to $\\sum_{j=1}^{${n}} j(${n + 1} - j) = ${x}$.`, C = `There are $1 + 2 + \\dots + ${n} = ${t}$ pairs $(i, j)$ in all.`, D = (x, y) => `Together $${c} \\cdot ${x} + ${d} \\cdot ${y} = ${c * x + d * y}$.`;
    return faulty(r, [
      { bad: -1, claim: claim(c * S + d * t), lines: [A, B(S), C, D(S, t)], says: [['ones', n], ['js', S], ['pairs', t], ['all', c * S + d * t]] },
      { bad: 0, claim: claim(c * S2 + d * t), lines: [`Swap the order: for a fixed $j$, the row $i$ goes from $j$ to ${n}. So $j$ comes up $${n} - j$ times.`, `So all the $j$ add up to $\\sum_{j=1}^{${n}} j(${n} - j) = ${S2}$.`, C, D(S2, t)], says: [['ones', n - 1], ['js', S2], ['pairs', t], ['all', c * S2 + d * t]], why: 'From one number to another, both ends count.' },
      { bad: 2, claim: claim(c * S + d * n * n), lines: [A, B(S), `Both $i$ and $j$ go up to ${n}, so there are $${n}^2 = ${n * n}$ pairs $(i, j)$.`, D(S, n * n)], says: [['ones', n], ['js', S], ['pairs', n * n], ['all', c * S + d * n * n]], why: 'The pairs fill only a triangle, since the second never exceeds the first.' },
      { bad: 2, claim: claim(c * S + d * n), lines: [A, B(S), `The number ${d} doesn’t depend on $j$, so it comes up once for each $i$, ${n} times.`, D(S, n)], says: [['ones', n], ['js', S], ['pairs', n], ['all', c * S + d * n]], why: 'A constant inside a sum is added once for every single term.' },
    ], ['The order of two sums may be swapped only if all terms are equal.', 'A double sum has no value until the order is given.'], { data: { n, c, d } });
  } },
};
