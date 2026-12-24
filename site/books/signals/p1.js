// Signal processing, deeper pass. Part I: signals and the geometry of functions (chapters 1 to 4).
import { C, PI, RAD, TAU, abs, big, cap, ceil, cos, curve, cx, en, dot, flaw, floor, fx, gcd, hypot, int, lcm, linePlot, list, max, min, nonzero, num, nums, order, pick, piFrac, pk, plus, range, round, sample, say, seq, shuffle, sin, slip, sqrt, stack, stemPlot, sum, terms, tick, txt } from './lib.js';
import more from './p1b.js';

// ================================================================ Chapter 1
const VIDEO = [[40, 30], [80, 60], [64, 48], [100, 50], [32, 24], [50, 40], [120, 80], [60, 40], [20, 10], [30, 20], [90, 60], [100, 80], [48, 32], [80, 40]];
const anatomy = [
  [1100, 45, (r) => {
    const k = int(r, 0, 5), fs = pick(r, [8000, 11025, 16000, 22050, 32000, 44100, 48000, 96000]), n = int(r, 2, 16), [W, H] = pick(r, VIDEO), F = pick(r, [10, 15, 20, 25, 30, 50]), ifs = pick(r, [25, 50, 100, 125, 200, 250, 400, 500, 800, 1600]), parts = int(r, 1, 3), g = [pick(r, [10, 20, 30, 40]), pick(r, [10, 20, 30]), pick(r, [5, 10, 20, 40])], V = pick(r, [2, 4, 5, 10, 20]), T = pick(r, [1, 2, 5, 10]), inT = T === 1 ? 'each second' : `in ${T} seconds`;
    const [what, dom, val, rate, why, how] = [
      [`${n} microphones in a room, each sampled ${say(fs)} times a second`, 1, n, n * fs, 'Every microphone listens along the same single axis, time', `${n} × ${say(fs)}`],
      [`a wrist band with a three-axis accelerometer${parts > 1 ? ', a three-axis gyroscope' : ''}${parts > 2 ? ' and a three-axis magnetometer' : ''}, all read ${ifs} times a second`, 1, 3 * parts, 3 * parts * ifs, 'However many sensors there are, the only thing they vary along is time', `${3 * parts} × ${ifs}`],
      [`a colour video of ${W} by ${H} pixels at ${F} frames a second`, 3, 3, 3 * W * H * F, 'A value is found by naming a column, a row and a moment: two of space and one of time', `3 × ${W} × ${H} × ${F}`],
      [`a greyscale video of ${W} by ${H} pixels at ${F} frames a second`, 3, 1, W * H * F, 'A value is found by naming a column, a row and a moment: two of space and one of time', `${W} × ${H} × ${F}`],
      [`a pair of greyscale cameras side by side, each giving ${W} by ${H} pixels at ${F} frames a second`, 3, 2, 2 * W * H * F, 'Both cameras share the same grid and the same clock: two of space and one of time', `2 × ${W} × ${H} × ${F}`],
      [`a scanner that measures tissue density on a ${g[0]} by ${g[1]} by ${g[2]} grid of points and repeats the whole scan ${V} times a second`, 4, 1, g[0] * g[1] * g[2] * V, 'A value is found by naming three positions in space and a moment', `${g[0]} × ${g[1]} × ${g[2]} × ${V}`],
    ][k];
    return nums(`Treat ${what} as one signal. Give the dimension of its domain, the number of values it has at each point of the domain, and how many numbers it produces ${inT}.`, [['Domain dimension', dom], ['Values at each point', val], [`Numbers ${inT}`, rate * T]],
      [`${why}: the domain has dimension ${dom}`, `At each point of the domain there ${val === 1 ? 'is one value' : `are ${val} values`}. Channels belong to the value, not to the domain`, `${how}${T > 1 ? ` × ${T}` : ''} = ${say(rate * T)} numbers ${inT}`], { data: { k, fs, n, W, H, F, ifs, parts, g, V, T } });
  }, 'anatomy-count'],
  [1450, 60, (r) => {
    const a = pick(r, [1, 1.5, 2, 2.5, 3, 4]), b = pick(r, [1, 1.5, 2, 2.5, 3]), c = int(r, -1, 1), d = int(r, -1, 1);
    const KIND = {
      sin: [(t) => sin(TAU * t), `${b}\\sin(2\\pi t)`, 'The channels are a quarter of a cycle apart: when one is at an extreme the other is at its centre. The point runs once round an upright ellipse'],
      cos: [(t) => cos(TAU * t), `${b}\\cos(2\\pi t)`, 'The channels rise and fall together, so the point runs up and down one straight line that climbs to the right'],
      ncos: [(t) => -cos(TAU * t), `-${b}\\cos(2\\pi t)`, 'One channel is highest when the other is lowest, so the point runs along a straight line that falls to the right'],
      sin2: [(t) => sin(2 * TAU * t), `${b}\\sin(4\\pi t)`, 'Channel 2 makes two cycles while channel 1 makes one, and both pass their centres together: a figure of eight'],
      cos2: [(t) => cos(2 * TAU * t), `${b}\\cos(4\\pi t)`, 'Since $\\cos 4\\pi t = 2\\cos^2 2\\pi t - 1$, channel 2 depends only on where channel 1 is: the point runs back and forth along a parabola'],
      tilt: [(t) => cos(TAU * t - PI / 4), `${b}\\cos(2\\pi t - 45^\\circ)`, 'The channels are neither in step nor a quarter of a cycle apart, so the ellipse is tilted'],
    };
    const names = shuffle(r, Object.keys(KIND)).slice(0, 4), right = names[0], x2 = (k) => `$x_2(t) = ${terms([[d, ''], [KIND[k][1].startsWith('-') ? -b : b, KIND[k][1].replace(/^-?[\d.]+/, '')]])}$`;
    const path = range(121, (i) => [round(c + a * cos((TAU * i) / 120), 4), round(d + b * KIND[right][0](i / 120), 4)]);
    return pk(r, `Channel 1 is $x_1(t) = ${terms([[c, ''], [a, '\\cos(2\\pi t)']])}$ for $0 \\le t \\le 1$. The picture plots channel 2 up the page against channel 1 across it. Which signal is channel 2?`, x2(right), names.slice(1).map(x2),
      [KIND[right][2], 'Time is hidden in the motion along the path. Its shape shows how the two channels are related, which is what a gesture recogniser looks at'], { show: { plot: { x: [c - a - 0.5, c + a + 0.5], y: [d - b - 0.5, d + b + 0.5], curves: [path] } }, data: { a, b, c, d, names } });
  }, 'anatomy-path'],
];

