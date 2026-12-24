// Signal processing, deeper pass. Chapter 8: the discrete Fourier transform.
import { C, PI, TAU, abs, ceil, cos, cx, dft, floor, fx, int, list, max, nonzero, nums, order, pick, pk, range, round, sample, say, seq, shuffle, sin, slip, stack, sticks, tick } from './lib.js';

const RATES = [100, 200, 250, 400, 500, 800, 1000, 2000, 4000, 8000];
const mags = (x) => dft(x).map(C.abs);
const ZEROS = 'Zeros are not observations. The signal was watched no longer, so the extra bins only draw the same blurred curve with more dots.';

const bins = [
  [1250, 60, (r) => {
    const fs = pick(r, RATES), N = pick(r, [64, 100, 128, 200, 256, 400, 500, 512, 1000, 1024]), k = int(r, N / 2 + 1, N - 1);
    return nums(`A block of ${say(N)} real samples is taken at ${say(fs)} Hz and passed to a DFT. Find the spacing between bins, the length of the record, and the frequency that bin ${k} stands for, as a signed number between $-${fs / 2}$ and $${fs / 2}$. Give decimals to 2 places.`, [['Spacing, Hz', fs / N, 0.006], ['Record, ms', (1000 * N) / fs, 0.006], [`Bin ${k}, Hz`, ((k - N) * fs) / N, 0.006]],
      [`The record lasts $N/f_s = ${N}/${fs}$ s $= ${fx((1000 * N) / fs, 2)}$ ms`, `Bin $k$ fits $k$ turns into the record, so the bins are $1/\\text{record} = f_s/N = ${fx(fs / N, 3)}$ Hz apart`, `Bin ${k} is past the half-way bin ${N / 2}. Turning ${k} times forwards in ${N} steps gives the same samples as turning ${N - k} times backwards`, `So it stands for $-${N - k} \\times ${fx(fs / N, 3)} = ${fx(((k - N) * fs) / N, 2)}$ Hz, the mirror partner of bin ${N - k}`], { data: { fs, N, k } });
  }, 'bins-signed'],
  [1450, 70, (r) => {
    const fs = pick(r, RATES.slice(0, 7)), N = pick(r, [64, 128, 256, 512, 1024]), d = fs / N, lo = pick(r, [0.5, 1, 2, 4, 5, 8]), hi = lo + pick(r, [2, 3, 4, 6, 8, 10, 12]), f = pick(r, [3, 4, 6, 7, 9, 11]), a = ceil(lo / d), b = floor(hi / d);
    if (a > b || abs(lo / d - round(lo / d)) < 1e-9 || abs(hi / d - round(hi / d)) < 1e-9 || abs((f / d) % 1) < 0.05 || hi >= fs / 2) return null;
    return nums(`An accelerometer is sampled at ${say(fs)} Hz and ${say(N)} samples go to a DFT. Which bins have centre frequencies inside the band from ${lo} to ${hi} Hz? Give the first and the last. And at what position along the bin axis does a ${f} Hz tremor fall, to 2 decimal places?`, [['First bin', a], ['Last bin', b], ['Position', round(f / d, 4), 0.006]],
      [`Bin $k$ is centred on $k f_s/N = ${fx(d, 4)}k$ Hz`, `${lo} Hz is at $${lo}/${fx(d, 4)} = ${fx(lo / d, 2)}$ and ${hi} Hz is at ${fx(hi / d, 2)}, so the whole bins inside are ${a} to ${b}`, `${f} Hz is at $${f}/${fx(d, 4)} = ${fx(f / d, 2)}$: between bins, so its energy will leak into its neighbours`, 'That is why a band’s energy, summed over several bins, is a steadier feature than the height of any single bin'], { data: { fs, N, lo, hi, f } });
  }, 'band-bins'],
  [1600, 90, (r) => {
    const fs = pick(r, RATES), D = pick(r, [0.5, 1, 2, 2.5, 4, 5, 8, 10]), N2 = pick(r, [64, 100, 128, 200, 250, 256, 400, 500, 512, 1000]), pad = pick(r, [2, 4, 8, 10]), M = N2 * pad; if (!Number.isInteger(fs / D)) return null;
    return nums(`At ${say(fs)} Hz you must tell apart two tones ${D} Hz apart. What is the shortest record that will do, in seconds and in samples? A colleague has only ${say(N2)} samples and zero-pads them to ${say(M)}. Find the bin spacing of that DFT, and the closest pair of tones it can really separate. Give decimals to 3 places.`, [['Record, s', 1 / D], ['Samples', fs / D], ['Padded spacing, Hz', fs / M, 0.0006], ['Separable, Hz', fs / N2, 0.006]],
      [`Resolution is one over the time you watched. For ${D} Hz you must watch for $1/${D} = ${fx(1 / D)}$ s, which is ${say(fs / D)} samples`, `The padded DFT has ${say(M)} bins, so they are $${fs}/${M} = ${fx(fs / M, 4)}$ Hz apart`, `But zeros are not observations. The record is still $${N2}/${fs}$ s long, so tones closer than $${fs}/${N2} = ${fx(fs / N2, 3)}$ Hz still merge into one peak`, 'Zero-padding draws the same blurred curve with more dots. Only a longer record sharpens it'], { data: { fs, D, N2, M } });
  }, 'resolve-plan'],
  [1800, 90, (r) => {
    const fs = pick(r, RATES), N = pick(r, [50, 100, 125, 200, 250, 400, 500]), pad = pick(r, [2, 4, 5, 8, 10]), M = N * pad, T = N / fs, d = fs / N, dm = fs / M; if (N === fs) return null;
    const l1 = (v) => `So two tones show as separate peaks only if they are at least $1/${fx(v, 5)} = ${fx(1 / v, 4)}$ Hz apart`, l2 = `Padding with zeros to ${say(M)} points gives a DFT with bins every $${fs}/${M} = ${fx(dm, 4)}$ Hz`, l3 = `The extra bins only sample the same blurred curve more finely, so the tones must still be ${fx(d, 4)} Hz apart`;
    const good = [`The record lasts $${N}/${fs} = ${fx(T, 5)}$ s`, l1(T), l2, l3];
    const slips = [
      { at: 0, lines: [`The record lasts $${fs}/${N} = ${fx(d, 4)}$ s`, l1(d), l2, `The extra bins only sample the same blurred curve more finely, so the tones must still be ${fx(1 / d, 4)} Hz apart`], why: 'Samples divided by samples per second gives seconds. The division is upside down.', fix: good[0], v: [d, 1 / d, dm, 1 / d] },
      { at: 2, lines: [`Padding with zeros to ${say(M)} points makes the record $${M}/${fs} = ${fx(M / fs, 5)}$ s long`, `So after padding, tones ${fx(dm, 4)} Hz apart show as separate peaks`], why: ZEROS, fix: l2, v: [T, d, M / fs, dm] },
      { at: 3, lines: [`With bins every ${fx(dm, 4)} Hz, tones only ${fx(dm, 4)} Hz apart now show as separate peaks`], why: ZEROS, fix: l3, v: [T, d, dm, dm] },
    ];
    const s = slip(r, `${say(N)} samples are taken at ${say(fs)} Hz and zero-padded to ${say(M)} points before a DFT. The lines work out how close two tones can be and still be told apart.`, good, slips, { spare: ['A DFT cannot be taken of a block that ends in zeros.', 'Zeros at the end of a block lower the sampling rate.'] }); if (!s) return null;
    s.data = { ...s.data, fs, N, M, v: s.data.bad < 0 ? [T, d, dm, d] : slips[s.data.slip].v }; return s;
  }, 'padding-flaw'],
];
const hann = (N) => range(N, (n) => 0.5 - 0.5 * cos((TAU * n) / N));
const leakage = [
  [1400, 60, (r) => {
    const N = pick(r, [32, 64]), half = r() < 0.5, m = int(r, 3, N / 2 - 4), c = m + (half ? 0.5 : 0), fs = pick(r, RATES), A = int(r, 1, 6), X = mags(range(N, (n) => A * cos((TAU * c * n) / N))).slice(0, N / 2 + 1);
    return nums(`${N} samples of a single cosine are taken at ${say(fs)} Hz, more than twice its frequency. The plot shows $|X[k]|$ for bins $k = 0$ to $${N / 2}$. How many cycles of the cosine fit in the block, to the nearest half? What is its frequency, to 2 decimal places?`, [['Cycles', c], ['Frequency, Hz', (c * fs) / N, 0.006]],
      [half ? `No single bin holds the tone: bins ${m} and ${m + 1} are almost equally tall, with a skirt spreading over all the others. The tone sits half way between them, at ${c} cycles` : `One bin stands alone and every other is zero: the tone fits exactly ${m} cycles in the block`, `One cycle per block is $f_s/N = ${fx(fs / N, 4)}$ Hz, so the tone is at $${c} \\times ${fx(fs / N, 4)} = ${fx((c * fs) / N, 3)}$ Hz`, half ? 'The DFT treats the block as one turn of a ring. Half a cycle left over makes a jump where the ends meet, and it takes every bin to build a jump' : 'With a whole number of cycles the ends of the block join smoothly, so the tone is exactly one of the DFT’s own basis signals'],
      { show: { plot: { x: [-0.5, N / 2 + 0.5], y: [0, round(max(...X) * 1.15, 1)], curves: [sticks(X)], points: X.map((v, k) => [k, round(v, 3)]) } }, data: { N, A } });
  }, 'leak-read'],
  [1550, 60, (r) => {
    const N = 64, k = sample(r, range(19, (i) => i + 6), 3), dl = [0, pick(r, [0.3, 0.4, 0.5, 0.6, 0.7]), pick(r, [0.3, 0.4, 0.5, 0.6, 0.7])], w = hann(N), kinds = ['on', 'leak', 'hann'];
    const X = kinds.map((_, i) => mags(range(N, (n) => (i === 2 ? w[n] : 1) * cos((TAU * (k[i] + dl[i]) * n) / N))).slice(0, 33)), ord = shuffle(r, [0, 1, 2]), q = int(r, 0, 2), at = ord.indexOf(q);
    const ask = ['shows a tone that fits a whole number of cycles into the block', 'shows a tone that does not fit a whole number of cycles, with no window applied', 'was made by tapering the block with a smooth Hann window before the DFT'][q];
    return pk(r, `Each trace is $|X[k]|$ for bins 0 to 32 of a 64-sample block holding one cosine. Which trace ${ask}?`, `Trace ${at + 1}`, [...range(3).filter((i) => i !== at).map((i) => `Trace ${i + 1}`), 'None of them'],
      ['A tone that fits exactly is a single bin with nothing either side', 'A tone that does not fit has a jump where the ends of the block meet. With no window, that jump leaks a skirt across every bin, falling away slowly', 'A smooth window removes the jump, so the far skirt vanishes. The price is a main peak three or four bins wide', `So the answer is trace ${at + 1}`], { show: stack(ord.map((i) => ({ stems: X[i] })), -0.5, 32.5, { floor0: true }), data: { q } });
  }, 'leak-window'],
  [1900, 110, (r) => {
    const N = pick(r, [32, 64, 128, 256, 512, 1024]), k0 = int(r, 2, Math.min(60, N / 2 - 6)), d = int(r, 2, 4), A = int(r, 1, 5), near1 = A / sin(PI / (2 * N)), far = A / sin((PI * (d - 0.5)) / N);
    return nums(`Let $x[n] = ${A === 1 ? '' : A}e^{j2\\pi\\cdot ${k0 + 0.5}\\,n/${N}}$ for $n = 0$ to $${N - 1}$: a tone half way between bins ${k0} and ${k0 + 1}. Find $|X[${k0}]|$ and $|X[${k0 + d}]|$ to 1 decimal place, and the fraction of the block's energy held by the two tallest bins, to 2 decimal places.`, [[`$|X[${k0}]|$`, round(near1, 3), 0.06], [`$|X[${k0 + d}]|$`, round(far, 3), 0.06], ['Fraction', round((2 * near1 ** 2) / (A * A * N * N), 4), 0.012]],
      [`$X[k] = ${A === 1 ? '' : A}\\sum_n r^n$ with $r = e^{j2\\pi(${k0 + 0.5} - k)/${N}}$: a geometric series, as in the proof of orthogonality. But now $r^{${N}} = e^{j\\pi(\\text{odd})} = -1$, not 1, so it no longer sums to zero`, `$|X[k]| = \\dfrac{${A === 1 ? '' : `${A} \\times `}|r^{${N}} - 1|}{|r - 1|} = \\dfrac{${A}}{\\sin(\\pi\\,|${k0 + 0.5} - k|/${N})}$`, `Bin ${k0} is half a bin away: $${A}/\\sin(\\pi/${2 * N}) = ${fx(near1, 1)}$. That is about $\\tfrac{2}{\\pi}$ of the ${A * N} an exact fit would give`, `Bin ${k0 + d} is ${d - 0.5} bins away: ${fx(far, 1)}. The skirt falls off only in proportion to distance`, `Energy: Parseval gives $\\sum|X|^2 = ${N} \\times ${A * A * N}$. The two tallest hold $2 \\times ${fx(near1, 1)}^2$ of it, a fraction ${fx((2 * near1 ** 2) / (A * A * N * N), 2)}, near $8/\\pi^2$`], { data: { N, k0, d, A } });
  }, 'scalloping'],
];
const ring = [
  [1200, 50, (r) => {
    const x = list(r, 8, -5, 5), s = (f) => x.reduce((t, v, n) => t + f(n) * v, 0), X2 = [s((n) => [1, 0, -1, 0][n % 4]), s((n) => [0, -1, 0, 1][n % 4])];
    return nums(`Let $x = ${seq(x)}$. Find three values of its 8-point DFT $X[k] = \\sum_n x[n]e^{-j2\\pi kn/8}$: $X[0]$, $X[4]$, and $X[2]$.`, [['$X[0]$', s(() => 1)], ['$X[4]$', s((n) => (-1) ** n)], ['$\\mathrm{Re}\\,X[2]$', X2[0]], ['$\\mathrm{Im}\\,X[2]$', X2[1]]],
      [`Row 0 of the DFT matrix is all ones: $X[0]$ is the plain sum, ${s(() => 1)}`, `Row 4 turns half a circle each step, $+1, -1, +1, \\ldots$: $X[4]$ is the alternating sum, ${s((n) => (-1) ** n)}. It measures the fastest wiggle the block can hold`, `Row 2 turns a quarter circle clockwise each step: $1, -j, -1, j$, twice over. So $X[2] = (x_0 - x_2 + x_4 - x_6) - j(x_1 - x_3 + x_5 - x_7) = ${cx(...X2)}$`, 'Each bin is the inner product of the data with one test rhythm'], { data: { x } });
  }, 'quick-bins'],
  [1400, 55, (r) => {
    const L = range(5, () => r() < 0.5), N = pick(r, [64, 128, 256, 512]), fs = pick(r, [100, 200, 400, 800, 1000]), secs = pick(r, [2, 4, 5, 10]), E = int(r, 5, 40), N4 = pick(r, [4, 8, 16]), c = int(r, 3, 9);
    const st = [
      [`Watching for ${secs} s gives bins ${fx(L[0] ? secs : 1 / secs)} Hz apart, whatever the sampling rate`, !L[0], `Bin spacing is one over the record length: $1/${secs} = ${fx(1 / secs)}$ Hz.`, ['watch', secs, L[0] ? secs : 1 / secs]],
      [`${N4 === 8 ? 'An' : 'A'} ${N4}-sample block with energy $\\sum x[n]^2 = ${E}$ has $\\sum |X[k]|^2 = ${L[1] ? E : E * N4}$`, !L[1], `With no scale on the forward DFT, Parseval reads $\\sum|x|^2 = \\frac{1}{N}\\sum|X|^2$, so the bins hold ${N4} times ${E}.`, ['parseval', N4, E, L[1] ? E : E * N4]],
      [`For real data, all ${N} bins of a ${N}-point DFT follow from ${L[2] ? `bins 0 to ${N / 2 - 2}` : `bins 0 to ${N / 2}`}`, !L[2], `Bins above ${N / 2} are conjugates of the ones below, so bins 0 to ${N / 2} are enough, and none of those can be left out.`, ['indep', N, L[2] ? N / 2 - 1 : N / 2 + 1]],
      [`For real data, $X[${N - c}]$ of a ${N}-point DFT is ${L[3] ? 'equal to' : 'the conjugate of'} $X[${c}]$`, !L[3], 'Bin $N - k$ turns the other way at the same speed, which conjugates the sum.', ['mirror', L[3] ? 0 : 1]],
      [`At ${fs} Hz, doubling the sampling rate while keeping ${N} samples makes the bins ${L[4] ? 'closer together' : 'further apart'}`, !L[4], 'The same number of samples now covers half the time, and spacing is one over the time watched.', ['faster', L[4] ? 0 : 1]],
      ['Appending zeros to a block lets its DFT separate tones that were merged before', 0, 'Padding interpolates the same spectrum. Only a longer record resolves closer tones.', ['fact', 'pad']],
      ['The DFT treats the block as surrounded by silence on both sides', 0, 'Every basis signal repeats every $N$ samples, so the DFT can only describe the block repeated for ever, end to end.', ['fact', 'silence']],
      ['The DFT of a single nonzero sample has the same magnitude in every bin', 1, 'An impulse is as narrow as a signal can be in time, so it is as broad as it can be in frequency.', ['fact', 'impulse']],
      ['$X[0]$ is the average of the samples', 0, 'It is their sum, $N$ times the average.', ['fact', 'mean']],
      ['A smooth window such as Hann makes the main peak narrower', 0, 'It widens the peak. What it buys is a far lower skirt of leakage.', ['fact', 'hann']],
      ['Leakage vanishes when the tone completes a whole number of cycles in the block', 1, 'Then the ends of the block join without a jump, and the tone is one of the basis signals.', ['fact', 'fit']],
      ['Throwing away the phases of the bins still lets you rebuild the block', 0, 'Magnitudes say how much of each rhythm; phases say where each one sits. Without them the block cannot be rebuilt.', ['fact', 'phase']],
    ];
    return tick(r, 'Which of these statements about the DFT are true?', st);
  }, 'dft-traps'],
  [1500, 70, (r) => {
    const [N, k, s] = pick(r, [[4, 1, 1], [4, 1, 2], [4, 1, 3], [4, 3, 1], [8, 2, 1], [8, 2, 3], [8, 1, 2], [8, 1, 4], [8, 1, 6], [8, 3, 2], [8, 3, 4], [8, 2, 2], [16, 4, 1], [16, 4, 3], [16, 2, 2], [16, 2, 6], [16, 1, 4], [16, 1, 12], [16, 6, 2]]), a = nonzero(r, -9, 9), b = nonzero(r, -9, 9), q = ((4 * k * s) / N) % 4, f = [[1, 0], [0, -1], [-1, 0], [0, 1]][q], Y = C.mul([a, b], f);
    return nums(`A block of ${N} samples has $X[${k}] = ${cx(a, b)}$. The block is turned round its ring by ${s} place${s > 1 ? 's' : ''}: $y[n] = x[(n - ${s}) \\bmod ${N}]$. Find $Y[${k}]$.`, [['Real part', Y[0]], ['Imaginary part', Y[1]]],
      [`Substitute $m = n - ${s}$ in the DFT sum. Because everything repeats every ${N}, the sum still runs once round the ring, and a factor comes out: $Y[k] = e^{-j2\\pi k\\cdot ${s}/${N}}X[k]$`, `For $k = ${k}$ the factor is $e^{-j2\\pi\\cdot ${k * s}/${N}} = ${['1', '-j', '-1', 'j'][q]}$, a turn of $${-90 * q}^\\circ$`, `$Y[${k}] = (${['1', '-j', '-1', 'j'][q]})(${cx(a, b)}) = ${cx(...Y)}$`, 'A shift in time never changes a bin’s size. It only turns it, and faster bins turn further'], { data: { N, k, s, X: [a, b] } });
  }, 'shift-twist'],
  [1700, 80, (r) => {
    const N = int(r, 4, 400), n = int(r, 0, N - 1), e = (s) => `e^{${s}j2\\pi k${s === '-' ? 'm' : `(${n} - m)`}/${N}}`;
    return order(`For $N = ${N}$, the sum $\\frac{1}{${N}}\\sum_{k=0}^{${N - 1}} X[k]\\,e^{j2\\pi k\\cdot ${n}/${N}}$ gives back $x[${n}]$.`,
      [`Write each $X[k]$ out as $\\sum_{m} x[m]\\,${e('-')}$, so the expression becomes a double sum over $k$ and $m$`, `Both sums are finite, so swap them: $\\sum_{m} x[m]\\left(\\frac{1}{${N}}\\sum_{k=0}^{${N - 1}} ${e('')}\\right)$`, `For any $m$ other than ${n}, the bracket adds ${N} points that step evenly round the unit circle and end where they began, so they cancel: it is 0`, `For the one remaining value, $m = ${n}$, every term in the bracket is 1. There are ${N} of them and the $\\frac{1}{${N}}$ turns that into exactly 1`, `So the only term of the outer sum to survive is $x[${n}] \\times 1$`],
      ['The inverse DFT works because the test rhythms are orthogonal', `Each has squared length ${N}, which is what the $\\frac{1}{${N}}$ is there to divide out`, 'In matrix words: the conjugate transpose of the DFT matrix, divided by $N$, is its inverse'], { data: { N, n } });
  }, 'inverse-proof'],
];

export default [
  { ch: 8, id: 'bin-frequencies', name: 'Bins, hertz and resolution', lesson: '8.1', rungs: bins },
  { ch: 8, id: 'leakage', name: 'Leakage', lesson: '8.2', rungs: leakage },
  { ch: 8, id: 'dft-ring', name: 'The block is a ring', lesson: '8.2', rungs: ring },
];
