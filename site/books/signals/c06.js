// Signal processing, deeper pass. Chapter 6: Fourier series.
import { TAU, abs, cos, cx, fx, plus, int, list, nonzero, nums, order, pick, pk, range, round, sample, shuffle, sin, slip, stack, sum, terms, tick, txt } from './lib.js';

const PY = [[3, 4, 5], [4, 3, 5], [5, 12, 13], [12, 5, 13], [8, 6, 10], [6, 8, 10], [8, 15, 17], [15, 8, 17]];
const frac1 = (u) => u - Math.floor(u);

const symmetry = [
  [1200, 50, (r) => {
    const T = pick(r, [2, 4, 5, 8, 10, 20, 25, 40, 50]), f0 = 1000 / T, hs = sample(r, [1, 2, 3, 4, 5, 6, 8, 10, 12, 20], 4), sc = (f) => `$\\${pick(r, ['cos', 'sin'])}(2\\pi\\cdot ${fx(f)}\\,t)$`;
    const st = [
      ...hs.map((h) => [sc(h * f0), 1, `${fx(h * f0)} Hz is ${h} times the fundamental $1/T = ${f0}$ Hz, so it fits ${h} whole cycle${h > 1 ? 's' : ''} into each period.`, h * f0]),
      ...hs.slice(0, 3).map((h) => [sc((h + 0.5) * f0), 0, `${fx((h + 0.5) * f0)} Hz fits ${h + 0.5} cycles into ${T} ms. It would start the next period half a cycle out of place.`, (h + 0.5) * f0]),
      [sc(f0 / 2), 0, `${fx(f0 / 2)} Hz takes ${2 * T} ms to repeat, longer than the period.`, f0 / 2], [sc(f0 / 4), 0, `${fx(f0 / 4)} Hz takes ${4 * T} ms to repeat, longer than the period.`, f0 / 4],
      ['A constant', 1, 'A constant is harmonic number 0: the average value.', 0], [sc((hs[3] + 0.2) * f0), 0, `${fx((hs[3] + 0.2) * f0)} Hz is not a whole multiple of ${f0} Hz.`, (hs[3] + 0.2) * f0],
    ];
    return tick(r, `A signal has period ${T} ms, with $t$ in seconds. Which of these could be terms of its Fourier series?`, st, { head: 'Term', word: 'possible', data: { T } });
  }, 'harmonics-fit'],
  [1400, 60, (r) => {
    const cls = pick(r, ['odd', 'even', 'hw', 'oddhw', 'evenhw', 'general', 'half', 'halfodd', 'halfeven']), ks = /half/.test(cls) ? [2, 4, 6] : /hw/.test(cls) ? [1, 3, 5] : [1, 2, 3, 4], useA = !/odd/.test(cls), useB = !/even/.test(cls);
    const a = ks.map((k) => (useA ? int(r, -3, 3) / (k > 3 ? 2 : 1) : 0)), b = ks.map((k) => (useB ? int(r, -3, 3) / (k > 3 ? 2 : 1) : 0)), dc = /^(even|general|half|halfeven)$/.test(cls) ? int(r, 0, 3) : 0;
    const has = (c, p) => ks.some((k, i) => c[i] && p(k)), A = !has(a, () => 1), B = !has(b, () => 1), Cc = !has(a, (k) => k % 2 === 0) && !has(b, (k) => k % 2 === 0), D = !has(a, (k) => k % 2) && !has(b, (k) => k % 2);
    if ((useA && a.filter(Boolean).length < 2) || (useB && b.filter(Boolean).length < 2) || (A && B) || (cls === 'general' && (Cc || D)) || (!/hw|half/.test(cls) && (Cc || D))) return null;
    const x = (t) => dc + sum(ks.map((k, i) => a[i] * cos(TAU * k * t) + b[i] * sin(TAU * k * t))), ans = [A, B, Cc, D].map((v, i) => (v ? 'ABCD'[i] : '')).filter(Boolean).join(' ') || 'none';
    return txt('The plot shows two periods of a signal, with time in units of its period. In its series $\\tfrac{a_0}{2} + \\sum (a_k\\cos k\\omega_0 t + b_k\\sin k\\omega_0 t)$, which must be zero? A: every $a_k$ for $k \\ge 1$. B: every $b_k$. C: every even harmonic. D: every odd harmonic. Type the letters, or none.', ans, 'like A C, or none',
      [A ? 'A: yes. Turn the plot half a turn about the origin and it lands on itself: the signal is odd, so it holds no cosines' : B ? 'B: yes. The plot is its own mirror image in the line $t = 0$: the signal is even, so it holds no sines' : 'Neither A nor B: the plot is not its own mirror image in $t = 0$, and a half turn about the origin does not return it either',
        Cc ? 'C: yes. Slide the curve along by half a period and it turns upside down. Even harmonics would look the same after that slide, so there are none' : D ? 'D: yes. The shape already repeats after half a period, so only harmonics 2, 4, 6 and so on can be present' : 'Neither C nor D: after half a period the curve is neither repeated nor turned upside down',
        'Symmetry is free information. It removes half the integrals before any are worked out'], { show: { plot: { x: [-1, 1], y: (() => { const m = Math.ceil(Math.max(...range(200, (i) => abs(x(i / 200)))) + 0.5); return [-m, m]; })(), curves: [range(401, (i) => [round(-1 + i / 200, 4), round(x(-1 + i / 200), 4)])] } }, data: { cls } });
  }, 'symmetry-plot'],
  [1500, 60, (r) => {
    const n = pick(r, [2, 3]), W = pick(r, [0.01, 0.02, 0.05, 0.1, 0.2, 0.5, 1, 2]), wave = (g) => (t) => g(frac1((n * t) / W + 1e-9));
    const J = { square: (u) => (u < 0.5 ? 1 : -1), saw: (u) => 2 * u - 1, back: (u) => 1 - 2 * u, pulse: (u) => (u < 0.25 ? 1 : -0.4), stair: (u) => (u < 1 / 3 ? 1 : u < 2 / 3 ? 0 : -1) }, K = { tri: (u) => 1 - 4 * abs(u - 0.5), rect: (u) => 2 * sin(Math.PI * u) - 1, trap: (u) => Math.max(-1, Math.min(1, 3 - 12 * abs(u - 0.5))), lean: (u) => (u < 0.25 ? 8 * u - 1 : 1 - (8 * (u - 0.25)) / 3) };
    const jump = sample(r, Object.keys(J), 2), kink = sample(r, Object.keys(K), 2), all = shuffle(r, [...jump.map((k) => [J[k], 1]), ...kink.map((k) => [K[k], 0])]), slow = r() < 0.5, hit = all.map((s, i) => (s[1] === (slow ? 1 : 0) ? i + 1 : 0)).filter(Boolean), name = (p) => `Traces ${p[0]} and ${p[1]}`;
    const pairs = [[1, 2], [1, 3], [1, 4], [2, 3], [2, 4], [3, 4]];
    return pk(r, `Four periodic signals are drawn against time in seconds. For two of them the harmonic amplitudes fall off like $1/k$; for the other two, like $1/k^2$. Which two fall off like $${slow ? '1/k' : '1/k^2'}$?`, name(hit), pairs.filter((p) => p.join() !== hit.join()).map(name),
      ['How fast the harmonics die away is set by the roughest feature of the signal', 'A jump in the signal itself needs strong high harmonics: the amplitudes fall only like $1/k$', 'A signal with no jumps, only corners where its slope jumps, is one step smoother: $1/k^2$', `Here ${name(all.map((s, i) => (s[1] ? i + 1 : 0)).filter(Boolean)).toLowerCase()} have jumps, and the other two have only corners`], { show: stack(all.map((s) => wave(s[0])), 0, W, { n: 480, floor0: false }), data: { n, slow } });
  }, 'decay-pair'],
];
const projection = [
  [1550, 70, (r) => {
    const m = int(r, 1, 40), n = int(r, 1, 40), d = m - n, w = (k) => `${k === 1 ? '' : k}\\omega_0 t`;
    return order(`$\\int_0^T \\sin(${w(m)})\\cos(${w(n)})\\,dt = 0$, where $\\omega_0 = 2\\pi/T$.`,
      [`By the product-to-sum rule, the integrand is $\\tfrac12\\sin(${w(m + n)}) + \\tfrac12\\sin(${d ? w(d) : '0'})$`, `The first piece completes exactly ${m + n} cycles between $0$ and $T$, as much above the axis as below: its integral is zero`, d ? `That leaves the second piece, which completes exactly ${abs(d)} cycle${abs(d) > 1 ? 's' : ''} in the same time, so its integral is zero too` : 'That leaves the second piece, and $\\sin 0$ is zero at every instant', 'Both pieces contribute nothing, so the whole integral is zero'],
      ['A product of two sinusoids is a sum of two sinusoids, at the sum and difference frequencies', 'A sinusoid integrated over a whole number of its own cycles gives zero. That one fact drives every orthogonality result', 'So every sine is orthogonal to every cosine in the family, even at the same harmonic number'], { data: { m, n } });
  }, 'cross-orthogonal'],
  [1700, 80, (r) => {
    const n = int(r, 1, 60), T = pick(r, [4, 6, 8, 10, 12, 16, 20, 24, 30, 40, 50, 60, 80, 100]), cs = r() < 0.5, f = cs ? 'cos' : 'sin', c = cs ? 'a' : 'b', w = `${n === 1 ? '' : n}\\omega_0 t`;
    return order(`If $x(t) = \\tfrac{a_0}{2} + \\sum_k (a_k\\cos k\\omega_0 t + b_k\\sin k\\omega_0 t)$ has period $T = ${T}$, then $${c}_{${n}} = \\tfrac{1}{${T / 2}}\\int_0^{${T}} x(t)\\${f}(${w})\\,dt$.`,
      [`Multiply both sides of the series by $\\${f}(${w})$ and integrate from $0$ to $${T}$`, `On the right, that gives one integral for each term of the series: $\\${f}(${w})$ times a constant, times each cosine, and times each sine`, `Every one of those is zero except where $\\${f}(${w})$ meets itself, because different members of the family are orthogonal over a period`, `The one survivor is $${c}_{${n}}\\int_0^{${T}}\\${f}^2(${w})\\,dt$, and $\\${f}^2$ averages $\\tfrac12$, so it equals $${T / 2}\\,${c}_{${n}}$`, `So $\\int_0^{${T}} x(t)\\${f}(${w})\\,dt = ${T / 2}\\,${c}_{${n}}$; divide by ${T / 2}`],
      ['Finding a coefficient is a projection: take the inner product of the signal with one basis function', 'Orthogonality wipes out every other term, so no simultaneous equations are needed', `The $\\tfrac{2}{T}$ in the formula is one over the squared length of the basis function, $T/2$`], { data: { n, T } });
  }, 'projection-proof'],
];
const complexMore = [
  [1600, 80, (r) => {
    const [a, b, h] = pick(r, PY), s1 = pick(r, [1, -1]), s2 = pick(r, [1, -1]), c0 = int(r, -5, 5), m = int(r, 1, 6), im = r() < 0.5, c1 = [a * s1, b * s2], c2 = im ? [0, m * pick(r, [1, -1])] : [m * pick(r, [1, -1]), 0], k2 = pick(r, [2, 3, 4, 5]);
    return nums(`A real signal is $x(t) = \\sum_k c_k e^{jk\\omega_0 t}$ with $c_0 = ${c0}$, $c_1 = ${cx(...c1)}$, $c_${k2} = ${cx(...c2)}$, their partners at $-1$ and $-${k2}$, and nothing else. Find $x(0)$, the amplitude of the first harmonic, and the average power of $x$.`, [['$x(0)$', c0 + 2 * c1[0] + 2 * c2[0]], ['Amplitude', 2 * h], ['Average power', c0 * c0 + 2 * h * h + 2 * m * m]],
      [`Because $x$ is real, $c_{-k}$ is the conjugate of $c_k$. Each pair adds up to $2\\,\\mathrm{Re}(c_k e^{jk\\omega_0 t})$`, `At $t = 0$ every exponential is 1, so $x(0) = c_0 + 2\\,\\mathrm{Re}\\,c_1 + 2\\,\\mathrm{Re}\\,c_${k2} = ${plus([c0, 2 * c1[0], 2 * c2[0]])} = ${c0 + 2 * c1[0] + 2 * c2[0]}$`, `The pair at $\\pm1$ makes one cosine of amplitude $2|c_1| = 2 \\times ${h} = ${2 * h}$`, `Parseval: the power is $\\sum |c_k|^2 = ${c0 * c0} + 2 \\times ${h * h} + 2 \\times ${m * m} = ${c0 * c0 + 2 * h * h + 2 * m * m}$, counting both members of each pair`], { data: { c0, c1, c2, k2 } });
  }, 'coefficients-to-signal'],
  [1750, 90, (r) => {
    const w0 = pick(r, [2, 3, 4, 5, 6]), k = int(r, 1, 5), a = nonzero(r, -5, 5), b = nonzero(r, -5, 5), g = k * w0, c = [g * a, g * b];
    return nums(`A signal of period $2\\pi/${w0}$ s and average 0 has $c_${k} = ${cx(...c)}$ in $x(t) = \\sum_k c_k e^{jk\\cdot ${w0}t}$. Let $y = dx/dt$, and let $z$ be the running integral of $x$, with any constant removed. Find coefficient number ${k} of $y$ and of $z$.`, [['$\\mathrm{Re}$, for $y$', -g * c[1]], ['$\\mathrm{Im}$, for $y$', g * c[0]], ['$\\mathrm{Re}$, for $z$', b], ['$\\mathrm{Im}$, for $z$', -a]],
      [`Differentiate one term: $\\frac{d}{dt}e^{j${g}t} = j${g}\\,e^{j${g}t}$. So differentiating multiplies coefficient ${k} by $j${g}$, and integrating divides it by $j${g}$`, `For $y$: $j${g}(${cx(...c)}) = ${cx(-g * c[1], g * c[0])}$`, `For $z$: $\\dfrac{${cx(...c)}}{j${g}} = ${cx(b, -a)}$`, 'The factor grows with the harmonic number. Differentiating boosts the high harmonics, which is why it amplifies noise; integrating shrinks them, which is why it smooths'], { data: { w0, k, c } });
  }, 'calculus-on-coefficients'],
];
const gibbs = [
  [1450, 60, (r) => {
    const lo = int(r, -20, 20), hi = lo + int(r, 2, 20), up = r() < 0.5, peak = hi + 0.08949 * (hi - lo);
    return nums(`A wave of period $T$ sits at ${up ? lo : hi} for the first half of each period and at ${up ? hi : lo} for the second. Its Fourier series is cut off after several hundred harmonics. What does the cut-off sum equal exactly at a jump? Roughly how high is its tallest peak, to 1 decimal place?`, [['At the jump', (lo + hi) / 2], ['Tallest peak', round(peak, 3), 0.06]],
      [`At a jump the series lands half way between the two sides: $\\tfrac12(${lo} + ${hi < 0 ? `(${hi})` : hi}) = ${(lo + hi) / 2}$`, `Beside the jump the sum overshoots by about 9% of the size of the jump, however many harmonics are kept`, `The jump is $${hi} - ${lo < 0 ? `(${lo})` : lo} = ${hi - lo}$, so the overshoot is about $0.09 \\times ${hi - lo} = ${fx(0.0895 * (hi - lo), 2)}$ and the peak is near ${fx(peak, 1)}`, 'More harmonics squeeze the overshoot closer to the jump. They do not make it lower'], { data: { lo, hi } });
  }, 'gibbs-jump'],
  [1950, 110, (r) => {
    const f = pick(r, [25, 50, 100, 125, 250, 500, 1000]), N = pick(r, [7, 9, 15, 19, 31, 39, 49, 63, 99, 127, 199]), A = int(r, 1, 20), t = 1e6 / f / (2 * (N + 1));
    return nums(`A ${f} Hz square wave switching between $-${A}$ and $+${A}$ is rebuilt from its harmonics up to number ${N}: $\\frac{4 \\times ${A}}{\\pi}\\sum_{k\\ \\mathrm{odd}}^{${N}} \\frac{\\sin(k\\omega_0 t)}{k}$. How long after the jump at $t = 0$ does it first reach its highest value, and what multiple of ${A} is that? Give both to 2 decimal places.`, [['Time, microseconds', round(t, 4), 0.01], [`Peak $\\div$ ${A}`, 1.18, 0.012]],
      [`A peak is where the slope is zero. Differentiating term by term removes the $1/k$: the slope is proportional to $\\cos\\omega_0 t + \\cos 3\\omega_0 t + \\cdots + \\cos ${N}\\omega_0 t$`, `That sum of ${(N + 1) / 2} cosines equals $\\dfrac{\\sin(${N + 1}\\,\\omega_0 t)}{2\\sin\\omega_0 t}$, which first reaches zero when $${N + 1}\\,\\omega_0 t = \\pi$`, `So $t = \\dfrac{T}{2 \\times ${N + 1}} = \\dfrac{${fx(1e6 / f)}}{${2 * (N + 1)}} = ${fx(t, 3)}$ microseconds: the peak moves towards the jump as harmonics are added`, 'Its height does not shrink. The overshoot stays near 9% of the jump of $2A$, so the peak is close to $1.18A$'], { data: { f, N, A } });
  }, 'gibbs-peak'],
];
const power = [
  [1650, 80, (r) => {
    const [rr, mult, unit] = pick(r, [[1, 1, 1], [2, 4, 10], [3, 3, 5]]), m = int(r, 1, 12), c = int(r, 0, 9), [h1, h2] = sample(r, [1, 2, 3, 4, 5, 6, 7, 9], 2), C = mult * m, P = c * c + unit * m * m;
    return nums(`A periodic signal has average value ${c} and only two harmonics: number ${h1} with amplitude $C$, and number ${h2} with amplitude ${rr === 1 ? '$C$ as well' : `$C/${rr}$`}. Its average power is ${P}. Find $C$, and the power the signal would have if harmonic ${h2} were filtered out.`, [['$C$', C], ['Power without it', c * c + (C * C) / 2]],
      [`Harmonics are orthogonal, so their powers add with no cross terms: $${P} = ${c}^2 + \\tfrac12 C^2 + \\tfrac12\\left(${rr === 1 ? 'C' : `\\tfrac{C}{${rr}}`}\\right)^2$`, `That is $${P - c * c} = ${fx(0.5 + 0.5 / (rr * rr), 4)}\\,C^2$, so $C^2 = ${C * C}$ and $C = ${C}$`, `Without harmonic ${h2}: $${c * c} + \\tfrac12 \\times ${C * C} = ${c * c + (C * C) / 2}$`, 'Which harmonic numbers they are makes no difference. Each one owns its own share of the power'], { data: { c, rr, h1, h2, P } });
  }, 'parseval-back'],
  [1800, 90, (r) => {
    const c = int(r, 1, 7), A = 2 * int(r, 1, 6), B = 2 * int(r, 1, 6), k = int(r, 2, 6), X = `${c} + ${A}\\cos\\omega_0 t + ${B}\\sin ${k}\\omega_0 t`;
    const l1 = 'Over one period every cross product averages to zero, because a constant, a cosine and a sine of another harmonic are orthogonal', l2 = `The constant keeps its whole square: ${c * c}`, l3 = `$\\cos^2$ and $\\sin^2$ each average $\\tfrac12$, so the two sinusoids give $${(A * A) / 2}$ and $${(B * B) / 2}$`, tot = (v) => `The average power is the sum of these: ${v}`;
    const good = ['Squaring $x$ gives the three squares, plus cross products of the terms in pairs', l1, l2, l3, tot(c * c + (A * A + B * B) / 2)];
    const slips = [
      { at: 1, lines: [`Over one period the cross product of the cosine and the sine averages to $\\tfrac12 \\times ${A} \\times ${B} = ${(A * B) / 2}$, and the others to zero`, l2, l3, tot(c * c + (A * A + B * B + A * B) / 2)], why: 'A cosine times a sine of a different harmonic completes whole cycles above and below zero. It averages to nothing.', fix: l1, v: [(A * B) / 2, c * c, (A * A) / 2, (B * B) / 2] },
      { at: 2, lines: [`The constant averages to half its square: ${fx((c * c) / 2)}`, l3, tot(fx((c * c + A * A + B * B) / 2))], why: 'A constant squared is the same at every instant. Only sinusoids pick up the factor of a half.', fix: l2, v: [0, (c * c) / 2, (A * A) / 2, (B * B) / 2] },
      { at: 3, lines: [`$\\cos^2$ and $\\sin^2$ each average 1, so the two sinusoids give $${A * A}$ and $${B * B}$`, tot(c * c + A * A + B * B)], why: '$\\cos^2$ swings between 0 and 1, so it averages a half, not 1.', fix: l3, v: [0, c * c, A * A, B * B] },
    ];
    const s = slip(r, `The lines find the average power of $x(t) = ${X}$.`, good, slips, { spare: ['The square of a sum is never more than the sum of the squares.'] }); if (!s) return null;
    s.data = { ...s.data, c, A, B, k, v: s.data.bad < 0 ? [0, c * c, (A * A) / 2, (B * B) / 2] : slips[s.data.slip].v }; return s;
  }, 'parseval-flaw'],
];

export default [
  { ch: 6, id: 'fourier-symmetry', name: 'What fits, and what symmetry removes', lesson: '6.4', rungs: symmetry },
  { ch: 6, id: 'projection-coefficients', name: 'Coefficients are projections', lesson: '6.1', rungs: projection },
  { ch: 6, id: 'complex-coefficients', rungs: complexMore },
  { ch: 6, id: 'gibbs', name: 'Jumps and the Gibbs overshoot', lesson: '6.2', rungs: gibbs },
  { ch: 6, id: 'series-power', name: 'Power, harmonic by harmonic', lesson: '6.3', rungs: power },
];
