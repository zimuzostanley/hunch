// Probability from the ground up: chapters 1 to 40. Conventions, always repeated in the question where they matter:
// a geometric variable counts trials (1, 2, 3, ...), N(m, v) takes the variance, exponential and gamma take rates.
import { int, pick, nonzero, choose, fact, gcd, lcm, mod, shuffle, sample, round, frac, texMatrix, choices } from './kit.js';

// ---------- Exact fractions, as [top, bottom] in lowest terms.
const Q = (n, d = 1) => { const g = (gcd(n, d) || 1) * (d < 0 ? -1 : 1); return [n / g, d / g]; };
const q = (x) => (Array.isArray(x) ? x : Q(x));
const add = (...xs) => xs.map(q).reduce(([a, b], [c, d]) => Q(a * d + b * c, b * d));
const mul = (...xs) => xs.map(q).reduce(([a, b], [c, d]) => Q(a * c, b * d));
const sub = (x, y) => add(x, mul(-1, y));
const div = (x, y) => mul(x, [q(y)[1], q(y)[0]]);
const pow = (x, n) => (n < 0 ? div(1, pow(x, -n)) : Q(q(x)[0] ** n, q(x)[1] ** n));
const sum = (xs) => (xs.length ? add(...xs) : [0, 1]);
const val = (x) => q(x)[0] / q(x)[1];
const T = (x) => frac(...q(x));
const range = (a, b) => Array.from({ length: Math.max(0, b - a + 1) }, (_, i) => a + i);

// ---------- Shapes of answer. Each may return null, and then the maker is called again.
const tidy = (x) => Math.round(x * 1e9) / 1e9 || 0;
const num = (ask, answer, steps, more = {}) => ({ kind: 'num', ask, answer: tidy(answer), steps, ...more });
/** A decimal answer: says how many places it wants, and allows for hand rounding. */
const dp = (ask, x, d, steps, more = {}) => num(`${ask} Give ${d} decimal place${d > 1 ? 's' : ''}.`, x, steps, { near: 1.5 * 10 ** -d, ...more });
const nums = (ask, fields, steps, more = {}) => ({ kind: 'nums', ask, fields: fields.map(([label, a, near]) => ({ label, answer: tidy(a), ...(near ? { near } : {}) })), steps, ...more });
/** A fraction, typed as top and bottom. A whole number is asked for plainly. */
const exact = (ask, x, steps, more = {}, big = 9999) => { const [n, d] = q(x); if (d > big || Math.abs(n) > 10 * big) return null; return d === 1 ? num(ask, n, steps, more) : nums(`${ask} Give a fraction in lowest terms.`, [['Numerator', n], ['Denominator', d]], steps, more); };
const fraction = (ask, x, steps, more, big) => (q(x)[1] === 1 ? null : exact(ask, x, steps, more, big));
const choice = (r, ask, right, wrongs, steps, more = {}) => { const c = choices(r, right, wrongs); return c && { kind: 'pick', ask, ...c, steps, ...more }; };
/** A proof with at most one planted fault. fault = { at, lines: replacement lines from `at` on, why }; decoys are false of every version. */
function flawed(r, { ask = 'Find the first line that does not follow, or say the proof is sound.', claim, lines, faults, decoys, steps, data }) {
  const f = r() < 0.2 ? null : pick(r, faults), shown = f ? [...lines.slice(0, f.at), ...f.lines, ...lines.slice(f.at + f.lines.length)] : lines;
  const because = shuffle(r, f ? [f.why, ...sample(r, decoys, 2)] : sample(r, decoys, 3));
  return { kind: 'flaw', ask, claim, lines: shown, bad: f ? f.at : -1, because, right: f ? because.indexOf(f.why) : -1, steps: f ? [`Line ${f.at + 1} is the first to fail.`, f.why, ...(f.fix ? [f.fix] : [])] : ['Every line follows from the ones before it.', ...steps], data: { ...data, fault: f ? faults.indexOf(f) : -1 } };
}

// ---------- The normal curve, for tables printed in the question.
const erf = (x) => { let t = x, s = x; for (let n = 1; n < 200 && Math.abs(t) > 1e-17; n++) { t *= (-x * x) / n; s += t / (2 * n + 1); } return (2 / Math.sqrt(Math.PI)) * s; };
const Phi = (z) => Math.round(((1 + erf(z / Math.SQRT2)) / 2) * 1e4) / 1e4;
/** A table of Phi at the z needed and a few others. */
const phiTable = (r, need) => { const z = new Set(need.map((x) => round(Math.abs(x), 2))); while (z.size < need.length + 3) { const x = round(int(r, 2, 26) / 10, 1); if (Phi(x) < 0.9999) z.add(x); } return { table: { head: ['$z$', '$\\Phi(z)$'], rows: [...z].sort((a, b) => a - b).map((x) => [x.toFixed(2), Phi(x).toFixed(4)]) } }; };
const upper = (z) => (z >= 0 ? 1 - Phi(z) : Phi(-z));

const chance = (r, bottoms = [3, 4, 5, 6, 8, 10]) => { const b = pick(r, bottoms); return Q(int(r, 1, b - 1), b); };
/** n positive whole numbers adding up to total. */
const split = (r, total, n) => { const cuts = sample(r, range(1, total - 1), n - 1).sort((a, b) => a - b); return [...cuts, total].map((c, i) => c - (i ? cuts[i - 1] : 0)); };
/** One of several makers, chosen with these weights. */
const weighted = (r, w, makers) => { let x = r() * w.reduce((a, b) => a + b); return makers[w.findIndex((k) => (x -= k) < 0)](); };
/** A coefficient: 1 and -1 lose their digit. */
const co = (k) => (k === 1 ? '' : k === -1 ? '-' : k);
const par = (k) => (k < 0 ? `(${k})` : `${k}`);
/** 25/62, or 16/18 = 8/9 when it cancels. */
const red = (a, b) => (gcd(a, b) > 1 ? `\\frac{${a}}{${b}} = ${T(Q(a, b))}` : T(Q(a, b)));
const row = (n, x = 'X', join = ', ') => (n < 4 ? range(1, n).map((i) => `${x}_${i}`).join(join) : `${x}_1${join}\\dots${join}${x}_{${n}}`);
const times = (n) => ['', 'once', 'twice', 'three times'][n];
const plural = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;
const cent = (x) => String(round(x / 100, 2));
const list = (xs) => (xs.length < 2 ? xs.join('') : `${xs.slice(0, -1).join(', ')} and ${xs.at(-1)}`);

// ---------- Two dice with a and b faces, and things that can happen to them.
const dicePred = (r, a, b) => pick(r, [
  () => { const k = int(r, 4, a + b - 2); return [`the sum is at least ${k}`, (x, y) => x + y >= k, ['s', k]]; },
  () => { const k = int(r, 4, a + b - 2); return [`the sum is exactly ${k}`, (x, y) => x + y === k, ['e', k]]; },
  () => { const k = int(r, 2, Math.min(a, b)); return [`the larger number is ${k}`, (x, y) => Math.max(x, y) === k, ['M', k]]; },
  () => { const k = int(r, 2, Math.min(a, b) - 1); return [`the smaller number is ${k}`, (x, y) => Math.min(x, y) === k, ['m', k]]; },
  () => { const k = int(r, 1, 3); return [`the numbers differ by exactly ${k}`, (x, y) => Math.abs(x - y) === k, ['d', k]]; },
  () => { const k = pick(r, [3, 4, 5, 6]); return [`the product is a multiple of ${k}`, (x, y) => (x * y) % k === 0, ['p', k]]; },
  () => { const k = int(r, 2, Math.min(a, b)); return [`at least one number is ${k}`, (x, y) => x === k || y === k, ['o', k]]; },
])();
const countDice = (a, b, f) => { let n = 0; for (let x = 1; x <= a; x++) for (let y = 1; y <= b; y++) if (f(x, y)) n++; return n; };

const atLeastOne = [
  [1200, 50, (r) => {
    const s = pick(r, [6, 8, 10, 12]), m = int(r, Math.ceil(s / 2) + 1, s), k = int(r, 2, 3), w = int(r, 3, 12), g = int(r, 1, w - 1), miss = mul(pow(Q(m - 1, s), k), Q(w - g, w));
    return fraction(`You roll a fair die with faces 1 to ${s} ${times(k)}, then spin a fair wheel with ${w} equal sectors, ${g} of them green, once. What is the probability that you see at least one roll of ${m} or more, or a green sector?`, sub(1, miss), [
      'Turn it round: find the chance that nothing happens at all.', `One roll misses with probability $${T(Q(m - 1, s))}$ and the wheel with $${T(Q(w - g, w))}$.`, `All miss: $\\left(${T(Q(m - 1, s))}\\right)^{${k}} \\times ${T(Q(w - g, w))} = ${T(miss)}$`, `At least one: $1 - ${T(miss)} = ${T(sub(1, miss))}$`]);
  }],
  [1500, 75, (r) => {
    const b = int(r, 5, 60), a = int(r, 1, Math.max(1, Math.floor(b / 3))), t = pick(r, [50, 60, 70, 75, 80, 90, 95, 99]), p = Q(a, b), x = Math.log(1 - t / 100) / Math.log(1 - a / b), n = Math.floor(x) + 1; if (gcd(a, b) > 1 || Math.abs(x - Math.round(x)) < 0.01 || n > 60 || n < 3) return null;
    return num(`Each independent try succeeds with probability $${T(p)}$. What is the smallest number of tries for which the chance of at least one success is above ${cent(t)}?`, n, [
      `No success in $n$ tries has probability $\\left(${T(sub(1, p))}\\right)^n$.`, `We need that below ${cent(100 - t)}.`, `$n > \\dfrac{\\ln ${cent(100 - t)}}{\\ln(${T(sub(1, p))})} \\approx ${x.toFixed(2)}$, so $n = ${n}$`]);
  }],
];
const winChance = (a, b, p) => sum(range(a, a + b - 1).map((k) => mul(choose(a + b - 1, k), pow(p, k), pow(sub(1, p), a + b - 1 - k))));
const points = [
  [1400, 70, (r) => {
    const N = int(r, 3, 9), a = int(r, 1, 4), b = int(r, 1, 4); if (a === b || a > N || b > N) return null; const m = a + b - 1, w = winChance(a, b, [1, 2]), pot = 2 ** m * int(r, 2, 40); if (pot > 2000) return null;
    return num(`Two equal players play rounds until one has won ${N}. Play stops with the first on ${plural(N - a, 'win')} and the second on ${plural(N - b, 'win')}. The pot is £${pot}. What is the first player's fair share, in pounds?`, pot * val(w), [
      `The first needs ${a} more, the second ${b} more, so ${plural(m, 'more round')} always settle it.`, `Play all ${m} regardless: the first wins the pot when they take at least ${a} of them.`, `That happens in ${val(mul(w, 2 ** m))} of the ${2 ** m} equally likely sequences.`, `Share: $${T(w)} \\times ${pot} = ${pot * val(w)}$`], { data: { a, b } });
  }],
  [1700, 100, (r) => {
    const N = int(r, 3, 10), a = int(r, 1, 4), b = int(r, 1, 4), p = chance(r, [3, 4, 5, 6, 7]); if (a > N || b > N || val(p) === 0.5 || a + b < 3 || a + b > 6) return null; const w = winChance(a, b, p), m = a + b - 1;
    return fraction(`A match goes to the first player to win ${N} rounds. Player A wins each round with probability $${T(p)}$, independently. A has ${plural(N - a, 'win')} and B has ${plural(N - b, 'win')}. What is the probability that A wins the match?`, w, [
      `A needs ${a} more and B needs ${b} more, so imagine ${plural(m, 'more round')} played in full.`, `A wins the match exactly when A takes at least ${a} of those ${m}.`, `$\\sum_{k=${a}}^{${m}} \\binom{${m}}{k} \\left(${T(p)}\\right)^k \\left(${T(sub(1, p))}\\right)^{${m}-k} = ${T(w)}$`], { data: { a, b, p: val(p) } });
  }],
];
const dutch = [
  [1250, 45, (r) => {
    const k = int(r, 3, 5), S = pick(r, [10, 20, 50, 100]), gap = pick(r, [-1, 1]) * int(r, 1, Math.max(2, S / 10)), cut = split(r, S + gap, k); if (new Set(cut).size < 2) return null;
    return num(`Exactly one of ${k} outcomes will happen. A bookmaker prices a ticket on each, paying £${S} if that outcome happens, at ${list(cut.map((c) => `£${c}`))}. He will buy or sell at these prices. Trading one ticket of each kind, what profit in pounds can you lock in?`, Math.abs(gap), [
      `One full set always pays exactly £${S}.`, `The prices add to £${S + gap}.`, gap > 0 ? `Sell a full set: take £${S + gap} and pay out £${S}, a sure £${gap}.` : `Buy a full set: pay £${S + gap} and collect £${S}, a sure £${-gap}.`]);
  }],
  [1650, 90, (r) => {
    const a = int(r, 20, 70), b = int(r, 20, 70), i = int(r, 5, Math.min(a, b) - 5), g = pick(r, [-1, 1]) * int(r, 2, 14), u = a + b - i - g; if (u <= Math.max(a, b) + 1 || u > 98 || a + b - i > 98) return null;
    return num(`Four tickets each pay £100 if their event happens: A at £${a}, B at £${b}, "A and B" at £${i}, "A or B" at £${u}. The dealer will buy or sell one of each at these prices. What is the largest profit in pounds that you can guarantee?`, Math.abs(g), [
      'Whatever happens, tickets on A and B together pay the same as tickets on "A and B" and "A or B" together.', `So the two pairs should cost the same: £${a + b} against £${u + i}.`, `Buy the cheaper pair and sell the dearer one: a sure £${Math.abs(g)}.`]);
  }],
];

const LET = ['A', 'B', 'C', 'D', 'E', 'G', 'H', 'K', 'M', 'N', 'P', 'R', 'S', 'T', 'X'];
const letters = (r, sizes) => { const names = sample(r, LET, sizes.length).sort(); return [names, names.flatMap((n, i) => Array(sizes[i]).fill(n))]; };
const arrangements = [
  [1250, 45, (r) => {
    const sizes = Array.from({ length: int(r, 3, 5) }, () => int(r, 1, 3)), n = sizes.reduce((a, b) => a + b, 0); if (n < 6 || n > 8 || !sizes.some((s) => s > 1)) return null; const [, all] = letters(r, sizes), ans = fact(n) / sizes.reduce((a, s) => a * fact(s), 1);
    return num(`How many different strings can be made using all of the letters ${list(all)}?`, ans, [`${n} letters in a row, as if all different: $${n}! = ${fact(n)}$`, `Swapping equal letters changes nothing, so divide by ${sizes.filter((s) => s > 1).map((s) => `$${s}!$`).join(' and ')}.`, `$${fact(n)} \\div ${fact(n) / ans} = ${ans}$`]);
  }],
  [1650, 90, (r) => {
    const k = int(r, 2, 4), rest = Array.from({ length: int(r, 2, 4) }, () => int(r, 1, 3)), m = rest.reduce((a, b) => a + b, 0); if (m < 4 || m > 7 || m + 1 < k) return null; const [names, all] = letters(r, [k, ...rest]), base = fact(m) / rest.reduce((a, s) => a * fact(s), 1), ans = base * choose(m + 1, k); if (ans > 60000) return null;
    return num(`How many strings use all of the letters ${list(all)}, with no two ${names[0]}s next to each other?`, ans, [`Set the ${k} ${names[0]}s aside. The other ${m} letters make ${base} strings.`, `They leave ${m + 1} gaps, counting both ends. Each gap can hold at most one ${names[0]}.`, `$\\binom{${m + 1}}{${k}} = ${choose(m + 1, k)}$ ways to choose the gaps, so $${base} \\times ${choose(m + 1, k)} = ${ans}$`]);
  }],
];
const starsBars = [
  [1350, 60, (r) => {
    const n = int(r, 3, 5), low = Array.from({ length: n }, () => (r() < 0.5 ? 0 : int(r, 1, 4))), k = int(r, 8, 20), left = k - low.reduce((a, b) => a + b, 0); if (left < 3 || !low.some(Boolean) || !low.includes(0)) return null; const ans = choose(left + n - 1, n - 1);
    return num(`How many whole-number solutions does $${range(1, n).map((i) => `x_{${i}}`).join(' + ')} = ${k}$ have with ${list(low.map((l, i) => `$x_{${i + 1}} \\ge ${l}$`))}?`, ans, [`Hand out the minimums first. That uses ${k - left} and leaves ${left}.`, `Share ${left} freely among ${n}: ${left} stars and ${n - 1} bars.`, `$\\binom{${left + n - 1}}{${n - 1}} = ${ans}$`]);
  }],
  [1850, 130, (r) => {
    const n = int(r, 3, 4), cap = int(r, 4, 9), k = int(r, cap + 3, n * cap - 2), what = pick(r, ['sweets', 'coins', 'stamps', 'tokens', 'marbles', 'badges']), who = pick(r, ['children', 'boxes', 'teams', 'classes', 'shelves']); let ans = 0; const parts = []; for (let j = 0; j <= n; j++) { const l = k - j * (cap + 1); if (l < 0) break; const c = choose(n, j) * choose(l + n - 1, n - 1); ans += (j % 2 ? -1 : 1) * c; parts.push(c); }
    if (ans < 5) return null;
    return num(`In how many ways can ${k} identical ${what} be shared among ${n} different ${who} so that none gets more than ${cap}? Some may get none.`, ans, [`With no upper limit there are $\\binom{${k + n - 1}}{${n - 1}} = ${parts[0]}$ ways.`, `To break the limit in one place, give it ${cap + 1} first and share out the rest.`, `Inclusion and exclusion over how many break it: $${parts.map((p, i) => `${i ? (i % 2 ? '- ' : '+ ') : ''}${p}`).join(' ')} = ${ans}$`]);
  }],
];
const committees = [
  [1350, 60, (r) => {
    const a = int(r, 4, 12), b = int(r, 4, 12), k = int(r, 4, 6), lo = int(r, 1, 2), least = int(r, 1, 2), hi = k - least; if (lo >= hi || hi - lo > 3) return null; const ways = range(lo, hi).filter((i) => i <= a && k - i <= b), ans = ways.reduce((s, i) => s + choose(a, i) * choose(b, k - i), 0), [x, y] = pick(r, [['doctor', 'nurse'], ['pianist', 'singer'], ['teacher', 'parent'], ['pilot', 'engineer']]);
    return num(`A team of ${k} is chosen from ${a} ${x}s and ${b} ${y}s. It must have at least ${plural(lo, x)} and at least ${plural(least, y)}. How many teams are possible?`, ans, [`Split by the number of ${x}s, from ${lo} to ${hi}.`, ways.map((i) => `$\\binom{${a}}{${i}}\\binom{${b}}{${k - i}} = ${choose(a, i) * choose(b, k - i)}$`).join(', '), `Total: ${ans}`]);
  }],
  [1700, 110, (r) => {
    const g = [int(r, 2, 9), int(r, 2, 9), int(r, 2, 9)], n = g[0] + g[1] + g[2], k = int(r, 3, 5); if (n < k + 3) return null; const one = g.map((x) => choose(n - x, k)), two = g.map((x) => choose(x, k)), all = choose(n, k), bad = one.reduce((a, b) => a + b) - two.reduce((a, b) => a + b), ans = all - bad; if (ans <= 0) return null;
    return exact(`A bag holds ${g[0]} red, ${g[1]} blue and ${g[2]} green balls. You draw ${k} at once, at random. What is the probability that all three colours appear?`, Q(ans, all), [`There are $\\binom{${n}}{${k}} = ${all}$ equally likely draws.`, `Draws missing a colour: ${one.join(' + ')} for red, blue, green in turn.`, `Draws with one colour only were taken off twice, so put back ${two.join(' + ')}.`, `All three: $${all} - ${bad} = ${ans}$, so $${T(Q(ans, all))}$`]);
  }],
];
const incExc = [
  [1400, 60, (r) => {
    const g = int(r, 2, 5), a = g * int(r, 2, 6), b = g * int(r, 2, 7), N = 20 * int(r, 15, 100), l = lcm(a, b); if (a >= b || !(b % a)) return null; const A = Math.floor(N / a), B = Math.floor(N / b), C = Math.floor(N / l);
    return num(`How many whole numbers from 1 to ${N} are multiples of ${a} or of ${b} (or both)?`, A + B - C, [`Multiples of ${a}: ${A}. Multiples of ${b}: ${B}.`, `Both means a multiple of the lowest common multiple, ${l}, not of ${a * b}: ${C}.`, `$${A} + ${B} - ${C} = ${A + B - C}$`]);
  }],
  [1800, 130, (r) => {
    const s = sample(r, [2, 3, 4, 5, 6, 7, 9, 10, 12, 15], 3).sort((x, y) => x - y), N = 10 * int(r, 20, 100), f = (...x) => Math.floor(N / x.reduce(lcm)), [a, b, c] = s; if (!(b % a) || !(c % a) || !(c % b)) return null;
    const s1 = f(a) + f(b) + f(c), s2 = f(a, b) + f(a, c) + f(b, c), s3 = f(a, b, c), one = r() < 0.6, ans = one ? s1 - 2 * s2 + 3 * s3 : N - s1 + s2 - s3;
    return num(`How many whole numbers from 1 to ${N} are multiples of ${one ? 'exactly one' : 'none'} of ${a}, ${b} and ${c}?`, ans, [`Singles: $${f(a)} + ${f(b)} + ${f(c)} = ${s1}$`, `Pairs, using lowest common multiples ${lcm(a, b)}, ${lcm(a, c)}, ${lcm(b, c)}: $${f(a, b)} + ${f(a, c)} + ${f(b, c)} = ${s2}$`, `All three, multiples of ${[a, b, c].reduce(lcm)}: ${s3}`, one ? `Exactly one: $S_1 - 2S_2 + 3S_3 = ${s1} - ${2 * s2} + ${3 * s3} = ${ans}$` : `None: $${N} - ${s1} + ${s2} - ${s3} = ${ans}$`]);
  }],
];

const venn = [
  [1250, 45, (r) => {
    const [x, y, z, w] = split(r, 100, 4), [ev, ans, how] = pick(r, [['exactly one of A and B happens', x + z, `$P(A \\cup B) - P(A \\cap B)$`], ['A happens but B does not', x, '$P(A) - P(A \\cap B)$'], ['at least one of A and B fails to happen', 100 - y, '$1 - P(A \\cap B)$'], ['B happens or A does not (or both)', 100 - x, '$1 - P(A \\cap B^c)$']]);
    return num(`$P(A) = ${cent(x + y)}$, $P(B) = ${cent(y + z)}$ and $P(\\text{neither}) = ${cent(w)}$. What is the probability that ${ev}?`, ans / 100, [`$P(A \\cup B) = 1 - ${cent(w)} = ${cent(100 - w)}$`, `$P(A \\cap B) = ${cent(x + y)} + ${cent(y + z)} - ${cent(100 - w)} = ${cent(y)}$`, `The event is ${how} $= ${cent(ans)}$`], { data: { atoms: [x, y, z, w] } });
  }],
  [1650, 95, (r) => {
    const v = split(r, 100, 8), [a, b, c, ab, ac, bc, abc, none] = v, A = a + ab + ac + abc, B = b + ab + bc + abc, C = c + ac + bc + abc, s1 = A + B + C, s2 = ab + ac + bc + 3 * abc, k = int(r, 1, 3), ans = [0, a + b + c, ab + ac + bc, abc][k]; if (none < 3) return null;
    return num(`In a survey, ${A}% read paper A, ${B}% paper B and ${C}% paper C. ${ab + abc}% read A and B, ${ac + abc}% read A and C, ${bc + abc}% read B and C, and ${none}% read none of them. What percentage read exactly ${['', 'one', 'two', 'three'][k]} of the papers?`, ans, [`At least one: $100 - ${none} = ${100 - none}$`, `$${100 - none} = ${s1} - ${s2} + P(\\text{all three})$, so all three is ${abc}.`, k === 3 ? `Exactly three is just that: ${abc}` : k === 2 ? `Each pair counts the triple readers too: $${s2} - 3 \\times ${abc} = ${ans}$` : `$S_1 - 2S_2 + 3S_3 = ${s1} - ${2 * s2} + ${3 * abc} = ${ans}$`], { unit: '%', data: { v, k } });
  }],
];
const bounds = [
  [1400, 55, (r) => {
    const a = int(r, 8, 95), b = int(r, 8, 95); if (a === b) return null; const lo = Math.max(0, a + b - 100), hi = Math.min(a, b), or = r() < 0.4;
    return nums(`All you know is $P(A) = ${cent(a)}$ and $P(B) = ${cent(b)}$. What are the smallest and largest values that $P(A ${or ? '\\cup' : '\\cap'} B)$ could take?`, or ? [['Smallest', Math.max(a, b) / 100], ['Largest', Math.min(100, a + b) / 100]] : [['Smallest', lo / 100], ['Largest', hi / 100]], [
      `$P(A \\cap B) = P(A) + P(B) - P(A \\cup B)$, and the union is at most 1.`, `So the overlap is at least $${cent(a)} + ${cent(b)} - 1$ or 0, whichever is larger: ${cent(lo)}.`, `It is at most the smaller event, ${cent(hi)}, when one sits inside the other.`, ...(or ? [`The union is ${cent(a + b)} less the overlap: from ${cent(a + b - hi)} to ${cent(a + b - lo)}.`] : [])]);
  }],
  [1750, 100, (r) => {
    const a = int(r, 25, 90), b = int(r, 25, 90), c = int(r, 25, 90), i = int(r, Math.max(1, a + b - 100), Math.min(a, b)); const all = r() < 0.5, u = a + b - i; if (i < 5) return null;
    const lo = all ? Math.max(0, i + c - 100) : Math.max(u, c), hi = all ? Math.min(i, c) : Math.min(100, u + c);
    return nums(`$P(A) = ${cent(a)}$, $P(B) = ${cent(b)}$, $P(A \\cap B) = ${cent(i)}$ and $P(C) = ${cent(c)}$. Nothing else is known. What are the smallest and largest possible values of $P(A ${all ? '\\cap B \\cap' : '\\cup B \\cup'} C)$?`, [['Smallest', lo / 100], ['Largest', hi / 100]], [
      all ? `Treat $D = A \\cap B$ as one event with probability ${cent(i)}.` : `Treat $D = A \\cup B$ as one event: $P(D) = ${cent(a)} + ${cent(b)} - ${cent(i)} = ${cent(u)}$.`, all ? `Smallest overlap of D and C: $\\max(0, ${cent(i)} + ${cent(c)} - 1) = ${cent(lo)}$` : `The union is smallest when one of D and C contains the other: ${cent(lo)}`, all ? `Largest: one inside the other, ${cent(hi)}` : `It is largest when they overlap as little as possible: $\\min(1, ${cent(u)} + ${cent(c)}) = ${cent(hi)}$`]);
  }],
];
const countable = [
  [1500, 60, (r) => {
    const n = int(r, 5, 40), p = int(r, 2, 40), s = int(r, 1, p - 1), S1 = n * p, S2 = choose(n, 2) * s; if (S1 > 950 || S2 >= S1 || S1 - S2 < p) return null;
    return nums(`There are ${n} events. Each has probability ${round(p / 1000, 3)}, and each pair happens together with probability ${round(s / 1000, 3)}. Using only the first two sums of inclusion and exclusion, between what two values must the probability of at least one event lie?`, [['Lower bound', (S1 - S2) / 1000], ['Upper bound', S1 / 1000]], [
      `The union bound: add the single probabilities. $${n} \\times ${round(p / 1000, 3)} = ${round(S1 / 1000, 3)}$`, `Bonferroni: take off every pair. There are $\\binom{${n}}{2} = ${choose(n, 2)}$ pairs, worth ${round(S2 / 1000, 3)}.`, `Lower bound: $${round(S1 / 1000, 3)} - ${round(S2 / 1000, 3)} = ${round((S1 - S2) / 1000, 3)}$`]);
  }],
  [1700, 95, (r) => {
    const b = int(r, 2, 13), a = int(r, 1, b - 1), m = int(r, 2, 5), j = int(r, 1, m), past = int(r, 0, 5); if (gcd(a, b) > 1 || b ** m > 2500) return null; const x = Q(a, b), ans = div(mul(sub(1, x), pow(x, j - 1)), sub(1, pow(x, m))), first = past + j;
    return fraction(`On $\\Omega = \\{1, 2, 3, \\dots\\}$ let $P(\\{k\\}) = c\\left(${T(x)}\\right)^{k}$ for every $k$, where $c$ makes the total 1. What is the probability of the set $\\{${first}, ${first + m}, ${first + 2 * m}, \\dots\\}$, going up in steps of ${m}${past ? `, given that the outcome is above ${past}` : ''}?`, ans, [`Total: $c \\cdot \\dfrac{${T(x)}}{1 - ${T(x)}} = 1$, so $c = ${T(div(sub(1, x), x))}$.`, ...(past ? [`Given that it is above ${past}, the outcome less ${past} has the same law as before, so use the set $\\{${j}, ${j + m}, \\dots\\}$.`] : []), `By countable additivity the set has probability $c\\left(${T(x)}\\right)^{${j}}\\left(1 + s + s^2 + \\dots\\right)$ with $s = \\left(${T(x)}\\right)^{${m}} = ${T(pow(x, m))}$.`, `$= ${T(div(sub(1, x), x))} \\times ${T(pow(x, j))} \\times ${T(div(1, sub(1, pow(x, m))))} = ${T(ans)}$`], { data: { x: a / b, m, j } });
  }],
];

const conditionDice = [
  [1350, 60, (r) => {
    const a = pick(r, [4, 6, 8]), b = pick(r, [4, 6, 8]), [s, f, d1] = dicePred(r, a, b), [t, g, d2] = dicePred(r, a, b); if (d1[0] === d2[0]) return null; const B = countDice(a, b, g), I = countDice(a, b, (x, y) => f(x, y) && g(x, y)); if (!I || I === B || B < 3) return null;
    return fraction(`Two fair dice, one with ${a} faces and one with ${b}, are rolled. Given that ${t}, what is the probability that ${s}?`, Q(I, B), [`Of the ${a * b} equally likely pairs, ${B} have it that ${t}. That is the new universe.`, `Among those, ${I} also have it that ${s}.`, `$${T(Q(I, B))}$`], { data: { a, b, A: d1, B: d2 } });
  }],
  [1750, 110, (r) => {
    const p = chance(r, [2, 3, 4, 5, 6, 7, 8]), k = int(r, 2, 15), m = Q(1, k), both = mul(p, p, sub(1, pow(sub(1, m), 2))), seen = sub(1, pow(sub(1, mul(p, m)), 2)), ans = div(both, seen), [w, x] = pick(r, [['red', 'chipped'], ['gold', 'scratched'], ['white', 'cracked'], ['silver', 'dented'], ['blue', 'marked'], ['large', 'striped'], ['wooden', 'split'], ['round', 'spotted']]);
    return fraction(`Two counters are made independently. Each is ${w} with probability $${T(p)}$ and, separately, ${x} with probability $${T(m)}$. You learn only that at least one of them is both ${w} and ${x}. What is the probability that both are ${w}?`, ans, [
      `One counter is ${w} and ${x} with probability $${T(mul(p, m))}$. At least one of two: $1 - \\left(${T(sub(1, mul(p, m)))}\\right)^2 = ${T(seen)}$`, `Both ${w} with at least one ${x}: $${T(mul(p, p))} \\times \\left(1 - \\left(${T(sub(1, m))}\\right)^2\\right) = ${T(both)}$`, `Divide: $${T(ans)}$`], { data: { p: val(p), m: 1 / k } });
  }],
];
const urns = [
  [1400, 65, (r) => {
    const a = int(r, 1, 7), b = int(r, 1, 7), c = int(r, 1, 7), d = int(r, 1, 7), p = Q(a, a + b), ans = add(mul(p, Q(c + 1, c + d + 1)), mul(sub(1, p), Q(c, c + d + 1)));
    return fraction(`Bag 1 holds ${a} red and ${b} white ball${b === 1 ? '' : 's'}. Bag 2 holds ${c} red and ${d} white. A ball is moved at random from bag 1 to bag 2, unseen. Then a ball is drawn from bag 2. What is the probability that it is red?`, ans, [`A red ball was moved with probability $${T(p)}$. Then bag 2 is ${c + 1} red out of ${c + d + 1}.`, `Otherwise bag 2 is ${c} red out of ${c + d + 1}.`, `$${T(p)} \\times \\frac{${c + 1}}{${c + d + 1}} + ${T(sub(1, p))} \\times \\frac{${c}}{${c + d + 1}} = ${T(ans)}$`]);
  }],
  [1700, 110, (r) => {
    const a = int(r, 2, 6), b = int(r, 2, 6), c = int(r, 1, 6), d = int(r, 1, 6), n = a + b, w = [0, 1, 2].map((i) => Q(choose(a, i) * choose(b, 2 - i), choose(n, 2))), like = [0, 1, 2].map((i) => Q(c + i, c + d + 2)), tot = sum(w.map((x, i) => mul(x, like[i]))), i = int(r, 0, 2), ans = div(mul(w[i], like[i]), tot);
    return fraction(`Bag 1 holds ${a} red and ${b} white balls. Bag 2 holds ${c} red and ${d} white. Two balls are moved at random from bag 1 to bag 2, unseen. A ball drawn from bag 2 is then red. What is the probability that the two moved balls were ${['both white', 'one of each colour', 'both red'][i]}?`, ans, [
      `Moved reds 0, 1, 2 have probabilities $${w.map(T).join(', ')}$.`, `The chance of then drawing red is $${like.map(T).join(', ')}$.`, `Total: $P(\\text{red}) = ${T(tot)}$`, `$${T(mul(w[i], like[i]))} \\div ${T(tot)} = ${T(ans)}$`]);
  }],
];
const independence = [
  [1450, 55, (r) => {
    const a = pick(r, [10, 20, 25, 30, 40, 50, 60, 70, 75, 80]), b = int(r, 5, 95), kind = int(r, 0, 2), u = a * 100 + b * 100 - a * b; if (a === b) return null; const given = [`$P(A \\cup B) = ${round(u / 1e4, 4)}$`, `the probability that A happens and B does not is ${round((a * (100 - b)) / 1e4, 4)}`, `the probability that exactly one of them happens is ${round((a * (100 - b) + b * (100 - a)) / 1e4, 4)}`][kind]; if (kind === 2 && a === 50) return null;
    return num(`A and B are independent. $P(A) = ${cent(a)}$, and ${given}. What is $P(B)$?`, b / 100, [`Write $x = P(B)$. Independence gives $P(A \\cap B) = ${cent(a)}x$.`, [`$${cent(a)} + x - ${cent(a)}x = ${round(u / 1e4, 4)}$, so $${cent(100 - a)}x = ${round(u / 1e4 - a / 100, 4)}$`, `$${cent(a)}(1 - x) = ${round((a * (100 - b)) / 1e4, 4)}$`, `$${cent(a)}(1 - x) + ${cent(100 - a)}x = ${round((a * (100 - b) + b * (100 - a)) / 1e4, 4)}$`][kind], `$x = ${cent(b)}$`], { data: { a, kind } });
  }],
  [1750, 100, (r) => {
    const p = [int(r, 2, 8), int(r, 2, 8), int(r, 2, 8)], [a, b, c] = p, lo = Math.max(0, a * (b + c - 10), b * (a + c - 10), c * (a + b - 10)) * 10, hi = Math.min(a * b, a * c, b * c) * 10; const t = int(r, Math.ceil(lo / 10), Math.floor(hi / 10)) * 10, none = 1000 - 100 * (a + b + c) + 10 * (a * b + a * c + b * c) - t; if (none < 0 || none > 950 || t === a * b * c || t < lo || t > hi) return null;
    return num(`A, B and C are pairwise independent, with $P(A) = ${a / 10}$, $P(B) = ${b / 10}$ and $P(C) = ${c / 10}$. They are not mutually independent: $P(A \\cap B \\cap C) = ${t / 1000}$. What is the probability that none of them happens?`, none / 1000, [
      `The pairs do multiply: $${a * b / 100}$, $${a * c / 100}$ and $${b * c / 100}$.`, `At least one: $${round((a + b + c) / 10, 1)} - ${round((a * b + a * c + b * c) / 100, 2)} + ${t / 1000} = ${round(1 - none / 1000, 3)}$`, `None: $${round(none / 1000, 3)}$. Multiplying the three complements would be wrong here.`]);
  }],
];

