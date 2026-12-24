// Chapter 10, second pass: pooled and separate errors, expected counts, what chi-squared measures, Fisher, splitting variation, F and t, pairs after ANOVA, ranks and signs, and running an A/B test honestly.
import { int, pick, sample, shuffle, round, P, X, gb, sum, mean, asc, range, distinct, list, num, nums, table, pickOf, square, fixed, plot, intervals, order, flawed, verdict, choose, fCdf, Phi, MOVES, WHAT, EVENTS, either, tCdf } from './kit.js';

export const film = { 'chi-square': '10', anova: '10.1', 'rank-tests': '10.2' };

const ARMS = [['old page', 'new page'], ['short form', 'long form'], ['blue button', 'green button'], ['old email', 'new email'], ['plain advert', 'video advert'], ['old price', 'new price']];
const CRIT = { 1: 3.84, 2: 5.99, 3: 7.81, 4: 9.49, 5: 11.07, 6: 12.59, 7: 14.07, 8: 15.51, 9: 16.92, 10: 18.31, 11: 19.68 };
const KINDS = [['Desktop', 'Mobile', 'Tablet'], ['North', 'Centre', 'South'], ['Card', 'Cash', 'Voucher'], ['Morning', 'Midday', 'Evening'], ['Small', 'Medium', 'Large']];
const GROUPS = [['layouts', 'layout', 'session length', 'minutes'], ['suppliers', 'supplier', 'battery life', 'hours'], ['fertilisers', 'fertiliser', 'plant height', 'cm'], ['routes', 'route', 'delivery time', 'minutes'], ['machines', 'machine', 'build time', 'seconds'], ['teachers', 'teacher', 'test score', 'points'], ['server settings', 'setting', 'latency', 'ms'], ['recipes', 'recipe', 'baking time', 'minutes'], ['treatments', 'treatment', 'recovery time', 'days'], ['shops', 'shop', 'basket value', 'pounds'], ['tyres', 'tyre', 'braking distance', 'metres'], ['glues', 'glue', 'breaking load', 'kg']];
const WHO = [['patients', 'recovery time'], ['servers', 'latency'], ['runners', 'lap time'], ['drivers', 'stopping distance'], ['shops', 'queue length'], ['students', 'reading time'], ['machines', 'running temperature'], ['routes', 'delivery time'], ['batteries', 'charging time'], ['homes', 'energy use'], ['nurses', 'reaction time'], ['ovens', 'baking time']];
const L3 = ['A', 'B', 'C', 'D'];
const SPENT = [['spending', 'pounds'], ['time on site', 'minutes'], ['pages read', 'pages'], ['messages sent', 'messages'], ['music played', 'hours'], ['distance ridden', 'km'], ['calls made', 'calls'], ['data used', 'GB']];
const pct = (x, d = 1) => `${P(100 * x, d)}%`;
const uOf = (a, b) => sum(a.map((x) => b.filter((y) => x > y).length));
/** Rank sets of size a out of a + b, counted by U = pairs won. */
const ways = (a, b) => { let W = { '0,0': 1 }; for (let k = 1; k <= a + b; k++) { const N = {}; for (const [key, w] of Object.entries(W)) { const [n, u] = key.split(',').map(Number); N[key] = (N[key] ?? 0) + w; if (n < a) { const t = `${n + 1},${u + (k - 1 - n)}`; N[t] = (N[t] ?? 0) + w; } } W = N; } return range(a * b + 1, (u) => W[`${a},${u}`] ?? 0); };

