// Signal processing, deeper pass. Chapter 5: the idea of frequency.
import { PI, TAU, abs, cos, cx, fx, gcd, hypot, int, max, nums, pick, pk, range, round, sample, shuffle, sin, slip, stack, sticks, sum, terms, tick } from './lib.js';

const WINDOWS = [0.02, 0.05, 0.1, 0.2, 0.25, 0.5, 1, 2], PY = [[3, 4, 5], [4, 3, 5], [5, 12, 13], [12, 5, 13], [8, 6, 10], [6, 8, 10], [8, 15, 17], [15, 8, 17]];
const co = (f, t = 't') => `\\cos(2\\pi\\cdot ${fx(f)}${t})`, si = (f, t = 't') => `\\sin(2\\pi\\cdot ${fx(f)}${t})`;

const lines = [
  [1200, 60, (r) => {
    const f0 = pick(r, [5, 10, 20, 25, 40, 50, 100, 125, 200, 250]), [k1, k2] = pick(r, [[2, 3], [3, 4], [3, 5], [2, 5], [1, 3], [1, 4], [4, 5], [1, 2]]), c = int(r, 0, 5), a = int(r, 1, 6), b = int(r, 1, 6);
    const L = [[0, c], [k1 * f0, a], [k2 * f0, b]].filter((l) => l[1]);
    return nums('The plot is the one-sided spectrum of a sum of cosines, all with zero phase: height against frequency in Hz. Find the average value of the signal, its value at $t = 0$, and how long it takes to repeat.', [['Average', c], ['Value at $t = 0$', c + a + b], ['Repeats after, ms', 1000 / f0]],
      [`A line at 0 Hz is a constant, and every cosine averages to zero. So the average is ${c ? `the height at 0 Hz, ${c}` : '0: there is no line at 0 Hz'}`, `At $t = 0$ every cosine is at its top, so the heights simply add: $${L.map((l) => l[1]).join(' + ')} = ${c + a + b}$`, `The lines are at ${k1 * f0} and ${k2 * f0} Hz. Both fit a whole number of cycles into $1/${f0}$ s, and into nothing shorter: ${f0} Hz is their highest common factor`, `So the signal repeats every ${fx(1000 / f0)} ms${k1 > 1 ? `, even though it has no line at ${f0} Hz` : ''}`],
      { show: { plot: { x: [0, (k2 + 1) * f0], y: [0, max(c, a, b) + 1], curves: [sticks(L.map((l) => l[1]), (i) => L[i][0])], points: L.map((l) => [l[0], l[1]]) } } });
  }, 'spectrum-lines'],
  [1450, 60, (r) => {
    const W = pick(r, WINDOWS), n = pick(r, [2, 3]), t = (k) => (x) => cos((TAU * k * x) / W);
    const all = [[[[n, 3], [3 * n, 1]], (x) => 3 * t(n)(x) + t(3 * n)(x)], [[[n, 2], [2 * n, 1]], (x) => 2 * t(n)(x) + t(2 * n)(x)], [[[5 * n, 1], [6 * n, 1]], (x) => t(5 * n)(x) + t(6 * n)(x)], [[[0, 1], [2 * n, 1]], (x) => 1 + t(2 * n)(x)], [[[n, 1], [3 * n, 1]], (x) => t(n)(x) + t(3 * n)(x)]];
    const shown = sample(r, all, 4), at = int(r, 0, 3), [L] = shown[at], hz = (k) => fx(k / W);
    const why = { 0: 'It rides above its baseline, never going below it: a constant has been added, which is a line at 0 Hz', [5 * n]: `Its size swells and fades ${n} times across the plot. That is the sign of two lines close together, ${hz(n)} Hz apart`, [n]: `It repeats ${n} times across ${W} s, so its lowest line is at ${hz(n)} Hz. The ripple on top makes ${L[1][0] / n} wiggles in each repeat, the second line, and the ripple's size gives the height` }[L[0][0]];
    return pk(r, `Four signals are drawn against time in seconds, each scaled to fit its band. Which one has exactly these spectral lines: ${hz(L[0][0])} Hz at height ${L[0][1]}, and ${hz(L[1][0])} Hz at height ${L[1][1]}?`, `Trace ${at + 1}`, range(4).filter((i) => i !== at).map((i) => `Trace ${i + 1}`),
      ['Read three things from each trace: where its centre sits, how often the whole pattern repeats, and how fast and how large the fine ripple is', why, `Trace ${at + 1} is the one`], { show: stack(shown.map((s) => s[1]), 0, W, { n: 240, floor0: false }) });
  }, 'spectrum-match'],
  [1500, 60, (r) => {
    const W = pick(r, WINDOWS), n = pick(r, [2, 3]), odd = range(11, (i) => 2 * i + 1), build = (amp) => (x) => sum(odd.map((k) => amp(k) * sin((TAU * k * n * x) / W)));
    const all = { full: [(k) => 1 / k, 'the square wave itself, with every odd harmonic up to the 21st'], low: [(k) => (k <= 3 ? 1 / k : 0), 'the square wave with everything above its 3rd harmonic removed'], nofund: [(k) => (k === 1 ? 0 : 1 / k), 'the square wave with only its fundamental removed'], soft: [(k) => 1 / (k * k), 'a wave whose harmonics fall as $1/k^2$ instead of $1/k$'], no3: [(k) => (k === 3 ? 0 : 1 / k), 'the square wave with only its 3rd harmonic removed'] };
    const shown = sample(r, Object.keys(all), 4), at = int(r, 0, 3), key = shown[at];
    const why = { full: 'Flat tops and steep edges need all the harmonics: look for the trace with both', low: 'Without the fast harmonics there is nothing to sharpen the edges or flatten the tops: look for a rounded wave with one dip in each top', nofund: 'The fundamental carries the gross up and down. Without it the trace no longer sits high for half a cycle and low for the other half; what is left is the fast detail around each edge', soft: 'Harmonics that die away faster give a smoother wave: the edges lean over and the corners round off, with no ripple', no3: 'Taking one slow harmonic out of a square leaves the sharp edges alone but puts three slow bumps into each cycle' }[key];
    return pk(r, `A ${fx(n / W)} Hz square wave is a sum of sine waves at $k = 1, 3, 5, \\ldots$ times that frequency, with sizes $1/k$. These are its harmonics, and the one at $k = 1$ is the fundamental. Four related signals are drawn against time in seconds. Which trace is ${all[key][1]}?`, `Trace ${at + 1}`, range(4).filter((i) => i !== at).map((i) => `Trace ${i + 1}`),
      ['Slow sinusoids carry the gross shape; fast ones carry the edges and the fine detail', why, `That is trace ${at + 1}`], { show: stack(shown.map((k) => build(all[k][0])), 0, W, { n: 360, floor0: false }), data: { key, n } });
  }, 'harmonic-surgery'],
];
const winding = [
  [1500, 75, (r) => {
    const [f1, f2, f3] = sample(r, range(11, (i) => i + 2), 3), A = 2 * int(r, 1, 9), B = 2 * int(r, 1, 9), c = int(r, 1, 9), ph = pick(r, [30, 45, 60, 90, 120, 135, 150, -30, -45, -60, -90, -120, -135, -150]), q = int(r, 0, 2), ft = [0, f2, f3][q];
    return nums(`Wind $x(t) = ${c} + ${A}\\cos(2\\pi\\cdot ${f1}t ${ph < 0 ? '-' : '+'} ${abs(ph)}^\\circ) + ${B}${co(f2)}$ round the origin: $\\mu(f) = \\int_0^1 x(t)\\,e^{-j2\\pi f t}\\,dt$ is the centre of mass. Find $|\\mu(${f1})|$, the angle of $\\mu(${f1})$ in degrees, between $-180$ and $180$, and $|\\mu(${ft})|$.`, [[`$|\\mu(${f1})|$`, A / 2], ['Angle, degrees', ph], [`$|\\mu(${ft})|$`, [c, B / 2, 0][q]]],
      [`Winding at ${f1} Hz stops one of the two arrows that make up the ${f1} Hz cosine. Every other arrow in $x$ still spins a whole number of turns in the second, and averages to nothing`, `A cosine of amplitude ${A} is two arrows of length ${A / 2}. The stopped one is $${A / 2}e^{${ph < 0 ? '-' : ''}j${abs(ph)}^\\circ}$: length ${A / 2}, angle $${ph}^\\circ$`, q === 0 ? `Winding at 0 Hz does not turn anything: it is the plain average, ${c}` : q === 1 ? `At ${f2} Hz the same thing happens to the other cosine: $|\\mu| = ${B}/2 = ${B / 2}$` : `$x$ has nothing at ${f3} Hz, so every arrow keeps spinning and the centre of mass stays at the origin`, 'The centre of mass moves off the origin only when the winding speed matches a frequency that is really there'], { data: { c, A, B, f1, f2, ph, ft } });
  }, 'winding-centre'],
  [1750, 90, (r) => {
    const [a0, b0, h] = pick(r, PY), s1 = pick(r, [1, -1]), s2 = pick(r, [1, -1]), k = int(r, 1, 4), a = a0 * s1 * k, b = b0 * s2 * k, [f, g] = sample(r, range(14, (i) => i + 2), 2), c = int(r, -6, 6);
    return nums(`A real signal is wound round the origin: $\\mu(f) = \\int_0^1 x(t)\\,e^{-j2\\pi f t}\\,dt$. The result is $\\mu(0) = ${c}$, $\\mu(${f}) = ${cx(a / 2, -b / 2)}$, and zero at every other whole number $f \\ge 0$. So $x(t) = c + a${co(f)} + b${si(f)}$. Find $c$, $a$, $b$ and the amplitude of the ${f} Hz component.`, [['$c$', c], ['$a$', a], ['$b$', b], ['Amplitude', h * k]],
      [`Winding at 0 Hz is the plain average, so $c = ${c}$`, `Winding at ${f} Hz stops the forward arrow of each ${f} Hz term. For $a\\cos$ that arrow is $\\tfrac{a}{2}$; for $b\\sin$ it is $\\tfrac{b}{2j} = -\\tfrac{b}{2}j$`, `So $\\mu(${f}) = \\tfrac{a}{2} - \\tfrac{b}{2}j = ${cx(a / 2, -b / 2)}$: $a = ${a}$, and $b = ${b}$ with the sign flipped`, `The amplitude is twice the distance of $\\mu$ from the origin: $2\\sqrt{${fx((a / 2) ** 2)} + ${fx((b / 2) ** 2)}} = ${h * k}$. The length says how much, the angle says when`], { data: { f, g, mu: [a / 2, -b / 2] } });
  }, 'winding-back'],
];
const beatsMore = [
  [1500, 75, (r) => {
    const W = pick(r, WINDOWS), n0 = int(r, 8, 16), d = pick(r, [2, 4]), A = int(r, 1, 12) / 2, f1 = (n0 - d / 2) / W, f2 = (n0 + d / 2) / W;
    return nums('The plot shows $A\\cos(2\\pi f_1 t) + A\\cos(2\\pi f_2 t)$ with $f_1 < f_2$, against $t$ in seconds. Find $A$, $f_1$ and $f_2$.', [['$A$', A], ['$f_1$, Hz', f1], ['$f_2$, Hz', f2]],
      [`The tallest peaks are where the two cosines line up, at $2A = ${2 * A}$. So $A = ${A}$`, `The loudness swells ${d} times in ${W} s: the two frequencies differ by $${d}/${W} = ${fx(d / W)}$ Hz`, `Count the fast cycles across the whole plot: ${n0} in ${W} s. The fast wiggle runs at the average of the two frequencies, $${n0}/${W} = ${fx(n0 / W)}$ Hz`, `Average ${fx(n0 / W)} and difference ${fx(d / W)}: $f_1 = ${fx(f1)}$ Hz and $f_2 = ${fx(f2)}$ Hz. The spectrum has only those two lines`],
      { show: { plot: { x: [0, W], y: [-2 * A - 1, 2 * A + 1], curves: [range(601, (i) => [round((W * i) / 600, 9), round(A * cos((TAU * (n0 - d / 2) * i) / 600) + A * cos((TAU * (n0 + d / 2) * i) / 600), 4)])] } } });
  }, 'beats-plot'],
  [1900, 100, (r) => {
    const D = int(r, 2, 9), f1 = int(r, 100, 1500), f2 = f1 + D, f0 = f1 + D / 2, h = fx(D / 2);
    const l1 = (e) => `So $${co(f1)} + ${co(f2)} = 2${co(e)}\\,${co(f0)}$`, l2 = (e, n) => `The slow factor $2${co(e)}$ ${n === 2 * e ? `is largest in size twice in each of its cycles, so the loudness swells ${fx(n)} times a second` : `completes ${fx(e)} cycle${e === 1 ? '' : 's'} a second, so the loudness swells ${n === 1 ? 'once' : `${fx(n)} times`} a second`}`, l3 = `Rewriting a signal does not change its spectrum: there are two lines, at ${f1} and ${f2} Hz, and nothing at ${D} Hz or at ${fx(f0)} Hz`;
    const good = [`The two tones sit ${h} Hz either side of their average, ${fx(f0)} Hz`, l1(D / 2), l2(D / 2, D), l3];
    const slips = [
      { at: 1, lines: [l1(D), l2(D, 2 * D), l3], why: 'Adding two cosines gives the cosine of half their difference times the cosine of their average, not of the whole difference.', fix: good[1], env: D, swells: 2 * D, spec: [f1, f2] },
      { at: 2, lines: [l2(D / 2, D / 2), l3], why: 'Loudness follows the size of the slow factor, not its sign, and the size peaks twice in every cycle.', fix: good[2], env: D / 2, swells: D / 2, spec: [f1, f2] },
      { at: 3, lines: [`So the spectrum has two lines, at ${h} Hz and at ${fx(f0)} Hz, the two frequencies in the product`], why: 'A product of two cosines is not a line at each one’s frequency. Multiplying out gives back the two original lines and nothing else.', fix: good[3], env: D / 2, swells: D, spec: [D / 2, f0] },
    ];
    const s = slip(r, `The lines describe the sound of a ${f1} Hz tone and a ${f2} Hz tone of equal size played together.`, good, slips, { spare: ['Two cosines of different frequencies cannot be added into one signal.'] }); if (!s) return null;
    const u = s.data.bad < 0 ? { env: D / 2, swells: D, spec: [f1, f2] } : slips[s.data.slip]; s.data = { ...s.data, f1, f2, env: u.env, swells: u.swells, spec: u.spec }; return s;
  }, 'beats-flaw'],
];
const arrows = [
  [1350, 60, (r) => {
    const [f, g] = sample(r, [5, 10, 20, 25, 30, 40, 50, 60, 100, 120, 250, 400], 2), A = 2 * int(r, 1, 9), B = int(r, 0, 6), c = int(r, 0, 5), ph = pick(r, [20, 30, 40, 45, 60, 70, 90, 110, 120, 135, 150]) * pick(r, [1, -1]);
    return nums(`Write $x(t) = ${terms([[c, ''], [A, `\\cos(2\\pi\\cdot ${f}t ${ph < 0 ? '-' : '+'} ${abs(ph)}^\\circ)`], [B, co(g)]])}$ as a sum of spinning arrows $X_k e^{j2\\pi f_k t}$, allowing negative frequencies. How many arrows are needed? For the arrow at $-${f}$ Hz, give its length and its angle at $t = 0$, in degrees between $-180$ and $180$.`, [['Arrows', (c ? 1 : 0) + 2 + (B ? 2 : 0)], ['Length', A / 2], ['Angle, degrees', -ph]],
      [`Each real cosine is two arrows turning opposite ways, one at $+f$ and one at $-f$${c ? '. The constant is one arrow that does not turn, at 0 Hz' : ''}`, `That makes ${(c ? 1 : 0) + 2 + (B ? 2 : 0)} arrows in all`, `$${A}\\cos(\\theta) = ${A / 2}e^{j\\theta} + ${A / 2}e^{-j\\theta}$ with $\\theta = 2\\pi\\cdot ${f}t ${ph < 0 ? '-' : '+'} ${abs(ph)}^\\circ$. The second arrow is $${A / 2}e^{${ph < 0 ? '+' : '-'}j${abs(ph)}^\\circ}e^{-j2\\pi\\cdot ${f}t}$`, `The twin at $-${f}$ Hz has the same length, ${A / 2}, and the opposite angle, $${-ph}^\\circ$. Mirror-image arrows are what keep the sum real`], { data: { c, A, B, f, g, ph } });
  }, 'two-arrows'],
  [1550, 60, (r) => {
    const [f, g] = sample(r, [5, 10, 20, 30, 50, 60, 100, 120, 400], 2), m = int(r, 2, 9), k = int(r, 1, 9), th = pick(r, [30, 40, 45, 60, 120, 135]), e = (s) => `${m}e^{${s}j${th}^\\circ}`, P = (v) => [v, 0], pol = (s) => [m * cos((s * th * PI) / 180), m * sin((s * th * PI) / 180)];
    const row = (L) => L.map(([q, , , w]) => `$${q > 0 ? '+' : q < 0 ? '-' : ''}${abs(q)}$ Hz: $${w}$`).join(', '), mk = (L, ok, why) => [row(L), ok, why, L.map(([q, re, im]) => [q, re, im])];
    const st = [
      mk([[f, ...pol(1), e('')], [-f, ...pol(-1), e('-')]], 1, 'Equal lengths and opposite angles: the two arrows are mirror images, so their imaginary parts always cancel.'),
      mk([[f, ...pol(1), e('')], [-f, ...pol(1), e('')]], 0, 'The twin must have the opposite angle. With the same angle the imaginary parts do not cancel.'),
      mk([[f, ...P(m), `${m}`], [-f, ...P(m + k), `${m + k}`]], 0, 'The arrows have different lengths, so their up-and-down parts cannot cancel.'),
      mk([[f, 0, m, `${m}j`], [-f, 0, -m, `-${m}j`]], 1, `$${m}j$ and $-${m}j$ are conjugates. The sum is $-${2 * m}\\sin$, which is real.`),
      mk([[f, 0, m, `${m}j`], [-f, 0, m, `${m}j`]], 0, `The twin of $${m}j$ must be $-${m}j$. This sum is $${2 * m}j\\cos$, which is purely imaginary.`),
      mk([[f, ...P(m), `${m}`]], 0, 'One arrow on its own traces a circle. It has no twin to cancel its imaginary part.'),
      mk([[0, ...P(-k), `-${k}`]], 1, 'An arrow at 0 Hz does not turn, and this one lies on the real axis.'),
      mk([[0, 0, k, `${k}j`]], 0, 'An arrow at 0 Hz is its own twin, so it must be a real number.'),
      mk([[f, ...P(m), `${m}`], [-f, ...P(m), `${m}`], [g, ...P(-k), `-${k}`], [-g, ...P(-k), `-${k}`]], 1, 'Each pair is a matched pair with real weights: two cosines.'),
      mk([[f, ...P(m), `${m}`], [-g, ...P(m), `${m}`]], 0, `The arrow at $+${f}$ Hz needs its twin at $-${f}$ Hz, not at $-${g}$ Hz.`),
    ];
    return tick(r, 'Each row lists every line of a two-sided spectrum: a frequency and the complex weight of the arrow spinning there. Which rows describe a real signal?', st, { head: 'Lines', word: 'real' });
  }, 'real-or-not'],
  [1700, 75, (r) => {
    const a = int(r, 1, 12), b = int(r, 1, 12), f = pick(r, [2, 3, 5, 8, 10, 20, 25, 40, 50, 60, 100, 250]); if (a === b) return null;
    return nums(`A complex signal is $x(t) = ${a}e^{j2\\pi\\cdot ${f}t} + ${b}e^{-j2\\pi\\cdot ${f}t}$. Find the largest and the smallest value of $|x(t)|$, and how many times a second $|x(t)|$ reaches its largest value.`, [['Largest', a + b], ['Smallest', abs(a - b)], ['Times a second', 2 * f]],
      [`Two arrows of lengths ${a} and ${b} turn opposite ways at ${f} turns a second`, `When they point the same way the lengths add: ${a + b}. When they point opposite ways they subtract: ${abs(a - b)}`, `Seen from one arrow, the other turns at $2 \\times ${f}$ turns a second, so they line up ${2 * f} times a second`, `The lengths differ, so the imaginary parts do not cancel and the signal is not real. Its tip traces an ellipse, with $\\operatorname{Re} = ${a + b}\\cos$ and $\\operatorname{Im} = ${a - b}\\sin$`], { data: { a, b, f } });
  }, 'unequal-arrows'],
];
const traps = [
  [1300, 55, (r) => {
    const f = pick(r, [20, 25, 50, 60, 100, 125, 200]), T = pick(r, [4, 5, 8, 10, 20, 40, 50]), lie = r() < 0.5, lie2 = r() < 0.5, lie3 = r() < 0.5, lie4 = r() < 0.5, n = int(r, 3, 12), secs = pick(r, [2, 4, 5]), f0 = pick(r, [50, 100, 200, 250]), D = int(r, 2, 6), hk = pick(r, [2, 3, 4, 5, 6, 7]);
    const st = [
      [`$\\cos(${2 * f}\\pi t)$, with $t$ in seconds, completes ${lie ? 2 * f : f} cycles a second`, !lie, `$${2 * f}\\pi$ is in radians a second. Dividing by $2\\pi$ gives ${f} Hz.`, ['hz', 2 * f, lie ? 2 * f : f]],
      [`A signal that repeats every ${T} ms has angular frequency $${lie2 ? 1000 / T : 2000 / T}\\pi$ rad/s`, !lie2, `$f = 1/T = ${1000 / T}$ Hz, and $\\omega = 2\\pi f = ${2000 / T}\\pi$ rad/s.`, ['omega', T, lie2 ? 1000 / T : 2000 / T]],
      [`${n} upward zero crossings in ${secs} s suggest a frequency near ${fx(lie3 ? n * secs : n / secs, 2)} Hz`, !lie3, `One upward crossing per cycle: ${n} cycles in ${secs} s is ${fx(n / secs, 2)} Hz.`, ['zc', n, secs, round(lie3 ? n * secs : n / secs, 2)]],
      [`A ${f0} Hz square wave that spends equal time high and low has a spectral line at ${hk * f0} Hz`, hk % 2 === 1, `Only odd harmonics appear: ${f0}, ${3 * f0}, ${5 * f0}, ${7 * f0} Hz and so on.`, ['sq', hk]],
      [`Two tones at ${f0 * 4} and ${f0 * 4 + D} Hz played together have a spectral line at ${D} Hz`, 0, `The loudness throbs ${D} times a second, but the spectrum still holds only the two tones. An envelope seen in time need not be a line.`, ['fact', 'beatline']],
      [`A signal with period ${T} ms can have spectral lines only at multiples of ${lie4 ? 2000 / T : 1000 / T} Hz`, !lie4, `Lines sit at multiples of $1/T = ${1000 / T}$ Hz.`, ['comb', T, lie4 ? 2000 / T : 1000 / T]],
      ['A single click that never repeats has a spectrum made of separate lines', 0, 'Separate lines belong to signals that repeat. A one-off event spreads its energy over a continuous range.', ['fact', 'clickline']],
      ['A very short click spreads over a wider band of frequencies than a long steady tone', 1, 'Brief in time means broad in frequency: it takes many frequencies working together to make something sharp.', ['fact', 'brief']],
      ['The spectrum of a real signal has lines of equal height at $+f$ and $-f$', 1, 'Each real sinusoid is two mirror-image arrows of equal length.', ['fact', 'mirror']],
      ['Two instruments playing the same note have the same spectrum', 0, 'They share a fundamental, so the pitch matches, but the strengths of the harmonics differ. That recipe is the timbre.', ['fact', 'timbre']],
      ['A filter can separate two sounds that overlap in time, as long as they sit in different frequency bands', 1, 'That is the third reason for working in frequency: what is tangled in time can be apart in the spectrum.', ['fact', 'separate']],
      ['The spectrum of a wrist accelerometer can show which finger tapped, given enough resolution', 0, 'Frequency analysis sharpens what the sensor captured. Single finger joints barely move the wrist, so that information was never recorded.', ['fact', 'finger']],
    ];
    return tick(r, 'Which of these statements are true?', st);
  }, 'frequency-traps'],
];

export default [
  { ch: 5, id: 'spectrum-by-eye', name: 'Reading and matching spectra', lesson: '5.1', rungs: lines },
  { ch: 5, id: 'winding', name: 'The winding machine', lesson: '7', rungs: winding },
  { ch: 5, id: 'beats', rungs: beatsMore },
  { ch: 5, id: 'two-arrows', name: 'Negative frequency', lesson: '4.2', rungs: arrows },
  { ch: 5, id: 'frequency-sense', name: 'Frequency: units and traps', lesson: '4.1', rungs: traps },
];
