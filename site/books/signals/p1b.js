// Signal processing, deeper pass. Part I continued: chapters 3 and 4.
import { C, PI, RAD, TAU, abs, atan2, cos, cx, dot, en, floor, fx, gcd, hypot, int, list, max, min, nonzero, num, nums, order, pick, piFrac, pk, range, round, sample, say, seq, shuffle, sin, slip, sqrt, stack, sum, terms, tick } from './lib.js';

// ================================================================ Chapter 3
const H4 = [[1, 1, 1, 1], [1, 1, -1, -1], [1, -1, -1, 1], [1, -1, 1, -1]], H4TEX = '$b_0 = \\tfrac12(1,1,1,1)$, $b_1 = \\tfrac12(1,1,-1,-1)$, $b_2 = \\tfrac12(1,-1,-1,1)$, $b_3 = \\tfrac12(1,-1,1,-1)$';
const fromCoefs = (c) => range(4, (n) => sum(c.map((v, k) => v * H4[k][n])) / 2), coefs = (x) => H4.map((h) => dot(x, h) / 2), sgn = (v) => (v < 0 ? `(${v})` : `${v}`);
const basis = [
  [1250, 50, (r) => {
    const [a, b] = sample(r, [0, 1, 2, 3], 2), k = pick(r, [-3, -2, 2, 3]), c = pick(r, [-3, -2, -1, 1, 2, 3]), E = int(r, 4, 12), y = list(r, 4, -2, 2); if (y.filter(Boolean).length < 2) return null;
    const none = (what) => `The all-zeros signal ${what}, and a vector space must contain it.`;
    const st = [
      [`$x[${a}] = 0$`, 1, `Adding or scaling such signals keeps sample ${a} at zero.`, ['zero', a]],
      ['the four samples add to 0', 1, 'The total of a sum is the sum of the totals, so it stays 0.', ['total', 0]],
      [`$x[${a}] = ${k}\\,x[${b}]$`, 1, 'If two signals obey this, so does their sum, and so does any multiple.', ['tied', a, b, k]],
      ['$x[n] = x[3 - n]$ for every $n$', 1, 'The sum of two symmetric signals is symmetric, and so is any multiple.', ['even']],
      [`$\\langle x, y\\rangle = 0$, where $y = ${seq(y)}$`, 1, 'The inner product is linear, so sums and multiples also give 0.', ['orth', y]],
      [`$x[${a}] = ${c}$`, 0, none(`has $x[${a}] = 0$`), ['fixed', a, c]],
      [`the four samples add to ${c}`, 0, none('adds to 0'), ['total', c]],
      [`$x[${a}] = x[${b}] ${c < 0 ? '-' : '+'} ${abs(c)}$`, 0, none('has every sample equal'), ['offset', a, b, c]],
      ['no sample is negative', 0, 'Multiplying such a signal by −1 can make its samples negative.', ['positive']],
      [`the energy is at most ${E}`, 0, 'Scaling a signal up takes its energy past any limit.', ['energy', E]],
      ['every sample is a whole number', 0, 'Half of such a signal can have samples that are not whole.', ['whole']],
      [`$x[${a}]\\,x[${b}] = 0$`, 0, `One signal may have only sample ${a} and another only sample ${b}. Their sum has both.`, ['either', a, b]],
    ];
    return tick(r, 'Take all real signals $x$ of four samples that obey one condition. They form a vector space if adding any two of them, or scaling any one by any real number, always gives another of them. For which conditions do they?', st, { head: 'Condition', word: 'a vector space', lead: ['Test it: adding two of the signals, or scaling one by any real number, must never lead outside the set'] });
  }, 'vector-space'],
  [1350, 70, (r) => {
    const c = list(r, 4, -6, 6); if (sum(c) % 2 || c.filter((v) => !v).length > 1) return null; const x = fromCoefs(c);
    return nums(`The four signals ${H4TEX} are orthonormal. Find the coefficients $c_k = \\langle x, b_k\\rangle$ of $x = ${seq(x)}$.`, c.map((v, k) => [`$c_${k}$`, v]),
      ['Each coefficient is one inner product: multiply sample by sample, add up, and halve', ...[0, 1].map((k) => `$c_${k} = \\tfrac12(${x.map((v, n) => `${n ? (H4[k][n] > 0 ? '+' : '-') : H4[k][n] < 0 ? '-' : ''} ${sgn(v)}`).join(' ').trim()}) = ${c[k]}$`), `In the same way $c_2 = ${c[2]}$ and $c_3 = ${c[3]}$`, `Check with energy: $${x.map((v) => `${v * v}`).join(' + ')} = ${en(x)}$ and $${c.map((v) => `${v * v}`).join(' + ')} = ${en(c)}$. A change to another orthonormal basis keeps the length`]);
  }, 'basis-analysis'],
  [1600, 70, (r) => {
    const c = list(r, 4, -7, 7), j = int(r, 0, 3); if (sum(c) % 2 || c.some((v) => !v)) return null; const x = fromCoefs(c);
    return nums(`The four signals ${H4TEX} are orthonormal. A signal has coefficients $(c_0, c_1, c_2, c_3) = ${seq(c)}$ on them. Find the sample $x[${j}]$ and the energy of $x$.`, [[`$x[${j}]$`, x[j]], ['Energy', en(c)]],
      [`Synthesis is a weighted sum of the basis signals. Sample ${j} of each is $\\pm\\tfrac12$: $x[${j}] = \\tfrac12(${c.map((v, k) => `${k ? (H4[k][j] > 0 ? '+' : '-') : ''} ${sgn(v)}`).join(' ').trim()}) = ${x[j]}$`, `The energy needs no samples at all. In an orthonormal basis it is the sum of the squared coefficients: $${c.map((v) => `${v * v}`).join(' + ')} = ${en(c)}$`, `The whole signal is $${seq(x)}$, with the same energy`]);
  }, 'basis-synthesis'],
  [1850, 110, (r) => {
    const c = list(r, 4, -7, 7), a = c.map(abs).sort((u, v) => u - v); if (sum(c) % 2 || new Set(a).size < 4 || !a[0]) return null; const x = fromCoefs(c), keep = a[2] ** 2 + a[3] ** 2;
    return nums(`The four signals ${H4TEX} are orthonormal. You may approximate $x = ${seq(x)}$ using any two of them. What is the smallest error energy $\\lVert x - \\hat x\\rVert^2$ you can reach, and how much energy does that $\\hat x$ hold?`, [['Smallest error energy', en(c) - keep], ['Energy of $\\hat x$', keep]],
      [`Find all four coefficients: $(c_0, c_1, c_2, c_3) = ${seq(c)}$`, 'For any chosen pair the best weights are the projection coefficients themselves, and the error is what the two dropped directions held', `So drop the two smallest in size, ${a[0]} and ${a[1]}: error energy $${a[0] ** 2} + ${a[1] ** 2} = ${en(c) - keep}$`, `The kept part holds $${a[2] ** 2} + ${a[3] ** 2} = ${keep}$, and the two add to $\\lVert x\\rVert^2 = ${en(x)}$ by Pythagoras`], { data: { x } });
  }, 'basis-best-two'],
];
const NORMED = [[[1, 1, 1, 1], 2], [[1, 2, 2, 4], 5], [[2, 4, 5, 6], 9], [[1, 1, 3, 5], 6], [[1, 3, 3, 9], 10], [[2, 2, 4, 5], 7], [[3, 4, 0, 0], 5], [[2, 3, 6, 0], 7], [[1, 4, 8, 0], 9], [[4, 4, 7, 0], 9], [[1, 2, 2, 0], 3], [[2, 4, 4, 0], 6], [[1, 1, 1, 1], 2], [[3, 3, 3, 3], 6], [[1, 5, 5, 7], 10], [[2, 2, 2, 2], 4]];
const angle = [
  [1350, 50, (r) => {
    const y = list(r, 8, -3, 3), e = list(r, 8, -2, 2), big1 = y.map((v, i) => 1.5 * v + e[i]), small = y.map((v) => 0.4 * v), neg = y.map((v) => -v), q = int(r, 0, 2), E = en(y);
    const cosv = (a) => dot(a, y) / sqrt(en(a) * E); if (E < 12 || cosv(big1) > 0.93 || cosv(big1) < 0.3 || dot(big1, y) < 1.2 * E) return null;
    const cand = shuffle(r, [['small', small], ['big', big1], ['neg', neg]]), right = [['small', 'makes the smallest angle with'], ['big', 'has the largest inner product with'], ['neg', 'has the most negative correlation with']][q], at = (k) => `Trace ${cand.findIndex((c) => c[0] === k) + 1}`;
    return pk(r, `Trace 4 is a live window of eight samples. Traces 1 to 3 are stored templates, drawn to the same scale. Which template ${right[1]} trace 4?`, at(right[0]), [...['small', 'big', 'neg'].filter((k) => k !== right[0]).map(at), 'They are all the same in that respect'],
      [`${at('small')} is trace 4 made smaller: same direction, so the angle is 0 and $\\cos\\theta = 1$. Size does not change an angle`, `${at('big')} is larger but its shape differs a little: $\\cos\\theta = ${fx(cosv(big1), 2)}$, yet its inner product with trace 4 is the largest because it is long`, `${at('neg')} is trace 4 upside down: $\\cos\\theta = -1$`, 'An inner product mixes size and shape. Dividing by both lengths leaves only the shape, which is what a template matcher should compare'], { show: stack([...cand.map((c) => ({ stems: c[1] })), { stems: y }], 0, 8, { same: true }), data: { q } });
  }, 'angle-templates'],
  [1400, 60, (r) => {
    const [[u, nu1], [v, nv]] = sample(r, NORMED, 2), mix = (a) => shuffle(r, a).map((t) => (r() < 0.4 ? -t : t)), x = mix(u), y = mix(v), d = dot(x, y), g = gcd(abs(d), nu1 * nv) || 1; if (!d || abs(d) === nu1 * nv) return null;
    return num(`Find $\\cos\\theta$ for the angle between the signals $x = ${seq(x)}$ and $y = ${seq(y)}$. Give a fraction, or a decimal to 2 places.`, d / (nu1 * nv), [`$\\langle x, y\\rangle = ${d}$`, `$\\lVert x\\rVert = \\sqrt{${en(x)}} = ${nu1}$ and $\\lVert y\\rVert = \\sqrt{${en(y)}} = ${nv}$`, `$\\cos\\theta = \\dfrac{${d}}{${nu1} \\times ${nv}} = ${d < 0 ? '-' : ''}\\dfrac{${abs(d) / g}}{${(nu1 * nv) / g}}$`, `${d > 0 ? 'Positive: the signals lean the same way' : 'Negative: when one is up the other tends to be down'}. This is the normalised correlation`], { near: 0.006 });
  }, 'angle-cos'],
  [1650, 80, (r) => {
    const a = int(r, -4, 4), b = 2 * nonzero(r, -4, 4), c = 2 * int(r, -3, 3), d = 2 * int(r, -3, 3), k = pick(r, [1, 2, 3]), m = k === 1 ? 2 : 1, w = (j) => (j === 1 ? '2\\pi t' : `${2 * j}\\pi t`); if (!a && !c && !d) return null;
    return nums(`On $0 \\le t \\le 1$ the inner product is $\\langle x, y\\rangle = \\int_0^1 x(t)\\,y(t)\\,dt$. Let $x(t) = ${terms([[a, ''], [b, `\\cos(${w(k)})`], [c, `\\cos(${w(m)})`], [d, `\\sin(${w(k)})`]])}$ and $g(t) = \\cos(${w(k)})$. Find $\\langle x, g\\rangle$, the best $\\alpha$ in $x \\approx \\alpha g$, and $\\lVert x\\rVert^2$.`, [['$\\langle x, g\\rangle$', b / 2], ['Best $\\alpha$', b], ['$\\lVert x\\rVert^2$', a * a + (b * b + c * c + d * d) / 2]],
      ['Over whole cycles, a constant and sinusoids of different frequencies are all orthogonal, and so are a sine and cosine of the same frequency. Only the matching term of $x$ survives', `$\\langle x, g\\rangle = ${b}\\int_0^1\\cos^2(${w(k)})\\,dt = ${b} \\times \\tfrac12 = ${b / 2}$`, `$g$ is not a unit vector: $\\lVert g\\rVert^2 = \\tfrac12$. So $\\alpha = \\langle x, g\\rangle / \\lVert g\\rVert^2 = ${b}$`, `By Pythagoras the energies add: $${a * a} + \\tfrac12(${b * b} + ${c * c} + ${d * d}) = ${a * a + (b * b + c * c + d * d) / 2}$`], { data: { a, b, c, d, k, m } });
  }, 'angle-continuous'],
  [1900, 100, (r) => {
    const x = list(r, 3, -4, 4), y = list(r, 3, -4, 4), A = dot(x, y), B = en(y), Cc = en(x); if (!A || B === Cc || B < 3 || Cc < 3 || A * A === B * Cc) return null;
    const q = (b2, b1, b0) => `${b2 === 1 ? '' : b2}t^2 ${b1 < 0 ? '-' : '+'} ${abs(b1) === 1 ? '' : abs(b1)}t + ${b0}`, l0 = 'For every real $t$, $\\lVert x - ty\\rVert^2 \\ge 0$, because it is a sum of squares';
    const tail = (b2, b1, b0, dir) => [`A quadratic in $t$ that is never negative ${dir === 'le' ? 'cannot have two different real roots, so its discriminant is at most zero' : 'has real roots, so its discriminant is at least zero'}: $${b1 * b1} - ${4 * b2 * b0} \\${dir} 0$`, `So $${b1 * b1} \\${dir} ${4 * b2 * b0}$, which says $\\langle x, y\\rangle^2 \\${dir} ${b1 * b1 === A * A ? '4' : ''}\\lVert x\\rVert^2\\lVert y\\rVert^2$`];
    const good = [l0, `Expanding the inner product, $\\lVert x - ty\\rVert^2 = ${q(B, -2 * A, Cc)}$`, ...tail(B, -2 * A, Cc, 'le')];
    const slips = [
      { at: 1, lines: [`Expanding the inner product, $\\lVert x - ty\\rVert^2 = ${q(B, -A, Cc)}$`, ...tail(B, -A, Cc, 'le')], why: 'The cross term appears twice, once from each slot of the inner product: the middle coefficient is $-2\\langle x, y\\rangle$.', fix: good[1], q: [B, -A, Cc], dir: 'le' },
      { at: 2, lines: tail(B, -2 * A, Cc, 'ge'), why: 'A quadratic that never goes below zero touches the axis at most once. That needs a discriminant of zero or less, not zero or more.', fix: good[2], q: [B, -2 * A, Cc], dir: 'ge' },
      { at: 1, lines: [`Expanding the inner product, $\\lVert x - ty\\rVert^2 = ${q(Cc, -2 * A, B)}$`, ...tail(Cc, -2 * A, B, 'le')], why: `The $t^2$ comes from $\\lVert ty\\rVert^2$, so its coefficient is $\\lVert y\\rVert^2 = ${B}$, and the constant is $\\lVert x\\rVert^2 = ${Cc}$.`, fix: good[1], q: [Cc, -2 * A, B], dir: 'le' },
    ];
    if (A ** 4 > B * Cc) slips.push({ at: 3, lines: [`So $${4 * A * A} \\le ${4 * B * Cc}$, which says $\\langle x, y\\rangle^2 \\le \\lVert x\\rVert\\lVert y\\rVert$`], why: 'The last step loses two squares. The right side is four times a product of squared lengths, not of lengths.', fix: good[3], q: [B, -2 * A, Cc], dir: 'le' });
    const s = slip(r, `The lines below compare $\\langle x, y\\rangle^2$ with $\\lVert x\\rVert^2\\lVert y\\rVert^2$ for $x = ${seq(x)}$ and $y = ${seq(y)}$.`, good, slips, { spare: ['A sum of squares can be negative when the signals point in opposite directions.'] }); if (!s) return null;
    const u = s.data.bad < 0 ? { q: [B, -2 * A, Cc], dir: 'le' } : slips[s.data.slip]; s.data = { ...s.data, x, y, q: u.q, dir: u.dir }; return s;
  }, 'cauchy-flaw'],
  [1300, 55, (r) => {
    const x = list(r, 4, -4, 4), orth = r() < 0.45, sc = pick(r, [1, 1, 2]), y = orth ? [x[1], -x[0], x[3], -x[2]].map((v) => v * sc + 0) : list(r, 4, -4, 4), d = dot(x, y), D = en(x.map((v, i) => v - y[i])), lie = r() < 0.5, m = sum(x) / 4; if (en(x) < 6 || en(y) < 6 || (!orth && !d)) return null;
    const st = [
      [`$\\langle x, y\\rangle = ${seq(x.map((v, i) => v * y[i]))}$`, 0, 'An inner product is one number: multiply sample by sample, then add up.', ['f']],
      [`$\\langle x, y\\rangle = ${lie ? d + pick(r, [-2, -1, 1, 2]) : d}$`, !lie, `The products are $${seq(x.map((v, i) => v * y[i]))}$, which add to ${d}.`, ['dot', lie ? null : d]],
      ['$x$ and $y$ are orthogonal', d === 0, `$\\langle x, y\\rangle = ${d}$.`, ['orth']],
      ['$\\lVert x + y\\rVert^2 = \\lVert x\\rVert^2 + \\lVert y\\rVert^2$', d === 0, `The two sides differ by $2\\langle x, y\\rangle = ${2 * d}$.`, ['pyth']],
      ['The angle between $x$ and $y$ is more than a right angle', d < 0, `$\\cos\\theta$ has the sign of $\\langle x, y\\rangle = ${d}$.`, ['obtuse']],
      [`The distance between $x$ and $y$ is $\\sqrt{${lie ? D + 2 : D}}$`, !lie, `The differences are $${seq(x.map((v, i) => v - y[i]))}$, with squares adding to ${D}.`, ['dist', lie ? D + 2 : D]],
      ['Doubling $x$ doubles $\\langle x, y\\rangle$', 1, 'The inner product is linear in its first slot.', ['t']],
      ['Doubling $x$ changes the angle between $x$ and $y$', 0, 'Both $\\langle x, y\\rangle$ and $\\lVert x\\rVert$ double, so $\\cos\\theta$ is unchanged.', ['f']],
      ['$x$ and $-x$ are uncorrelated', 0, 'Their inner product is $-\\lVert x\\rVert^2$: they are as anti-correlated as two signals can be.', ['f']],
      [`The best constant approximation of $x$ is ${fx(lie ? m + 1 : m)} at every sample`, !lie, `Projecting onto the constant direction gives the mean, ${fx(m)}.`, ['mean', lie ? m + 1 : m]],
      ['$\\langle x, y\\rangle^2$ is larger than $\\lVert x\\rVert^2\\lVert y\\rVert^2$', 0, `${d * d} against ${en(x) * en(y)}: the Cauchy-Schwarz inequality forbids it for any pair of signals.`, ['cs']],
    ];
    return tick(r, `Let $x = ${seq(x)}$ and $y = ${seq(y)}$. Which statements are true?`, st, { data: { x, y } });
  }, 'inner-traps'],
];
const roots = [
  [1500, 70, (r) => {
    const M = pick(r, [3, 4, 6, 8, 12]), c = pick(r, range(M - 1, (i) => i + 1).filter((v) => gcd(v, M) === 1)), rem = int(r, 1, M - 1), N = M * int(r, 1, 60) + rem, pts = range(rem, (n) => C.polar(1, (TAU * c * n) / M)), s = pts.reduce(C.add, [0, 0]);
    return nums(`Let $x[n] = e^{j${piFrac(2 * c, M)}n}$. Find $\\sum_{n=0}^{${N - 1}} x[n]$, the sum of its first ${N} samples. Give each part to 2 decimal places.`, [['Real part', round(s[0], 4), 0.006], ['Imaginary part', round(s[1], 4), 0.006]],
      [`The samples repeat every ${M}, and one full set of ${M} is ${M} points spaced evenly round the unit circle, which sum to zero`, `$${N} = ${floor(N / M)} \\times ${M} + ${rem}$, so only the last ${rem} ${rem === 1 ? 'sample is' : 'samples are'} left: the same as the first ${rem}`, `Those are at angles ${range(rem, (n) => `${round((360 * c * n) / M) % 360}°`).join(', ')}: they add to $${cx(round(s[0], 2), round(s[1], 2))}$`, 'Whole cycles cancel exactly. A part cycle does not, which is where spectral leakage comes from later'], { data: { M, c, N } });
  }, 'roots-partial'],
  [1750, 80, (r) => {
    const N = int(r, 5, 40), k = int(r, 0, N - 1), m = int(r, 0, N - 1), d = k - m; if (!d) return null;
    return order(`For $N = ${N}$, the signals $e_{${k}}[n] = e^{j2\\pi\\cdot ${k}n/${N}}$ and $e_{${m}}[n] = e^{j2\\pi\\cdot ${m}n/${N}}$ are orthogonal.`,
      [`The inner product conjugates its second signal, so $\\langle e_{${k}}, e_{${m}}\\rangle = \\sum_{n=0}^{${N - 1}} e^{j2\\pi(${k} - ${m})n/${N}} = \\sum_{n=0}^{${N - 1}} r^n$, where $r = e^{j2\\pi\\cdot(${d})/${N}}$`, `$${d}$ is not a multiple of ${N}, so $r \\ne 1$`, `Because $r \\ne 1$, the geometric series has the closed form $\\dfrac{r^{${N}} - 1}{r - 1}$`, `In that fraction $r^{${N}} = e^{j2\\pi\\cdot(${d})} = 1$, a whole number of turns`, 'The top is zero and the bottom is not, so the inner product is 0'],
      ['Conjugating the second signal turns the product into a single exponential that steps round the circle', `Its ${N} values are spread evenly round the circle, and the geometric series shows that they cancel`, 'Different frequencies cancel; only a matching frequency, where every term is 1, adds up'], { data: { N, k, m } });
  }, 'roots-proof'],
  [1800, 90, (r) => {
    const N = 2 * int(r, 4, 12), h = N / 2, k = int(r, 1, h - 1), one = () => { const t = int(r, 0, 5), a = [k, k, k, h, 0, int(r, 1, N - 1)][t], b = [k, N - k, int(r, 1, N - 1), h, 0, int(r, 1, N - 1)][t], f = pick(r, ['cc', 'cc', 'ss', 'ss', 'cs']); return [f, a, b]; };
    const three = [one(), one(), one()], val = ([f, a, b]) => round(sum(range(N, (n) => (f[0] === 'c' ? cos : sin)((TAU * a * n) / N) * (f[1] === 'c' ? cos : sin)((TAU * b * n) / N))), 6), name = ([f, a, b]) => `$\\langle ${f[0]}_{${a}}, ${f[1]}_{${b}}\\rangle$`;
    if (new Set(three.map(name)).size < 3 || three.every((t) => !val(t)) || three.filter((t) => t[0] === 'cs').length > 1) return null;
    const why = ([f, a, b]) => { const v = val([f, a, b]); return `${name([f, a, b])} = ${v}: ${f === 'cs' ? 'a cosine and a sine of whole cycles are always orthogonal' : v === 0 ? (f === 'ss' && (a % h === 0 || b % h === 0) ? `$s_{${a % h === 0 ? a : b}}$ is zero at every sample` : 'different frequencies cancel') : abs(v) === N ? `$c_{${a}}$ is $\\pm1$ at every sample, so its energy is all ${N}` : a === b ? `the squares average $\\tfrac12$ over whole cycles, giving $\\tfrac{${N}}{2}$` : `index ${b} is ${N} − ${N - b}, so the samples of the second match those of index ${N - b}${f === 'ss' ? ' with the sign flipped' : ''}`}`; };
    return nums(`For $N = ${N}$ and $n = 0$ to $${N - 1}$, let $c_k[n] = \\cos(2\\pi kn/${N})$ and $s_k[n] = \\sin(2\\pi kn/${N})$. Find these three inner products.`, three.map((t) => [name(t), val(t)]), [...three.map(why), `Only ${N} of these sinusoids are independent: indices above ${h} repeat lower ones, and $s_0$ and $s_{${h}}$ vanish`], { data: { N, three } });
  }, 'roots-real-basis'],
];