const bayes = [
  [1350, 65, (r) => {
    const w = split(r, 20, 3).map((x) => x * 5), d = [int(r, 1, 9), int(r, 1, 9), int(r, 1, 9)], i = int(r, 0, 2), tot = w.reduce((s, x, j) => s + x * d[j], 0); if (new Set(d).size < 2) return null; const ans = Q(w[i] * d[i], tot), n = ['A', 'B', 'C'];
    return fraction(`Machines A, B and C make ${w[0]}%, ${w[1]}% and ${w[2]}% of a factory's parts. ${d[0]}%, ${d[1]}% and ${d[2]}% of what they make, in that order, is faulty. A part picked at random is faulty. What is the probability that machine ${n[i]} made it?`, ans, [
      `Picture 10000 parts. Faulty ones: ${w.map((x, j) => `${x * d[j]} from ${n[j]}`).join(', ')}.`, `That is ${tot} faulty parts in all.`, `From ${n[i]}: $\\frac{${w[i] * d[i]}}{${tot}} = ${T(ans)}$`]);
  }],
  [1700, 100, (r) => {
    const odds = int(r, 5, 200), sens = int(r, 6, 19) * 5, fp = pick(r, [2, 4, 5, 8, 10, 20]), pos = int(r, 2, 3), neg = int(r, 0, 1), up = Q(sens, fp), down = Q(100 - sens, 100 - fp), o = mul(Q(1, odds), pow(up, pos), pow(down, neg)), ans = val(div(o, add(1, o))); if (ans < 0.03 || ans > 0.97) return null;
    return dp(`One person in ${odds + 1} has a condition. A test is positive for ${sens}% of those who have it and ${fp}% of those who do not, and repeat tests are independent given the truth. Someone has ${pos} positive results${neg ? ' and 1 negative' : ''}. What is the probability that they have the condition?`, ans, 2, [
      `Prior odds are $1 : ${odds}$.`, `Each positive multiplies the odds by $${sens}/${fp} = ${round(val(up), 3)}$${neg ? `, and the negative by $${100 - sens}/${100 - fp} = ${round(val(down), 4)}$` : ''}.`, `Posterior odds: ${Number(val(o).toPrecision(4))} to 1`, `Probability: odds over odds plus one, ${ans.toFixed(3)}`], { near: 0.011 });
  }],
];
const monty = [
  [1600, 90, (r) => {
    const w = split(r, int(r, 8, 24), 3), [a, b, c] = w; if (a === b && b === c) return null; const two = r() < 0.5, ans = two ? Q(2 * b, 2 * b + a) : Q(a, 2 * b + a);
    return fraction(`A prize is behind door 1, 2 or 3, with chances in the ratio ${a} : ${b} : ${c}. You pick door 1. The host knows where it is and always opens another door with no prize, tossing a fair coin if he has a choice. He opens door 3. What is the probability that the prize is behind door ${two ? 2 : 1}?`, ans, [
      'If the prize is behind 1, he opens 3 with probability a half. If behind 2, he must open 3. If behind 3, he never does.', `Weights after seeing door 3: $${a} \\times \\frac{1}{2} = ${T(Q(a, 2))}$ for door 1 and ${b} for door 2.`, `$${T(two ? Q(b) : Q(a, 2))} \\div \\left(${b} + ${T(Q(a, 2))}\\right) = ${T(ans)}$`]);
  }],
  [2000, 150, (r) => {
    const pp = 5 * int(r, 2, 19), dd = int(r, 5, 85), p = Q(pp, 100), d = Q(dd, 100), l1 = add(mul(sub(1, d), p), mul(d, [1, 2])), l2 = add(sub(1, d), mul(d, [1, 2])), ans = div(l2, add(l1, l2)); if (pp === 50) return null;
    return dp(`A prize is behind one of three doors at random. You pick door 1. ${dd}% of the time the host forgets where it is and opens door 2 or 3 at random. Otherwise he avoids the prize, choosing door 3 in ${pp}% of cases when both are free. He opens door 3: empty. What is the probability that the prize is behind door 2?`, val(ans), 3, [
      `Prize behind 1: he opens 3 with probability $${tidy(1 - dd / 100)} \\times ${pp / 100} + ${dd / 100} \\times 0.5 = ${tidy(val(l1))}$`, `Prize behind 2: $${tidy(1 - dd / 100)} \\times 1 + ${dd / 100} \\times 0.5 = ${tidy(val(l2))}$`, 'Prize behind 3: door 3 would not have been empty, so 0.', `The priors are equal, so $\\dfrac{${tidy(val(l2))}}{${tidy(val(l1))} + ${tidy(val(l2))}} = ${val(ans).toFixed(4)}$`], { data: { p: pp / 100, d: dd / 100 } });
  }],
];
const hiddenCoin = [
  [1550, 80, (r) => {
    const n1 = int(r, 1, 9), n2 = int(r, 1, 6), p = chance(r, [3, 4, 5]), k = int(r, 1, 3), a = mul(n1, pow([1, 2], k)), b = mul(n2, pow(p, k)), ans = div(add(mul(a, [1, 2]), mul(b, p)), add(a, b)); if (val(p) === 0.5) return null;
    return fraction(`A box has ${plural(n1, 'fair coin')} and ${n2} that land${n2 === 1 ? 's' : ''} heads with probability $${T(p)}$. You take one coin at random and toss it ${k === 1 ? 'once' : k === 2 ? 'twice' : 'three times'}, getting only heads. What is the probability that the same coin lands heads on the next toss?`, ans, [
      `Weights after the heads: fair $${n1} \\times \\frac{1}{${2 ** k}} = ${T(a)}$, biased $${n2} \\times ${T(pow(p, k))} = ${T(b)}$.`, `So the coin is fair with probability $${T(div(a, add(a, b)))}$.`, `Next head: $${T(div(a, add(a, b)))} \\times \\frac12 + ${T(div(b, add(a, b)))} \\times ${T(p)} = ${T(ans)}$`]);
  }],
];

const cdf = [
  [1250, 45, (r) => {
    const xs = sample(r, range(-3, 9), 5).sort((a, b) => a - b), w = split(r, 20, 5).map((x) => x * 5), F = w.map((_, i) => w.slice(0, i + 1).reduce((a, b) => a + b)), i = int(r, 0, 2), j = int(r, i + 1, 4), lo = r() < 0.5, hi = r() < 0.5, ans = w.reduce((s, x, k) => s + ((lo ? k >= i : k > i) && (hi ? k <= j : k < j) ? x : 0), 0); if (!ans) return null;
    return num(`X takes only the values in the table, which gives its cumulative distribution function. What is $P(${xs[i]} ${lo ? '\\le' : '<'} X ${hi ? '\\le' : '<'} ${xs[j]})$?`, ans / 100, [`The jumps of $F$ are the point masses: ${xs.map((x, k) => `$P(X = ${x}) = ${cent(w[k])}$`).join(', ')}.`, `Keep the values from ${xs[i]} to ${xs[j]}, ${lo ? 'including' : 'leaving out'} ${xs[i]} and ${hi ? 'including' : 'leaving out'} ${xs[j]}.`, `Total: ${cent(ans)}`], { show: { table: { head: ['$x$', '$F(x)$'], rows: xs.map((x, k) => [x, cent(F[k])]) } } });
  }],
  [1550, 80, (r) => {
    const s = int(r, 4, 24), n = int(r, 2, 4), kind = int(r, 0, 2), say = `A number from 1 to ${s} is drawn at random ${n} times, with replacement.`;
    if (kind === 2) { const lo = int(r, 1, s - 2), hi = int(r, lo + 2, s), w = hi - lo + 1, top = w ** n - 2 * (w - 1) ** n + (w - 2) ** n; return fraction(`${say} What is the probability that the smallest is exactly ${lo} and the largest exactly ${hi}?`, Q(top, s ** n), [`All ${n} lie from ${lo} to ${hi} in $${w}^{${n}}$ of the $${s}^{${n}}$ outcomes.`, `Take off those that miss ${lo}, and those that miss ${hi}: $${w - 1}^{${n}}$ each. Those that miss both were taken off twice: add $${w - 2}^{${n}}$.`, `$${w ** n} - 2 \\times ${(w - 1) ** n} + ${(w - 2) ** n} = ${top}$, so $${T(Q(top, s ** n))}$`]); }
    const k = int(r, 2, s - 1), max = kind === 0, A = max ? k : s - k + 1, ans = sub(pow(Q(A, s), n), pow(Q(A - 1, s), n));
    return fraction(`${say} What is the probability that the ${max ? 'largest' : 'smallest'} is exactly ${k}?`, ans, [max ? `The largest is at most ${k} when every draw is, with probability $\\left(${T(Q(k, s))}\\right)^{${n}}$.` : `The smallest is at least ${k} when every draw is, with probability $\\left(${T(Q(A, s))}\\right)^{${n}}$.`, `Take off the case where it is ${max ? `at most ${k - 1}` : `at least ${k + 1}`}: $\\left(${T(Q(A - 1, s))}\\right)^{${n}}$.`, `$${T(pow(Q(A, s), n))} - ${T(pow(Q(A - 1, s), n))} = ${T(ans)}$`]);
  }],
];
const pmfOf = [
  [1400, 65, (r) => {
    const lo = -int(r, 2, 6), hi = int(r, 2, 7), c = int(r, -6, 6), sq = r() < 0.6, g = sq ? (x) => x * x + c * x : (x) => Math.abs(2 * x - c), xs = range(lo, hi), y = g(pick(r, xs)), hit = xs.filter((x) => g(x) === y); if (hit.length < 2 || (sq && !c)) return null; const w = xs.map((x) => Math.abs(x) + 1), tot = w.reduce((a, b) => a + b), ans = Q(hit.reduce((s, x) => s + Math.abs(x) + 1, 0), tot);
    const formula = sq ? `X^2 ${c < 0 ? '-' : '+'} ${Math.abs(c) === 1 ? '' : Math.abs(c)}X` : `|2X ${c < 0 ? '+' : '-'} ${Math.abs(c)}|`;
    return fraction(`X takes the whole-number values from ${lo} to ${hi}, with $P(X = x)$ proportional to $|x| + 1$. Let $Y = ${formula}$. What is $P(Y = ${y})$?`, ans, [`The weights $|x| + 1$ add to ${tot}.`, `Solve $Y = ${y}$: it happens at ${list(hit.map((x) => `$x = ${x}$`))}. Every one of them counts.`, `$\\frac{${hit.map((x) => Math.abs(x) + 1).join(' + ')}}{${tot}} = ${T(ans)}$`], { data: { lo, hi, c, sq, y } });
  }],
  [1650, 95, (r) => {
    const f = split(r, 10, 3), g = split(r, 10, 3), kind = pick(r, ['max', 'gap', 'prod']), h = { max: (x, y) => Math.max(x, y), gap: (x, y) => Math.abs(x - y), prod: (x, y) => x * y }[kind], n = int(r, 1, 3), xs = [n, n + 1, n + 2], v = h(pick(r, xs), pick(r, xs)); let t = 0; const got = []; xs.forEach((x, i) => xs.forEach((y, j) => { if (h(x, y) === v) { t += f[i] * g[j]; got.push(`$(${x}, ${y})$`); } })); if (got.length < 2) return null;
    return num(`X and Y are independent, with the distributions in the table. What is $P(${{ max: '\\max(X, Y)', gap: '|X - Y|', prod: 'XY' }[kind]} = ${v})$?`, t / 100, [`The pairs that give ${v} are ${list(got)}.`, 'Each pair has probability $P(X = x)P(Y = y)$. Add them.', `Total: ${cent(t)}`], { show: { table: { head: ['value', '$P(X)$', '$P(Y)$'], rows: xs.map((x, i) => [x, f[i] / 10, g[i] / 10]) } }, data: { kind, v } });
  }],
];

const MODELS = {
  bin: (r) => { const n = int(r, 4, 40), p = chance(r, [3, 4, 5, 6, 7, 8, 9, 10]), P = `$${T(p)}$`; return { say: pick(r, [`${n} seeds are planted. Each grows with probability ${P}, independently. X is the number that grow.`, `Each of ${n} servers fails with probability ${P} tonight, independently. X is the number that fail.`, `A guesser answers ${n} questions, each right with probability ${P}, independently. X is the number right.`]), name: `binomial with $n = ${n}$, $p = ${T(p)}$`, p, v: mul(n, p, sub(1, p)), form: '$np(1-p)$', d: { t: 'bin', n, p: val(p) } }; },
  geo: (r) => { const p = chance(r, [3, 4, 5, 6, 7, 8, 9, 10, 12]), P = `$${T(p)}$`; return { say: pick(r, [`A player keeps taking shots, each scoring with probability ${P} independently, and stops at the first score. X is the number of shots taken.`, `A key works with probability ${P} on each try, independently. X is the number of tries until it works, counting that one.`]), name: `geometric with $p = ${T(p)}$`, p, v: div(sub(1, p), mul(p, p)), form: '$(1-p)/p^2$', d: { t: 'neg', k: 1, p: val(p) } }; },
  neg: (r) => { const p = chance(r, [3, 4, 5, 6, 7, 8, 9, 10]), k = int(r, 2, 9), P = `$${T(p)}$`; return { say: pick(r, [`A sampler tests items one at a time. Each is faulty with probability ${P}, independently. It stops at faulty item number ${k}. X is the number tested.`, `A shop needs ${k} sales. Each caller buys with probability ${P}, independently. X is the number of callers up to and including the last sale needed.`, `A message has ${k} packets, sent one at a time. Each attempt gets through with probability ${P}, independently, and a lost packet is sent again. X is the total number of attempts.`]), name: `negative binomial with $r = ${k}$, $p = ${T(p)}$`, p, v: div(mul(k, sub(1, p)), mul(p, p)), form: '$r(1-p)/p^2$', d: { t: 'neg', k, p: val(p) } }; },
  hyp: (r) => { const N = int(r, 6, 24), K = int(r, 2, N - 2), n = int(r, 2, Math.min(6, N - 2)), p = Q(K, N); return { say: pick(r, [`A crate holds ${N} bulbs, ${K} of them broken. ${n} are taken out together at random. X is the number of broken ones among them.`, `${K} of the ${N} people in a club play chess. A committee of ${n} is drawn by lot. X is the number of chess players on it.`]), name: `hypergeometric with $N = ${N}$, $K = ${K}$, $n = ${n}$`, p, v: mul(n, p, sub(1, p), Q(N - n, N - 1)), form: '$np(1-p)\\frac{N-n}{N-1}$', d: { t: 'hyp', N, K, n } }; },
};
const model = [
  [1450, 65, (r) => { const m = MODELS[pick(r, ['bin', 'bin', 'neg', 'neg', 'hyp', 'hyp', 'hyp', 'geo'])](r); return exact(`${m.say} What is the variance of X?`, m.v, [`X is ${m.name}.`, `Its variance is ${m.form}.`, `$${T(m.v)}$`], { data: m.d }); }],
  [1700, 95, (r) => {
    const k = pick(r, ['bin', 'neg', 'neg', 'hyp']), m = MODELS[k](r), d = m.d; if (k === 'bin' && d.n > 7) return null; if (k === 'neg' && d.k > 3) return null; const at = k === 'neg' ? int(r, d.k + 1, d.k + 3) : int(r, 1, 3), p = m.p, s = { bin: () => mul(choose(d.n, at), pow(p, at), pow(sub(1, p), d.n - at)), neg: () => mul(choose(at - 1, d.k - 1), pow(p, d.k), pow(sub(1, p), at - d.k)), hyp: () => Q(choose(d.K, at) * choose(d.N - d.K, d.n - at), choose(d.N, d.n)) }; if (k !== 'neg' && at > d.n) return null; const ans = s[k](); if (!ans[0] || ans[1] > 3000) return null;
    return fraction(`${m.say} What is $P(X = ${at})$?`, ans, [`X is ${m.name}.`, k === 'bin' ? `$\\binom{${d.n}}{${at}}\\left(${T(p)}\\right)^{${at}}\\left(${T(sub(1, p))}\\right)^{${d.n - at}}$` : k === 'neg' ? `The last trial must be a success, so only the first ${at - 1} can be rearranged: $\\binom{${at - 1}}{${d.k - 1}}\\left(${T(p)}\\right)^{${d.k}}\\left(${T(sub(1, p))}\\right)^{${at - d.k}}$` : `$\\binom{${d.K}}{${at}}\\binom{${d.N - d.K}}{${d.n - at}} \\div \\binom{${d.N}}{${d.n}}$`, `$= ${T(ans)}$`], { data: { ...d, at } });
  }],
];
const ratios = [
  [1500, 65, (r) => {
    const n = int(r, 5, 20), k = int(r, 1, n - 1), c = int(r, 2, 6), up = r() < 0.5, ratio = up ? Q(c) : Q(1, c), ans = div(mul(ratio, k), add(n - k + 1, mul(ratio, k)));
    return fraction(`X is binomial with $n = ${n}$ trials. It is ${c} times as likely to be ${up ? k : k - 1} as to be ${up ? k - 1 : k}. What is the success probability $p$?`, ans, [`$\\dfrac{P(X = ${k})}{P(X = ${k - 1})} = \\dfrac{${n - k + 1}}{${k}} \\cdot \\dfrac{p}{1 - p}$, because most of the factorials cancel.`, `Set it to $${T(ratio)}$: $\\dfrac{p}{1-p} = ${T(div(mul(ratio, k), n - k + 1))}$`, `$p = ${T(ans)}$`], { data: { n, k, ratio: val(ratio) } });
  }],
  [1800, 100, (r) => {
    const a = int(r, 1, 9), b = int(r, 1, 9), n = int(r, 3, 6), k = int(r, 1, n - 1), p = Q(a, a + b), ans = mul(choose(n, k), pow(p, k), pow(sub(1, p), n - k)); if (a === b) return null; const [s, t] = pick(r, [['emails', 'calls'], ['cars', 'vans'], ['buses', 'trams'], ['robins', 'wrens']]);
    return fraction(`In an hour the numbers of ${s} and ${t} are independent Poisson counts with means ${a} and ${b}. In one hour there were ${n} in all. What is the probability that the number of ${s} among them was exactly ${k}?`, ans, [`Given the total, the exponentials cancel and each of the ${n} is one of the ${s} with probability $\\frac{${a}}{${a + b}}$, independently.`, `So this is binomial: $\\binom{${n}}{${k}}\\left(${T(p)}\\right)^{${k}}\\left(${T(sub(1, p))}\\right)^{${n - k}}$`, `$= ${T(ans)}$`]);
  }],
];
const poisson = [
  [1350, 55, (r) => {
    const per = pick(r, [200, 250, 300, 400, 500, 600, 800, 1000, 1500, 2000]), lam = int(r, 2, 8), k = int(r, 1, 3), n = per * lam, c = sum(range(0, k).map((i) => Q(lam ** i, fact(i)))), [thing, bad] = pick(r, [['chips', 'fails'], ['letters', 'goes astray'], ['bottles', 'leaks'], ['screws', 'is bent'], ['tickets', 'is misprinted']]);
    return exact(`One in ${per} ${thing} ${bad}, independently. In a batch of ${n}, use the Poisson approximation: the probability of at most ${k} is $c\\,e^{-${lam}}$. What is $c$?`, c, [`$\\lambda = ${n} \\times \\frac{1}{${per}} = ${lam}$`, `$c = ${range(0, k).map((i) => (i ? `\\frac{${lam}^{${i}}}{${i}!}` : '1')).join(' + ')}$`, `$= ${T(c)}$`], { data: { lam, k } });
  }],
  [1700, 80, (r) => {
    const l = int(r, 4, 45) / 10, k = int(r, 1, 4), least = r() < 0.4, p = (i) => (Math.exp(-l) * l ** i) / fact(i), ans = least ? (1 - range(0, k).reduce((s, i) => s + p(i), 0)) / (1 - p(0)) : p(k) / (1 - p(0)); if (ans < 0.02) return null; const [things, where] = pick(r, [['faults on a page', 'A page'], ['calls in an hour', 'An hour'], ['knots in a plank', 'A plank'], ['goals in a match', 'A match'], ['storms in a season', 'A season']]);
    return dp(`The number of ${things} is Poisson with mean ${l}. ${where} is known to have at least one. What is the probability that it has ${least ? `more than ${k}` : `exactly ${k}`}?`, ans, 3, [`$P(X \\ge 1) = 1 - e^{-${l}} = ${(1 - p(0)).toFixed(4)}$`, least ? `$P(X > ${k}) = 1 - e^{-${l}}\\left(${range(0, k).map((i) => (i ? `\\frac{${l}^{${i}}}{${i}!}` : '1')).join(' + ')}\\right) = ${(ans * (1 - p(0))).toFixed(4)}$` : `$P(X = ${k}) = e^{-${l}}\\frac{${l}^{${k}}}{${k}!} = ${p(k).toFixed(4)}$`, `Divide: ${ans.toFixed(3)}`]);
  }],
];

const indicators = [
  [1500, 75, (r) => weighted(r, [4, 1, 3, 4], [
    () => { const a = int(r, 3, 40), b = int(r, 3, 40), x = add(1, Q(2 * a * b, a + b)); return exact(`${a} red and ${b} black cards are shuffled and laid in a row. A run is a longest stretch of one colour, so RRBR has 3 runs. What is the expected number of runs?`, x, [`Runs = 1 + the number of neighbours that differ. There are ${a + b - 1} neighbouring pairs.`, `Any given pair differs with probability $\\frac{2 \\cdot ${a} \\cdot ${b}}{${a + b} \\cdot ${a + b - 1}}$.`, `The pairs are not independent, but means still add: $1 + \\frac{${2 * a * b}}{${a + b}} = ${T(x)}$`], { data: { t: 'runs', a, b } }); },
    () => { const n = int(r, 3, 6), m = int(r, 2, 8), x = mul(m, pow(Q(m - 1, m), n)); return exact(`${n} parcels are each sent to one of ${m} depots at random, independently. What is the expected number of depots that get none?`, x, [`One depot is missed by all ${n} with probability $\\left(${T(Q(m - 1, m))}\\right)^{${n}}$.`, `Add over ${m} depots: $${m} \\times ${T(pow(Q(m - 1, m), n))} = ${T(x)}$`], { data: { t: 'empty', n, m } }); },
    () => { const n = int(r, 8, 60), k = int(r, 2, 6), x = Q(k * (n - k), n); return exact(`${k} of the ${n} seats in a row are chosen at random to be painted. What is the expected number of painted seats whose right-hand neighbour exists and is not painted?`, x, [`Each of the ${n - 1} neighbouring pairs is (painted, not painted) with probability $\\frac{${k}}{${n}} \\cdot \\frac{${n - k}}{${n - 1}}$.`, `Add them: $\\frac{${k} \\cdot ${n - k}}{${n}} = ${T(x)}$`], { data: { t: 'seats', n, k } }); },
    () => { const c = int(r, 4, 40), k = int(r, 2, 2 * c - 1), x = mul(c, Q(choose(k, 2) * 2, 2 * c * (2 * c - 1))); return exact(`${2 * c} socks make ${c} different pairs. ${k} socks are pulled out at random. What is the expected number of complete pairs among them?`, x, [`A given pair is out with probability $\\frac{${k}}{${2 * c}} \\cdot \\frac{${k - 1}}{${2 * c - 1}}$.`, `There are ${c} pairs, so multiply: $${T(x)}$`], { data: { t: 'socks', c, k } }); },
  ])],
  [1800, 110, (r) => weighted(r, [5, 2, 1, 3], [
    () => { const a = int(r, 2, 12), b = int(r, 4, 40), j = int(r, 1, Math.min(3, a)), x = Q(j * (a + b + 1), a + 1), nth = ['', 'first', 'second', 'third'][j]; return exact(`A shuffled pack has ${a} gold and ${b} plain cards. Cards are turned over one by one until the ${nth} gold card shows. What is the expected number of cards turned, counting the gold?`, x, [`The ${a} gold cards cut the plain ones into ${a + 1} stretches, and a given plain card is equally likely to be in any of them.`, `Expected plain cards before the ${nth} gold: $${j === 1 ? '' : `${j} \\times `}\\frac{${b}}{${a + 1}}$`, `Add ${j} for the gold: $${T(x)}$`], { data: { t: 'first', a, b, j } }); },
    () => { const n = int(r, 6, 60), k = pick(r, [3, 4]), x = Q(n - k + 1, fact(k)); return exact(`The numbers 1 to ${n} are written in random order. What is the expected number of places where ${k} neighbours in a row are increasing?`, x, [`There are ${n - k + 1} blocks of ${k} neighbours, overlapping or not.`, `Each block is equally likely to be in any of $${k}! = ${fact(k)}$ orders, and one of them is increasing.`, `Add: $${red(n - k + 1, fact(k))}$`], { data: { t: 'inc', n, k } }); },
    () => { const n = int(r, 5, 14), k = int(r, 2, 4), x = sum(range(n - k + 1, n).map((i) => Q(1, i))); return exact(`${n} distinct numbers arrive in random order. A record is a number larger than all before it, and the first counts. What is the expected number of records among the last ${k} to arrive?`, x, [`Number $i$ is a record when it is the largest of the first $i$, which has probability $\\frac1i$.`, `$${range(n - k + 1, n).map((i) => `\\frac{1}{${i}}`).join(' + ')} = ${T(x)}$`], { data: { t: 'rec', n, k } }, 20000); },
    () => { const n = int(r, 4, 60), b = int(r, 2, 7), x = mul(n, Q((b - 1) ** 2, b * b)); return exact(`${n} people sit in a circle. Each independently picks one of ${b} colours at random. What is the expected number of people whose colour differs from both neighbours?`, x, [`For one person, each neighbour differs with probability $\\frac{${b - 1}}{${b}}$, independently once that person's colour is fixed.`, `So $\\left(\\frac{${b - 1}}{${b}}\\right)^2 = ${T(Q((b - 1) ** 2, b * b))}$ each, and ${n} people: $${T(x)}$`], { data: { t: 'circle', n, b } }); },
  ])],
];
const tailSum = [
  [1450, 70, (r) => {
    if (r() < 0.15) { const p = chance(r, [3, 4, 5, 6, 7, 8, 9]), c = int(r, 2, 5), x = div(sub(1, pow(sub(1, p), c)), p); return fraction(`You try until you succeed, but give up after ${c} tries. Each try succeeds with probability $${T(p)}$, independently. What is the expected number of tries you make?`, x, ['Use $E[N] = \\sum_{k \\ge 1} P(N \\ge k)$. You make try $k$ when the first $k - 1$ all failed.', `$1 + ${range(1, c - 1).map((k) => `\\left(${T(sub(1, p))}\\right)${k > 1 ? `^{${k}}` : ''}`).join(' + ')} = ${T(x)}$`], { data: { p: val(p), c } }); }
    const a = int(r, 4, 40), b = int(r, 4, 40), max = r() < 0.5, low = Q((a + 1) * (3 * b - a + 1), 6 * b), x = max ? sub(Q(a + b + 2, 2), low) : low; if (a > b) return null;
    return exact(`X is equally likely to be any whole number from 1 to ${a}, and Y any from 1 to ${b}, independently. What is the expected value of the ${max ? 'larger' : 'smaller'} of the two?`, x, [`For the smaller, use $E[M] = \\sum_{k \\ge 1} P(M \\ge k)$ with $P(M \\ge k) = \\frac{${a + 1} - k}{${a}} \\cdot \\frac{${b + 1} - k}{${b}}$.`, `Put $j = ${a + 1} - k$: $\\frac{1}{${a * b}}\\sum_{j=1}^{${a}} j(j + ${b - a}) = ${T(low)}$`, ...(max ? [`Larger + smaller = X + Y, which averages $${T(Q(a + b + 2, 2))}$. So the larger averages $${T(x)}$.`] : [])], { data: { a, b, max } });
  }],
  [1700, 95, (r) => {
    const n = int(r, 4, 15), i = int(r, 0, n - 2), j = int(r, i + 2, Math.min(n, i + 4)), dud = pick(r, [null, [1, 3], [1, 4], [1, 5], [1, 2], [2, 5]]), scale = dud ? div(1, sub(1, dud)) : Q(1), x = mul(n, scale, sum(range(n - j + 1, n - i).map((k) => Q(1, k))));
    return exact(`A set has ${n} different cards. Each pack ${dud ? `is empty with probability $${T(dud)}$, and otherwise holds one card, equally likely to be any of them` : 'holds one card, equally likely to be any of them'}. You have ${i === 1 ? '1 card' : `${i || 'no'}${i ? ' different' : ''} cards`} already. What is the expected number of further packs until you have ${j} different ones?`, x, [
      `With $m$ held, a pack is new with probability $${dud ? `${T(sub(1, dud))} \\times ` : ''}\\frac{${n} - m}{${n}}$, so the wait is geometric.`, `Add the mean waits for $m = ${i}$ to ${j - 1}.`, `$${dud ? `${T(scale)} \\times ` : ''}${n}\\left(${range(n - j + 1, n - i).reverse().map((k) => `\\frac{1}{${k}}`).join(' + ')}\\right) = ${T(x)}$`], { data: { n, i, j, ok: 1 / val(scale) } });
  }],
];

const varianceOf = [
  [1250, 45, (r) => {
    const m = int(r, -6, 8), v = int(r, 1, 20), a = pick(r, [-4, -3, -2, 2, 3, 4, 5]), b = int(r, -9, 9); if (!m || !b) return null; const ans = a * a * (v + m * m) + 2 * a * b * m + b * b;
    return num(`$E[X] = ${m}$ and $\\operatorname{Var}(X) = ${v}$. What is $E\\left[(${a}X ${b < 0 ? '-' : '+'} ${Math.abs(b)})^2\\right]$?`, ans, [`For $Y = ${a}X ${b < 0 ? '-' : '+'} ${Math.abs(b)}$: mean $${a * m + b}$, variance $${par(a)}^2 \\times ${v} = ${a * a * v}$. The shift does not change the spread.`, `$E[Y^2] = \\operatorname{Var}(Y) + E[Y]^2 = ${a * a * v} + ${(a * m + b) ** 2} = ${ans}$`]);
  }],
  [1700, 95, (r) => {
    const [n, d, k, l] = pick(r, [[1, 5, 2, 1], [4, 5, 1, 2], [1, 10, 3, 1], [9, 10, 1, 3], [9, 25, 4, 3], [16, 25, 3, 4], [1, 17, 4, 1], [4, 13, 3, 2], [9, 13, 2, 3], [1, 26, 5, 1], [4, 29, 5, 2]]), s = k * l * int(r, 1, 4), m = int(r, -10, 40), lo = m - (s * k) / l, hi = m + (s * l) / k; if (!Number.isInteger(lo) || !Number.isInteger(hi)) return null;
    return nums(`X takes just two values. It takes the lower one with probability $${T(Q(n, d))}$. Its mean is ${m} and its standard deviation is ${s}. What are the two values?`, [['Lower value', lo], ['Higher value', hi]], [`Let the lower value be $${m} - u$ and the higher $${m} + w$. Balance about the mean: $${T(Q(n, d))}u = ${T(Q(d - n, d))}w$.`, `Variance: $${T(Q(n, d))}u^2 + ${T(Q(d - n, d))}w^2 = uw = ${s * s}$`, `So $u = ${s * k / l}$ and $w = ${s * l / k}$: the values are ${lo} and ${hi}.`]);
  }],
];
const moments = [
  [1550, 80, (r) => {
    const xs = sample(r, range(-3, 5), 3).sort((a, b) => a - b), w = split(r, 10, 3), M = [1, 2, 3].map((k) => tidy(xs.reduce((s, x, i) => s + (w[i] * x ** k) / 10, 0))), ans = tidy(M[2] - 3 * M[0] * M[1] + 2 * M[0] ** 3); if (!M[0] || Math.abs(ans) < 0.01) return null;
    return num(`$E[X] = ${M[0]}$, $E[X^2] = ${M[1]}$ and $E[X^3] = ${M[2]}$. What is the third central moment $E[(X - \\mu)^3]$, whose sign gives the direction of the skew? Give 2 decimal places.`, ans, [`Expand: $E[X^3] - 3\\mu E[X^2] + 3\\mu^2 E[X] - \\mu^3 = E[X^3] - 3\\mu E[X^2] + 2\\mu^3$.`, `$${M[2]} - ${par(tidy(3 * M[0] * M[1]))} + (${tidy(2 * M[0] ** 3)}) = ${ans}$`, ans > 0 ? 'Positive, so the longer tail is on the right.' : 'Negative, so the longer tail is on the left.'], { near: 0.011 });
  }],
  [1900, 110, (r) => {
    const n = int(r, 2, 12), v = int(r, 1, 6), f = v * v + int(r, 0, 30), ans = n * f + 3 * n * (n - 1) * v * v;
    return num(`$${row(n)}$ are independent with the same distribution: mean 0, variance ${v} and $E[X_i^4] = ${f}$. What is $E\\left[(${row(n, 'X', ' + ')})^4\\right]$?`, ans, ['Expand the fourth power. Any term holding some $X_i$ to the first power has mean 0.', `What survives: ${n} terms $X_i^4$, and $X_i^2X_j^2$ for each pair, with coefficient $\\binom42 = 6$.`, `Pairs: $6 \\times \\binom{${n}}{2} \\times ${v}^2 = ${3 * n * (n - 1) * v * v}$`, `$${n} \\times ${f} + ${3 * n * (n - 1) * v * v} = ${ans}$`]);
  }],
];

