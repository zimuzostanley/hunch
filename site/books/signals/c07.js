// Signal processing, deeper pass. Chapter 7: the Fourier transform.
import { PI, abs, big, cx, exp, fx, int, nums, order, pick, pk, range, round, sample, say, shuffle, sin, sqrt, stack, tick } from './lib.js';

const PY = [[3, 4, 5], [4, 3, 5], [5, 12, 13], [12, 5, 13], [8, 6, 10], [6, 8, 10], [8, 15, 17], [15, 8, 17]];

const limit = [
  [1400, 70, (r) => {
    const tau = pick(r, [0.2, 0.25, 0.5, 1, 2, 4, 5, 8, 10, 20, 25, 40, 50]), m = int(r, 2, 20), A = int(r, 1, 10), T = tau * m;
    return nums(`A rectangular pulse of height ${A} and width ${tau} ms repeats every ${fx(T)} ms. In the line spectrum of this pulse train, how far apart are the lines, to 2 decimal places? What is the coefficient $c_0$, to 3 decimal places? And how many lines lie strictly between 0 Hz and the first frequency at which the single pulse's own spectrum is zero?`, [['Spacing, Hz', 1000 / T, 0.006], ['$c_0$', A / m, 0.0006], ['Lines between', m - 1]],
      [`Lines sit at multiples of $1/T = ${fx(1000 / T, 2)}$ Hz`, `$c_0$ is the average: the pulse is on for $\\tfrac{1}{${m}}$ of the time, so $c_0 = ${A}/${m} = ${fx(A / m, 4)}$`, `One pulse ${tau} ms wide first falls to zero at $1/${tau}$ ms $= ${fx(1000 / tau)}$ Hz, which is harmonic number ${m}. So harmonics 1 to ${m - 1} lie below it: ${m - 1} lines`, 'Each line is a sample of the single pulse’s transform, divided by $T$. Lengthen the period and the lines crowd together and shrink, but $T c_k$ stays on the same curve'], { data: { tau, m, A } });
  }, 'pulse-train-limit'],
  [1500, 60, (r) => {
    const W = pick(r, [20, 50, 100, 200, 500]), n1 = pick(r, [4.3, 5.3, 6.3]), n2 = pick(r, [1.4, 1.7, 2.4, 2.7]), sw = pick(r, [3, 3.5, 4, 5]), wa = pick(r, [4, 5, 6, 8]), sinc = (n) => (w) => { const u = (PI * n * w) / W; return u ? abs(sin(u) / u) : 1; };
    const all = { long: [sinc(n1), 'the longer of two rectangular pulses'], short: [sinc(n2), 'the shorter of two rectangular pulses'], gauss: [(w) => exp(-(((sw * w) / W) ** 2) / 2), 'a Gaussian pulse'], decay: [(w) => 1 / sqrt(1 + ((wa * w) / W) ** 2), 'a one-sided decay $e^{-at}u(t)$'], flat: [() => 1, 'a single impulse'] };
    const shown = shuffle(r, ['long', 'short', ...sample(r, ['gauss', 'decay', 'flat'], 2)]), at = int(r, 0, 3), key = shown[at];
    const why = { long: 'Hard edges in time give a spectrum with ripples and zeros. The longer pulse has the narrower spectrum, so its zeros come closer together', short: 'Hard edges in time give a spectrum with ripples and zeros. The shorter pulse has the wider spectrum, so its zeros are further apart', gauss: 'A Gaussian has no edges at all, so its spectrum has no ripples: it is another Gaussian, falling away smoothly and very fast', decay: 'The decay starts with a jump, so its spectrum has a long tail that falls only like $1/\\omega$. But it has no second edge to interfere with the first, so it never touches zero', flat: 'An impulse holds every frequency in equal amount: a level line' }[key];
    return pk(r, `The traces are magnitude spectra $|X(j\\omega)|$ against $\\omega$ in rad/s, each scaled to fit its band. Which one belongs to ${all[key][1]}?`, `Trace ${at + 1}`, range(4).filter((i) => i !== at).map((i) => `Trace ${i + 1}`),
      ['What is sharp in time is spread out in frequency, and hard edges leave ripples', why, `That is trace ${at + 1}`], { show: stack(shown.map((k) => all[k][0]), 0, W, { n: 300, floor0: true }), data: { key } });
  }, 'spectrum-shapes'],
];
const reading = [
  [1350, 55, (r) => {
    const tau = pick(r, [2, 4, 5, 10, 20, 25, 40, 50]), h = int(r, 2, 9), L = [r() < 0.5, r() < 0.5, r() < 0.5], a = pick(r, [5, 10, 20, 50, 100]);
    const st = [
      [`A pulse of height ${h} lasting ${tau} ms has $X(j0) = ${fx(L[0] ? h * tau : (h * tau) / 1000, 4)}$, with $t$ in seconds`, !L[0], `$X(j0)$ is the area under the signal: $${h} \\times ${tau / 1000} = ${fx((h * tau) / 1000, 4)}$.`, ['area', h, tau, L[0] ? h * tau : (h * tau) / 1000]],
      [`The spectrum of a rectangular gate ${tau} ms long first reaches zero at ${fx(L[1] ? 500 / tau : 1000 / tau)} Hz`, !L[1], `The first zero is at $1/\\tau = ${fx(1000 / tau)}$ Hz, where exactly one cycle fits inside the gate and cancels itself.`, ['null', tau, L[1] ? 500 / tau : 1000 / tau]],
      [`For $e^{-${a}t}u(t)$ the magnitude spectrum has fallen to $1/\\sqrt2$ of its peak at $\\omega = ${L[2] ? 2 * a : a}$ rad/s`, !L[2], `$|X| = 1/\\sqrt{${a}^2 + \\omega^2}$, which is $1/\\sqrt2$ of its value at 0 when $\\omega = ${a}$.`, ['corner', a, L[2] ? 2 * a : a]],
      ['Delaying a signal changes its magnitude spectrum', 0, 'A delay turns each phasor through an angle in proportion to its frequency. The lengths stay the same; only the phase tilts.', ['fact', 'delaymag']],
      ['Halving the width of a pulse halves the width of its spectrum', 0, 'It doubles it. Squeezing in time stretches in frequency.', ['fact', 'halve']],
      ['A single impulse contains every frequency in equal amount', 1, 'Its transform is 1 at every $\\omega$.', ['fact', 'impulse']],
      ['Two signals with the same magnitude spectrum must be the same signal', 0, 'Phase says when each ingredient arrives. A click and a long hiss can share a magnitude spectrum.', ['fact', 'samemag']],
      ['For a real signal the magnitude spectrum is even and the phase spectrum is odd', 1, '$X(-j\\omega)$ is the conjugate of $X(j\\omega)$: same length, opposite angle.', ['fact', 'evenodd']],
      ['The spectrum of a Gaussian pulse has zeros and side ripples', 0, 'It is another Gaussian, positive everywhere. Ripples come from hard edges, and a Gaussian has none.', ['fact', 'gaussripple']],
      ['A cosine that lasts for ever has a spectrum of two impulses', 1, 'One at $+\\omega_0$ and one at $-\\omega_0$, each of weight $\\pi$.', ['fact', 'cosine']],
      ['An ideal brick-wall low-pass filter has an impulse response that extends for ever in both directions', 1, 'A rectangle in frequency is a sinc in time, which never dies out and starts before $t = 0$.', ['fact', 'brick']],
      ['A faster decay $e^{-at}u(t)$, with larger $a$, has a narrower spectrum', 0, 'Shorter in time means wider in frequency: the corner moves up to the larger $a$.', ['fact', 'fastdecay']],
    ];
    return tick(r, 'Which of these statements about Fourier transforms are true?', st);
  }, 'transform-traps'],
  [1450, 70, (r) => {
    const [a0, b0, h] = pick(r, PY), k = int(r, 1, 3), a = a0 * k * pick(r, [1, -1]), b = b0 * k * pick(r, [1, -1]), f = pick(r, [5, 10, 20, 25, 50, 100, 125, 250, 500, 625]), [cn, cd] = pick(r, [[1, 8], [1, 4], [3, 8], [1, 16], [3, 16]]), t0 = (1000 * cn) / cd / f;
    return nums(`A real signal has $X = ${cx(a, b)}$ at ${f} Hz. Find the real and imaginary parts of $X$ at $-${f}$ Hz. The signal is then delayed by ${fx(t0, 3)} ms. Find the new $|X|$ at ${f} Hz, and the change in the phase there: a signed number of degrees between $-180$ and $180$.`, [['Real part', a], ['Imaginary part', -b], ['New $|X|$', h * k], ['Phase change, degrees', (-360 * cn) / cd]],
      [`For a real signal, the value at $-f$ is the conjugate of the value at $+f$: $${cx(a, -b)}$`, `A delay does not change any magnitude: $|X| = \\sqrt{${a * a} + ${b * b}} = ${h * k}$, as before`, `${fx(t0, 3)} ms is $\\tfrac{${cn}}{${cd}}$ of a cycle at ${f} Hz, so that component arrives $\\tfrac{${cn}}{${cd}} \\times 360^\\circ = ${(360 * cn) / cd}^\\circ$ late: its phase changes by $${(-360 * cn) / cd}^\\circ$`, 'The same delay is a bigger fraction of a faster cycle. So a delay tilts the phase in proportion to frequency, and leaves the magnitude alone'], { data: { a, b, f, t0 } });
  }, 'conjugate-delay'],
];
const pairsMore = [
  [1650, 80, (r) => {
    const A = int(r, 1, 12), B = int(r, 1, 400);
    return nums(`Let $x(t) = ${A === 1 ? '' : A}\\,\\dfrac{\\sin(2\\pi\\cdot ${B}t)}{\\pi t}$, with $t$ in seconds. Find $x(0)$, the highest frequency present in $x$, and its energy $\\int x(t)^2\\,dt$.`, [['$x(0)$', 2 * A * B], ['Highest frequency, Hz', B], ['Energy', 2 * A * A * B]],
      [`Near $t = 0$, $\\sin(2\\pi\\cdot ${B}t) \\approx 2\\pi\\cdot ${B}t$, so $x(0) = ${A} \\times ${2 * B} = ${2 * A * B}$`, `A sinc in time is a rectangle in frequency. This one is level at height ${A} for $|\\omega| < 2\\pi\\cdot ${B}$, and zero beyond: nothing above ${B} Hz`, `The energy integral is awkward in time and trivial in frequency. Parseval: $\\frac{1}{2\\pi}\\int |X|^2\\,d\\omega = \\frac{1}{2\\pi} \\times ${A * A} \\times 4\\pi\\cdot ${B} = ${2 * A * A * B}$`, `Check with the area rule read backwards: $x(0)$ is the area under $X$ divided by $2\\pi$, $${A} \\times 4\\pi\\cdot ${B}/2\\pi = ${2 * A * B}$`], { data: { A, B } });
  }, 'sinc-pulse'],
  [1750, 100, (r) => {
    const f0 = pick(r, [50, 60, 100, 200, 250, 400, 500, 1000]), c = pick(r, [2, 3, 4, 5, 6, 8, 10]), q = pick(r, [2, 2.5, 4, 5, 10]), A = int(r, 1, 10), tau = (1000 * c) / f0, D = f0 / q; if (2 * q === c) return null;
    return nums(`A cosine of amplitude ${A} at ${say(f0)} Hz is seen only through a gate ${fx(tau, 3)} ms long, centred on $t = 0$. With $X(f) = \\int x(t)e^{-j2\\pi ft}\\,dt$, find the two frequencies nearest ${say(f0)} Hz where $X$ is zero, and $X$ at ${say(f0)} Hz in amplitude × ms. How long a gate would make that main lobe ${fx(D)} Hz wide, from zero to zero? Give decimals to 2 places.`, [['Lower zero, Hz', f0 - f0 / c, 0.006], ['Upper zero, Hz', f0 + f0 / c, 0.006], [`$X(${f0})$`, (A * tau) / 2, 0.02], ['Gate, ms', 2000 / D, 0.006]],
      [`Without the gate the spectrum is two lines, at $\\pm${f0}$ Hz. Multiplying by the gate replaces each line by a copy of the gate's own spectrum, a sinc, centred there`, `A gate of ${fx(tau, 3)} ms has zeros every $1/\\tau = ${fx(f0 / c, 2)}$ Hz either side of its centre: ${fx(f0 - f0 / c, 2)} and ${fx(f0 + f0 / c, 2)} Hz`, `The copy's peak is half the amplitude times the gate's area: $\\tfrac12 \\times ${A} \\times ${fx(tau, 3)} = ${fx((A * tau) / 2, 3)}$`, `The main lobe is $2/\\tau$ wide. For ${fx(D)} Hz, $\\tau = 2/${fx(D)}$ s $= ${fx(2000 / D, 3)}$ ms. A short look at a tone cannot place its frequency sharply`], { data: { f0, c, q, A } });
  }, 'gated-tone'],
];
const bandwidth = [
  [1600, 70, (r) => {
    const dt = int(r, 1, 120), R = pick(r, [1, 2, 4, 5, 8, 10, 20, 25, 40, 50, 100, 125, 200, 250, 500]);
    return nums(`Let $\\Delta t$ and $\\Delta\\omega$ be the standard deviations of a window's energy in time and in frequency. If $\\Delta t = ${dt}$ ms, what is the smallest $\\Delta\\omega$ that any such window can have, to 1 decimal place? And what is the shortest $\\Delta t$ that allows $\\Delta\\omega = ${R}$ rad/s?`, [['Smallest $\\Delta\\omega$, rad/s', round(500 / dt, 4), 0.06], ['Shortest $\\Delta t$, ms', 500 / R]],
      ['No signal can be narrow in both time and frequency: $\\Delta t\\,\\Delta\\omega \\ge \\tfrac12$', `So $\\Delta\\omega \\ge \\dfrac{1}{2 \\times ${dt / 1000}} = ${fx(500 / dt, 1)}$ rad/s, about ${fx(500 / dt / (2 * PI), 1)} Hz`, `And $\\Delta t \\ge \\dfrac{1}{2 \\times ${R}}$ s $= ${fx(500 / R)}$ ms`, 'Only a Gaussian reaches the limit. Real windows with edges do several times worse, so fast response and fine frequency detail always pull against each other'], { data: { dt, R } });
  }, 'uncertainty-budget'],
  [1950, 90, (r) => {
    const E = 2 * int(r, 1, 1500), q = big((E * E) / 4), E2 = big(E * E);
    return order(`A real pulse $x(t)$ with energy $\\int x^2\\,dt = ${big(E)}$, centred at $t = 0$ and $\\omega = 0$, and vanishing far away, has $\\Delta t\\,\\Delta\\omega \\ge \\tfrac12$.`,
      ["By the Cauchy-Schwarz inequality, $\\left(\\int t\\,x\\,x'\\,dt\\right)^2 \\le \\int t^2x^2\\,dt \\cdot \\int (x')^2\\,dt$", `Since $x\\,x'$ is the derivative of $\\tfrac12x^2$, integrating by parts gives $\\int t\\,x\\,x'\\,dt = -\\tfrac12\\int x^2\\,dt = -${big(E / 2)}$, so the left side is $${q}$`, `On the right, the first integral is $${big(E)}\\,(\\Delta t)^2$: that is how $\\Delta t$ is defined`, `The second integral is the energy of $x'$. Its transform is $j\\omega X$, so by Parseval it equals $\\frac{1}{2\\pi}\\int\\omega^2|X|^2\\,d\\omega = ${big(E)}\\,(\\Delta\\omega)^2$`, `Putting these in: $${q} \\le ${E2}\\,(\\Delta t)^2(\\Delta\\omega)^2$. Divide by $${E2}$ and take square roots`],
      ['The two spreads are the lengths of two vectors: $t\\,x(t)$ and $x\'(t)$', 'Cauchy-Schwarz ties their lengths to their inner product, and integration by parts shows that inner product is fixed by the energy alone', 'Equality needs $x\'$ to be a multiple of $t\\,x$, which forces a Gaussian'], { needs: [[], [0], [0], [0], [1, 2, 3]], data: { E } });
  }, 'uncertainty-proof'],
];
const areasMore = [
  [1850, 110, (r) => {
    const A = int(r, 1, 12), a = int(r, 1, 80), wide = r() < 0.5;
    return nums(`Let $x(t) = ${A === 1 ? '' : A}e^{-${a === 1 ? '' : a}t}$ for $t \\ge 0$, and 0 before. Find its energy. What fraction of that energy lies at frequencies $|\\omega| < ${a}$ rad/s? And at $|\\omega| < ${wide ? `${a}\\sqrt3` : `${a}/\\sqrt3`}$ rad/s? Give fractions, or decimals to 3 places.`, [['Energy', (A * A) / (2 * a), 0.0006], [`Below ${a}`, 0.5, 0.004], [wide ? 'Below the wider limit' : 'Below the narrower limit', wide ? 2 / 3 : 1 / 3, 0.004]],
      [`In time: $\\int_0^\\infty ${A * A}e^{-${2 * a}t}\\,dt = \\dfrac{${A * A}}{${2 * a}}$`, `In frequency, $|X|^2 = \\dfrac{${A * A}}{${a * a} + \\omega^2}$. The energy in $|\\omega| < W$ is $\\dfrac{1}{2\\pi}\\int_{-W}^{W}|X|^2\\,d\\omega = \\dfrac{${A * A}}{${a}\\pi}\\arctan\\dfrac{W}{${a}}$`, `Divide by the total: the fraction is $\\dfrac{2}{\\pi}\\arctan\\dfrac{W}{${a}}$`, `At $W = ${a}$ that is $\\tfrac{2}{\\pi}\\cdot\\tfrac{\\pi}{4} = \\tfrac12$: half the energy lies below the corner frequency. At the other limit $\\arctan$ gives $${wide ? '60' : '30'}^\\circ$, so the fraction is $\\tfrac{${wide ? 2 : 1}}{3}$`], { data: { A, a, wide } });
  }, 'decay-band-energy'],
];

export default [
  { ch: 7, id: 'series-limit', name: 'From lines to a curve', lesson: '7.1', rungs: limit },
  { ch: 7, id: 'read-transform', name: 'Magnitude, phase and symmetry', lesson: '7.3', rungs: reading },
  { ch: 7, id: 'transform-pairs', lesson: '7.2', rungs: pairsMore },
  { ch: 7, id: 'time-bandwidth', name: 'Short in time, wide in frequency', lesson: '7.4', rungs: bandwidth },
  { ch: 7, id: 'transform-areas', rungs: areasMore },
];