// ================================================================ Chapter 4
const sinusoid = [
  [1200, 60, (r) => {
    const A = pick(r, [0.5, 1, 1.5, 2, 2.5, 3, 4, 5, 6, 8]), T = pick(r, [0.2, 0.4, 0.5, 1, 2, 4, 5, 10]), ph = pick(r, [0, 90, -90, 180]), c = int(r, -2, 2) * (A >= 4 ? 2 : 1), f = 1 / T;
    return nums('The plot shows $x(t) = c + A\\cos(2\\pi f t + \\phi)$ with $A > 0$, against $t$ in seconds. Find the four numbers. Give $\\phi$ in degrees, from $-90$ to $180$.', [['$c$', c], ['$A$', A], ['$f$, Hz', f], ['$\\phi$, degrees', ph]],
      [`The curve swings between ${fx(c - A)} and ${fx(c + A)}: the centre is $c = ${c}$ and the reach is $A = ${A}$`, `One full cycle takes ${T} s, so $f = 1/${T} = ${fx(f)}$ Hz`, `At $t = 0$ the wave is ${ph === 0 ? 'at its top: $\\phi = 0$' : ph === 180 ? 'at its bottom: half a cycle from a cosine, $\\phi = 180^\\circ$' : ph === 90 ? 'at its centre and heading down. Its top came a quarter of a cycle before $t = 0$, so it is ahead: $\\phi = +90^\\circ$' : 'at its centre and heading up. Its top comes a quarter of a cycle after $t = 0$, so it is behind: $\\phi = -90^\\circ$'}`, 'A positive phase slides the wave earlier in time'], { show: { plot: { x: [0, round(2.5 * T, 3)], y: [c - A - (A >= 4 ? 2 : 1), c + A + (A >= 4 ? 2 : 1)], curves: [range(151, (i) => { const t = (2.5 * T * i) / 150; return [round(t, 5), round(c + A * cos(TAU * f * t + ph * RAD), 4)]; })] } } });
  }, 'sinusoid-plot'],
  [1400, 75, (r) => {
    const k = pick(r, [20, 40, 50, 100, 200, 250, 400, 500, 1000]), [pn, pd] = pick(r, [[-1, 2], [-1, 4], [-3, 4], [1, 4], [1, 2], [3, 4], [-1, 3], [1, 3]]), A = int(r, 2, 9), fs = k * pick(r, [4, 5, 8, 10]), peak = (1000 * (pn < 0 ? -pn / pd : 2 - pn / pd)) / k;
    return nums(`Let $x(t) = ${A}\\cos\\left(${k}\\pi t ${pn < 0 ? '-' : '+'} ${piFrac(abs(pn), pd)}\\right)$ with $t$ in seconds. It is sampled at ${say(fs)} Hz, and each sample advances the angle by $\\hat\\omega$ radians. Find its frequency, its period, the time of its first peak at or after $t = 0$, and $\\hat\\omega/\\pi$. Give decimals to 3 places.`, [['Frequency, Hz', k / 2], ['Period, ms', 2000 / k], ['First peak, ms', peak, 0.006], ['$\\hat\\omega/\\pi$', k / fs]],
      [`The number beside $t$ is $\\omega = ${k}\\pi$ rad/s, not hertz: $f = \\omega/2\\pi = ${k / 2}$ Hz and $T = 1/f = ${fx(2000 / k)}$ ms`, `A peak is where the argument is a multiple of $2\\pi$. The first one at or after $t = 0$ needs $${k}\\pi t = ${piFrac(pn < 0 ? -pn : 2 * pd - pn, pd)}$, so $t = ${fx(peak, 3)}$ ms`, `${pn < 0 ? 'A negative phase delays the wave' : 'A positive phase moves the wave earlier, so the peak just before $t = 0$ is missed and the next comes late in the cycle'}`, `Each sample advances the angle by $\\hat\\omega = \\omega/f_s = ${k}\\pi/${fs}$, so $\\hat\\omega/\\pi = ${fx(k / fs)}$`], { data: { k, ph: (PI * pn) / pd, A, fs } });
  }, 'sinusoid-units'],
];
const TRI60 = [[3, 5, 7], [7, 8, 13], [5, 16, 19], [11, 24, 31], [13, 35, 43]], TRI120 = [[3, 8, 7], [5, 8, 7], [7, 15, 13], [8, 15, 13], [5, 21, 19], [16, 21, 19]], TRI90 = [[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25], [20, 21, 29], [9, 40, 41]];
const phasorMore = [
  [1600, 80, (r) => {
    const [fam, deg] = pick(r, [[TRI60, 60], [TRI120, 120], [TRI90, 90]]), [a, b, R] = pick(r, fam), s = int(r, 1, 12), [A, B] = r() < 0.5 ? [a * s, b * s] : [b * s, a * s], f = pick(r, [50, 60, 100, 120, 250, 400, 440, 1000, 2000, 5000]);
    return num(`Two ${f} Hz sinusoids with amplitudes ${A} and ${B} add up to a sinusoid of amplitude ${R * s}. What is the phase difference between them, in degrees from 0 to 180?`, deg,
      ['Add the phasors tip to tail. The two arrows and their sum make a triangle, and the angle between the arrows is the phase difference $\\Delta$', `$|X_1 + X_2|^2 = A^2 + B^2 + 2AB\\cos\\Delta$: $${(R * s) ** 2} = ${A * A} + ${B * B} + ${2 * A * B}\\cos\\Delta$`, `$\\cos\\Delta = \\dfrac{${(R * s) ** 2 - A * A - B * B}}{${2 * A * B}} = ${deg === 60 ? '\\tfrac12' : deg === 120 ? '-\\tfrac12' : '0'}$, so $\\Delta = ${deg}^\\circ$`, `${deg === 90 ? 'A quarter of a cycle apart, the arrows are at right angles and Pythagoras applies' : deg === 120 ? `More than a right angle apart, the sum (${R * s}) is shorter than Pythagoras would give` : `Less than a right angle apart, the sum (${R * s}) is longer than Pythagoras would give`}`], { unit: '°', data: { A, B, R: R * s } });
  }, 'phasor-back'],
];
const PY = [[3, 4, 5], [4, 3, 5], [5, 12, 13], [12, 5, 13], [8, 15, 17], [15, 8, 17]];
const euler = [
  [1350, 60, (r) => {
    const b = int(r, 1, 39), a = b + int(r, 1, 20), t = int(r, 0, 2), S = a + b, D = a - b, th = (k) => `${k === 1 ? '' : k}\\theta`, e = (k, s = '') => `e^{${s}j${th(k)}}`;
    const [claim, l1, l2, l3, l4] = [
      [`$\\cos ${th(a)}\\,\\cos ${th(b)} = \\tfrac12\\cos ${th(D)} + \\tfrac12\\cos ${th(S)}$`, `Write each cosine as two counter-rotating arrows: $\\cos ${th(a)} = \\tfrac12(${e(a)} + ${e(a, '-')})$ and $\\cos ${th(b)} = \\tfrac12(${e(b)} + ${e(b, '-')})$`, `Multiply out. Exponents add, giving $\\tfrac14\\big(${e(S)} + ${e(D)} + ${e(D, '-')} + ${e(S, '-')}\\big)$`, `Pair each arrow with its mirror image: $${e(S)} + ${e(S, '-')} = 2\\cos ${th(S)}$ and $${e(D)} + ${e(D, '-')} = 2\\cos ${th(D)}$`, `So the product is $\\tfrac14(2\\cos ${th(D)} + 2\\cos ${th(S)})$, which is the claim`],
      [`$\\sin ${th(a)}\\,\\sin ${th(b)} = \\tfrac12\\cos ${th(D)} - \\tfrac12\\cos ${th(S)}$`, `Write each sine as a difference of counter-rotating arrows: $\\sin ${th(a)} = \\tfrac{1}{2j}(${e(a)} - ${e(a, '-')})$ and $\\sin ${th(b)} = \\tfrac{1}{2j}(${e(b)} - ${e(b, '-')})$`, `Multiply out. Since $\\tfrac{1}{(2j)^2} = -\\tfrac14$, this is $-\\tfrac14\\big(${e(S)} - ${e(D)} - ${e(D, '-')} + ${e(S, '-')}\\big)$`, `Pair each arrow with its mirror image: $${e(S)} + ${e(S, '-')} = 2\\cos ${th(S)}$ and $${e(D)} + ${e(D, '-')} = 2\\cos ${th(D)}$`, `So the product is $-\\tfrac14(2\\cos ${th(S)} - 2\\cos ${th(D)})$, which is the claim`],
      [`$\\sin ${th(a)}\\,\\cos ${th(b)} = \\tfrac12\\sin ${th(S)} + \\tfrac12\\sin ${th(D)}$`, `Write both with counter-rotating arrows: $\\sin ${th(a)} = \\tfrac{1}{2j}(${e(a)} - ${e(a, '-')})$ and $\\cos ${th(b)} = \\tfrac12(${e(b)} + ${e(b, '-')})$`, `Multiply out. Exponents add, giving $\\tfrac{1}{4j}\\big(${e(S)} + ${e(D)} - ${e(D, '-')} - ${e(S, '-')}\\big)$`, `Pair each arrow with its mirror image: $${e(S)} - ${e(S, '-')} = 2j\\sin ${th(S)}$ and $${e(D)} - ${e(D, '-')} = 2j\\sin ${th(D)}$`, `So the product is $\\tfrac{1}{4j}(2j\\sin ${th(S)} + 2j\\sin ${th(D)})$, which is the claim`],
    ][t];
    return order(claim, [l1, l2, l3, l4], ['Euler’s formula turns every sinusoid into a pair of arrows turning opposite ways', 'Multiplying arrows adds their angles, so the product holds only the sum and difference frequencies', 'Mirror-image arrows recombine into real sinusoids. No trigonometric identity had to be remembered'], { data: { a, b, t } });
  }, 'euler-product'],
  [1750, 100, (r) => {
    const [p, q, h] = pick(r, PY), m = int(r, 1, 8), k = pick(r, [1, 2, 5, 10, 20, 25, 50, 100]), hp = r() < 0.5, sn = r() < 0.5, A = h * h * m, w = p * k, tauMs = 1000 / (q * k);
    // H = 1/(1 + ju) or ju/(1 + ju), u = p/q. Times A: low-pass A(q^2 - jpq)/h^2, high-pass A(p^2 + jpq)/h^2.
    const H = hp ? [m * p * p, m * p * q] : [m * q * q, -m * p * q], [P, Q] = sn ? [H[1], H[0]] : [H[0], -H[1]];
    return nums(`A circuit obeys $\\tau y'(t) + y(t) = ${hp ? "\\tau x'(t)" : 'x(t)'}$ with $\\tau = \\frac{1}{${q * k}}$ s. Its input is $x(t) = ${A}\\${sn ? 'sin' : 'cos'}(${w}t)$, $t$ in seconds. The steady output is $P\\cos(${w}t) + Q\\sin(${w}t)$. Find $P$, $Q$ and the output's amplitude.`, [['$P$', P], ['$Q$', Q], ['Amplitude', round(hypot(P, Q))]],
      [`For $e^{j\\omega t}$, differentiating is multiplying by $j\\omega$, so the equation becomes algebra: $H = \\dfrac{${hp ? 'j\\omega\\tau' : '1'}}{1 + j\\omega\\tau}$ with $\\omega\\tau = \\tfrac{${w}}{${q * k}} = \\tfrac{${p}}{${q}}$`, `$H = \\dfrac{${hp ? `j\\tfrac{${p}}{${q}}` : '1'}}{1 + j\\tfrac{${p}}{${q}}} = \\dfrac{${cx(hp ? p * p : q * q, hp ? p * q : -p * q)}}{${h * h}}$, so ${A} times it is $${cx(H[0], H[1])}$`, sn ? `The input is the imaginary part of $${A}e^{j${w}t}$, so the output is the imaginary part of $(${cx(H[0], H[1])})e^{j${w}t}$: $${terms([[H[1], `\\cos ${w}t`], [H[0], `\\sin ${w}t`]])}$` : `The output is the real part of $(${cx(H[0], H[1])})e^{j${w}t}$: $${terms([[H[0], `\\cos ${w}t`], [-H[1], `\\sin ${w}t`]])}$`, `Amplitude: $\\sqrt{${P * P} + ${Q * Q}} = ${round(hypot(P, Q))}$, which is ${A} times $|H| = ${fx(hypot(P, Q) / A, 4)}$`], { data: { tau: tauMs / 1000, w, A, hp, sn } });
  }, 'euler-ode'],
  [1850, 80, (r) => {
    const w = int(r, 2, 60), c = int(r, 2, 9), sym = pick(r, ['\\tau', 'd', 'T']), E = (s) => `e^{${s}}`;
    return order(`Any linear time-invariant system turns the input $${c}e^{j${w}t}$ into the same exponential times a constant.`,
      [`Call the response to $e^{j${w}t}$ by the name $y(t)$. Time-invariance says a delayed input gives the same output, delayed: $${E(`j${w}(t - ${sym})`)} \\to y(t - ${sym})$`, `That delayed input is the original times a constant: $${E(`j${w}(t - ${sym})`)} = ${E(`-j${w}${sym}`)}\\,${E(`j${w}t`)}$`, `Linearity lets the constant pass straight through, so the same delayed input also gives $${E(`-j${w}${sym}`)}\\,y(t)$`, `The two answers must agree: $y(t - ${sym}) = ${E(`-j${w}${sym}`)}\\,y(t)$ for every $t$ and every $${sym}$`, `Put $t = 0$ and $${sym} = -s$: $y(s) = y(0)\\,${E(`j${w}s`)}$, the input exponential times the constant $H = y(0)$`, `By linearity once more, $${c}e^{j${w}t}$ gives $${c}H\\,e^{j${w}t}$`],
      ['Time-invariance is used once, to say what a delayed input does', 'Linearity is used to pull the constant $e^{-j\\omega\\tau}$ out, because for an exponential a delay is only a constant factor', 'A function that every shift merely rescales must be that exponential. So exponentials are eigenfunctions and $H$ is the eigenvalue'], { data: { w, c } });
  }, 'eigen-proof'],
];
const GAINS = [0, 0.2, 0.25, 0.4, 0.5, 0.6, 0.75, 0.8, 1];
const eigen = [
  [1350, 60, (r) => {
    const step = pick(r, [5, 10, 20, 50, 100]), kind = int(r, 0, 2), g = sample(r, GAINS, 5).sort((a, b) => b - a), shape = kind === 0 ? [1, 1, ...g.slice(1)] : kind === 1 ? [...g.slice(1).reverse(), 1, 1] : [g[4], g[2], 1, 1, g[1], g[3]];
    const [i, j] = pick(r, [[1, 2], [1, 3], [1, 4], [2, 3]]), a = int(r, 1, 6) * 20, b = int(r, 1, 6) * 20; if (shape[i + j] === 0) return null;
    return nums(`The plot is the measured gain $|H|$ of a linear time-invariant system against frequency in Hz. Its input is $${a}\\cos(2\\pi\\cdot ${i * step}t) + ${b}\\cos(2\\pi\\cdot ${j * step}t)$. Find the amplitude of the output at ${i * step} Hz, at ${j * step} Hz, and at ${(i + j) * step} Hz.`, [[`At ${i * step} Hz`, a * shape[i]], [`At ${j * step} Hz`, b * shape[j]], [`At ${(i + j) * step} Hz`, 0]],
      [`Each sinusoid goes through on its own and is scaled by the gain at its own frequency: $${a} \\times ${shape[i]} = ${fx(a * shape[i])}$ and $${b} \\times ${shape[j]} = ${fx(b * shape[j])}$`, `Nothing comes out at ${(i + j) * step} Hz, whatever the gain there. A linear time-invariant system cannot create a frequency that was not in its input`, 'Sinusoids are eigenfunctions: the system can only stretch and delay each one'], { show: { plot: { x: [0, 5 * step], y: [0, 1.2], curves: [shape.map((v, n) => [n * step, v])], points: shape.map((v, n) => [n * step, v]) } }, data: { a, b, i, j, step } });
  }, 'eigen-gain-plot'],
  [1500, 80, (r) => {
    const sub = r() < 0.5, tau = pick(r, [1, 2, 2.5, 4, 5, 8, 10, 12.5, 20, 25, 40, 50, 0.5, 0.8, 1.25, 1.6]), nth = int(r, 1, 3), A = int(r, 2, 25), base = 1000 / tau, nulls = sub ? nth * base : ((2 * nth - 1) * base) / 2, [frac, gain, gt] = sub ? pick(r, [[1 / 6, 1, '2\\sin 30^\\circ = 1'], [1 / 2, 2, '2\\sin 90^\\circ = 2']]) : pick(r, [[1 / 3, 1, '2\\cos 60^\\circ = 1'], [1, 2, '2|\\cos 180^\\circ| = 2']]), f = frac * base;
    return nums(`A system gives $y(t) = x(t) ${sub ? '-' : '+'} x(t - \\tau)$ with $\\tau = ${tau}$ ms. Find the ${['', 'lowest', 'second lowest', 'third lowest'][nth]} frequency above zero that it removes completely, and the amplitude of the output when the input is $${A}\\cos(2\\pi\\cdot ${fx(f, 2)}\\,t)$.`, [['Removed frequency, Hz', nulls, 0.05], ['Output amplitude', A * gain, 0.03]],
      [`Feed in $e^{j\\omega t}$: the output is $(1 ${sub ? '-' : '+'} e^{-j\\omega\\tau})e^{j\\omega t}$, so $H(\\omega) = 1 ${sub ? '-' : '+'} e^{-j\\omega\\tau}$`, sub ? `It is zero when the delayed copy is back in step, $f\\tau$ a whole number: $f = ${fx(base, 2)}, ${fx(2 * base, 2)}, ${fx(3 * base, 2)}$ Hz and so on` : `It is zero when the delayed copy is exactly half a cycle late, $f\\tau = \\tfrac12, \\tfrac32, \\tfrac52$: $f = ${fx(base / 2, 2)}, ${fx(1.5 * base, 2)}, ${fx(2.5 * base, 2)}$ Hz and so on`, `In general $|H| = 2|\\${sub ? 'sin' : 'cos'}(\\pi f\\tau)|$. At ${fx(f, 2)} Hz, $f\\tau = ${fx(frac, 3)}$, so $|H| = ${gt}$ and the amplitude is ${A * gain}`, 'Two arrows of length 1, one turned by the delay: their sum depends only on the angle between them'], { data: { sub, tau, nth, A, f } });
  }, 'eigen-two-path'],
  [1650, 70, (r) => {
    const [a0, b0] = pick(r, PY), a = a0 * pick(r, [1, -1]), b = b0 * pick(r, [1, -1]), K = int(r, 1, 6), sn = r() < 0.5, w = pick(r, [3, 5, 8, 20, 50, 100, 250, 400]), [P, Q] = sn ? [K * b, K * a] : [K * a, -K * b];
    return nums(`A real linear time-invariant system has $H(${w}) = ${cx(a, b)}$. Its input is $${K === 1 ? '' : K}\\${sn ? 'sin' : 'cos'}(${w}t)$. The output is $P\\cos(${w}t) + Q\\sin(${w}t)$. Find $P$, $Q$ and the output's amplitude.`, [['$P$', P], ['$Q$', Q], ['Amplitude', K * hypot(a, b)]],
      [`A real ${sn ? 'sine' : 'cosine'} is the ${sn ? 'imaginary' : 'real'} part of $e^{j${w}t}$, and a real system keeps real and imaginary parts apart. So the output is the ${sn ? 'imaginary' : 'real'} part of $${K === 1 ? '' : K}(${cx(a, b)})e^{j${w}t}$`, `$(${cx(a, b)})(\\cos ${w}t + j\\sin ${w}t)$ has ${sn ? 'imaginary' : 'real'} part $${sn ? terms([[b, `\\cos ${w}t`], [a, `\\sin ${w}t`]]) : terms([[a, `\\cos ${w}t`], [-b, `\\sin ${w}t`]])}$`, `Times ${K}: $P = ${P}$, $Q = ${Q}$`, `The amplitude is $${K}|H| = ${K} \\times ${hypot(a, b)} = ${K * hypot(a, b)}$. The same frequency comes out, scaled by $|H|$ and shifted by $\\arg H$`], { data: { a, b, K, sn, w } });
  }, 'eigen-real'],
  [1600, 60, (r) => {
    const A = int(r, 2, 9), w = int(r, 2, 40), k = int(r, 2, 9), c = int(r, 1, 9), ph = pick(r, [30, 45, 60, 90, 120]), W = `${w}t`;
    const st = [
      [`$${k}\\cos(${W} - ${ph}^\\circ)$`, 1, 'Same frequency, new amplitude and phase: exactly what a gain $|H|$ and a shift $\\arg H$ do.', ['amp', k, -ph]],
      [`$${k}\\sin(${W})$`, 1, 'A sine is the same sinusoid a quarter of a cycle late.', ['amp', k, -90]],
      ['$0$', 1, 'A system may have a gain of zero at this frequency.', ['zero']],
      [`$${k}\\cos(${W}) - ${c}\\sin(${W})$`, 1, 'A cosine plus a sine at the same frequency is one sinusoid at that frequency.', ['cs', k, -c]],
      [`$-${k}\\cos(${W} + ${ph}^\\circ)$`, 1, 'A minus sign is a phase shift of half a cycle.', ['amp', -k, ph]],
      [`$${k}\\cos(${2 * w}t)$`, 0, 'A new frequency has appeared. Squaring or clipping does that; a linear time-invariant system cannot.', ['freq', k, 2]],
      [`$${k}\\cos(${W}) + ${c}$`, 0, 'The constant is a component at frequency zero, which was not in the input.', ['dc', k, c]],
      [`$${k}\\,|\\cos(${W})|$`, 0, 'A rectified cosine repeats twice as often and has a constant part: new frequencies.', ['abs', k]],
      [`$${k}\\cos^2(${W})$`, 0, `$\\cos^2$ is a constant plus a cosine at $${2 * w}$ rad/s.`, ['sq', k]],
      [`$${k}e^{-t}\\cos(${W})$`, 0, 'The input has been running for ever and never changes its size, so by time-invariance neither can the output.', ['decay', k]],
      [`$${k}\\cos(${W})$ for $t \\ge 0$, and 0 before`, 0, 'The input has no special moment. A time-invariant system cannot give its output one.', ['gate', k]],
    ];
    return tick(r, `The input $${A}\\cos(${W})$ has been running since for ever. Which of these could be the output of some linear time-invariant system?`, st, { head: 'Output', word: 'possible', data: { w } });
  }, 'eigen-possible'],
  [1900, 100, (r) => {
    const a = nonzero(r, -4, 4), b = nonzero(r, -4, 4), [d, e] = sample(r, range(6), 2), pw = (k, neg) => [[1, 0], [0, neg ? -1 : 1], [-1, 0], [0, neg ? 1 : -1]][k % 4], lin = (u, v) => C.add(C.scale(u, a), C.scale(v, b));
    const H = lin(pw(d, true), pw(e, true)), Hc = lin(pw(d, false), pw(e, false)), Hr = [a * (-1) ** d + b * (-1) ** e, 0]; if (!H[0] || !H[1] || (Hr[0] === H[0] && !H[1])) return null;
    const sh = (k) => (k ? `t - ${k}` : 't'), ex = (k, s) => (k ? `e^{${s}j${k === 1 ? '' : k}\\omega}` : '1'), co = (v) => (v === 1 ? '' : v === -1 ? '-' : v), tm = (c, t) => (t === '1' ? `${c}` : `${co(c)}${t}`), two = (u, v) => `${tm(a, u)} ${b < 0 ? '-' : '+'} ${tm(abs(b), v)}`;
    const ein = (k) => (k ? `e^{j\\omega(t - ${k})}` : 'e^{j\\omega t}'), l0 = `Feed in $e^{j\\omega t}$: the output is $${two(ein(d), ein(e))}$`, l1 = (s) => `Factor out the input $e^{j\\omega t}$: $H(\\omega) = ${two(ex(d, s), ex(e, s))}$`, l2 = (s, v, wrong) => `At $\\omega = \\tfrac{\\pi}{2}$, $e^{${s}j\\pi/2} = ${wrong ? '-1' : s === '-' ? '-j' : 'j'}$, so $H = ${two(`(${wrong ? '-1' : s === '-' ? '-j' : 'j'})^{${d}}`, `(${wrong ? '-1' : s === '-' ? '-j' : 'j'})^{${e}}`)} = ${cx(v[0], v[1])}$`, l3 = (v, add) => `So $\\cos(\\tfrac{\\pi}{2}t)$ comes out with amplitude $|H| = ${add ? `${abs(v[0])} + ${abs(v[1])} = ${abs(v[0]) + abs(v[1])}` : `\\sqrt{${v[0] ** 2} + ${v[1] ** 2}} = \\sqrt{${v[0] ** 2 + v[1] ** 2}}`}$`;
    const good = [l0, l1('-'), l2('-', H), l3(H)];
    const slips = [
      { at: 1, lines: [l1(''), l2('', Hc), l3(Hc)], why: 'A delay turns the arrow backwards: $e^{j\\omega(t - d)} = e^{-j\\omega d}e^{j\\omega t}$, with a minus sign in the exponent.', fix: good[1], sign: 1, H: Hc, amp2: en(Hc) },
      { at: 2, lines: [l2('-', Hr, true), l3(Hr)], why: '$e^{-j\\pi/2}$ is a quarter of a turn backwards, which is $-j$. It is $e^{-j\\pi}$ that equals $-1$.', fix: good[2], sign: -1, H: Hr, amp2: en(Hr) },
      { at: 3, lines: [l3(H, true)], why: 'The real and imaginary parts are at right angles, so the length comes from Pythagoras, not from adding them.', fix: good[3], sign: -1, H, amp2: (abs(H[0]) + abs(H[1])) ** 2 },
    ];
    const s = slip(r, `For $y(t) = ${two(`x(${sh(d)})`, `x(${sh(e)})`)}$, with delays in seconds, the lines below find $H(\\tfrac{\\pi}{2})$ and what the system does to $\\cos(\\tfrac{\\pi}{2}t)$.`, good, slips, { spare: ['The output of a sum is not the sum of the outputs unless the delays are equal.'] }); if (!s) return null;
    const u = s.data.bad < 0 ? { sign: -1, H, amp2: en(H) } : slips[s.data.slip]; s.data = { ...s.data, a, b, d, e, sign: u.sign, H: u.H, amp2: u.amp2 }; return s;
  }, 'eigen-flaw'],
];

export default [
  { ch: 3, id: 'basis-change', name: 'Coefficients on an orthonormal basis', lesson: '3.3', rungs: basis },
  { ch: 3, id: 'angle-correlation', name: 'Angles between signals', lesson: '3.1', rungs: angle },
  { ch: 3, id: 'roots-cancel', name: 'Why different frequencies cancel', lesson: '3.2', rungs: roots },
  { ch: 4, id: 'sinusoid-read', name: 'Reading a sinusoid', lesson: '4.1', rungs: sinusoid },
  { ch: 4, id: 'add-phasors', rungs: phasorMore },
  { ch: 4, id: 'euler-tools', name: 'Euler’s formula at work', lesson: '4.2', rungs: euler },
  { ch: 4, id: 'eigen-response', name: 'One number for each frequency', lesson: '4.3', rungs: eigen },
];