// ---------- Polynomial densities: coefficients lowest power first, integrated exactly.
const polyArea = (c, a, b, k = 0) => sum(c.map((x, i) => mul(x, Q(1, i + k + 1), sub(pow(b, i + k + 1), pow(a, i + k + 1)))));
const shape = (r) => weighted(r, [2, 1, 4, 2, 2, 4], [
  () => { const b = int(r, 2, 6); return [`x(${b} - x)`, [0, b, -1], b]; },
  () => { const b = int(r, 2, 5); return [`${b * b} - x^2`, [b * b, 0, -1], b]; },
  () => { const b = int(r, 1, 6), k = int(r, 1, 9), p = int(r, 1, 4); return gcd(k, p) > 1 ? null : [`${p === 1 ? '' : p}x + ${k}`, [k, p], b]; },
  () => { const b = int(r, 1, 4), k = int(r, 1, 3); return [`x${k > 1 ? `^${k}` : ''}(${b} - x)`, [...Array(k).fill(0), b, -1], b]; },
  () => { const b = int(r, 1, 4), k = int(r, 1, 6); return [`x^2 + ${k === 1 ? '' : k}x`, [0, k, 1], b]; },
  () => { const b = int(r, 1, 3), k = int(r, 1, 9), p = int(r, 1, 3); return gcd(k, p) > 1 ? null : [`${p === 1 ? '' : p}x^2 + ${k}`, [k, 0, p], b]; },
]);
const density = [
  [1400, 70, (r) => {
    const f = shape(r); if (!f) return null; const [s, c, b] = f, den = pick(r, [2, 3, 4, 5]), t = Q(int(r, 1, b * den - 1), den), all = polyArea(c, 0, b), low = polyArea(c, 0, t), up = r() < 0.5, ans = up ? div(sub(all, low), all) : div(low, all);
    return fraction(`X has density $f(x) = c\\,(${s})$ for $0 \\le x \\le ${b}$, and 0 elsewhere. What is $P(X ${up ? '>' : '\\le'} ${T(t)})$?`, ans, [`$\\int_0^{${b}} (${s})\\,dx = ${T(all)}$, so $c = ${T(div(1, all))}$.`, `$\\int_0^{${T(t)}} (${s})\\,dx = ${T(low)}$`, up ? `$P(X \\le ${T(t)}) = ${T(div(low, all))}$, and the rest is $${T(ans)}$.` : `Multiply by $c$: $${T(ans)}$`]);
  }],
  [1650, 110, (r) => {
    const sq2 = r() < 0.35, p = int(r, 1, 6), k = int(r, 0, 12), a = int(r, 0, sq2 ? 2 : 7), b = a + int(r, 1, 4); if (gcd(p, k) > 1 || (!k && !a)) return null; const c = sq2 ? [k, 0, p] : [k, p], s = `${p === 1 ? '' : p}x${sq2 ? '^2' : ''}${k ? ` + ${k}` : ''}`, all = polyArea(c, a, b), m = div(polyArea(c, a, b, 1), all), m2 = div(polyArea(c, a, b, 2), all), v = sub(m2, mul(m, m));
    return exact(`X has density proportional to $${s}$ on $[${a}, ${b}]$, and 0 elsewhere. What is its variance?`, v, [`$\\int_{${a}}^{${b}} (${s})\\,dx = ${T(all)}$, so divide every integral by that.`, `$E[X] = ${T(m)}$`, `$E[X^2] = ${T(m2)}$`, `$${T(m2)} - \\left(${T(m)}\\right)^2 = ${T(v)}$`]);
  }],
];
const quantile = [
  [1500, 70, (r) => {
    const k = int(r, 3, 4), w = split(r, 10, k), step = pick(r, [1, 2, 4, 5]), p = pick(r, [10, 20, 25, 30, 40, 50, 60, 70, 75, 80, 90]), cum = w.map((_, i) => 10 * w.slice(0, i + 1).reduce((a, b) => a + b)), i = cum.findIndex((c) => c >= p), before = i ? cum[i - 1] : 0, x = step * (i + (p - before) / (10 * w[i])); if (cum[i] === p || Math.abs(x * 100 - Math.round(x * 100)) > 1e-9) return null; const h = w.map((x) => round(x / 10 / step, 4));
    return num(`X has the density in the table: constant on each interval. What is its ${p === 50 ? 'median' : `${p / 100} quantile, the $x$ with $P(X \\le x) = ${p / 100}$`}?`, x, [`Areas are height times width ${step}: ${w.map((x) => x / 10).join(', ')}.`, `Up to ${i * step} the area is ${before / 100}, so ${round((p - before) / 100, 2)} more is needed from the next block.`, `Its height is ${h[i]}, so go ${round(x - i * step, 3)} further: $x = ${round(x, 3)}$`], { show: { table: { head: ['interval', 'density'], rows: h.map((y, j) => [`${j * step} to ${(j + 1) * step}`, y]) } } });
  }],
  [1700, 85, (r) => {
    const a = int(r, 1, 15), w = int(r, 2, 30), d = pick(r, [2, 4, 5, 10, 20]), t = int(r, 1, d - 1), kind = int(r, 0, 3), [n, k] = [w, int(r, 2, 3)];
    const v = [
      () => { const u = (t * t) / (d * d); return [`f(x) = ${T(Q(2, n * n))}(x - ${a})$ for $${a} \\le x \\le ${a + n}`, u, a + (n * t) / d, `$F(x) = \\left(\\frac{x - ${a}}{${n}}\\right)^2$`]; },
      () => { const u = 1 - (t * t) / (d * d); return [`f(x) = ${T(Q(2, n * n))}(${a + n} - x)$ for $${a} \\le x \\le ${a + n}`, u, a + n - (n * t) / d, `$F(x) = 1 - \\left(\\frac{${a + n} - x}{${n}}\\right)^2$`]; },
      () => { const u = 1 - (t / d) ** k; return [`f(x) = ${k * a ** k}\\,x^{-${k + 1}}$ for $x \\ge ${a}`, u, (a * d) / t, `$F(x) = 1 - \\left(\\frac{${a}}{x}\\right)^{${k}}$`]; },
      () => { const u = (t / d) ** 3; return [`f(x) = ${T(Q(3, n ** 3))}x^2$ for $0 \\le x \\le ${n}`, u, (n * t) / d, `$F(x) = \\left(\\frac{x}{${n}}\\right)^3$`]; },
    ][kind](), x = v[2]; if (Math.abs(x * 100 - Math.round(x * 100)) > 1e-9) return null;
    return num(`X has density $${v[0]}$. To simulate it you draw $U$ uniform on $(0, 1)$ and set $X = F^{-1}(U)$. If $U = ${tidy(v[1])}$, what is $X$?`, x, [`Integrate the density: ${v[3]}`, `Solve $F(x) = ${tidy(v[1])}$ for $x$ in the range allowed.`, `$x = ${tidy(x)}$`]);
  }],
];

const exponential = [
  [1400, 55, (r) => {
    const s = int(r, 2, 9) / 10, j = int(r, 1, 3), i = int(r, 1, 4), u = int(r, 2, 12), old = int(r, 3, 60), given = tidy(s ** j); if (i === j) return null; const [what, unit] = pick(r, [['A component has an exponential lifetime', 'hours'], ['The wait for a call is exponential', 'minutes'], ['The gap between faults is exponential', 'days'], ['The wait for the next customer is exponential', 'minutes']]);
    return dp(`${what}. The probability that it lasts longer than ${j * u} ${unit} is ${given}. It has already lasted ${old} ${unit}. What is the probability that it lasts at least ${i * u} ${unit} more?`, s ** i, 3, ['The exponential has no memory: the time already gone does not matter.', `$P(T > t) = e^{-\\lambda t}$, so $e^{-${j * u}\\lambda} = ${given}$${j > 1 ? ` and $e^{-${u}\\lambda} = ${s}$` : ''}.`, `$P(T > ${i * u}) = ${i === 1 ? '' : `${s}^{${i}} = `}${tidy(s ** i)}$`]);
  }],
  [1700, 85, (r) => {
    const a = int(r, 1, 14), b = int(r, 1, 14), c = int(r, 1, 14), kind = int(r, 0, 2); if (new Set([a, b, c]).size < 3) return null;
    if (kind === 0) { const x = sub(add(Q(1, a), Q(1, b)), Q(1, a + b)); return fraction(`Two machines have independent exponential lifetimes with rates ${a} and ${b} per year. Both start now. What is the expected time, in years, until both have failed?`, x, ['The longer life is the sum of both lives less the shorter one.', `The shorter one is exponential with rate $${a} + ${b}$, mean $\\frac{1}{${a + b}}$.`, `$\\frac1{${a}} + \\frac1{${b}} - \\frac1{${a + b}} = ${T(x)}$`], { data: { a, b } }); }
    if (kind === 1) { const x = mul(Q(a, a + b + c), Q(b, b + c)); return fraction(`Three alarms A, B and C go off after independent exponential times with rates ${a}, ${b} and ${c}. What is the probability that A goes first, then B, then C?`, x, [`A wins the first race with probability $\\frac{${a}}{${a + b + c}}$.`, `By memorylessness B and C start afresh, and B wins with probability $\\frac{${b}}{${b + c}}$.`, `Multiply: $${T(x)}$`], { data: { a, b, c } }); }
    const x = add(Q(1, a + b), Q(b, (a + b) * c)); return fraction(`A task ends when alarm A goes off. If alarm B goes off before A, A is replaced by a new alarm C, and the task ends when C goes off. All times are independent exponentials, with rates ${a}, ${b} and ${c} for A, B and C. What is the expected length of the task?`, x, [`The first of A and B comes at rate ${a + b}: mean $\\frac{1}{${a + b}}$.`, `B is first with probability $\\frac{${b}}{${a + b}}$, and then the wait for C adds a mean of $\\frac{1}{${c}}$.`, `$\\frac{1}{${a + b}} + \\frac{${b}}{${a + b}} \\cdot \\frac{1}{${c}} = ${T(x)}$`], { data: { a, b, c, chain: 1 } });
  }],
];
const gammaBeta = [
  [1450, 60, (r) => {
    if (r() < 0.5) { const a = int(r, 1, 40), b = pick(r, [0.5, 1, 2, 4, 5, 10, 0.2, 0.25]); return nums(`X has a gamma distribution with mean ${tidy(a / b)} and variance ${tidy(a / b / b)}. What are its shape $\\alpha$ and rate $\\beta$?`, [['Shape α', a], ['Rate β', b]], ['The mean is $\\alpha/\\beta$ and the variance $\\alpha/\\beta^2$.', `Mean over variance gives $\\beta = ${b}$.`, `$\\alpha = ${tidy(a / b)} \\times ${b} = ${a}$`]); }
    const a = int(r, 1, 24), b = int(r, 1, 24), n = a + b, m = Q(a, n), v = Q(a * b, n * n * (n + 1)); return nums(`X has a beta distribution with mean $${T(m)}$ and variance $${T(v)}$. What are its parameters $\\alpha$ and $\\beta$?`, [['α', a], ['β', b]], ['With $m = \\alpha/(\\alpha + \\beta)$, the variance is $m(1 - m)/(\\alpha + \\beta + 1)$.', `$${T(mul(m, sub(1, m)))} \\div ${T(v)} = ${n + 1}$, so $\\alpha + \\beta = ${n}$.`, `$\\alpha = ${T(m)} \\times ${n} = ${a}$ and $\\beta = ${b}$`]);
  }],
  [1700, 85, (r) => {
    const a = int(r, 1, 12), b = int(r, 1, 12), i = int(r, 0, 3), j = int(r, 0, 3); if (i + j < 2 || i + j > 4 || !j) return null; let x = Q(1); for (let k = 0; k < i; k++) x = mul(x, a + k); for (let k = 0; k < j; k++) x = mul(x, b + k); for (let k = 0; k < i + j; k++) x = div(x, a + b + k);
    return fraction(`X has the $\\text{Beta}(${a}, ${b})$ distribution. What is $E\\left[${i ? `X${i > 1 ? `^${i}` : ''}` : ''}(1 - X)${j > 1 ? `^${j}` : ''}\\right]$?`, x, [`Multiplying the density by $${i ? `x^{${i}}` : ''}(1 - x)^{${j}}$ gives the shape of $\\text{Beta}(${a + i}, ${b + j})$.`, `So the answer is $\\dfrac{B(${a + i}, ${b + j})}{B(${a}, ${b})}$ with $B(s, t) = \\dfrac{\\Gamma(s)\\Gamma(t)}{\\Gamma(s + t)}$.`, `$\\dfrac{${[...range(a, a + i - 1), ...range(b, b + j - 1)].join(' \\cdot ')}}{${range(a + b, a + b + i + j - 1).join(' \\cdot ')}} = ${T(x)}$`], {}, 20000);
  }],
];

const normal = [
  [1350, 55, (r) => {
    const m = 5 * int(r, 2, 60), s = pick(r, [2, 4, 5, 10, 12, 15, 20]), z1 = int(r, -25, 5) / 10, z2 = int(r, 6, 25) / 10, a = tidy(m + s * z1), b = tidy(m + s * z2), P = (z) => (z < 0 ? 1 - Phi(-z) : Phi(z)), ans = P(z2) - P(z1); if (!z1) return null;
    return dp(`X is normal with mean ${m} and variance ${s * s}. Using the table, what is $P(${a} < X < ${b})$?`, ans, 3, [`The standard deviation is $\\sqrt{${s * s}} = ${s}$.`, `Standardise: $z = ${z1}$ and $z = ${z2}$.`, z1 < 0 ? `$\\Phi(${z2}) - (1 - \\Phi(${-z1})) = ${Phi(z2).toFixed(4)} - ${(1 - Phi(-z1)).toFixed(4)} = ${ans.toFixed(4)}$` : `$${Phi(z2).toFixed(4)} - ${Phi(z1).toFixed(4)} = ${ans.toFixed(4)}$`], { show: phiTable(r, [z1, z2]) });
  }],
  [1650, 95, (r) => {
    const m = 5 * int(r, 4, 60), s = pick(r, [2, 4, 5, 8, 10, 20]), z1 = pick(r, [-2, -1.5, -1, -0.5, 0.5]), z2 = pick(r, [1, 1.5, 2, 2.5]), P = (z) => (z < 0 ? 1 - Phi(-z) : Phi(z));
    return nums(`A quantity is normal. ${(100 * P(z1)).toFixed(2)}% of values lie below ${m + s * z1}, and ${(100 * (1 - Phi(z2))).toFixed(2)}% lie above ${m + s * z2}. Use the table to find its mean and standard deviation.`, [['Mean', m, 0.03 * s], ['Standard deviation', s, 0.02 * s]], [`Read the table backwards: the lower point is at $z = ${z1}$ and the upper at $z = ${z2}$.`, `The ${tidy(s * (z2 - z1))} between them is ${tidy(z2 - z1)} standard deviations, so $\\sigma = ${s}$.`, `$\\mu = ${m + s * z2} - ${z2} \\times ${s} = ${m}$`], { show: phiTable(r, [z1, z2]) });
  }],
];
const normalSums = [
  [1550, 75, (r) => {
    const [a, b, h] = pick(r, [[3, 4, 5], [6, 8, 10], [5, 12, 13], [8, 15, 17], [4, 3, 5], [8, 6, 10], [12, 5, 13]]), m1 = int(r, 20, 90), m2 = m1 + int(r, -10, 10), z = pick(r, [-20, -15, -10, -5, 5, 10, 15, 20]) / 10, c = tidy(m1 - m2 + z * h), ans = upper(z); if (Math.abs(c) < 0.6) return null;
    const cond = c > 0 ? `X is more than ${c} above Y` : `Y is less than ${-c} above X`;
    return dp(`X and Y are independent normals. X has mean ${m1} and variance ${a * a}. Y has mean ${m2} and variance ${b * b}. Using the table, what is the probability that ${cond}?`, ans, 3, [`$X - Y$ is normal with mean ${m1 - m2}.`, `Variances add even for a difference: $${a * a} + ${b * b} = ${h * h}$, so its standard deviation is ${h}.`, `$P(X - Y > ${c}) = P\\left(Z > ${z}\\right) = ${ans.toFixed(4)}$`], { show: phiTable(r, [z]), data: { m: m1 - m2, h, c } });
  }],
  [1800, 90, (r) => {
    const [n, d, k] = pick(r, [[3, 5, 4], [4, 5, 3], [7, 25, 24], [24, 25, 7], [5, 13, 12], [12, 13, 5]]), sg = pick(r, [1, -1]), mx = 5 * int(r, 4, 40), my = 5 * int(r, 4, 40), sx = pick(r, [2, 4, 5, 10]), sy = d * int(r, 1, 3), t = pick(r, [-3, -2, -1, 1, 2, 3]), step = t * sx, e = my + (sg * n * sy * t) / d, sd = (k * sy) / d; const rho = round(n / d, 4) === n / d ? String((sg * n) / d) : frac(sg * n, d);
    return nums(`(X, Y) is bivariate normal with correlation $${rho}$. X has mean ${mx} and standard deviation ${sx}. Y has mean ${my} and standard deviation ${sy}. Given $X = ${mx + step}$, what are the mean and standard deviation of Y?`, [['Mean', e], ['Standard deviation', sd]], [`X is ${Math.abs(t)} standard deviation${Math.abs(t) > 1 ? 's' : ''} ${t > 0 ? 'above' : 'below'} its mean.`, `Y is expected to be $${rho} \\times ${t}$ of its own standard deviations from its mean: $${my} + (${tidy(e - my)}) = ${e}$.`, `The spread shrinks by $\\sqrt{1 - \\rho^2} = \\frac{${k}}{${d}}$: $\\frac{${k}}{${d}} \\times ${sy} = ${sd}$`], { data: { rho: (sg * n) / d } });
  }],
];

const jointTable = [
  [1300, 60, (r) => {
    const c = Array.from({ length: 3 }, () => Array.from({ length: 3 }, () => int(r, 1, 12))), tot = c.flat().reduce((a, b) => a + b), byRow = r() < 0.5, i = int(r, 0, 2), at = int(r, 1, 2), cell = (a, b) => (byRow ? c[a][b] : c[b][a]); if (tot % 5) return null; const le = (x) => x >= at, den = [0, 1, 2].filter(le).reduce((s, x) => s + c[0].reduce((t, _, y) => t + cell(x, y), 0), 0), top = [0, 1, 2].filter(le).reduce((s, x) => s + cell(x, i), 0); const [U, V] = byRow ? ['X', 'Y'] : ['Y', 'X'];
    return fraction(`${tot} people were asked two questions, scored X and Y from 0 to 2. The table counts them, with X down the side and Y across the top. For a person picked at random, what is $P(${V} = ${i} \\mid ${U} \\ge ${at})$?`, Q(top, den), [`Condition first: ${den} people have $${U} \\ge ${at}$.`, `Of those, ${top} have $${V} = ${i}$.`, `$${T(Q(top, den))}$. The grand total never enters.`], { show: { table: { head: ['X \\ Y', '0', '1', '2'], rows: c.map((x, j) => [j, ...x]) } }, data: { c, byRow, i, at } });
  }],
  [1600, 90, (r) => {
    const u = int(r, 1, 9), v = split(r, 20, 3), cells = [u, 10 - u].map((x) => v.map((y) => tidy((x * y) / 200))), hide = int(r, 1, 2), shown = [[cells[0][0], cells[0][1], '?'], [cells[1][0], '?', '?']]; if (u === 5) return null;
    return num(`X and Y are independent. Part of their joint table is shown, with X down the side and Y across the top; the other entries are missing. All the entries add to 1. What is $P(X = 1, Y = ${hide})$?`, cells[1][hide], [`Under independence the rows are proportional. Column 0 gives the ratio $${cells[0][0]} : ${cells[1][0]}$, so $P(X = 0) = ${u / 10}$.`, `Row 0 adds to ${u / 10}, so its last entry is ${cells[0][2]}.`, `$P(Y = ${hide}) = ${cells[0][hide]} \\div ${u / 10} = ${v[hide] / 20}$`, `$${(10 - u) / 10} \\times ${v[hide] / 20} = ${cells[1][hide]}$`], { show: { table: { head: ['X \\ Y', '0', '1', '2'], rows: shown.map((x, j) => [j, ...x]) } } });
  }],
];
const sq = (x) => Math.max(0, x) ** 2;
const joint = [
  [1600, 85, (r) => {
    const a = int(r, 1, 6), b = int(r, 1, 6), m = int(r, 1, 3), n = int(r, 1, 3), s = int(r, 2, m * a + n * b - 1); if (gcd(m, n) > 1) return null; const ans = Q(sq(s) - sq(s - m * a) - sq(s - n * b), 2 * m * n * a * b); if (val(ans) >= 1) return null; const lin = `${m === 1 ? '' : m}X + ${n === 1 ? '' : n}Y`;
    return fraction(`X is uniform on $[0, ${a}]$ and Y is uniform on $[0, ${b}]$, independently. What is $P(${lin} \\le ${s})$?`, ans, [`(X, Y) is uniform on a rectangle of area ${a * b}, so this is a ratio of areas.`, `The line cuts the axes at $${T(Q(s, m))}$ and $${T(Q(s, n))}$, giving a triangle of area $${T(Q(s * s, 2 * m * n))}$.`, s > m * a || s > n * b ? 'Take off the parts of that triangle outside the rectangle.' : 'That triangle lies inside the rectangle.', `Area ratio: $${T(mul(ans, a * b))} \\div ${a * b} = ${T(ans)}$`], { data: { a, b, m, n, s } });
  }],
  [1900, 130, (r) => {
    const i = int(r, 0, 5), j = int(r, 0, 5), c = (j + 1) * (i + j + 2), k = int(r, 1, 48), t = tidy(((j + 2) * k) / 100), kind = r() < 0.5; if (t >= 1 || i + j === 0) return null; const f = `${i ? `x${i > 1 ? `^${i}` : ''}` : ''}${j ? `y${j > 1 ? `^${j}` : ''}` : ''}`;
    if (kind) return nums(`(X, Y) has joint density $c\\,${f}$ on the triangle $0 < y < x < 1$, and 0 elsewhere. What are $c$ and $E[Y \\mid X = ${t}]$?`, [['c', c], ['Conditional mean', (t * (j + 1)) / (j + 2)]], [`Integrate over $y$ first: $\\int_0^x ${f}\\,dy = \\frac{x^{${i + j + 1}}}{${j + 1}}$`, `Then over $x$: $\\frac{1}{${j + 1} \\cdot ${i + j + 2}}$, so $c = ${c}$.`, `Given $X = x$, Y has density proportional to ${j ? `$y^{${j}}$` : 'a constant'} on $(0, x)$, with mean $\\frac{${j + 1}}{${j + 2}}x$.`, `At $x = ${t}$ that is ${tidy((t * (j + 1)) / (j + 2))}.`], { data: { i, j, t } });
    const d = int(r, 2, 16), n = int(r, 1, d - 1), x = pow(Q(n, d), i + j + 2), hi = r() < 0.5, ans = hi ? sub(1, x) : x; return fraction(`(X, Y) has joint density proportional to $${f}$ on the triangle $0 < y < x < 1$, and 0 elsewhere. What is $P(X ${hi ? '>' : '\\le'} ${T(Q(n, d))})$?`, ans, [`Integrate out $y$: the density of X is proportional to $x^{${i + j + 1}}$ on $(0, 1)$. The limit $y < x$ adds a power.`, `So $P(X \\le x) = x^{${i + j + 2}}$.`, `$${T(ans)}$`], { data: { i, j, x: n / d, hi } }, 100000);
  }],
];

const covariance = [
  [1400, 65, (r) => {
    const vx = int(r, 1, 9), vy = int(r, 1, 9), lim = Math.floor(Math.sqrt(vx * vy)), c = int(r, -lim, lim), [a, b, e, f] = [int(r, 1, 4), pick(r, [-3, -2, -1, 1, 2, 3]), int(r, 1, 4), pick(r, [-3, -2, -1, 1, 2, 3])], k = int(r, 1, 9); if (!c) return null; const ans = a * e * vx + b * f * vy + (a * f + b * e) * c, term = (n, x, first) => `${n < 0 ? '-' : first ? '' : '+'} ${Math.abs(n) === 1 ? '' : Math.abs(n)}${x}`;
    return num(`$\\operatorname{Var}(X) = ${vx}$, $\\operatorname{Var}(Y) = ${vy}$ and $\\operatorname{Cov}(X, Y) = ${c}$. What is $\\operatorname{Cov}(${term(a, 'X', 1)} ${term(b, 'Y')} + ${k},\\; ${term(e, 'X', 1)} ${term(f, 'Y')})$?`, ans, ['Constants do not covary. Expand the rest like a product.', `XX: $${a * e} \\times ${vx} = ${a * e * vx}$. YY: $${b * f} \\times ${vy} = ${b * f * vy}$.`, `XY: $(${a * f} + ${b * e}) \\times ${c} = ${tidy((a * f + b * e) * c)}$`, `Total: ${ans}`]);
  }],
  [1700, 85, (r) => {
    const xs = sample(r, range(-4, 5), 3).sort((a, b) => a - b), w = split(r, 6, 3), E = (k) => Q(xs.reduce((s, x, i) => s + w[i] * x ** k, 0), 6), v = sub(E(2), mul(E(1), E(1))), c = sub(E(3), mul(E(1), E(2))), ans = mul(-1, div(c, v)); if (!ans[0]) return null;
    return exact(`X takes the values ${list(xs)} with probabilities $${w.map((x) => T(Q(x, 6))).join(', ')}$ in that order. For which number $c$ is $Y = X^2 + cX$ uncorrelated with X, even though Y is a function of X?`, ans, ['$\\operatorname{Cov}(X, X^2 + cX) = \\operatorname{Cov}(X, X^2) + c\\operatorname{Var}(X)$', `$E[X] = ${T(E(1))}$, $E[X^2] = ${T(E(2))}$, $E[X^3] = ${T(E(3))}$`, `$\\operatorname{Cov}(X, X^2) = ${T(c)}$ and $\\operatorname{Var}(X) = ${T(v)}$`, `$c = ${T(ans)}$`], { data: { xs, w } });
  }],
];
const correlation = [
  [1450, 80, (r) => {
    const n = 5, p = shuffle(r, range(1, n)), a = int(r, 1, 20), b = pick(r, [1, 2, 3, 5, 10]), c = int(r, 1, 20), e = pick(r, [1, 2, 3, 5, 10]), d2 = p.reduce((s, y, i) => s + (y - i - 1) ** 2, 0), ans = tidy(1 - (6 * d2) / (n * (n * n - 1))), rows = shuffle(r, p.map((y, i) => [a + b * (i + 1), c + e * y]));
    return num('What is the sample correlation of the five pairs in the table?', ans, [`Means: ${a + 3 * b} and ${c + 3 * e}.`, `Measure x in steps of ${b} and y in steps of ${e} from the mean. Correlation ignores scale and shift, so both columns become -2 to 2.`, `Each then has squares adding to 10, and the products add to ${tidy(10 * ans)}.`, `$r = ${tidy(10 * ans)} \\div 10 = ${ans}$`], { show: { table: { head: ['x', 'y'], rows } } });
  }],
  [1950, 120, (r) => {
    const P = [[3, 5, 4], [4, 5, 3], [7, 25, 24], [24, 25, 7]], [a, x, c] = pick(r, P), [b, y, d] = pick(r, P), s = pick(r, [1, -1]), t = pick(r, [1, -1]), mid = (s * t * a * b) / (x * y), w = (c * d) / (x * y), sx = int(r, 1, 9), sz = int(r, 1, 9), sy = int(r, 1, 9);
    return nums(`X, Y and Z have standard deviations ${sx}, ${sy} and ${sz}. The correlation of X with Y is ${(s * a) / x}, and of Y with Z is ${(t * b) / y}. What are the smallest and largest possible values of $\\operatorname{Cov}(X, Z)$? Give 3 decimal places.`, [['Smallest', (mid - w) * sx * sz, 0.0015 * sx * sz], ['Largest', (mid + w) * sx * sz, 0.0015 * sx * sz]], [
      `Split each of X and Z into the part explained by Y and a part uncorrelated with Y.`, `The explained parts contribute $\\rho_{XY}\\rho_{YZ} = ${tidy(mid)}$ to the correlation.`, `The leftover parts have sizes $${c / x}$ and $${d / y}$, and can align or oppose: $\\pm ${tidy(w)}$.`, `So the correlation lies between ${tidy(mid - w)} and ${tidy(mid + w)}. Outside that, some combination would have negative variance.`, `Multiply by $${sx} \\times ${sz}$: ${round((mid - w) * sx * sz, 3)} to ${round((mid + w) * sx * sz, 3)}`]);
  }],
];

const tower = [
  [1500, 70, (r) => {
    const m = int(r, 2, 12), v = int(r, 1, 16), k = pick(r, ['pois', 'dice', 'given']), n = int(r, 2, 12), s = pick(r, [6, 8, 10, 12]), [say, en, vn] = { pois: [`The number of claims in a week is Poisson with mean ${n}`, Q(n), Q(n)], dice: [`The number of claims in a week is equally likely to be anything from 1 to ${s}`, Q(s + 1, 2), Q(s * s - 1, 12)], given: [`The number of claims in a week has mean ${n} and variance ${v + 1}`, Q(n), Q(v + 1)] }[k], V = add(mul(en, v), mul(m * m, vn)); if (Math.abs(val(V) * 100 - Math.round(val(V) * 100)) > 1e-9) return null;
    return nums(`${say}. Each claim has mean ${m} and variance ${v}, and claims are independent of each other and of their number. What are the mean and variance of the week's total?`, [['Mean', val(en) * m], ['Variance', val(V)]], [`Given $N$ claims the total has mean $${m}N$ and variance $${co(v)}N$.`, `Mean: $${m} \\times ${tidy(val(en))} = ${tidy(m * val(en))}$`, `Variance: average of the variances plus variance of the averages, $${co(v)}E[N] + ${m * m}\\operatorname{Var}(N)$.`, `$${tidy(v * val(en))} + ${tidy(m * m * val(vn))} = ${tidy(val(V))}$`], { data: { en: val(en), vn: val(vn), m, v } });
  }],
  [1800, 115, (r) => pick(r, [
    () => { const a = int(r, 0, 12), w = int(r, 1, 15), b = a + w, m2 = Q(a * a + a * b + b * b, 3), x = add(Q(w * w, 48), div(m2, 12)); return exact(`X is uniform on $(${a}, ${b})$. Given X, Y is uniform on $(0, X)$. What is the variance of Y?`, x, [`$E[Y \\mid X] = X/2$ and $\\operatorname{Var}(Y \\mid X) = X^2/12$.`, `Between: $\\operatorname{Var}(X/2) = \\frac14 \\cdot \\frac{${w}^2}{12} = ${T(Q(w * w, 48))}$`, `Within: $E[X^2]/12 = \\frac{1}{12} \\cdot ${T(m2)} = ${T(div(m2, 12))}$`, `Add: $${T(x)}$`], { data: { t: 'stick', a, b } }); },
    () => { const a = int(r, 1, 9), b = int(r, 1, 9), n = int(r, 2, 20), s = a + b, x = Q(n * a * b * (s + n), s * s * (s + 1)); return exact(`A coin's chance of heads is drawn from $\\text{Beta}(${a}, ${b})$. The coin is then tossed ${n} times. What is the variance of the number of heads?`, x, [`$\\operatorname{Var}(P) = ${T(Q(a * b, s * s * (s + 1)))}$ and $E[P(1 - P)] = ${T(Q(a * b, s * (s + 1)))}$`, `Within: $${n} \\times ${T(Q(a * b, s * (s + 1)))}$. Between: $${n}^2 \\times ${T(Q(a * b, s * s * (s + 1)))}$.`, `Add: $${T(x)}$. A plain binomial would miss the second part.`], { data: { t: 'beta', a, b, n } }); },
    () => { const p = chance(r), c = chance(r), w = chance(r), n = int(r, 2, 10); if (val(p) === val(c)) return null; const mean = add(mul(w, p), mul(sub(1, w), c)), inside = add(mul(w, n, p, sub(1, p)), mul(sub(1, w), n, c, sub(1, c))), between = mul(n * n, w, sub(1, w), pow(sub(p, c), 2)), x = add(inside, between); return exact(`Coin 1 lands heads with probability $${T(p)}$ and coin 2 with probability $${T(c)}$. You pick coin 1 with probability $${T(w)}$, otherwise coin 2, and toss the chosen coin ${n} times. What is the variance of the number of heads?`, x, [`Average of the two binomial variances: $${T(inside)}$`, `The conditional means are $${T(mul(n, p))}$ and $${T(mul(n, c))}$.`, `Their variance is $${T(w)} \\cdot ${T(sub(1, w))} \\cdot \\left(${T(mul(n, sub(p, c)))}\\right)^2 = ${T(between)}$.`, `Add: $${T(x)}$`], { data: { t: 'mix', p: val(p), c: val(c), w: val(w), n } }); },
  ])()],
];
const firstStep = [
  [1600, 85, (r) => {
    const w = split(r, 10, 3), t = [int(r, 1, 9), int(r, 2, 9), int(r, 2, 9)], x = Q(w[0] * t[0] + w[1] * t[1] + w[2] * t[2], w[0]);
    return exact(`A mouse in a maze picks door A, B or C with probabilities ${w.map((x) => x / 10).join(', ')}, the same every time. A leads out after ${plural(t[0], 'minute')}. B and C bring it back to the start after ${t[1]} minutes and ${t[2]} minutes. What is the expected time, in minutes, until it gets out?`, x, ['Condition on the first door. Let $m$ be the expected time.', `$m = ${w[0] / 10} \\times ${t[0]} + ${w[1] / 10}(${t[1]} + m) + ${w[2] / 10}(${t[2]} + m)$`, `$${w[0] / 10}m = ${tidy((w[0] * t[0] + w[1] * t[1] + w[2] * t[2]) / 10)}$`, `$m = ${T(x)}$`]);
  }],
  [1950, 140, (r) => {
    const n = pick(r, [3, 4, 4, 5, 5, 6, 6]), s = Array.from({ length: n }, () => (r() < 0.5 ? 'H' : 'T')).join(''), p = chance(r, [2, 3, 4, 5, 6, 7, 8, 9, 10]), pr = (w) => [...w].reduce((a, c) => mul(a, c === 'H' ? p : sub(1, p)), Q(1)), ends = range(1, n).filter((k) => s.slice(0, k) === s.slice(n - k)), x = sum(ends.map((k) => div(1, pr(s.slice(0, k)))));
    return exact(`A coin lands heads with probability $${T(p)}$. It is tossed until the pattern ${s} appears in consecutive tosses. What is the expected number of tosses?`, x, [`Look for beginnings of ${s} that are also endings: ${list(ends.map((k) => s.slice(0, k)))}.`, `Each contributes one over its probability: ${ends.map((k) => `$${T(div(1, pr(s.slice(0, k))))}$`).join(', ')}.`, `Add: $${T(x)}$. First-step equations on how much of the pattern is matched give the same.`], { data: { s, p: val(p) } }, 40000);
  }],
];