const POWER_CLASS = ['Finite energy, zero average power', 'Infinite energy, zero average power', 'Infinite energy, finite average power above zero', 'Infinite energy, infinite average power'];
const energyMore = [
  [1100, 30, (r) => {
    const k = int(r, 0, 2), a = nonzero(r, -6, 6), b = int(r, 2, 5), E = b * int(r, 1, 12), d = int(r, 1, 20); if (abs(a) === 1) return null;
    if (k === 0) return num(`A burst $x[n]$ has energy ${E}. What is the energy of $y[n] = ${a}\\,x[n - ${d}]$?`, a * a * E, ['A delay moves the samples without changing them, so it leaves the energy alone', `Scaling every sample by $${a}$ scales every square by ${a * a}: $${a * a} \\times ${E} = ${a * a * E}$`], { data: { k, a, b, E, d } });
    if (k === 1) return num(`A pulse $x(t)$ has energy ${E}. What is the energy of $y(t) = ${a}\\,x(${b}t)$?`, (a * a * E) / b, [`$x(${b}t)$ runs ${b} times as fast, so each value lasts $\\frac{1}{${b}}$ as long: the energy falls to $${E}/${b} = ${E / b}$`, `Scaling by $${a}$ multiplies the squares by ${a * a}: $${a * a} \\times ${E / b} = ${(a * a * E) / b}$`], { data: { k, a, b, E, d } });
    return num(`A pulse $x(t)$ has energy ${E}. What is the energy of $y(t) = ${a}\\,x(-t/${b})$?`, a * a * E * b, [`Reversing time changes nothing about the size. Dividing $t$ by ${b} makes each value last ${b} times as long: the energy rises to $${b} \\times ${E} = ${b * E}$`, `Scaling by $${a}$ multiplies the squares by ${a * a}: $${a * a} \\times ${b * E} = ${a * a * E * b}$`], { data: { k, a, b, E, d } });
  }, 'energy-scale'],
  [1500, 70, (r) => {
    const v = int(r, 0, 2), A = 2 * int(r, 1, 5), B = 2 * int(r, 1, 5), c = int(r, 1, 7), f1 = int(r, 2, 30), f2 = int(r, 2, 30), ph = pick(r, [30, 45, 60, 90, 120, 135]), g = gcd(f1, f2); if (f1 === f2 || (v === 1 && A === B)) return null;
    if (v === 0) { const P = c * c + (A * A) / 2; return order(`The average power of $x(t) = ${c} + ${A}\\cos(2\\pi\\cdot ${f1}t + ${ph}^\\circ)$ is ${P}.`, [`Square it, writing $\\theta = 2\\pi\\cdot ${f1}t + ${ph}^\\circ$: $x^2 = ${c * c} + ${2 * c * A}\\cos\\theta + ${A * A}\\cos^2\\theta$`, `Replace $\\cos^2\\theta$ by $\\tfrac12 + \\tfrac12\\cos 2\\theta$: $x^2 = ${P} + ${2 * c * A}\\cos\\theta + ${(A * A) / 2}\\cos 2\\theta$`, `Average over $\\frac{1}{${f1}}$ s. In that time $\\cos\\theta$ completes one whole cycle and $\\cos 2\\theta$ two, so both average to zero`, `Only the constant survives the averaging: $P = ${P}$`], ['Squaring makes a constant, a term at the tone’s frequency and a squared cosine', 'The squared cosine is a constant plus a cosine at twice the frequency', 'Any cosine averages to zero over whole cycles, so the power is the constant part: the offset squared plus half the amplitude squared'], { data: { v, A, B, c, f1, f2, ph } }); }
    if (v === 1) { const P = (A * A + B * B) / 2; return order(`The average power of $x(t) = ${A}\\cos\\theta + ${B}\\sin\\theta$, with $\\theta = 2\\pi\\cdot ${f1}t$, is ${P}.`, [`Square it: $x^2 = ${A * A}\\cos^2\\theta + ${2 * A * B}\\cos\\theta\\sin\\theta + ${B * B}\\sin^2\\theta$`, `Use $\\cos^2\\theta = \\tfrac12 + \\tfrac12\\cos 2\\theta$, $\\sin^2\\theta = \\tfrac12 - \\tfrac12\\cos 2\\theta$ and $2\\cos\\theta\\sin\\theta = \\sin 2\\theta$: $x^2 = ${P} ${A > B ? '+' : '-'} ${abs(A * A - B * B) / 2}\\cos 2\\theta + ${A * B}\\sin 2\\theta$`, `Average over $\\frac{1}{${f1}}$ s, in which $\\cos 2\\theta$ and $\\sin 2\\theta$ each complete two whole cycles and average to zero`, `Only the constant survives the averaging: $P = ${P}$`], ['Squaring gives two squares and a cross term', 'Every piece becomes a constant or a sinusoid at twice the frequency', 'The cross term averages to nothing, so the powers of the cosine and the sine simply add'], { data: { v, A, B, c, f1, f2, ph } }); }
    const P = (A * A + B * B) / 2;
    return order(`The average power of $x(t) = ${A}\\cos\\theta_1 + ${B}\\cos\\theta_2$, with $\\theta_1 = 2\\pi\\cdot ${f1}t$ and $\\theta_2 = 2\\pi\\cdot ${f2}t$, is ${P}.`, [`Square it: $x^2 = ${A * A}\\cos^2\\theta_1 + ${B * B}\\cos^2\\theta_2 + ${2 * A * B}\\cos\\theta_1\\cos\\theta_2$`, `The squares are $${(A * A) / 2}(1 + \\cos 2\\theta_1)$ and $${(B * B) / 2}(1 + \\cos 2\\theta_2)$, and the cross term is $${A * B}[\\cos(\\theta_1 - \\theta_2) + \\cos(\\theta_1 + \\theta_2)]$`, `Those four cosines have frequencies ${2 * f1}, ${2 * f2}, ${abs(f1 - f2)} and ${f1 + f2} Hz, each a whole multiple of ${g} Hz, so each averages to zero over ${g === 1 ? '1 s' : `$\\frac{1}{${g}}$ s`}`, `Only the constants survive the averaging: $P = ${(A * A) / 2} + ${(B * B) / 2} = ${P}$`], ['Squaring gives two squares and a cross term', 'The cross term of two different frequencies is a pair of cosines at the sum and difference frequencies', 'Nothing constant comes from the cross term, so the powers of tones at different frequencies add'], { data: { v, A, B, c, f1, f2, ph } });
  }, 'power-proof'],
  [1700, 70, (r) => {
    const a = nonzero(r, -5, 5), b = int(r, 2, 5), c = int(r, 1, 9), E = b * int(r, 1, 9), A = a * a; if (abs(a) === 1) return null;
    const l0 = `$x(t - ${c})$ is $x$ moved ${c} s later. Moving a signal in time leaves its energy at ${E}`, tail = (e, note) => `Multiplying by $${a}$ multiplies $|x|^2$ by ${A}${note ?? ''}: the energy is $${A} \\times ${e} = ${A * e}$`;
    const good = [l0, `Replacing $t$ by $${b}t$ plays it ${b} times as fast, so every value lasts $\\frac{1}{${b}}$ as long: the energy is $${E}/${b} = ${E / b}$`, tail(E / b)];
    const slips = [
      { at: 1, lines: [`Replacing $t$ by $${b}t$ packs ${b} times as much signal into each second: the energy is $${b} \\times ${E} = ${b * E}$`, tail(b * E)], why: `Playing it ${b} times as fast keeps the values but makes each last $\\frac{1}{${b}}$ as long, so the energy is divided by ${b}.`, fix: good[1], end: A * b * E },
      { at: 1, lines: [`Replacing $t$ by $${b}t$ changes when each value happens but not the values themselves, so the energy is still ${E}`, tail(E)], why: `Playing it ${b} times as fast keeps the values but makes each last $\\frac{1}{${b}}$ as long, so the energy is divided by ${b}.`, fix: good[1], end: A * E },
      ...[abs(a), ...(abs(a) > 2 ? [2 * abs(a)] : [])].map((m) => ({ at: 2, lines: [`Multiplying by $${a}$ multiplies the energy by ${m}: the energy is $${m} \\times ${E / b} = ${(m * E) / b}$`], why: `Energy adds up the square of the signal, so a gain of $${a}$ multiplies it by $${a < 0 ? `(${a})` : a}^2 = ${A}$.`, fix: good[2], end: (m * E) / b })),
    ];
    const s = slip(r, '', good, slips, { spare: ['A delay changes the energy, because the signal arrives later.', 'A negative gain makes the energy negative.'], data: { a, b, c, E } }); if (!s) return null;
    const end = s.data.bad < 0 ? (A * E) / b : slips[s.data.slip].end; s.claim = `If $x(t)$ has energy ${E}, then $y(t) = ${a}\\,x(${b}t - ${c})$ has energy ${end}.`; return s;
  }, 'energy-flaw'],
  [1950, 60, (r) => {
    const k = int(r, 0, 6), A = int(r, 1, 9), B = int(r, 1, 9), a = int(r, 1, 9), c = int(r, 1, 6), w = int(r, 2, 9), [pn, pd] = pick(r, [[1, 4], [1, 3], [1, 2], [3, 4], [1, 1], [3, 2], [2, 1]]), q = pick(r, [0.5, 1, 2]), p = pn / pd;
    const pw = (n, d) => (n === 1 && d === 2 ? `\\sqrt{${c} + t}` : n === d ? `${c} + t` : `(${c} + t)^{${d === 1 ? n : `${n}/${d}`}}`), e = (x) => `e^{-${x === 1 ? '' : x}t}`, te = r() < 0.5, two = A !== B && r() < 0.6;
    const [f, cls, why] = [
      [`\\dfrac{${A}}{${pw(pn, pd)}}`, p > 0.5 ? 0 : 1, p > 0.5 ? `$x^2$ falls like $t^{-${fx(2 * p)}}$, faster than $1/t$, so its integral settles: finite energy, and finite energy spread over all time averages to nothing` : p === 0.5 ? `$x^2 = ${A * A}/(${c} + t)$, whose integral grows like $\\ln T$: without limit, so the energy is infinite. But $\\ln T / T \\to 0$, so the average power is zero. It is neither an energy signal nor a power signal` : `$x^2$ falls like $t^{-${fx(2 * p)}}$, more slowly than $1/t$, so its integral grows like $T^{${fx(1 - 2 * p)}}$ without limit. Dividing by $T$ still gives zero: neither an energy signal nor a power signal`],
      [`${A === 1 ? '' : A}${te ? 't\\,' : ''}${e(a)}`, 0, `The exponential beats any power of $t$: $x^2$ dies away fast enough for its integral to be finite, and a finite energy averaged over all time is zero power`],
      [two ? `${A} - ${B === 1 ? '' : B}${e(a)}` : A === 1 ? `1 - ${e(a)}` : `${A}(1 - ${e(a)})`, 2, `It settles at ${A} and stays, so the energy grows without limit. $x^2$ tends to ${A * A} for $t > 0$ and is 0 before, so the average power is finite and above zero`],
      [`${A === 1 ? '' : A}\\cos(${w}t) + ${B}`, 2, `It never dies away, so the energy is infinite. Over $t > 0$ the mean square is $${B * B} + ${A * A}/2$, a finite number above zero`],
      [`${A === 1 ? '' : A}${q === 0.5 ? '\\sqrt{t}' : q === 1 ? 't' : 't^2'} + ${B}`, 3, `$x^2$ itself grows without limit, so even the average of $x^2$ over a long stretch grows without limit`],
      [`${A === 1 ? '' : A}${e(a)} + ${B}`, 2, `The decaying part has finite energy and adds nothing to the long-run average. The constant ${B} remains for ever: infinite energy, finite power`],
      [`\\dfrac{${A}}{${c} + t} + \\dfrac{${B}}{${pw(1, pick(r, [3, 4]))}}`, 1, 'The slower term decides. Its square falls more slowly than $1/t$, so the energy is infinite, yet the average over all time still tends to zero'],
    ][k];
    return pk(r, `For $t \\ge 0$, $x(t) = ${f}$, and $x(t) = 0$ before that. Energy is the total of $x^2$ over all time, and average power is the mean of $x^2$ over all time. Which describes it?`, POWER_CLASS[cls], POWER_CLASS.filter((_, i) => i !== cls), [`Energy is $\\int |x|^2\\,dt$ over all time; average power is that integral over a stretch of length $T$, divided by $T$, as $T$ grows`, why], { data: { k, A, B, a, c, w, p, q, te, two, f } });
  }, 'power-class'],
];