export default [
  { id: 'pooled-or-separate', name: 'One pooled rate or two', lesson: '10.4', rungs: [
    [1350, 60, (r) => {
      const nA = int(r, 2, 40) * 100, nB = r() < 0.6 ? nA : int(r, 2, 40) * 100, a = int(r, 4, 60), b = a + pick(r, [-4, -3, -2, 2, 3, 4, 5, 6]), xA = (nA * a) / 100, xB = (nB * b) / 100, p = round((xA + xB) / (nA + nB), 4), test = r() < 0.5, [u, v] = pick(r, ARMS), pa = P(a / 100), pb = P(b / 100);
      if (b < 2) return null;
      const pooled = `$\\sqrt{${p} \\times ${X(1 - p)}\\left(\\frac{1}{${nA}} + \\frac{1}{${nB}}\\right)}$`, fA = `\\frac{${pa} \\times ${X(1 - a / 100)}}{${nA}}`, fB = `\\frac{${pb} \\times ${X(1 - b / 100)}}{${nB}}`, apart = `$\\sqrt{${fA} + ${fB}}$`, end = `$\\sqrt{${fA}} + \\sqrt{${fB}}$`, no = `$\\sqrt{\\frac{${p} \\times ${X(1 - p)}}{${nA + nB}}}$`;
      return pickOf(r, `${gb(xA)} of ${gb(nA)} visitors to the ${u} sign up, and ${gb(xB)} of ${gb(nB)} to the ${v}. Together that is a rate of ${p}. You want ${test ? 'to test whether the two rates are equal' : 'a 95% interval for the difference in rates'}. Which standard error belongs in it?`, test ? pooled : apart, [test ? apart : pooled, end, no], [
        test ? 'A test works inside the world where the two rates are equal. In that world there is one rate, best estimated from everybody together.' : 'An interval does not suppose the rates are equal, so each arm supplies its own rate.',
        'Either way the variances of the two arms add. Standard errors themselves do not.',
        `Pooling all ${gb(nA + nB)} into a single error describes the overall rate, not a difference between arms.`,
      ]);
    }],
    [1500, 50, (r) => {
      const z = int(r, 8, 35) / 10, k = pick(r, [0.1, 0.25, 0.5, 2, 4, 5, 9, 10]), n = int(r, 4, 60) * 500, a = int(r, 3, 40), [u, v] = pick(r, ARMS), w = z * Math.sqrt(k), sig = (q) => `$z = ${X(q, 2)}$, ${q > 1.96 ? 'significant' : 'not significant'} at 5%`;
      if (Math.abs(w - 1.96) < 0.08) return null;
      return pickOf(r, `The ${u} and the ${v} are each shown to ${gb(n)} people. The first converts ${a}%, the second a little more, and $z = ${X(z)}$. If the same two rates had come from ${gb(n * k)} people each, what would the test have said?`, sig(w), [sig(z), sig(z * k), sig(z / Math.sqrt(k))], [
        `The gap is unchanged. The standard error behaves like $1/\\sqrt n$, so it is multiplied by $1/\\sqrt{${X(k)}} = ${X(1 / Math.sqrt(k), 3)}$.`,
        `So $z = ${X(z)} \\times \\sqrt{${X(k)}} = ${X(w, 2)}$, to be compared with 1.96.`,
        'The same lift can be strong evidence or none. A p-value mixes the size of the effect with the size of the study.',
      ]);
    }],
    [1700, 85, (r) => {
      const n = int(r, 10, 80) * 250, a = int(r, 4, 30), d = int(r, 4, 40) / 10, b = round(a + d, 1), se = 100 * Math.sqrt((a * (100 - a) + b * (100 - b)) / 1e4 / n), lo = round(d - 1.96 * se, 2), hi = round(d + 1.96 * se, 2), [u, v] = pick(r, ARMS), sig = lo > 0, own = (p) => 196 * Math.sqrt((p * (100 - p)) / 1e4 / n), gap = d - own(a) - own(b), meet = gap < 0, fits = round(lo + (hi - lo) * (0.1 + 0.8 * r()), 1), off = round(hi + 0.3 + se, 1);
      if (Math.abs(lo) < 0.1 || Math.abs(gap) < 0.05 || fits <= lo || fits >= hi) return null;
      const S = ['The difference is significant at the 5% level', 'The difference is not significant at the 5% level'], M = ['The two arms’ separate 95% intervals overlap', 'The two arms’ separate 95% intervals don’t overlap'];
      return either(r, `In a randomised test the ${u} converts ${a}% and the ${v} ${P(b)}%, with ${gb(n)} people each. The 95% interval for the difference is ${P(lo)} to ${P(hi)} points. Which statement is right?`, [
        [sig ? S[0] : S[1], sig ? S[1] : S[0], sig ? 'Zero is outside the interval, so no difference at all is ruled out at 5%.' : 'Zero is inside the interval, so it can’t be ruled out.'],
        [meet ? M[0] : M[1], meet ? M[1] : M[0], `Each arm’s own interval reaches ${P(own(a), 2)} and ${P(own(b), 2)} points from its rate, together ${P(own(a) + own(b), 2)}. The rates are ${P(d)} apart.${meet && sig ? ' Overlap doesn’t rule out a significant difference.' : ''}`],
        [`Relative to the ${u}, the estimated lift is ${P((100 * d) / a, 1)}%`, `Relative to the ${u}, the estimated lift is ${P(d)}%`, `${P(d)} points on a base of ${a}% is ${P((100 * d) / a, 1)}% of it. Points and percent are different units.`],
        [`With four times the visitors the interval would be about half as wide`, `With four times the visitors the interval would be about a quarter as wide`, 'The width falls with the square root of the number of visitors.'],
        [`A true difference of ${P(fits)} points would fit these data`, `A true difference of ${P(off)} points would fit these data`, 'The interval lists the differences that fit the data.'],
      ]);
    }],
  ] },
  { id: 'expected-counts', name: 'What independence expects', lesson: '10.5', rungs: [
    [1200, 50, (r) => {
      const K = pick(r, KINDS), q = pick(r, [10, 20, 25, 30, 40, 60]), R = sample(r, range(24, (i) => 20 * (i + 2)), 3), N = sum(R), C = (N * q) / 100, i = int(r, 0, 2), d = int(r, 2, 6), dv = shuffle(r, [d, -d, 0]), O = R.map((v, j) => (v * q) / 100 + dv[j]), [, did] = pick(r, EVENTS), E = (R[i] * q) / 100;
      if (!distinct([E, round(N / 6, 1), round(C / 3, 1), O[i], round(R[i] / 2, 1)])) return null;
      return pickOf(r, `Each row is a kind of sale, and "Yes" counts those that ${did === 'bought' ? 'were repeated' : 'came back'}. If the kind of sale made no difference, how many "Yes" would be expected in the row "${K[i]}"?`, P(E), [P(round(C / 3, 1)), P(round(N / 6, 1)), P(round(R[i] / 2, 1))], [
        `Overall the share of "Yes" is $${C}/${N} = ${q / 100}$. If the kind makes no difference, every row has that share.`,
        `Row "${K[i]}" holds ${R[i]}, so expect $${R[i]} \\times ${q / 100} = ${X(E)}$. In general, row total times column total over grand total.`,
        'Splitting the "Yes" column equally ignores that the rows have different sizes.',
      ], table(['Kind', 'Yes', 'No', 'Total'], [...R.map((v, j) => [K[j], O[j], v - O[j], v]), ['Total', C, N - C, N]]));
    }],
    [1500, 90, (r) => {
      const rr = pick(r, [2, 3]), c = 3, K = pick(r, KINDS), D = range(rr - 1, () => range(c - 1, () => int(r, -12, 12))); if (D.flat().some((x) => x === 0)) return null;
      const full = D.map((v) => [...v, -sum(v)]); full.push(range(c, (j) => -sum(full.map((v) => v[j])))); const last = full[rr - 1][c - 1], other = full[0][c - 1];
      return nums(`The table shows how far each count is above or below what independence expects. The expected table has the same row and column totals as the real one. Find P and Q, and the degrees of freedom of the chi-squared test.`, [['P', other], ['Q', last], ['Degrees of freedom', (rr - 1) * (c - 1)]], [
        `Row totals agree, so each row of differences sums to zero. In the first row P is ${P(other)}.`,
        `Columns sum to zero as well. Fill the last row, or the last column, and Q comes out as ${P(last)} either way.`,
        `Only $(${rr} - 1)(3 - 1) = ${(rr - 1) * 2}$ of the ${3 * rr} differences could have been chosen freely. That is what degrees of freedom counts.`,
      ], table(['', ...K], full.map((v, i) => [`Group ${i + 1}`, ...v.map((x, j) => (i === rr - 1 ? (j === c - 1 ? 'Q' : '?') : j === c - 1 ? (i ? '?' : 'P') : x))])));
    }],
    [1650, 70, (r) => {
      const K = pick(r, [['Desktop', 'Mobile', 'Tablet', 'TV'], ['Spring', 'Summer', 'Autumn', 'Winter'], ['Rail', 'Road', 'Air', 'Sea'], ['North', 'South', 'East', 'West'], ['Type 1', 'Type 2', 'Type 3', 'Type 4']]), E = sample(r, [8, 10, 12, 15, 20, 25, 30, 40, 50, 60, 80, 90, 120, 150, 200], 4), d = [int(r, 5, 24), -int(r, 5, 24), int(r, 3, 15)], D = [...d, -sum(d)], O = E.map((e, i) => e + D[i]), con = E.map((e, i) => D[i] ** 2 / e), w = con.indexOf(Math.max(...con)), srt = asc(con), far = D.map(Math.abs).indexOf(Math.max(...D.map(Math.abs)));
      if (O.some((o) => o < 1) || srt[3] < 1.25 * srt[2] || (w === far && r() < 0.7)) return null;
      return fixed(`${gb(sum(E))} faults were sorted into four classes. Which class adds most to the chi-squared statistic?`, K, w, [
        `Each class adds $(O - E)^2/E$: ${con.map((v, i) => `${K[i]} ${P(v, 2)}`).join(', ')}.`,
        w === far ? 'Here the biggest miss is also the biggest contribution.' : `${K[far]} has the biggest miss, ${Math.abs(D[far])}, but on an expected ${E[far]}. Where much is expected, a miss of that size is less surprising.`,
        'The largest contribution shows where the evidence lies, which the total alone does not.',
      ], table(['Class', 'Observed', 'Expected'], K.map((k, i) => [k, O[i], E[i]])));
    }],
  ] },
  { id: 'chi-squared-sense', name: 'What chi-squared measures', lesson: '10.5', rungs: [
    [1300, 50, (r) => {
      const e = int(r, 2, 20) * 5, k = pick(r, [2, 3, 4, 4, 9, 9, 10, 16]), d = int(r, 3, Math.max(4, Math.floor(e / 2))), [things] = pick(r, EVENTS), c = d * d / e;
      return square(r, `Two classes of ${things} each came out ${d} above expectation. One was expected to hold ${e}, the other ${e * k}. How do their contributions to $\\chi^2$ compare?`, (who, f) => `The class expecting ${who} adds ${P(f, 1)} times as much`, [e, [e * k]], [k, [Number.isInteger(Math.sqrt(k)) ? Math.sqrt(k) : k * k]], [
        `Contributions: $${d}^2/${e} = ${X(c, 3)}$ and $${d}^2/${e * k} = ${X(c / k, 3)}$.`,
        `A count has a natural wobble of about the square root of its expected size: ${P(Math.sqrt(e), 1)} here, ${P(Math.sqrt(e * k), 1)} there. The same miss is more surprising in the smaller class.`,
        'Dividing by $E$ turns each squared miss into a squared number of standard deviations, roughly.',
      ]);
    }],
    [1450, 80, (r) => {
      const s = int(r, 8, 50), n = s * s, z = pick(r, [-4, -3, -2.5, -2, -1.5, -1, 1, 1.5, 2, 2.5, 3, 3.5, 4, 5]), h = n / 2 + (z * s) / 2, [a, b] = pick(r, [['heads', 'tosses of a coin'], ['odd numbers', 'rolls of a die'], ['reds', 'red-or-black draws with replacement'], ['girls', 'births, taken as even odds'], ['left turns', 'runs of a mouse in a maze'], ['wins', 'games between twins'], ['A answers', 'two-way choices']]);
      if (!Number.isInteger(h)) return null;
      return nums(`There were ${h} ${a} in ${n} ${b}. For the hypothesis of equal chances, find the $z$ statistic, and the chi-squared statistic over the two classes.`, [['z', z, 0.006], ['Chi-squared', z * z, 0.011]], [
        `$z = (${h} - ${n / 2})/\\sqrt{${n}/4} = ${h - n / 2}/${s / 2} = ${X(z)}$.`,
        `Both classes expect ${n / 2} and miss by ${h - n / 2}: $\\chi^2 = 2 \\times ${h < n / 2 ? `(${h - n / 2})` : h - n / 2}^2/${n / 2} = ${X(z * z)}$.`,
        `It is $z^2$. With two classes the tests are the same: ${P(1.96)} squared is 3.84. Only $z$ remembers the direction.`,
      ]);
    }],
    [1550, 70, (r) => {
      const k = int(r, 3, 11), c0 = CRIT[k - 1], c1 = CRIT[k], kind = int(r, 0, 2), x = round(kind === 0 ? c0 + (c1 - c0) * (0.15 + 0.7 * r()) : kind === 1 ? c1 + 0.3 + 3 * r() : c0 - 0.3 - Math.min(3, c0 / 2) * r(), 2), rej = x > c0, n = int(r, 6, 60) * 10, [things] = pick(r, EVENTS), o = ([df, c], y) => `${y ? 'Reject' : 'Do not reject'}: ${df} degrees of freedom, cut-off ${P(c)}`;
      return square(r, `${n} ${things} were sorted into ${k} classes and compared with fixed proportions stated beforehand. $\\chi^2 = ${X(x)}$. The 95% points for ${k - 2 ? `${k - 2}, ` : ''}${k - 1} and ${k} degrees of freedom are ${k - 2 ? `${P(CRIT[k - 2])}, ` : ''}${P(c0)} and ${P(c1)}. What does the test say at the 5% level?`, o, [[k - 1, c0], [[k, c1], [k - 2, CRIT[k - 2]]]], [rej, [!rej]], [
        `The ${k} counts must add to ${n}, so once ${k - 1} are known the last is fixed: ${k - 1} degrees of freedom.`,
        `${P(x)} is ${rej ? 'past' : 'short of'} ${P(c0)}.`,
        `With nothing going on, $\\chi^2$ averages its degrees of freedom, ${k - 1}. The same value can be ordinary with many classes and striking with few.`,
      ]);
    }],
    [1650, 60, (r) => {
      const n = pick(r, [20, 25, 40, 50, 200, 250, 400, 500, 800, 1000, 2000]), v = int(r, 5, 160) / 10, k = int(r, 3, 6), [things] = pick(r, EVENTS), c = CRIT[k - 1], t = (v * n) / 100;
      if (Math.abs(t - c) < 0.4) return null;
      const o = (x) => `${P(x, 2)}: ${x > c ? 'significant' : 'not significant'}`;
      return pickOf(r, `Someone put percentages, not counts, into the chi-squared formula for ${k} classes of ${things} and got ${P(v)}. There were ${gb(n)} ${things}. What should the statistic be, and is it past the 5% cut-off, ${P(c)}?`, o(t), [o(v), o((v * 100) / n), o(v * Math.sqrt(n / 100))], [
        `Each percentage is a count times $100/${n}$. In $(O - E)^2/E$ the factor appears twice on top and once below, so it survives once.`,
        `The true value is $${X(v)} \\times ${n}/100 = ${X(t, 2)}$.`,
        'Percentages hide how much data there is, and that is exactly what the statistic needs to know. Always feed it counts.',
      ]);
    }],
    [1900, 120, (r) => {
      const p = int(r, 5, 60), d = pick(r, [2, 3, 4, 5, 6, 8, 10]), q = p + d, m = (p + q) / 200, n = (3.84 * 2 * m * (1 - m)) / (d / 100) ** 2, [u, v] = pick(r, ARMS);
      return num(`Suppose the ${u} converts exactly ${p}% and the ${v} exactly ${q}%, with the same number of people $n$ on each. How large must $n$ be for the $2 \\times 2$ chi-squared statistic to reach 3.84? Within 1% is fine.`, n, [
        `Overall rate: ${P(100 * m)}%. For a $2 \\times 2$ table $\\chi^2 = z^2 = (${d / 100})^2 / (${X(m)} \\times ${X(1 - m)} \\times 2/n)$.`,
        `Set it to 3.84: $n = 3.84 \\times 2 \\times ${X(m)} \\times ${X(1 - m)}/${X((d / 100) ** 2, 6)} = ${X(n, 1)}$.`,
        'With the shares held fixed, chi-squared grows in proportion to $n$. That is why it cannot serve as a measure of how strong an association is.',
      ], { near: n * 0.0101 });
    }],
  ] },
  { id: 'fisher-exact', name: 'Small tables: Fisher’s exact test', lesson: '10.6', rungs: [
    [1450, 70, (r) => {
      const a = int(r, 5, 14), b = int(r, 5, 14), K = int(r, 4, Math.min(a, b) + 3), k = int(r, Math.ceil((K * a) / (a + b)) + 1, Math.min(a, K)), [things, did] = pick(r, [['patients', 'recovered'], ['users', 'stayed'], ['plants', 'flowered'], ['pupils', 'passed'], ['mice', 'found the food'], ['machines', 'failed']]), N = a + b, f = (x, y, z, w, u, v) => `$\\binom{${x}}{${y}}\\binom{${z}}{${w}} / \\binom{${u}}{${v}}$`;
      if (k > Math.min(a, K) || K - k > b || N - K < a - k) return null;
      const C = (n, j) => (j < 0 || j > n ? 0 : choose(n, j)), val = (C(K, k) * C(N - K, a - k)) / C(N, a), off = [(C(a, k) * C(b, k)) / C(N, K), C(a, k) * (K / N) ** k * ((N - K) / N) ** (a - k), (C(K, k) * C(a, k)) / C(N, a), (C(K, k) * C(N - K, K - k)) / C(N, K)];
      if (off.some((x) => Math.abs(x / val - 1) < 0.01)) return null;
      return pickOf(r, `Of ${N} ${things}, ${a} were picked at random for a new treatment. In all ${K} ${did}, ${k} of them among the ${a} treated. If the treatment does nothing, what is the probability of exactly ${k}?`, f(K, k, N - K, a - k, N, a), [f(a, k, b, k, N, K), `$\\binom{${a}}{${k}}(${K}/${N})^{${k}}(${N - K}/${N})^{${a - k}}$`, f(K, k, a, k, N, a), f(K, k, N - K, K - k, N, K)], [
        `If the treatment does nothing, the same ${K} would have ${did} anyway. Only the picking of the ${a} was random.`,
        `So picture an urn with ${K} marked and ${N - K} unmarked, and draw ${a}: choose ${k} of the marked and ${a - k} of the unmarked, out of $\\binom{${N}}{${a}}$ equally likely draws.`,
        'No large-sample approximation enters, which is why the test is called exact. A binomial would let the total vary, and the draws are without replacement.',
      ]);
    }],
    [1550, 70, (r) => {
      const mk = (small) => { const a = small ? int(r, 6, 14) : int(r, 25, 90), b = small ? int(r, 6, 14) : int(r, 25, 90), x = small ? int(r, 1, 4) : int(r, 0, 9), y = small ? int(r, 3, 6) : int(r, 12, 24), K = x + y; return { a, b, x, y, e: (Math.min(K, a + b - K) * Math.min(a, b)) / (a + b) }; };
      const at = int(r, 0, 3), T = range(4, (i) => mk(i === at)); if (T.some((t, i) => (i === at ? t.e > 4.4 || t.y > t.b : t.e < 6 || t.y > t.b - 6))) return null;
      return fixed('Four pilots compare two versions by counting successes. In one of them the chi-squared approximation should not be trusted. Which?', ['Pilot 1', 'Pilot 2', 'Pilot 3', 'Pilot 4'], at, [
        `The rule of thumb is about the expected counts: all should be at least about 5. Smallest expected counts: ${T.map((t) => P(t.e, 1)).join(', ')}.`,
        `In pilot ${at + 1} use Fisher's exact test, which needs no approximation.`,
        'A small observed count is no obstacle by itself. Few successes where many were expected is a result, not a flaw.',
      ], table(['Pilot', 'Version A', 'Version B'], T.map((t, i) => [i + 1, `${t.x} of ${t.a}`, `${t.y} of ${t.b}`])));
    }],
    [1750, 120, (r) => {
      const a = int(r, 4, 9), b = int(r, 4, 9), K = int(r, 3, 8), N = a + b, top = Math.min(a, K), k = Math.max(top - int(r, 0, 1), 2), f = (i) => (K - i > b || i > top ? 0 : choose(K, i) * choose(N - K, a - i)), T = choose(N, a), w = sum(range(top - k + 1, (i) => f(k + i))), p = w / T, [things, did] = pick(r, [['patients', 'recovered'], ['users', 'stayed'], ['plants', 'flowered'], ['pupils', 'passed'], ['mice', 'found the food'], ['seeds', 'sprouted'], ['volunteers', 'slept better']]);
      if (p > 0.4 || p < 0.004 || N - K < a - k || k / a <= (K - k) / b) return null;
      return num(`${N} ${things} were split at random: ${a} got a new treatment, ${b} the old. In all ${K} ${did}, ${k} of them with the new one. Find Fisher's one-sided p-value: the chance of ${k} or more if the treatment does nothing. There are $\\binom{${N}}{${a}} = ${T}$ ways to choose the ${a}. Percent, 1 decimal place.`, 100 * p, [
        `Choose the ${a} from ${K} who ${did} anyway and ${N - K} who did not.`,
        ...range(top - k + 1, (i) => k + i).map((i) => `Exactly ${i}: $\\binom{${K}}{${i}}\\binom{${N - K}}{${a - i}} = ${choose(K, i)} \\times ${choose(N - K, a - i)} = ${f(i)}$ ways.`),
        `Together $${w}/${T} = ${X(p, 4)}$. "Or more" matters: the p-value counts every result at least this favourable.`,
      ], { near: 0.06, unit: '%' });
    }],
    [1850, 100, (r) => {
      const a = int(r, 4, 10), b = int(r, 4, 10), K = int(r, 3, 9), N = a + b, lo = Math.max(0, K - b), top = Math.min(a, K), ks = range(top - lo + 1, (i) => lo + i), f = ks.map((i) => choose(K, i) * choose(N - K, a - i)), T = choose(N, a), at = int(r, 0, ks.length - 1), k = ks[at], in2 = ks.filter((_, i) => f[i] <= f[at]), w = sum(f.filter((x) => x <= f[at])), p = w / T, [things, did] = pick(r, [['patients', 'recovered'], ['users', 'stayed'], ['plants', 'flowered'], ['pupils', 'passed'], ['mice', 'found the food'], ['seeds', 'sprouted'], ['volunteers', 'slept better']]);
      if (N - K < a - lo || p > 0.45 || p < 0.004 || ks.length < 4 || !in2.includes(lo) || !in2.includes(top)) return null;
      return num(`${N} ${things} were split at random: ${a} got a new treatment, ${b} the old. In all ${K} ${did}, ${k} of them with the new one. The table counts the ways to get each number with the new treatment, out of ${gb(T)}. Fisher's two-sided p-value adds every result no more likely than the one seen. Percent, 1 decimal place.`, 100 * p, [
        `The result seen, ${k}, can come about in ${gb(f[at])} ways.`,
        `Results with that many ways or fewer: ${in2.join(', ')}. They lie at both ends.`,
        `$${w}/${T} = ${X(p, 4)}$. Doubling one end gives the same only when the distribution is symmetrical, as with two groups of equal size.`,
      ], { near: 0.06, unit: '%', ...table([`Number that ${did}`, 'Ways'], ks.map((i, j) => [i, f[j]])) });
    }],
  ] },
  { id: 'splitting-variation', name: 'Between groups and within', lesson: '10.1', rungs: [
    [1250, 60, (r) => {
      const m = sample(r, range(40, (i) => i + 10), 3), g = sum(m) / 3, i = int(r, 0, 2), w = int(r, 1, 9) * pick(r, [-1, 1]), x = m[i] + w, [gs, one, what, unit] = pick(r, GROUPS);
      if (!Number.isInteger(g) || m[i] === g) return null;
      return nums(`Three ${gs} of equal size have mean ${what} ${list(m)} ${unit}. One value under ${one} ${i + 1} is ${x}. Split its distance from the grand mean into the part between groups and the part within its group. Keep the signs.`, [['Between', m[i] - g], ['Within', w]], [
        `Grand mean: ${g}. The value is ${P(x - g)} from it.`,
        `Between: the group's mean against the grand mean, $${m[i]} - ${g} = ${m[i] - g}$. Within: the value against its own group, $${x} - ${m[i]} = ${w}$.`,
        'Analysis of variance does this for every value, then squares and adds each part.',
      ]);
    }],
    [1450, 45, (r) => {
      const k = int(r, 3, 6), n = int(r, 5, 25), [gs, one, what] = pick(r, GROUPS), f = int(r, 11, 90) / 10, c = int(r, 2, 30), C = [
        [`${c} is added to every value`, 2, 'All means move together and no distance changes.'],
        ['every value is multiplied by 60', 2, 'Both mean squares are multiplied by $60^2$, and the ratio is left alone.'],
        [`${c} is added to every value of the ${one} that already has the highest mean`, 0, 'That group moves away from the rest, so the means spread out. Distances inside groups are untouched.'],
        ['every value moves twice as far from its own group mean, the means staying put', 1, 'The spread within is four times as large in squares, and the spread between is unchanged.'],
        ['every group has twice as many values, with the same means and the same SDs', 0, 'The same gaps between means are now based on more data. The noise in a mean is smaller, so the gaps count for more.'],
        ['every group mean moves halfway to the grand mean, each group keeping its spread', 1, 'The spread between falls to a quarter in squares, and the spread within is unchanged.'],
        [`two ${gs} swap their names`, 2, 'The statistic does not know the names or their order.']], t = pick(r, C);
      return fixed(`${k} ${gs} with ${n} values each are compared on ${what}, and $F = ${X(f)}$. What happens to $F$ if ${t[0]}?`, MOVES, t[1], [t[2], '$F$ is the spread of the group means, scaled by the group size, divided by the spread inside the groups.']);
    }],
    [1700, 100, (r) => {
      const k = int(r, 3, 7), n = int(r, 4, 30), [gs, , what] = pick(r, GROUPS);
      return order('Put the proof in order.', `For ${k} ${gs} with ${n} values of ${what} each, the total sum of squares equals the part between groups plus the part within.`, [
        'Write each distance from the grand mean as a sum: $x_{ij} - \\bar x = (\\bar x_i - \\bar x) + (x_{ij} - \\bar x_i)$.',
        'Square it: the two squares, plus the cross term $2(\\bar x_i - \\bar x)(x_{ij} - \\bar x_i)$.',
        `Add up over the ${n} values of one group. The factor $\\bar x_i - \\bar x$ is the same for all of them and comes out of the sum.`,
        'What is left of the cross term is a sum of deviations from the group\'s own mean, which is zero.',
        `Add up over the ${k} groups: $\\sum (x_{ij} - \\bar x)^2 = \\sum ${n}(\\bar x_i - \\bar x)^2 + \\sum (x_{ij} - \\bar x_i)^2$.`,
      ], [
        'The cross term dies group by group, because a mean balances its own data. That is the whole reason the squares split cleanly.',
        'It is Pythagoras: the two parts are at right angles, so their squares add.',
      ]);
    }],
  ] },
  { id: 'anova-table', name: 'Completing an ANOVA table', lesson: '10.7', rungs: [
    [1450, 90, (r) => {
      const k = int(r, 3, 6), n = int(r, 4, 9), N = k * n, B = int(r, 10, 200), W = int(r, 20, 400), F = B / (k - 1) / (W / (N - k)), [gs, , what] = pick(r, GROUPS);
      if (F > 20) return null;
      return nums(`${k} ${gs} are compared on ${what}, with ${N} values in all. The sum of squares is ${B} between groups and ${W} within. Find both degrees of freedom and $F$ (2 decimal places).`, [['df between', k - 1], ['df within', N - k], ['F', F, 0.011]], [
        `Between: ${k} means less one for the grand mean, ${k - 1}. Within: ${N} values less one for each group mean, ${N - k}.`,
        `Mean squares: $${B}/${k - 1} = ${X(B / (k - 1), 3)}$ and $${W}/${N - k} = ${X(W / (N - k), 3)}$.`,
        `$F = ${X(F, 2)}$. With equal population means both mean squares estimate the same variance, so $F$ would be around 1.`,
      ]);
    }],
    [1700, 110, (r) => {
      const k = int(r, 3, 5), n = int(r, 5, 9), N = k * n, w = int(r, 2, 12), f = int(r, 40, 90) / 10, B = Math.round(f * w * (k - 1)), F = B / (k - 1) / w, W = w * (N - k), [gs, one, what] = pick(r, GROUPS);
      return flawed(r, 'Which step is the first that is wrong? If every step is sound, say so.', `A report on mean ${what} under ${k} ${gs}, ${n} independent values each, with similar spreads. The 5% cut-off for $F$ is below 3.9.`, [
        [`The hypothesis under test is that all ${k} population means are equal.`, [`The hypothesis under test is that the ${k} sample means are equal.`, `The hypothesis under test is that the ${k} groups have equal spreads.`], ['The sample means are known and differ. The hypothesis is about the populations.', 'Equal spread is something the test takes for granted. It asks about the means.']],
        [`Between groups: ${B} on ${k - 1} degrees of freedom, a mean square of ${P(B / (k - 1), 2)}.`, `Between groups: ${B} on ${k} degrees of freedom, a mean square of ${P(B / k, 2)}.`, 'The group means are measured from the grand mean, which uses up one degree of freedom.'],
        [`Within groups: ${W} on ${N - k} degrees of freedom, a mean square of ${w}.`, `Within groups: ${W} on ${N - 1} degrees of freedom, a mean square of ${P(W / (N - 1), 2)}.`, `Every group has its own mean to be estimated, so ${k} degrees of freedom go, not one.`],
        [`$F = ${X(F, 2)}$, which is past the cut-off, so the means are not all equal.`, [`$F = ${X(F, 2)}$, which is past the cut-off, so all ${k} means differ from each other.`, `$F = ${X(F, 2)}$, so the means differ ${P(F, 1)} times as much as the values within a group.`], ['Rejecting “all equal” says that at least one mean stands apart. The rest may be equal.', '$F$ compares mean squares, and the one between carries the group size. It is no direct measure of how far apart the means are.']],
        [`To find which ${gs} differ, compare pairs with a correction for the number of pairs.`, [`To find which ${gs} differ, test each pair at 5% with an ordinary $t$-test.`, `The one whose mean lies furthest from the others is the one that differs.`], ['Several tests at 5% bring back the inflated false-alarm rate that the single $F$ test avoided.', 'The means are estimates. Which of them differ takes a test of its own, not a look at the largest gap.']],
      ], ['$F$ must be less than 1 for the test to be valid.', `The groups may not be compared, because ${one} is not a number.`]);
    }],
    [1800, 80, (r) => {
      const n = int(r, 4, 30), k = int(r, 3, 4), s = int(r, 2, 12), [gs, , what, unit] = pick(r, GROUPS), base = int(r, 20, 90), mu = r() < 0.3 ? range(k, () => base) : range(k, () => base + 2 * int(r, 0, 5)), m = mean(mu), V = sum(mu.map((x) => (x - m) ** 2)) / (k - 1);
      if (round(V, 2) !== round(V, 6)) return null;
      return nums(`${k} ${gs} have ${n} values of ${what} each. The true means are ${list(mu)} ${unit}, and single values scatter around them with SD ${s}. What do the mean square between and the mean square within come to on average?`, [['Between', s * s + n * V, 0.011], ['Within', s * s]], [
        `Within groups, squares over degrees of freedom is an ordinary variance estimate: $${s}^2 = ${s * s}$, whatever the means are.`,
        `Group means wobble with variance $${s * s}/${n}$. The mean square between multiplies the variance of the means by ${n}. So luck alone gives $${n} \\times ${s * s}/${n} = ${s * s}$ again.`,
        V ? `The true means add their own variance, ${P(V, 2)}, times ${n}: $${s * s} + ${n} \\times ${X(V, 2)} = ${X(s * s + n * V, 2)}$.` : 'The true means are all equal here, so nothing is added.',
        'So $F$ is around 1 when nothing is going on. Only when the true means differ does its top grow.',
      ]);
    }],
  ] },
  { id: 'f-is-t-squared', name: 'Two groups: F and t', lesson: '10.7', rungs: [
    [1400, 55, (r) => {
      const t = pick(r, range(28, (i) => (i + 6) / 10).filter((x) => x !== 1)), F = round(t * t, 2), n = int(r, 5, 40), [what] = pick(r, WHAT), rev = r() < 0.5, one = r() < 0.5, p1 = round(1 - tCdf(t, 2 * n - 2), 4), up = r() < 0.5, p = round(2 * p1, 4); if (p1 < 0.0008) return null;
      if (rev) return nums(`A pooled $t$-test on the ${what} of two groups of ${n} gives $t = ${X(up ? t : -t)}$ with a ${one ? `one-sided p-value of ${p1}, taken in the direction of the gap` : `two-sided p-value of ${p}`}. What would an analysis of variance on the same data give?`, [['F', F], ['p-value', p, 0.00006]], [`With two groups $F = t^2 = ${X(F)}$, always positive.`, `Squaring folds the two tails of $t$ into the one upper tail of $F$. So its p-value is the two-sided one: ${one ? `$2 \\times ${p1} = ${p}$` : p}.`, 'What $F$ loses is the direction. That is one reason to prefer $t$ when there are only two groups.']);
      return nums(`An analysis of variance on the ${what} of two groups of ${n} gives $F = ${X(F)}$, $p = ${p}$. How large is $t$ in the pooled $t$-test on the same data, sign aside, and what is its ${one ? 'one-sided p-value in the direction of the gap' : 'two-sided p-value'}?`, [['Size of t', t, 0.0051], ['p-value', one ? p1 : p, 0.00006]], [`With two groups $F = t^2$, so $|t| = \\sqrt{${X(F)}} = ${X(t)}$. Squaring has lost the sign, and only the means can give it back.`, `The one upper tail of $F$ is both tails of $t$. So the two-sided p-value is ${p}${one ? `, and one side has half of it: ${p1}` : ''}.`]);
    }],
    [1750, 120, (r) => {
      const n = int(r, 4, 16), a = int(r, 20, 90), d = 2 * int(r, 1, 6), s1 = int(r, 2, 9), s2 = int(r, 2, 9), w = (s1 * s1 + s2 * s2) / 2, B = (n * d * d) / 2, F = B / w, [what, unit] = pick(r, WHAT);
      return nums(`Two groups of ${n} have mean ${what} ${a} and ${a + d} ${unit}, with SDs ${s1} and ${s2}. Find the sum of squares between groups, the mean square within, and $F$ (2 decimal places).`, [['Between', B], ['Mean square within', w, 0.006], ['F', F, 0.011]], [
        `Each mean is ${d / 2} from the grand mean ${a + d / 2}. Between: $${n} \\times ${d / 2}^2 \\times 2 = ${B}$, on 1 degree of freedom.`,
        `Within: with equal sizes the mean square is the average of the two variances, $(${s1 * s1} + ${s2 * s2})/2 = ${X(w)}$.`,
        `$F = ${X(F, 2)}$. The $t$ statistic is $${d}/\\sqrt{${X(w)} \\times 2/${n}} = ${X(Math.sqrt(F), 3)}$, and its square is the same number.`,
      ]);
    }],
  ] },
  { id: 'after-anova', name: 'Which groups differ', lesson: '10.8', rungs: [
    [1400, 60, (r) => {
      const h = int(r, 15, 45) / 10, m = [0, int(r, 5, 60) / 10, int(r, 5, 60) / 10], D = [['B − A', m[1]], ['C − A', m[2]], ['C − B', m[2] - m[1]]].map(([t, d]) => [round(d - h, 1), round(d, 1), round(d + h, 1), t]), far = D.filter((d) => d[0] > 0 || d[2] < 0), say = (s) => (s.length ? s.map((d) => d[3]).join(' and ') : 'None'), [gs, , what, unit] = pick(r, GROUPS);
      if (D.some((d) => Math.abs(d[0]) < 0.35 || Math.abs(d[2]) < 0.35) || far.length === 3) return null;
      return pickOf(r, `Three ${gs}, A, B and C, are compared on mean ${what} (${unit}). The bars are Tukey intervals for the differences, from top to bottom: ${D.map((d) => d[3]).join(', ')}. They are wide enough to hold all three at once with 95% confidence. Which differences are shown?`, say(far), [say(D.filter((d) => !far.includes(d))), say([]), say(D.slice(0, 2)), say(D.slice(1)), say([D[0]]), say([D[1]]), say([D[2]])], [
        far.length ? `A difference is shown when its bar leaves out zero: ${say(far)}.` : 'Every bar crosses zero, so no pair can be told apart.',
        'Tukey takes the largest gap among all the groups as its yardstick, so looking at several pairs is already paid for.',
        'Two groups that cannot be told apart have not been shown to be equal.',
      ], intervals(D, 0.12, [0]));
    }],
    [1550, 80, (r) => {
      const k = int(r, 3, 12), a = pick(r, [0.5, 1, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10]), m = (k * (k - 1)) / 2, f = 1 - (1 - a / 100) ** m, [gs, , what] = pick(r, GROUPS);
      return nums(`${k} ${gs} in truth have equal mean ${what}. Someone runs an ordinary test at ${a}% on every pair. How many tests is that? If they were independent, what would be the chance of at least one false alarm, in percent (1 decimal place)?`, [['Tests', m], ['Chance, %', 100 * f, 0.06]], [
        `Pairs: $${k} \\times ${k - 1}/2 = ${m}$.`,
        `All ${m} stay quiet with probability $${X(1 - a / 100)}^{${m}} = ${X((1 - a / 100) ** m, 4)}$, so at least one goes off with probability ${pct(f)}.`,
        'Tests on shared groups are not quite independent, so this is an estimate. One $F$ test asks a single question and keeps its level.',
      ]);
    }],
    [1700, 80, (r) => {
      const k = 4, m = sample(r, range(60, (i) => i + 20), k), h = int(r, 4, 14) + 0.5, prs = [[0, 1], [0, 2], [0, 3], [1, 2], [1, 3], [2, 3]], far = prs.filter(([i, j]) => Math.abs(m[i] - m[j]) > h), [gs, , what, unit] = pick(r, GROUPS), say = (n) => (n === 0 ? 'None' : n === 6 ? 'All 6' : `${n} of the 6`), n = far.length;
      if (n === 0) return null;
      const alone = L3.filter((_, i) => far.filter((p) => p.includes(i)).length === 3);
      return pickOf(r, `The $F$ test for four ${gs} is significant. Mean ${what} (${unit}): A ${m[0]}, B ${m[1]}, C ${m[2]}, D ${m[3]}. Tukey's method calls two means different when they are more than ${P(h)} apart. How many of the pairs differ?`, say(n), [say(Math.max(0, n - 1)), say(Math.min(6, n + 1)), say(n === 6 ? 3 : 6), say(n > 2 ? 1 : 4)], [
        `In order the means are ${list(asc(m))}. Pairs more than ${P(h)} apart: ${far.map(([i, j]) => L3[i] + L3[j]).join(', ')}.`,
        alone.length === 4 ? 'So each group differs from every other.' : alone.length ? `${alone.join(' and ')} ${alone.length > 1 ? 'each differ' : 'differs'} from all the others.` : 'No group stands clear of all the others.',
        '"Not told apart" can hold for A with B and for B with C, and still fail for A with C. It is a statement about evidence, not about equality.',
      ]);
    }],
  ] },
  { id: 'what-ranks-keep', name: 'What ranks keep and lose', lesson: '10.2', rungs: [
    [1350, 60, (r) => {
      const na = int(r, 4, 5), nb = int(r, 4, 5), v = sample(r, range(60, (i) => i + 10), na + nb), a = v.slice(0, na), b = v.slice(na), top = Math.max(...v), inA = a.includes(top), f = pick(r, [10, 100]), g = inA ? a : b, [what, unit] = pick(r, WHAT), G = inA ? 'A' : 'B';
      return verdict(r, `${what[0].toUpperCase() + what.slice(1)} (${unit}). A: ${list(a)}. B: ${list(b)}. The largest value, ${top}, turns out to be a typing error for ${top * f}. Which statement is true?`, [
        [`The Mann-Whitney statistic stays exactly the same`, true, 'The value was the largest before and still is. Its rank is unchanged, and so is everybody else\'s.'],
        [`The mean of ${G} rises by ${P((top * (f - 1)) / g.length, 1)}`, true, `The whole increase, ${gb(top * (f - 1))}, is shared among ${g.length} values. One value can move a mean anywhere.`],
        [`The median of ${G} stays where it was`, true, 'The largest of the group has moved further out, and the middle has not noticed.'],
        [`The ranks of the other ${na + nb - 1} values change`, false, 'They keep their places in the queue. Only the size of the last one has grown.'],
        [`The median of ${G} rises about ${f} times`, false, 'The middle value has not moved. Only the largest has.'],
        ['The $t$ statistic stays the same, as no value changed its group', false, 'The $t$ statistic uses the values. Both the mean and the SD of one group are now ruled by a single number.'],
        [`Mann-Whitney now finds a gap ${f} times as large`, false, 'A rank says only how many values lie below. How far above them it is makes no difference.'],
      ], { flip: true });
    }],
    [1500, 80, (r) => {
      const a = int(r, 4, 14), b = int(r, 4, 14), u = int(r, 1, a * b - 1), R = u + (a * (a + 1)) / 2, [x, y] = pick(r, [['new page', 'old page'], ['northern shops', 'southern shops'], ['night shift', 'day shift'], ['treated plants', 'untreated plants'], ['first brand', 'second brand'], ['first server', 'second server']]), [what] = pick(r, WHAT);
      return nums(`${a} values of ${what} for the ${x} and ${b} for the ${y} are ranked together, 1 for the smallest. There are no ties. The ranks of the ${x} add up to ${R}. In how many of the ${a * b} pairs is the ${x} value the larger? In how many is it the smaller?`, [['Larger', u], ['Smaller', a * b - u]], [
        `If all ${a} came first, their ranks would be 1 to ${a}, sum ${(a * (a + 1)) / 2}, and they would win no pair.`,
        `Each pair won pushes the rank sum up by one, so they win $${R} - ${(a * (a + 1)) / 2} = ${u}$, and lose $${a * b} - ${u} = ${a * b - u}$.`,
        `So a random value from the first group is larger about ${pct(u / (a * b), 0)} of the time. That is what the test asks about: is this near a half?`,
      ]);
    }],
    [1650, 80, (r) => {
      const n = range(3, () => int(r, 4, 7)), N = sum(n), mid = (N + 1) / 2, ord = shuffle(r, n.flatMap((k, i) => Array(k).fill(i))), R = range(3, (i) => sum(ord.map((g, j) => (g === i ? j + 1 : 0)))), m = R.map((v, i) => v / n[i]), con = m.map((v, i) => n[i] * (v - mid) ** 2), w = con.indexOf(Math.max(...con)), s = asc(con), [gs, one] = pick(r, GROUPS);
      if (s[2] < 1.3 * s[1]) return null;
      return fixed(`The Kruskal-Wallis test ranks all ${N} values from three ${gs} together and asks how far each group's average rank is from the overall average. Its statistic adds up group size times that distance squared. Which ${one} contributes most?`, ['A', 'B', 'C'], w, [
        `The ranks 1 to ${N} average $(${N} + 1)/2 = ${X(mid)}$. If the ${gs} were alike, every group would average about that.`,
        `Group averages: ${m.map((v, i) => `${L3[i]}: ${P(v, 2)}`).join(', ')}. Contributions: ${con.map((v, i) => `${L3[i]}: ${P(v, 1)}`).join(', ')}.`,
        'This is analysis of variance carried out on ranks. An outlier can do no more harm than being last in the queue.',
      ], table(['Group', 'Size', 'Rank sum'], n.map((k, i) => [L3[i], k, R[i]])));
    }],
    [1950, 160, (r) => {
      const na = 3, nb = int(r, 4, 6), v = sample(r, range(60, (i) => i + 10), na + nb), a = v.slice(0, na), b = v.slice(na), u = uOf(a, b), W = ways(na, nb), T = choose(na + nb, na), w = sum(W.slice(0, u + 1)), [what, unit] = pick(r, WHAT);
      if (u > 4) return null;
      return nums(`${what[0].toUpperCase() + what.slice(1)} (${unit}). A: ${list(a)}. B: ${list(b)}. In how many pairs is the A value larger? If the groups are alike, all $\\binom{${na + nb}}{${na}} = ${T}$ choices of ranks for A are equally likely. Find the chance of so few pairs or fewer, in percent (1 decimal place).`, [['Pairs won by A', u], ['Chance, %', (100 * w) / T, 0.06]], [
        `Count for each A value the B values below it: ${a.map((x) => b.filter((y) => y < x).length).join(' + ')} = ${u}.`,
        `Now count the rank sets for A that win 0, 1, ... up to ${u} pairs: ${W.slice(0, u + 1).join(', ')}. To win $w$ pairs, share $w$ steps up among the three values.`,
        `$${w}/${T} = ${X(w / T, 4)}$, one-sided. Doubling it gives the two-sided p-value, since the count is as likely to be far above its middle as far below.`,
      ]);
    }],
  ] },
  { id: 'sign-test', name: 'The sign test', lesson: '10.9', rungs: [
    [1400, 80, (r) => {
      const n = int(r, 6, 16), k = int(r, Math.ceil(n * 0.7), n), t = int(r, 0, 4), [who, what] = pick(r, WHO), two = r() < 0.7, c = range(n - k + 1, (i) => choose(n, k + i)), p = ((two ? 2 : 1) * sum(c)) / 2 ** n;
      if (p >= 0.9 || p < 0.004) return null;
      return num(`${cap2(what)} was measured on ${n + t} ${who} before and after a change. It fell for ${k}, rose for ${n - k}${t ? ` and stayed the same for ${t}, which the test leaves out` : ''}. Find the ${two ? 'two-sided' : 'one-sided'} p-value of the sign test. Percent, 1 decimal place.`, 100 * p, [
        `If the change does nothing, each of the ${n} differences is a fall or a rise with probability $\\frac12$.`,
        `${k} or more falls: ${c.length > 1 ? `${c.length > 5 ? `${c.slice(0, 4).join(' + ')} + ...` : c.join(' + ')} = ` : ''}${sum(c)} of the $2^{${n}} = ${2 ** n}$ patterns.`,
        two ? `Double it for the mirror image: $${2 * sum(c)}/${2 ** n} = ${X(p, 4)}$.` : `$${sum(c)}/${2 ** n} = ${X(p, 4)}$.`,
      ], { near: 0.06, unit: '%' });
    }],
    [1600, 80, (r) => {
      const n = int(r, 7, 9), v = asc(sample(r, range(14, (i) => i + 1), n - 1)), d = shuffle(r, [...v.map((x, i) => (i === 0 ? -x : x)), int(r, 30, 90) * 10]), who = pick(r, ['servers', 'routes', 'networks', 'phones']), W = 1;
      return verdict(r, `Falls in latency (ms) on ${n} ${who} after a change: ${d.map((x) => P(x)).join(', ')}. The paired $t$-test, the signed-rank test and the sign test could all be run. Which statement is true?`, [
        [`Halving the largest fall would leave the signed-rank test and the sign test unchanged`, true, 'It would still be positive and still have the highest rank. Only the $t$-test uses its size.'],
        [`The rank sum of the rises is ${W}`, true, `The only rise is also the smallest change, so it has rank 1. The ranks of the falls add up to ${(n * (n + 1)) / 2 - 1}.`],
        [`The sign test would give the same p-value if the one rise had been the largest change`, true, 'It counts one sign against the rest and looks no further. The signed-rank test would change a great deal.'],
        ['The large value makes the $t$ statistic very large', false, 'It raises the SD even more than the mean. One huge value drags $t$ towards 1, and a real effect can disappear.'],
        ['The sign test is the most powerful of the three', false, 'It throws away the most, both sizes and ranks. Less information generally means less power.'],
        ['The signed-rank test needs the differences to be Normal', false, 'It needs them to be symmetric about zero when nothing is going on, whatever the shape.'],
      ], { flip: true });
    }],
    [1850, 100, (r) => {
      const n = int(r, 6, 10), v = asc(sample(r, range(30, (i) => i + 1), n)), neg = sample(r, range(4), int(r, 1, 2)), d = shuffle(r, v.map((x, i) => (neg.includes(i) ? -x : x))), w = sum(neg.map((i) => i + 1)), cnt = range(2 ** n).filter((m) => sum(range(n).filter((i) => (m >> i) & 1).map((i) => i + 1)) <= w).length, ps = (2 * sum(range(neg.length + 1, (i) => choose(n, i)))) / 2 ** n, pw = (2 * cnt) / 2 ** n, [who, what] = pick(r, WHO), pair = (x, y) => `Signed-rank ${pct(x)}, sign test ${pct(y)}`;
      return pickOf(r, `Changes in ${what} for ${n} ${who}, before minus after: ${d.map((x) => P(x)).join(', ')}. Which are the exact two-sided p-values of the signed-rank test and the sign test?`, pair(pw, ps), [pair(ps, pw), pair(pw / 2, ps / 2), pair(ps, ps)].filter((x) => x !== pair(pw, ps)).concat(pair(pw, ps / 2)), [
        `Sign test: ${neg.length} negative out of ${n}. Patterns with that many or fewer: ${sum(range(neg.length + 1, (i) => choose(n, i)))} of ${2 ** n}, doubled.`,
        `Signed-rank: ${neg.length > 1 ? `the negatives have ranks ${neg.map((i) => i + 1).sort((x, y) => x - y).join(' and ')}, sum ${w}` : `the negative has rank ${w}`}. Sets of ranks with sum at most ${w}: ${cnt} of ${2 ** n}, doubled.`,
        pw < ps ? 'The negatives are among the smallest changes, and the signed-rank test notices that. The sign test cannot.' : pw > ps ? 'The negatives are not especially small, and the signed-rank test counts that against the change. The sign test does not see it.' : 'Here the ranks add nothing beyond the signs.',
      ]);
    }],
  ] },
  { id: 'unit-of-assignment', name: 'Analyse what you randomised', lesson: '10.10', rungs: [
    [1400, 50, (r) => {
      const n = int(r, 4, 90) * 50, m = int(r, 3, 30), [big, small, one, bit] = pick(r, [['users', 'pageviews', 'user', 'pageview'], ['patients', 'visits', 'patient', 'visit'], ['schools', 'pupils', 'school', 'pupil'], ['drivers', 'trips', 'driver', 'trip'], ['shops', 'customers', 'shop', 'customer'], ['households', 'days', 'household', 'day']]), k = int(r, 0, 1);
      const right = k ? `The ${gb(n)} ${big}, each reduced to its own rate` : `The ${gb(n * m)} ${small}, one by one`;
      return pickOf(r, `${k ? `A coin chooses the version at the first ${bit} of a ${one}, and every later ${bit} keeps it` : `A coin chooses the version afresh at every ${bit}, so one ${one} may meet both`}. There were ${gb(n)} ${big} with ${m} ${small} each. ${k ? '' : `Assume that meeting one version leaves later ${small} unaffected. `}What was assigned independently, and so sets the size of the experiment?`, right, [k ? `The ${gb(n * m)} ${small}, one by one` : `The ${gb(n)} ${big}, each reduced to its own rate`, `The ${m} ${small} of each, as ${m} separate experiments`, 'The two versions, so two units'], [
        k ? `The coin was tossed once for each of the ${big}, so there were ${gb(n)} independent assignments.` : `The coin was tossed ${gb(n * m)} times, once for each of the ${small}.`,
        k ? `Treating ${gb(n * m)} ${small} as independent gives a standard error that is too small: ${small} from one source are alike.` : `This buys many units, but it rests on the assumption in the question. If one version affects how people behave on the other, assign whole ${big} instead.`,
        'Analyse at the level at which you randomised.',
      ]);
    }],
    [1600, 60, (r) => {
      const [y, x, who] = pick(r, [['clicks', 'sessions', 'users'], ['pounds', 'orders', 'customers'], ['errors', 'requests', 'servers'], ['goals', 'matches', 'players'], ['litres', 'trips', 'vans'], ['faults', 'hours', 'machines']]), X0 = int(r, 2, 12), rr = pick(r, [0.2, 0.25, 0.4, 0.5, 0.75, 1.5, 2, 2.5, 3]), n = int(r, 3, 60) * 100, a = int(r, 1, 15), b = Math.round(a * rr + int(r, 1, 6) * pick(r, [-1, 1])), ans = round((b - rr * a) / X0, 3);
      if (b < 0 || !distinct([ans, round(b / a - rr, 3), round(b - rr * X0, 3), round((b - rr * a), 3)])) return null;
      return square(r, `The metric is ${y} per ${x === 'matches' ? 'match' : x.slice(0, -1)}: all ${y} over all ${x} of ${gb(n)} ${who}. It comes to ${P(rr)}, with ${X0} ${x} each on average. By the delta method each of the ${who} counts as $(Y - ${X(rr)}X)/${X0}$, and the metric behaves like an average of these. What does one with ${b} ${y} in ${a} ${x} contribute?`, (v, s) => P(s * v, 3), [Math.abs(ans), [b / a - rr, b - rr * X0, b - rr * a].map(Math.abs).filter((v) => Math.abs(v - Math.abs(ans)) > 0.004 && v > 0.004)], [Math.sign(ans), [-Math.sign(ans)]], [
        `Its share is $(${b} - ${X(rr)} \\times ${a})/${X0} = ${X(ans)}$: how many ${y} it has beyond what ${a} ${x} at the usual rate would bring, scaled by the average number of ${x}.`,
        'The straight line replaces a ratio of two random totals by an average of independent terms, one for each unit randomised.',
        'Take the SD of these numbers and divide by $\\sqrt n$. That is the standard error of the ratio.',
      ]);
    }],
    [1900, 130, (r) => {
      const n = int(r, 2, 40) * 250, mx = int(r, 2, 8), q = pick(r, [0.2, 0.25, 0.4, 0.5, 0.6, 0.8]), sy = int(r, 1, 6), sx = int(r, 2, 8), rho = pick(r, [0.3, 0.4, 0.5, 0.6, 0.7, 0.8]), V = sy * sy - 2 * q * rho * sx * sy + q * q * sx * sx, se = Math.sqrt(V / n) / mx, no = Math.sqrt(sy * sy + q * q * sx * sx) / Math.sqrt(n) / mx, [y, x, who, w1] = pick(r, [['clicks', 'session', 'users', 'user'], ['purchases', 'visit', 'customers', 'customer'], ['errors', 'request', 'servers', 'server'], ['faults', 'hour', 'machines', 'machine']]);
      return num(`${gb(n)} ${who} average ${mx} ${x}s, and the metric, ${y} per ${x}, is ${q}. Counted per ${w1}, ${y} have SD ${sy}, ${x}s have SD ${sx}, and the two correlate at ${rho}. The metric behaves like the average of $(Y - ${q}X)/${mx}$. Find its standard error, within 2%.`, se, [
        `Variance of $Y - ${q}X$: $${sy * sy} - 2 \\times ${q} \\times (${rho} \\times ${sx} \\times ${sy}) + ${q}^2 \\times ${sx * sx} = ${X(V, 3)}$.`,
        `Divide by $${mx}^2$ and by $n$, then take the root: $\\sqrt{${X(V, 3)}/(${mx * mx} \\times ${n})} = ${X(se, 5)}$.`,
        `Forgetting the correlation would give ${P(no, 5)}. More ${x}s tend to come with more ${y}, and that shared part cancels in the ratio.`,
      ], { near: se * 0.021 });
    }],
    [1950, 150, (r) => {
      const n = int(r, 2, 40) * 250, mx = int(r, 2, 8), q = pick(r, [0.2, 0.25, 0.3, 0.4, 0.5, 0.6]), sx = int(r, 3, 9), sy = int(r, 1, sx - 1), rho = pick(r, [0.4, 0.5, 0.6, 0.7, 0.8]), V = sy * sy - 2 * q * rho * sx * sy + q * q * sx * sx, se = Math.sqrt(V / n) / mx, no = Math.sqrt((q * (1 - q)) / (n * mx)), [y, x, who, w1] = pick(r, [['clicks', 'session', 'users', 'user'], ['purchases', 'visit', 'customers', 'customer'], ['errors', 'request', 'servers', 'server'], ['faults', 'trip', 'vans', 'van']]);
      if (se / no < 1.15 || se / no > 5) return null;
      return nums(`${gb(n)} ${who} are randomised. They average ${mx} ${x}s, each with one ${y.slice(0, -1)} or none, and ${y} per ${x} is ${q}. Per ${w1}, ${y} $Y$ have SD ${sy}, ${x}s $X$ have SD ${sx}, with correlation ${rho}. Find the naive standard error, with all ${x}s independent, and how many times larger the delta-method one is, from $(Y - ${q}X)/${mx}$.`, [['Naive', no, no * 0.021], ['Ratio', se / no, (0.021 * se) / no]], [
        `Naive: $\\sqrt{${q} \\times ${X(1 - q)}/${n * mx}} = ${X(no, 5)}$.`,
        `Delta method: $Y - ${q}X$ has variance $${sy * sy} - 2 \\times ${q} \\times ${X(rho * sx * sy)} + ${q}^2 \\times ${sx * sx} = ${X(V, 3)}$, so the error is $\\sqrt{${X(V, 3)}/(${mx * mx} \\times ${n})} = ${X(se, 5)}$.`,
        `Ratio ${P(se / no, 2)}. The ${x}s of one ${w1} are alike, so they hold less information than their number suggests. A test with the naive error would announce far too many false wins.`,
      ]);
    }],
  ] },
  { id: 'novelty', name: 'Effects that fade or grow', lesson: '10.12', rungs: [
    [1350, 50, (r) => {
      const L = int(r, 1, 6) / 2, A = int(r, 4, 10) / 2, q = pick(r, [0.7, 0.75, 0.8]), up = r() < 0.35, f = (t) => L + (up ? -0.8 : 1) * A * q ** (t - 1), days = range(21, (i) => i + 1), pts = days.map((t) => [t, round(f(t) + (r() - 0.5) * 0.25, 2)]), first = mean(pts.slice(0, 3).map((p) => p[1])), all = mean(pts.map((p) => p[1])), v = pts.map((p) => p[1]), lab = (x) => `About ${P(round(x, 1))} points`, [u, w] = pick(r, ARMS);
      if (Math.abs(all - L) < 0.4) return null;
      return pickOf(r, `Each point is one day's lift, in percentage points, of the ${w} over the ${u}, for three weeks. The same people keep coming back. What lift should be expected once the ${w} is no longer new?`, lab(L), [lab(first), lab(all), lab(up ? L + Math.abs(all - L) : 0)], [
        `The points settle at about ${P(L)}.`,
        `The first three days average ${P(first, 1)}, and the whole period ${P(all, 1)}. Both still contain the ${up ? 'early dislike of a change' : 'early curiosity'}.`,
        'Before trusting a lift, plot it by day and wait until it is level, for at least a week or two.',
      ], plot([0, 22], [Math.min(0, Math.floor(Math.min(...v))), Math.ceil(Math.max(...v) + 0.2)], [[[0, 0], [22, 0]]], pts));
    }],
    [1550, 70, (r) => {
      const b = int(r, 10, 40) / 10, big = round(b + int(r, 15, 50) / 10, 1), j = () => int(r, -2, 2) / 10, kind = int(r, 0, 3), low = round(b - int(r, 15, 35) / 10, 1), [ret, neu] = [[[big, b], [b, b]], [[low, b], [b, b]], [[b, b], [b, b]], [[big, b], [big, b]]][kind], g = (v) => v.map((x) => round(x + j(), 1)), R = g(ret), N = g(neu), [u, w] = pick(r, ARMS), last = mean([[R[1], ...N], [R[1], ...N], [...R, ...N], [R[1], N[1]]][kind]);
      return fixed(`The table gives the lift (points) of the ${w} over the ${u}. New visitors have never seen the ${u}. The errors are about 0.2 points. What do the figures suggest?`, ['Novelty: regulars were curious at first', 'Primacy: regulars needed time to adjust', 'A steady effect from the start', 'Something in week 1 that affected everybody'], kind, [
        ['Only the regulars drop. New visitors, for whom nothing is a change, show the lasting effect from the start.', 'Only the regulars start low and climb. New visitors have no old habit to unlearn, and they show the lasting effect at once.', 'Both groups show the same lift in both weeks, so there is no sign of a reaction to change itself.', 'New visitors drop just as much, and they cannot be tired of something they have never seen. Look for a cause outside the design, such as a holiday or a sale.'][kind],
        `The lasting lift looks like about ${P(last, 1)} points, the average of ${['the figures without the regulars’ first week', 'the figures without the regulars’ first week', 'all four figures', 'the two figures from week 3'][kind]}.`,
      ], table(['Visitors', 'Week 1', 'Week 3'], [['Returning', ...R.map((x) => P(x))], ['New', ...N.map((x) => P(x))]]));
    }],
  ] },
  { id: 'sample-ratio', name: 'Checking the split', lesson: '10.11', rungs: [
    [1400, 70, (r) => {
      const n = pick(r, [1000, 2000, 5000, 10000, 20000, 50000, 100000, 200000]), z = pick(r, [0.5, 1, 1.5, 2, 4, 5, 6, 8]) * (0.85 + 0.3 * r()), d = Math.max(1, Math.round((z * Math.sqrt(n)) / 2)), x2 = (4 * d * d) / n, bad = x2 > 10.83, o = (v, b) => `$\\chi^2 = ${X(v, 2)}$: ${b ? 'find the bug before reading any metric' : 'no alarm, read on'}`, [u, v] = pick(r, ARMS), pd = (100 * (n / 2 + d)) / n;
      if (Math.abs(x2 - 10.83) < 1.5 || x2 < 0.05) return null;
      return pickOf(r, `A test is set to split people evenly. It ends with ${gb(n / 2 + d)} on the ${u} and ${gb(n / 2 - d)} on the ${v}. The team raises an alarm if $\\chi^2$ passes 10.83, which chance does 1 time in 1,000. What should happen next?`, o(x2, bad), [o(x2, !bad), o(x2 / 2, x2 / 2 > 10.83), o((100 * d) / n, false)].filter((s, i, a) => a.indexOf(s) === i), [
        `Each side expects ${gb(n / 2)} and misses by ${d}: $2 \\times ${d}^2/${n / 2} = ${X(x2, 2)}$.`,
        bad ? `${P(pd, 2)}% against 50% may look harmless, but with ${gb(n)} people chance hardly ever strays so far. People are being lost or counted twice on one side, and not at random.` : `${P(pd, 2)}% is well within what coin tossing does with ${gb(n)} people.`,
        'Run this check on every experiment before looking at a single result.',
      ]);
    }],
    [1600, 60, (r) => {
      const fine = r() < 0.45, n = pick(r, [20, 40, 50, 80, 100, 200]) * 1000, g = fine ? Math.sqrt((0.05 + 1.7 * r()) / n) / 2 : int(r, 8, 20) / 1000, a = Math.round(n * (0.5 + g)), x2 = (4 * (a - n / 2) ** 2) / n, l = int(r, 5, 40) / 10, [u, v] = pick(r, ARMS);
      if (!fine && x2 < 14) return null;
      const ask = `A planned even split came out as ${gb(a)} on the ${u} and ${gb(n - a)} on the ${v}, $\\chi^2 = ${X(x2, 1)}$ on 1 degree of freedom. The ${v} shows a lift of ${P(l)} points, $p = 0.01$. Which statement is right?`;
      return verdict(r, ask, fine ? [
        [`A fair split of ${gb(n)} people is often this uneven, or more so`, true, `Chi-squared passes 3.84 in only 5% of fair splits. ${P(x2, 1)} is an everyday value.`],
        ['The counts give no reason to distrust the comparison', true, 'The check looks for missing people, and the counts show no sign of any.'],
        ['As far as the split goes, the p-value for the lift can be read in the usual way', true, 'It supposes that chance alone made the groups. Nothing in the counts speaks against that.'],
        ['The missing people were probably not a random selection, so the arms can no longer be compared', false, `Nothing suggests that anybody is missing. A gap of ${gb(2 * a - n)} is what coin tosses leave.`],
        ['The lift may come entirely from who went missing', false, `There is no sign that anybody did. Chi-squared is ${P(x2, 1)}, far below the values that point to a fault.`],
        [`${gb(2 * a - n)} people should be dropped from the larger arm before the arms are compared`, false, 'The arms need not be equal in size. Rates and means are compared, not totals.'],
        ['The small value proves that people were assigned as planned', false, 'Not rejecting is not proof. A fault that hits both arms alike would leave the counts even.'],
      ] : [
        ['The missing people were probably not a random selection, so the arms can no longer be compared', true, 'If the people lost were, say, those on slow phones, the arm that lost them looks better without having done anything.'],
        ['The cause of the uneven split has to be found before any metric is read', true, 'Until it is known who was lost and why, a difference between the arms has two possible sources.'],
        [`The lift may come entirely from who went missing`, true, 'The p-value for the lift supposes two comparable groups. That supposition has just failed.'],
        [`Dropping ${gb(2 * a - n)} people at random from the larger arm repairs the test`, false, 'That makes the counts equal, not the groups. Whatever kind of person was lost is still missing.'],
        [`The lift can be trusted, as each arm still has over ${gb(Math.floor((n - a) / 1000) * 1000)} people`, false, 'Size does not help against a crooked comparison. It only makes the wrong answer more precise.'],
        [`Chi-squared shows that the ${v} drives people away, so it is the worse design`, false, 'It shows that the split is not the one planned. A redirect, a filter or a logging fault are common reasons.'],
        ['The mismatch matters only if $p$ for the lift is above 0.05', false, 'It comes before the metric. With a broken split neither a small nor a large p-value can be read.'],
      ], { flip: true });
    }],
    [1750, 90, (r) => {
      const p = pick(r, [0.5, 0.5, 0.6, 0.7, 0.8, 0.9]), d = int(r, 4, 30) / 1000, c = pick(r, [[3.84, '5%'], [6.63, '1%'], [10.83, '0.1%']]), n = (c[0] * p * (1 - p)) / (d * d), [u, v] = pick(r, ARMS);
      return num(`A test should send ${100 * p}% of people to the ${u} and the rest to the ${v}. A fault makes the share ${P(100 * (p + d), 2)}%. How many people in all are needed before a split of exactly ${P(100 * (p + d), 2)}% makes $\\chi^2$ reach ${c[0]}, the ${c[1]} cut-off? Within 1% is fine.`, n, [
        `With $n$ people both sides miss by $${X(d)}n$. So $\\chi^2 = (${X(d)}n)^2\\left(\\frac{1}{${X(p)}n} + \\frac{1}{${X(1 - p)}n}\\right) = ${X(d)}^2 n/(${X(p)} \\times ${X(1 - p)})$.`,
        `Set it to ${c[0]}: $n = ${c[0]} \\times ${X(p * (1 - p))}/${X(d * d, 7)} \\approx ${Math.round(n)}$.`,
        'Small faults are visible only in large experiments. The same percentage in a small one proves nothing.',
      ], { near: n * 0.0101 });
    }],
  ] },
  { id: 'cuped', name: 'Removing old differences', lesson: '10.3', rungs: [
    [1400, 50, (r) => {
      const h = pick(r, [0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9]), n = int(r, 4, 80) * 500, f = 1 - h * h, [what] = pick(r, [['spending'], ['time on site'], ['orders per user'], ['messages sent'], ['distance driven'], ['energy used'], ['pages read']]), o = (x) => gb(Math.round(n * x));
      return pickOf(r, `A test on ${what} needs ${gb(n)} people per arm. The same measure from the month before correlates at ${h} with this month's. If each value is adjusted for the month before, about how many people per arm give the same precision?`, o(f), [o(1 - h), o(h * h), o(Math.sqrt(f))], [
        `The adjustment removes the part of the variance that the past explains, $\\rho^2 = ${X(h * h)}$. What is left is $1 - ${X(h * h)} = ${X(f)}$.`,
        `The people needed are in proportion to the variance: $${n} \\times ${X(f)} = ${X(n * f)}$.`,
        h < 0.6 ? 'A middling correlation saves surprisingly little, because it enters squared.' : 'A strong link to the past pays well, and the gain grows fast near 1.',
      ]);
    }],
    [1550, 60, (r) => {
      const c = asc(sample(r, range(16, (i) => i * 5 + 15), 4)).map((x) => x / 100), neg = r() < 0.45, rows = [['Sales after launch', 'after', c[3]], ['Sales, month before', 'before', c[neg ? 1 : 2]], [pick(r, ['Days since last visit', 'Share of returns']), 'before', -c[neg ? 2 : 1]], [pick(r, ['Age of the account', 'Number of devices']), 'before', c[0]]], best = rows[neg ? 2 : 1], mix = shuffle(r, rows), at = mix.indexOf(best);
      return fixed('A test on sales is to be adjusted with one other measure, to make it more precise without spoiling the comparison. "When" says if it was taken before or after people were assigned. Which measure is best?', mix.map((x) => x[0]), at, [
        `Rule out the one taken after launch: the new version may have changed it, and adjusting for it would remove part of the very effect being measured.`,
        `Among the rest, the gain depends on the square of the correlation, so the sign does not matter. The largest in size is ${P(best[2])}.`,
        `The variance falls to $1 - ${X(best[2] ** 2)} = ${X(1 - best[2] ** 2)}$ of what it was.`,
      ], table(['Measure', 'When', 'Correlation'], mix.map((x) => [x[0], x[1], P(x[2])])));
    }],
    [1750, 100, (r) => {
      const sy = int(r, 3, 12), sx = int(r, 2, 9), h = pick(r, [0.4, 0.5, 0.6, 0.7, 0.8]), c = round(h * sx * sy, 2), th = round(c / (sx * sx), 4), f = round(sy * sy * (1 - h * h), 3), [what] = pick(r, WHAT);
      return order('Put the argument in order.', `This month's ${what} $Y$ has SD ${sy}, last month's $X$ has SD ${sx}, and they correlate at ${h}. Adjusting $Y$ by the best multiple of $X$ leaves variance ${P(f)}.`, [
        `Use $Y - \\theta(X - \\bar X)$. The mean of $X$ is the same in both arms on average, so the effect is not biased.`,
        `Its variance is $${sy * sy} - 2\\theta \\times ${X(c)} + ${sx * sx}\\theta^2$, where ${P(c)} is the covariance.`,
        `This is a parabola in $\\theta$. Its slope is zero when $2 \\times ${sx * sx}\\theta = 2 \\times ${X(c)}$.`,
        `So the best choice is $\\theta = ${X(c)}/${sx * sx} = ${X(th)}$, the slope of the regression of $Y$ on $X$.`,
        `Put it back: $${sy * sy} - ${X(c)}^2/${sx * sx} = ${X(f)}$, which is $${sy * sy}(1 - ${h}^2)$.`,
      ], [
        'The variance must be written down as a function of $\\theta$ before it can be minimised, and the best $\\theta$ found before it can be put back.',
        'The adjustment is a regression, and what is left is the scatter around its line.',
      ]);
    }],
    [1900, 90, (r) => {
      const want = int(r, 0, 3), sy = int(r, 4, 20), h = want === 3 ? 0 : pick(r, [0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9]), sx = want === 2 ? round(h * sy, 6) : int(r, 4, 20), y2 = sy * sy, d = y2 - 2 * h * sx * sy + sx * sx, best = y2 * (1 - h * h), [who] = pick(r, WHO);
      if (sx % 1 || (want === 0 && (y2 - d < 2 || d - best < 0.5)) || (want === 1 && d - y2 < 2)) return null;
      return fixed(`${cap2(who)} are randomised. The outcome $Y$ has SD ${sy}. A measure $X$ from before has SD ${sx} and correlates at ${h} with it. Three analyses compare the arms on plain $Y$, on the change $Y - X$, or on $Y$ adjusted for $X$ by its regression slope. Which order of precision is right?`, ['Adjusted is best, then change, then plain', 'Adjusted is best, then plain, then change', 'Adjusted and change tie, then plain', 'Adjusted and plain tie, then change'], want, [
        `Variances: plain ${y2}; change $${y2} - 2 \\times ${h} \\times ${sx} \\times ${sy} + ${sx * sx} = ${X(d, 2)}$; adjusted $${y2}(1 - ${h}^2) = ${X(best, 2)}$.`,
        ['Taking the change helps here, but it fixes the multiplier at 1, and the slope does better.', 'Subtracting the whole of $X$ takes away too much: it brings in more of the noise in $X$ than it removes from $Y$.', 'The slope happens to be exactly 1. So adjusting and taking the change are the same thing.', '$X$ says nothing about $Y$, so the slope is 0 and adjusting changes nothing. Taking the change only adds the noise of $X$.'][want],
        `The slope, $${h} \\times ${sy}/${sx} = ${X((h * sy) / sx, 3)}$, is the best multiplier by construction, so the adjusted analysis can never lose to either.`,
      ]);
    }],
  ] },
  { id: 'group-test-choice', name: 'Which test for which groups', lesson: '10.18', rungs: [
    [1450, 45, (r) => {
      const [gs, , what] = pick(r, GROUPS), n = int(r, 20, 90), s = int(r, 5, 12), k = int(r, 3, 6), [who, w2] = pick(r, WHO), OP = ['Two-proportion z-test', 'Chi-squared test of independence', 'Fisher’s exact test', 'One-way ANOVA', 'Mann-Whitney test', 'Kruskal-Wallis test', 'Wilcoxon signed-rank test', 'Chi-squared goodness of fit'];
      const S = [
        [`${gb(n * 100)} visitors are split at random between two pages, and each either buys or does not. About ${int(r, 5, 30)}% buy. You also want an interval for the lift`, 0, 'Two large independent samples of yes or no. The $z$ form gives a direction and an interval as well.', [1]],
        [`${gb(n * 10)} orders are sorted by region (${k}) and by outcome (3 kinds). Every expected count is over 10. Is the outcome related to region`, 1, 'Two ways of sorting the same things into categories, with plenty expected in every cell.', []],
        [`${s} ${who} get a new method and ${s + 1} the old. ${int(r, 1, 3)} and ${int(r, 4, 5)} of them succeed. Does the method matter`, 2, 'Counts this small make the chi-squared and $z$ approximations unsafe, so count exactly.', []],
        [`Mean ${what} is compared across ${k} ${gs} with ${n} values each. The spreads are similar and the shapes roughly Normal`, 3, 'Several independent groups, means, similar spreads: one question, so one $F$ test.', [5]],
        [`${cap2(what)} is measured on ${s} cases from one site and ${s + 2} others from another. There are wild outliers. Does one site tend to give larger values`, 4, 'Two independent groups, few values and outliers: use ranks.', [5]],
        [`${cap2(what)} under ${k} ${gs}, ${s} values each, has a long tail and outliers. Do some ${gs} tend to give larger values`, 5, 'Several independent groups where means are not to be trusted: analysis of variance on the ranks.', []],
        [`${cap2(w2)} is measured on ${s + 3} ${who} before and after a change. The differences look symmetric but have outliers. Has anything changed`, 6, 'The values come in pairs, so work with differences, and rank them because of the outliers.', []],
        [`${gb(n * 10)} faults are counted by weekday. Do they fall equally on all seven days`, 7, 'One way of sorting, compared with proportions stated beforehand.', [1]],
      ], [text, ans, why, skip] = pick(r, S), rest = shuffle(r, range(8).filter((i) => i !== ans && !skip.includes(i))).slice(0, 3), opts = shuffle(r, [ans, ...rest]);
      return fixed(`${text}${/^(Mean|\d[\d,]* visitors)/.test(text) ? '. Which test fits best?' : '? Which test fits best?'}`, opts.map((i) => OP[i]), opts.indexOf(ans), [why, 'Ask what kind of outcome it is, how many groups there are, whether they are linked in pairs, and whether means and Normal shapes can be trusted.']);
    }],
  ] },
  { id: 'two-rates', name: 'Two rates: interval, p-value, decision', lesson: '10.4', rungs: [
    [1500, 110, (r) => {
      const n1 = int(r, 2, 40) * 100, n2 = int(r, 2, 40) * 100, a = int(r, 4, 70), b = a + pick(r, [-1, 1]) * int(r, 1, 9), x1 = (n1 * a) / 100, x2 = (n2 * b) / 100, se = Math.sqrt((a * (100 - a)) / n1 + (b * (100 - b)) / n2), lo = b - a - 1.96 * se, hi = b - a + 1.96 * se, [who, did] = pick(r, EVENTS);
      if (b < 2 || Math.min(x1, x2) < 10 || Math.min(Math.abs(lo), Math.abs(hi)) < 0.05) return null;
      return nums(`In group A, ${gb(x1)} of ${gb(n1)} ${who} ${did}. In group B, ${gb(x2)} of ${gb(n2)} ${did}. Find the 95% interval (± 1.96 standard errors) for the difference in rates, B minus A, in percentage points. Give 2 decimal places.`, [['Lower', lo, 0.021], ['Upper', hi, 0.021]], [
        `The rates are ${a}% and ${b}%, a difference of ${P(b - a)} point${Math.abs(b - a) === 1 ? '' : 's'}.`,
        `An interval lets each group keep its own rate: $\\sqrt{\\frac{${X(a / 100)} \\times ${X(1 - a / 100)}}{${n1}} + \\frac{${X(b / 100)} \\times ${X(1 - b / 100)}}{${n2}}} = ${X(se / 100, 5)}$, or ${P(se, 3)} points.`,
        `$${X(b - a)} \\pm 1.96 \\times ${X(se, 3)}$ is ${P(lo, 2)} to ${P(hi, 2)}. Zero is ${lo * hi > 0 ? 'outside, so the data do not fit equal rates' : 'inside, so equal rates are not ruled out'}.`,
      ]);
    }],
    [1600, 70, (r) => {
      const z = pick(r, [-1, 1]) * (int(r, 90, 330) / 100), L = pick(r, [1, 5, 10]), p = 2 * (1 - Phi(Math.abs(z))), [who, did] = pick(r, EVENTS), o = (x, rej) => `$p = ${X(x, 4)}$: ${rej ? 'the rates differ' : 'no difference shown'}`;
      if (Math.abs(p * 100 - L) < 0.15 * L || p < 0.0015) return null;
      const yes = 100 * p < L;
      return square(r, `Groups A and B are compared on the share of ${who} that ${did}. For B minus A, $z = ${X(z)}$, and $\\Phi(${X(Math.abs(z))}) = ${X(Phi(Math.abs(z)), 4)}$. What does the two-sided test say at the ${L}% level?`, o, [p, [p / 2, 1 - p / 2]], [yes, [!yes]], [
        `Beyond ${P(Math.abs(z))} lies $1 - ${X(Phi(Math.abs(z)), 4)} = ${X(p / 2, 4)}$. A gap as large in the other direction would be just as surprising, so double it: ${P(p, 4)}.`,
        `That is ${yes ? 'below' : 'above'} ${L / 100}, so equal rates are ${yes ? 'rejected' : 'not rejected'} at this level.`,
        yes ? `Group ${z > 0 ? 'B' : 'A'} has the higher rate. The sign of $z$ says which, the p-value does not.` : 'That does not show the rates to be equal. An interval would say how large a difference is still possible.',
      ]);
    }],
    [1750, 120, (r) => {
      const n1 = int(r, 4, 40) * 50, n2 = r() < 0.5 ? n1 : int(r, 4, 40) * 50, a = int(r, 5, 60) / 100, x1 = Math.round(n1 * a), z0 = 0.6 + 3.4 * r(), x2 = Math.round(n2 * (a + pick(r, [-1, 1]) * z0 * Math.sqrt(a * (1 - a) * (1 / n1 + 1 / n2)))), p = (x1 + x2) / (n1 + n2), se = Math.sqrt(p * (1 - p) * (1 / n1 + 1 / n2)), z = (x2 / n2 - x1 / n1) / se, A = Math.abs(z), CUT = [1.96, 2.576, 3.291], k = CUT.filter((c) => A > c).length, [who, did] = pick(r, EVENTS);
      if (x2 < 8 || x2 > n2 - 8 || CUT.some((c) => Math.abs(A - c) < 0.05)) return null;
      return fixed(`In group A, ${gb(x1)} of ${gb(n1)} ${who} ${did}. In group B, ${gb(x2)} of ${gb(n2)} ${did}. Test whether the rates are equal. Two-sided p-values: 5% at $z = 1.96$, 1% at 2.576, 0.1% at 3.291. Where does the p-value lie?`, ['Above 5%', 'Between 1% and 5%', 'Between 0.1% and 1%', 'Below 0.1%'], k, [
        `Under equal rates there is one rate, $${x1 + x2}/${n1 + n2} = ${X(p, 4)}$. Standard error: $\\sqrt{${X(p, 4)} \\times ${X(1 - p, 4)}\\left(\\frac{1}{${n1}} + \\frac{1}{${n2}}\\right)} = ${X(se, 5)}$.`,
        `$z = (${x2}/${n2} - ${x1}/${n1})/${X(se, 5)} \\approx ${X(z, 2)}$.`,
        k === 0 ? 'Short of 1.96 in size, so the test does not reject at 5%.' : `In size that is past ${CUT[k - 1]}${k < 3 ? ` but short of ${CUT[k]}` : ''}, so equal rates are rejected at ${['5%', '1%', '0.1%'][k - 1]}.`,
      ]);
    }],
  ] },
  { id: 'judging-f', name: 'Is F large enough?', lesson: '10.7', rungs: [
    [1450, 50, (r) => {
      const at = int(r, 0, 3), n = range(4, () => int(r, 8, 30)), sd = range(4, (i) => { const s = int(r, 4, i === at ? 7 : 15), v = range(3, () => Math.max(1, Math.round(s * (0.88 + 0.24 * r())))); if (i === at) v[int(r, 0, 2)] = s * int(r, 4, 5); return v; }), mean3 = range(4, (i) => { const m = int(r, 40, 90), w = i === at ? 4 : 30; return range(3, () => m + int(r, -w, w)); }), ratio = sd.map((v) => Math.max(...v) / Math.min(...v)), [, , what] = pick(r, GROUPS);
      if (ratio.some((x, i) => (i === at ? x < 3.5 : x > 1.5))) return null;
      return fixed(`Four studies each compare mean ${what} in three groups. In one of them the ordinary $F$ test should make way for Welch's version of the analysis of variance. Which?`, ['Study A', 'Study B', 'Study C', 'Study D'], at, [
        'The ordinary $F$ test pools all the groups into one estimate of the variance inside a group. That needs similar spreads.',
        `In study ${L3[at]} the SDs are ${list(sd[at])}. One figure cannot stand for all three. Welch's version lets each group keep its own.`,
        'Means that differ widely are no objection. They are what the test looks for.',
      ], table(['Study', 'Values per group', 'Means', 'SDs'], range(4, (i) => [L3[i], n[i], list(mean3[i]), list(sd[i])])));
    }],
    [1550, 80, (r) => {
      const k = int(r, 3, 6), N = k * int(r, 4, 10), c = fCut(k - 1, N - k), rej = r() < 0.5, F = round(rej ? c * (1.12 + r()) : c * (0.35 + 0.53 * r()), 2), sw = fCut(N - k, k - 1), mo = fCut(k, N - 1), [gs, , what] = pick(r, GROUPS), o = ([a, b, x], y) => `${y ? 'Reject' : 'Do not reject'}: the 95% point is ${P(x)}, on ${a} and ${b}`;
      return square(r, `${k} ${gs} are compared on ${what}, with ${N} values in all, and $F = ${X(F)}$. The table gives 95% points of the $F$ distribution. What does the test of equal means say at the 5% level?`, o, [[k - 1, N - k, c], [[N - k, k - 1, sw], [k, N - 1, mo]]], [rej, [!rej]], [
        `Degrees of freedom: ${k - 1} on top, for ${k} means, and $${N} - ${k} = ${N - k}$ below. The order matters.`,
        `${P(F)} is ${rej ? 'past' : 'short of'} ${P(c)}, so equal means are ${rej ? 'rejected' : 'not rejected'}.`,
        rej ? 'It says that some mean stands apart, not which one.' : `Values above 1 are common by chance alone. ${P(F)} is not unusual enough.`,
      ], table(['Top, bottom', '95% point'], shuffle(r, [[k - 1, N - k, c], [N - k, k - 1, sw], [k, N - 1, mo]]).map(([a, b, x]) => [`${a}, ${b}`, x])));
    }],
    [1700, 70, (r) => {
      const kind = int(r, 0, 2), s = int(r, 3, 12), f = int(r, 4, 6), few = int(r, 5, 8), many = few * int(r, 5, 8), j = () => int(r, 0, 2), n = kind === 0 ? [few, many + j(), many + j()] : [many, few + j(), few + j()], sd = kind === 2 ? [s, s, s] : [s * f, s, s], ix = shuffle(r, [0, 1, 2]), [gs, , what, unit] = pick(r, GROUPS);
      return fixed(`Three ${gs} in truth have equal mean ${what}. The table gives the true SDs (${unit}). How often will the ordinary $F$ test at the 5% level raise a false alarm?`, ['More often than 5%', 'Less often than 5%', 'About 5% of the time'], kind, [
        kind === 2 ? 'The spreads are equal, which is what the test assumes. Unequal group sizes do no harm by themselves.' : 'The test pools the variances, and large groups count for most in the pooled figure.',
        kind === 0 ? 'The noisy group is small, so the pooled variance is far too low for it. Its mean strays widely, and the test takes that for a real difference.' : kind === 1 ? 'The noisy group is the large one, so the pooled variance is far too high for the small groups. The test becomes timid, and will miss real differences too.' : `The pooled figure, ${s}, is right for every group.`,
        kind === 2 ? "Welch's analysis of variance would do just as well here, with slightly less power." : "Welch's analysis of variance lets each group keep its own variance, and so avoids the problem. A test on ranks does not: unequal spreads upset it too.",
      ], table(['Group', 'Values', 'SD'], ix.map((i, a) => [L3[a], n[i], sd[i]])));
    }],
    [1800, 130, (r) => {
      const k = int(r, 3, 4), n = int(r, 5, 12), base = int(r, 30, 80), w = int(r, 2, 6), m = range(k, () => base + int(r, -w, w)), s = int(r, 4, 9), sd = range(k, () => s + int(r, -1, 1)), g = mean(m), msb = (n * sum(m.map((x) => (x - g) ** 2))) / (k - 1), msw = mean(sd.map((x) => x * x)), F = msb / msw, c = fCut(k - 1, k * n - k), [gs, , what, unit] = pick(r, GROUPS), o = (x, y) => `$F = ${X(x, 2)}$: ${y ? 'reject equal means' : 'do not reject'}`;
      if (F < 0.2 || Math.abs(F / c - 1) < 0.12) return null;
      return square(r, `${k} ${gs}, ${n} values of ${what} (${unit}) each. The 95% point of $F$ on ${k - 1} and ${k * n - k} degrees of freedom is ${P(c)}. Test equal means at the 5% level.`, o, [F, [F / n, msb / mean(sd), (F * (k - 1)) / k]], [F > c, [!(F > c)]], [
        `Between: the variance of the ${k} means is ${P(msb / n, 3)}. Times ${n} values each: ${P(msb, 2)}.`,
        `Within: the average of the squared SDs, ${P(msw, 2)}. So $F = ${X(F, 2)}$.`,
        `${F > c ? 'Past' : 'Short of'} ${P(c)}. ${F > c ? 'The means differ by more than the scatter inside the groups explains.' : 'Means this far apart arise often enough from scatter alone.'}`,
      ], table(['Group', 'Mean', 'SD'], m.map((x, i) => [L3[i], x, sd[i]])));
    }],
  ] },
  { id: 'judging-u', name: 'Judging a count of wins', lesson: '10.16', rungs: [
    [1600, 100, (r) => {
      const a = int(r, 5, 25), b = int(r, 5, 25), M = (a * b) / 2, S = Math.sqrt((a * b * (a + b + 1)) / 12), u = Math.round(M + (6 * r() - 3) * S), z = (u - M) / S, [what] = pick(r, WHAT);
      if (Math.abs(z) < 0.3 || u < 0 || u > a * b) return null;
      return nums(`${cap2(what)} is measured ${a} times in group A and ${b} times in group B, with no ties. The A value is larger in $U = ${u}$ of the ${a * b} pairs. If the groups are alike, $U$ has variance $n_A n_B (n_A + n_B + 1)/12$. Find its mean, its SD and the $z$ value of this result (2 decimal places).`, [['Mean', M], ['SD', S, 0.011], ['z', z, 0.011]], [
        `If the groups are alike, A wins each pair with probability a half: $${a * b}/2 = ${X(M)}$ on average.`,
        `SD: $\\sqrt{${a} \\times ${b} \\times ${a + b + 1}/12} = ${X(S, 3)}$. The pairs share values, so they are not independent, and this is more than a coin tossed ${a * b} times would give.`,
        `$z = (${u} - ${X(M)})/${X(S, 3)} = ${X(z, 2)}$. ${Math.abs(z) > 1.96 ? 'Past 1.96 in size: significant at 5%.' : 'Within 1.96 of zero: not significant at 5%.'}`,
      ]);
    }],
    [1700, 80, (r) => {
      const m = int(r, 30, 80), mk = (n, dn, up) => { const h = n % 2 ? 0 : int(r, 1, 4), side = Math.floor((n - 1) / 2); return asc([...sample(r, range(dn, (i) => m - h - 1 - i), side), ...(h ? [m - h, m + h] : [m]), ...sample(r, range(up, (i) => m + h + 1 + i), side)]); }, [na, nb] = pick(r, [[4, 4], [4, 5], [5, 4], [4, 6], [6, 4], [5, 6], [6, 5]]), flip = r() < 0.5, x = mk(na, flip ? 25 : 5, flip ? 5 : 25), y = mk(nb, flip ? 5 : 25, flip ? 25 : 5), u = uOf(x, y), T = na * nb, [what, unit] = pick(r, WHAT);
      if (!distinct([...x, ...y]) || Math.abs(u - T / 2) < 1.5) return null;
      return square(r, `${cap2(what)} (${unit}). A: ${list(x)}. B: ${list(y)}. Both medians are ${m}. In how many of the ${T} pairs is the A value larger, and what does that show about the Mann-Whitney test?`, (k, s) => `${P(k)}: ${s}`, [u, [T - u, T / 2]], ['it is not a test of equal medians', ['it is a test of equal medians']], [
        `B values below each A value: ${x.map((v) => y.filter((t) => t < v).length).join(', ')}. Together ${u}, not half of ${T}.`,
        'The test asks whether a random A value beats a random B value half the time. Two groups with the same middle can still fail that, if their shapes differ.',
        'Only when both groups have the same shape, one perhaps shifted, does it become a comparison of medians.',
      ]);
    }],
    [1850, 120, (r) => {
      const a = int(r, 8, 30), b = int(r, 8, 30), M = (a * b) / 2, S = Math.sqrt((a * b * (a + b + 1)) / 12), e = M - 1.96 * S, [what, unit] = pick(r, WHAT), f = e - Math.floor(e);
      if (f < 0.04 || f > 0.96) return null;
      return num(`${cap2(what)} (${unit}) is compared by the Mann-Whitney test, with ${a} values in group A and ${b} in group B. Use the Normal approximation, with variance $n_A n_B(n_A + n_B + 1)/12$ and no continuity correction. A wins few pairs. What is the largest number of wins that is still significant, $z \\le -1.96$?`, Math.floor(e), [
        `Mean $${a} \\times ${b}/2 = ${X(M)}$, SD $\\sqrt{${a} \\times ${b} \\times ${a + b + 1}/12} = ${X(S, 3)}$.`,
        `$${X(M)} - 1.96 \\times ${X(S, 3)} = ${X(e, 2)}$. A count of wins is a whole number, so at most ${Math.floor(e)}.`,
        `That is ${pct(Math.floor(e) / (a * b), 0)} of the ${a * b} pairs. With more data the line moves closer to a half.`,
      ]);
    }],
  ] },
  { id: 'kruskal-wallis', name: 'The Kruskal-Wallis test', lesson: '10.15', rungs: [
    [1700, 120, (r) => {
      const k = int(r, 3, 4), n = range(k, () => int(r, 4, 8)), N = sum(n), mid = (N + 1) / 2, ord = shuffle(r, n.flatMap((c, i) => Array(c).fill(i))).map((g, i) => [g, i + (r() < 0.6 ? g * 3 : 0)]).sort((x, y) => x[1] - y[1]).map((x) => x[0]), R = range(k, (i) => sum(ord.map((g, j) => (g === i ? j + 1 : 0)))), q = sum(R.map((v, i) => n[i] * (v / n[i] - mid) ** 2)), H = (12 * q) / (N * (N + 1)), [gs, , what] = pick(r, GROUPS);
      if (H < 0.5) return null;
      return nums(`All ${N} values of ${what} from ${k} ${gs} are ranked together. The Kruskal-Wallis statistic is $H = \\frac{12}{N(N+1)}\\sum n_i(\\bar R_i - \\frac{N+1}{2})^2$, where $\\bar R_i$ is the average rank in group $i$. Find $H$ (2 decimal places) and its degrees of freedom.`, [['H', H, 0.021 + 0.004 * H], ['Degrees of freedom', k - 1]], [
        `Average ranks: ${R.map((v, i) => P(v / n[i], 3)).join(', ')}. The overall average is $(${N} + 1)/2 = ${X(mid)}$.`,
        `Sum of size times squared distance: ${P(q, 2)}. Times $12/(${N} \\times ${N + 1})$: ${P(H, 2)}.`,
        `Compare it with chi-squared on ${k - 1} degrees of freedom, one less than the number of groups. The 5% cut-off is ${P(CRIT[k - 1])}, so this is ${H > CRIT[k - 1] ? 'significant' : 'not significant'}.`,
      ], table(['Group', 'Size', 'Rank sum'], n.map((c, i) => [L3[i], c, R[i]])));
    }],
    [1900, 170, (r) => {
      const n = [4, 4, 4], sh = pick(r, [0, 6, 12, 20]), g = n.map((c, i) => range(c, () => int(r, 10, 50) + i * sh)), all = g.flat(); if (!distinct(all)) return null;
      const s = asc(all), R = shuffle(r, g).map((v) => ({ v, t: sum(v.map((x) => s.indexOf(x) + 1)) })), H = (12 * sum(R.map((x) => 4 * (x.t / 4 - 6.5) ** 2))) / (12 * 13), c = 5.99, [gs, , what, unit] = pick(r, GROUPS), o = (h, y) => `$H = ${X(h, 2)}$: ${y ? 'the groups differ' : 'no difference shown'}`;
      if (Math.abs(H - c) < 0.35 || H < 0.3) return null;
      return square(r, `${cap2(what)} (${unit}) under three ${gs}. A: ${list(R[0].v)}. B: ${list(R[1].v)}. C: ${list(R[2].v)}. The rank sums are ${R.map((x) => x.t).join(', ')}. Compute $H = \\frac{12}{N(N+1)}\\sum n_i(\\bar R_i - \\frac{N+1}{2})^2$ and judge it against 5.99, the 5% point of chi-squared on 2 degrees of freedom.`, o, [H, [H / 4, H * 1.5, H / 2]], [H > c, [!(H > c)]], [
        `Rank sums: ${R.map((x, i) => `${L3[i]}: ${x.t}`).join(', ')}. They add to 78, as the ranks 1 to 12 must.`,
        `Average ranks ${R.map((x) => P(x.t / 4, 2)).join(', ')} against 6.5. $H = \\frac{12}{12 \\times 13} \\times ${X(sum(R.map((x) => 4 * (x.t / 4 - 6.5) ** 2)), 2)} = ${X(H, 2)}$.`,
        `That is ${H > c ? 'past' : 'short of'} 5.99. With groups as small as this the chi-squared cut-off is only a rough guide.`,
      ]);
    }],
    [1950, 210, (r) => {
      const n = [4, 4, 4], sh = pick(r, [0, 6, 12, 20]), g = n.map((c, i) => range(c, () => int(r, 10, 50) + i * sh)), all = g.flat(), tied = all.length - new Set(all).size; if (!tied || tied > 2) return null;
      const s = asc(all), rk = (x) => (s.indexOf(x) + s.lastIndexOf(x)) / 2 + 1, R = shuffle(r, g).map((v) => ({ v, t: sum(v.map(rk)) })), H = (12 * sum(R.map((x) => 4 * (x.t / 4 - 6.5) ** 2))) / (12 * 13), twice = [...new Set(s.filter((x) => s.indexOf(x) !== s.lastIndexOf(x)))], [gs, , what, unit] = pick(r, GROUPS), o = (h, y) => `$H = ${X(h, 2)}$: ${y ? 'the groups differ' : 'no difference shown'}`;
      if (Math.abs(H - 5.99) < 0.35 || H < 0.3 || !twice.some((x) => g.filter((v) => v.includes(x)).length > 1)) return null;
      return square(r, `${cap2(what)} (${unit}) under three ${gs}. A: ${list(R[0].v)}. B: ${list(R[1].v)}. C: ${list(R[2].v)}. Rank all 12 together and compute $H = \\frac{12}{N(N+1)}\\sum n_i(\\bar R_i - \\frac{N+1}{2})^2$. Judge it against 5.99, the 5% point of chi-squared on 2 degrees of freedom.`, o, [H, [H / 4, H * 1.5, H / 2]], [H > 5.99, [!(H > 5.99)]], [
        `In order: ${list(s)}. They take the places 1 to 12, and equal values share the average of their places: ${twice.map((x) => `each ${x} gets ${P(rk(x))}`).join(', ')}.`,
        `Rank sums: ${R.map((x, i) => `${L3[i]}: ${x.t}`).join(', ')}. They add to 78, as the ranks 1 to 12 must. So the average ranks are ${R.map((x) => P(x.t / 4, 2)).join(', ')}, against 6.5.`,
        `$H = \\frac{12}{12 \\times 13} \\times ${X(sum(R.map((x) => 4 * (x.t / 4 - 6.5) ** 2)), 2)} = ${X(H, 2)}$, which is ${H > 5.99 ? 'past' : 'short of'} 5.99. A program would also correct for the ties, which raises $H$ a very little.`,
      ]);
    }],
  ] },
  { id: 'cuped-by-hand', name: 'Adjusting for the past by hand', lesson: '10.3', rungs: [
    [1450, 80, (r) => {
      const th = pick(r, [0.2, 0.25, 0.3, 0.4, 0.5, 0.6, 0.75, 0.8, 1.2, 1.5]), v = int(r, 2, 40) * 20, c = round(th * v, 4), m = int(r, 20, 90), x = m + pick(r, [-1, 1]) * int(r, 4, 18), y = int(r, 20, 120), [what, unit] = pick(r, SPENT);
      return nums(`Last month's ${what} $X$ has variance ${v} and mean ${m} ${unit}. Its covariance with this month's $Y$ is ${P(c)}. CUPED replaces $Y$ by $Y - \\theta(X - \\bar X)$ with $\\theta = \\mathrm{Cov}(X, Y)/\\mathrm{Var}(X)$. One person had $X = ${x}$ and $Y = ${y}$. Find $\\theta$ and the adjusted value.`, [['Theta', th, 0.0011], ['Adjusted value', y - th * (x - m), 0.011]], [
        `$\\theta = ${X(c)}/${v} = ${X(th)}$: each unit last month goes with ${P(th)} this month.`,
        `This person was ${Math.abs(x - m)} ${x > m ? 'above' : 'below'} average last month, so ${P(th * Math.abs(x - m))} ${x > m ? 'above' : 'below'} was to be expected now.`,
        `Take that away: $${y} - ${X(th)} \\times ${x > m ? x - m : `(${x - m})`} = ${X(y - th * (x - m))}$. What remains is the part last month could not have told us.`,
      ]);
    }],
    [1650, 80, (r) => {
      const th = pick(r, [0.2, 0.25, 0.3, 0.4, 0.5, 0.6, 0.75, 0.8]), xa = int(r, 200, 900) / 10, dx = pick(r, [-1, 1]) * int(r, 5, 40) / 10, ya = int(r, 200, 900) / 10, d = pick(r, [-1, 1]) * int(r, 3, 50) / 10, [u, v] = pick(r, ARMS), [what, unit] = pick(r, SPENT), adj = d - th * dx;
      if (Math.abs(adj) < 0.05) return null;
      return nums(`The table gives mean ${what} (${unit}) for people shown the ${u} and the ${v}. "Before" is the month before the split. The regression slope of after on before is ${th}. Find the plain effect of the ${v}, and the effect adjusted for the month before.`, [['Plain', d, 0.0051], ['Adjusted', adj, 0.0051]], [
        `Plain: $${X(ya + d)} - ${X(ya)} = ${X(d)}$.`,
        `The ${v} group was already ${P(Math.abs(dx))} ${dx > 0 ? 'higher' : 'lower'} before anything was changed. That was the luck of the split, and it carries over at ${th} per unit: ${P(th * dx)}.`,
        `Adjusted: $${X(d)} - ${dx < 0 ? `(${X(th * dx)})` : X(th * dx)} = ${X(adj)}$. On average over many splits both estimates are right, but the adjusted one strays less.`,
      ], table(['Group', 'Before', 'After'], [[cap2(u), xa, ya], [cap2(v), round(xa + dx, 1), round(ya + d, 1)]]));
    }],
  ] },
];
/** The 95% point of an F distribution, to 2 decimal places. */
function fCut(d1, d2) { let lo = 0, hi = 1000; for (let i = 0; i < 60; i++) { const m = (lo + hi) / 2; if (fCdf(m, d1, d2) < 0.95) lo = m; else hi = m; } return round(lo, 2); }
function cap2(s) { return s[0].toUpperCase() + s.slice(1); }