const changeOf = [
  [1550, 75, (r) => {
    const n = int(r, 1, 6), d = int(r, 2, 12), t = Q(int(r, 1, d - 1), d), kind = pick(r, [0, 0, 1, 2, 2, 2, 2]), m = int(r, 2, 5), a = int(r, 2, 12), b = int(r, 1, 30); if (kind === 0 && n === m) return null;
    const [g, y, ans, how] = [[`X^${m}`, pow(t, m), mul(Q(n, m), pow(t, n - m)), `$|g'(x)| = ${T(mul(m, pow(t, m - 1)))}$`], ['1/X', div(1, t), mul(n, pow(t, n + 1)), `$|g'(x)| = 1/x^2 = ${T(pow(t, -2))}$`], [`${b} - ${a}X`, sub(b, mul(a, t)), mul(Q(n, a), pow(t, n - 1)), `$|g'(x)| = ${a}$. The slope is negative, but a density is not.`]][kind];
    return exact(`X has density $f(x) = ${n === 1 ? '1' : `${n}x${n > 2 ? `^{${n - 1}}` : ''}`}$ on $(0, 1)$. Let $Y = ${g}$. What is the value of the density of Y at $y = ${T(y)}$?`, ans, [`$y = ${T(y)}$ comes from $x = ${T(t)}$ alone, where $f(x) = ${T(mul(n, pow(t, n - 1)))}$.`, `Stretching the axis thins the density: divide by the slope. ${how}`, `$f_Y(${T(y)}) = ${T(ans)}$`], { data: { n, x: val(t), kind, m, a } });
  }],
  [1800, 105, (r) => {
    const a = int(r, 1, 9), b = int(r, 1, 9), d = int(r, 1, 4), n = int(r, 1, Math.max(a, b) * d - 1), t = Q(n, d), w = a + b, slope = r() < 0.6; if (a === b && !slope) return null; if (val(t) === Math.min(a, b)) return null; const f = (x) => (val(x) > -a && val(x) < b ? (slope ? mul(2, add(x, a), Q(1, w * w)) : Q(1, w)) : Q(0)), l = f(mul(-1, t)), h = f(t), ans = mul(add(l, h), div(1, mul(2, t)));
    return exact(`X has density $f(x) = ${slope ? `${T(Q(2, w * w))}(x + ${a})` : T(Q(1, w))}$ for $-${a} < x < ${b}$, and 0 elsewhere. Let $Y = X^2$. What is the value of the density of Y at $y = ${T(mul(t, t))}$?`, ans, [`$x^2 = ${T(mul(t, t))}$ at $x = ${T(t)}$ and $x = ${T(mul(-1, t))}$.`, !l[0] || !h[0] ? `Only $x = ${T(l[0] ? mul(-1, t) : t)}$ lies in the range, so only it counts.` : 'Both lie in the range, so both count.', `Densities there: $${T(h)}$ and $${T(l)}$. The slope is $|2x| = ${T(mul(2, t))}$ at each.`, `$\\left(${T(h)} + ${T(l)}\\right) \\div ${T(mul(2, t))} = ${T(ans)}$`], { data: { a, b, slope, t: val(t) } });
  }],
];
const jacobian = [
  [1750, 95, (r) => {
    const [a, b, c, d] = [int(r, 1, 4), int(r, -4, 4), int(r, -4, 4), int(r, 1, 4)], det = a * d - b * c, k = pick(r, [3, 4, 5]), x = Q(int(r, 1, k - 1), k), y = Q(int(r, 1, k - 1), k), prod = r() < 0.5; if (Math.abs(det) < 2 || !b || !c) return null; const f = prod ? mul(4, x, y) : add(x, y), ans = div(f, Math.abs(det)), term = (p, q) => `${p === 1 ? '' : p}X ${q < 0 ? '-' : '+'} ${Math.abs(q) === 1 ? '' : Math.abs(q)}Y`, u = add(mul(a, x), mul(b, y)), v = add(mul(c, x), mul(d, y));
    return exact(`(X, Y) has joint density $${prod ? '4xy' : 'x + y'}$ on the unit square. Let $U = ${term(a, b)}$ and $V = ${c === 1 ? '' : c === -1 ? '-' : c}X + ${d === 1 ? '' : d}Y$. What is the joint density of (U, V) at $\\left(${T(u)}, ${T(v)}\\right)$?`, ans, [`Solve back: that point comes from $x = ${T(x)}$, $y = ${T(y)}$.`, `The density there is $${T(f)}$.`, `The map multiplies areas by $|${a} \\cdot ${d} - (${b})(${c})| = ${Math.abs(det)}$, so densities are divided by it.`, `$${T(ans)}$`], { data: { a, b, c, d, prod, x: val(x), y: val(y) } });
  }],
];
const orderStats = [
  [1550, 80, (r) => {
    const n = int(r, 3, 7), k = int(r, 2, Math.min(5, n - 1)), L = pick(r, [2, 3, 4, 5, 6, 8, 9, 10, 12, 15, 20, 24, 30, 40, 60]), d = pick(r, [2, 3, 4, 5, 6]), p = Q(int(r, 1, d - 1), d), t = mul(p, L), ans = sum(range(k, n).map((j) => mul(choose(n, j), pow(p, j), pow(sub(1, p), n - j)))); if (t[1] > 5) return null; const nth = ['', '', 'second', 'third', 'fourth', 'fifth'][k];
    return fraction(`${n} buses each arrive at an independent uniform time between 0 and ${L} minutes. What is the probability that the ${nth} to arrive has come by time $${T(t)}$?`, ans, [`The ${nth} has come exactly when at least ${k} of the ${n} have.`, `Each has come with probability $${T(p)}$, independently, so the count is binomial.`, `$\\sum_{j=${k}}^{${n}} \\binom{${n}}{j}\\left(${T(p)}\\right)^j\\left(${T(sub(1, p))}\\right)^{${n}-j} = ${T(ans)}$`], { data: { n, k, p: val(p) } });
  }],
  [1850, 105, (r) => {
    const n = int(r, 3, 12), k = int(r, 2, Math.min(5, n - 1)), mean = int(r, 1, 24), i = int(r, 0, k - 2), x = mul(mean, sum(range(i + 1, k).map((j) => Q(1, n - j + 1))));
    return exact(`${n} bulbs are switched on together. Their lifetimes are independent and exponential with mean ${mean} years. ${i ? `What is the expected time, in years, between failure number ${i} and failure number ${k}` : `What is the expected time, in years, until failure number ${k}`}?`, x, [`While $m$ bulbs are alive, the next failure is a minimum of $m$ exponentials, with mean $\\frac{${mean}}{m}$.`, 'By memorylessness the rest start afresh after each failure.', `$${mean}\\left(${range(i + 1, k).map((j) => `\\frac{1}{${n - j + 1}}`).join(' + ')}\\right) = ${T(x)}$`]);
  }],
];

const convolution = [
  [1400, 70, (r) => {
    const xs = sample(r, range(0, 6), 3).sort((a, b) => a - b), ys = sample(r, range(0, 6), 3).sort((a, b) => a - b), f = split(r, 10, 3), g = split(r, 10, 3), k = pick(r, [1, 1, 2]), s = pick(r, xs) + k * pick(r, ys), hits = []; let t = 0; xs.forEach((x, i) => ys.forEach((y, j) => { if (x + k * y === s) { hits.push(`$(${x}, ${y})$`); t += f[i] * g[j]; } })); if (hits.length < 2) return null;
    return num(`X and Y are independent, with the distributions in the table. What is $P(X + ${k === 1 ? '' : k}Y = ${s})$?`, t / 100, [`The ways to reach ${s} are $(X, Y) = $ ${list(hits)}.`, `Multiply within each pair and add: ${cent(t)}`], { show: { table: { head: ['$x$', '$P(X = x)$', '$y$', '$P(Y = y)$'], rows: xs.map((x, i) => [x, f[i] / 10, ys[i], g[i] / 10]) } }, data: { k, s } });
  }],
  [1800, 110, (r) => {
    const a = int(r, 1, 9), b = int(r, 1, 9), d = pick(r, [1, 2, 3, 4]), n = int(r, 1, (a + b) * d - 1), s = Q(n, d), S = val(s), cdf = r() < 0.6; if (a > b) return null; const lo = [Math.max(0, S - b), Math.min(a, S)], pos = (x) => (val(x) > 0 ? mul(x, x) : Q(0)), F = div(sub(add(pos(s), pos(sub(s, a + b))), add(pos(sub(s, a)), pos(sub(s, b)))), 2 * a * b), h = Q(Math.round((lo[1] - lo[0]) * d), d * a * b);
    if (cdf) return fraction(`X is uniform on $(0, ${a})$ and Y is uniform on $(0, ${b})$, independently. What is $P(X + Y \\le ${T(s)})$?`, F, [a === b ? `The density of the sum is a triangle on $(0, ${2 * a})$ with peak $\\frac{1}{${a}}$ at ${a}.` : `The density of the sum rises on $(0, ${a})$, is flat at $\\frac{1}{${b}}$ up to ${b}, then falls to 0 at ${a + b}.`, S <= a ? `Up to $${T(s)}$ it is a triangle: $\\frac{1}{2} \\cdot ${T(s)} \\cdot ${T(div(s, a * b))}$` : S <= b ? `The rising part has area $${T(Q(a, 2 * b))}$, and the flat part adds $\\left(${T(s)} - ${a}\\right) \\cdot \\frac{1}{${b}}$.` : `Take off the end triangle, with base $${T(sub(a + b, s))}$ and height $${T(div(sub(a + b, s), a * b))}$.`, `$${T(F)}$`], { data: { a, b, s: S, cdf: 1 } });
    return exact(`X is uniform on $(0, ${a})$ and Y is uniform on $(0, ${b})$, independently. What is the value of the density of $X + Y$ at $${T(s)}$?`, h, [`Convolve: $\\int f_X(x) f_Y(${T(s)} - x)\\,dx$, and the product is $\\frac{1}{${a * b}}$ where both are positive.`, `Both are positive for $x$ from ${tidy(lo[0])} to ${tidy(lo[1])}.`, `Overlap ${tidy(lo[1] - lo[0])}, times $\\frac{1}{${a * b}}$: $${T(h)}$`], { data: { a, b, s: S } });
  }],
];
const closure = [
  [1550, 60, (r) => {
    const none = 'Not a member of the same family', fam = pick(r, ['bin', 'gam', 'poi', 'nor', 'neg']), same = r() < 0.6, [a, b] = [int(r, 2, 12), int(r, 2, 12)], p = int(r, 1, 9), q0 = same ? p : int(r, 1, 9), [m, k] = [int(r, -9, 9), int(r, 1, 9)]; if (!same && p === q0) return null; if (a === b) return null;
    const d = { bin: () => [`X is binomial with ${a} trials and success probability ${p / 10}. Y is binomial with ${b} trials and success probability ${q0 / 10}`, (n, x) => `$\\text{Bin}(${n}, ${tidy(x)})$`, same, [a + b, p / 10], [[a + b, (p + q0) / 10 > 1 ? round((p * q0) / 100) : (p + q0) / 10], [a * b, p / 10], [a + b, tidy((a * p + b * q0) / (10 * (a + b))).toFixed(3) * 1]]],
      gam: () => [`X is gamma with shape ${a} and rate ${p}. Y is gamma with shape ${b} and rate ${q0}`, (n, x) => `$\\text{Gamma}(${n}, ${tidy(x)})$, shape then rate`, same, [a + b, p], [[a + b, p + q0], [a + b, tidy((p + q0) / 2)], [a * b, p]]],
      poi: () => [`X is Poisson with mean ${a}. Y is Poisson with mean ${b}`, (n) => `$\\text{Poisson}(${tidy(n)})$`, true, [a + b], [[a * b], [(a + b) / 2], [round(Math.sqrt(a * a + b * b), 2)]]],
      nor: () => [`X is normal with mean ${m} and variance ${a}. Y is normal with mean ${k} and variance ${b}`, (n, x) => `$N(${n}, ${tidy(x)})$, mean then variance`, true, [m + k, a + b], [[m + k, round((Math.sqrt(a) + Math.sqrt(b)) ** 2, 2)], [m + k, (a + b) / 2], [m + k, round(Math.sqrt(a + b), 2)]]],
      neg: () => [`X counts trials up to success number ${a} when each succeeds with probability ${p / 10}. Y counts trials up to success number ${b} when each succeeds with probability ${q0 / 10}`, (n, x) => `Trials up to success ${n}, probability ${tidy(x)} each`, same, [a + b, p / 10], [[a + b, (p + q0) / 20], [a * b, p / 10], [a + b, tidy((p * q0) / 100)]]] }[fam]();
    const good = d[3], bad = d[4].filter((x) => JSON.stringify(x) !== JSON.stringify(good)).map((x) => d[1](...x)), right = d[2] ? d[1](...good) : none; const wrong = d[2] ? [none, ...sample(r, bad, 2)] : [d[1](...good), ...sample(r, bad, 2)];
    return choice(r, `${d[0]}, independent of X. What is the distribution of X + Y?`, right, wrong, d[2] ? [{ bin: 'With the same success probability, the two sets of trials are just one longer set.', gam: 'With the same rate, shapes add: one wait followed by another.', poi: 'Independent Poisson counts always add to a Poisson count.', nor: 'Independent normals always add to a normal. Means add and variances add, not standard deviations.', neg: 'With the same success probability, the second wait simply continues the first.' }[fam], `So X + Y is ${right}.`] : ['This family is closed under adding only when the second parameter matches.', `Here it is ${fam === 'gam' ? `${p} and ${q0}` : `${p / 10} and ${q0 / 10}`}, so the sum has to be found by convolution and leaves the family.`], { data: { fam, same: d[2], a, b } });
  }],
  [1700, 85, (r) => {
    const v = int(r, 1, 20), w = int(r, 1, 20), lim = Math.ceil(Math.min(v, w, Math.sqrt(v * w))) - 1, c = int(r, -lim, lim), d = v + w - 2 * c, x = Q(w - c, d), m = Q(v * w - c * c, d); if (v === w || !c) return null; const [thing, unit] = pick(r, [['length', 'mm'], ['mass', 'g'], ['temperature', 'degrees'], ['voltage', 'mV']]);
    return fraction(`Two instruments give unbiased readings X and Y of the same ${thing}. Their variances are ${v} and ${w} and their covariance is ${c} (all in ${unit} squared). You report $aX + (1 - a)Y$. Which $a$ makes the variance of the report smallest?`, x, [`The variance is $${v}a^2 + ${w}(1 - a)^2 + 2 \\cdot ${par(c)}a(1 - a)$.`, `Set the derivative to 0: $${v}a - ${w}(1 - a) + ${par(c)}(1 - 2a) = 0$, so $${d}a = ${w - c}$.`, `$a = ${T(x)}$, and the variance falls to $${T(m)}$.`], { data: { v, w, c } });
  }],
];

const pgf = [
  [1450, 65, (r) => {
    const parts = sample(r, ['bin', 'poi', 'geo'], 2), got = parts.map((k) => { const c = int(r, 2, 20), p = chance(r, [2, 4, 5, 8, 10, 20]), l = int(r, 1, 20), o = sub(1, p); return { bin: [`\\left(${T(o)} + ${T(p)}s\\right)^{${c}}`, mul(c, p), mul(c, p, o)], poi: [`e^{${l === 1 ? '' : l}(s - 1)}`, Q(l), Q(l)], geo: [`\\dfrac{${p[0]}}{${p[1]} - ${p[1] - p[0] === 1 ? '' : p[1] - p[0]}s}`, div(o, p), div(o, mul(p, p))] }[k]; }), m = add(got[0][1], got[1][1]), v = add(got[0][2], got[1][2]); if ([m, v].some((x) => Math.abs(val(x) * 100 - Math.round(val(x) * 100)) > 1e-9)) return null;
    return nums(`X has probability generating function $G(s) = ${got.map((g) => g[0]).join(' \\cdot ')}$. What are the mean and variance of X?`, [['Mean', val(m)], ['Variance', val(v)]], ['A product of generating functions belongs to a sum of independent variables.', ...parts.map((k, i) => `$${got[i][0]}$ is ${{ bin: 'binomial', poi: 'Poisson', geo: 'geometric, counting failures' }[k]}: mean $${T(got[i][1])}$, variance $${T(got[i][2])}$.`), `Add: mean ${tidy(val(m))}, variance ${tidy(val(v))}. The same comes from $G'(1)$ and $G''(1)$.`]);
  }],
  [1750, 100, (r) => {
    const b = int(r, 1, 15), c = int(r, 1, 11), a = b + c, k = int(r, 1, 4), sq2 = r() < 0.6, sh = int(r, 0, 3), at = k + sh, x = Q(c, a), ans = sq2 ? mul(k + 1, pow(Q(b, a), k), pow(x, 2)) : mul(x, pow(Q(b, a), k)); if (gcd(b, a) > 1) return null; if (!sq2 && !sh) return null; const top = c ** (sq2 ? 2 : 1), S = sh ? `s${sh > 1 ? `^${sh}` : ''}` : '';
    return fraction(`X has probability generating function $G(s) = \\dfrac{${top === 1 && S ? '' : top}${S}}{(${a} - ${b}s)${sq2 ? '^2' : ''}}$. What is $P(X = ${at})$?`, ans, [`$P(X = ${at})$ is the coefficient of $s^{${at}}$.`, `$\\dfrac{1}{${a} - ${b}s} = \\frac{1}{${a}}\\left(1 + ${T(Q(b, a))}s + \\left(${T(Q(b, a))}\\right)^2 s^2 + \\dots\\right)$`, ...(sq2 ? [`Squaring makes the coefficient of $s^n$ equal to $\\frac{1}{${a * a}}(n + 1)\\left(${T(Q(b, a))}\\right)^n$.`] : []), ...(sh ? [`The factor $${S}$ on top shifts everything by ${sh}, so take $n = ${k}$.`] : [`Take $n = ${k}$.`]), `$${T(ans)}$`], { data: { top, sh, a, b, sq2, at } });
  }],
];
const mgf = [
  [1550, 70, (r) => {
    const kinds = sample(r, ['nor', 'exp', 'gam', 'poi', 'two'], 2), got = kinds.map((k) => { const m = int(r, -5, 6), v = 2 * int(r, 1, 6), a = int(r, 2, 6), b = pick(r, [2, 4, 5, 10]), p = int(r, 1, 9), c = int(r, 1, 5); if (!m) return null; return { nor: [`e^{${m === 1 ? '' : m === -1 ? '-' : m}t + ${v / 2 === 1 ? '' : v / 2}t^2}`, m, v, 'normal'], exp: [`\\dfrac{${b}}{${b} - t}`, 1 / b, 1 / b / b, 'exponential'], gam: [`\\left(1 - \\frac{t}{${b}}\\right)^{-${a}}`, a / b, a / b / b, 'gamma'], poi: [`e^{${c === 1 ? '' : c}(e^t - 1)}`, c, c, 'Poisson'], two: [`(${(10 - p) / 10} + ${p / 10}e^{${c === 1 ? '' : c}t})`, (c * p) / 10, (c * c * p * (10 - p)) / 100, `${c} times a coin with probability ${p / 10}`] }[k]; }); if (got.includes(null)) return null; const m = got[0][1] + got[1][1], v = got[0][2] + got[1][2];
    return nums(`X has moment generating function $M(t) = ${got.map((g) => g[0]).join(' \\cdot ')}$ for $t$ near 0. What are the mean and variance of X?`, [['Mean', m, 0.002], ['Variance', v, 0.002]], ['The product is the function of a sum of two independent pieces, and it determines the distribution.', ...got.map((g) => `$${g[0]}$ is ${g[3]}: mean ${tidy(g[1])}, variance ${tidy(g[2])}.`), `Add: mean ${tidy(m)}, variance ${tidy(v)}.`]);
  }],
  [1800, 95, (r) => {
    const kind = int(r, 0, 2);
    if (kind === 0) { const m = int(r, -7, 7), v = 2 * int(r, 1, 12), n = pick(r, [3, 4]), x = n === 3 ? m ** 3 + 3 * m * v : m ** 4 + 6 * m * m * v + 3 * v * v; if (!m) return null; return num(`$M(t) = e^{${m === 1 ? '' : m === -1 ? '-' : m}t + ${v / 2 === 1 ? '' : v / 2}t^2}$ is the moment generating function of X. What is $E[X^${n}]$?`, x, [`X is normal with mean ${m} and variance ${v}. Write $X = ${m} + Y$ with Y centred.`, `$E[Y^2] = ${v}$, $E[Y^3] = 0$, $E[Y^4] = 3 \\times ${v}^2 = ${3 * v * v}$`, n === 3 ? `$(${m})^3 + 3(${m})(${v}) = ${x}$` : `$(${m})^4 + 6(${m})^2(${v}) + ${3 * v * v} = ${x}$`], { data: { nor: [m, v], n } }); }
    if (kind === 1) { const a = int(r, 1, 9), b = int(r, 2, 9), n = pick(r, [2, 3, 4]), x = Q(range(0, n - 1).reduce((s, i) => s * (a + i), 1), b ** n); return exact(`$M(t) = \\left(\\dfrac{${b}}{${b} - t}\\right)^{${a}}$ for $t < ${b}$ is the moment generating function of X. What is $E[X^${n}]$?`, x, [`Expand $\\left(1 - \\frac{t}{${b}}\\right)^{-${a}}$. The coefficient of $t^{${n}}$ is $\\binom{${a + n - 1}}{${n}}\\frac{1}{${b}^{${n}}}$.`, `$E[X^{${n}}]$ is ${n}! times that coefficient.`, `$${T(x)}$`], { data: { gam: [a, b], n } }); }
    const xs = sample(r, [-3, -2, -1, 1, 2, 3], 2).sort((a, b) => a - b), w = split(r, 10, 3), n = pick(r, [3, 4]), x = (w[1] * xs[0] ** n + w[2] * xs[1] ** n) / 10, e = (k) => `e^{${k === 1 ? '' : k === -1 ? '-' : k}t}`; return num(`$M(t) = ${w[0] / 10} + ${w[1] / 10}${e(xs[0])} + ${w[2] / 10}${e(xs[1])}$ is the moment generating function of X. What is $E[X^${n}]$?`, x, [`Read off the distribution: X is 0, ${xs[0]} or ${xs[1]} with probabilities ${w.map((y) => y / 10).join(', ')}.`, `Differentiating ${n} times at 0 gives $${w[1] / 10}(${xs[0]})^{${n}} + ${w[2] / 10}(${xs[1]})^{${n}} = ${tidy(x)}$`], { data: { pts: [[0, w[0]], [xs[0], w[1]], [xs[1], w[2]]], n } });
  }],
];
const branching = [
  [1600, 85, (r) => {
    const kids = pick(r, [[0, 1, 2], [0, 1, 2], [0, 1, 2], [0, 1, 3], [0, 2, 3], [0, 1, 3], [0, 2, 3], [0, 1, 4], [0, 2, 4]]), d = int(r, 4, kids[2] === 2 ? 18 : kids[2] === 3 ? 13 : 8), w = split(r, d, 3), g = (s) => sum(kids.map((k, i) => mul(Q(w[i], d), pow(s, k)))), one = Q(w[0], d), two = g(one), only = r() < 0.5, k = !only && d < 8 ? int(r, 1, 2) : 1, ans = only ? sub(two, one) : pow(two, k), poly3 = kids.map((n, i) => `${T(Q(w[i], d))}${n ? `s${n > 1 ? `^${n}` : ''}` : ''}`).join(' + ');
    return fraction(`Each individual independently has ${kids[0]}, ${kids[1]} or ${kids[2]} children with probabilities $${w.map((x) => T(Q(x, d))).join(', ')}$. A population starts with ${plural(k, 'individual')} in generation 0. What is the probability that generation 2 is empty${only ? ' but generation 1 is not' : ''}?`, ans, [`$G(s) = ${poly3}$. One line is gone by generation 1 with probability $G(0) = ${T(one)}$.`, `Gone by generation 2: every child's line is gone one generation later, $G(G(0)) = G\\left(${T(one)}\\right) = ${T(two)}$.`, ...(k > 1 ? [`Two separate lines: square it, $${T(ans)}$.`] : []), ...(only ? [`Take off the chance of being gone already: $${T(two)} - ${T(one)} = ${T(ans)}$`] : [])], { data: { kids, p: w.map((x) => x / d), k, only } }, 40000);
  }],
  [1900, 125, (r) => {
    const d = int(r, 5, 30), w = split(r, d, 3), k = int(r, 1, 3), [a, b, c] = w, m = Q(b + 2 * c, d), x = a >= c ? Q(1) : Q(a, c), ans = pow(x, k); if (a >= c && r() < 0.85) return null;
    return exact(`Each individual independently has 0, 1 or 2 children with probabilities $${T(Q(a, d))}$, $${T(Q(b, d))}$, $${T(Q(c, d))}$. A population starts with ${plural(k, 'individual')}. What is the probability that it eventually dies out?`, ans, [`The mean number of children is $${T(m)}$, ${val(m) > 1 ? 'above 1, so survival is possible' : 'not above 1, so extinction is certain'}.`, `One line dies out with the smallest root of $s = ${T(Q(a, d))} + ${T(Q(b, d))}s + ${T(Q(c, d))}s^2$ in $[0, 1]$.`, `The roots are 1 and $${T(Q(a, c))}$, so take $${T(x)}$.`, ...(k > 1 ? [`All ${k} separate lines must die out: $\\left(${T(x)}\\right)^{${k}} = ${T(ans)}$`] : [])], { data: { p: [a / d, b / d, c / d], k } });
  }],
];

const tails = [
  [1450, 65, (r) => {
    const m = int(r, 2, 40), s = int(r, 1, 12), a = m + int(r, 1, 40), mk = Q(m, a), ch = Q(s * s, (a - m) ** 2), ans = val(mk) < val(ch) ? mk : ch; if (Math.abs(val(mk) - val(ch)) < 0.02) return null; const what = pick(r, ['the number of visitors in an hour', 'the number of faults in a cable', 'a waiting time in minutes', 'a daily rainfall in mm', 'the size of a queue']);
    return fraction(`X, ${what}, is never negative. It has mean ${m} and standard deviation ${s}. You may use Markov's inequality on X, or Chebyshev's on its distance from the mean. What is the smaller of the two bounds on $P(X \\ge ${a})$?`, ans, [`Markov: $${red(m, a)}$`, `$X \\ge ${a}$ puts X at least ${a - m} from its mean. Chebyshev: $\\frac{${s}^2}{${a - m}^2} = ${T(ch)}$${val(ch) >= 1 ? ', which says nothing' : ''}.`, `The smaller is $${T(ans)}$.`]);
  }],
  [1750, 95, (r) => {
    const lo = int(r, 0, 20), hi = lo + int(r, 10, 60), m = int(r, lo + 3, hi - 3), a = int(r, lo + 1, hi - 1), up = a > m, x = up ? Q(m - lo, a - lo) : Q(m - a, hi - a); if (a === m || (up && a >= hi)) return null;
    const what = pick(r, ['exam marks', 'journey times in minutes', 'parcel weights in kg', 'battery lives in hours', 'seedling heights in mm']);
    return fraction(`A set of ${what} all lie between ${lo} and ${hi}, with mean ${m}. Nothing else is known. What is the best ${up ? 'upper' : 'lower'} bound on the fraction that are ${a} or more?`, x, up ? [`Apply Markov to the distance above ${lo}, which is never negative and has mean ${m - lo}.`, `$P(X \\ge ${a}) \\le ${red(m - lo, a - lo)}$`, `It is reached when everything sits at ${lo} or at ${a}.`] : [`Apply Markov to the distance below ${hi}, which is never negative and has mean ${hi - m}.`, `$P(X < ${a}) \\le ${red(hi - m, hi - a)}$, so at least $${T(x)}$ are ${a} or more.`, `It is approached when everything sits at ${hi} or just below ${a}.`], { data: { lo, hi, m, a } });
  }],
];
const expBounds = [
  [1650, 85, (r) => {
    const lo = int(r, -5, 5), w = int(r, 1, 10), eps = (w * int(r, 2, 12)) / 100, al = pick(r, [1, 2, 5, 10]), x = (w * w * Math.log(200 / al)) / (2 * eps * eps); if (Math.abs(x - Math.round(x)) < 0.05) return null; const n = Math.ceil(x);
    return num(`Independent readings each lie in $[${lo}, ${lo + w}]$. Using Hoeffding's inequality for the average, how many readings guarantee that it is within ${tidy(eps)} of the true mean with probability at least ${cent(100 - al)}?`, n, [`$P(|\\bar X - \\mu| \\ge \\varepsilon) \\le 2e^{-2n\\varepsilon^2/(b-a)^2}$ with $b - a = ${w}$ and $\\varepsilon = ${tidy(eps)}$.`, `Need $2e^{-${tidy((2 * eps * eps) / w / w)}n} \\le ${cent(al)}$, so $n \\ge \\dfrac{\\ln ${200 / al}}{${tidy((2 * eps * eps) / w / w)}} \\approx ${x.toFixed(1)}$.`, `Round up: ${n}`], { near: Math.max(1, Math.round(n / 500)), data: { w, eps, al: al / 100 } });
  }],
  [1900, 120, (r) => {
    const k = int(r, 0, 2);
    if (k === 0) { const n = 10 * int(r, 2, 20), p = chance(r, [2, 3, 4, 5]), a = int(r, Math.floor(n * val(p)) + 2, Math.min(n - 1, Math.ceil(n * val(p) + 0.25 * n))), x = div(mul(a, sub(1, p)), mul(n - a, p)); return exact(`X is the number of successes in ${n} independent trials, each with probability $${T(p)}$. For which value of $e^t$ is the Chernoff bound $P(X \\ge ${a}) \\le e^{-${a}t}\\,E[e^{tX}]$ smallest?`, x, [`$E[e^{tX}] = \\left(${T(sub(1, p))} + ${T(p)}e^t\\right)^{${n}}$. Take logs and differentiate in $t$.`, `$${n} \\cdot \\dfrac{${T(p)}e^t}{${T(sub(1, p))} + ${T(p)}e^t} = ${a}$: the tilted mean must equal ${a}.`, `$e^t = \\dfrac{${a} \\cdot ${T(sub(1, p))}}{${n - a} \\cdot ${T(p)}} = ${T(x)}$`], { data: { t: 'bin', n, p: val(p), a } }); }
    if (k === 1) { const l = int(r, 2, 12), a = l + int(r, 1, 20), p = int(r, 2, 6); if (a % p === 0) return null; return fraction(`X is the sum of ${p} independent Poisson counts, each with mean ${l}. For which value of $e^t$ is the Chernoff bound $P(X \\ge ${p * l + a}) \\le e^{-${p * l + a}t}\\,E[e^{tX}]$ smallest?`, Q(p * l + a, p * l), [`X is Poisson with mean ${p * l}, so $E[e^{tX}] = e^{${p * l}(e^t - 1)}$.`, `Minimise $${p * l}(e^t - 1) - ${p * l + a}t$: set $${p * l}e^t = ${p * l + a}$.`, `$e^t = ${T(Q(p * l + a, p * l))}$`], { data: { t: 'poi', l: p * l, a: p * l + a } }); }
    const n = int(r, 2, 20), b = int(r, 1, 6), a = int(r, Math.floor(n / b) + 1, Math.floor(n / b) + 12), x = sub(b, Q(n, a)); return exact(`X is the sum of ${n} independent exponential waits, each with rate ${b}. For which $t$ is the Chernoff bound $P(X \\ge ${a}) \\le e^{-${a}t}\\,E[e^{tX}]$ smallest?`, x, [`$E[e^{tX}] = \\left(\\dfrac{${b}}{${b} - t}\\right)^{${n}}$ for $t < ${b}$.`, `Minimise $-${n}\\ln(${b} - t) - ${a}t$: set $\\dfrac{${n}}{${b} - t} = ${a}$.`, `$t = ${b} - ${T(Q(n, a))} = ${T(x)}$`], { data: { t: 'gam', n, b, a } });
  }],
];
const boundProof = [
  [1750, 110, (r) => {
    const m = int(r, 2, 30), v = int(r, 2, 40), k = int(r, 2, 12), t = int(r, 1, 6), B = Q(v + t * t, (k + t) ** 2); if (val(B) >= 1 || t === v) return null;
    return flawed(r, { claim: `X has mean ${m} and variance ${v}. Then $P(X \\ge ${m + k}) \\le ${T(B)}$.`, lines: [`Let $Y = X - ${m}$. Then $E[Y] = 0$ and $E[Y^2] = ${v}$.`, `If $X \\ge ${m + k}$ then $Y + ${t} \\ge ${k + t} > 0$, so $(Y + ${t})^2 \\ge ${(k + t) ** 2}$.`, `So $P(X \\ge ${m + k}) \\le P\\left((Y + ${t})^2 \\ge ${(k + t) ** 2}\\right)$.`, `By Markov's inequality this is at most $E[(Y + ${t})^2] / ${(k + t) ** 2}$.`, `$E[(Y + ${t})^2] = ${v + t * t}$, which gives the claim.`],
      faults: [
        { at: 0, lines: [`Let $Y = X - ${m}$. Then $E[Y] = 0$ and $E[Y^2] = ${v} - ${m * m}$.`], why: 'Centring already accounts for the mean: E[Y²] is the variance itself.' },
        { at: 1, lines: [`$X \\ge ${m + k}$ happens exactly when $(Y + ${t})^2 \\ge ${(k + t) ** 2}$.`, `So $P(X \\ge ${m + k}) = P\\left((Y + ${t})^2 \\ge ${(k + t) ** 2}\\right)$.`], why: 'The square is also large when Y is very negative, so the events are not the same.' },
        { at: 3, lines: [`Equally $P(X \\ge ${m + k}) = P(Y + ${t} \\ge ${k + t})$, which by Markov's inequality is at most $E[Y + ${t}] / ${k + t}$.`, `$E[Y + ${t}] = ${t}$, so $P(X \\ge ${m + k}) \\le ${T(Q(t, k + t))}$, and this gives the claim.`], why: 'Markov needs a variable that is never negative, and this one can be negative.' },
        { at: 4, lines: [`$E[(Y + ${t})^2] = (E[Y] + ${t})^2 = ${t * t}$, which is at most ${v + t * t} and gives the claim.`], why: 'The mean of a square is not the square of the mean: the variance is missing.' },
      ], decoys: ['The argument needs X to be normal.', 'Markov’s inequality needs independent observations.', `The number ${t} cannot be chosen freely: only one value makes the bound true.`, 'Taking off the mean changes the variance.'], steps: [`The number ${t} is free: each choice gives a valid bound, some tighter than others.`, `At the end: $(${v} + ${t}^2) / (${k} + ${t})^2 = ${T(B)}$`], data: { t: 'bound', m, v, k, s: t } });
  }],
];