const TASKS = {
  represent: ['Choose how many samples a second to store', 'Decide how many bits each sample gets', 'Decide whether to keep a recording in mono or in stereo', 'Choose the range and step size of a converter', 'Pack a recording into fewer bytes with nothing lost', 'Decide which of nine sensor channels to log'],
  transform: ['Rewrite one second of audio as the strengths of its frequencies', 'Turn a window of samples into a spectrum', 'Re-express a chord as the set of frequencies it contains', 'Rewrite an image as a sum of striped patterns', 'Change a signal from samples in time to coefficients on sinusoids'],
  filter: ['Remove the constant pull of gravity from an accelerometer axis', 'Take mains hum out of a heart recording', 'Smooth away high-frequency hiss', 'Keep the slow gesture band and reject fast tremor', 'Remove slow drift from a gyroscope reading', 'Cut everything above 20 Hz from a motion signal'],
  analyse: ['Measure the dominant frequency of a tremor', 'Measure the energy of a burst', 'Measure how strongly two channels move together', 'Find the heart rate in a heart recording', 'Estimate the noise level of a sensor at rest', 'Measure how long a burst lasts'],
  recognise: ['Decide whether a gesture was a flick or a twist', 'Decide whether a spike is a heartbeat or an artefact', 'Name the word spoken in a clip', 'Tell a single tap from a double tap', 'Decide which of five stored gestures just happened', 'Decide that the wearer has fallen over'],
};
const WHY = { represent: 'It is about how the signal is stored or described', transform: 'It re-expresses the same signal in another form', filter: 'It keeps part of the signal and removes the rest', analyse: 'It measures a property of the signal', recognise: 'It decides what the signal means' };
const vocabulary = [
  [1050, 40, (r) => {
    const cat = pick(r, Object.keys(TASKS)), k = int(r, 0, 2), others = Object.keys(TASKS).filter((x) => x !== cat), st = [...sample(r, TASKS[cat], k).map((s) => [s, true, `${WHY[cat]}: ${cat}.`, cat]), ...shuffle(r, others.flatMap((o) => TASKS[o].map((s) => [s, false, `${WHY[o]}: ${o}.`, o]))).slice(0, 4 - k)];
    return tick(r, `Represent: choose how to store it. Transform: rewrite it in another form, such as its frequencies. Filter: keep part of it and remove the rest. Analyse: measure a property. Recognise: decide what it means. Which of these tasks ${cat} a signal?`, st, { head: 'Task', word: `a task of the "${cat}" kind`, data: { cat } });
  }, 'five-questions'],
  [1300, 50, (r) => {
    const fs = pick(r, [50, 100, 200, 250, 400, 500]), b = int(r, 6, 12), Ts = 1000 / fs, n = int(r, 2, 9), wrong = r() < 0.5, lv = wrong ? 2 * b : 2 ** b, f2 = wrong ? fs * 2 : fs;
    const st = [
      [`Sampling at ${fs} Hz makes the values of a signal discrete`, 0, 'Sampling makes time discrete. Rounding the values is a separate step, quantisation.', ['f']],
      [`A signal sampled every ${Ts} ms has $f_s = ${f2}$ Hz`, f2 === fs, `$f_s = 1/T_s = 1000/${Ts} = ${fs}$ Hz.`, ['rate', Ts, f2]],
      [`${b === 8 || b === 11 ? 'An' : 'A'} ${b}-bit converter has ${say(lv)} levels`, lv === 2 ** b, `Each bit doubles the count: $2^{${b}} = ${2 ** b}$ levels.`, ['levels', b, lv]],
      ['A discrete-time signal must have values taken from a finite set of levels', 0, 'A sequence can hold any real values. Only quantisation limits them to a finite set.', ['f']],
      [`Recording with ${n} microphones instead of one raises the dimension of the domain`, 0, 'More microphones means more channels. The domain is still time alone.', ['f']],
      ['A colour photograph has a two-dimensional domain and three values at each point', 1, 'Position needs two numbers, and each position holds red, green and blue.', ['t']],
      ['A motion sensor on the wrist can report how far each finger is bent', 0, 'Curling a finger barely moves the wrist. Finger detail needs a muscle sensor on the forearm, or sensors on the fingers.', ['f']],
      ['A motion sensor on the wrist can tell a flick from a twist', 1, 'Those are movements of the whole hand, which is what the sensor measures.', ['t']],
      ['A signal that never changes carries no information beyond its one value', 1, 'Information lives in variation.', ['t']],
      ['A pure tone that never stops has finite energy', 0, 'Its square keeps adding up for ever. Its power, the energy per second, is finite.', ['f']],
      [`Multiplying every sample of a burst by ${n} multiplies its energy by ${wrong ? n : n * n}`, !wrong, `Energy sums the squares, so the factor is $${n}^2 = ${n * n}$.`, ['gain', n, wrong ? n : n * n]],
      ['The rounding error of a converter can be removed by sampling faster', 0, 'Sampling faster adds more samples, each still rounded to a level.', ['f']],
      ['A single flick of the wrist is better measured by its energy than by its average power', 1, 'It starts and stops, so its total is finite, and its average over all time is zero.', ['t']],
      ['A digital signal is discrete in time and in value', 1, 'It has been both sampled and quantised.', ['t']],
    ];
    return tick(r, 'Which of these statements are true?', st);
  }, 'vocabulary-traps'],
];

