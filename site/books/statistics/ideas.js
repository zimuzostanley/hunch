// Skills for ideas that the book teaches and no earlier skill had practised: rounding in the variance shortcut, Huber loss,
// logs of zero, feedback loops, bagging, acceleration, heavy tails, the two errors, ratio metrics, thin cells, unequal
// spreads, case-control studies, and which kind of odd point a point is.
import { int, pick, sample, shuffle, round, P, X, gb, sum, mean, list, num, nums, table, fixed, range, Phi } from './kit.js';

const lg = Math.log10, pc = (p, d = 1) => P(100 * p, d), cells = (r) => pick(r, [['a side effect', 'patients'], ['a fault', 'phones'], ['a refund', 'orders'], ['a crash', 'sessions'], ['a late delivery', 'parcels'], ['a blood type', 'donors']]);
/** The Huber pull of one value on a guess. */
const pull = (x, c, k) => Math.max(-k, Math.min(k, x - c));

export const ideas = {
  2: [
    { id: 'variance-shortcut', name: 'The shortcut for a variance', lesson: '2.10', rungs: [
      [1250, 60, (r) => {
        const n = int(r, 4, 9), xs = range(n, () => int(r, 1, 30)), S = sum(xs), Q = sum(xs.map((x) => x * x)), m = S / n, v = Q / n - m * m;
        if (S % n || v < 1) return null;
        return nums(`A meter keeps no single readings, only three totals: ${n} readings, their sum ${S}, and the sum of their squares ${gb(Q)}. Find the mean of the readings and their variance, dividing by ${n} (2 decimal places).`, [['Mean', m], ['Variance', v, 0.0061]], [
          `Mean: $${S}/${n} = ${X(m)}$.`, `The variance is the mean of the squares minus the square of the mean: $${X(Q)}/${n} - ${X(m)}^2 = ${X(Q / n, 2)} - ${X(m * m)} = ${X(v, 2)}$.`, 'It works because $\\sum (x - \\bar x)^2 = \\sum x^2 - n\\bar x^2$. So three running totals are enough.',
        ]);
      }],
      [1550, 90, (r) => {
        const [a, b] = [0, 1].map(() => ({ n: 10 * int(r, 2, 9), m: int(r, 10, 60), v: int(r, 2, 40) })), N = a.n + b.n, m = (a.n * a.m + b.n * b.m) / N, Q = a.n * (a.v + a.m ** 2) + b.n * (b.v + b.m ** 2), v = Q / N - m * m;
        if (a.m === b.m || round(m, 2) !== m) return null;
        return nums(`Two servers each report a count, a mean and a variance (dividing by the count). Server A: ${a.n} calls, mean ${a.m}, variance ${a.v}. Server B: ${b.n} calls, mean ${b.m}, variance ${b.v}. Find the mean and the variance of all ${N} calls together (2 decimal places).`, [['Mean', m, 0.0061], ['Variance', v, 0.011]], [
          `Get the mean squares back: variance plus mean squared. A: $${a.v} + ${a.m}^2 = ${a.v + a.m ** 2}$. B: $${b.v} + ${b.m}^2 = ${b.v + b.m ** 2}$.`, `Both kinds of average may be pooled by count. Mean: ${P(m, 2)}. Mean square: $${X(Q / N, 2)}$.`, `Variance: $${X(Q / N, 2)} - ${X(m)}^2 = ${X(v, 2)}$.`, 'It is more than either variance suggests when the two means lie apart, because the gap between them is spread as well.',
        ]);
      }],
      [1750, 90, (r) => {
        const m = 1000 * int(r, 2, 9), u = 10 ** int(r, 0, 2), d = String(m * m).length - Math.log10(u), v = round(int(r, 11, 480) / 10, 1), exact = m * m + v, kept = Math.round(exact / u) * u, got = kept - m * m;
        if (Math.abs(exact / u - Math.floor(exact / u) - 0.5) < 0.02 || Math.abs(got - v) < 0.1 * v) return null;
        return nums(`Readings have mean exactly ${gb(m)} and variance ${P(v)}. A program finds the variance as mean of squares minus square of the mean. It keeps only ${d} significant digits of the mean of squares, rounding the rest, while the square of the mean is exact. What is the true mean of squares, and which variance does the program report?`, [['True mean of squares', exact], ['Reported variance', got]], [
          `The mean of squares is $${X(m * m)} + ${X(v)} = ${X(exact, 1)}$.`, `Rounded to ${d} digits it becomes ${gb(kept)}. That is a relative error of a few parts in ${gb(10 ** d)}, quite harmless by itself.`, `But then $${kept} - ${m * m} = ${X(got)}$ is left, instead of ${P(v)}.`, 'Two huge numbers that are nearly equal are subtracted, and only the rounded digits are left. Take the mean off first, then square: the numbers stay small.',
        ]);
      }],
    ] },
    { id: 'huber-loss', name: 'A loss that stops shouting', lesson: '2.12', rungs: [
      [1300, 60, (r) => {
        const k = pick(r, [1, 2, 3, 4, 5]), a = round(k * (0.2 + 0.7 * r()), 1), b = k + int(r, 1, 20), f = (e) => (e <= k ? (e * e) / 2 : k * e - (k * k) / 2);
        return nums(`The Huber loss of an error $e$ is $\\tfrac12 e^2$ as long as $|e| \\le ${k}$, and beyond that $${k}|e| - ${X((k * k) / 2)}$. Find the loss of an error of ${P(a)} and that of an error of ${-b < 0 ? `−${b}` : b}.`, [[`Loss at ${P(a)}`, f(a), 0.0006], [`Loss at −${b}`, f(b)]], [
          `${P(a)} is within ${k}, so it is squared: $\\tfrac12 \\times ${X(a)}^2 = ${X(f(a), 3)}$.`, `$${b}$ is beyond ${k}, and only its size counts: $${k} \\times ${b} - ${X((k * k) / 2)} = ${X(f(b))}$.`, `Squared loss would have charged $${X((b * b) / 2)}$ for the second. Huber grows only in a straight line there, so a wild value can’t take over.`,
        ]);
      }],
      [1600, 80, (r) => {
        const k = int(r, 2, 6), c = int(r, 15, 60), xs = shuffle(r, [...range(4, () => c + int(r, -k, k)), c + pick(r, [-1, 1]) * int(r, k + 3, 60)]), t = sum(xs.map((x) => pull(x, c, k)));
        return nums(`With Huber loss and limit $k = ${k}$, a value pulls a guess $c$ towards itself with strength $x - c$, but never with more than ${k} either way. The data are ${list(xs)}, and the guess is $c = ${c}$. Find the total pull (positive means upwards), and the total pull under squared loss, where nothing is limited.`, [['Huber', t], ['Squared', sum(xs.map((x) => x - c))]], [
          `Distances from ${c}: ${list(xs.map((x) => x - c))}.`, `Cut at ${k} either way: ${list(xs.map((x) => pull(x, c, k)))}. They add up to ${P(t)}.`, `Uncut they add up to ${P(sum(xs.map((x) => x - c)))}.`, t === 0 ? 'The Huber pulls balance, so this guess is the Huber centre already.' : `The best guess lies where the pulls balance, so it is ${t > 0 ? 'above' : 'below'} ${c} for Huber.`, 'The wild value still counts, but no more than any other value beyond the limit.',
        ]);
      }],
      [1850, 120, (r) => {
        const n = int(r, 5, 7), k = int(r, 3, 8), b = int(r, 20, 70), near = range(n - 1, () => b + int(r, -2, 2)), far = b + int(r, 25, 90), c = (sum(near) + k) / (n - 1);
        if (!near.every((x) => Math.abs(x - c) <= k) || far - c <= k || round(c, 2) !== c) return null;
        const xs = shuffle(r, [...near, far]);
        return num(`Find the Huber centre of ${list(xs)} with limit $k = ${k}$: the value $c$ at which the pulls $x - c$, cut at ${k} either way, add up to 0.`, c, [
          `Only ${far} will lie more than ${k} from any sensible centre. So it pulls with exactly ${k}, however far off it is.`, `The other ${n - 1} pull freely: $${sum(near)} - ${n - 1}c + ${k} = 0$.`, `$c = ${sum(near) + k}/${n - 1} = ${X(c)}$.`, `Check: all ${n - 1} are within ${k} of ${P(c)}, and ${far} isn’t.`, `The mean is ${P(mean(xs), 1)}, dragged off by one value. The Huber centre is not.`,
        ], { near: 0.0061 });
      }],
    ] },
  ],
  3: [
    { id: 'logs-and-zeros', name: 'Logs when some values are 0', lesson: '3.12', rungs: [
      [1300, 60, (r) => {
        const c = pick(r, [0.01, 0.1, 1, 10]), a = int(r, 3, 95), b = 10 * int(r, 30, 900), d = (x, y) => Math.abs(lg(x + c) - lg(y + c)), who = pick(r, ['customers spent', 'accounts hold', 'donors gave']);
        return nums(`Three ${who} £0, £${gb(round(a, 1))} and £${gb(round(b, 1))}. A log of 0 doesn’t exist, so an analyst plots $\\log_{10}(x + ${X(c)})$ instead. How far apart are the first two on that scale, and the last two (2 decimal places)?`, [['First two', d(0, a), 0.011], ['Last two', d(a, b), 0.011]], [
          `$\\log_{10}(0 + ${X(c)}) = ${X(lg(c))}$, $\\log_{10}(${X(a + c)}) = ${X(lg(a + c), 3)}$ and $\\log_{10}(${X(b + c)}) = ${X(lg(b + c), 3)}$.`, `The gaps are ${P(d(0, a), 2)} and ${P(d(a, b), 2)}.`, `The first depends on the ${P(c)} that was added: with a smaller number, 0 moves further away. The gap between large values hardly notices.`,
        ]);
      }],
      [1550, 80, (r) => {
        const c = pick(r, [0.01, 0.1, 1, 5, 10, 50]), [a, b, d] = [int(r, 1, 9), 10 * int(r, 2, 40), 1000 * int(r, 1, 30)], v = [0, a, b, d], gaps = [0, 1, 2].map((i) => lg((v[i + 1] + c) / (v[i] + c))), top = Math.max(...gaps), i = gaps.indexOf(top);
        if (gaps.some((g, j) => j !== i && top - g < 0.08) || (i === 2 && r() < 0.72)) return null;
        const names = [`Between 0 and ${a}`, `Between ${a} and ${b}`, `Between ${b} and ${gb(d)}`];
        return fixed(`Four values, 0, ${a}, ${b} and ${gb(d)}, are drawn on the scale $\\ln(x + ${X(c)})$. Between which neighbours is the gap widest?`, names, i, [
          'On a log scale a gap is the log of a ratio. So compare the ratios after adding.', `The ratios are ${gaps.map((g) => P(10 ** g, 1)).join(', ')}. The largest is number ${i + 1}.`, 'What you add decides how far 0 lies from the rest. So say which number was added, and try another.',
        ]);
      }],
      [1700, 90, (r) => {
        const n = 10 * int(r, 4, 20), z = int(r, 2, 0.7 * n), g = [int(r, 1, 3), int(r, 1, 3)], half = (n - z) / 2, base = pick(r, [10, 2, 3]), lo = base ** g[0], hi = base ** (g[0] + 2 * g[1]), gm = base ** (g[0] + g[1]);
        if ((n - z) % 2 || hi > 5000) return null;
        return nums(`Of ${n} visitors, ${z} bought nothing, ${half} spent £${lo} each and ${half} spent £${gb(hi)} each. Zeros can’t go into a log, so report two numbers: the share that bought (percent, 1 decimal place), and the geometric mean spent by those who did.`, [['Share that bought, %', (100 * (n - z)) / n, 0.06], ['Geometric mean, £', gm]], [
          `$${n} - ${z} = ${n - z}$ bought: $${n - z}/${n} = ${X((100 * (n - z)) / n, 1)}\\%$.`, `The geometric mean is $e$ to the mean log. For equal numbers of ${lo} and ${hi} that is $\\sqrt{${lo} \\times ${hi}} = ${gm}$.`, 'Whether someone buys and how much they spend are two questions. Two numbers answer them without an invented constant.',
        ]);
      }],
    ] },
  ],
  5: [
    { id: 'feedback-loops', name: 'When a system makes its own data', lesson: '5.12', rungs: [
      [1350, 80, (r) => {
        const [a, b] = sample(r, [2, 3, 4, 5, 6, 7, 8, 9], 2), s = 5 * int(r, 5, 15), k = pick(r, [1, 2]), oa = s * a ** k, ob = (100 - s) * b ** k, ans = (100 * oa) / (oa + ob);
        return num(`A site has two banners. Shown, A is clicked by ${a}% and B by ${b}%. Today A gets ${s}% of the views. Each night the site shares out the next day’s views in proportion to today’s clicks. What percent of the views does A get after ${k === 1 ? 'one night' : 'two nights'}? (1 decimal place)`, ans, [
          `Clicks are views times click rate. Each night the ratio of A’s views to B’s is multiplied by $${a}/${b}$.`, `Views stand at $${s} : ${100 - s}$ today. After ${k === 1 ? 'one night' : 'two nights'}: $${s} \\times ${a}${k > 1 ? '^2' : ''} : ${100 - s} \\times ${b}${k > 1 ? '^2' : ''} = ${oa} : ${ob}$.`, `A’s share: $${oa}/${oa + ob} = ${X(ans, 1)}\\%$.`, 'What was shown more is clicked more, and is then shown more still. The log says how often something was shown as much as how good it is.',
        ], { near: 0.06 });
      }],
      [1550, 80, (r) => {
        const n = 1000, on = 50 * int(r, 8, 18), off = 50 * int(r, 1, 7), stay = on - off, h = int(r, 5, 12), l = int(r, 1, 3);
        if (off >= on - 100) return null;
        const weak = pick(r, [0.2, 0.25, 0.4, 0.5]) * on, strong = on - weak; if (weak % 1 || off >= weak) return null;
        const old = (strong * h + weak * l) / on, neu = (strong * h + (weak - off) * l) / stay;
        return nums(`Of ${gb(n)} people who signed up, ${on} are active: ${strong} heavy users with ${h} visits a week and ${weak} light users with ${l}. A new version drives ${off} light users away and changes nothing else. Find the visits per active user before and after (2 decimal places).`, [['Before', old, 0.0061], ['After', neu, 0.0061]], [
          `Before: $(${strong} \\times ${h} + ${weak} \\times ${l})/${on} = ${X(old, 2)}$.`, `After, ${stay} are left: $(${strong} \\times ${h} + ${weak - off} \\times ${l})/${stay} = ${X(neu, 2)}$.`, `Nobody visits more, and in all there are ${off * l} visits fewer. The average rose because the light users dropped out of it.`, 'Divide by all who signed up, a group the new version can’t change.',
        ]);
      }],
      [1700, 90, (r) => {
        const [a, b] = [0, 1].map(() => ({ act: 10 * int(r, 20, 80), per: int(r, 20, 90) / 10 })), ta = a.act * a.per, tb = b.act * b.per, pa = a.per > b.per, sa = ta > tb;
        if (Math.abs(a.per - b.per) < 0.4 || Math.abs(ta - tb) < 60) return null;
        const names = ['A on both', 'B on both', 'A per active user, B per sign-up', 'B per active user, A per sign-up'], right = pa && sa ? 0 : !pa && !sa ? 1 : pa ? 2 : 3;
        return fixed(`Two versions were each given to 1,000 new sign-ups by lot. With A, ${a.act} are still active and make ${P(a.per)} visits a week each. With B, ${b.act} are active and make ${P(b.per)} each. The others make none. Which version has more visits?`, names, right, [
          `Per active user: A ${P(a.per)}, B ${P(b.per)}.`, `Per sign-up: A $${a.act} \\times ${X(a.per)}/1000 = ${X(ta / 1000, 2)}$, B $${b.act} \\times ${X(b.per)}/1000 = ${X(tb / 1000, 2)}$.`, 'Only the second is a fair comparison. The lot made the sign-ups alike. Who stays active is already a result of the version.',
        ]);
      }],
    ] },
  ],
  8: [
    { id: 'out-of-bag', name: 'The cases a resample leaves out', lesson: '8.12', rungs: [
      [1300, 60, (r) => {
        const n = int(r, 5, 300), m = r() < 0.4 ? n : int(r, Math.ceil(n / 3), 2 * n), q = (1 - 1 / n) ** m;
        return nums(`A bootstrap copy draws ${m} times with replacement from ${n} cases. Find the chance that a given case is left out of the copy, and the number of different cases to expect in it (3 decimal places and 1).`, [['Chance of being left out', q, 0.0006], ['Different cases', n * (1 - q), 0.06]], [
          `One draw misses the case with chance $${n - 1}/${n}$. All ${m} draws miss it with $(${n - 1}/${n})^{${m}} = ${X(q, 3)}$.`, `So each case is in with chance ${P(1 - q, 3)}, and $${n} \\times ${X(1 - q, 3)} = ${X(n * (1 - q), 1)}$ different ones are expected.`, m === n ? 'With as many draws as cases, the first number settles near $1/e = 0.368$. About a third of the data stays outside, ready to test the fit.' : `With ${n} draws instead of ${m}, about $1/e = 0.368$ of the cases would stay outside. Whatever is outside can test the fit.`,
        ]);
      }],
      [1550, 90, (r) => {
        const B = pick(r, [5, 7, 9]), votes = range(B, () => pick(r, ['in', 'in', 'yes', 'no'])), y = votes.filter((v) => v === 'yes').length, n = votes.filter((v) => v === 'no').length, truth = pick(r, ['yes', 'no']);
        if (y === n || y + n < 3 || y + n > B - 1) return null;
        const seen = range(B, (i) => (votes[i] === 'in' ? pick(r, ['yes', 'no']) : votes[i])), allYes = seen.filter((v) => v === 'yes').length, say = y > n ? 'yes' : 'no', whole = allYes > B / 2 ? 'yes' : 'no';
        const o = ['Yes, and that is right', 'Yes, and that is wrong', 'No, and that is right', 'No, and that is wrong'], right = (say === 'yes' ? 0 : 2) + (say === truth ? 0 : 1);
        return fixed(`${B} trees were each fitted to a bootstrap copy. The table shows what each says about one customer, and whether that customer was in its copy. In truth the answer is “${truth}”. What is the out-of-bag vote on this customer?`, o, right, [
          `Only trees that never saw the customer may vote: numbers ${votes.map((v, i) => (v === 'in' ? 0 : i + 1)).filter(Boolean).join(', ')}.`, `Among them there are ${y} yes and ${n} no, so the out-of-bag vote is ${say}. The truth is ${truth}.`, whole === say ? 'All trees together would say the same here, but the ones that saw the case have been told the answer.' : `All ${B} trees together would say ${whole}. But those that saw the case have been told its answer, so their vote is no test.`,
        ], table(['Tree', ...range(B, (i) => String(i + 1))], [['Says', ...seen], ['In its copy', ...votes.map((v) => (v === 'in' ? 'in' : 'out'))]]));
      }],
      [1700, 80, (r) => {
        const n = pick(r, [20, 50, 100, 200, 500, 1000]), B = 10 * int(r, 2, 50), q = (1 - 1 / n) ** n, k = int(r, 5, 40), out = Math.ceil(k / q);
        return nums(`A model is fitted to ${B} bootstrap copies of ${gb(n)} cases, and each case is judged only by the fits that didn’t see it. How many fits judge a given case, on average (1 decimal place)? And how many copies are needed so that this average is at least ${k}?`, [['Fits per case', B * q, 0.06], ['Copies needed', out]], [
          `A copy leaves a given case out with chance $(1 - 1/${n})^{${n}} = ${X(q, 4)}$.`, `$${B} \\times ${X(q, 4)} = ${X(B * q, 1)}$ fits per case.`, `For at least ${k}: $${k}/${X(q, 4)} = ${X(k / q, 2)}$, so ${out} copies.`, 'Out-of-bag testing needs no data set aside, but each case is judged by only a third of the fits. So use enough of them.',
        ]);
      }],
    ] },
    { id: 'acceleration', name: 'Leaving one out, and BCa', lesson: '8.10', rungs: [
      [1450, 70, (r) => {
        const n = int(r, 5, 7), xs = range(n, () => int(r, 1, 20)); xs[int(r, 0, n - 1)] = int(r, 30, 60); const S = sum(xs), i = int(r, 0, n - 1), big = Math.max(...xs);
        if (xs[i] === big || xs.filter((x) => x === big).length > 1) return null;
        return nums(`The jackknife leaves out one value at a time and works out the statistic again. The data are ${list(xs)}. Find the mean without the ${xs[i]}, and the mean without the ${big} (2 decimal places).`, [[`Without ${xs[i]}`, (S - xs[i]) / (n - 1), 0.0061], [`Without ${big}`, (S - big) / (n - 1), 0.0061]], [
          `All ${n} add up to ${S}.`, `$(${S} - ${xs[i]})/${n - 1} = ${X((S - xs[i]) / (n - 1), 2)}$ and $(${S} - ${big})/${n - 1} = ${X((S - big) / (n - 1), 2)}$.`, `The full mean is ${P(S / n, 2)}. One value moves it far more than the other. When these moves are lopsided, BCa’s acceleration is not 0.`,
        ]);
      }],
      [1700, 100, (r) => {
        const n = int(r, 4, 5), d = range(n - 1, () => int(r, -4, 4)); d.push(-sum(d)); const c = sum(d.map((x) => x ** 3)), s = sum(d.map((x) => x * x)), a = c / (6 * s ** 1.5);
        if (s < 6 || d.includes(0)) return null;
        return num(`For BCa each value is left out in turn. The mean of these ${n} new estimates minus each of them gives $d$: ${list(d)}. The acceleration is $a = \\frac{\\sum d^3}{6(\\sum d^2)^{1.5}}$. Find it (4 decimal places).`, a, [
          `$\\sum d^2 = ${s}$ and $\\sum d^3 = ${c}$.`, `$a = ${c}/(6 \\times ${s}^{1.5}) = ${c}/${X(6 * s ** 1.5, 2)} = ${X(a, 4)}$.`, c === 0 ? 'The moves are balanced, so $a = 0$, and the cuts are not shifted on this account.' : `Cubes keep the sign, so $a$ shows on which side the large moves lie. Here ${a > 0 ? 'it is positive, and both cuts move up' : 'it is negative, and both cuts move down'}.`,
        ], { near: 0.00011 });
      }],
      [1900, 120, (r) => {
        const z0 = r() < 0.2 ? 0 : int(r, -15, 20) / 100, a = r() < 0.15 ? 0 : int(r, -8, 12) / 100, z = pick(r, [1.96, 1.645, 2.576]), at = (s) => z0 + (z0 + s) / (1 - a * (z0 + s)), [lo, hi] = [at(-z), at(z)];
        if (!z0 && !a) return null;
        return nums(`BCa cuts the bootstrap pile at $\\Phi(z_0 + \\frac{z_0 + z}{1 - a(z_0 + z)})$, with $z = -${z}$ and $z = +${z}$. Here $z_0 = ${X(z0)}$ and $a = ${X(a)}$. Find the two numbers inside $\\Phi$ (3 decimal places).`, [['Lower', lo, 0.0021], ['Upper', hi, 0.0021]], [
          `Lower: $z_0 + z = ${X(z0 - z, 3)}$, and $1 - a \\times (${X(z0 - z, 3)}) = ${X(1 - a * (z0 - z), 4)}$. So $${X(z0)} + (${X((z0 - z) / (1 - a * (z0 - z)), 3)}) = ${X(lo, 3)}$.`, `Upper: $z_0 + z = ${X(z0 + z, 3)}$, and $1 - a \\times ${X(z0 + z, 3)} = ${X(1 - a * (z0 + z), 4)}$. So the number is ${P(hi, 3)}.`, `That cuts at ${pc(Phi(lo), 2)}% and ${pc(Phi(hi), 2)}% instead of ${pc(Phi(-z), 1)}% and ${pc(Phi(z), 1)}%.`, 'With $z_0 = a = 0$ both are the usual cuts again, and BCa is the plain percentile interval.',
        ]);
      }],
    ] },
    { id: 'heavy-tails', name: 'Samples without their giants', lesson: '8.11', rungs: [
      [1450, 70, (r) => {
        const a = pick(r, [1.1, 1.2, 1.5, 2, 2.5, 3]), x = r() < 0.5 ? int(r, 3, 12) : 10 * int(r, 2, 10), n = 10 * int(r, 2, 25), p = x ** -a, none = (1 - p) ** n;
        if (none < 0.02 || none > 0.98) return null;
        return nums(`Claims are at least £1,000, and a claim exceeds £${x},000 with chance $1/${x}^{${a}}$. Find that chance in percent (3 significant digits), and the chance in percent that a sample of ${n} claims holds none so large (1 decimal place).`, [['One claim, %', 100 * p, Math.max(0.00011, p * 0.6)], ['None in the sample, %', 100 * none, 0.11]], [
          `$${x}^{-${a}} = ${X(p, 5)}$.`, `None in ${n}: $(1 - ${X(p, 5)})^{${n}} = ${X(none, 4)}$, so ${pc(none)}%.`, 'Such rare giants carry much of the mean. A sample without one gives a mean that is too low, and no bootstrap copy can bring in a value the sample never had.',
        ]);
      }],
      [1650, 80, (r) => {
        const N = 100 * int(r, 4, 20), hit = Math.round(N * pick(r, [0.955, 0.952, 0.945, 0.935, 0.92, 0.9, 0.87, 0.8, 0.66])) + int(r, -9, 9), se = Math.sqrt((0.95 * 0.05) / N), z = (hit / N - 0.95) / se;
        return nums(`To test a bootstrap method, ${gb(N)} samples are drawn from a curve whose mean is known. ${gb(hit)} of the ${gb(N)} intervals, each at 95%, contain that mean. Find the coverage in percent (1 decimal place), and how many standard errors it lies from 95% (1 decimal place, negative if below).`, [['Coverage, %', (100 * hit) / N, 0.06], ['Standard errors', z, 0.06]], [
          `Coverage: $${hit}/${N} = ${X((100 * hit) / N, 1)}\\%$.`, `If the method kept its promise, the share would wobble by $\\sqrt{0.95 \\times 0.05/${N}} = ${X(se, 5)}$.`, `$(${X(hit / N, 5)} - 0.95)/${X(se, 5)} \\approx ${X(z, 2)}$.`, Math.abs(z) < 2 ? 'That is within the luck of the simulation. Nothing speaks against the method here.' : z < 0 ? 'Too far below to be luck: the intervals fall short of their promise. That is what heavy tails do to the bootstrap of a mean.' : 'More than promised: these intervals are wider than they need be.',
        ]);
      }],
    ] },
  ],
  9: [
    { id: 'error-types', name: 'Type I, Type II and power', lesson: '9.8', rungs: [
      [1200, 45, (r) => {
        const [thing, yes] = pick(r, [['A new pill', 'lowers blood pressure'], ['A new fertiliser', 'raises the yield'], ['A new page', 'raises sales'], ['A new route', 'saves time'], ['A new filter', 'catches more spam'], ['A new course', 'raises marks'], ['A new alloy', 'lasts longer'], ['A new cache', 'cuts the latency'], ['A new sign', 'reduces accidents'], ['A new vaccine', 'prevents infection']]);
        const real = r() < 0.5, rej = r() < 0.5, n = 10 * int(r, 3, 90), p = rej ? int(r, 1, 48) / 1000 : int(r, 60, 700) / 1000, base = yes.replace(/^(\w+?)(es|s)\b/, (m, a, b) => (/(ch)$/.test(a) && b === 'es' ? a : b === 'es' ? `${a}e` : a));
        const o = ['A Type I error', 'A Type II error', 'No error: a real effect was found', 'No error: rightly not rejected'], right = rej ? (real ? 2 : 0) : real ? 1 : 3;
        return fixed(`$H_0$: ${thing.toLowerCase()} does not ${base}. In a test on ${n} cases at the 5% level, $p = ${p}$. Years later it is certain that it ${real ? `really ${yes}` : `does not ${base}`}. What happened in the test?`, o, right, [
          `$p = ${p}$ is ${rej ? 'below 0.05, so $H_0$ was rejected' : 'above 0.05, so $H_0$ was not rejected'}. In truth $H_0$ is ${real ? 'false' : 'true'}.`, rej ? (real ? 'A false $H_0$ was rejected. That is what a test is for, and its chance is the power.' : 'A true $H_0$ was rejected: a false alarm, a Type I error. Its chance is the significance level.') : real ? 'A false $H_0$ was not rejected: a miss, a Type II error. Its chance is $\\beta$, one minus the power.' : 'A true $H_0$ was left standing. Nothing went wrong, though nothing was proved either.',
        ]);
      }],
      [1450, 80, (r) => {
        const N = 100 * int(r, 2, 20), s = pick(r, [0.1, 0.2, 0.25, 0.3, 0.4, 0.5, 0.6]), a = pick(r, [0.01, 0.05, 0.1]), pw = pick(r, [0.2, 0.35, 0.5, 0.6, 0.8, 0.9]), R = N * s, D = N - R, I = D * a, II = R * (1 - pw);
        return nums(`A firm runs ${gb(N)} experiments. In ${100 * s}% of them the change really works. All tests use the level ${100 * a}%, and the power is ${Math.round(100 * pw)}%. How many Type I errors and how many Type II errors are expected?`, [['Type I', round(I, 4)], ['Type II', round(II, 4)]], [
          `${P(R)} changes work and ${gb(P(D))} don’t.`, `A Type I error needs a change that does nothing: $${X(D)} \\times ${a} = ${X(I)}$.`, `A Type II error needs one that works: $\\beta = 1 - ${pw} = ${X(1 - pw)}$, and $${X(R)} \\times ${X(1 - pw)} = ${X(II)}$.`, 'The two are shares of different groups. So they need not add up to anything.',
        ]);
      }],
      [1650, 90, (r) => {
        const s = 2 * int(r, 1, 10), n = pick(r, [16, 25, 36, 64, 100]), se = s / Math.sqrt(n), z = pick(r, [1.645, 2.326]), d = round(se * pick(r, [1, 1.5, 2, 2.5, 3, 3.5]), 2), m = 10 * int(r, 3, 30), b = Phi(z - d / se);
        return nums(`$H_0$ says that a mean is ${m}. The SD of single values is ${s}, and ${n} values are measured. $H_0$ is rejected when their average exceeds ${m} by more than ${z} standard errors. In truth the mean is ${P(m + d)}. Find the chances of a Type II error and the power, in percent (1 decimal place).`, [['Type II error, %', 100 * b, 0.21], ['Power, %', 100 * (1 - b), 0.21]], [
          `The standard error is $${s}/\\sqrt{${n}} = ${X(se)}$. So the line stands at $${m} + ${z} \\times ${X(se)} = ${X(m + z * se, 3)}$.`, `Averages pile up around ${P(m + d)}. Seen from there the line is $${X(z, 3)} - ${X(d / se, 3)} = ${X(z - d / se, 3)}$ standard errors away.`, `The share below the line is $\\Phi(${X(z - d / se, 3)}) = ${X(b, 4)}$: these are misses. The rest, ${pc(1 - b)}%, is the power.`, 'Moving the line up makes Type I errors rarer and Type II errors commoner. Only more data, or a larger effect, helps with both.',
        ]);
      }],
    ] },
  ],
  10: [
    { id: 'ratio-metric', name: 'Clicks per session', lesson: '10.17', rungs: [
      [1500, 90, (r) => {
        const n = 5, xs = range(n, () => int(r, 1, 12)), ys = xs.map((x) => int(r, 0, x)), SX = sum(xs), SY = sum(ys), R = SY / SX, i = int(r, 0, n - 1), g = ys[i] - R * xs[i];
        if (round(R, 2) !== round(R, 6) || Math.abs(g) < 0.05) return null;
        return nums(`The table shows sessions and clicks of five users. The metric is clicks per session: all clicks divided by all sessions. Find it, and how many clicks more than expected at this rate user ${i + 1} made (negative if fewer).`, [['Clicks per session', R], [`User ${i + 1}, clicks beyond expected`, g, 0.0006]], [
          `$${SY}/${SX} = ${X(R)}$. It is not the average of five ratios: a user with many sessions counts for more.`, `At this rate ${xs[i]} sessions should give $${X(R)} \\times ${xs[i]} = ${X(R * xs[i], 3)}$ clicks. User ${i + 1} made ${ys[i]}: ${P(g, 3)}.`, 'These gaps $Y - RX$ add up to 0. Their spread over the users is what makes the metric wobble.',
        ], table(['User', '1', '2', '3', '4', '5'], [['Sessions', ...xs], ['Clicks', ...ys]]));
      }],
      [1700, 110, (r) => {
        const mx = int(r, 2, 8), R = pick(r, [0.1, 0.2, 0.25, 0.4, 0.5, 0.8]), sx = int(r, 1, 6), sy = pick(r, [0.5, 1, 1.5, 2, 3]), c = pick(r, [0.2, 0.4, 0.5, 0.6, 0.8, 0.9]), n = pick(r, [400, 900, 1600, 2500, 10000]), v = sy * sy - 2 * R * c * sx * sy + R * R * sx * sx, se = Math.sqrt(v / n) / mx;
        return nums(`${gb(n)} users make ${mx} visits each on average, and the site earns ${X(R)} clicks per visit. Across users, visits have SD ${sx}, clicks SD ${X(sy)}, and their correlation is ${c}. Find the variance of $Y - ${X(R)}X$ (clicks minus ${X(R)} times visits), and the standard error of clicks per visit.`, [['Variance', v, 0.0006], ['Standard error', se, Math.max(0.000011, se * 0.006)]], [
          `The variance of a difference: $${X(sy)}^2 + ${X(R)}^2 \\times ${sx}^2 - 2 \\times ${X(R)} \\times ${c} \\times ${sx} \\times ${X(sy)} = ${X(v, 4)}$.`, `The mean of $${gb(n).replace(',', '{,}')}$ such gaps has SE $\\sqrt{${X(v, 4)}/${n}} = ${X(Math.sqrt(v / n), 5)}$.`, `Divide by the ${mx} visits per user: ${P(se, 6)}.`, 'That is the delta method: near the truth a ratio moves like an average of one number per user. If clicks follow visits closely, the gaps are small and the ratio is steady.',
        ]);
      }],
    ] },
    { id: 'thin-cells', name: 'When too few are expected', lesson: '10.13', rungs: [
      [1350, 60, (r) => {
        const k = int(r, 4, 6), w = range(k - 1, () => pick(r, [1, 2, 3, 4, 5, 6, 8, 10, 12, 15, 20, 25, 30])); w.push(100 - sum(w)); if (w.at(-1) < 1 || w.at(-1) > 60) return null; const T = 100, n = 10 * int(r, 5, 40), E = w.map((x) => (n * x) / T), few = E.filter((e) => e < 5).length;
        if (E.some((e) => Math.abs(e - 5) < 0.02)) return null;
        return nums(`${n} parcels are to be compared with these shares by chi-squared. The rule of thumb wants at least 5 expected in every class. How many classes break it, and what is the smallest expected number (2 decimal places)?`, [['Classes below 5', few], ['Smallest expected', Math.min(...E), 0.0061]], [
          `Expected number: ${n} times the share. That gives ${list(E, 2)}.`, `${few === 0 ? 'None is' : few === 1 ? 'One is' : `${few} are`} below 5.`, few ? 'Where little is expected, a count can’t wobble like a smooth bell. Merge such classes with neighbours, or use an exact test.' : 'So the chi-squared curve is a fair guide here.',
        ], table(['Class', ...range(k, (i) => 'ABCDEF'[i])], [['Share, %', ...w]]));
      }],
      [1500, 70, (r) => {
        const p = int(r, 4, 80) / 10, [what, who] = cells(r), g = pick(r, [2, 3, 4, 5]), n = Math.ceil(5 / (p / 100) - 1e-9), one = r() < 0.5;
        return num(one ? `${what[0].toUpperCase() + what.slice(1)} is expected in ${P(p)}% of ${who}. How many ${who} does a chi-squared test of this share need, so that at least 5 cases are expected?` : `${what[0].toUpperCase() + what.slice(1)} occurs in about ${P(p)}% of ${who}. ${g} groups of equal size are to be compared by chi-squared. How many ${who} are needed in all, so that each group expects at least 5 cases?`, one ? n : n * g, [
          `$n \\times ${X(p / 100, 4)} \\ge 5$ means $n \\ge ${X(500 / p, 2)}$, so ${n}${one ? '' : ' in each group'}.`, ...(one ? [] : [`${g} groups: $${g} \\times ${n} = ${g * n}$.`]), 'What counts is the expected number, not the one that turned up. For rare things that takes a large sample.',
        ]);
      }],
      [1750, 100, (r) => {
        const n = 5 * int(r, 4, 16), p = pick(r, [0.01, 0.02, 0.025, 0.03, 0.04, 0.05, 0.06]), E = n * p, k = Math.ceil(E) + int(r, 1, 3), q = range(k, (i) => { let c = 1; for (let j = 0; j < i; j++) c = (c * (n - j)) / (j + 1); return c * p ** i * (1 - p) ** (n - i); }), tail = 1 - sum(q), x2 = (k - E) ** 2 / E + (k - E) ** 2 / (n - E);
        if (E > 3 || tail < 0.0005) return null; const [what, who] = cells(r);
        return nums(`Usually ${pc(p)}% of ${who} have ${what}. Of ${n} new ones, ${k} do. Find the chi-squared statistic (2 decimal places), and the exact chance, in percent, of ${k} or more (2 decimal places).`, [['Chi-squared', x2, 0.011], ['Exact chance, %', 100 * tail, 0.011]], [
          `Expected: $${X(E)}$ with and $${X(n - E)}$ without. So $\\chi^2 = \\frac{${X(k - E)}^2}{${X(E)}} + \\frac{${X(k - E)}^2}{${X(n - E)}} = ${X(x2, 2)}$.`, `Exactly: the chances of 0 to ${k - 1} are ${list(q, 4)}. One minus their sum is ${P(tail, 4)}, or ${pc(tail, 2)}%.`, `The curve would say ${pc(2 * (1 - Phi(Math.sqrt(x2))), 2)}%. With only ${P(E)} expected it is not to be trusted.`,
        ]);
      }],
    ] },
    { id: 'unequal-spreads', name: 'ANOVA with unequal spreads', lesson: '10.14', rungs: [
      [1550, 80, (r) => {
        const g = range(3, () => ({ n: pick(r, [5, 8, 10, 20, 40, 50]), s: pick(r, [1, 2, 4, 5, 10]), m: int(r, 20, 60) })), w = g.map((x) => x.n / x.s ** 2), W = sum(w), M = sum(g.map((x, i) => w[i] * x.m)) / W, plainM = sum(g.map((x) => x.n * x.m)) / sum(g.map((x) => x.n)), i = int(r, 0, 2);
        if (new Set(g.map((x) => x.s)).size < 2 || Math.abs(M - plainM) < 0.3) return null;
        return nums(`Welch’s ANOVA lets each group count by $n/s^2$ when it finds the common mean. For the table, find the share of group ${'ABC'[i]} in the total weight (percent, 1 decimal place), and the common mean (2 decimal places).`, [[`Share of ${'ABC'[i]}, %`, (100 * w[i]) / W, 0.06], ['Common mean', M, 0.011]], [
          `The weights are ${list(w, 4)}, in all ${P(W, 4)}. Group ${'ABC'[i]} has ${pc(w[i] / W)}%.`, `Weighted mean: ${P(M, 2)}.`, `Counting every value alike would give ${P(plainM, 2)}. Welch listens less to a group whose mean is shaky, be it from few values or from a wide scatter.`,
        ], table(['', 'A', 'B', 'C'], [['Size', ...g.map((x) => x.n)], ['Mean', ...g.map((x) => x.m)], ['SD', ...g.map((x) => x.s)]]));
      }],
      [1700, 100, (r) => {
        const a = 5 * int(r, 2, 8), c = int(r, 4, 9), s = int(r, 1, 6), t = s * int(r, 2, 6), ps = Math.sqrt((2 * (a - 1) * s * s + (c - 1) * t * t) / (2 * a + c - 3)), se1 = ps / Math.sqrt(c), se2 = t / Math.sqrt(c);
        return nums(`Groups A and B have ${a} values each and SD ${s}. Group C has ${c} values and SD ${t}. Find the standard error of C’s mean from the spread pooled over all three groups, as plain ANOVA sees it, and from C’s own spread (2 decimal places).`, [['From the pooled spread', se1, 0.0061], ['From its own spread', se2, 0.0061]], [
          `Pooled variance: $\\frac{2 \\times ${a - 1} \\times ${s}^2 + ${c - 1} \\times ${t}^2}{${2 * a + c - 3}} = ${X(ps * ps, 3)}$, so the SD is ${P(ps, 3)}.`, `$${X(ps, 3)}/\\sqrt{${c}} \\approx ${X(se1, 2)}$ against $${t}/\\sqrt{${c}} \\approx ${X(se2, 2)}$.`, `C’s mean strays ${P(se2 / se1, 1)} times as far as plain ANOVA allows for. So it raises too many false alarms, and Welch’s ANOVA is the better choice.`,
        ]);
      }],
    ] },
  ],
  11: [
    { id: 'case-control', name: 'Starting from the sick', lesson: '11.10', rungs: [
      [1450, 80, (r) => {
        const a = int(r, 20, 180), b = 200 - a, c = int(r, 20, 180), d = 200 - c, or = (a * d) / (b * c), rr = (a / (a + c)) / (b / (b + d)), [x] = pick(r, [['smoked'], ['worked nights'], ['lived by a main road'], ['ate the fish'], ['had handled asbestos'], ['had travelled']]);
        if (Math.abs(or - 1) < 0.15) return null;
        return nums(`A case-control study takes 200 sick people and 200 healthy ones. Of the sick, ${a} ${x}. Of the healthy, ${c} did. Find the odds ratio, and what you would get by wrongly dividing the shares of sick people among those who did and those who didn’t (2 decimal places).`, [['Odds ratio', or, Math.max(0.0061, or * 0.002)], ['Ratio of shares', rr, 0.0061]], [
          `Odds ratio: $\\frac{${a} \\times ${d}}{${b} \\times ${c}} = ${X(or, 2)}$.`, `Shares of sick: $${a}/${a + c}$ and $${b}/${b + d}$. Their ratio is ${P(rr, 2)}.`, 'Half of this study is sick because it was set up so. So shares of sick people mean nothing here. The odds ratio doesn’t depend on how many healthy people were taken.',
        ]);
      }],
      [1700, 110, (r) => {
        const p0 = (r() < 0.5 ? int(r, 1, 8) / 2 : int(r, 5, 30)) / 100, k = pick(r, [1.2, 1.4, 1.5, 1.6, 1.8, 2, 2.2, 2.5, 3, 3.5, 4]), p1 = p0 * k; if (p1 > 0.85 || round(p1, 3) !== round(p1, 9)) return null; const or = (p1 / (1 - p1)) / (p0 / (1 - p0)), kind = pick(r, ['exposed to dust', 'carrying a gene', 'on night shifts', 'taking the drug', 'living near the plant']);
        return nums(`Among people ${kind}, ${pc(p1)}% fall ill within ten years, among the others ${pc(p0)}%. What is the risk ratio? And which odds ratio would a large case-control study find (2 decimal places)?`, [['Risk ratio', k], ['Odds ratio', or, 0.0061]], [
          `Risk ratio: $${pc(p1).replace('−', '-')}/${pc(p0).replace('−', '-')} = ${X(k)}$.`, `Odds: $${X(p1, 4)}/${X(1 - p1, 4)} = ${X(p1 / (1 - p1), 4)}$ and $${X(p0, 4)}/${X(1 - p0, 4)} = ${X(p0 / (1 - p0), 4)}$. Ratio: ${P(or, 2)}.`, p1 <= 0.06 ? 'The illness is rare, so odds and risks are nearly the same, and the odds ratio can be read as a risk ratio.' : 'The illness is not rare, so the odds ratio lies further from 1 than the risk ratio. To read it as “times as likely” would overstate the effect.',
        ]);
      }],
    ] },
  ],
  12: [
    { id: 'kinds-of-odd-points', name: 'Outlier, leverage, influence', lesson: '12.11', rungs: [
      [1450, 80, (r) => {
        const n = int(r, 15, 60), mx = 5 * int(r, 4, 20), S = 100 * int(r, 5, 60), far = r() < 0.5, off = r() < 0.5, cut = 4 / n, need = Math.sqrt(S * (cut - 1 / n)), dx = Math.round(need * (far ? 1.25 + 0.5 * r() : 0.7 * r())) * (r() < 0.5 ? -1 : 1), s = int(r, 2, 9), e = round(s * (off ? 2.3 + 1.6 * r() : 1.6 * r()) * (r() < 0.5 ? -1 : 1), 1), h = 1 / n + (dx * dx) / S;
        if (Math.abs(h - cut) < 0.08 * cut || h > 0.6 || Math.abs(Math.abs(e) / s - 2) < 0.1) return null;
        const o = ['Neither', 'Outlier only', 'High leverage only', 'Outlier with high leverage'], big = Math.abs(e) > 2 * s;
        return fixed(`A line is fitted to ${n} points with mean $x$ = ${mx}, $S_{xx} = ${S}$ and residual SD ${s}. One point has $x = ${mx + dx}$ and residual ${P(e)}. Call it an outlier if its residual is beyond 2 residual SDs, and high in leverage if $h = \\frac1n + \\frac{(x - \\bar x)^2}{S_{xx}}$ exceeds $4/n$. What is it?`, o, (big ? 1 : 0) + (h > cut ? 2 : 0), [
          `Residual: $${X(Math.abs(e))}/${s} = ${X(Math.abs(e) / s, 2)}$ SDs, so ${big ? 'an outlier' : 'no outlier'}.`, `Leverage: $1/${n} + ${dx * dx}/${S} = ${X(h, 3)}$, against $4/${n} = ${X(cut, 3)}$: ${h > cut ? 'high' : 'not high'}.`, big && h > cut ? 'Off the line and far out: this one steers the line. Refit without it and compare.' : big ? 'It misses by much but has a short lever, so it lifts the line a little and hardly turns it.' : h > cut ? 'A long lever, not used for harm: the point agrees with the line. It even makes the slope surer.' : 'Nothing odd about it.',
        ]);
      }],
      [1650, 90, (r) => {
        const s2 = pick(r, [1, 4, 9, 16, 25]), pts = range(4, () => ({ e: int(r, -8, 8), h: pick(r, [0.03, 0.05, 0.08, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6]) })), D = pts.map((p) => ((p.e * p.e) / (2 * s2)) * (p.h / (1 - p.h) ** 2)), top = Math.max(...D), i = D.indexOf(top), se = Math.max(...pts.map((p) => Math.abs(p.e))), ei = pts.findIndex((p) => Math.abs(p.e) === se);
        if (D.some((d, j) => j !== i && d > 0.85 * top) || top < 0.05) return null;
        return nums(`Cook’s distance for a fitted line is $D = \\frac{e^2}{2s^2} \\cdot \\frac{h}{(1 - h)^2}$. Here $s^2 = ${s2}$, and the table gives the residual $e$ and leverage $h$ of four points. Which point has the largest $D$ (give its number), and how large is it (2 decimal places)?`, [['Number of the point', i + 1], ['Its D', top, Math.max(0.0061, top * 0.002)]], [
          `The four distances are ${list(D, 3)}.`, `Point ${i + 1} is the largest, with ${P(top, 2)}.`, ei === i ? 'It also has the largest residual here, but that alone would not decide.' : `Point ${ei + 1} has the larger residual but a shorter lever. Influence needs both.`, top >= 1 ? 'Near 1 or above, a point deserves a closer look. Not deletion: a look.' : 'Below 1, no single point rules this line.',
        ], table(['Point', '1', '2', '3', '4'], [['e', ...pts.map((p) => p.e)], ['h', ...pts.map((p) => p.h)]]));
      }],
      [1700, 70, (r) => {
        const n = int(r, 30, 400), cases = [['curve', 'change the scale of $x$ or add a term in $x^2$'], ['fan', 'keep the line and use robust standard errors'], ['runs', 'model the order in time'], ['skew', 'leave the slope and its error as they are']], k = int(r, 0, 3), v = range(3, () => int(r, 5, 60) / 10).map((x) => round(x, 1)), s = v[0];
        const rows = k === 0 ? [[-s, s, -s].map((x) => round(x + (r() - 0.5) * 0.6, 1)), [s, s * 1.05, s * 0.97], [0, 0.05]] : k === 1 ? [[0.1, -0.1, 0.1], [s, s * (1.8 + r()), s * (3 + 1.5 * r())], [0, 0.06]] : k === 2 ? [[0.1, -0.1, 0], [s, s * 1.04, s * 0.95], [0.1, 0.75]] : [[0.1, 0, -0.1], [s, s * 1.05, s * 0.96], [2.1, 0.04]], flip = k === 0 && r() < 0.5 ? -1 : 1, lag = round(rows[2][1] + (r() - 0.5) * 0.06, 2), sk = round(rows[2][0] + (r() - 0.5) * 0.3, 1);
        return fixed(`The table sums up the residuals of a line fitted to ${n} cases, in three parts of the range. Their skewness is ${P(sk)}, and residuals next to each other in time have correlation ${P(lag)}. What should be done before the slope is reported with its standard error?`, cases.map((c) => c[1][0].toUpperCase() + c[1].slice(1)), k, [
          ['The average residual changes sign from part to part: a bend. The line has the wrong shape, so its slope is the wrong summary.', 'The averages are near 0, but the SD grows: a fan. The slope is still right on average, its usual standard error is not.', 'Neighbours in time go together. So there are fewer independent cases than it seems, and the usual error is too small.', `The averages are near 0, the SD is even and neighbours are unrelated. Only the shape is lopsided. With ${n} cases the slope is nearly Normal all the same.`][k],
          'Check the shape first, then independence, then even scatter. A bell comes last.',
        ], table(['', 'Low', 'Middle', 'High'], [['Average', ...rows[0].map((x) => round(flip * x, 1))], ['SD', ...rows[1].map((x) => round(x, 1))]]));
      }],
    ] },
  ],
};