const sampleSize = [
  [1450, 60, (r) => {
    const poll = r() < 0.12, sd = int(r, 1, 35), eps = poll ? int(r, 1, 9) / 100 : pick(r, [0.2, 0.25, 0.4, 0.5, 0.8, 1, 1.2, 1.5, 2, 2.5, 3]), al = pick(r, [1, 2, 4, 5, 10, 20]), v = poll ? 0.25 : sd * sd, x = tidy(v / (eps * eps * (al / 100))), n = Math.ceil(x - 1e-7); if (n < 10) return null;
    return num(poll ? `A poll will estimate an unknown proportion. Using Chebyshev's inequality and the worst case, how many independent answers guarantee an estimate within ${eps} of the truth with probability at least ${cent(100 - al)}? Give the smallest such number.` : `Independent readings have standard deviation ${sd}. Using Chebyshev's inequality, what is the smallest number of readings that guarantees an average within ${eps} of the true mean with probability at least ${cent(100 - al)}?`, n, [`The average has variance $\\sigma^2/n$${poll ? ', and $\\sigma^2 = p(1-p)$ is at most $\\frac14$' : ` with $\\sigma^2 = ${v}$`}.`, `Chebyshev: $\\dfrac{${v}}{n \\times ${tidy(eps * eps)}} \\le ${cent(al)}$`, `$n \\ge ${round(x, 2)}$, so ${n}.`], { data: { v, eps, al: al / 100 } });
  }],
  [1550, 65, (r) => {
    const k = int(r, 10, 60), h = int(r, 0, k), p = pick(r, [0.5, 0.5, 0.2, 0.25, 0.4, 0.6, 0.75, 0.8]), n = k * pick(r, [2, 4, 5, 10, 20]), eps = pick(r, [0.01, 0.02, 0.05]), gap = Math.abs(h - k * p), ask = r() < 0.5; if (gap < 3 || Math.abs(gap / eps - Math.round(gap / eps)) > 1e-6) return null;
    if (ask) return dp(`A coin lands heads with probability ${p}. The first ${k} tosses give ${h} heads. What is the expected proportion of heads after ${n} tosses in all, given that start?`, (h + (n - k) * p) / n, 3, ['The coin has no memory, so the other tosses behave as usual.', `Expected heads: $${h} + ${n - k} \\times ${p} = ${tidy(h + (n - k) * p)}$`, `Divide by ${n}: ${((h + (n - k) * p) / n).toFixed(4)}. The odd start is diluted, not paid back.`], { data: { k, h, p, n } });
    const N = Math.round(gap / eps); if (N <= k) return null; return num(`A coin lands heads with probability ${p}. The first ${k} tosses give ${h} heads. After how many tosses in all does the expected proportion of heads, given that start, first come within ${eps} of ${p}? Exactly ${eps} away counts.`, N, [`After $n$ tosses the expected number of heads is $${p}n ${h > k * p ? '+' : '-'} ${tidy(gap)}$. The surplus of the start never changes.`, `The expected proportion is off by $${tidy(gap)}/n$.`, `$${tidy(gap)}/n \\le ${eps}$ from $n = ${N}$. The surplus is diluted, not paid back.`], { data: { k, h, p, eps } });
  }],
];
const longRun = [
  [1750, 90, (r) => {
    const g = pick(r, [0.8, 0.85, 0.9, 0.95, 1.05, 1.1, 1.2, 0.75, 0.98, 1.02]), k = pick(r, [1.25, 1.6, 2, 2.5, 4, 0.5]), u = tidy(g * k), d = tidy(g / k), S = 100 * int(r, 1, 30), n = pick(r, [2, 3, 4, 10]); if (u === d || Math.abs(u * 1000 - Math.round(u * 1000)) > 1e-6 || Math.abs(d * 1000 - Math.round(d * 1000)) > 1e-6) return null;
    const mean = tidy((u + d) / 2);
    return nums(`Each year an investment of £${S} is multiplied by ${Math.max(u, d)} or by ${Math.min(u, d)}, each with probability 0.5, independently. By what factor does its expected value grow each year? And what is the limit of $(W_n/${S})^{1/n}$, where $W_n$ is its value after $n$ years?`, [['Factor for the mean', mean, 0.002], ['Long-run limit', g, 0.002]], [`Mean factor: $(${u} + ${d})/2 = ${mean}$. Years are independent, so means multiply.`, 'The logs of the yearly factors are independent with the same distribution, so the law of large numbers applies to their average.', `$(W_n/${S})^{1/n} \\to e^{E[\\ln F]} = \\sqrt{${u} \\times ${d}} = ${g}$, almost surely.`, `Compare ${mean} and ${g}: a few lucky paths carry the mean, and a typical path follows the limit.`], { data: { u, d } });
  }],
];

const clt = [
  [1500, 80, (r) => {
    if (r() < 0.5) { const n = pick(r, [16, 25, 36, 49, 64, 81, 100, 144, 225, 400]), m = int(r, 2, 60), s = int(r, 1, 15), z = pick(r, [-20, -15, -10, -5, 5, 8, 10, 12, 15, 18, 20]) / 10, c = tidy(n * m + z * s * Math.sqrt(n)); return dp(`${n} independent weights each have mean ${m} and standard deviation ${s}, in kg. Using the central limit theorem and the table, what is the probability that their total is over ${c} kg?`, upper(z), 3, [`Total: mean $${n} \\times ${m} = ${n * m}$, standard deviation $${s}\\sqrt{${n}} = ${s * Math.sqrt(n)}$.`, `$z = (${c} - ${n * m}) / ${s * Math.sqrt(n)} = ${z}$`, `$P(Z > ${z}) = ${upper(z).toFixed(4)}$. Weights are continuous, so there is no continuity correction.`], { show: phiTable(r, [z]) }); }
    const [n, p] = pick(r, [[100, 0.5], [100, 0.2], [100, 0.8], [100, 0.1], [100, 0.9], [400, 0.5], [400, 0.2], [400, 0.8], [400, 0.1], [225, 0.2], [225, 0.8], [900, 0.5], [900, 0.2], [900, 0.1], [64, 0.5], [144, 0.5], [600, 0.4], [600, 0.6], [150, 0.4], [150, 0.6], [225, 0.1], [256, 0.5], [400, 0.9]]), sd = Math.sqrt(n * p * (1 - p)), k = Math.round(n * p + sd * (int(r, -16, 16) / 10)), least = r() < 0.5, cut = least ? k - 0.5 : k + 0.5, z = round((cut - n * p) / sd, 2), P = least ? upper(z) : 1 - upper(z); if (Math.abs(z) < 0.05) return null;
    return dp(`A trial succeeds with probability ${p}. It is repeated ${n} times, independently. Using the normal approximation with the continuity correction and the table, what is the probability of ${least ? 'at least' : 'at most'} ${k} successes?`, P, 3, [`Mean ${round(n * p, 2)}, standard deviation $\\sqrt{${round(n * p * (1 - p), 2)}} = ${round(sd, 2)}$.`, `${least ? 'At least' : 'At most'} ${k} is a block of whole numbers whose edge is at ${cut}.`, `$z = (${cut} - ${round(n * p, 2)}) / ${round(sd, 2)} \\approx ${z}$`, `Probability ${P.toFixed(4)}`], { show: phiTable(r, [z]), near: 0.0025 });
  }],
  [1800, 105, (r) => {
    const p = int(r, 25, 75), [z, pc] = pick(r, [[1.28, 10], [1.645, 5], [1.96, 2.5], [2.326, 1]]), c = p + pick(r, [-1, 1]) * int(r, 2, 10), gap = Math.abs(p - c) / 100; const x = (z / gap) ** 2 * (p / 100) * (1 - p / 100), n = Math.ceil(x); if (Math.abs(x - Math.round(x)) < 0.02 || n < 20) return null;
    return num(`In truth ${p}% of voters back a plan. A poll asks $n$ of them at random. Using the normal approximation with no continuity correction, how large must $n$ be for the chance that the poll shows ${p > c ? 'less' : 'more'} than ${c}% support to be at most ${pc}%? Use $P(Z > ${z}) = ${pc / 100}$.`, n, [`The sample proportion has standard deviation $\\sqrt{${p / 100} \\times ${tidy(1 - p / 100)}/n}$.`, `${c}% must lie at least ${z} of these from ${p}%: $${tidy(gap)}\\sqrt{n} \\ge ${z}\\sqrt{${tidy((p / 100) * (1 - p / 100))}}$`, `$n \\ge ${x.toFixed(1)}$, so ${n}.`], { near: Math.max(1, Math.ceil(n / 300)), data: { p, c, z } });
  }],
];
const berry = [
  [1700, 95, (r) => {
    const [a, b, k, l] = pick(r, [[1, 5, 1, 2], [1, 10, 1, 3], [9, 25, 3, 4], [1, 17, 1, 4], [4, 13, 2, 3], [1, 26, 1, 5], [4, 29, 2, 5], [16, 25, 4, 3], [4, 5, 2, 1], [9, 10, 3, 1]]), w = int(r, 5, 400), n = w * w, ratio = Q(a * a + (b - a) ** 2, k * l * b), ans = (0.4748 * val(ratio)) / w;
    return dp(`$${row(n)}$ are independent, each 1 with probability $${T(Q(a, b))}$ and otherwise 0. The Berry-Esseen bound on the error of the normal approximation is $0.4748\\,\\rho / (\\sigma^3\\sqrt{n})$ with $\\rho = E|X - \\mu|^3$. What is it here?`, ans, 4, [`$\\rho = pq^3 + qp^3 = pq(p^2 + q^2)$ and $\\sigma^3 = (pq)^{3/2}$, so $\\rho/\\sigma^3 = (p^2 + q^2)/\\sqrt{pq}$.`, `$\\sqrt{pq} = ${T(Q(k * l, b))}$ and $p^2 + q^2 = ${T(Q(a * a + (b - a) ** 2, b * b))}$, giving $${T(ratio)}$.`, `$0.4748 \\times ${T(ratio)} \\div ${w} = ${ans.toFixed(4)}$`], { near: 0.0003, data: { p: a / b, n } });
  }],
];

const MODES = (p, a, l1, l2) => (!p ? 'None of the three' : `In probability${a ? ', almost surely' : ''}${l2 ? ' and in $L^2$' : l1 ? ' and in $L^1$ but not in $L^2$' : ', but not in $L^1$'}${a ? '' : ', and not almost surely'}`);
const modes = [
  [1700, 85, (r) => {
    const d = int(r, 1, 7), a = Q(int(r, 0, 2 * d), d), b = Q(int(r, 1, 3 * d), d), c = int(r, 1, 9), pa = val(b) > 1, l1 = val(a) < val(b), l2 = 2 * val(a) < val(b), pw = (x) => (x[0] === 0 ? '1' : `n^{${T(x)}}`);
    const wrong = [[1, 1], [1, 0]].flatMap(([p]) => [0, 1].flatMap((s) => [[0, 0], [1, 0], [1, 1]].map(([u, v]) => MODES(p, s, u, v))));
    return choice(r, `$X_1, X_2, \\dots$ are independent. $X_n$ equals $${c === 1 && a[0] ? '' : c}${a[0] || c === 1 ? (a[0] ? pw(a) : '') : ''}$ with probability $n^{-${T(b)}}$, and 0 otherwise. In which senses does $X_n \\to 0$?`, MODES(1, pa, l1, l2), wrong, [`$P(X_n \\ne 0) = n^{-${T(b)}} \\to 0$, so it converges in probability.`, `$\\sum n^{-${T(b)}}$ ${pa ? 'converges, so by the first Borel-Cantelli lemma only finitely many are nonzero: almost sure convergence.' : 'diverges and the variables are independent, so by the second Borel-Cantelli lemma infinitely many are nonzero: not almost surely.'}`, `$E|X_n| = ${c === 1 ? '' : c}n^{${T(sub(a, b))}}$ ${l1 ? 'tends to 0' : 'does not tend to 0'}.`, `$E[X_n^2] = ${c === 1 ? '' : c * c}n^{${T(sub(mul(2, a), b))}}$ ${l2 ? 'tends to 0' : 'does not tend to 0'}.`], { data: { a: val(a), b: val(b) } });
  }],
  [1950, 120, (r) => {
    const c = pick(r, [1, 2, 3, 4, 5]), d = pick(r, [1, 2, 4, 5]), m = int(r, 4, 7), b = int(r, 3, 12), a = int(r, 1, b - 1), j = Math.floor((a * 2 ** m) / b), n = 2 ** m + j, h = Q(d, c); if (gcd(a, b) > 1 || gcd(c, d) > 1 || (a * 2 ** m) % b === 0 || !Number.isInteger((c / d) * 100)) return null;
    return nums(`Write each $n \\ge 1$ as $n = 2^m + j$ with $0 \\le j < 2^m$. On $[0, 1)$ with length as probability, let $X_n = 2^{${val(h) === 1 ? 'm' : `${T(h)}m`}}$ on $\\left[\\frac{j}{2^m}, \\frac{j+1}{2^m}\\right)$ and 0 elsewhere. Which $n$ from ${2 ** m} to ${2 ** (m + 1) - 1} has $X_n \\ne 0$ at $\\omega = ${T(Q(a, b))}$? And for $p > 0$, $E|X_n|^p \\to 0$ exactly when $p$ is below what value?`, [['n', n], ['Critical p', c / d]], [`Here $m = ${m}$, and $j$ is $${T(Q(a, b))} \\times ${2 ** m}$ rounded down: ${j}. So $n = ${2 ** m} + ${j} = ${n}$.`, `$E|X_n|^p = 2^{${val(h) === 1 ? '' : `${T(h)}`}pm} \\cdot 2^{-m}$, which tends to 0 exactly when $${val(h) === 1 ? '' : T(h)}p < 1$.`, `Critical value: ${c / d}`, 'Each block of $n$ hits every $\\omega$ once, so $X_n \\to 0$ in probability but at no single $\\omega$.'], { data: { a, b, m, h: val(h) } });
  }],
];
const delta = [
  [1600, 75, (r) => {
    const th = int(r, 2, 25), s2 = int(r, 1, 60), k = pick(r, [0, 0, 0, 1, 1, 1, 2, 2, 3, 3, 3, 4]), pr = chance(r, [3, 4, 5]), n = pick(r, [2, 3]);
    if (k === 4) { const x = div(pr, pow(sub(1, pr), 3)), y = div(1, mul(pr, sub(1, pr))), o = r() < 0.5; return exact(`$\\hat p$ is the proportion of successes in $n$ independent trials with success probability $${T(pr)}$. What is the limiting variance of $\\sqrt n\\left(g(\\hat p) - g(p)\\right)$ when $g(x) = ${o ? 'x/(1 - x)' : '\\ln\\left(x/(1 - x)\\right)'}$?`, o ? x : y, [`$\\sqrt n(\\hat p - p)$ has limiting variance $p(1 - p) = ${T(mul(pr, sub(1, pr)))}$.`, `$g'(p) = ${o ? '1/(1 - p)^2' : '1/(p(1 - p))'} = ${T(o ? pow(sub(1, pr), -2) : y)}$`, `Multiply by the square of the slope: $${T(o ? x : y)}$`], { data: { p: val(pr), o } }); }
    const [g, d] = [['\\ln x', Q(1, th)], [`x^${n}`, Q(n * th ** (n - 1))], ['1/x', Q(-1, th * th)], ['\\sqrt{x}', null]][k], v = k === 3 ? Q(s2, 4 * th) : mul(d, d, s2);
    return exact(`$\\sqrt n(T_n - ${th})$ converges in distribution to $N(0, ${s2})$, where ${s2} is the variance. What is the variance of the limit of $\\sqrt n\\left(g(T_n) - g(${th})\\right)$ for $g(x) = ${g}$?`, v, [`Near ${th}, $g$ is nearly a straight line with slope $g'(${th})$, and that is all that survives in the limit.`, `$g'(${th})^2 = ${k === 3 ? T(Q(1, 4 * th)) : T(mul(d, d))}$`, `$${s2} \\times ${k === 3 ? T(Q(1, 4 * th)) : T(mul(d, d))} = ${T(v)}$`], { data: { k, th, s2, n } });
  }],
  [1800, 90, (r) => {
    const m = int(r, 1, 9), s = int(r, 1, 6), a = int(r, 2, 9), b = int(r, 1, 9), kind = int(r, 0, 2);
    const [say, mean, v, how] = [[`Y_n = ${a}Z_n + ${co(b)}\\bar X_n^{\\,2}`, b * m * m, a * a, `$\\bar X_n^2 \\to ${m * m}$, so the second term becomes the constant ${b * m * m}.`], [`Y_n = \\bar X_n Z_n - ${b}`, -b, m * m, `$\\bar X_n \\to ${m}$, so $Y_n$ behaves like $${co(m)}Z - ${b}$.`], [`Y_n = \\dfrac{S_n Z_n}{\\bar X_n} + ${b}`, b, (s * s) / (m * m), `$S_n \\to ${s}$ and $\\bar X_n \\to ${m}$, so $Y_n$ behaves like $${s === m ? "" : T(Q(s, m))}Z + ${b}$.`]][kind]; if (Math.abs(v * 1000 - Math.round(v * 1000)) > 1e-6) return null;
    return nums(`$X_1, X_2, \\dots$ are independent with the same distribution, mean ${m} and standard deviation ${s}. $\\bar X_n$ and $S_n$ are the sample mean and sample standard deviation, and $Z_n = \\sqrt n(\\bar X_n - ${m})/S_n$. $${say}$ has a normal limit. What are its mean and variance?`, [['Mean', mean], ['Variance', v]], ['By the central limit theorem and Slutsky, $Z_n \\to N(0, 1)$ in distribution. Putting $S_n$ for $\\sigma$ makes no difference.', how, 'Slutsky allows this because those limits are constants.', `Mean ${mean}, variance ${tidy(v)}`], { data: { m, s, a, b, kind } });
  }],
];

// ---------- Chains. Rows of P add to 1; a distribution is a row vector.
/** Solve A x = b exactly. */
function solve(A, b) {
  const n = b.length, M = A.map((row, i) => [...row.map(q), q(b[i])]);
  for (let c = 0; c < n; c++) { const p = range(c, n - 1).find((i) => M[i][c][0]); if (p === undefined) return null; [M[c], M[p]] = [M[p], M[c]]; const k = M[c][c]; M[c] = M[c].map((x) => div(x, k)); for (let i = 0; i < n; i++) if (i !== c && M[i][c][0]) { const f = M[i][c]; M[i] = M[i].map((x, j) => sub(x, mul(f, M[c][j]))); } }
  return M.map((row) => row[n]);
}
const stationary = (P) => { const n = P.length; return solve(range(0, n - 1).map((j) => (j === n - 1 ? Array(n).fill(1) : range(0, n - 1).map((i) => sub(P[i][j], i === j ? 1 : 0)))), range(0, n - 1).map((j) => (j === n - 1 ? 1 : 0))); };
const row10 = (r, n) => { const w = split(r, 10 + n, n).map((x) => x - 1); return w; };
const chainShow = (P) => ({ table: { head: ['from \\ to', ...P.map((_, i) => String(i + 1))], rows: P.map((row, i) => [i + 1, ...row]) } });
const chain3 = (r) => [0, 1, 2].map(() => row10(r, 3));

const steps = [
  [1400, 75, (r) => {
    const P = chain3(r), i = int(r, 0, 2), j = int(r, 0, 2), ans = [0, 1, 2].reduce((s, k) => s + P[i][k] * P[k][j], 0); if (!ans || P.some((row) => row.filter(Boolean).length < 2)) return null;
    return num(`The table gives the one-step probabilities of a Markov chain. It is in state ${i + 1} now. What is the probability that it is in state ${j + 1} two steps from now?`, ans / 100, [`Add over the state in between: $\\sum_k P_{${i + 1}k}P_{k${j + 1}}$`, `$${[0, 1, 2].map((k) => `${P[i][k] / 10} \\times ${P[k][j] / 10}`).join(' + ')} = ${ans / 100}$`], { show: chainShow(P.map((row) => row.map((x) => x / 10))) });
  }],
  [1700, 100, (r) => {
    const a = int(r, 1, 9), b = int(r, 1, 9), l = tidy(1 - (a + b) / 10), n = int(r, 3, 6), s = int(r, 0, 1), pi = b / (a + b), ans = s ? pi - pi * l ** n : pi + (1 - pi) * l ** n; if (Math.abs(l) < 0.15 || Math.abs(l) > 0.85) return null; const [x, y] = pick(r, [['dry', 'wet'], ['clear', 'foggy'], ['calm', 'busy'], ['warm', 'cold']]);
    return dp(`A system is ${x} or ${y} each day. After a ${x} day the next is ${y} with probability ${a / 10}. After a ${y} day the next is ${x} with probability ${b / 10}. Today is ${s ? y : x}. What is the probability that it is ${x} ${n} days from now?`, ans, 3, [
      `The long-run share of ${x} days is $\\frac{${b / 10}}{${a / 10} + ${b / 10}} = ${T(Q(b, a + b))}$.`, `Each step multiplies the distance from that by $1 - ${a / 10} - ${b / 10} = ${l}$.`, `Now the distance is $${s ? '-' : ''}${T(s ? Q(b, a + b) : Q(a, a + b))}$, so after ${n} steps: $${T(Q(b, a + b))} ${s ? '-' : '+'} ${T(s ? Q(b, a + b) : Q(a, a + b))} \\times (${l})^{${n}} = ${ans.toFixed(4)}$`], { data: { a: a / 10, b: b / 10, n, s } });
  }],
];
/** Reachability, closed classes and periods of a small directed graph given as lists of targets. */
function classesOf(out) {
  const n = out.length, reach = out.map((_, i) => { const seen = new Set([i]), todo = [i]; while (todo.length) for (const j of out[todo.pop()]) if (!seen.has(j)) { seen.add(j); todo.push(j); } return seen; });
  const cls = out.map((_, i) => range(0, n - 1).filter((j) => reach[i].has(j) && reach[j].has(i))), closed = out.map((_, i) => cls[i].length === reach[i].size);
  const period = (s) => { const d = Array(n).fill(null); d[s] = 0; const todo = [s]; let g = 0; while (todo.length) { const i = todo.pop(); for (const j of out[i]) if (cls[s].includes(j)) { if (d[j] === null) { d[j] = d[i] + 1; todo.push(j); } else g = gcd(g, d[i] + 1 - d[j]); } } return Math.abs(g); };
  return { count: new Set(cls.map(String)).size, cls, closed, period };
}
const structure = [
  [1550, 80, (r) => {
    const n = 6, out = range(0, n - 1).map((i) => sample(r, range(0, n - 1), pick(r, [1, 1, 2, 2])).sort((a, b) => a - b)), c = classesOf(out), rec = c.closed.filter(Boolean).length, cl = new Set(c.cls.filter((_, i) => c.closed[i]).map(String)).size; if (c.count < 2 || c.count > 5) return null;
    const groups = [...new Set(c.cls.map((x) => x.map((i) => i + 1).join(', ')))];
    return nums('A Markov chain on states 1 to 6 can move as the table shows, each listed move having positive probability. How many communicating classes does it have? How many states are recurrent?', [['Classes', c.count], ['Recurrent states', rec]], [`Two states share a class when each can reach the other. The classes: ${groups.map((x) => `{${x}}`).join(', ')}.`, `A finite class is recurrent exactly when no move leaves it. ${cl === 1 ? 'One class is' : `${cl} classes are`} closed.`, `Recurrent states: ${list(c.closed.flatMap((x, i) => (x ? [i + 1] : [])))}, so ${rec}.`], { show: { table: { head: ['from', 'can go to'], rows: out.map((o, i) => [i + 1, o.map((j) => j + 1).join(', ')]) } } });
  }],
  [1800, 90, (r) => {
    const n = 7, out = range(0, n - 1).map((i) => [(i + 1) % n]); const len = int(r, 4, 7); out.length = len; out[len - 1] = [0]; for (let k = int(r, 1, 2); k > 0; k--) { const i = int(r, 0, len - 1), j = int(r, 0, len - 1); if (!out[i].includes(j)) out[i].push(j); } const c = classesOf(out), d = c.period(0); if (c.count !== 1) return null; if (d === 1 && r() < 0.6) return null; const name = shuffle(r, range(1, len)), s = int(r, 0, len - 1), T0 = Array(len).fill(false); T0[s] = true; const seen = []; let cur = T0; for (let t = 1; t <= 14; t++) { const nx = Array(len).fill(false); cur.forEach((x, i) => x && out[i].forEach((j) => { nx[j] = true; })); cur = nx; if (cur[s]) seen.push(t); }
    const rows = range(0, len - 1).map((i) => [name[i], out[i].map((j) => name[j]).sort((a, b) => a - b).join(', ')]).sort((a, b) => a[0] - b[0]);
    return num(`A Markov chain on states 1 to ${len} can move as the table shows, each listed move having positive probability. What is the period of state ${name[s]}?`, d, [`From state ${name[s]} the chain can be back after these numbers of steps: ${seen.slice(0, 5).join(', ')} and so on.`, `The period is the greatest common divisor of all return times, not the shortest one.`, `Here that is ${d}${d === 1 ? ', so the state is aperiodic' : ''}. All states in one class share it.`], { show: { table: { head: ['from', 'can go to'], rows } } });
  }],
];
const stationaryQ = [
  [1550, 95, (r) => {
    const n = 4, up = range(0, 2).map(() => int(r, 1, 6)), dn = range(0, 2).map(() => int(r, 1, 6)), P = range(0, 3).map((i) => { const u = i < 3 ? up[i] : 0, d = i ? dn[i - 1] : 0; return u + d > 10 ? null : range(0, 3).map((j) => (j === i + 1 ? u : j === i - 1 ? d : j === i ? 10 - u - d : 0)); }); if (P.includes(null)) return null; const w = [Q(1)]; for (let i = 0; i < 3; i++) w.push(mul(w[i], Q(up[i], dn[i]))); const tot = sum(w), i = int(r, 0, 3), ret = r() < 0.5, pi = div(w[i], tot), ans = ret ? div(1, pi) : pi; if (tot[0] > 400) return null;
    return exact(`The table gives the one-step probabilities of a Markov chain. ${ret ? `Starting in state ${i + 1}, what is the expected number of steps until it first returns to state ${i + 1}?` : `In the long run, what fraction of the time does it spend in state ${i + 1}?`}`, ans, [`It only moves between neighbours, so in the long run crossings balance: $\\pi_1 \\cdot ${up[0] / 10} = \\pi_2 \\cdot ${dn[0] / 10}$, and so on.`, `So $\\pi$ is proportional to $${w.map(T).join(', ')}$, which adds to $${T(tot)}$.`, `$\\pi_{${i + 1}} = ${T(pi)}$`, ...(ret ? [`The mean return time is $1/\\pi_{${i + 1}} = ${T(ans)}$.`] : [])], { show: chainShow(P.map((row) => row.map((x) => x / 10))), data: { i, ret } });
  }],
  [1800, 130, (r) => {
    const P = chain3(r).map((row) => row.map((x) => Q(x, 10))); if (P.flat().some((x) => !x[0])) return null; const pi = stationary(P); if (!pi) return null; const i = int(r, 0, 2), d = pi.map((x) => x[1]).reduce(lcm); if (d > 250) return null; const w = pi.map((x) => val(mul(x, d)));
    return fraction(`The table gives the one-step probabilities of a Markov chain. What is the stationary probability of state ${i + 1}?`, pi[i], ['Solve $\\pi P = \\pi$ with the entries of $\\pi$ adding to 1. One of the three balance equations is redundant.', `Balance at state 1: $${T(sub(1, P[0][0]))}\\pi_1 = ${T(P[1][0])}\\pi_2 + ${T(P[2][0])}\\pi_3$. Balance at state 2: $${T(sub(1, P[1][1]))}\\pi_2 = ${T(P[0][1])}\\pi_1 + ${T(P[2][1])}\\pi_3$.`, `These give $\\pi_1 : \\pi_2 : \\pi_3 = ${w.join(' : ')}$.`, `$\\pi_{${i + 1}} = ${T(pi[i])}$`], { show: chainShow(P.map((row) => row.map(val))), data: { i } });
  }],
];
const mixing = [
  [1650, 85, (r) => {
    const n = int(r, 4, 6), t = range(1, n), w = t.map(() => int(r, 1, 12)), i = int(r, 0, n - 1), st = int(r, 1, n - 1), j = (i + st) % n, W = w.reduce((a, b) => a + b), ans = mul(Q(1, n - 1), w[j] >= w[i] ? 1 : Q(w[j], w[i])), stay = r() < 0.6, tot = sub(1, sum(t.map((_, k) => (k === i ? 0 : mul(Q(1, n - 1), Math.min(1, w[k] / w[i]) === 1 ? 1 : Q(w[k], w[i])))))); const x = stay ? tot : ans; if (!x[0]) return null;
    return fraction(`A Metropolis chain targets a distribution proportional to the weights ${list(w)} on states 1 to ${n}. From any state it proposes one of the other ${n - 1} states with equal chance, and stays put if the proposal is refused. What is the probability of ${stay ? `staying at state ${i + 1}` : `moving from state ${i + 1} to state ${j + 1}`} in one step?`, x, ['A move from weight $w$ to weight $v$ is accepted with probability $\\min(1, v/w)$.', stay ? `From weight ${w[i]} the acceptance chances are $${w.flatMap((v, k) => (k === i ? [] : [v >= w[i] ? '1' : T(Q(v, w[i]))])).join(', ')}$.` : `Here that is $\\min\\left(1, \\frac{${w[j]}}{${w[i]}}\\right)$, and the proposal itself has probability $\\frac{1}{${n - 1}}$.`, stay ? `$1 - \\frac{1}{${n - 1}} \\times (\\text{their sum}) = ${T(x)}$. The total weight ${W} is never needed.` : `$${T(x)}$. The total weight ${W} is never needed.`]);
  }],
  [1900, 120, (r) => {
    const a = int(r, 1, 30), b = int(r, 1, 30), l = tidy(1 - (a + b) / 100), pi1 = b / (a + b), eps = pick(r, [0.1, 0.05, 0.02, 0.01, 0.001]), D = Math.max(pi1, 1 - pi1), x = Math.log(eps / D) / Math.log(l), n = Math.ceil(x); if (Math.abs(x - Math.round(x)) < 0.03 || n < 3 || n > 150) return null;
    return num(`A two-state chain has $P(1 \\to 2) = ${a / 100}$ and $P(2 \\to 1) = ${b / 100}$. How many steps does it take until, from either start, the probability of being in state 1 is within ${eps} of its stationary value?`, n, [`Stationary: $\\pi_1 = ${T(Q(b, a + b))}$. The distance from it is multiplied by $1 - ${a / 100} - ${b / 100} = ${l}$ each step.`, `The worse start is ${D === pi1 ? 'state 2' : 'state 1'}, at distance ${round(D, 4)}.`, `Need $${round(D, 4)} \\times ${l}^n \\le ${eps}$: $n \\ge ${x.toFixed(2)}$, so ${n}.`], { data: { a: a / 100, b: b / 100, eps } });
  }],
];

const process = [
  [1500, 75, (r) => {
    const l = int(r, 1, 8), a = int(r, 1, 5), b = int(r, 1, 5), i = int(r, 0, 3), j = int(r, 1, 4), [m1, m2] = [l * a, l * b], c = mul(Q(m1 ** i, fact(i)), Q(m2 ** j, fact(j)));
    if (m1 > 15 || m2 > 15 || c[0] > 4000) return null; return exact(`Calls arrive as a Poisson process at ${l} an hour. The probability of exactly ${i} in the first ${a === 1 ? 'hour' : `${a} hours`} and exactly ${j} in the following ${b === 1 ? 'hour' : `${b} hours`} is $c\\,e^{-m}$, with $m$ a whole number. What is $c$?`, c, [`Counts in separate intervals are independent, with means ${m1} and ${m2}.`, `$e^{-${m1}}\\frac{${m1}^{${i}}}{${i}!} \\cdot e^{-${m2}}\\frac{${m2}^{${j}}}{${j}!}$`, `$c = ${T(c)}$, with $m = ${m1 + m2}$.`]);
  }],
  [1800, 105, (r) => {
    const n = int(r, 3, 6), k = int(r, 1, n - 1), d = int(r, 2, 10), s = Q(int(r, 1, d - 1), d), H = pick(r, [6, 8, 10, 12, 14, 18, 20, 24, 27, 30, 36, 40, 45, 60]), at = mul(s, H), kind = int(r, 0, 1); if (at[1] > 1) return null; const mins = plural(at[0], 'minute').replace(/^1 /, '');
    const ans = kind ? sum(range(k, n).map((i) => mul(choose(n, i), pow(s, i), pow(sub(1, s), n - i)))) : mul(choose(n, k), pow(s, k), pow(sub(1, s), n - k));
    return fraction(`Events follow a Poisson process whose rate is constant but unknown. Exactly ${n} happened in the first ${H} minutes. What is the probability that ${kind ? `event number ${k} came in the first ${mins}` : `exactly ${k} of them came in the first ${mins}`}?`, ans, [`Given the count, the ${n} times are independent and uniform over the ${H} minutes. The rate drops out.`, `Each falls in the first ${mins} with probability $${T(s)}$.`, kind ? `Event ${k} is in by then when at least ${k} of the ${n} are: $${T(ans)}$` : `$\\binom{${n}}{${k}}\\left(${T(s)}\\right)^{${k}}\\left(${T(sub(1, s))}\\right)^{${n - k}} = ${T(ans)}$`]);
  }],
];
const thinning = [
  [1600, 85, (r) => {
    const a = int(r, 1, 9), b = int(r, 1, 9), k = int(r, 2, 4), m = int(r, 1, 3), p = Q(a, a + b), ans = sum(range(k, k + m - 1).map((i) => mul(choose(k + m - 1, i), pow(p, i), pow(sub(1, p), k + m - 1 - i)))), [x, y] = pick(r, [['cars', 'lorries'], ['red buses', 'blue buses'], ['orders', 'refunds'], ['swans', 'geese']]); if (a === b && k === m) return null;
    return fraction(`${x[0].toUpperCase() + x.slice(1)} arrive as a Poisson process at ${a} an hour, and ${y} as an independent one at ${b} an hour. What is the probability that the ${['', '', 'second', 'third', 'fourth'][k]} of the ${x} arrives before the ${['', 'first', 'second', 'third'][m]} of the ${y}?`, ans, [`Merge them. Each arrival is one of the ${x} with probability $\\frac{${a}}{${a + b}}$, independently.`, `The race is settled within ${k + m - 1} arrivals: ${x} win when they have at least ${k} of them.`, `$\\sum_{i=${k}}^{${k + m - 1}}\\binom{${k + m - 1}}{i}\\left(${T(p)}\\right)^i\\left(${T(sub(1, p))}\\right)^{${k + m - 1}-i} = ${T(ans)}$`]);
  }],
  [1850, 115, (r) => {
    const a = int(r, 1, 6), b = int(r, 1, 6), t1 = int(r, 0, 4), t2 = t1 + int(r, 1, 4), m = a * (t2 - t1) + (b * (t2 * t2 - t1 * t1)) / 2, v = int(r, 1, 6), s = int(r, 1, 5);
    return nums(`Orders arrive as a Poisson process whose rate at time $t$ hours is $${a} + ${b === 1 ? '' : b}t$. Each order has a value with mean ${v} and standard deviation ${s}, independent of everything else. What are the mean and variance of the total value of orders between $t = ${t1}$ and $t = ${t2}$?`, [['Mean', m * v], ['Variance', m * (v * v + s * s)]], [`The number of orders is Poisson with mean $\\int_{${t1}}^{${t2}} (${a} + ${b === 1 ? '' : b}t)\\,dt = ${m}$.`, `Mean total: $${m} \\times ${v} = ${m * v}$`, `For a Poisson number of terms the variance is that mean times $E[V^2] = ${v}^2 + ${s}^2 = ${v * v + s * s}$.`, `$${m} \\times ${v * v + s * s} = ${m * (v * v + s * s)}$`], { data: { a, b, t1, t2, v, s } });
  }],
];