// ================================================================ Chapter 2
const basic = [
  [1200, 45, (r) => {
    const p = int(r, -2, 3), q = p + int(r, 2, 5), A = nonzero(r, -4, 4), B = nonzero(r, -5, 5), x = range(14, (i) => (i - 4 >= p ? A : 0) + (i - 4 >= q ? B : 0)); if (A + B === A || abs(A + B) > 6) return null;
    return nums('The stems show $x[n] = A\\,u[n - p] + B\\,u[n - q]$, where $u$ is the unit step and $p < q$. Find the four numbers.', [['$A$', A], ['$p$', p], ['$B$', B], ['$q$', q]],
      [`The signal first leaves zero at $n = ${p}$, where it jumps to ${A}: so $p = ${p}$ and $A = ${A}$`, `At $n = ${q}$ it changes from ${A} to ${A + B}. A second step of height $${A + B} - ${A < 0 ? `(${A})` : A} = ${B}$ switches on there: $q = ${q}$, $B = ${B}$`, 'Each step, once on, stays on. A level is the sum of all the steps that have started'], { show: stemPlot(x, { x: (i) => i - 4 }) });
  }, 'steps-read'],
  [1400, 60, (r) => {
    const x = list(r, 9, -3, 4), y = x.map((_, i) => sum(x.slice(0, i + 1))), [a, b] = sample(r, range(8, (i) => i + 1), 2).sort((u, v) => u - v); if (max(...y.map(abs)) > 9 || !x[0] || x[a] === x[b]) return null;
    return nums(`The stems show the running sum $y[n] = \\sum_{k \\le n} x[k]$ of a signal $x$ that is zero before $n = 0$. Find $x[0]$, $x[${a}]$ and $x[${b}]$.`, [['$x[0]$', x[0]], [`$x[${a}]$`, x[a]], [`$x[${b}]$`, x[b]]],
      ['Differencing undoes a running sum: $x[n] = y[n] - y[n-1]$', `$y[-1] = 0$, so $x[0] = y[0] = ${x[0]}$`, `$x[${a}] = ${y[a]} - ${y[a - 1] < 0 ? `(${y[a - 1]})` : y[a - 1]} = ${x[a]}$ and $x[${b}] = ${y[b]} - ${y[b - 1] < 0 ? `(${y[b - 1]})` : y[b - 1]} = ${x[b]}$`, 'This is how the impulse comes from the step, and the step from the ramp'], { show: stemPlot(y) });
  }, 'running-sum'],
  [1700, 80, (r) => {
    const t = int(r, 0, 2), c = nonzero(r, -15, 15), m = nonzero(r, -20, 20), a = int(r, -20, 20), b = a + int(r, 2, 16), sh = (k) => (k > 0 ? `n - ${k}` : k < 0 ? `n + ${-k}` : 'n'), cc = c === 1 ? '' : c === -1 ? '-' : c;
    if (t === 0) return order(`Let $r[n] = n\\,u[n]$ be the unit ramp and $x[n] = ${cc}r[${sh(m)}]$. Then $x[n] - x[n-1] = ${cc}u[${sh(m + 1)}]$.`, ['The ramp is the running sum of a step that starts one sample late: $r[n] = \\sum_{k \\le n} u[k - 1]$', `Moving it by ${abs(m)} and scaling by $${c}$: $x[n] = ${cc}\\sum_{k \\le n} u[${sh(m + 1).replace('n', 'k')}]$`, 'Subtracting $x[n-1]$ removes every term of that sum except the last, the one with $k = n$', `The last term is $${cc}u[${sh(m + 1)}]$, which is the claim`], ['A ramp accumulates a step, so differencing a ramp gives the step back', 'Shifting and scaling pass straight through the sum', 'A running sum minus the same sum one sample earlier leaves only the newest term'], { data: { t, c, m, a, b } });
    if (t === 1) return order(`$u[${sh(a)}] - u[${sh(b)}] = \\sum_{k=${a}}^{${b - 1}} \\delta[n - k]$, a row of ${b - a} impulses.`, [`A step is a row of impulses that never ends: $u[${sh(a)}] = \\sum_{k \\ge ${a}} \\delta[n - k]$`, `In the same way, the later step is $u[${sh(b)}] = \\sum_{k \\ge ${b}} \\delta[n - k]$`, `Subtract. Every impulse from $k = ${b}$ onwards is in both rows and cancels`, `The impulses left are those with $k = ${a}$ to $${b - 1}$`], ['Each step is a running total of impulses', 'Two steps that start at different times differ only between their starting points', 'So a rectangular pulse is one step minus a later one'], { data: { t, c, m, a, b } });
    return order(`Suppose a system turns each impulse $\\delta[n - k]$ into $${cc}\\delta[n - k - ${abs(m)}]$ and is linear. Then it turns any $x[n]$ into $${cc}x[n - ${abs(m)}]$.`, ['Write the input as a sum of impulses: $x[n] = \\sum_k x[k]\\,\\delta[n - k]$', `By linearity each term goes through separately, giving $y[n] = \\sum_k x[k]\\cdot ${c < 0 ? `(${c})` : c}\\,\\delta[n - ${abs(m)} - k]$`, `$\\delta[n - ${abs(m)} - k]$ is zero unless $k = n - ${abs(m)}$, so one term of the sum survives`, `That term is $${cc}x[n - ${abs(m)}]$`], ['Any signal is a sum of weighted impulses, one for each time slot', 'A linear system can be given the pieces one at a time', 'The impulse sifts out a single value, here the one from earlier'], { data: { t, c, m: abs(m), a, b } });
  }, 'impulse-proofs'],
];
const sifting = [
  [1300, 55, (r) => {
    const [p, q, s] = [int(r, -2, 3), int(r, -4, 4), int(r, -5, 5)], [a, b] = sample(r, range(13, (i) => i - 6), 2), A = nonzero(r, -4, 4), B = nonzero(r, -4, 4), lo = int(r, -7, 2), hi = lo + int(r, 3, 9), f = (t) => p * t * t + q * t + s, inA = a > lo && a < hi, inB = b > lo && b < hi;
    if ((!p && !q) || [a, b].some((v) => v === lo || v === hi) || (!inA && !inB) || (inA && inB && r() < 0.6)) return null;
    const d = (k, v) => `${k === 1 ? '' : k === -1 ? '-' : k}\\delta(t ${v < 0 ? `+ ${-v}` : `- ${v}`})`, ans = (inA ? A * f(a) : 0) + (inB ? B * f(b) : 0), F = terms([[p, 't^2'], [q, 't'], [s, '']]);
    return num(`Let $\\delta(t)$ be an impulse at $t = 0$: no width, and area 1. Evaluate $\\displaystyle\\int_{${lo}}^{${hi}} (${F})\\,\\big[${d(A, a)} ${B < 0 ? '-' : '+'} ${d(abs(B), b)}\\big]\\,dt$.`, ans,
      [`Each impulse picks out the value of $${F}$ at the place where it sits, but only if that place is inside the range from ${lo} to ${hi}`, `The impulse at $t = ${a}$ is ${inA ? `inside: it gives $${A} \\times ${f(a)} = ${A * f(a)}$` : 'outside, so it gives nothing'}`, `The impulse at $t = ${b}$ is ${inB ? `inside: it gives $${B} \\times ${f(b)} = ${B * f(b)}$` : 'outside, so it gives nothing'}`, `Total: ${ans}`], { data: { p, q, s, a, b, A, B, lo, hi } });
  }, 'sift-integral'],
];
const arg = (al, be) => `${{ 1: 't', '-1': '-t', 2: '2t', '-2': '-2t', 0.5: '\\tfrac{t}{2}', '-0.5': '-\\tfrac{t}{2}' }[al]} ${be < 0 ? `- ${-be}` : `+ ${be}`}`;
const timeMore = [
  [1500, 70, (r) => {
    const s0 = int(r, 0, 2), w = int(r, 2, 4), h = int(r, 1, 4), al = pick(r, [2, 0.5, -1, -2, -0.5, 1]), be = nonzero(r, -6, 6), ts = (s0 - be) / al, tp = (s0 + w - be) / al;
    const lo = floor(min(ts, tp)) - 1, hi = ceil(max(ts, tp)) + 1, path = al > 0 ? [[lo, 0], [ts, 0], [tp, h], [tp, 0], [hi, 0]] : [[lo, 0], [tp, 0], [tp, h], [ts, 0], [hi, 0]];
    const wrongs = [[al, -be], [1 / al, be], [-al, be], [al, be * al], [1 / al, -be], [-al, -be]].filter(([x, y]) => Number.isInteger(y) && y && (x !== al || y !== be)), opts = shuffle(r, wrongs.filter(([x, y], i) => wrongs.findIndex(([u, v]) => u === x && v === y) === i)).slice(0, 3); if (opts.length < 3) return null;
    return pk(r, `$x(t)$ is zero until $t = ${s0}$, climbs in a straight line to ${h} at $t = ${s0 + w}$, then drops straight back to zero. The plot shows $y(t)$. Which is it?`, `$x(${arg(al, be)})$`, opts.map(([x, y]) => `$x(${arg(x, y)})$`),
      [`Follow two landmarks of $x$: the start of the climb, where its argument is ${s0}, and the drop, where its argument is ${s0 + w}`, `In the plot the climb starts at $t = ${fx(ts)}$ and the drop is at $t = ${fx(tp)}$${al < 0 ? ', the other way round in time, so $t$ has a negative coefficient' : ''}`, `Check with the argument $${arg(al, be)}$: at $t = ${fx(ts)}$ it equals ${s0}, and at $t = ${fx(tp)}$ it equals ${s0 + w}`, 'Never judge a mixed shift and scale by eye. Put a landmark through the argument'], { show: { plot: { x: [lo, hi], y: [0, h + 0.5], curves: [path.map(([u, v]) => [round(u, 4), v])] } }, data: { s0, w, h, right: [al, be], opts } });
  }, 'transform-plot'],
  [1750, 90, (r) => {
    const a = pick(r, [-4, -3, -2, -1, -0.5, 0.5, 2, 3, 4]), b = nonzero(r, -9, 9), c = int(r, -6, 4), d = c + pick(r, [2, 4, 6, 8, 12]), e = [(c - b) / a, (d - b) / a].sort((u, v) => u - v);
    if (!e.every((v) => Number.isInteger(v * 2)) || (a === 1 && b === 0)) return null;
    return nums(`$x(t)$ is nonzero only for $${c} < t < ${d}$. The signal $y(t) = x(at + b)$ is nonzero only for $${fx(e[0])} < t < ${fx(e[1])}$, and it is $x$ played ${a < 0 ? 'backwards' : 'forwards'}. Find $a$ and $b$.`, [['$a$', a], ['$b$', b]],
      [`${a < 0 ? 'Backwards means $a < 0$, so the early edge of $y$ comes from the late edge of $x$' : 'Forwards means $a > 0$, so early edges match'}: $a(${fx(e[0])}) + b = ${a < 0 ? d : c}$ and $a(${fx(e[1])}) + b = ${a < 0 ? c : d}$`, `Subtract: $${fx(e[1] - e[0])}a = ${a < 0 ? c - d : d - c}$, so $a = ${a}$`, `Then $b = ${a < 0 ? d : c} - (${a})(${fx(e[0])}) = ${b}$`, `$y$ lasts ${fx(e[1] - e[0])} against ${d - c} for $x$: the ratio is $|a|$`], { data: { c, d, e } });
  }, 'transform-back'],
];
const periodMore = [
  [1650, 80, (r) => {
    const make = (k) => {
      const q = int(r, 3, 14), p = int(r, 1, 2 * q - 1), g = gcd(p, q), a = int(r, 2, 9), dec = pick(r, [0.1, 0.2, 0.3, 0.4, 0.6, 0.7, 0.8, 0.9, 0.15, 0.25, 0.35, 0.45, 0.75, 1.2, 1.5]);
      if (k === 0) return [`\\cos\\left(${piFrac(p, q)}\\,n\\right)`, (2 * q) / g / gcd(p / g, 2), { k, p, q }, `$${piFrac(p, q)}\\,N$ must be a multiple of $2\\pi$: the smallest $N$ is ${(2 * q) / g / gcd(p / g, 2)}`];
      if (k === 1) return [`\\cos(${a}n)`, 0, { k, a }, `$${a}N$ can never be a multiple of $2\\pi$ for a whole number $N$, because $\\pi$ is irrational: it never repeats`];
      if (k === 2) return [`(-1)^n\\cos\\left(${piFrac(1, q)}\\,n\\right)`, (2 * q) / gcd(q + 1, 2 * q), { k, q }, `$(-1)^n = \\cos \\pi n$ shifts the frequency to $\\pi + \\frac{\\pi}{${q}} = ${piFrac(q + 1, q)}$ (and $\\pi - \\frac{\\pi}{${q}}$, which has the same period): $N = ${(2 * q) / gcd(q + 1, 2 * q)}$`];
      if (k === 3) return [`\\cos^2\\left(${piFrac(1, q)}\\,n\\right)`, q, { k, q }, `$\\cos^2\\theta = \\tfrac12 + \\tfrac12\\cos 2\\theta$ doubles the frequency to $\\frac{2\\pi}{${q}}$: $N = ${q}$, half the period of the cosine itself`];
      const [n, d] = [round(dec * 100), 100], h = gcd(n, d), P = n / h, Q = d / h; return [`\\cos(${dec}\\pi n)`, (2 * Q) / gcd(P, 2 * Q), { k, dec }, `$${dec}\\pi = ${piFrac(P, Q)}$, and $${piFrac(P, Q)}\\,N$ is first a multiple of $2\\pi$ at $N = ${(2 * Q) / gcd(P, 2 * Q)}$`];
    };
    const three = sample(r, [0, 1, 2, 3, 4], 3).map(make); if (new Set(three.map((t) => t[0])).size < 3) return null;
    return nums('Give the fundamental period, in samples, of each sequence. Type 0 for one that never repeats.', three.map((t) => [`$${t[0]}$`, t[1]]), [...three.map((t) => t[3]), 'A sampled sinusoid repeats only when its frequency is a rational fraction of a full turn per sample'], { data: { seqs: three.map((t) => t[2]) } });
  }, 'period-three'],
  [1900, 90, (r) => {
    const g = pick(r, [2, 4, 5, 6, 8, 10, 12, 20, 25, 50]), q = int(r, 3, 19), p = int(r, 2, q - 1), f = p * g, fs = q * g; if (gcd(p, q) > 1 || Number.isInteger(q / p)) return null;
    const good = [`One cycle of the tone lasts $\\frac{${fs}}{${f}}$ samples, which is not a whole number, so one cycle is not enough`, `Look for $k$ whole cycles that fill $N$ whole samples: $N = k \\times \\frac{${fs}}{${f}}$, and in lowest terms that fraction is $\\frac{${q}}{${p}}$`, `Since ${q} and ${p} share no factor, $\\frac{${q}k}{${p}}$ is whole only when ${p} divides $k$. The smallest such $k$ is ${p}`, `So the fundamental period is $N = ${p} \\times \\frac{${q}}{${p}} = ${q}$`];
    const slips = [
      { at: 2, lines: [`$\\frac{${q}k}{${p}}$ is certainly whole when $k = ${f}$, so the smallest such $k$ is ${f}`, `So the fundamental period is $N = ${f} \\times \\frac{${q}}{${p}} = ${fs}$`], why: `$k = ${f}$ works but is not the smallest. ${q} and ${p} share no factor, so $k = ${p}$ is already enough.`, fix: good[2], end: fs },
      { at: 0, lines: [`One cycle of the tone lasts $\\frac{${fs}}{${f}}$ samples, so after rounding up to a whole sample the sequence repeats every ${ceil(fs / f)}`, `So the fundamental period is $N = ${ceil(fs / f)}$`, `Check: ${ceil(fs / f)} samples hold about one cycle`], why: 'Samples repeat only after a whole number of cycles fits a whole number of samples exactly. Rounding does not make them line up.', fix: good[0], end: ceil(fs / f) },
      { at: 1, lines: [`Look for $k$ whole cycles that fill $N$ whole samples: $N = k \\times \\frac{${f}}{${fs}}$, and in lowest terms that fraction is $\\frac{${p}}{${q}}$`, `Since ${p} and ${q} share no factor, $\\frac{${p}k}{${q}}$ is whole only when ${q} divides $k$. The smallest such $k$ is ${q}`, `So the fundamental period is $N = ${q} \\times \\frac{${p}}{${q}} = ${p}$`], why: `A cycle lasts $f_s/f$ samples, not $f/f_s$. The fraction is upside down, which swaps cycles and samples.`, fix: good[1], end: p },
    ];
    const s = slip(r, '', good, slips, { spare: ['A sampled sinusoid is periodic only if its frequency is a whole number of hertz.'], data: { f, fs } }); if (!s) return null;
    s.claim = `A ${f} Hz tone sampled at ${fs} Hz gives a sequence whose fundamental period is ${s.data.bad < 0 ? q : slips[s.data.slip].end} samples.`; return s;
  }, 'period-flaw'],
];
const twoTimes = [
  [1350, 55, (r) => {
    const fs = pick(r, [100, 200, 250, 400, 500]), n = int(r, 3, 60) * 5, lie = r() < 0.5, k = int(r, 2, 9), q = int(r, 3, 12), N = lie ? q : 2 * q, al = pick(r, [0.5, 0.8, 0.9]), d = int(r, 1, 6);
    const st = [
      [`With $f_s = ${fs}$ Hz, sample $n = ${n}$ is taken at $t = ${fx(lie ? n / fs / 2 : n / fs, 5)}$ s`, !lie, `$t = n/f_s = ${n}/${fs} = ${fx(n / fs, 5)}$ s.`, ['time', fs, n, lie ? n / fs / 2 : n / fs]],
      [`$\\cos(${k}n)$ is a periodic sequence`, 0, `It would need $${k}N$ to be a multiple of $2\\pi$ for a whole number $N$, which is impossible because $\\pi$ is irrational.`, ['cosint', k]],
      [`$\\cos\\left(\\frac{\\pi}{${q}}n\\right)$ repeats every ${N} samples and no sooner`, N === 2 * q, `$\\frac{\\pi}{${q}}N = 2\\pi$ first at $N = ${2 * q}$.`, ['cosper', q, N]],
      ['$\\delta[n] = u[n] - u[n-1]$', 1, 'The step and its one-sample delay differ only at $n = 0$.', ['du']],
      ['$u[n] = \\delta[n] - \\delta[n-1]$', 0, 'The step is the running sum of impulses, not a difference of them.', ['ud']],
      ['The running sum of $u[n]$, up to and including $n$, is $n\\,u[n]$', 0, 'For $n \\ge 0$ the sum has $n + 1$ ones in it, so it is $(n+1)u[n]$. The ramp $n\\,u[n]$ is the running sum of $u[n-1]$.', ['sumu']],
      [`$(-${al})^n$ is the sampled version of $e^{at}$ for some real $a$`, 0, `$e^{aT_s}$ is positive for every real $a$. A sign that flips every sample has no real exponential behind it.`, ['altern']],
      [`$${al}^n u[n]$ has finite energy`, 1, `The squares form a geometric series with ratio ${fx(al * al)}, which is below 1.`, ['energy', al]],
      [`$x(t - ${d})$ is $x(t)$ moved ${d} later`, 1, `A feature of $x$ at time 0 appears where $t - ${d} = 0$, at $t = ${d}$.`, ['shift', d, 1]],
      [`$x(${k}t)$ lasts ${k} times as long as $x(t)$`, 0, `A feature of $x$ at time $t_0$ appears at $t_0/${k}$: the signal is squeezed, not stretched.`, ['scale', k]],
      [`$x(-t + ${d})$ is $x(-t)$ moved ${d} to the left`, 0, `$x(-t + ${d}) = x(-(t - ${d}))$: the reversed signal moved ${d} to the right.`, ['flipshift', d]],
      ['The odd part of any signal is zero at $n = 0$', 1, '$x_o[0] = \\tfrac12(x[0] - x[0]) = 0$.', ['odd0']],
      ['The unit step $u[n]$ is an energy signal', 0, 'Its energy is infinite. Its average power is $\\tfrac12$, so it is a power signal.', ['stepenergy']],
      ['Sampling a signal does not round its values', 1, 'Sampling only chooses the instants. Rounding is quantisation.', ['t']],
    ];
    return tick(r, 'Which of these statements are true?', st);
  }, 'time-traps'],
];

export default [
  ...more,
  { ch: 1, id: 'signal-anatomy', name: 'Domain, channels and paths', lesson: '1.1', rungs: anatomy },
  { ch: 1, id: 'energy-power', lesson: '1.3', rungs: energyMore },
  { ch: 1, id: 'signal-vocabulary', name: 'Five questions, two kinds of digital', lesson: '1.2', rungs: vocabulary },
  { ch: 2, id: 'basic-signals', name: 'Impulses, steps and ramps', lesson: '2.1', rungs: basic },
  { ch: 2, id: 'sifting', name: 'Sifting with an impulse', lesson: '2.3', rungs: sifting },
  { ch: 2, id: 'time-map', lesson: '2.2', rungs: timeMore },
  { ch: 2, id: 'discrete-period', rungs: periodMore },
  { ch: 2, id: 'two-kinds-of-time', name: 'Continuous against discrete', rungs: twoTimes },
];