const reflection = [
  [1550, 80, (r) => {
    const n = int(r, 6, 13), side = pick(r, [1, -1]), L = int(r, -4, 6), st = L - side * int(r, 1, 4), en = L - side * int(r, 1, 4), im = 2 * L - en, c = (d) => ((n + d) % 2 || Math.abs(d) > n ? 0 : choose(n, (n + d) / 2)), touch = c(im - st), all = c(en - st), miss = r() < 0.5; if (touch < 5 || touch === all) return null; const ans = miss ? all - touch : touch;
    return num(`A path starts at height ${st} and takes ${n} steps, each $+1$ or $-1$, ending at height ${en}. How many such paths ${miss ? 'never reach' : 'reach'} height ${L}${miss ? '' : ' at some point'}?`, ans, [`Reflect in height ${L} everything after the path first reaches it. The end moves from ${en} to $2 \\cdot (${L}) - (${en}) = ${im}$.`, `Every path from ${st} to ${im} must cross ${L}, so paths that reach it match these one to one: $\\binom{${n}}{${(n + Math.abs(im - st)) / 2}} = ${touch}$.`, ...(miss ? [`All paths from ${st} to ${en}: $\\binom{${n}}{${(n + Math.abs(en - st)) / 2}} = ${all}$. So $${all} - ${touch} = ${ans}$ never reach it.`] : [])], { data: { n, L, st, en, miss } });
  }],
  [1800, 110, (r) => {
    const n = int(r, 5, 14), a = int(r, 1, 5), st = int(r, -9, 9), up = r() < 0.5, kind = int(r, 0, 2); if (a > n) return null; const c = (s) => ((n + s) % 2 || Math.abs(s) > n ? 0 : choose(n, (n + s) / 2)), over = range(a + 1, n).reduce((s, j) => s + c(j), 0), hit = c(a) + 2 * over, cnt = [c(a) + c(a + 1), hit, 2 ** n - hit][kind], x = Q(cnt, 2 ** n), L = up ? st + a : st - a; if (val(x) >= 1) return null; const beyond = up ? 'above' : 'below';
    return fraction(`A symmetric walk starts at ${st} and takes ${n} steps of $+1$ or $-1$. What is the probability that ${kind === 0 ? `the ${up ? 'highest' : 'lowest'} level it visits is exactly ${L}` : kind === 1 ? `it visits level ${L} at some time` : `it never visits level ${L}`}?`, x, [`Measure from the start: level ${L} is ${a} away. By reflection, $P(\\text{visit}) = P(\\text{end at it}) + 2P(\\text{end ${beyond} it})$.`, ...(kind === 0 ? [`Subtract the same for the next level. What is left is the chance of ending at ${L} or one step ${beyond} it, and only one of these has the right parity.`, `$\\binom{${n}}{${Math.ceil((n + a) / 2)}} / 2^{${n}} = ${T(x)}$`] : [`Of $2^{${n}} = ${2 ** n}$ paths, ${c(a)} end at ${L} and ${over} end ${beyond} it.`, `$P(\\text{visit}) = (${c(a)} + 2 \\times ${over}) / ${2 ** n} = ${T(Q(hit, 2 ** n))}$`, ...(kind === 2 ? [`Never: $${T(x)}$`] : [])])], { data: { n, a, kind } }, 20000);
  }],
  [1950, 90, (r) => {
    const b = int(r, 1, 30), a = b + int(r, 1, 30), strict = r() < 0.5, x = strict ? Q(a - b, a + b) : Q(a - b + 1, a + 1), [A, B] = pick(r, [['Ash', 'Birch'], ['Red', 'Blue'], ['North', 'South']]);
    return fraction(`${A} wins an election with ${a} votes to ${b} for ${B}. The votes are counted in random order. What is the probability that ${A} is ${strict ? `strictly ahead all the way, from the first vote` : `never behind at any point of the count (ties allowed)`}?`, x, strict ? [`The first vote must be for ${A}. Of the counts that start so, reflect each bad one up to its first tie.`, `The bad counts split equally between those starting with either side: $P(\\text{bad}) = 2 \\cdot \\frac{${b}}{${a + b}}$.`, `$1 - \\frac{${2 * b}}{${a + b}} = \\frac{${a} - ${b}}{${a} + ${b}} = ${T(x)}$`] : [`Reflect each bad count up to the moment ${A} first falls one behind. Bad counts then match all orders of ${a + 1} and ${b - 1} votes.`, `$P(\\text{bad}) = \\binom{${a + b}}{${b - 1}} \\div \\binom{${a + b}}{${b}} = \\frac{${b}}{${a + 1}}$`, `$1 - \\frac{${b}}{${a + 1}} = ${T(x)}$`], { data: { a, b, strict } });
  }],
];
const ruin = [
  [1650, 95, (r) => {
    const p = chance(r, [3, 4, 5, 6, 7, 8, 9]), N = int(r, 3, 6), i = int(r, 1, N - 1), b = pick(r, [1, 2, 5, 10]), k = div(sub(1, p), p), win = div(sub(1, pow(k, i)), sub(1, pow(k, N))), lose = r() < 0.4, ans = lose ? sub(1, win) : win; if (val(p) === 0.5) return null;
    return fraction(`You have £${i * b} and bet £${b} at a time, winning each bet with probability $${T(p)}$, independently. You stop at £${N * b} or at £0. What is the probability that you ${lose ? 'end with nothing' : `reach £${N * b}`}?`, ans, [`${b > 1 ? `Count in bets: from ${i}, with ends 0 and ${N}. ` : ''}The ratio $q/p = ${T(k)}$ makes $\\left(${T(k)}\\right)^{\\text{bets held}}$ fair on average.`, `So $P(\\text{reach the top}) = \\dfrac{1 - (q/p)^{${i}}}{1 - (q/p)^{${N}}} = ${T(win)}$`, ...(lose ? [`Otherwise you end with nothing: $${T(ans)}$`] : [])], { data: { p: val(p), N, i, lose } });
  }],
  [1900, 120, (r) => {
    const p = r() < 0.35 ? [1, 2] : chance(r, [3, 4, 5, 6, 7]), N = int(r, 3, 15), i = int(r, 1, N - 1), k = div(sub(1, p), p), fair = val(p) === 0.5; if (!fair && N > (p[1] < 6 ? 6 : 5)) return null; const w = fair ? Q(i, N) : div(sub(1, pow(k, i)), sub(1, pow(k, N))), lazy = pick(r, [[0, 1], [1, 2], [1, 3], [1, 4], [1, 5], [2, 5], [2, 3], [3, 4], [3, 5], [1, 6]]), base = fair ? Q(i * (N - i)) : div(sub(mul(N, w), i), sub(mul(2, p), 1)), ans = div(base, sub(1, lazy));
    return exact(`A walker on 0 to ${N} starts at ${i} and stops at either end. Each minute ${lazy[0] ? `it stays put with probability $${T(lazy)}$; otherwise it steps` : 'it steps'} up with probability $${T(p)}$ and down with probability $${T(sub(1, p))}$. What is the expected time in minutes until it stops?`, ans, [fair ? `For the fair walk the expected number of steps is $i(N - i) = ${i} \\times ${N - i} = ${T(base)}$.` : `It ends at ${N} with probability $${T(w)}$, so its mean final place is $${T(mul(N, w))}$.`, ...(fair ? [] : [`Each step drifts by $p - q = ${T(sub(mul(2, p), 1))}$ on average, so the mean number of steps is $\\left(${T(mul(N, w))} - ${i}\\right) \\div \\left(${T(sub(mul(2, p), 1))}\\right) = ${T(base)}$.`]), ...(lazy[0] ? [`Each step takes $1/(1 - ${T(lazy)}) = ${T(div(1, sub(1, lazy)))}$ minutes on average: $${T(ans)}$`] : [`$${T(ans)}$ minutes`])], { data: { p: val(p), N, i, lazy: val(lazy) } }, 20000);
  }],
];

const jumpRates = [
  [1600, 90, (r) => {
    const R = [0, 1, 2].map((i) => [0, 1, 2].map((j) => (i === j ? 0 : int(r, 0, 6)))), G = R.map((row, i) => row.map((x, j) => (i === j ? -row.reduce((a, b) => a + b) : x))); if (G.some((_, i) => !G[i][i])) return null; const i = int(r, 0, 2), [j, k] = [0, 1, 2].filter((x) => x !== i), kind = int(r, 0, 1), t = r() < 0.5 ? j : k; if (!R[i][t]) return null;
    // Expected time to reach t from i.
    const o = 3 - i - t, D = sub(mul(-G[i][i], -G[o][o]), R[i][o] * R[o][i]); if (!D[0] || !R[i][o]) return null; const hit = div(add(-G[o][o], R[i][o]), D), ans = hit;
    return exact(`The table is the generator of a continuous-time Markov chain, with rates per hour. It is in state ${i + 1}. What is the expected time in hours until it first reaches state ${t + 1}?`, ans, [`From state ${i + 1} it leaves after a mean of $\\frac{1}{${-G[i][i]}}$, going to state ${o + 1} with probability $\\frac{${R[i][o]}}{${-G[i][i]}}$. From state ${o + 1} the same with $\\frac{1}{${-G[o][o]}}$ and $\\frac{${R[o][i]}}{${-G[o][o]}}$.`, `With $h$ and $k$ the two expected times: $${-G[i][i]}h = 1 + ${R[i][o]}k$ and $${-G[o][o]}k = 1 + ${R[o][i]}h$.`, `$h = ${T(ans)}$`], { show: { table: { head: ['from \\ to', '1', '2', '3'], rows: G.map((row, x) => [x + 1, ...row]) } }, data: { i, t } });
  }],
  [1800, 110, (r) => {
    const up = range(0, 2).map(() => int(r, 1, 6)), dn = range(0, 2).map(() => int(r, 1, 8)), w = [Q(1)]; for (let i = 0; i < 3; i++) w.push(mul(w[i], Q(up[i], dn[i]))); const tot = sum(w), i = int(r, 0, 3), ans = div(w[i], tot), what = pick(r, ['lifts in use', 'machines broken', 'lines busy', 'boats out']);
    return fraction(`The number of ${what}, from 0 to 3, changes one at a time. From 0, 1, 2 it rises at rates ${up.join(', ')} per hour. From 1, 2, 3 it falls at rates ${dn.join(', ')} per hour. In the long run, for what fraction of the time is it ${i}?`, ans, ['In the long run each neighbouring pair is crossed equally often both ways.', `$\\pi_1 = \\frac{${up[0]}}{${dn[0]}}\\pi_0$, $\\pi_2 = \\frac{${up[1]}}{${dn[1]}}\\pi_1$, $\\pi_3 = \\frac{${up[2]}}{${dn[2]}}\\pi_2$: proportional to $${w.map(T).join(', ')}$.`, `These add to $${T(tot)}$, so the answer is $${T(ans)}$.`], { data: { up, dn, i } });
  }],
];
const queue = [
  [1550, 75, (r) => {
    const m = int(r, 3, 30), l = int(r, 1, m - 1), k = int(r, 1, 3), kind = int(r, 0, 3), rho = Q(l, m), [ask, ans, how] = [
      ['the average number of customers in the shop, counting the one being served', Q(l, m - l), '$L = \\dfrac{\\rho}{1 - \\rho}$'], ['the average time a customer spends waiting before being served, in minutes', Q(60 * l, m * (m - l)), '$W_q = \\dfrac{\\rho}{\\mu - \\lambda}$ hours, times 60'], [`the fraction of the time that there are more than ${k} customers in the shop`, pow(rho, k + 1), `$P(N \\ge ${k + 1}) = \\rho^{${k + 1}}$`], ['the average time a customer spends in the shop, in minutes', Q(60, m - l), '$W = \\dfrac{1}{\\mu - \\lambda}$ hours, times 60']][kind];
    return exact(`Customers reach a one-person counter as a Poisson process at ${l} an hour. Service times are independent and exponential, at rate ${m} an hour. In the long run, what is ${ask}?`, ans, [`This is an M/M/1 queue with $\\rho = \\frac{${l}}{${m}}${gcd(l, m) > 1 ? ` = ${T(rho)}` : ''}$.`, how, `$= ${T(ans)}$`], { data: { l, m, kind, k } });
  }],
  [1850, 110, (r) => {
    const l = int(r, 1, 15), m = int(r, 1, 15), K = int(r, 2, 4), w = range(0, K).map((i) => pow(Q(l, m), i)), tot = sum(w), full = div(w[K], tot), kind = int(r, 0, 1), L = div(sum(w.map((x, i) => mul(i, x))), tot), ans = kind ? L : mul(l, sub(1, full)); if (l === m && kind) return null;
    return exact(`Customers reach a one-person counter as a Poisson process at ${l} an hour, but leave at once if ${K} people are already there. Service is exponential at rate ${m} an hour. In the long run, what is ${kind ? 'the average number of people there' : 'the average number of customers served per hour'}?`, ans, [`The number present has long-run weights $${w.map(T).join(', ')}$ for 0 to ${K}, adding to $${T(tot)}$.`, kind ? `Average the counts with those weights: $${T(ans)}$` : `It is full with probability $${T(full)}$, and those arrivals are lost.`, ...(kind ? [] : [`$${l} \\times \\left(1 - ${T(full)}\\right) = ${T(ans)}$`])], { data: { l, m, K, kind } });
  }],
];

const compensator = [
  [1600, 75, (r) => {
    const k = int(r, 0, 2);
    if (k === 0) { const p = chance(r, [3, 4, 5, 6, 7, 8]), a = int(r, 1, 6), b = int(r, 1, 6), m = sub(mul(p, a), mul(sub(1, p), b)), v = mul(p, sub(1, p), (a + b) ** 2), sq2 = r() < 0.5; if (sq2 && m[0]) { return exact(`Each independent step is $+${a}$ with probability $${T(p)}$ and $-${b}$ otherwise. $S_n$ is their sum and $\\mu$ is the mean step. For which constant $c$ is $(S_n - n\\mu)^2 - cn$ a martingale?`, v, [`$S_n - n\\mu$ has independent steps of mean 0. Squaring adds the step's variance each time.`, `$c$ is the variance of one step: $pq(${a} + ${b})^2 = ${T(v)}$`], { data: { t: 'var', p: val(p), a, b } }); } return m[0] ? exact(`Each independent step is $+${a}$ with probability $${T(p)}$ and $-${b}$ otherwise. $S_n$ is their sum. For which constant $c$ is $S_n - cn$ a martingale?`, m, ['Given the past, the next step must average to 0 after taking off $c$.', `$c = ${T(p)} \\times ${a} - ${T(sub(1, p))} \\times ${b} = ${T(m)}$`], { data: { t: 'mean', p: val(p), a, b } }) : null; }
    if (k === 1) { const p = chance(r, [3, 4, 5, 6, 7, 8, 9]), a = int(r, 1, 3), b = int(r, 1, 3), z = pick(r, [2, 3, [1, 2], [1, 3], [3, 2]]), c = add(mul(p, pow(z, a)), mul(sub(1, p), pow(z, -b))); return exact(`Each independent step is $+${a}$ with probability $${T(p)}$ and $-${b}$ otherwise. $S_n$ is their sum. For which constant $c$ is $\\left(${T(q(z))}\\right)^{S_n} / c^{\\,n}$ a martingale?`, c, ['Given the past, one more step multiplies the top by a factor whose mean must equal $c$.', `$c = ${T(p)}\\left(${T(q(z))}\\right)^{${a}} + ${T(sub(1, p))}\\left(${T(q(z))}\\right)^{-${b}} = ${T(c)}$`], { data: { t: 'exp', p: val(p), a, b, z: val(z) } }); }
    const a = int(r, 1, 9), b = int(r, 1, 9), c = int(r, 1, 5), n = int(r, 5, 60); return fraction(`An urn holds ${a} red and ${b} blue balls. Each turn a ball is drawn at random and put back with ${c} more of its colour. What is the expected fraction of red balls after ${n} turns?`, Q(a, a + b), [`If the fraction is $x$ with $N$ balls, it next averages $x\\frac{xN + ${c}}{N + ${c}} + (1 - x)\\frac{xN}{N + ${c}} = x$.`, `So the fraction is a martingale and its mean never moves from $${T(Q(a, a + b))}$, whatever the numbers ${c} and ${n} are.`], { data: { t: 'urn', a, b, c } });
  }],
];
const stopping = [
  [1750, 100, (r) => {
    const a = int(r, 1, 14), b = int(r, 1, 14), kind = int(r, 0, 2), up = Q(b, a + b);
    if (kind === 0) { const A = int(r, 1, 9) * 5, B = int(r, 1, 9) * 5, x = Q(A, A + B), h = int(r, 1, 9); return fraction(`A fair game moves your money up or down by £1 a round. You plan to stop when you are £${A * h} down or £${B * h} up. What is the probability that you stop when up?`, x, ['Your winnings are a martingale, bounded until you stop, so their mean at the stopping time is still 0.', `$p \\cdot ${B * h} - (1 - p) \\cdot ${A * h} = 0$`, `$p = ${T(x)}$`]); }
    if (kind === 1) { const s = int(r, 1, 5), x = Q(a * b); return num(`Independent steps are $+${s}$ or $-${s}$ with equal chance. The sum starts at 0 and stops on reaching ${b * s} or $-${a * s}$. What is the expected number of steps?`, a * b, [`$S_n^2 - ${s * s}n$ is a martingale, so $E[S_T^2] = ${s * s}E[T]$.`, `It stops at the top with probability $${T(Q(a, a + b))}$, so $E[S_T^2] = ${T(Q(a, a + b))} \\cdot ${(b * s) ** 2} + ${T(up)} \\cdot ${(a * s) ** 2} = ${a * b * s * s}$.`, `$E[T] = ${a * b * s * s} \\div ${s * s} = ${a * b}$`], { data: { a, b } }); }
    const p = chance(r, [3, 4, 5, 6, 7]), k = div(sub(1, p), p); if (a > 4 || b > 4) return null; const x = div(sub(1, pow(k, a)), sub(1, pow(k, a + b))); return fraction(`Independent steps are $+1$ with probability $${T(p)}$ and $-1$ otherwise. The sum starts at 0 and stops on reaching ${b} or $-${a}$. What is the probability that it stops at ${b}?`, x, [`$\\left(${T(k)}\\right)^{S_n}$ is a martingale, because $${T(k)} = q/p$.`, `Its mean at the stopping time is still 1: $x\\left(${T(k)}\\right)^{${b}} + (1 - x)\\left(${T(k)}\\right)^{-${a}} = 1$`, `$x = ${T(x)}$`]);
  }],
  [1950, 130, (r) => {
    const a = int(r, 1, 9), b = int(r, 2, 9), n = int(r, 5, 40), s = int(r, 1, 6);
    return flawed(r, { claim: `$S_n$ is a sum of independent fair steps of $\\pm ${s}$, and T is the first time it reaches ${b * s} or $-${a * s}$. Then $E[T] = ${a * b}$.`, lines: [`$E[S_{n+1}^2 \\mid \\text{past}] = S_n^2 + ${s * s}$, so $S_n^2 - ${co(s * s)}n$ is a martingale.`, `$\\min(T, n)$ is bounded, so $E[S_{\\min(T, n)}^2] = ${co(s * s)}E[\\min(T, n)]$ for every $n$.`, `The left side is bounded for all $n$, so $E[T]$ is finite. Let $n$ grow: $E[S_T^2] = ${co(s * s)}E[T]$.`, `In the same way $E[S_T] = 0$, so $P(S_T = ${b * s}) = ${T(Q(a, a + b))}$.`, `So $E[S_T^2] = ${a * b * s * s}$ and $E[T] = ${a * b}$.`],
      faults: [
        { at: 0, lines: [`$E[S_{n+1}^2 \\mid \\text{past}] = S_n^2$, because the steps have mean 0, so $S_n^2$ is a martingale. Also $S_n^2 - ${co(s * s)}n$ is one.`], why: 'Squaring a fair walk adds the variance of a step each time, so the square alone drifts upwards.' },
        { at: 2, lines: [`Any martingale has the same mean at any finite random time, bounded or not, so $E[S_T^2] = ${co(s * s)}E[T]$.`], why: 'Optional stopping fails for some finite stopping times. A bound or a limit argument is needed.' },
        { at: 3, lines: [`The two ends are equally likely because the steps are fair, so $P(S_T = ${b * s}) = \\frac12$.`, `So $E[S_T^2] = ${T(Q((a * a + b * b) * s * s, 2))}$, and dividing by ${s * s} gives $E[T]$.`], why: 'Fair steps do not make unequal distances equally likely: the nearer end is hit more often.' },
      ].filter((f) => f.at !== 3 || a !== b), decoys: ['A squared walk can never be turned into a martingale.', 'T is not a stopping time, because it depends on the future.', 'Martingale arguments need the steps to be normal.', 'T could be infinite with positive probability.'], steps: [`At the end: $${T(Q(a, a + b))} \\cdot ${(b * s) ** 2} + ${T(Q(b, a + b))} \\cdot ${(a * s) ** 2} = ${a * b * s * s}$`], data: { t: 'stop', a, b, s } });
  }],
];

const brownian = [
  [1600, 80, (r) => {
    const s = int(r, 1, 12), t = s + int(r, 1, 12), u = t + int(r, 1, 9), a = int(r, 1, 5), b = pick(r, [-4, -3, -2, -1, 1, 2, 3, 4]), c = pick(r, [-2, -1, 0, 0, 1, 2]), term = (k, x) => (k ? `${k < 0 ? '-' : '+'} ${Math.abs(k) === 1 ? '' : Math.abs(k)}W(${x})` : ''), v = a * a * s + b * b * t + c * c * u + 2 * a * b * s + 2 * a * c * s + 2 * b * c * t;
    return num(`W is a standard Brownian motion with $W(0) = 0$. What is the variance of $${a === 1 ? '' : a}W(${s}) ${term(b, t)} ${term(c, u)}$?`, v, [`$\\operatorname{Cov}(W(s), W(t)) = \\min(s, t)$. Or split into independent increments.`, c ? `Weights on the increments over $[0, ${s}]$, $[${s}, ${t}]$, $[${t}, ${u}]$: $${a + b + c}, ${b + c}, ${c}$.` : `Weights on the increments over $[0, ${s}]$ and $[${s}, ${t}]$: $${a + b}$ and $${b}$.`, `$${(a + b + c) ** 2} \\times ${s} + ${(b + c) ** 2} \\times ${t - s}${c ? ` + ${c * c} \\times ${u - t}` : ''} = ${v}$`]);
  }],
  [1800, 95, (r) => {
    const rt = int(r, 1, 6), sg = int(r, 1, 4), z = pick(r, [0.5, 0.8, 1, 1.2, 1.5, 1.8, 2, 2.5, 0.6, 1.4]), T0 = rt * rt, a = tidy(z * rt * sg), ans = 2 * upper(z), miss = r() < 0.5; const what = pick(r, ['A price', 'A voltage', 'A water level', 'A temperature']);
    return dp(`${what} moves from its start as $${sg === 1 ? '' : sg}W(t)$, where W is a standard Brownian motion and $t$ is in hours. Using the table, what is the probability that it ${miss ? 'never rises' : 'at some moment rises'} ${a} above its start during the first ${T0 === 1 ? 'hour' : `${T0} hours`}?`, miss ? 1 - ans : ans, 3, [`Reflection: once it has touched ${a}, it is equally likely to end above or below. So $P(\\max \\ge ${a}) = 2P(${sg === 1 ? '' : sg}W(${T0}) > ${a})$.`, `The end value has standard deviation $${sg} \\times \\sqrt{${T0}} = ${sg * rt}$, so $z = ${z}$.`, `$2 \\times ${upper(z).toFixed(4)} = ${ans.toFixed(4)}$${miss ? `, and never is ${(1 - ans).toFixed(4)}` : ''}`], { show: phiTable(r, [z]), data: { sg, T0, a, miss } });
  }],
];
const bridgeIto = [
  [1700, 90, (r) => {
    const s = int(r, 1, 16), t = s + int(r, 1, 16), w = int(r, -20, 20); if (!w) return null; const m = Q(s * w, t), V = Q(s * (t - s), t); if (!Number.isInteger(val(m) * 100) || !Number.isInteger(tidy(val(V) * 100))) return null;
    return nums(`W is a standard Brownian motion with $W(0) = 0$. You learn that $W(${t}) = ${w}$. What are the mean and variance of $W(${s})$ now?`, [['Mean', val(m)], ['Variance', val(V)]], ['The best straight-line guess joins the two known points.', `Mean: $\\frac{${s}}{${t}} \\times ${w} = ${tidy(val(m))}$`, `Variance: $s(t - s)/t = \\frac{${s} \\times ${t - s}}{${t}} = ${tidy(val(V))}$. It is 0 at both ends and does not depend on ${w}.`]);
  }],
  [1950, 120, (r) => {
    const n = int(r, 3, 4), t = int(r, 1, 4), kind = int(r, 0, 1);
    if (kind === 0) { const c = int(r, 1, 12), k = int(r, 1, 5), x = n === 3 ? c ** 3 + 3 * c * k * k * t : c ** 4 + 6 * c * c * k * k * t + 3 * (k * k * t) ** 2; return num(`W is a standard Brownian motion with $W(0) = 0$, and $X(t) = ${c} + ${k === 1 ? '' : k}W(t)$. What is $E[X(${t})^${n}]$?`, x, [`By Itô's formula $d(X^${n})$ has drift $\\frac12 \\cdot ${n * (n - 1)}X${n === 3 ? '' : '^2'} \\cdot ${k * k}\\,dt$, and the $dW$ part has mean 0.`, n === 3 ? `So $E[X^3]$ grows at rate $${3 * k * k}E[X] = ${3 * k * k * c}$.` : `So $E[X^4]$ grows at rate $${6 * k * k}E[X^2] = ${6 * k * k}(${c * c} + ${co(k * k)}t)$.`, n === 3 ? `$${c ** 3} + ${3 * k * k * c} \\times ${t} = ${x}$` : `$${c ** 4} + ${6 * k * k * c * c} \\times ${t} + ${3 * k ** 4} \\times ${t}^2 = ${x}$`], { data: { c, k, t, n } }); }
    const mu = int(r, -12, 12), sg = 2 * int(r, 1, 10), p = pick(r, [2, 3, -1]), g = (p * mu) / 100 + (0.5 * p * (p - 1) * sg * sg) / 1e4; if (Math.abs(g) < 1e-9 || !mu) return null; return num(`A price follows $dS = ${mu / 100}\\,S\\,dt + ${sg / 100}\\,S\\,dW$. Then $E[S(t)^{${p}}] = S(0)^{${p}}e^{gt}$. What is $g$? Give it exactly, as a decimal.`, g, [`Itô: $d(S^{${p}}) = ${co(p)}S^{${p - 1}}\\,dS + \\frac12 \\cdot (${p})(${p - 1})S^{${p - 2}}(dS)^2$, with $(dS)^2 = ${tidy((sg * sg) / 1e4)}S^2\\,dt$.`, `The $dt$ part is $\\left(${p} \\times (${mu / 100}) + ${(p * (p - 1)) / 2} \\times ${tidy((sg * sg) / 1e4)}\\right)S^{${p}}$.`, `$g = ${tidy(g)}$`], { data: { mu: mu / 100, sg: sg / 100, p }, near: 1e-6 });
  }],
];

const likelihood = [
  [1500, 85, (r) => {
    const n = int(r, 4, 6), k = int(r, 0, 4), xs = Array.from({ length: n }, () => int(r, 1, 12)), S = xs.reduce((a, b) => a + b), a = int(r, 2, 4);
    const [say, ans, how] = [
      [`come from a geometric distribution on 1, 2, 3, ... with success probability $\\theta$`, Q(n, S), `$\\ell = ${n}\\ln\\theta + ${S - n}\\ln(1 - \\theta)$`],
      [`come from the density $\\theta e^{-\\theta x}$ for $x > 0$`, Q(n, S), `$\\ell = ${n}\\ln\\theta - ${S}\\theta$`],
      [`come from the density $\\frac{\\theta^{${a}}}{${fact(a - 1)}}x^{${a - 1}}e^{-\\theta x}$ for $x > 0$`, Q(n * a, S), `$\\ell = ${n * a}\\ln\\theta - ${S}\\theta + \\text{constant}$`],
      [`come from a normal distribution with mean 0 and variance $\\theta$`, Q(xs.reduce((s, x) => s + x * x, 0), n), `$\\ell = -\\frac{${n}}{2}\\ln\\theta - \\frac{${xs.reduce((s, x) => s + x * x, 0)}}{2\\theta} + \\text{constant}$`],
      [`count trials up to success number ${a}, each trial succeeding with probability $\\theta$`, Q(n * a, xs.reduce((s, x) => s + x + a - 1, 0)), `$\\ell = ${n * a}\\ln\\theta + ${S + n * (a - 1) - n * a}\\ln(1 - \\theta) + \\text{constant}$`]][k], shown = k === 4 ? xs.map((x) => x + a - 1) : xs; if (S === n) return null;
    return exact(`The independent observations ${list(shown)} ${say}. What is the maximum likelihood estimate of $\\theta$?`, ans, [`Log-likelihood: ${how}`, 'Set the derivative to 0.', `$\\hat\\theta = ${T(ans)}$`], { data: { k, a, xs: shown } });
  }],
  [1800, 105, (r) => {
    const n = int(r, 2, 16), th = int(r, 2, 24), c = pick(r, ['mle', 'mom', 'fix', 'min']), sq = th * th;
    const [say, mse, how] = { mle: ['$M$, the largest observation', Q(2 * sq, (n + 1) * (n + 2)), [`$E[M] = \\frac{${n}}{${n + 1}}\\theta$, so the bias is $-\\frac{\\theta}{${n + 1}}$.`, `$\\operatorname{Var}(M) = \\frac{${n}\\theta^2}{${(n + 1) ** 2} \\cdot ${n + 2}}$`]], mom: ['$2\\bar X$, twice the average', Q(sq, 3 * n), ['$E[2\\bar X] = \\theta$, so there is no bias.', `$\\operatorname{Var}(2\\bar X) = \\frac{4}{${n}} \\cdot \\frac{\\theta^2}{12}$`]], fix: [`$\\frac{${n + 1}}{${n}}M$, where $M$ is the largest observation`, Q(sq, n * (n + 2)), [`$E[M] = \\frac{${n}}{${n + 1}}\\theta$, so the factor removes the bias.`, `$\\operatorname{Var}(M) = \\frac{${n}\\theta^2}{${(n + 1) ** 2} \\cdot ${n + 2}}$, scaled by $\\left(\\frac{${n + 1}}{${n}}\\right)^2$`]], min: [`$${n + 1}m$, where $m$ is the smallest observation`, Q(n * sq, n + 2), [`$E[m] = \\frac{\\theta}{${n + 1}}$, so there is no bias.`, `$\\operatorname{Var}(m) = \\frac{${n}\\theta^2}{${(n + 1) ** 2} \\cdot ${n + 2}}$, scaled by $${n + 1}^2$`]] }[c];
    return exact(`$${row(n)}$ are independent and uniform on $(0, \\theta)$. Someone estimates $\\theta$ by ${say}. If in truth $\\theta = ${th}$, what is the mean squared error of this estimator?`, mse, ['Mean squared error is variance plus bias squared.', ...how, `With $\\theta = ${th}$: $${T(mse)}$`], { data: { n, th, c } });
  }],
];
const fisher = [
  [1700, 85, (r) => {
    const n = int(r, 2, 60), k = int(r, 0, 3), p = chance(r, [3, 4, 5, 6, 8, 10]), l = int(r, 2, 9), v = int(r, 1, 9), [say, x, how] = [
      [`independent Bernoulli trials with success probability $p$, when $p = ${T(p)}$`, div(mul(p, sub(1, p)), n), `$I(p) = \\frac{1}{p(1-p)} = ${T(div(1, mul(p, sub(1, p))))}$`],
      [`independent Poisson counts with mean $\\lambda$, when $\\lambda = ${l}$`, Q(l, n), `$I(\\lambda) = 1/\\lambda = \\frac{1}{${l}}$`],
      [`independent exponential times with rate $\\lambda$, when $\\lambda = ${l}$`, Q(l * l, n), `$I(\\lambda) = 1/\\lambda^2 = \\frac{1}{${l * l}}$`],
      [`independent geometric counts on 1, 2, 3, ... with success probability $p$, when $p = ${T(p)}$`, div(mul(p, p, sub(1, p)), n), `$I(p) = \\frac{1}{p^2(1-p)} = ${T(div(1, mul(p, p, sub(1, p))))}$`]][k];
    return fraction(`You see ${n} ${say}. What is the smallest variance that any unbiased estimator of ${k === 0 || k === 3 ? '$p$' : '$\\lambda$'} could have, according to the Cramér-Rao bound?`, x, [`Information in one observation: ${how}`, `${n} independent observations carry ${n} times as much.`, `Bound: $\\frac{1}{${n}I} = ${T(x)}$`], { data: { k, n, p: val(p), l } });
  }],
];
const conjugate = [
  [1500, 75, (r) => {
    const a = int(r, 1, 8), b = int(r, 1, 8), n = int(r, 4, 20), h = int(r, 0, n), A = a + h, B = b + n - h, kind = int(r, 0, 2); if (A < 2 || B < 2) return null; const [q1, x, how] = [['the posterior mean of $p$', Q(A, A + B), `$\\frac{${A}}{${A + B}}$`], ['the value of $p$ at which the posterior density is greatest', Q(A - 1, A + B - 2), `Mode: $\\frac{${A} - 1}{${A} + ${B} - 2}$`], ['the probability that the next two trials both succeed', Q(A * (A + 1), (A + B) * (A + B + 1)), `$E[p^2] = \\frac{${A} \\cdot ${A + 1}}{${A + B} \\cdot ${A + B + 1}}$, which is not the square of the posterior mean.`]][kind];
    return fraction(`Your prior for a success probability $p$ is $\\text{Beta}(${a}, ${b})$. You then see ${h} successes in ${n} independent trials. What is ${q1}?`, x, [`Successes add to the first parameter and failures to the second: $\\text{Beta}(${A}, ${B})$.`, how, `$${T(x)}$`], { data: { a, b, h, n, kind } });
  }],
  [1750, 95, (r) => {
    if (r() < 0.5) { const s2 = pick(r, [1, 2, 4, 5, 8, 9, 10, 16, 20, 25]), t2 = pick(r, [1, 2, 4, 5, 8, 9, 10, 16, 20, 25]), n = int(r, 2, 12), m = int(r, 0, 20), x = m + int(r, -10, 15), pr = add(Q(1, t2), Q(n, s2)), mean = div(add(Q(m, t2), Q(n * x, s2)), pr), v = div(1, pr); if (x === m || [mean, v].some((y) => Math.abs(val(y) * 1000 - Math.round(val(y) * 1000)) > 1e-7)) return null; return nums(`Your prior for an unknown mean $\\mu$ is normal with mean ${m} and variance ${t2}. You take ${n} independent readings, each normal with mean $\\mu$ and variance ${s2}, and they average ${x}. What are the posterior mean and variance of $\\mu$?`, [['Mean', val(mean)], ['Variance', val(v)]], ['Precisions, one over variance, add.', `Prior $${T(Q(1, t2))}$, data $\\frac{${n}}{${s2}}$, together $${T(pr)}$, so the variance is ${tidy(val(v))}.`, `The mean is the average weighted by precision: $\\left(${T(Q(m, t2))} + ${T(Q(n * x, s2))}\\right) \\div ${T(pr)} = ${tidy(val(mean))}$`]); }
    const a = int(r, 1, 9), b = int(r, 1, 6), n = int(r, 2, 8), xs = Array.from({ length: n }, () => int(r, 0, 9)), S = xs.reduce((x, y) => x + y), A = a + S, B = b + n, k = int(r, 0, 1), x = k ? pow(Q(B, B + 1), 1) : Q(A, B); const v = add(Q(A, B), Q(A, B * B));
    return exact(`Your prior for the mean $\\lambda$ of a Poisson count is gamma with shape ${a} and rate ${b}. You then see the counts ${list(xs)}. What is the ${k ? 'variance of the next count, given all this' : 'posterior mean of $\\lambda$'}?`, k ? v : x, [`Counts add to the shape, and the number of counts adds to the rate: shape ${A}, rate ${B}.`, k ? `Next count: average Poisson variance $E[\\lambda] = ${T(Q(A, B))}$ plus the variance of its mean, $\\operatorname{Var}(\\lambda) = ${T(Q(A, B * B))}$.` : `Mean: $\\frac{${A}}{${B}}$`, `$${T(k ? v : x)}$`], { data: { A, B, k } });
  }],
];

const intervals = [
  [1450, 80, (r) => {
    const n = pick(r, [16, 25, 36, 64, 81, 100, 144, 400]), s = int(r, 2, 30), z = pick(r, [[1.645, 90], [1.96, 95], [2.576, 99]]), m = int(r, 20, 200), w = (z[0] * s) / Math.sqrt(n), prop = r() < 0.3;
    if (prop) { const N = pick(r, [100, 400, 900, 1600, 2500]), p = pick(r, [0.1, 0.2, 0.5, 0.8, 0.9]), e = z[0] * Math.sqrt((p * (1 - p)) / N); return nums(`In a random sample of ${N} people, ${N * p} said yes. Using the normal approximation with the standard error estimated from the sample, give a ${z[1]}% confidence interval for the true proportion, to 3 decimal places. The ${z[1]}% point is $z = ${z[0]}$.`, [['Lower end', p - e, 0.0015], ['Upper end', p + e, 0.0015]], [`$\\hat p = ${p}$, standard error $\\sqrt{${p} \\times ${tidy(1 - p)} / ${N}} = ${round(Math.sqrt((p * (1 - p)) / N), 5)}$`, `Margin: $${z[0]} \\times ${round(Math.sqrt((p * (1 - p)) / N), 5)} = ${round(e, 4)}$`, `From ${(p - e).toFixed(3)} to ${(p + e).toFixed(3)}`]); }
    return nums(`${n} independent readings with known standard deviation ${s} have an average of ${m}. Give a ${z[1]}% confidence interval for the true mean, to 2 decimal places. The ${z[1]}% point is $z = ${z[0]}$.`, [['Lower end', m - w, 0.015], ['Upper end', m + w, 0.015]], [`Standard error: $${s}/\\sqrt{${n}} = ${round(s / Math.sqrt(n), 4)}$`, `Margin: $${z[0]} \\times ${round(s / Math.sqrt(n), 4)} = ${round(w, 3)}$`, `From ${(m - w).toFixed(2)} to ${(m + w).toFixed(2)}. The method covers the truth ${z[1]}% of the time; this one interval either does or does not.`]);
  }],
  [1750, 95, (r) => {
    const l0 = pick(r, [90, 95, 99]), l1 = pick(r, [90, 95, 99]), z = { 90: 1.645, 95: 1.96, 99: 2.576 }, c = int(r, 10, 200), h = pick(r, [1, 2, 3, 4, 5, 6, 8, 10]), k = pick(r, [1, 2, 3, 4, 0.5]), n0 = pick(r, [20, 25, 40, 50, 80, 100, 120, 200]), n1 = n0 * k * k, w = (h * z[l1]) / z[l0] / k; if (!Number.isInteger(n1) || (l0 === l1 && k === 1)) return null;
    return dp(`From ${n0} readings with known spread, a ${l0}% confidence interval for a mean ran from ${c - h} to ${c + h}. How wide, from end to end, will a ${l1}% interval from ${n1} new readings be? Use z-values 1.645, 1.96 and 2.576 for 90%, 95% and 99%.`, 2 * w, 2, [`The first margin is ${h}, which is ${z[l0]} standard errors: one is ${round(h / z[l0], 4)}.`, `The standard error goes as $1/\\sqrt n$. ${k === 1 ? 'The sample size is unchanged.' : `${tidy(k * k)} times the readings divides it by ${k}.`}`, `Width: $2 \\times ${z[l1]} \\times ${round(h / z[l0] / k, 4)} = ${(2 * w).toFixed(3)}$`], { near: Math.max(0.015, 0.003 * w), data: { l0, l1, h, n0, n1 } });
  }],
];
const testing = [
  [1600, 85, (r) => {
    const n = pick(r, [16, 25, 36, 64, 100]), s = int(r, 1, 20), rt = Math.sqrt(n), z = pick(r, [-25, -21, -18, -15, -12, -8, 8, 12, 15, 18, 21, 25]) / 10, m0 = int(r, 20, 200), x = tidy(m0 + (z * s) / rt), two = r() < 0.6, up = r() < 0.5, p = two ? 2 * upper(Math.abs(z)) : upper(up ? z : -z);
    return dp(`A process should average ${m0}, with known standard deviation ${s}. ${n} independent readings average ${x}. Using the table, what is the p-value for testing whether the mean is ${m0}, against the alternative that it is ${two ? 'different from' : up ? 'greater than' : 'less than'} ${m0}?`, p, 3, [`Standard error $${s}/\\sqrt{${n}} = ${round(s / rt, 4)}$, so $z = (${x} - ${m0}) / ${round(s / rt, 4)} = ${z}$.`, two ? `"Different" counts both tails: $2 \\times ${upper(Math.abs(z)).toFixed(4)}$` : `Only the ${up ? 'upper' : 'lower'} tail counts: $P(Z ${up ? '>' : '<'} ${z})$`, `$p = ${p.toFixed(4)}$`], { show: phiTable(r, [z]), data: { z, two, up } });
  }],
  [1900, 120, (r) => {
    const s = int(r, 2, 20), d = pick(r, [0.5, 1, 1.5, 2, 2.5, 3, 4, 5]), [za, al] = pick(r, [[1.645, 0.05], [2.326, 0.01], [1.282, 0.1]]), [zb, pw] = pick(r, [[0.842, 0.8], [1.282, 0.9], [1.645, 0.95]]), x = (((za + zb) * s) / d) ** 2, n = Math.ceil(x), m0 = int(r, 10, 150), tw = r() < 0.3 ? 2 : 1, N = Math.ceil(tw * x); if (n < 4 || N > 3000 || Math.abs(tw * x - Math.round(tw * x)) < 0.05) return null;
    return num(tw === 1 ? `Readings have standard deviation ${s}. You will test whether the mean is ${m0} against a larger mean, at significance level ${al} (one-sided). How many readings do you need to have probability ${pw} of rejecting when the true mean is ${m0 + d}? Use $P(Z > ${za}) = ${al}$ and $P(Z > ${zb}) = ${tidy(1 - pw)}$.` : `Two groups of $n$ people each will be compared on a score with standard deviation ${s}. A one-sided test of equal means at level ${al} should have probability ${pw} of rejecting when the second mean is ${d} higher. How large must $n$ be? Use $P(Z > ${za}) = ${al}$ and $P(Z > ${zb}) = ${tidy(1 - pw)}$.`, N, [`Reject when the ${tw === 1 ? 'average' : 'difference of averages'} is ${za} standard errors above the value being tested. That line must sit ${zb} below the true value.`, `So ${d} must be at least $${tidy(za + zb)}$ standard errors, and one is $${tw === 1 ? `${s}/\\sqrt n` : `${s}\\sqrt{2/n}`}$.`, `$n \\ge ${tw === 1 ? '' : '2'}\\left(\\frac{${tidy(za + zb)} \\times ${s}}{${d}}\\right)^2 = ${(tw * x).toFixed(1)}$, so ${N}.`], { near: Math.max(1, Math.ceil(N / 300)), data: { s, d, za, zb, tw } });
  }],
];

const DYADIC = [[1, 1, 1, 1], [1, 2, 3, 3], [1, 2, 3, 4, 4], [2, 2, 2, 3, 3], [1, 3, 3, 3, 3], [2, 2, 3, 3, 3, 3], [1, 2, 4, 4, 4, 4], [2, 2, 2, 4, 4, 4, 4], [1, 3, 3, 3, 4, 4], [2, 2, 3, 3, 3, 4, 4], [1, 2, 3, 5, 5, 5, 5], [2, 3, 3, 3, 3, 3, 3]].slice(1);
const entropy = [
  [1500, 75, (r) => {
    const d = shuffle(r, pick(r, DYADIC)), k = int(r, 2, 40), H = sum(d.map((x) => Q(x, 2 ** x))), names = LET.slice(0, d.length), cost = r() < 0.7;
    return num(cost ? `A source emits independent letters with the probabilities in the table. What is the smallest average number of bits, over all lossless codes, needed for a message of ${k * 8} letters?` : `A source emits letters with the probabilities in the table. What is its entropy in bits?`, cost ? k * 8 * val(H) : val(H), [`Surprise is $\\log_2(1/p)$: ${d.join(', ')} bits in order.`, `Average: $${d.map((x) => `\\frac{${x}}{${2 ** x}}`).join(' + ')} = ${tidy(val(H))}$`, ...(cost ? [`Independent letters add: $${k * 8} \\times ${tidy(val(H))} = ${tidy(k * 8 * val(H))}$. A Huffman code reaches this because every probability is a power of a half.`] : [])], { show: { table: { head: ['letter', 'probability'], rows: d.map((x, i) => [names[i], `$${T(Q(1, 2 ** x))}$`]) } }, data: { d, n: cost ? k * 8 : 1 } });
  }],
  [1700, 105, (r) => {
    const n = int(r, 4, 6), w = split(r, 20, n), names = LET.slice(0, n); let heap = [...w], ans = 0; const joins = []; while (heap.length > 1) { heap.sort((a, b) => a - b); const [a, b, ...rest] = heap; joins.push(`${a * 5} + ${b * 5} = ${(a + b) * 5}`); ans += a + b; heap = [...rest, a + b]; }
    return num('Letters occur with the percentages in the table. What is the average number of bits per letter of a Huffman code for them?', ans / 20, ['Join the two smallest again and again, until one group is left.', `In percentages: ${joins.join('; ')}.`, `Each join costs one bit for everything in it, so the average is the sum of the joined weights: ${ans * 5}%, which is ${ans / 20}.`], { show: { table: { head: ['letter', '%'], rows: w.map((x, i) => [names[i], x * 5]) } } });
  }],
];
const divergence = [
  [1700, 95, (r) => {
    const n = int(r, 4, 5), D = n === 4 ? [[1, 2, 3, 3], [1, 2, 3, 3], [2, 2, 2, 2]] : [[1, 2, 3, 4, 4], [2, 2, 2, 3, 3], [1, 3, 3, 3, 3]], a = shuffle(r, pick(r, D)), b = shuffle(r, pick(r, D)), rev = r() < 0.4, [p, s] = rev ? [b, a] : [a, b], kind = int(r, 0, 1), KL = sum(p.map((x, i) => Q(s[i] - x, 2 ** x))), CE = sum(p.map((x, i) => Q(s[i], 2 ** x))); if (!KL[0]) return null; const names = LET.slice(0, n), col = (d) => d.map((x) => `$${T(Q(1, 2 ** x))}$`), [cp, cs] = [col(a), col(b)], P1 = rev ? 'Q' : 'P', Q1 = rev ? 'P' : 'Q';
    return dp(kind ? `Letters truly follow ${P1}, but you use a code built to be optimal for ${Q1}. What is the average number of bits per letter?` : `What is $D(${P1} \\,\\|\\, ${Q1})$ in bits, the average under ${P1} of $\\log_2(${P1}/${Q1})$?`, val(kind ? CE : KL), 2, kind ? [`The code spends $\\log_2(1/${Q1})$ bits on each letter: ${s.join(', ')}.`, `Average under ${P1}, not ${Q1}: $${p.map((x, i) => `${T(Q(1, 2 ** x))} \\times ${s[i]}`).join(' + ')} = ${tidy(val(CE))}$`, `That is the entropy of ${P1} plus the divergence $D(${P1} \\,\\|\\, ${Q1}) = ${tidy(val(KL))}$.`] : [`$\\log_2(${P1}/${Q1})$ is ${p.map((x, i) => s[i] - x).join(', ')} in order.`, `Weight by ${P1}: $${p.map((x, i) => `${T(Q(1, 2 ** x))}(${s[i] - x})`).join(' + ')}$`, `$= ${tidy(val(KL))}$. The other order of P and Q usually gives something else.`], { show: { table: { head: ['letter', 'P', 'Q'], rows: names.map((x, i) => [x, cp[i], cs[i]]) } }, data: { p, s, kind } });
  }],
  [1850, 110, (r) => {
    const n = pick(r, [2, 4, 8]), lg = Math.log2(n), kind = int(r, 0, 2), h = (x) => (x <= 0 || x >= 1 ? 0 : -x * Math.log2(x) - (1 - x) * Math.log2(1 - x));
    if (kind === 0) { const e = int(r, 1, 49) / 100, m = int(r, 1, 6), x = m * (1 - h(e)); return dp(`A fair bit is sent through a channel that flips it with probability ${e}. ${m === 1 ? 'What is' : `This is done for ${m} independent fair bits, with independent flips. What is`} the mutual information, in bits, between what is sent and what arrives?`, x, 3, ['What arrives is also fair, so its entropy is 1 bit.', `Given what was sent, the only doubt is the flip: $h(${e}) = -${e}\\log_2 ${e} - ${tidy(1 - e)}\\log_2 ${tidy(1 - e)} = ${h(e).toFixed(4)}$`, `$1 - ${h(e).toFixed(4)} = ${(1 - h(e)).toFixed(4)}$${m > 1 ? `, times ${m}: ${x.toFixed(4)}` : ''}`], { data: { e, m } }); }
    if (kind === 1) { const e = pick(r, [10, 20, 25, 30, 40, 50, 60, 75, 80]) / 100, m = int(r, 1, 9), x = m * lg * (1 - e); return num(`Each symbol sent is one of ${n}, all equally likely. The channel delivers it intact, or, with probability ${e}, loses it, and the receiver can see that it was lost. For ${m === 1 ? 'one symbol' : `${m} independent symbols`}, what is the mutual information, in bits, between what is sent and what is received?`, x, [`Before, the doubt is $\\log_2 ${n} = ${lg}$ bits a symbol.`, `After, it is 0 if delivered and still ${lg} if lost: on average $${e} \\times ${lg} = ${tidy(e * lg)}$.`, `$${m > 1 ? `${m} \\times ` : ''}(${lg} - ${tidy(e * lg)}) = ${tidy(x)}$`], { data: { er: e, n, m } }); }
    const a = [[4, 0], [0, 4], [2, 2]], rows = shuffle(r, a).slice(0, 2), t = [pick(r, [[1, 1], [1, 3], [3, 1]])][0], j = rows.map((row, i) => row.map((x) => (x * t[i]) / (4 * (t[0] + t[1])))), col = [0, 1].map((c) => j[0][c] + j[1][c]), H = (xs) => -xs.filter((x) => x > 0).reduce((s, x) => s + x * Math.log2(x), 0), x = H(t.map((u) => u / (t[0] + t[1]))) + H(col) - H(j.flat()); const s = shuffle(r, ['rain', 'delay', 'alarm', 'fault', 'traffic', 'fog', 'strike', 'power cut']).slice(0, 2); return dp(`The table gives the joint probabilities of two yes-or-no events, ${s[0]} (down the side) and ${s[1]} (across the top). What is their mutual information in bits?`, x, 3, [`Margins: ${s[0]} ${t.map((u) => u / (t[0] + t[1])).join(', ')} and ${s[1]} ${col.join(', ')}.`, `$H(\\text{side}) = ${H(t.map((u) => u / (t[0] + t[1]))).toFixed(4)}$, $H(\\text{top}) = ${H(col).toFixed(4)}$, joint $= ${H(j.flat()).toFixed(4)}$`, `Side + top - joint: ${x.toFixed(4)}`], { show: { table: { head: ['', 'yes', 'no'], rows: j.map((row, i) => [['yes', 'no'][i], ...row]) } } });
  }],
];

const naive = [
  [1650, 100, (r) => {
    const V = int(r, 3, 9), a = int(r, 1, 3), n1 = int(r, 6, 30), n2 = int(r, 6, 30), c1 = [int(r, 0, 5), int(r, 0, 5)], c2 = [int(r, 0, 5), int(r, 0, 5)], pr = pick(r, [[1, 2], [1, 3], [1, 4], [2, 5], [2, 3], [3, 5]]), like = (c, n) => mul(Q(c[0] + a, n + a * V), Q(c[1] + a, n + a * V)), s = mul(pr, like(c1, n1)), h = mul(sub(1, pr), like(c2, n2)), x = val(div(s, add(s, h))); if (c1[0] + c1[1] > n1 || c2[0] + c2[1] > n2 || !(c1.includes(0) || c2.includes(0))) return null; const w = sample(r, ['win', 'free', 'meeting', 'report', 'prize', 'lunch', 'offer', 'agenda'], 2);
    return dp(`Spam makes up $${T(Q(...pr))}$ of messages. The table counts words in past mail; the vocabulary has ${V} words. Using naive Bayes, adding ${a} to every word count in each class, what is the probability that the message "${w.join(' ')}" is spam?`, x, 3, [`Smoothed totals: $${n1} + ${a} \\times ${V} = ${n1 + a * V}$ for spam and $${n2} + ${a} \\times ${V} = ${n2 + a * V}$ for the rest.`, `Spam: $${T(Q(...pr))} \\times \\frac{${c1[0] + a}}{${n1 + a * V}} \\times \\frac{${c1[1] + a}}{${n1 + a * V}} = ${val(s).toPrecision(4)}$`, `Not spam: $${T(sub(1, pr))} \\times \\frac{${c2[0] + a}}{${n2 + a * V}} \\times \\frac{${c2[1] + a}}{${n2 + a * V}} = ${val(h).toPrecision(4)}$`, `Share: ${x.toFixed(4)}. Without smoothing a single unseen word would force 0.`], { near: 0.002, show: { table: { head: ['', w[0], w[1], 'all words'], rows: [['spam', ...c1, n1], ['not spam', ...c2, n2]] } }, data: { pr: val(pr), a, V } });
  }],
];
const learning = [
  [1600, 80, (r) => {
    const kind = int(r, 0, 1), k = int(r, 2, 12);
    if (kind === 0) { const p = Q(int(r, 1, 19), 20), c = int(r, 1, 3), od = mul(div(p, sub(1, p)), pow(k, c)), x = div(od, add(od, 1)); return fraction(`A logistic model gives an event probability ${val(p)}. Raising one feature by 1 multiplies the odds by ${k}. What probability does the model give when that feature is raised by ${c}${c === 1 ? '' : ' in all'}?`, x, [`Odds now: $${T(div(p, sub(1, p)))}$. The log-odds are a straight line in the features, so odds multiply.`, `New odds: $${T(div(p, sub(1, p)))} \\times ${k}${c > 1 ? `^{${c}}` : ''} = ${T(od)}$`, `Probability is odds over odds plus 1: $${T(x)}$`]); }
    const xs = range(1, int(r, 3, 4)).map(() => int(r, -3, 4)), n = xs.length, s2 = int(r, 1, 5), t2 = int(r, 1, 6), ys = xs.map((x) => 2 * x + int(r, -2, 3)), sxy = xs.reduce((s, x, i) => s + x * ys[i], 0), sxx = xs.reduce((s, x) => s + x * x, 0), w = div(sxy, add(sxx, Q(s2, t2))); if (!sxy || sxx < 2) return null;
    return exact(`In the model $y = wx + \\text{noise}$, the noise is normal with mean 0 and variance ${s2}, and the prior on $w$ is normal with mean 0 and variance ${t2}. The data (x, y) are ${xs.map((x, i) => `(${x}, ${ys[i]})`).join(', ')}. What is the MAP estimate of $w$, the peak of its posterior?`, w, [`Maximising the posterior is minimising $\\sum (y - wx)^2 + \\lambda w^2$ with $\\lambda = \\sigma^2/\\tau^2 = ${T(Q(s2, t2))}$: ridge regression.`, `$w = \\dfrac{\\sum xy}{\\sum x^2 + \\lambda}$ with $\\sum xy = ${sxy}$ and $\\sum x^2 = ${sxx}$.`, `$w = ${T(w)}$, pulled towards 0 from the least squares value $${T(Q(sxy, sxx))}$.`], { data: { xs, ys, s2, t2 } });
  }],
  [1900, 130, (r) => {
    const n = int(r, 2, 6), h1 = int(r, 0, n), h2 = int(r, 0, n), a = pick(r, [[1, 2], [2, 3], [3, 4], [3, 5], [4, 5], [7, 10], [9, 10]]), b = pick(r, [[1, 3], [1, 4], [1, 5], [2, 5], [1, 2]]); if (h1 === h2 || val(a) <= val(b)) return null; const resp = (h) => { const u = mul(pow(a, h), pow(sub(1, a), n - h)), v = mul(pow(b, h), pow(sub(1, b), n - h)); return div(u, add(u, v)); }, g1 = resp(h1), g2 = resp(h2), x = val(div(add(mul(g1, h1), mul(g2, h2)), mul(n, add(g1, g2))));
    return dp(`Coins A and B have unknown heads probabilities, guessed as $${T(a)}$ for A and $${T(b)}$ for B. Twice, one of them was picked with equal chance and tossed ${n} times, giving ${plural(h1, 'head')} and then ${h2}. After one step of the EM algorithm, what is the new estimate for coin A?`, x, 3, [`E step: how likely is each session to be coin A? $${val(g1).toFixed(4)}$ and $${val(g2).toFixed(4)}$, by Bayes.`, `M step: share out the heads and tosses with those weights.`, `$\\dfrac{${val(g1).toFixed(4)} \\times ${h1} + ${val(g2).toFixed(4)} \\times ${h2}}{${n}(${val(g1).toFixed(4)} + ${val(g2).toFixed(4)})} = ${x.toFixed(4)}$`], { near: 0.003, data: { n, h1, h2, a: val(a), b: val(b) } });
  }],
];

const monte = [
  [1550, 80, (r) => {
    const kind = int(r, 0, 1), L = int(r, 1, 6), c = int(r, 1, 5), n = pick(r, [100, 400, 900, 2500, 10000]);
    if (kind === 0) { const p = pick(r, [0.1, 0.2, 0.5, 0.8, 0.9, 0.36, 0.64]), A = int(r, 2, 40), se = (A * Math.sqrt(p * (1 - p))) / Math.sqrt(n), d = se < 0.1 ? 4 : 3; return dp(`A shape sits inside a box of area ${A}. Of ${n} independent uniform points in the box, ${n * p} land in the shape. What is the estimated standard error of the resulting estimate of the shape's area?`, se, d, [`Estimate: $${A} \\times ${p} = ${tidy(A * p)}$. The hits are binomial.`, `The hit fraction has standard error $\\sqrt{${p} \\times ${tidy(1 - p)}/${n}} = ${tidy(Math.sqrt((p * (1 - p)) / n)).toFixed(5)}$.`, `Scale by ${A}: ${se.toFixed(d + 1)}`]); }
    const k = int(r, 1, 3), v = sub(Q(c * c * L ** (2 * k), 2 * k + 1), pow(Q(c * L ** k, k + 1), 2)), se = L * Math.sqrt(val(v) / n); return dp(`$\\int_0^{${L}} ${c === 1 ? '' : c}x${k > 1 ? `^${k}` : ''}\\,dx$ is estimated as ${L === 1 ? '' : `${L} times `}the average of the integrand at ${n} independent uniform points of $(0, ${L})$. What is the exact standard deviation of this estimate?`, se, 3, [`For $f(U)$: $E[f^2] - E[f]^2 = ${T(Q(c * c * L ** (2 * k), 2 * k + 1))} - \\left(${T(Q(c * L ** k, k + 1))}\\right)^2 = ${T(v)}$`, `Averaging divides the standard deviation by $\\sqrt{${n}} = ${Math.sqrt(n)}$${L === 1 ? '' : `, and the length multiplies it by ${L}`}.`, `$${L === 1 ? '' : `${L} \\times `}\\sqrt{${T(v)}}/${Math.sqrt(n)} =${se.toFixed(4)}$`], { data: { L, c, k, n } });
  }],
];
const sampling = [
  [1700, 95, (r) => {
    const kind = int(r, 0, 1);
    if (kind === 0) { const f0 = shape(r); if (!f0) return null; const [s, c, b] = f0, all = polyArea(c, 0, b), f = (x) => c.reduce((t, a, i) => t + a * x ** i, 0), xk = s.match(/^x(?:\^(\d))?\(/), kk = xk ? Number(xk[1] ?? 1) : 0, peak = xk ? Q(kk ** kk * b ** (kk + 1), (kk + 1) ** (kk + 1)) : s.startsWith(`${b * b} -`) ? Q(b * b) : Q(f(b)), acc = div(all, mul(peak, b)), k = int(r, 1, 9) * 10, x = div(k, acc); return exact(`To sample from the density proportional to $${s}$ on $[0, ${b}]$, you propose X uniform on $[0, ${b}]$ and accept it with probability $f(X)/\\max f$, where $f$ is that formula. What is the expected number of proposals needed for ${k} accepted samples?`, x, [`The largest value of $f$ on the interval is $${T(peak)}$ and its area is $${T(all)}$.`, `A proposal is accepted with probability area over box: $${T(all)} \\div \\left(${b} \\times ${T(peak)}\\right) = ${T(acc)}$`, `Expected proposals: $${k} \\div ${T(acc)} = ${T(x)}$`], { data: { c, b, k } }); }
    const n = 3, p = split(r, 10, 3), s = split(r, 10, 3), xs = sample(r, range(1, 9), 3).sort((a, b) => a - b), seen = [0, 1, 2].map(() => int(r, 0, 5)), N = seen.reduce((a, b) => a + b), x = val(div(sum(seen.map((m, i) => Q(m * p[i] * xs[i], s[i]))), N || 1)), self = r() < 0.5, y = val(div(sum(seen.map((m, i) => Q(m * p[i] * xs[i], s[i]))), N ? sum(seen.map((m, i) => Q(m * p[i], s[i]))) : 1)); if (N < 4 || seen.filter(Boolean).length < 2 || Math.abs(x - y) < 0.05) return null;
    return dp(`You want the mean of X under P, but the sample came from Q. The table shows how often each value was drawn. Using importance weights P/Q${self ? ', divided by their total so that they add to 1' : ' and dividing by the number of draws'}, what is the estimate?`, self ? y : x, 2, [`Weights $P/Q$: $${p.map((a, i) => T(Q(a, s[i]))).join(', ')}$`, `Weighted total of the values: $${T(sum(seen.map((m, i) => Q(m * p[i] * xs[i], s[i]))))}$`, self ? `Divide by the total weight $${T(sum(seen.map((m, i) => Q(m * p[i], s[i]))))}$: ${y.toFixed(3)}` : `Divide by the ${N} draws: ${x.toFixed(3)}`], { show: { table: { head: ['value', 'P', 'Q', 'times drawn'], rows: xs.map((x, i) => [x, p[i] / 10, s[i] / 10, seen[i]]) } }, data: { self } });
  }],
  [1900, 125, (r) => {
    const a = int(r, -5, 6), b = int(r, 1, 6), c = int(r, -6, 6); if (!c || !a) return null; const v1 = add(Q(b * b, 12), Q(4 * c * c, 45), Q(b * c, 6)), v2 = Q(c * c, 180), ratio = div(v1, mul(2, v2)), f = `${a} ${'+'} ${b === 1 ? '' : b}u ${c < 0 ? '-' : '+'} ${Math.abs(c) === 1 ? '' : Math.abs(c)}u^2`;
    return exact(`To estimate $E[f(U)]$ for $f(u) = ${f}$ with U uniform on $(0, 1)$, you can average $2m$ independent values $f(U_i)$, or $m$ pairs $\\frac12\\left(f(U_i) + f(1 - U_i)\\right)$. Both use $2m$ evaluations. How many times smaller is the variance of the second estimate?`, ratio, [`Plain: $\\operatorname{Var} f(U) = \\frac{${b * b}}{12} + \\left(${T(Q(b * c, 6))}\\right) + \\frac{4 \\cdot ${c * c}}{45} = ${T(v1)}$, divided by $2m$.`, `In a pair the linear part cancels. What is left varies as $${c === 1 ? '' : c === -1 ? '-' : c}\\left(U - \\frac12\\right)^2$, with variance $\\frac{${c * c}}{180}$, divided by $m$.`, `Ratio: $\\dfrac{${T(v1)}}{2} \\div ${T(v2)} = ${T(ratio)}$`], { data: { a, b, c } });
  }],
];

const sigma = [
  [1550, 70, (r) => {
    const n = int(r, 6, 10), k = int(r, 2, 3), sets = range(1, k).map(() => sample(r, range(1, n), int(r, 2, n - 2)).sort((a, b) => a - b)), key = range(1, n).map((x) => sets.map((s) => (s.includes(x) ? 1 : 0)).join('')), atoms = [...new Set(key)].map((c) => range(1, n).filter((x) => key[x - 1] === c)), m = atoms.length; if (new Set(sets.map(String)).size < k || m < 3) return null; const [ask, ans] = r() < 0.6 ? ['How many events does the smallest σ-algebra on Ω containing them have?', 2 ** m] : ['A function that is measurable for the smallest σ-algebra containing them can take at most how many different values?', m];
    return num(`$\\Omega = \\{1, \\dots, ${n}\\}$. Take the events ${list(sets.map((s) => `{${s.join(', ')}}`))}. ${ask}`, ans, [`Complements and intersections cut $\\Omega$ into pieces that cannot be split: ${atoms.map((a) => `{${a.join(', ')}}`).join(', ')}.`, `That is ${m} pieces.`, ans === m ? `A measurable function must be constant on each piece, so at most ${m} values.` : `Every event is a union of pieces, each in or out: $2^{${m}} = ${ans}$`], { data: { sets, n } });
  }],
];
const mixedLaw = [
  [1650, 85, (r) => {
    const b = int(r, 2, 8), at = int(r, 1, b - 1), low = int(r, 0, 4), jump = int(r, 1, 6), top = 10 - low - jump, kind = int(r, 0, 2); if (top < 1) return null; // F: low/10 atom at 0, then linear to b with an atom at `at`
    const slope = Q(top, 10 * b), ans = kind === 0 ? add(mul(slope, Q(at)), Q(jump, 10)) : kind === 1 ? add(mul(slope, Q(b * b, 2)), Q(jump * at, 10)) : null; const c = int(r, 1, b); const [ask, x, how] = [[`P(${at - 1 < 0 ? 0 : at - 1} < X \\le ${at})`, add(slope, Q(jump, 10)), `The smooth part gives $${T(slope)}$ over that interval, and the jump at ${at} is included.`], ['E[X]', ans, `Atom: $${at} \\times ${jump / 10}$${low ? '. The atom at 0 adds nothing' : ''}. Smooth part: density $${T(slope)}$ on $(0, ${b})$, giving $${T(mul(slope, Q(b * b, 2)))}$.`], [`P(X < ${c})`, add(Q(low, 10), mul(slope, c), c > at ? Q(jump, 10) : Q(0)), `${low ? `The atom at 0 gives ${low / 10}, t` : 'T'}he smooth part $${T(mul(slope, c))}$, and the atom at ${at} ${c > at ? `gives ${jump / 10}` : 'is not below ' + c}.`]][kind];
    return exact(`X has cumulative distribution function $F(x) = ${low ? `${low / 10} + ` : ''}${T(slope)}x$ for $0 \\le x < ${at}$, $F(x) = ${(low + jump) / 10} + ${T(slope)}x$ for $${at} \\le x \\le ${b}$, 0 before 0 and 1 after ${b}. What is $${ask}$?`, x, [`$F$ jumps by ${low ? `${low / 10} at 0 and by ` : ''}${jump / 10} at ${at}. Everywhere else it climbs with slope $${T(slope)}$.`, how, `$${T(x)}$`], { data: { low, jump, at, b, kind, c } });
  }],
];
const nullSets = [
  [1400, 50, (r) => { const p = int(r, 1, 3), a = int(r, 1, 9), e = int(r, 1, 6), c = int(r, 1, 12), x = Q(c * e ** (p + 1), p + 1), xp = `${c === 1 ? '' : c}x${p > 1 ? `^${p}` : ''}`; return exact(`Let $f(x) = ${a}$ at every rational $x$ in $[0, ${e}]$ and $f(x) = ${xp}$ at every irrational $x$ there. What is the Lebesgue integral of $f$ over $[0, ${e}]$?`, x, ['The rationals are countable, so they have measure 0 and cannot affect the integral.', `So $f$ equals $${xp}$ almost everywhere.`, `$\\int_0^{${e}} ${xp}\\,dx = ${T(x)}$. The Riemann integral does not exist.`], { data: { c, p, e } }); }],
  [1850, 105, (r) => weighted(r, [1, 4], [
    () => { const d = int(r, 3, 12), k = int(r, 1, d - 1), m = int(r, 2, 6), x = pow(Q(d - k, d), m), y = r() < 0.5; if (gcd(d, k) > 1 || d ** m > 5000) return null; return exact(`Start with $[0, 1]$. At each stage, from every interval that is left, remove open pieces totalling $${T(Q(k, d))}$ of its length. What is the Lebesgue measure of what ${y ? `is left after ${m} stages` : `has been removed after ${m} stages`}?`, y ? x : sub(1, x), [`Each stage keeps $${T(Q(d - k, d))}$ of the length.`, `After ${m} stages $\\left(${T(Q(d - k, d))}\\right)^{${m}} = ${T(x)}$ is left.`, ...(y ? [] : [`Removed: $${T(sub(1, x))}$`]), 'In the limit the measure left is 0, although uncountably many points can remain.'], { data: { keep: (d - k) / d, m, y } }); },
    () => { const w = Q(int(r, 1, 9), int(r, 3, 24)), c = Q(int(r, 1, 7), int(r, 1, 7)), tot = div(mul(c, w), sub(1, mul(2, w))); if (val(w) >= 0.45 || val(tot) >= 1 || val(tot) <= 0) return null; const left = sub(1, tot), cs = val(c) === 1 ? '' : `${T(c)}`; return exact(`Start with $[0, 1]$. At stage $n = 1, 2, 3, \\dots$, remove from the middle of each of the $2^{n-1}$ intervals left an open interval of length $${cs}\\left(${T(w)}\\right)^n$. What is the Lebesgue measure of what remains after all the stages?`, left, [`Stage $n$ removes $2^{n-1} \\cdot ${cs}\\left(${T(w)}\\right)^n$ in all, and the pieces are disjoint.`, `By countable additivity the total is a geometric series with first term $${T(mul(c, w))}$ and ratio $${T(mul(2, w))}$: $${T(tot)}$.`, `Left: $${T(left)}$. The set has positive measure and yet contains no interval.`], { data: { w: val(w), c: val(c) } }); },
  ])],
];

const lebesgue = [
  [1550, 80, (r) => {
    const kind = pick(r, [0, 0, 1, 2, 2, 2, 2, 2, 2, 2, 2]);
    if (kind === 0) { const n = int(r, 3, 9), c = int(r, 1, 6), k = int(r, 1, 3), tot = range(0, n - 1).reduce((s, i) => s + i ** k, 0), x = Q(c * tot, n), co = c === 1 ? '' : c; return exact(`Let $s(x) = ${co}\\lfloor ${n}x \\rfloor${k > 1 ? `^${k}` : ''}$ on $[0, 1)$, where $\\lfloor\\ \\rfloor$ rounds down. What is its Lebesgue integral over $[0, 1)$?`, x, [`$s$ is simple: it takes the value $${c === 1 ? '' : `${c} \\cdot `}j${k > 1 ? `^${k}` : ''}$ on a set of measure $\\frac{1}{${n}}$, for $j = 0$ to ${n - 1}.`, 'Add value times measure.', `$\\frac{${c}}{${n}} \\times ${tot} = ${T(x)}$`], { data: { n, c, k } }); }
    if (kind === 1) { const c = int(r, 2, 9), b = int(r, 1, 6), top = b * c, x = Q((top * (top - 1)) / 2, c); return exact(`Let $s(x) = \\lfloor ${c}x \\rfloor$ on $[0, ${b}]$, where $\\lfloor\\ \\rfloor$ rounds down. What is $\\sum_{j \\ge 1} m\\{x : s(x) \\ge j\\}$, with $m$ for Lebesgue measure?`, x, [`$s(x) \\ge j$ exactly when $x \\ge j/${c}$, a set of measure $${b} - j/${c}$.`, `Add for $j = 1$ to ${top}: $${T(x)}$. Slicing horizontally like this gives the integral of $s$.`], { data: { c, b } }); }
    const a = nonzero(r, -5, 6), b = nonzero(r, -5, 6), p = int(r, 0, 5), u = int(r, 0, 8), P = p + int(r, 2, 7), U = u + int(r, 2, 7), over = Math.min(P, U) - Math.max(p, u); if (over < 1 || a === b || (P - p === over && U - u === over)) return null; const x = a * a * (P - p) + b * b * (U - u) + 2 * a * b * over, co = (k, first) => `${k < 0 ? '-' : first ? '' : '+'} ${Math.abs(k) === 1 ? '' : Math.abs(k)}`;
    return num(`Let $s = ${co(a, 1)}\\mathbf 1_{[${p}, ${P})} ${co(b)}\\mathbf 1_{[${u}, ${U})}$, where $\\mathbf 1_A$ is 1 on $A$ and 0 elsewhere. What is the Lebesgue integral of $s^2$ over the whole line?`, x, [`On the overlap, of length ${over}, $s = ${a + b}$, so $s^2 = ${(a + b) ** 2}$.`, `Elsewhere $s^2 = ${a * a}$ on length ${P - p - over} and $s^2 = ${b * b}$ on length ${U - u - over}.`, `$${(a + b) ** 2} \\times ${over} + ${a * a} \\times ${P - p - over} + ${b * b} \\times ${U - u - over} = ${x}$`], { data: { a, b, p, P, u, U } });
  }],
  [1800, 105, (r) => {
    const a = int(r, 1, 12), b = int(r, 1, 6), c = int(r, 1, 6), kind = int(r, 0, 3), k = int(r, 1, 4), p = int(r, 1, 3);
    const [f, lim, inner, how, name] = [
      [`\\int_0^1 \\left(${co(a)}x${k > 1 ? `^${k}` : ''} + ${b * c === 1 ? '' : b * c}n\\,\\mathbf 1_{(0, 1/(${c === 1 ? '' : c}n))}(x)\\right)dx`, add(Q(a, k + 1), b), Q(a, k + 1), `The bump has height $${b * c === 1 ? '' : b * c}n$ and width $1/(${c === 1 ? '' : c}n)$: area ${b} for every $n$. It escapes to 0 and is not lost from the integral.`, `no integrable function lies above all of them, so dominated convergence does not apply`],
      [`\\int_0^1 ${a}(n + 1)x^n(1 + ${b === 1 ? '' : b}x^{${k}})\\,dx`, Q(a * (1 + b)), Q(0), `$(n + 1)x^n$ has area 1 and piles up at $x = 1$, where the other factor is $${1 + b}$.`, 'the pointwise limit is 0 for $x < 1$, and no integrable function dominates'],
      [`\\int_0^${b === 1 ? '1' : `{${b}}`} \\frac{${a}nx^{${k}}}{${c} + nx}\\,dx`, Q(a * b ** k, k), null, `$\\frac{nx}{${c} + nx} \\to 1$ for $x > 0$ and never passes 1, so the integrand is at most $${a}x^{${k - 1}}$.`, 'dominated convergence applies, and the limit is $\\int ' + `${a}x^{${k - 1}}\\,dx$`],
      [`\\int_0^{${b}} ${a}x^{${p}}\\left(1 - \\tfrac{x}{${b * 1}}\\right)^{n}\\,n^{${p + 1}}\\,dx`, Q(a * fact(p) * b ** (p + 1)), Q(0), `Put $x = ${b}u/n$: the integral becomes $${a} \\cdot ${b}^{${p + 1}}\\int_0^n u^{${p}}(1 - u/n)^n\\,du$, dominated by $u^{${p}}e^{-u}$.`, `dominated convergence applies after the substitution, and the limit is $${a} \\cdot ${b}^{${p + 1}} \\cdot ${p}!$`]][kind];
    return exact(`What is the limit as $n \\to \\infty$ of $${f}$?`, lim, [how, `Here ${name}.`, inner && !(inner[0] === 0 && kind === 3) ? `Limit: $${T(lim)}$, while the integral of the pointwise limit is $${T(inner)}$.` : `Limit: $${T(lim)}$`], { data: { kind, a, b, c, k, p } });
  }],
];
const swapProof = [
  [2050, 130, (r) => {
    const a = int(r, 2, 9), b = int(r, 1, 9), k = int(r, 1, 3), X = k === 1 ? 'x' : `x^${k}`;
    return flawed(r, { claim: `$\\lim_{n \\to \\infty} \\displaystyle\\int_0^{\\infty} ${b === 1 ? '' : b}e^{-${a}x}\\cos\\left(\\tfrac{${X}}{n}\\right)dx = ${T(Q(b, a))}$`, lines: [`Let $f_n(x) = ${b === 1 ? '' : b}e^{-${a}x}\\cos(${X}/n)$. Each $f_n$ is continuous, so it is measurable.`, `For each fixed $x$, $${X}/n \\to 0$, so $f_n(x) \\to ${b === 1 ? '' : b}e^{-${a}x}$.`, `$|f_n(x)| \\le ${b === 1 ? '' : b}e^{-${a}x}$ for all $n$ and $x$, and this bound has a finite integral.`, `By dominated convergence $\\lim \\int f_n = \\int_0^\\infty ${b === 1 ? '' : b}e^{-${a}x}\\,dx$.`, `That integral is $${T(Q(b, a))}$.`],
      faults: [
        { at: 1, lines: [`$${X}/n \\to 0$ uniformly in $x$, so $f_n \\to ${b === 1 ? '' : b}e^{-${a}x}$ pointwise.`], why: 'The convergence is only pointwise: for every n there are x that make the argument large.' },
        { at: 2, lines: [`$|f_n(x)| \\le ${b}$ for all $n$ and $x$, and this constant bound is integrable on $(0, \\infty)$.`], why: 'A positive constant has an infinite integral over a half-line, so it cannot dominate.' },
        { at: 2, lines: [`$f_n(x)$ increases with $n$ for every $x$, since $\\cos(${X}/n)$ increases to 1.`, `By monotone convergence $\\lim \\int f_n = \\int_0^\\infty ${b === 1 ? '' : b}e^{-${a}x}\\,dx$.`], why: 'The sequence is not monotone: the cosine still swings while its argument is large.' },
        { at: 3, lines: [`Pointwise convergence on its own gives $\\lim \\int f_n = \\int_0^\\infty ${b === 1 ? '' : b}e^{-${a}x}\\,dx$, whether or not there is a bound.`], why: 'Pointwise convergence alone is not enough for the swap: mass can escape, as with a bump of area 1.' },
      ], decoys: ['The limit function is not measurable.', 'The integral of the limit is infinite.', 'Each f must be non-negative for its integral to exist.', 'A dominating function must itself be a member of the sequence.'], steps: [`$|\\cos| \\le 1$ gives the bound, and $\\int_0^\\infty ${b === 1 ? '' : b}e^{-${a}x}dx = ${T(Q(b, a))}$.`], data: { t: 'dct', a, b, k } });
  }],
];

const partition = [
  [1600, 85, (r) => {
    const n = pick(r, [6, 8, 9, 10, 12]), m = int(r, 2, 3), at = int(r, 1, n), c = int(r, -4, 4), [say, cell] = pick(r, [[`the remainder when $\\omega$ is divided by ${m}`, (w) => w % m], [`whether $\\omega$ is at most ${Math.floor(n / m)}`, (w) => w <= Math.floor(n / m)], [`$|\\omega - ${m + 1}|$`, (w) => Math.abs(w - m - 1)], [`the larger of $\\omega$ and ${Math.ceil(n / 2)}`, (w) => Math.max(w, Math.ceil(n / 2))]]), f = (w) => w * w + c * w, mine = range(1, n).filter((w) => cell(w) === cell(at)), wt = r() < 0.5 ? (w) => w : () => 1, x = Q(mine.reduce((s, w) => s + wt(w) * f(w), 0), mine.reduce((s, w) => s + wt(w), 0)); if (mine.length < 2 || mine.length === n || !c) return null;
    return exact(`$\\omega$ is drawn from 1 to ${n}, ${wt(2) === 1 ? 'all equally likely' : 'with probability proportional to $\\omega$'}. Let $\\mathcal G$ be the σ-algebra that knows only ${say}, and let $X = \\omega^2 ${c < 0 ? '-' : '+'} ${Math.abs(c) === 1 ? '' : Math.abs(c)}\\omega$. What is $E[X \\mid \\mathcal G]$ at $\\omega = ${at}$?`, x, [`$\\mathcal G$ cannot tell apart ${list(mine)}.`, `X there is ${mine.map(f).join(', ')}.`, `$E[X \\mid \\mathcal G]$ is constant on that set, equal to the average of X over it${wt(2) === 1 ? '' : `, weighted by ${mine.join(', ')}`}: $${T(x)}$`], { data: { n, at, c, mine, prop: wt(2) !== 1 } });
  }],
  [1850, 110, (r) => {
    const w = split(r, 10, 3), m = [int(r, -5, 9), int(r, -5, 9), int(r, -5, 9)], s = [int(r, 1, 6), int(r, 1, 6), int(r, 1, 6)], E = (f) => [0, 1, 2].reduce((t, i) => t + w[i] * f(i), 0) / 10, mean = E((i) => m[i]), between = E((i) => m[i] ** 2) - mean ** 2, within = E((i) => s[i] ** 2), kind = int(r, 0, 2); if (new Set(m).size < 3) return null;
    const [ask, x, how] = [['the smallest possible value of $E[(X - Z)^2]$ over all $\\mathcal G$-measurable $Z$', within, 'The best Z is $E[X \\mid \\mathcal G]$, and what is left over is the average variance inside the cells.'], ['$\\operatorname{Var}(E[X \\mid \\mathcal G])$', between, 'This is the variance of the cell means alone.'], ['$\\operatorname{Var}(X)$', within + between, 'By Pythagoras the two parts are orthogonal, so they add.']][kind];
    return num(`$\\mathcal G$ is generated by a partition into three cells. The table gives each cell's probability and the mean and standard deviation of X within it. What is ${ask}?`, x, [how, `Between: mean of X is ${tidy(mean)}, and the cell means vary about it by ${tidy(between)}.`, `Within: $${[0, 1, 2].map((i) => `${w[i] / 10} \\times ${s[i] ** 2}`).join(' + ')} = ${tidy(within)}$`, `Answer: ${tidy(x)}`], { show: { table: { head: ['probability', 'mean of X', 'sd of X'], rows: [0, 1, 2].map((i) => [w[i] / 10, m[i], s[i]]) } }, data: { kind } });
  }],
];
const doob = [
  [1700, 85, (r) => {
    const n = int(r, 3, 12), k = int(r, 1, n - 1), kind = int(r, 0, 2), s = int(r, 1, 40), m = int(r, 1, 9), v = int(r, 1, 9);
    if (kind === 0) return exact(`$${row(n)}$ are independent with the same distribution, and their sum is $S$. What is $E[${row(k, 'X', ' + ')} \\mid S]$ when $S = ${s}$?`, Q(k * s, n), [`By symmetry every $E[X_i \\mid S]$ is the same.`, `They add to $E[S \\mid S] = S$, so each is $S/${n}$.`, `$\\frac{${k}}{${n}} \\times ${s} = ${T(Q(k * s, n))}$. No distribution was needed.`], { data: { n, k, s } });
    if (kind === 1) return num(`$${row(n)}$ are independent, each with mean ${m} and variance ${v}, and S is their sum. After seeing $${row(k)}$, ${k > 1 ? 'which add to' : 'which is'} ${s}, what is $E[S^2 \\mid ${row(k)}]$?`, (s + (n - k) * m) ** 2 + (n - k) * v, ['What has been seen is a constant now. The rest is independent of it, so it keeps its ordinary mean and variance.', `Conditional mean of S: $${s} + ${n - k} \\times ${m} = ${s + (n - k) * m}$. Conditional variance: $${n - k} \\times ${v} = ${(n - k) * v}$.`, `$${s + (n - k) * m}^2 + ${(n - k) * v} = ${(s + (n - k) * m) ** 2 + (n - k) * v}$`], { data: { n, k, s, m, v } });
    const p = chance(r, [3, 4, 5]), need = int(r, 1, 3), left = n - k; if (left < need || left > 5) return null; const x = sum(range(need, left).map((i) => mul(choose(left, i), pow(p, i), pow(sub(1, p), left - i)))); const had = int(r, 0, k); return fraction(`A coin with heads probability $${T(p)}$ is tossed ${n} times. Let $M_k = P(\\text{at least } ${had + need} \\text{ heads in all} \\mid \\text{first } k \\text{ tosses})$. What is $M_{${k}}$ if the first ${k} toss${k === 1 ? '' : 'es'} gave ${plural(had, 'head')}?`, x, [`$M_k$ is a martingale: the best forecast given what is known so far.`, `${left} toss${left === 1 ? '' : 'es'} remain and at least ${plural(need, 'head')} ${need === 1 ? 'is' : 'are'} needed.`, `$${T(x)}$`], { data: { p: val(p), left, need } });
  }],
  [2050, 120, (r) => {
    const k = int(r, 0, 3), l = int(r, 0, 3), ratio = r() < 0.5, c = int(r, 1, 9), extra = int(r, 0, 9), pw = k + l + (ratio ? 1 : 0), m1 = Q(pw + 1, pw + 2), x = add(mul(c, m1), extra), f = (n, v) => (n === 0 ? '1' : `${n + 1}${v}${n > 1 ? `^${n}` : ''}`); if (k + l === 0) return null;
    return exact(`X and Y are independent, with densities $${f(k, 'x')}$ and $${f(l, 'y')}$ on $(0, 1)$. Condition on the event $X = Y$, understood as the limit of $${ratio ? '|Y/X - 1| < \\varepsilon' : '|Y - X| < \\varepsilon'}$ as $\\varepsilon \\to 0$. What is the conditional mean of $${c === 1 ? '' : c}X${extra ? ` + ${extra}` : ''}$?`, x, [`Given $X = x$, Y must fall in a window of width about $${ratio ? '2\\varepsilon x' : '2\\varepsilon'}$ around $x$, where its density is $${f(l, 'x')}$.`, `So X gets density proportional to $x^{${k}} \\cdot x^{${l}}${ratio ? ' \\cdot x' : ''}$ on $(0, 1)$, with mean $${T(m1)}$.`, `$${T(x)}$. The other natural limit gives a different answer: an event of probability 0 has no conditional law of its own.`], { data: { k, l, ratio, c, extra } });
  }],
];

const sums = [
  [1500, 75, (r) => {
    const d = int(r, 2, 8), x = Q(int(r, 1, d - 1), d), a = int(r, 0, 7), b = int(r, 1, 7), m = int(r, 1, 3), y = val(x) > 0.8 ? null : sub(add(div(a, sub(1, x)), div(mul(b, x), pow(sub(1, x), 2))), sum(range(0, m - 1).map((k) => mul(a + b * k, pow(x, k))))); if (!y) return null;
    return exact(`What is $\\displaystyle\\sum_{k=${m}}^{\\infty} (${a ? `${a} + ` : ''}${b === 1 ? '' : b}k)\\left(${T(x)}\\right)^k$?`, y, [`From $k = 0$: $\\sum r^k = \\frac{1}{1 - r}$ and $\\sum k r^k = \\frac{r}{(1 - r)^2}$, here $${T(div(1, sub(1, x)))}$ and $${T(div(x, pow(sub(1, x), 2)))}$.`, `So the full sum is $${T(add(div(a, sub(1, x)), div(mul(b, x), pow(sub(1, x), 2))))}$.`, `Take off the terms before $k = ${m}$: $${T(sum(range(0, m - 1).map((k) => mul(a + b * k, pow(x, k)))))}$. That leaves $${T(y)}$.`], { data: { x: val(x), a, b, m } });
  }],
  [1750, 95, (r) => {
    const n = int(r, 4, 16), kind = pick(r, [0, 0, 1, 1, 1, 1, 2, 2, 3, 4, 4, 4, 4]), c = int(r, 2, 6), a = int(r, 4, 16), b = int(r, 4, 16), k = int(r, 3, Math.min(a, b)), pw = int(r, 1, 3);
    const [s, x, how] = [
      [`\\sum_{k=0}^{${n}} k\\binom{${n}}{k}${c}^k`, n * c * (1 + c) ** (n - 1), [`$k\\binom{${n}}{k} = ${n}\\binom{${n - 1}}{k-1}$`, `So the sum is $${n} \\cdot ${c}\\sum_j \\binom{${n - 1}}{j}${c}^j = ${n * c} \\times ${1 + c}^{${n - 1}}$`]],
      [`\\sum_{k=0}^{${k}} \\binom{${a}}{k}\\binom{${b}}{${k}-k}`, choose(a + b, k), [`Choose ${k} from ${a} and ${b} together, sorted by how many come from the first group.`, `$\\binom{${a + b}}{${k}}$`]],
      [`\\sum_{k=${k}}^{${n + k}} \\binom{k}{${k}}`, choose(n + k + 1, k + 1), [`Sort the choices of ${k + 1} numbers from 1 to ${n + k + 1} by the largest number chosen.`, `$\\binom{${n + k + 1}}{${k + 1}}$`]],
      [`\\sum_{k=0}^{${n}} k(k-1)\\binom{${n}}{k}${pw === 1 ? '' : `${pw}^k`}`, n * (n - 1) * pw * pw * (1 + pw) ** (n - 2), [`$k(k-1)\\binom{${n}}{k} = ${n} \\cdot ${n - 1}\\binom{${n - 2}}{k-2}$`, `$${n * (n - 1) * pw * pw} \\times ${1 + pw}^{${n - 2}}$`]],
      [`\\sum_{k=0}^{${k}} k\\binom{${a}}{k}\\binom{${b}}{${k}-k}`, a * choose(a + b - 1, k - 1), [`$k\\binom{${a}}{k} = ${a}\\binom{${a - 1}}{k-1}$`, `What is left is choosing ${k - 1} from $${a - 1} + ${b}$: $${a}\\binom{${a + b - 1}}{${k - 1}}$`]]][kind]; if (x > 9e6) return null;
    return num(`What is $\\displaystyle ${s}$?`, x, [...how, `$= ${x}$`], { data: { kind, n, c, a, b, k, pw } });
  }],
];

const integrals = [
  [1550, 80, (r) => {
    const a = int(r, 1, 8), k = int(r, 0, 5), n = int(r, 2, 7), kind = pick(r, [0, 0, 0, 0, 1, 2, 2]), b = int(r, 1, 6);
    if (kind === 0) { const c = int(r, 1, 5), m = int(r, 0, 3), x = add(Q(b * fact(k + 1), a ** (k + 2)), Q(c * fact(m), a ** (m + 1))); if (m === k + 1) return null; const t = (co, p) => `${co === 1 && p ? '' : co}${p ? `x${p > 1 ? `^${p}` : ''}` : ''}`; return exact(`What is $\\displaystyle\\int_0^{\\infty} (${t(b, k + 1)} + ${t(c, m)})e^{-${a === 1 ? '' : a}x}\\,dx$?`, x, [`By parts, or from the gamma density: $\\int_0^\\infty x^p e^{-ax}\\,dx = \\dfrac{p!}{a^{p+1}}$`, `Pieces: $${T(Q(b * fact(k + 1), a ** (k + 2)))}$ and $${T(Q(c * fact(m), a ** (m + 1)))}$`, `$${T(x)}$`], { data: { b, p: k + 1, c, m, a } }); }
    if (kind === 1) { const p = Q(int(r, 5, 24), 4); if (val(p) - 1 <= 0 || p[1] === 1) return null; const th = sub(p, 1); return exact(`X has density $c\\,x^{-${T(p)}}$ for $x > 1$. The moments $E[X^s]$ are finite only for $s$ below some limit. What is that limit?`, th, [`$E[X^s] = c\\int_1^\\infty x^{s - ${T(p)}}\\,dx$`, 'A power integrates to a finite value at infinity only when its exponent is below $-1$.', `$s - ${T(p)} < -1$, so $s < ${T(th)}$.`], { data: { p: val(p) } }); }
    const h = int(r, 1, 12), m = int(r, -9, 9), v = pick(r, [[1, 2], [1, 1], [2, 1], [1, 8], [9, 2], [1, 18], [8, 1], [3, 2], [5, 2], [3, 1], [4, 1], [5, 1]]); if (!m) return null; const al = div(1, mul(2, v)); const bb = mul(2, al, m), x = v; return exact(`X has density proportional to $e^{-${T(al)}x^2 ${bb[0] < 0 ? '-' : '+'} ${T(Q(Math.abs(bb[0]), bb[1]))}x}$ on the whole line. What is $E[X^2]$?`, add(v, m * m), [`Complete the square: the exponent is $-${T(al)}(x ${m < 0 ? '+' : '-'} ${Math.abs(m)})^2$ plus a constant.`, `That is a normal with mean ${m} and variance $\\frac{1}{2 \\cdot ${T(al)}} = ${T(v)}$.`, `$E[X^2] = ${T(v)} + (${m})^2 = ${T(add(v, m * m))}$`], { data: { al: val(al), bb: val(bb) } });
  }],
];
const forms = [
  [1700, 90, (r) => {
    const v = [int(r, 1, 12), int(r, 1, 12), int(r, 1, 12)], a = nonzero(r, -4, 5), b = nonzero(r, -4, 5), det = v[0] * v[1] - a * a, rest = v[2] * v[0] - b * b; if (det <= 0 || rest <= 0) return null; const disc = det * rest, rt = Math.sqrt(disc); if (!Number.isInteger(rt)) return null; const lo = Q(a * b - rt, v[0]), hi = Q(a * b + rt, v[0]); if ([lo, hi].some((x) => Math.abs(val(x) * 1000 - Math.round(val(x) * 1000)) > 1e-7)) return null;
    return nums(`$${texMatrix([[v[0], a, b], [a, v[1], 'c'], [b, 'c', v[2]]])}$ is to be a covariance matrix. What are the smallest and largest values of $c$ that allow it?`, [['Smallest', val(lo)], ['Largest', val(hi)]], ['It must be positive semidefinite: no combination may have negative variance.', `Take out the first variable. What is left has variances $${v[1]} - \\frac{${a * a}}{${v[0]}} = ${T(Q(det, v[0]))}$ and $${v[2]} - \\frac{${b * b}}{${v[0]}} = ${T(Q(rest, v[0]))}$, and covariance $c - ${val(Q(a * b, v[0])) < 0 ? `\\left(${T(Q(a * b, v[0]))}\\right)` : T(Q(a * b, v[0]))}$.`, `So $\\left(c ${a * b < 0 ? '+' : '-'} ${T(Q(Math.abs(a * b), v[0]))}\\right)^2 \\le ${T(mul(Q(det, v[0]), Q(rest, v[0])))}$, which gives ${tidy(val(lo))} to ${tidy(val(hi))}.`], { data: { v, a, b } });
  }],
  [1850, 110, (r) => {
    const [p, s, h] = pick(r, [[1, 2, 5], [2, 1, 5], [1, 1, 2], [1, 3, 10], [3, 1, 10], [2, 3, 13], [3, 2, 13], [1, 4, 17], [4, 1, 17], [2, 5, 29], [5, 2, 29], [3, 4, 25], [4, 3, 25]]), l1 = h * int(r, 1, 8), l2 = h * int(r, 0, 7); if (l1 <= l2) return null; const g = pick(r, [1, -1]), A = (l1 * p * p + l2 * s * s) / h, B = (g * (l1 - l2) * p * s) / h, D = (l1 * s * s + l2 * p * p) / h; const share = r() < 0.5; if (![A, B, D].every(Number.isInteger)) return null;
    return share ? exact(`X and Y have covariance matrix $${texMatrix([[A, B], [B, D]])}$. The first principal component is the unit combination $aX + bY$ with the largest variance. What fraction of the total variance does it carry?`, Q(l1, l1 + l2), [`The variances along the principal directions are the eigenvalues: $\\lambda^2 - ${A + D}\\lambda + ${A * D - B * B} = 0$.`, `$\\lambda = ${l1}$ and ${l2}, along $(${p}, ${g * s})$ and $(${-g * s}, ${p})$.`, `$\\frac{${l1}}{${l1 + l2}} = ${T(Q(l1, l1 + l2))}$`], { data: { A, B, D } }) : nums(`X and Y have covariance matrix $${texMatrix([[A, B], [B, D]])}$. Among all combinations $aX + bY$ with $a^2 + b^2 = 1$, what are the largest and smallest variances?`, [['Largest', l1], ['Smallest', l2]], [`The variance is $${A}a^2 + ${2 * B}ab + ${D}b^2$. Over unit vectors its extremes are the eigenvalues.`, `$\\lambda^2 - ${A + D}\\lambda + ${A * D - B * B} = 0$`, `$\\lambda = ${l1}$ and ${l2}, along $(${p}, ${g * s})$ and $(${-g * s}, ${p})$.`], { data: { A, B, D } });
  }],
];

// ---------- The chapters.
/** Drops a last step that only repeats the end of the one before. */
const neat = (make) => (r) => { const p = make(r); if (!p) return p; const bare = (t) => t.replace(/[$\s]/g, ''), last = bare(p.steps.at(-1)).replace(/^=/, ''), before = p.steps.at(-2); return before && last.length < 40 && bare(before).endsWith(last) && !/[\d.\-({]$/.test(bare(before).slice(0, -last.length)) ? { ...p, steps: p.steps.slice(0, -1) } : p; };
const S = (id, name, rungs) => ({ id, name, rungs: rungs.map(([rating, secs, make]) => [rating, secs, neat(make)]) }), C = (n, title, ...skills) => ({ n, title, skills });
export default {
  id: 'probability-book', name: 'Probability', chapters: [
    C(1, 'What Probability Really Is', S('at-least-one', 'At least one', atLeastOne), S('fair-shares', 'Problem of points', points), S('dutch-book', 'Sure profits', dutch)),
    C(2, 'Counting and Combinatorics', S('arrangements', 'Arrangements', arrangements), S('stars-bars', 'Stars and bars', starsBars), S('committees', 'Choosing groups', committees), S('inclusion-exclusion', 'Inclusion and exclusion', incExc)),
    C(3, 'Sample Spaces, Events, and the Axioms', S('event-algebra', 'Event algebra', venn), S('probability-bounds', 'How far apart events can be', bounds), S('countable-additivity', 'Union bounds and infinite unions', countable)),
    C(4, 'Conditional Probability and Independence', S('conditioning', 'Shrinking the universe', conditionDice), S('total-probability', 'Total probability', urns), S('independence', 'Independence', independence)),
    C(5, 'Bayes’ Theorem', S('bayes', 'Bayes’ rule', bayes), S('monty-hall', 'Biased and forgetful hosts', monty), S('hidden-coin', 'Predicting after evidence', hiddenCoin)),
    C(6, 'Random Variables', S('reading-cdf', 'Distribution functions and extremes', cdf), S('function-of-rv', 'The distribution of a function', pmfOf)),
    C(7, 'Discrete Distributions', S('which-model', 'Naming the model', model), S('discrete-links', 'Ratios and conditioning', ratios), S('poisson-counts', 'Poisson counts', poisson)),
    C(8, 'Expectation', S('indicators', 'Indicators', indicators), S('waiting-sums', 'Tail sums and collecting', tailSum)),
    C(9, 'Variance and Moments', S('variance', 'Variance', varianceOf), S('higher-moments', 'Third and fourth moments', moments)),
    C(10, 'Continuous Random Variables', S('densities', 'Working with a density', density), S('quantiles', 'Quantiles and inverse sampling', quantile)),
    C(11, 'The Major Continuous Distributions', S('exponentials', 'Exponential races', exponential), S('gamma-beta', 'Gamma and beta', gammaBeta)),
    C(12, 'The Normal Distribution', S('normal-table', 'Normal probabilities', normal), S('normal-combinations', 'Combining and conditioning normals', normalSums)),
    C(13, 'Joint Distributions', S('joint-tables', 'Joint tables', jointTable), S('joint-densities', 'Joint densities', joint)),
    C(14, 'Covariance and Correlation', S('covariance', 'Covariance', covariance), S('correlation', 'Correlation', correlation)),
    C(15, 'Conditional Expectation', S('total-variance', 'Random sums and total variance', tower), S('first-step', 'First-step analysis', firstStep)),
    C(16, 'Transformations of Random Variables', S('change-of-variable', 'Change of variable', changeOf), S('jacobian', 'Two variables at once', jacobian), S('order-statistics', 'Order statistics', orderStats)),
    C(17, 'Sums and Convolutions', S('convolution', 'Convolution', convolution), S('closure', 'Families closed under adding', closure)),
    C(18, 'Generating Functions', S('pgf', 'Probability generating functions', pgf), S('mgf', 'Moment generating functions', mgf), S('branching', 'Branching and extinction', branching)),
    C(19, 'Inequalities and Concentration', S('markov-chebyshev', 'Markov and Chebyshev', tails), S('chernoff-hoeffding', 'Exponential bounds', expBounds), S('tail-proof', 'Proving a tail bound', boundProof)),
    C(20, 'The Laws of Large Numbers', S('lln-rate', 'How averages settle', sampleSize), S('long-run-growth', 'Typical against average growth', longRun)),
    C(21, 'The Central Limit Theorem', S('clt', 'Normal approximation', clt), S('berry-esseen', 'How good is it?', berry)),
    C(22, 'Modes of Convergence', S('modes', 'Which kind of convergence?', modes), S('delta-slutsky', 'Delta method and Slutsky', delta)),
    C(23, 'Markov Chains', S('chain-steps', 'Several steps ahead', steps), S('chain-structure', 'Classes and periods', structure)),
    C(24, 'Markov Chains: Steady States and Mixing', S('stationary', 'Stationary distributions', stationaryQ), S('mixing', 'Metropolis and mixing', mixing)),
    C(25, 'Poisson Processes', S('poisson-process', 'Counts and arrival times', process), S('thinning', 'Merging, thinning, totals', thinning)),
    C(26, 'Random Walks', S('reflection', 'Reflection and ballots', reflection), S('gamblers-ruin', 'Gambler’s ruin', ruin)),
    C(27, 'Continuous-Time Markov Chains and Queues', S('generators', 'Generators', jumpRates), S('queues', 'Queues', queue)),
    C(28, 'Martingales', S('compensators', 'Making a martingale', compensator), S('optional-stopping', 'Optional stopping', stopping)),
    C(29, 'Brownian Motion', S('brownian', 'Brownian motion', brownian), S('bridge-ito', 'Bridges and Itô’s formula', bridgeIto)),
    C(30, 'Statistical Estimation', S('likelihood', 'Estimators and their error', likelihood), S('fisher', 'The Cramér-Rao bound', fisher)),
    C(31, 'Bayesian Inference', S('conjugate', 'Conjugate priors', conjugate)),
    C(32, 'Confidence Intervals and Hypothesis Testing', S('intervals', 'Confidence intervals', intervals), S('testing', 'Tests and power', testing)),
    C(33, 'Information Theory', S('entropy', 'Entropy and codes', entropy), S('divergence', 'Divergence and mutual information', divergence)),
    C(34, 'Probability in Machine Learning', S('naive-bayes', 'Naive Bayes', naive), S('ml-estimation', 'Odds, ridge and EM', learning)),
    C(35, 'Monte Carlo Methods', S('monte-carlo', 'Monte Carlo error', monte), S('sampling-methods', 'Rejection, weights, antithetics', sampling)),
    C(36, 'Measure-Theoretic Probability', S('sigma-algebras', 'σ-algebras', sigma), S('mixed-laws', 'Mixed distributions', mixedLaw), S('measure-zero', 'Lebesgue measure', nullSets)),
    C(37, 'The Lebesgue Integral', S('lebesgue-integral', 'Integrals and limits', lebesgue), S('limit-swap', 'Swapping limit and integral', swapProof)),
    C(38, 'Conditional Expectation, Rigorously', S('given-sigma-algebra', 'Given a σ-algebra', partition), S('doob', 'Symmetry, Doob, null events', doob)),
    C(39, 'Appendix: Sets, Sums, and Combinatorial Identities', S('sum-identities', 'Sums and identities', sums)),
    C(40, 'Appendix: Calculus and Linear Algebra', S('key-integrals', 'Integrals to know', integrals), S('covariance-matrices', 'Covariance matrices', forms)),
  ],
};
