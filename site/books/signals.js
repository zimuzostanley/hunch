// Signal processing: one or two skills for each of the 42 chapters of "Signal Processing from the Ground Up".
// `data` on a problem is the raw input, for the tests. Notation follows the book: j for the imaginary unit, inner products
// that conjugate the second signal, a DFT with no scale factor, and 1/N on its inverse.
import { choices, frac, gcd, int, lcm, mod, nonzero, pick, round, sample, shuffle, texMatrix } from './kit.js';
import p1 from './signals/p1.js'; import p2 from './signals/p2.js'; import p3 from './signals/p3.js'; import p4 from './signals/p4.js'; import p5 from './signals/p5.js'; import p6 from './signals/p6.js'; import p7 from './signals/p7.js'; import p8 from './signals/p8.js'; import p9 from './signals/p9.js';

const { PI, abs, ceil, cos, floor, hypot, log10, log2, max, min, sin, sqrt, tan } = Math, RAD = PI / 180;
const num = (ask, answer, steps, more) => ({ kind: 'num', ask, answer, steps, ...more });
const nums = (ask, fields, steps, more) => ({ kind: 'nums', ask, fields: fields.map(([label, answer, near]) => ({ label, answer: near ? answer : round(answer, 6), ...(near && { near }) })), steps, ...more });
const pk = (r, ask, right, wrongs, steps, more) => { const c = choices(r, right, wrongs); return c && { kind: 'pick', ask, ...c, steps, ...more }; };
const sum = (a) => a.reduce((s, x) => s + x, 0), dot = (a, b) => sum(a.map((x, i) => x * b[i])), en = (a) => dot(a, a);
const conv = (x, h) => Array.from({ length: x.length + h.length - 1 }, (_, n) => sum(h.map((c, k) => c * (x[n - k] ?? 0))));
const list = (r, n, lo, hi) => Array.from({ length: n }, () => int(r, lo, hi));
const seq = (a) => `(${a.join(', ')})`;
/** 3 - 2 + 5, from [3, -2, 5]. */
const plus = (a) => a.map((x, i) => (i ? (x < 0 ? ` - ${-x}` : ` + ${x}`) : `${x}`)).join('');
/** 2 \times 3 - 1 \times 4, from pairs. */
const prods = (a, b) => a.map((x, i) => `${i ? ' + ' : ''}${x < 0 ? `(${x})` : x} \\times ${b[i] < 0 ? `(${b[i]})` : b[i]}`).join('');
/** 3\cos(t) - x + 2, from [[3, '\\cos(t)'], [-1, 'x'], [2, '']]. */
const terms = (t) => t.filter(([c]) => c).map(([c, s], i) => `${c < 0 ? (i ? ' - ' : '-') : i ? ' + ' : ''}${abs(c) === 1 && s ? '' : abs(c)}${s}`).join('') || '0';
const cx = (a, b) => terms([[a, ''], [b, 'j']]);
const cxs = (v) => `(${v.map(([a, b]) => cx(a, b)).join(',\\; ')})`;
const mul = ([a, b], [c, d]) => [round(a * c - b * d, 9), round(a * d + b * c, 9)], add = ([a, b], [c, d]) => [a + c, b + d], bar = ([a, b]) => [a, -b];
/** Multiples of pi: piFrac(3, 4) is \frac{3\pi}{4}. */
const piFrac = (a, b) => { const g = gcd(a, b), n = a / g, d = b / g, t = `${abs(n) === 1 ? '' : abs(n)}\\pi`; return `${n < 0 ? '-' : ''}${d === 1 ? t : `\\frac{${t}}{${d}}`}`; };
const group = (comma) => (n) => { const [a, b] = String(round(n, 3)).split('.'); return a.replace(/\B(?=(\d{3})+$)/g, comma) + (b ? `.${b}` : ''); };
const big = group('{,}'), say = group(',');
const deg = (d) => `${d < 0 ? '-' : '+'} ${abs(d)}^\\circ`;
const TRI = [[3, 4, 5], [4, 3, 5], [6, 8, 10], [8, 6, 10], [5, 12, 13], [12, 5, 13], [9, 12, 15], [12, 9, 15], [8, 15, 17], [15, 8, 17], [7, 24, 25], [24, 7, 25], [20, 21, 29]];
/** A true minus sign before a number in plain words. Formulas between dollar signs are left alone. */
const minus = (s) => (typeof s === 'string' ? s.split('$').map((t, i) => (i % 2 ? t : t.replace(/(^|[\s(,=×÷+±])-(?=\d)/g, '$1−'))).join('$') : Array.isArray(s) ? s.map(minus) : s);
/** Wraps every rung: "A 8-bit" and "a 11-tap" become "An 8-bit" and "an 11-tap", and plain words get true minus signs. */
const articles = (make) => (r) => { const p = make(r); if (!p) return p; p.ask = p.ask.replace(/\b([Aa]) (?=8|11\b|18\b)/g, '$1n '); for (const k of ['ask', 'steps', 'options', 'lines', 'claim', 'because']) if (p[k] !== undefined) p[k] = minus(p[k]); if (p.show?.table?.rows) p.show = { ...p.show, table: { ...p.show.table, rows: minus(p.show.table.rows) } }; return p; };
const chapters = [], ch = (n, title, ...skills) => chapters.push({ n, title, skills: skills.map(([id, name, ...rungs]) => ({ id, name, rungs: rungs.map(([rating, secs, make]) => [rating, secs, articles(make)]) })) });

ch(1, 'What a signal is',
  ['samples-to-bytes', 'Samples, bits and bytes',
    [1150, 35, (r) => {
      const fs = pick(r, [50, 100, 125, 200, 250, 400, 500, 800, 1000]), c = pick(r, [3, 4, 6, 8, 9]), b = pick(r, [2, 3]), t = int(r, 4, 90), rate = fs * c * b, kb = rate * t / 1000;
      return num(`A band samples ${c} channels at ${fs} Hz each and stores every sample as a ${8 * b}-bit integer. It has ${kb} kB of free memory (1 kB is 1000 bytes). How many seconds can it record?`, t,
        [`${c} channels × ${fs} samples × ${b} bytes is ${rate} bytes a second`, `${kb * 1000} ÷ ${rate} = ${t} seconds`], { unit: 's', data: { fs, c, bits: 8 * b, kb } });
    }],
    [1450, 60, (r) => {
      const R = pick(r, [1, 2, 4, 8, 16, 3, 6]), s = pick(r, [0.2, 0.3, 0.5, 0.7, 1, 1.5, 2, 3, 5, 6, 7, 10, 12, 15, 20, 25]), c = int(r, 2, 9), fs = pick(r, [50, 100, 200, 250, 400, 500, 1000]);
      const N = ceil(log2(2000 * R / s) - 1e-9);
      return nums(`An accelerometer covers $-${R}g$ to $+${R}g$ with an $N$-bit converter, so its levels are (full range) $/\\,2^N$ apart. The spacing must be at most ${s} mg, where 1000 mg is $1g$. Find the smallest $N$, and the data rate when ${c} channels are sampled at ${fs} Hz with $N$ bits each.`,
        [['Smallest $N$', N], ['Data rate, kbit/s', N * c * fs / 1000]],
        [`The range is $${2 * R}g$, or ${2000 * R} mg, so $2^N \\ge ${2000 * R}/${s} = ${round(2000 * R / s, 1)}$`, `$2^{${N - 1}} = ${2 ** (N - 1)}$ is too few and $2^{${N}} = ${2 ** N}$ is enough, so $N = ${N}$`, `${N} × ${c} × ${fs} = ${N * c * fs} bits a second, or ${round(N * c * fs / 1000, 3)} kbit/s`], { data: { R, s, c, fs } });
    }]],
  ['energy-power', 'Energy and average power',
    [1300, 50, (r) => {
      const x = list(r, 5, -3, 4), a = int(r, 1, 3), b = pick(r, [-2, -1, 1, 2]), y = conv(x, [a, b]);
      if (x[0] === 0 || en(x) < 8) return null;
      return num(`The signal $x = ${seq(x)}$ holds $x[0]$ to $x[4]$ and is zero elsewhere. A new signal is $y[n] = ${terms([[a, 'x[n]'], [b, 'x[n-1]']])}$. What is the energy $\\sum_n |y[n]|^2$?`, en(y),
        [`$y$ runs from $n = 0$ to $5$: $${seq(y)}$`, `The last value is $${b} \\times x[4]$; it is easy to forget`, `Squares: $${y.map((v) => v * v).join(' + ')} = ${en(y)}$`]);
    }],
    [1600, 70, (r) => {
      const c = nonzero(r, -4, 4), a = nonzero(r, -6, 6), b = nonzero(r, -6, 6), d = nonzero(r, -6, 6), f = int(r, 2, 9) * 5, g = f + int(r, 1, 9) * 5;
      if (mod(a * a + b * b + d * d, 2)) return null; const P = c * c + (a * a + b * b + d * d) / 2;
      return num(`Find the average power of $x(t) = ${terms([[c, ''], [a, `\\cos(2\\pi\\cdot ${f}t)`], [b, `\\sin(2\\pi\\cdot ${f}t)`], [d, `\\cos(2\\pi\\cdot ${g}t)`]])}$.`, P,
        ['Over a common period, a constant, a cosine and a sine of the same frequency, and tones of different frequencies are all orthogonal, so their powers add', `The constant gives $${c < 0 ? `(${c})` : c}^2 = ${c * c}$. A tone of amplitude $A$ gives $A^2/2$`, `$${c * c} + \\frac{${a * a}}{2} + \\frac{${b * b}}{2} + \\frac{${d * d}}{2} = ${P}$`]);
    }]]);

ch(2, 'Continuous and discrete signals',
  ['discrete-period', 'When does it repeat?',
    [1250, 35, (r) => {
      const fs = 10 * int(r, 8, 80), f = int(r, 7, floor(fs / 2) - 1), g = gcd(f, fs);
      if (g === 1 || g === f) return null;
      return nums(`A ${f} Hz sine is sampled at ${fs} Hz. After how many samples does the sequence first repeat, and how many cycles of the sine fit into that stretch?`, [['Samples', fs / g], ['Cycles', f / g]],
        [`Each sample advances the sine by $${f}/${fs} = ${frac(f, fs)}$ of a cycle`, `The first whole number of cycles comes after ${fs / g} samples, which hold ${f / g} cycles`], { data: { f, fs } });
    }],
    [1600, 70, (r) => {
      const b = int(r, 3, 12), a = int(r, 1, b - 1), d = int(r, 3, 12), c = int(r, 1, d - 1); if (a * d === b * c || gcd(a, b) > 1 || gcd(c, d) > 1) return null;
      const p = 2 * b / gcd(a, 2 * b), q = 2 * d / gcd(c, 2 * d), N = lcm(p, q); if (p === q || N > 160) return null; const A = int(r, 2, 5);
      return num(`What is the fundamental period, in samples, of $x[n] = ${A}\\cos\\left(${frac(a, b)}\\pi n\\right) + \\sin\\left(${frac(c, d)}\\pi n\\right)$?`, N,
        [`A term $\\cos(\\hat\\omega n)$ repeats when $\\hat\\omega N$ is a multiple of $2\\pi$`, `First term: $\\hat\\omega/2\\pi = ${frac(a, 2 * b)}$, period ${p}`, `Second term: $\\hat\\omega/2\\pi = ${frac(c, 2 * d)}$, period ${q}`, `Both repeat together after the least common multiple, ${N}`]);
    }]],
  ['time-map', 'Shift, scale, flip and symmetry',
    [1350, 50, (r) => {
      const a = pick(r, [2, -2, 4, -4, 5, -5, -1]), b = nonzero(r, -9, 9), p = int(r, -6, 3), q = p + int(r, 2, 9), e = [(p - b) / a, (q - b) / a].sort((x, y) => x - y);
      return nums(`A signal $x(t)$ is nonzero only for $${p} < t < ${q}$. Between which two times is $y(t) = x(${terms([[a, 't'], [b, '']])})$ nonzero?`, [['Starts at $t =$', e[0]], ['Ends at $t =$', e[1]]],
        [`$y(t)$ is nonzero when $${p} < ${terms([[a, 't'], [b, '']])} < ${q}$`, `Take ${b} from every part: $${p - b} < ${terms([[a, 't']])} < ${q - b}$`, `${a === -1 ? 'Multiply by $-1$' : `Divide by $${a}$`}${a < 0 ? ', which swaps the two ends' : ''}: $${e[0]} < t < ${e[1]}$`]);
    }],
    [1600, 80, (r) => {
      const x = list(r, 4, -4, 6), n0 = pick(r, [-2, -1, 0]), at = (n) => x[n - n0] ?? 0; if (x.includes(0)) return null; const idx = [-3, -2, -1, 0, 1, 2, 3], e = idx.map((n) => (at(n) + at(-n)) / 2), o = idx.map((n) => (at(n) - at(-n)) / 2);
      return nums(`A signal is zero except for the four values $${seq(x)}$ at $n = ${n0}, ${n0 + 1}, ${n0 + 2}, ${n0 + 3}$. Split it into its even part $x_e$ and odd part $x_o$. What is the energy of each?`, [['Energy of $x_e$', en(e)], ['Energy of $x_o$', en(o)]],
        [`From $n = -3$ to $3$, $x = ${seq(idx.map(at))}$`, `$x_e[n] = \\frac12(x[n] + x[-n])$: $${seq(e)}$`, `$x_o[n] = \\frac12(x[n] - x[-n])$: $${seq(o)}$`, `Energies $${en(e)}$ and $${en(o)}$. They add to the energy of $x$, $${en(x)}$, because the parts are orthogonal`]);
    }]],
  ['decay-energy', 'Energy of a decaying exponential',
    [1400, 55, (r) => {
      const q = pick(r, [2, 3, 4, 5, 6, 10]), p = int(r, 1, q - 1), c = int(r, 2, 25), k = int(r, 1, 5), s = pick(r, [1, -1]); if (gcd(p, q) > 1) return null; const E = c * c * (p / q) ** (2 * k) / (1 - (p / q) ** 2); if (E < 0.3) return null;
      return num(`Find the energy of $x[n] = ${c}\\left(${frac(s * p, q)}\\right)^n u[n-${k}]$, where $u$ is the unit step. Give it to 2 decimal places.`, E,
        [`The signal starts at $n = ${k}$, so $E = ${c * c}\\left(${frac(p * p, q * q)}\\right)^{${k}} + ${c * c}\\left(${frac(p * p, q * q)}\\right)^{${k + 1}} + \\dots$`, `A geometric series: first term $${round(c * c * (p / q) ** (2 * k), 4)}$, ratio $${frac(p * p, q * q)}$`, `$E = ${round(c * c * (p / q) ** (2 * k), 4)} \\div ${frac(q * q - p * p, q * q)} = ${round(E, 2)}$`], { near: 0.011 });
    }],
    [1800, 110, (r) => {
      const F = [[1, 2], [1, 3], [2, 3], [1, 4], [3, 4], [-1, 2], [-1, 3], [-1, 4], [1, 5], [-1, 5], [2, 5], [3, 5]], [a, b] = sample(r, F, 2), A = int(r, 1, 5), B = nonzero(r, -5, 5), v = (f) => f[0] / f[1], p = v(a), q = v(b);
      const t = [A * A / (1 - p * p), 2 * A * B / (1 - p * q), B * B / (1 - q * q)], E = sum(t), g = (f) => `\\left(${frac(...f)}\\right)^n`;
      return num(`Find the energy of $x[n] = \\left[${terms([[A, g(a)], [B, g(b)]])}\\right]u[n]$, to 2 decimal places.`, E,
        ['Squaring gives three geometric series: the two squares and twice the product', `Squares: $\\frac{${A * A}}{1 - ${frac(a[0] ** 2, a[1] ** 2)}} = ${round(t[0], 3)}$ and $\\frac{${B * B}}{1 - ${frac(b[0] ** 2, b[1] ** 2)}} = ${round(t[2], 3)}$`, `Cross term: ratio $${frac(a[0] * b[0], a[1] * b[1])}$, so $\\frac{${2 * A * B}}{1 - (${frac(a[0] * b[0], a[1] * b[1])})} = ${round(t[1], 3)}$`, `Total $${round(E, 2)}$`], { near: 0.02 });
    }]]);

const WALSH = [[1, 1, 1, 1], [1, -1, 1, -1], [1, 1, -1, -1], [1, -1, -1, 1], [1, 0, -1, 0], [0, 1, 0, -1], [2, 1, -1, -2], [1, -2, 2, -1], [1, 2, 2, 1], [3, 1, -1, -3], [1, 0, 0, -1], [0, 1, 1, 0]];
ch(3, 'Signals as vectors',
  ['project-signal', 'Projecting one signal onto another',
    [1400, 55, (r) => {
      const b = pick(r, WALSH), x = list(r, 4, -5, 8), k = dot(x, b) / en(b), e = en(x) - dot(x, b) ** 2 / en(b); if (!Number.isInteger(k * 4) || !k || e < 1e-9) return null;
      return nums(`Approximate $x = ${seq(x)}$ by $\\alpha b$, where $b = ${seq(b)}$. Which $\\alpha$ makes the error energy $\\lVert x - \\alpha b\\rVert^2$ smallest, and what is that energy?`, [['$\\alpha$', k], ['Error energy', e]],
        [`$b$ is not a unit vector, so $\\alpha = \\langle x, b\\rangle / \\lVert b\\rVert^2 = ${dot(x, b)}/${en(b)} = ${k}$`, `$\\lVert x\\rVert^2 = ${en(x)}$ and the projection holds $\\alpha^2\\lVert b\\rVert^2 = ${round(k * k * en(b), 4)}$`, `The error is orthogonal to $b$, so by Pythagoras its energy is $${en(x)} - ${round(k * k * en(b), 4)} = ${round(e, 4)}$`]);
    }],
    [1700, 95, (r) => {
      const [b, c] = sample(r, WALSH, 2), x = list(r, 4, -6, 9); if (dot(b, c) || !dot(x, b) || !dot(x, c)) return null;
      const p = dot(x, b) ** 2 / en(b), q = dot(x, c) ** 2 / en(c), e = en(x) - p - q; if (!Number.isInteger(e * 20) || e < 0.01) return null;
      return num(`The signals $b = ${seq(b)}$ and $c = ${seq(c)}$ are orthogonal. How much energy of $x = ${seq(x)}$ is left over after the best approximation of the form $\\beta b + \\gamma c$?`, round(e, 6),
        [`$\\lVert x\\rVert^2 = ${en(x)}$`, `Along $b$: $\\langle x,b\\rangle^2/\\lVert b\\rVert^2 = ${dot(x, b) ** 2}/${en(b)} = ${round(p, 3)}$`, `Along $c$: $\\langle x,c\\rangle^2/\\lVert c\\rVert^2 = ${dot(x, c) ** 2}/${en(c)} = ${round(q, 3)}$`, `Orthogonal pieces subtract separately: $${en(x)} - ${round(p, 3)} - ${round(q, 3)} = ${round(e, 3)}$`]);
    }]],
  ['complex-inner', 'Complex inner products',
    [1500, 65, (r) => {
      const v = () => [int(r, -3, 3), int(r, -3, 3)], x = [v(), v(), v()], y = [v(), v(), v()], p = x.map((a, i) => mul(a, bar(y[i]))), s = p.reduce(add); if (x.concat(y).filter((c) => c[1]).length < 4 || !s[1]) return null;
      return nums(`Compute $\\langle x, y\\rangle = \\sum_n x[n]\\,\\overline{y[n]}$ for $x = ${cxs(x)}$ and $y = ${cxs(y)}$.`, [['Real part', s[0]], ['Imaginary part', s[1]]],
        [`Conjugate the second signal: $\\overline{y} = ${cxs(y.map(bar))}$`, `Products, using $j^2 = -1$: $${p.map((c) => cx(...c)).join(',\\; ')}$`, `Sum: $${cx(...s)}$`]);
    }],
    [1800, 110, (r) => {
      const v = () => [int(r, -4, 4), int(r, -4, 4)], c = v(), d = v(), b = v(), m = b[0] ** 2 + b[1] ** 2, t = mul(mul(c, bar(d)), b), a = [-t[0] / m, -t[1] / m];
      if (m < 2 || !Number.isInteger(a[0]) || !Number.isInteger(a[1]) || !c[0] || !c[1] || !d[0] || !d[1] || max(abs(a[0]), abs(a[1])) > 12) return null; const w = mul(a, bar(b)), dd = d[0] ** 2 + d[1] ** 2;
      return nums(`With $\\langle x, y\\rangle = \\sum_n x[n]\\,\\overline{y[n]}$, find the complex number $c$ that makes $x = (${cx(...a)},\\; c)$ orthogonal to $y = ${cxs([b, d])}$.`, [['Real part of $c$', c[0]], ['Imaginary part of $c$', c[1]]],
        [`We need $(${cx(...a)})(${cx(...bar(b))}) + c\\,(${cx(...bar(d))}) = 0$`, `The first product is $${cx(...w)}$, so $c = \\dfrac{${cx(-w[0], -w[1])}}{${cx(...bar(d))}}$`, `Multiply top and bottom by $${cx(...d)}$: the bottom becomes ${dd}`, `$c = ${cx(...c)}$`]);
    }]]);

ch(4, 'Sinusoids, phasors and complex exponentials',
  ['add-phasors', 'Adding sinusoids with phasors',
    [1400, 60, (r) => {
      const [u, v, A] = pick(r, TRI), X = u * pick(r, [1, -1]), Y = v * pick(r, [1, -1]), c = nonzero(r, -6, 6), d = nonzero(r, -6, 6), a = X + c, b = d - Y; if (!a || !b) return null;
      return nums(`Write $${terms([[a, '\\cos\\omega t'], [b, '\\sin\\omega t'], [c, '\\cos(\\omega t + \\pi)'], [d, '\\cos(\\omega t + \\tfrac{\\pi}{2})']])}$ as one sinusoid. Its phasor $Ae^{j\\phi}$ belongs to $A\\cos(\\omega t + \\phi)$. Give the phasor's real and imaginary parts, and $A$.`, [['Real part', X], ['Imaginary part', Y], ['$A$', A]],
        ['Phasors: $\\cos\\omega t \\to 1$, $\\sin\\omega t = \\cos(\\omega t - \\frac{\\pi}{2}) \\to -j$, $\\cos(\\omega t + \\pi) \\to -1$, $\\cos(\\omega t + \\frac{\\pi}{2}) \\to j$', `Real part: $${plus([a, -c])} = ${X}$. Imaginary part: $${plus([-b, d])} = ${Y}$`, `$A = \\sqrt{${X * X} + ${Y * Y}} = ${A}$`]);
    }],
    [1700, 85, (r) => {
      const p = pick(r, [15, 30, 45, 60, 75, 90, 105, 120, -15, -30, -45, -60, 0]), d = pick(r, [60, 120, -60, -120]), A = int(r, 2, 9), B = int(r, 2, 9), C = int(r, 1, 6), q = p + d, s = pick(r, [180, -180]) + p, k = abs(p + d) > 180 ? null : q; if (k === null || abs(s) > 180 || A === C) return null;
      const n = A - C, sq = n * n + B * B + 2 * n * B * cos(d * RAD);
      return num(`$${A}\\cos(\\omega t ${deg(p)}) + ${B}\\cos(\\omega t ${deg(q)}) + ${C}\\cos(\\omega t ${deg(s)})$ is a single sinusoid. What is the square of its amplitude?`, round(sq, 6),
        [`The third arrow is $180^\\circ$ from the first, so together they make $${A} - ${C} = ${n}$ along $${p}^\\circ$`, `The second arrow is $${abs(d)}^\\circ$ away, and $\\cos${abs(d)}^\\circ = ${abs(d) === 60 ? '\\frac12' : '-\\frac12'}$`, `$|X|^2 = a^2 + b^2 + 2ab\\cos\\theta = ${n * n} + ${B * B} ${n * B * cos(d * RAD) < 0 ? '-' : '+'} ${round(abs(2 * n * B * cos(d * RAD)))} = ${round(sq)}$`]);
    }],
    [1950, 120, (r) => {
      const d = pick(r, [120, 135, 150, -120, -135, -150]), A = int(r, 2, 40), p = 15 * int(r, -4, 4), q = p + d; if (abs(q) > 180) return null; const B = -A * cos(d * RAD), m = A * abs(sin(d * RAD));
      return nums(`You can add $B\\cos(\\omega t ${deg(q)})$ to $${A}\\cos(\\omega t ${deg(p)})$, choosing only $B \\ge 0$. Which $B$ makes the total as quiet as possible, and what amplitude is left? Give both to 2 decimal places.`, [['$B$', B, 0.02], ['Amplitude left', m, 0.02]],
        [`The arrows are $${abs(d)}^\\circ$ apart. Moving along the second direction can only cancel the part of the first arrow that lies along it`, `That part is $${A}\\cos ${abs(d)}^\\circ = ${round(-B, 2)}$, so $B = ${round(B, 2)}$`, `What is left is perpendicular: $${A}\\sin ${abs(d)}^\\circ = ${round(m, 2)}$`]);
    }]],
  ['discrete-twin', 'Different frequency, same samples',
    [1550, 60, (r) => {
      const w = int(r, 11, 79), p = 15 * nonzero(r, -11, 11), m = mod(w, 20), k = (w - m) / 20, fold = m > 10, z = fold ? 20 - m : m; if (m % 10 === 0) return null;
      return nums(`For every integer $n$, $\\cos(${w / 10}\\pi n ${deg(p)})$ equals $\\cos(\\hat\\omega n + \\phi)$ with $0 < \\hat\\omega < \\pi$ and $-180^\\circ < \\phi < 180^\\circ$. Find $\\hat\\omega/\\pi$ and $\\phi$.`, [['$\\hat\\omega/\\pi$', z / 10], ['$\\phi$ in degrees', fold ? -p : p]],
        [k + fold ? `Taking away $${2 * (k + fold)}\\pi n$, a whole number of turns, changes no sample: the frequency becomes $${plus([w / 10, -2 * (k + fold)])} = ${round((w - 20 * (k + fold)) / 10, 1)}$ times $\\pi$` : `$${w / 10}\\pi$ is already between 0 and $\\pi$`, fold ? `It is negative, so use $\\cos(-\\theta) = \\cos\\theta$: $\\hat\\omega = ${z / 10}\\pi$ and the phase flips sign too, to $${-p}^\\circ$` : `It is already between 0 and $\\pi$, so the phase stays $${p}^\\circ$`]);
    }],
    [1750, 80, (r) => {
      const w = int(r, 1, 59), p = 15 * nonzero(r, -11, 11), t = w + 10, m = mod(t, 20), fold = m > 10, z = fold ? 20 - m : m, A = int(r, 2, 9); if (m % 10 === 0) return null;
      return nums(`Write $x[n] = ${A}(-1)^n\\cos(${w / 10}\\pi n ${deg(p)})$ as $${A}\\cos(\\hat\\omega n + \\phi)$ with $0 < \\hat\\omega < \\pi$ and $-180^\\circ < \\phi < 180^\\circ$. Find $\\hat\\omega/\\pi$ and $\\phi$.`, [['$\\hat\\omega/\\pi$', z / 10], ['$\\phi$ in degrees', fold ? -p : p]],
        [`$(-1)^n = \\cos(\\pi n)$, and flipping every other sample adds $\\pi$ to the frequency: $${t / 10}\\pi$`, `Remove whole turns: $${t / 10} - ${2 * floor(t / 20 + (fold ? 1 : 0))} = ${round((fold ? m - 20 : m) / 10, 1)}$`, fold ? `Negative, so flip the sign of the frequency and the phase: $${z / 10}\\pi$ and $${-p}^\\circ$` : `So $\\hat\\omega = ${z / 10}\\pi$ and $\\phi = ${p}^\\circ$`]);
    }]]);

ch(5, 'The idea of frequency',
  ['beats', 'Beats and product tones',
    [1400, 50, (r) => {
      const f = int(r, 100, 480), b = int(r, 2, 9), up = pick(r, [true, false]), slower = pick(r, [true, false]), g = (up === slower) ? f - b : f + b;
      return num(`A fork sounds at exactly ${f} Hz. Played with a string, it gives ${b} loudness swells a second. ${up ? 'Raising' : 'Lowering'} the string's pitch slightly makes the swells ${slower ? 'slower' : 'faster'}. What was the string's original frequency?`, g,
        [`The swells come at the difference of the two frequencies, so the string is at ${f - b} or ${f + b} Hz`, `${slower ? 'Slower swells mean the two got closer' : 'Faster swells mean the two got further apart'}, and the string moved ${up ? 'up' : 'down'}, so it started ${g < f ? 'below' : 'above'} the fork`, `${g} Hz`], { unit: 'Hz', data: { f, b, up, slower } });
    }],
    [1700, 85, (r) => {
      const g = 5 * int(r, 2, 20), f = g + 5 * int(r, 1, 30), a = 2 * int(r, 1, 6), b = nonzero(r, -6, 6), c = int(r, 0, 3), L = a / 2 + b; if (2 * g === f || !L) return null; const P = c * c + L * L / 2 + (a / 2) ** 2 / 2;
      return nums(`Let $x(t) = ${terms([[c, ''], [a, `\\cos(2\\pi\\cdot ${f}t)\\cos(2\\pi\\cdot ${g}t)`], [b, `\\cos(2\\pi\\cdot ${f - g}t)`]])}$. Find the highest frequency in it, the amplitude of its ${f - g} Hz line, and its average power.`, [['Highest frequency, Hz', f + g], [`Amplitude at ${f - g} Hz`, abs(L)], ['Average power', P]],
        [`The product is $${terms([[a / 2, `\\cos(2\\pi\\cdot ${f - g}t)`], [a / 2, `\\cos(2\\pi\\cdot ${f + g}t)`]])}$`, `So the lines are at ${f - g} and ${f + g} Hz, and none at ${f} or ${g}`, `At ${f - g} Hz the coefficients add: $${plus([a / 2, b])} = ${L}$, amplitude ${abs(L)}`, `Power: ${c ? `$${c * c}$ from the constant, plus ` : ''}$\\frac{${L * L}}{2} + \\frac{${a * a / 4}}{2}$, total $${P}$`]);
    }]],
  ['common-period', 'The period of a sum',
    [1400, 50, (r) => {
      const g = pick(r, [4, 5, 8, 10, 20, 25, 40, 50, 100]), m = sample(r, [2, 3, 4, 5, 6, 7, 8, 9, 10, 11], 3).sort((a, b) => a - b); if (gcd(gcd(m[0], m[1]), m[2]) > 1) return null; const A = [int(r, 1, 5), nonzero(r, -5, 5), nonzero(r, -5, 5)];
      return num(`$x(t) = ${terms(m.map((k, i) => [A[i], `\\${i === 1 ? 'sin' : 'cos'}(2\\pi\\cdot ${k * g}t)`]))}$, with $t$ in seconds. After how many milliseconds does it first repeat?`, 1000 / g,
        [`Every tone must finish whole cycles, so look for the largest frequency that divides ${m.map((k) => k * g).join(', ')}`, `That is ${g} Hz, even though no tone sits there`, `Period $1000/${g} = ${1000 / g}$ ms`], { unit: 'ms' });
    }],
    [1700, 80, (r) => {
      const g = pick(r, [1, 2, 4, 5, 10, 20, 25, 50]), [m, n] = sample(r, [1, 2, 3, 4, 5, 6, 7, 8, 9, 11, 13], 2), f = max(m, n) * g, h = min(m, n) * g, k = gcd(f + h, f - h), a = int(r, 2, 9); if (k === gcd(f, h) && r() < 0.6) return null;
      return num(`$x(t) = ${a}\\cos(2\\pi\\cdot ${f}t)\\cos(2\\pi\\cdot ${h}t)$, with $t$ in seconds. What is its fundamental period in milliseconds, to 2 decimal places?`, 1000 / k,
        [`The product is two tones, at $${f} - ${h} = ${f - h}$ and $${f} + ${h} = ${f + h}$ Hz`, `Their greatest common divisor is ${k} Hz${k !== gcd(f, h) ? `, which is not the ${gcd(f, h)} Hz you get from ${f} and ${h}` : ''}`, `Period $1000/${k} = ${round(1000 / k, 2)}$ ms`], { near: 0.006, unit: 'ms' });
    }]]);

ch(6, 'Fourier series',
  ['complex-coefficients', 'Complex and real coefficients',
    [1400, 50, (r) => {
      const c0 = int(r, -3, 5), a = nonzero(r, -5, 5), b = nonzero(r, -5, 5), c = int(r, -4, 4), d = nonzero(r, -4, 4);
      return nums(`A real signal has Fourier coefficients $c_0 = ${c0}$, $c_1 = ${cx(a, b)}$, $c_2 = ${cx(c, d)}$ and none above, in $x(t) = \\sum_k c_k e^{jk\\omega_0 t}$. Write it as $c_0 + a_1\\cos\\omega_0 t + b_1\\sin\\omega_0 t + a_2\\cos 2\\omega_0 t + b_2\\sin 2\\omega_0 t$.`, [['$a_1$', 2 * a], ['$b_1$', -2 * b], ['$a_2$', 2 * c], ['$b_2$', -2 * d]],
        ['The signal is real, so $c_{-k} = \\overline{c_k}$ and each pair gives $2\\,\\mathrm{Re}(c_k e^{jk\\omega_0 t})$', 'That is $2\\,\\mathrm{Re}(c_k)\\cos k\\omega_0 t - 2\\,\\mathrm{Im}(c_k)\\sin k\\omega_0 t$', `$a_1 = ${2 * a}$, $b_1 = ${-2 * b}$, $a_2 = ${2 * c}$, $b_2 = ${-2 * d}$`]);
    }],
    [2000, 130, (r) => {
      const c0 = nonzero(r, -4, 4), p = 2 * nonzero(r, -4, 4), q = 2 * nonzero(r, -4, 4), s = 2 * nonzero(r, -3, 3), sine = pick(r, [0, 1]), c1 = [p / 2, -q / 2], c2 = sine ? [0, -s / 2] : [s / 2, 0], sq = mul(c1, c1), y = add(sq, [2 * c0 * c2[0], 2 * c0 * c2[1]]);
      return nums(`Let $x(t) = ${terms([[c0, ''], [p, '\\cos\\omega_0 t'], [q, '\\sin\\omega_0 t'], [s, `\\${sine ? 'sin' : 'cos'} 2\\omega_0 t`]])}$ and $y(t) = x(t)^2$. Find the complex Fourier coefficient $c_2$ of $y$, the one that multiplies $e^{j2\\omega_0 t}$.`, [['Real part', y[0]], ['Imaginary part', y[1]]],
        [`Coefficients of $x$: $c_0 = ${c0}$, $c_1 = \\frac12(a_1 - jb_1) = ${cx(...c1)}$, $c_2 = ${cx(...c2)}$`, 'Multiplying signals convolves their coefficients. The pairs of indices that add to 2 are $1+1$, $0+2$ and $2+0$', `$c_1^2 = ${cx(...sq)}$ and $2c_0c_2 = ${cx(2 * c0 * c2[0], 2 * c0 * c2[1])}$`, `Sum: $${cx(...y)}$`]);
    }]],
  ['fourier-integral', 'Coefficients of pulses and steps',
    [1550, 70, (r) => {
      const n = pick(r, [2, 3, 4, 5, 6, 8]), A = int(r, 2, 60), k = int(r, 1, 9), s = abs(sin(PI * k / n)); if (s < 1e-9) return null; const nice = [0, 0.5, sqrt(0.5), sqrt(0.75), 1].some((v) => abs(v - s) < 1e-9); if (!nice) return null;
      return nums(`A pulse train of period $T$ equals ${A} for $0 < t < T/${n}$ and 0 for the rest of each period. Find $c_0$ and $|c_${k}|$, where $c_k = \\frac1T\\int_0^T x(t)e^{-jk\\omega_0 t}\\,dt$. Give both to 3 decimal places.`, [['$c_0$', A / n, 0.0011], [`$|c_${k}|$`, A * s / (PI * k), 0.0025]],
        [`$c_0$ is the average, $${A}/${n} = ${round(A / n, 3)}$`, `Integrating, $|c_k| = \\frac{${A}}{\\pi k}\\left|\\sin\\frac{\\pi k}{${n}}\\right|$`, `$\\left|\\sin ${piFrac(k, n)}\\right| = ${round(s, 4)}$, so $|c_${k}| = \\frac{${A} \\times ${round(s, 4)}}{${k === 1 ? '' : k}\\pi} = ${round(A * s / (PI * k), 3)}$`]);
    }],
    [1950, 150, (r) => {
      const v = list(r, 4, -4, 6), p = v[0] - v[2], q = v[3] - v[1], re = p + q, im = q - p; if (!p || !q || !re || !im) return null;
      return nums(`A signal of period $T$ takes the constant values ${v.join(', ').replace(/, (?=[^,]*$)/, ' and ').replace(/-/g, '−')} on the four quarters of each period, in that order from $t = 0$. With $c_1 = \\frac1T\\int_0^T x(t)e^{-j\\omega_0 t}\\,dt$, find $2\\pi c_1$ exactly.`, [['Real part of $2\\pi c_1$', re], ['Imaginary part of $2\\pi c_1$', im]],
        ['At the quarter points $e^{-j\\omega_0 t}$ is $1, -j, -1, j, 1$', 'The integral over quarter $m$ is $\\frac{j}{2\\pi}$ times (end value minus start value), so $2\\pi c_1 = j\\sum_m v_m(-j)^m(-j-1) = (1 - j)\\sum_m v_m(-j)^m$', `$\\sum_m v_m(-j)^m = (${v[0]}) - (${v[2]}) + j\\left[(${v[3]}) - (${v[1]})\\right] = ${cx(p, q)}$`, `$(1 - j)(${cx(p, q)}) = ${cx(re, im)}$`], { data: { v } });
    }]],
  ['square-harmonics', 'Harmonics of a square wave',
    [1450, 50, (r) => {
      const lo = int(r, -9, 8), hi = lo + int(r, 2, 16), k = pick(r, [3, 5, 7, 9]), f = 10 * int(r, 5, 60), A = 4 * ((hi - lo) / 2) / (PI * k);
      return nums(`A square wave switches between $${lo}$ and $${hi}$, spending equal time at each, ${f} times a second. Find its average, and the frequency and amplitude of its harmonic number ${k}. Give the amplitude to 2 decimal places.`, [['Average', (lo + hi) / 2], ['Frequency, Hz', k * f], ['Amplitude', A, 0.011]],
        [`It is the average $${(lo + hi) / 2}$ plus a $\\pm ${(hi - lo) / 2}$ square wave`, `A $\\pm 1$ square wave has odd harmonics of amplitude $\\frac{4}{\\pi k}$`, `$${(hi - lo) / 2} \\times \\frac{4}{${k}\\pi} = ${round(A, 2)}$, at $${k} \\times ${f} = ${k * f}$ Hz`]);
    }],
    [1750, 95, (r) => {
      const lo = int(r, -6, 4), d = int(r, 1, 8), hi = lo + 2 * d, f = 10 * int(r, 5, 40), K = pick(r, [1, 3, 5]), fc = f * K + int(r, 1, 19) * f / 10, m = lo + d, ks = [1, 3, 5].filter((k) => k <= K), P = m * m + sum(ks.map((k) => 8 * d * d / (PI * PI * k * k))); if (!m) return null;
      return num(`A ${f} Hz square wave spends equal time at $${lo}$ and $${hi}$. An ideal low-pass filter removes everything above ${fc} Hz and leaves the rest alone. What is the average power of the output, to 2 decimal places?`, P,
        [`It is $${m}$ plus a $\\pm ${d}$ square wave with odd harmonics of amplitude $\\frac{4 \\times ${d}}{\\pi k}$`, `Below ${fc} Hz that leaves the constant and harmonic${ks.length > 1 ? 's' : ''} ${ks.join(', ')}`, `A harmonic's power is half its amplitude squared: $\\frac{8 \\times ${d * d}}{\\pi^2k^2} = \\frac{${round(8 * d * d / PI / PI, 3)}}{k^2}$`, `$${m * m} + ${ks.map((k) => round(8 * d * d / (PI * PI * k * k), 3)).join(' + ')} = ${round(P, 2)}$`], { near: 0.02 });
    }]]);

ch(7, 'The Fourier transform',
  ['transform-pairs', 'Reading transform pairs',
    [1450, 55, (r) => {
      const h = int(r, 2, 15), tau = pick(r, [2, 4, 5, 8, 10, 12, 16, 20, 25, 30, 32, 40, 50, 60, 80]), a = pick(r, [2, 4, 5, 0.5, 0.2, 0.25]), w = tau / a;
      return nums(`A pulse $x(t)$ has height ${h} for $|t| < ${tau / 2}$ ms and is zero elsewhere. Let $y(t) = x(${a}t)$. Find $Y(0)$, in units of height × ms, and the first positive frequency in Hz where the spectrum of $y$ is zero, to 2 decimal places.`, [['$Y(0)$', h * w], ['First zero, Hz', 1000 / w, 0.006]],
        [`$x$ is ${tau} ms wide. $x(${a}t)$ is ${tau} ÷ ${a} = ${w} ms wide and just as tall`, `$Y(0)$ is the area under $y$: $${h} \\times ${w} = ${round(h * w, 6)}$`, `A pulse of width $\\tau$ has its first zero at $f = 1/\\tau$: $1000/${w} = ${round(1000 / w, 3)}$ Hz`]);
    }],
    [1700, 85, (r) => {
      const [p, q, c] = pick(r, TRI.slice(0, 12)), a = int(r, 1, 9) * pick(r, [1, 10, 5]) * p, w = a * q / p, K = int(r, 2, 9) * a;
      return nums(`Let $x(t) = ${K}e^{-${a}t}$ for $t \\ge 0$ and 0 before, with $t$ in seconds. At which positive $\\omega$ has $|X(j\\omega)|$ fallen to $${frac(p, c)}$ of $|X(0)|$? What is $\\tan$ of the phase of $X(j\\omega)$ there, to 3 decimal places?`, [['$\\omega$, rad/s', w], ['$\\tan\\angle X$', -q / p, 0.0015]],
        [`$X(j\\omega) = \\dfrac{${K}}{${a} + j\\omega}$, so $\\dfrac{|X(j\\omega)|}{|X(0)|} = \\dfrac{${a}}{\\sqrt{${a}^2 + \\omega^2}}$`, `Set it to $${frac(p, c)}$: $${a}^2 + \\omega^2 = \\left(${a} \\times ${frac(c, p)}\\right)^2 = ${round((a * c / p) ** 2)}$, so $\\omega = ${w}$`, `The phase is minus the angle of $${a} + j${w}$, so its tangent is $-${w}/${a} = ${round(-q / p, 3)}$`]);
    }]],
  ['transform-areas', 'Areas and Parseval',
    [1550, 70, (r) => {
      const a = -int(r, 1, 6), b = int(r, 1, 6), p = int(r, a + 1, max(a + 1, b - 1)), h = int(r, 1, 6) * 2, x0 = p === 0 ? h : p > 0 ? h * -a / (p - a) : h * b / (b - p); if (p >= b || !Number.isInteger(x0 * 4)) return null; const k = pick(r, [1, 3, 5]);
      return nums(`A triangular pulse $x(t)$ rises in a straight line from 0 at $t = ${a}$ to ${h} at $t = ${p}$, then falls in a straight line to 0 at $t = ${b}$. With $X(j\\omega) = \\int x(t)e^{-j\\omega t}\\,dt$, find $X(0)$ and $\\frac{${k}}{2\\pi}\\int_{-\\infty}^{\\infty} X(j\\omega)\\,d\\omega$.`, [['$X(0)$', h * (b - a) / 2], ['The integral', k * x0]],
        [`Put $\\omega = 0$ in the definition: $X(0)$ is the area, $\\frac12 \\times ${b - a} \\times ${h} = ${h * (b - a) / 2}$`, `Put $t = 0$ in the inverse transform: $\\frac{1}{2\\pi}\\int X\\,d\\omega = x(0)$`, `On the pulse, $x(0) = ${x0}$${k > 1 ? `, and $${k} \\times ${x0} = ${k * x0}$` : ''}`], { data: { a, b, p, h, k } });
    }],
    [2050, 130, (r) => {
      const [a, b, c] = sample(r, [1, 2, 3, 4, 5, 6, 7, 8, 9], 3), p = int(r, 1, 6), q = nonzero(r, -6, 6), k = p * min(a, b) + q * min(a, c); if (!k) return null;
      const w = (n) => (n === 1 ? 't' : `${n}t`);
      return num(`$\\displaystyle\\int_{-\\infty}^{\\infty} \\frac{\\sin(${w(a)})\\left[${terms([[p, `\\sin(${w(b)})`], [q, `\\sin(${w(c)})`]])}\\right]}{t^2}\\,dt = K\\pi$. Find $K$.`, k,
        ['$\\dfrac{\\sin(\\Omega t)}{\\pi t}$ has transform 1 for $|\\omega| < \\Omega$ and 0 outside', 'By Parseval, $\\displaystyle\\int \\frac{\\sin at}{\\pi t}\\,\\frac{\\sin bt}{\\pi t}\\,dt = \\frac{1}{2\\pi} \\times (\\text{overlap of the two boxes}) = \\frac{2\\min(a,b)}{2\\pi}$', 'So $\\displaystyle\\int \\frac{\\sin at\\,\\sin bt}{t^2}\\,dt = \\pi\\min(a, b)$', `$K = ${prods([p, q], [min(a, b), min(a, c)])} = ${k}$`], { data: { a, b, c, p, q } });
    }]]);

const dft = (x, k) => { const N = x.length; let a = 0, b = 0; x.forEach((v, n) => { a += v * cos(2 * PI * k * n / N); b -= v * sin(2 * PI * k * n / N); }); return [round(a, 9), round(b, 9)]; };
ch(8, 'The discrete Fourier transform',
  ['dft-by-hand', 'Small DFTs by hand',
    [1350, 55, (r) => {
      const x = list(r, 4, -5, 7), a = dft(x, 1), b = dft(x, 2); if (!a[0] || !a[1]) return null;
      return nums(`For $x = ${seq(x)}$, find $X[1]$ and $X[2]$ of the 4-point DFT $X[k] = \\sum_n x[n]e^{-j2\\pi kn/4}$.`, [['Real part of $X[1]$', a[0]], ['Imaginary part of $X[1]$', a[1]], ['$X[2]$', b[0]]],
        [`Row 1 of the matrix is $(1, -j, -1, j)$: $X[1] = (${x[0]}) - (${x[2]}) + j\\left[(${x[3]}) - (${x[1]})\\right] = ${cx(...a)}$`, `Row 2 is $(1, -1, 1, -1)$: $X[2] = (${x[0]}) - (${x[1]}) + (${x[2]}) - (${x[3]}) = ${b[0]}$`]);
    }],
    [1650, 85, (r) => {
      const x = list(r, 4, -4, 6), X = [0, 1, 2].map((k) => dft(x, k)); if (!X[1][0] || !X[1][1]) return null;
      return nums(`A real 4-sample signal has DFT values $X[0] = ${X[0][0]}$, $X[1] = ${cx(...X[1])}$ and $X[2] = ${X[2][0]}$. Find $x[1]$, $x[2]$ and its energy $\\sum_n x[n]^2$.`, [['$x[1]$', x[1]], ['$x[2]$', x[2]], ['Energy', en(x)]],
        [`The signal is real, so $X[3] = \\overline{X[1]} = ${cx(...bar(X[1]))}$`, `$x[1] = \\frac14(X[0] + jX[1] - X[2] - jX[3])$ and $j(X[1] - X[3]) = ${-2 * X[1][1]}$, so $x[1] = ${x[1]}$`, `$x[2] = \\frac14(X[0] - X[1] + X[2] - X[3]) = \\frac14(${plus([X[0][0], X[2][0], -2 * X[1][0]])}) = ${x[2]}$`, `Parseval: $\\frac14\\sum|X[k]|^2 = \\frac14(${X[0][0] ** 2} + 2 \\times ${X[1][0] ** 2 + X[1][1] ** 2} + ${X[2][0] ** 2}) = ${en(x)}$`]);
    }],
    [1900, 150, (r) => {
      const x = list(r, 8, -3, 4), k = pick(r, [1, 3]), a = dft(x, k), d = [0, 1, 2, 3].map((i) => x[i] - x[i + 4]), s = k === 1 ? 1 : -1, h = sqrt(0.5); if (!d[1] || !d[3] || !(d[1] - d[3]) || !(d[1] + d[3])) return null;
      return nums(`Find $X[${k}]$ of the 8-point DFT of $x = ${seq(x)}$, to 2 decimal places. Take $\\frac{1}{\\sqrt2} = 0.7071$.`, [['Real part', a[0], 0.015], ['Imaginary part', a[1], 0.015]],
        [`For odd $k$, samples four apart enter with opposite signs. Fold them: $d[n] = x[n] - x[n+4]$ gives $${seq(d)}$`, `Weights for $n = 0$ to $3$ are $1$, $${s < 0 ? '-' : ''}\\frac{1}{\\sqrt2}(1 ${s < 0 ? '+' : '-'} j)$, $${s < 0 ? '' : '-'}j$, $${s < 0 ? '' : '-'}\\frac{1}{\\sqrt2}(1 ${s < 0 ? '-' : '+'} j)$`, `Real part: $${d[0]} ${s < 0 ? '-' : '+'} 0.7071 \\times (${plus([d[1], -d[3]])}) = ${round(d[0] + s * h * (d[1] - d[3]), 2)}$`, `Imaginary part: $${-s * d[2]} - 0.7071 \\times (${plus([d[1], d[3]])}) = ${round(-s * d[2] - h * (d[1] + d[3]), 2)}$`]);
    }]],
  ['read-bins', 'Reading bins',
    [1350, 50, (r) => {
      const fs = pick(r, [200, 400, 500, 800, 1000, 2000, 4000, 8000]), N = pick(r, [50, 80, 100, 160, 200, 250, 400, 500]), k = int(r, 1, N - 1), A = int(r, 1, 12) / 2, up = k > N / 2, f = min(k, N - k) * fs / N; if (abs(2 * k - N) < 3) return null;
      return nums(`${N} samples of a real signal, taken at ${say(fs)} Hz, hold one sinusoid that fits a whole number of cycles. Its $N$-point DFT has $|X[${k}]| = ${A * N / 2}$ and one other nonzero bin. Find the sinusoid's frequency and amplitude. Give decimals to 3 places.`, [['Frequency, Hz', f], ['Amplitude', A]],
        [`Bins are ${fs / N} Hz apart`, up ? `Bin ${k} is past $N/2 = ${N / 2}$, so it is the mirror image of bin $${N} - ${k} = ${N - k}$` : `Bin ${k} is below $N/2 = ${N / 2}$, so it is the positive frequency`, `Frequency ${min(k, N - k)} × ${fs / N} = ${round(f, 3)} Hz`, `A sinusoid of amplitude $A$ gives $|X| = AN/2$, so $A = 2 \\times ${A * N / 2}/${N} = ${A}$`], { data: { fs, N, k, mag: A * N / 2 } });
    }],
    [1650, 80, (r) => {
      const a = nonzero(r, -5, 5), b = nonzero(r, -5, 5), k = int(r, 1, 3), c = int(r, -3, 3), d = nonzero(r, -3, 3), K = 8 - k;
      return nums(`Let $x[n] = ${terms([[c, ''], [a, `\\cos(${2 * k}\\pi n/8)`], [b, `\\sin(${2 * k}\\pi n/8)`], [d, '(-1)^n']])}$ for $n = 0$ to $7$. Find the 8-point DFT values $X[${K}]$ and $X[4]$.`, [[`Real part of $X[${K}]$`, 4 * a], [`Imaginary part of $X[${K}]$`, 4 * b], ['$X[4]$', 8 * d]],
        [`A cosine puts $\\frac{N}{2} = 4$ times its amplitude in bins ${k} and ${K}`, `$\\sin\\theta = (e^{j\\theta} - e^{-j\\theta})/2j$, so a sine puts $-4j$ times its amplitude in bin ${k} and $+4j$ times in bin ${K}`, `$X[${K}] = ${cx(4 * a, 4 * b)}$`, `$(-1)^n$ matches row 4 exactly, so $X[4] = 8 \\times ${d < 0 ? `(${d})` : d} = ${8 * d}$`]);
    }]]);

ch(9, 'The fast Fourier transform',
  ['fft-cost', 'Counting FFT work',
    [1350, 50, (r) => {
      const p = int(r, 6, 12), N = 2 ** p, rate = int(r, 5, 120), h = pick(r, [2, 4]), fs = rate * N / h;
      return num(`A tracker sampled at ${say(fs)} Hz takes the FFT of the latest ${say(N)} samples every ${say(N / h)} samples. A radix-2 FFT needs $\\frac{N}{2}\\log_2 N$ complex multiplies. How many complex multiplies is that per second?`, rate * N / 2 * p,
        [`${say(fs)} ÷ ${say(N / h)} = ${rate} FFTs a second`, `Each costs $${N / 2} \\times ${p} = ${big(N / 2 * p)}$`, `$${rate} \\times ${big(N / 2 * p)} = ${big(rate * N / 2 * p)}$`], { data: { fs, N, hop: N / h } });
    }],
    [1650, 80, (r) => {
      const p = int(r, 7, 14), N = 2 ** p, t = int(r, 2, 120), c = N * N * t / 1000, f = N / 2 * p * t / 1000, more = pick(r, [2, 4]), N2 = N * more, f2 = N2 / 2 * log2(N2) * t / 1000;
      return nums(`One complex multiply takes ${t} ns, and nothing else costs time. A direct DFT needs $N^2$ of them, a radix-2 FFT $\\frac{N}{2}\\log_2 N$. For $N = ${big(N)}$, how many times faster is the FFT? And how many microseconds does an FFT of $${more}N$ points take? Give both to 1 decimal place.`, [['Times faster', c / f, 0.06], ['Longer FFT, µs', f2, max(0.06, f2 * 0.002)]],
        [`The ratio is $\\dfrac{N^2}{\\frac{N}{2}\\log_2 N} = \\dfrac{2N}{\\log_2 N} = \\dfrac{${2 * N}}{${p}} = ${round(c / f, 1)}$; the time per multiply cancels`, `$N = ${big(N2)}$ needs $${big(N2 / 2)} \\times ${log2(N2)} = ${big(N2 / 2 * log2(N2))}$ multiplies`, `At ${t} ns each that is ${round(f2, 1)} µs, slightly more than ${more} times the shorter one`], { data: { t, N, more } });
    }]],
  ['butterfly', 'The butterfly',
    [1500, 65, (r) => {
      const E = [int(r, -5, 5), int(r, -5, 5)], O = [nonzero(r, -5, 5), nonzero(r, -5, 5)], [N, k] = pick(r, [[8, 2], [4, 1], [16, 4]]), t = mul([0, -1], O);
      return nums(`In an ${N}-point FFT, the even samples have half-size DFT value $E[${k}] = ${cx(...E)}$ and the odd samples have $O[${k}] = ${cx(...O)}$. With $W_N = e^{-j2\\pi/N}$, find $X[${k}]$ and $X[${k + N / 2}]$.`.replace('an 4', 'a 4').replace('an 16', 'a 16'), [[`Real part of $X[${k}]$`, E[0] + t[0]], [`Imaginary part of $X[${k}]$`, E[1] + t[1]], [`Real part of $X[${k + N / 2}]$`, E[0] - t[0]], [`Imaginary part of $X[${k + N / 2}]$`, E[1] - t[1]]],
        [`The twiddle is $W_{${N}}^{${k}} = e^{-j\\pi/2} = -j$`, `$-j(${cx(...O)}) = ${cx(...t)}$`, `Add it for $X[${k}]$: $${cx(...add(E, t))}$`, `Subtract it for $X[${k + N / 2}]$: $${cx(E[0] - t[0], E[1] - t[1])}$`], { data: { N, k, E, O } });
    }],
    [1800, 110, (r) => {
      const a = nonzero(r, -5, 5), b = nonzero(r, -5, 5), E = [int(r, -6, 6), int(r, -6, 6)], k = pick(r, [1, 3]), w = k === 1 ? [1, -1] : [-1, -1], t = mul(w, [a, b]);
      return nums(`In an 8-point FFT, $E[${k}] = ${cx(...E)}$ and $O[${k}] = \\sqrt2\\,(${cx(a, b)})$, the 4-point DFTs of the even and odd samples. Find $X[${k}]$ and $X[${k + 4}]$ exactly.`, [[`Real part of $X[${k}]$`, E[0] + t[0]], [`Imaginary part of $X[${k}]$`, E[1] + t[1]], [`Real part of $X[${k + 4}]$`, E[0] - t[0]], [`Imaginary part of $X[${k + 4}]$`, E[1] - t[1]]],
        [`$W_8^{${k}} = e^{-j${k === 1 ? '' : 3}\\pi/4} = \\frac{1}{\\sqrt2}(${cx(...w)})$`, `The square roots cancel: $W_8^{${k}}O[${k}] = (${cx(...w)})(${cx(a, b)}) = ${cx(...t)}$`, `$X[${k}] = E + WO = ${cx(...add(E, t))}$`, `$X[${k + 4}] = E - WO = ${cx(E[0] - t[0], E[1] - t[1])}$`], { data: { k, E, a, b } });
    }]],
  ['bit-reversal', 'Bit reversal',
    [1250, 40, (r) => {
      const p = pick(r, [6, 7, 8, 9, 10, 10, 11, 11, 11]), N = 2 ** p, s = int(r, 3, N - 2), rev = parseInt(s.toString(2).padStart(p, '0').split('').reverse().join(''), 2); if (rev === s) return null;
      return num(`A ${say(N)}-point radix-2 FFT stores its input in bit-reversed order, with indices starting at 0. Which input sample goes in slot ${s}?`, rev,
        [`${say(N)} = 2 to the power ${p}, so write ${s} with ${p} bits: ${s.toString(2).padStart(p, '0')}`, `Reversed: ${rev.toString(2).padStart(p, '0')}, which is ${rev}`], { data: { N, s } });
    }],
    [1550, 80, (r) => {
      const p = pick(r, [7, 8, 9, 10, 10, 11, 11, 11]), N = 2 ** p, R = (x) => parseInt(x.toString(2).padStart(p, '0').split('').reverse().join(''), 2), i = int(r, 1, N - 2), s = R(i); if (s === N - 1) return null; const nx = R(s + 1);
      return num(`The input of a ${say(N)}-point radix-2 FFT is stored in bit-reversed order, with indices starting at 0. Which input sample sits in the slot just after the one holding sample ${i}?`, nx,
        [`${i} in ${p} bits is ${i.toString(2).padStart(p, '0')}. Reversed, that is slot ${s.toString(2).padStart(p, '0')} = ${s}`, `The next slot is ${s + 1} = ${(s + 1).toString(2).padStart(p, '0')}`, `Reverse again: ${nx.toString(2).padStart(p, '0')} = ${nx}`], { data: { N, i } });
    }]]);

ch(10, 'The short-time Fourier transform',
  ['window-length', 'Choosing a window length',
    [1450, 65, (r) => {
      const fs = pick(r, [100, 128, 200, 256, 500, 1000, 2000, 4000, 8000, 16000, 44100, 48000]), d = pick(r, fs < 300 ? [1, 2, 3, 4, 5, 6] : [5, 7, 8, 10, 12, 15, 18, 20, 25, 26, 30, 40, 45, 50]), f = 5 * int(r, 2, 40), N = 2 ** ceil(log2(fs / d) - 1e-9); if (N < 16 || f + d > fs / 2.2) return null;
      return nums(`Two tones at ${f} and ${f + d} Hz are sampled at ${say(fs)} Hz. Using $\\Delta f \\approx 1/T$, what is the shortest power-of-two window that can separate them? How long is that window in ms, to 1 decimal place?`, [['Samples', N], ['Length, ms', 1000 * N / fs, 0.06]],
        [`They are ${d} Hz apart, so $T \\ge 1/${d}$ s, which is $${fs}/${d} = ${round(fs / d, 1)}$ samples`, `The next power of two is ${say(N)}`, `${say(N)} ÷ ${say(fs)} s is ${round(1000 * N / fs, 1)} ms. An onset inside the window can't be timed much better than that`], { data: { fs, d, f } });
    }],
    [1900, 120, (r) => {
      const s = pick(r, [4, 5, 8, 10, 16, 20, 25, 40, 50]), D = pick(r, [1, 2, 3, 4, 5, 0.5]), f1 = 10 * int(r, 5, 60), f2 = f1 + s * s * D, up = pick(r, [true, false]);
      return nums(`A chirp glides steadily from ${up ? f1 : f2} to ${up ? f2 : f1} Hz in ${D} s. In a window of length $T$, its spectral line is blurred by about $1/T$ from the window and by the change in frequency during the window. Which $T$, in ms, makes the two blurs equal, and how big is each, in Hz?`, [['$T$, ms', 1000 / s], ['Each blur, Hz', s]],
        [`The chirp moves $${f2 - f1}/${D} = ${s * s}$ Hz every second`, `During a window it moves $${s * s}T$. Set $${s * s}T = 1/T$`, `$T^2 = 1/${s * s}$, so $T = 1/${s}$ s = ${1000 / s} ms`, `Both blurs are $1/T = ${s}$ Hz. A longer or shorter window makes one of them worse`], { data: { f1, f2, D } });
    }]],
  ['stft-grid', 'Frames, hops and bins',
    [1500, 70, (r) => {
      const fs = pick(r, [1000, 2000, 4000, 8000, 16000]), N = pick(r, [200, 256, 400, 500, 512, 800, 1000]), h = pick(r, [2, 4]), H = N / h, F = int(r, 8, 90), L = N + (F - 1) * H + int(r, 0, H - 1), t = ((F - 1) * H + N / 2) / fs * 1000;
      return nums(`A recording of ${say(L)} samples at ${say(fs)} Hz is cut into windows of ${N} samples with a hop of ${H}, starting at sample 0 and using only complete windows. How many frames are there? Counting frames from 0, frame $m$ is centred at sample $mH + N/2$: where is the last frame centred, in ms?`, [['Frames', F], ['Last centre, ms', t, 0.011]],
        [`The last window must start by sample $${L} - ${N} = ${L - N}$`, `$\\lfloor ${L - N}/${H}\\rfloor + 1 = ${F}$ frames`, `The last frame is $m = ${F - 1}$, centred at sample $${F - 1} \\times ${H} + ${N / 2} = ${(F - 1) * H + N / 2}$`, `That is ${round(t, 3)} ms`], { data: { fs, N, H, L } });
    }],
    [1700, 90, (r) => {
      const fs = pick(r, [1000, 2000, 4000, 8000, 16000]), N = pick(r, [64, 128, 256, 512]), H = N / pick(r, [2, 4]), P = N * pick(r, [2, 4, 8]), k = int(r, 3, P / 2 - 1), m = int(r, 2, 40);
      return nums(`An STFT at ${say(fs)} Hz uses a ${N}-sample window, hop ${H}, and pads each frame with zeros to a ${say(P)}-point DFT. A peak appears in bin ${k} of frame ${m}. Frame $m$ starts at sample $mH$. Find the peak's frequency, the start of the frame, and the real resolution $1/T$ set by the window.`, [['Peak, Hz', k * fs / P, 0.02], ['Frame start, ms', m * H / fs * 1000], ['Resolution, Hz', fs / N, 0.02]],
        [`Padded bins are $${fs}/${P} = ${round(fs / P, 4)}$ Hz apart, so bin ${k} is at ${round(k * fs / P, 2)} Hz`, `The frame starts at sample $${m} \\times ${H} = ${m * H}$, which is ${m * H / fs * 1000} ms`, `Zeros add no information. The window holds ${N} real samples, so $1/T = ${fs}/${N} = ${round(fs / N, 2)}$ Hz`], { data: { fs, N, H, P, k, m } });
    }]]);

ch(11, 'Properties and the convolution theorem',
  ['shift-scale-spectrum', 'Delays and shifts in the spectrum',
    [1500, 65, (r) => {
      const f1 = 10 * int(r, 1, 30), df = pick(r, [5, 10, 20, 25, 40, 50]), step = -nonzero(r, -16, 16) * 10, p1 = 10 * int(r, -17, 17), p2 = p1 + step, d = -step / 360 / df * 1000; if (abs(p2) > 175 || !Number.isInteger(d * 36) || step === 0) return null;
      return num(`$y$ is an exact delayed copy of $x$. The phase of $Y(f)$ minus the phase of $X(f)$ is $${p1}^\\circ$ at ${f1} Hz and $${p2}^\\circ$ at ${f1 + df} Hz, and the phase does not wrap in between. By how many ms does $y$ lag $x$? Give 2 decimal places, negative if $y$ comes first.`, d,
        ['A delay $t_0$ multiplies the spectrum by $e^{-j2\\pi ft_0}$, so the phase falls by $360t_0$ degrees per hertz', `The slope is $${step}^\\circ$ over ${df} Hz. One reading alone could hide whole turns, but the slope can't`, `$t_0 = -\\dfrac{${step}}{360 \\times ${df}}$ s $= ${round(d, 2)}$ ms`], { near: 0.011, unit: 'ms', data: { f1, df, p1, p2 } });
    }],
    [1700, 90, (r) => {
      const P = 2 * int(r, 1, 12), B = 10 * int(r, 1, 12), a = pick(r, [2, 4, 5, 0.5]), f0 = a * B + 10 * int(r, 1, 60), g = pick(r, [1, 2, 3, 4]);
      return nums(`$X(f)$ is real, peaks at $X(0) = ${P}$, and is zero for $|f| \\ge ${B}$ Hz. Let $y(t) = ${terms([[g, `x(${a}t)\\cos(2\\pi\\cdot ${f0}t)`]])}$. Over which positive frequencies can $Y(f)$ be nonzero, and what is $Y(${f0})$?`, [['Lowest, Hz', f0 - a * B], ['Highest, Hz', f0 + a * B], [`$Y(${f0})$`, g * P / a / 2]],
        [`$x(${a}t)$ has transform $\\frac{1}{${a}}X(f/${a})$: ${a > 1 ? 'wider and lower' : 'narrower and taller'}, reaching ${a * B} Hz with peak $${P / a}$`, `The cosine makes two half-height copies, centred at $\\pm ${f0}$ Hz`, `So $Y$ runs from ${f0 - a * B} to ${f0 + a * B} Hz, and $Y(${f0}) = ${g > 1 ? `${g} \\times ` : ''}\\frac12 \\times ${P / a} = ${round(g * P / a / 2, 4)}$. The other copy does not reach there`]);
    }]],
  ['circular-convolution', 'Circular convolution',
    [1550, 75, (r) => {
      const N = pick(r, [4, 5]), x = list(r, N, -3, 5), h = list(r, 3, -3, 4); if (h.includes(0) || !x[N - 1] || !x[N - 2]) return null; const y = conv(x, h), c = [y[0] + y[N], y[1] + y[N + 1]];
      return nums(`The ${N}-point DFTs of $x = ${seq(x)}$ and $h = (${h.concat(Array(N - 3).fill(0)).join(', ')})$ are multiplied together, and the product is inverse transformed to give $y$. Find $y[0]$, $y[1]$ and $y[2]$.`, [['$y[0]$', c[0]], ['$y[1]$', c[1]], ['$y[2]$', y[2]]],
        [`The ordinary convolution has ${N + 2} values: $${seq(y)}$`, `Multiplying ${N}-point DFTs gives circular convolution: values ${N} and ${N + 1} wrap round onto 0 and 1`, `$y[0] = ${plus([y[0], y[N]])} = ${c[0]}$, $y[1] = ${plus([y[1], y[N + 1]])} = ${c[1]}$`, `$y[2] = ${y[2]}$ is untouched`]);
    }],
    [1800, 100, (r) => {
      const a = [nonzero(r, -4, 4), nonzero(r, -4, 4)], b = [nonzero(r, -4, 4), nonzero(r, -4, 4)], X0 = int(r, -6, 9), X2 = int(r, -6, 9), H0 = int(r, -5, 6), H2 = int(r, -5, 6), p = mul(a, b), y0 = (X0 * H0 + X2 * H2 + 2 * p[0]) / 4, y1 = (X0 * H0 - X2 * H2 - 2 * p[1]) / 4;
      return nums(`Two real 4-point signals have DFTs with $X[0] = ${X0}$, $X[1] = ${cx(...a)}$, $X[2] = ${X2}$ and $H[0] = ${H0}$, $H[1] = ${cx(...b)}$, $H[2] = ${H2}$. Let $y$ be their circular convolution. Find $y[0]$ and $y[1]$.`, [['$y[0]$', y0], ['$y[1]$', y1]],
        [`$Y[k] = X[k]H[k]$: $Y[0] = ${X0 * H0}$, $Y[1] = ${cx(...p)}$, $Y[2] = ${X2 * H2}$`, `The signals are real, so $Y[3] = \\overline{Y[1]} = ${cx(...bar(p))}$`, `$y[0] = \\frac14\\sum_k Y[k] = \\frac14(${plus([X0 * H0, 2 * p[0], X2 * H2])}) = ${y0}$`, `$y[1] = \\frac14\\sum_k Y[k]\\,j^k = \\frac14(${plus([X0 * H0, -2 * p[1], -X2 * H2])}) = ${y1}$`], { data: { X: [[X0, 0], a, [X2, 0]], H: [[H0, 0], b, [H2, 0]] } });
    }]]);

ch(12, 'Linear time-invariant systems',
  ['lti-test', 'Linear? Time-invariant?',
    [1400, 45, (r) => {
      const c = nonzero(r, -6, 6), k = int(r, 1, 7), d = nonzero(r, -6, 6), m = int(r, 2, 5), w = pick(r, ['0.1', '0.2', '0.3', '0.4', '0.6']);
      const both = [[terms([[c, 'x[n]'], [d, `x[n-${k}]`]]), 'a sum of scaled delays'], [terms([[c, `x[n+${k}]`], [d, 'x[n]']]), 'a sum of scaled shifts; reading the future breaks causality, not either of these']];
      const lin = [[terms([[c, `x[${m}n]`], [d, `x[${m}n-${k}]`]]), 'linear, but a one-sample delay of the input shows up as less than one sample at the output'], [terms([[c, `x[n]\\cos(${w}\\pi n)`], [d, `x[n-${k}]`]]), 'linear, but the free $n$ in the cosine is a clock'], [terms([[c, `n\\,x[n-${k}]`], [d, 'x[n]']]), 'linear, but the weight $n$ depends on the time itself'], [terms([[c, `x[${k}-n]`], [d, 'x[n]']]), 'linear, but reversing time turns a delay into an advance']];
      const ti = [[terms([[c, `x[n-${k}]`], [d, '']]), 'the constant breaks linearity: zero in does not give zero out'], [terms([[c, 'x[n]'], [d, `x[n-${k}]^2`]]), 'the square breaks scaling, but nothing depends on the time itself'], [terms([[c, `|x[n-${k}]|`], [d, 'x[n]']]), 'the absolute value breaks linearity, but nothing depends on the time itself'], [terms([[c, `x[n]x[n-${k}]`], [d, 'x[n]']]), 'a product of two samples is not linear, but nothing depends on the time itself']];
      const none = [[terms([[c, `x[${m}n]`], [d, '']]), 'the constant breaks linearity and the $' + m + 'n$ breaks time invariance'], [terms([[c, `n\\,x[n-${k}]^2`], [d, 'x[n]']]), 'the square breaks linearity and the weight $n$ breaks time invariance'], [terms([[c, `|x[${k}-n]|`], [d, 'x[n]']]), 'the absolute value breaks linearity and the reversal breaks time invariance']];
      const names = ['Linear and time-invariant', 'Linear, not time-invariant', 'Time-invariant, not linear', 'Neither'], g = int(r, 0, 3), [eq, why] = pick(r, [both, lin, ti, none][g]);
      return pk(r, `Which describes the system $y[n] = ${eq}$?`, names[g], names, [`Test linearity by scaling and adding inputs; test time invariance by delaying the input`, `Here: ${why}`, names[g]]);
    }],
    [1700, 85, (r) => {
      const N = int(r, 5, 7), s = int(r, 1, 2), a = int(r, 1, 3), b = nonzero(r, -3, 3), c = nonzero(r, -3, 3), h = [a, b, c], u = int(r, 2, 4), v = nonzero(r, -3, 3), w = nonzero(r, -2, 2), x = Array(N).fill(0); x[0] = u; x[s] += v; x[s + 1] += w; const y = conv(x, h).slice(0, N), p = nonzero(r, 2, 3), e = [p, 0, 0], q = nonzero(r, -2, 2); e[1] = q; const z = conv(e, h);
      return nums(`A causal LTI system turns the input $(${p}, ${q}, 0, 0, \\dots)$ into $(${z.slice(0, 4).join(', ')}, 0, \\dots)$, all starting at $n = 0$. What does it turn $${seq(x)}$ into, at $n = ${s + 1}$ and $n = ${s + 2}$?`, [[`$y[${s + 1}]$`, y[s + 1]], [`$y[${s + 2}]$`, conv(x, h)[s + 2]]],
        [`Peel off the impulse response: $${terms([[p, 'h[n]'], [q, 'h[n-1]']])}$ gives those outputs, so $h[0] = ${z[0]}/${p} = ${a}$`, `$h[1] = (${z[1]} - (${q})(${a}))/${p} = ${b}$ and $h[2] = (${z[2]} - (${q})(${b}))/${p} = ${c}$`, `Now add up scaled, delayed copies of $h = ${seq(h)}$: $y = ${seq(conv(x, h))}$`, `$y[${s + 1}] = ${y[s + 1]}$ and $y[${s + 2}] = ${conv(x, h)[s + 2]}$`], { data: { p, q, z: z.slice(0, 4), x, s } });
    }]],
  ['difference-equation', 'Running a difference equation',
    [1400, 60, (r) => {
      const a = pick(r, [0.5, -0.5, 2, -1, 1, -2]), b = pick(r, [0.5, -0.5, 1, -1, 2]), c = nonzero(r, -3, 3), x = [2 * int(r, 1, 4), 2 * int(r, -3, 3), 2 * int(r, -3, 3)], y = []; for (let n = 0; n < 4; n++) y[n] = (x[n] ?? 0) + c * (x[n - 1] ?? 0) + a * (y[n - 1] ?? 0) + b * (y[n - 2] ?? 0);
      return nums(`A system starts at rest and obeys $y[n] = ${terms([[a, 'y[n-1]'], [b, 'y[n-2]'], [1, 'x[n]'], [c, 'x[n-1]']])}$. The input is $x = ${seq(x)}$ from $n = 0$, then zero. Find $y[2]$ and $y[3]$.`, [['$y[2]$', y[2]], ['$y[3]$', y[3]]],
        [`$y[0] = x[0] = ${y[0]}$`, `$y[1] = ${plus([a * y[0], x[1], c * x[0]])} = ${y[1]}$`, `$y[2] = ${plus([a * y[1], b * y[0], x[2], c * x[1]])} = ${y[2]}$`, `$y[3] = ${plus([a * y[2], b * y[1], c * x[2]])} = ${y[3]}$`]);
    }],
    [1700, 85, (r) => {
      const a = pick(r, [0.5, -0.5, 0.6, -0.6, 0.8, -0.8, 0.2, 0.75, 0.25, -0.25, 0.9]), b = nonzero(r, -4, 4), c = nonzero(r, -4, 4), A = int(r, 1, 9), B = int(r, 1, 9), g = (b + c) / (1 - a), h = (b - c) / (1 + a); if (!g || !h || !Number.isInteger(round(g * A * 1000, 6)) || !Number.isInteger(round(h * B * 100, 6))) return null;
      return nums(`A system obeys $y[n] = ${terms([[a, 'y[n-1]'], [b, 'x[n]'], [c, 'x[n-1]']])}$. Its input has always been $x[n] = ${A} + ${terms([[B, '(-1)^n']])}$. The output is $P + Q(-1)^n$. Find $P$ and $Q$.`, [['$P$', g * A], ['$Q$', h * B]],
        [`The system is linear, so treat the two parts separately. For a constant, every $x$ and $y$ is the same: $P = ${terms([[a, 'P']])} + (${plus([b, c])})(${A})$`, `$P = \\dfrac{${(b + c) * A}}{${round(1 - a, 4)}} = ${round(g * A, 4)}$`, `For $(-1)^n$, a one-sample delay flips the sign: $Q = -(${a})Q + (${b} - (${c}))(${B})$`, `$Q = \\dfrac{${(b - c) * B}}{${round(1 + a, 4)}} = ${round(h * B, 4)}$`]);
    }]],
  ['bounded-output', 'Stability and the worst case',
    [1650, 80, (r) => {
      const a = pick(r, [0.5, -0.5, 0.8, -0.8, 0.9, -0.9, 0.75, -0.75, -0.6, 0.6, -0.2]), c = int(r, 1, 6), d = nonzero(r, -6, 6), k = int(r, 1, 3), M = int(r, 1, 9), lone = c * a ** k + d, S = c / (1 - abs(a)) - c * abs(a) ** k + abs(lone); if (!Number.isInteger(round(S * M * 1000, 7))) return null;
      return num(`An LTI system has impulse response $h[n] = ${terms([[c, `(${a})^n u[n]`], [d, `\\delta[n-${k}]`]])}$. Every input sample satisfies $|x[n]| \\le ${M}$. What is the smallest bound that $|y[n]|$ is certain never to exceed?`, round(S * M, 6),
        [`The bound is $${M}\\sum_n|h[n]|$, and an input whose signs match $h$ gets as close to it as you like`, `The decaying part alone sums to $\\dfrac{${c}}{1 - ${abs(a)}} = ${round(c / (1 - abs(a)), 4)}$ in absolute value`, `At $n = ${k}$ the two pieces overlap: $|${plus([round(c * a ** k, 6), d])}| = ${round(abs(lone), 6)}$ replaces $${round(c * abs(a) ** k, 6)}$`, `$\\sum|h| = ${round(S, 6)}$, times ${M} is $${round(S * M, 6)}$`]);
    }]]);

ch(13, 'Convolution',
  ['convolve', 'Convolving by hand, and undoing it',
    [1300, 55, (r) => {
      const x = list(r, 4, -4, 5), h = list(r, 3, -3, 4); if (h.includes(0) || x.filter((v) => !v).length > 1) return null; const y = conv(x, h);
      return nums(`Let $x = ${seq(x)}$ and $h = ${seq(h)}$, both starting at $n = 0$. Find $y[2]$, $y[3]$ and $y[4]$ of $y = x * h$.`, [['$y[2]$', y[2]], ['$y[3]$', y[3]], ['$y[4]$', y[4]]],
        ['$y[n] = \\sum_k x[k]h[n-k]$: pair values whose indices add to $n$', `$y[2] = ${prods([x[0], x[1], x[2]], [h[2], h[1], h[0]])} = ${y[2]}$`, `$y[3] = ${prods([x[1], x[2], x[3]], [h[2], h[1], h[0]])} = ${y[3]}$`, `$y[4] = ${prods([x[2], x[3]], [h[2], h[1]])} = ${y[4]}$`]);
    }],
    [1700, 90, (r) => {
      const h = [nonzero(r, -3, 3), nonzero(r, -4, 4), nonzero(r, -3, 3)], x = [nonzero(r, -5, 5), int(r, -5, 5), nonzero(r, -5, 5)], y = conv(x, h); if (abs(h[0]) === 1 && abs(h[2]) === 1) return null;
      return nums(`A filter with taps $h = ${seq(h)}$ turned an unknown 3-sample signal into $y = ${seq(y)}$, where $y = x * h$. Recover $x$.`, [['$x[0]$', x[0]], ['$x[1]$', x[1]], ['$x[2]$', x[2]]],
        ['Convolution multiplies polynomials, so this is long division', `$x[0] = y[0]/h[0] = ${y[0]}/${h[0]} = ${x[0]}$`, `$x[1] = (y[1] - x[0]h[1])/h[0] = (${y[1]} - (${x[0] * h[1]}))/${h[0]} = ${x[1]}$`, `$x[2] = y[4]/h[2] = ${y[4]}/${h[2]} = ${x[2]}$, from the other end`]);
    }]],
  ['box-convolution', 'Sliding one box across another',
    [1600, 75, (r) => {
      const a = int(r, 2, 7), b = a + int(r, 1, 7), p = int(r, 1, 5), q = int(r, 1, 5), s = int(r, 0, 4), t = s + int(r, 1, a - 1) + (r() < 0.5 ? 0 : b), v = p * q * max(0, min(a, t - s, a + b + s - t)); if (t - s > a + b - 1) return null;
      return nums(`$x(t) = ${p}$ for $0 < t < ${a}$ and $h(t) = ${q}$ for $${s} < t < ${s + b}$; both are zero elsewhere. Let $y = x * h$. Find the largest value of $y$, how long $y$ stays at it, and $y(${t})$.`, [['Largest value', p * q * a], ['Time spent there', b - a], [`$y(${t})$`, v]],
        [`$y(t)$ is $${p} \\times ${q} = ${p * q}$ times the overlap of the two boxes`, `The overlap is at most ${a}, the shorter width, so the top is ${p * q * a}. It lasts ${b} − ${a} = ${b - a}`, `$y$ starts at $t = ${s}$ and ends at $t = ${s + a + b}$`, `At $t = ${t}$ the overlap is ${v / p / q}, so $y = ${v}$`]);
    }],
    [1900, 130, (r) => {
      const a = int(r, 2, 8), b = int(r, 2, 9), k = int(r, 1, 5), t = int(r, 1, a + b - 1), q = int(r, 1, 4), lo = max(0, t - b), hi = min(a, t), v = q * k * (hi * hi - lo * lo) / 2; if (lo === 0 && hi === t) return null;
      return num(`$x(t) = ${terms([[k, 't']])}$ for $0 < t < ${a}$ and $h(t) = ${q}$ for $0 < t < ${b}$; both are zero elsewhere. Find $(x * h)(${t})$.`, v,
        [`$(x * h)(${t}) = \\int x(\\tau)h(${t} - \\tau)\\,d\\tau$`, `$h(${t} - \\tau)$ is on for $${t - b} < \\tau < ${t}$, and $x(\\tau)$ for $0 < \\tau < ${a}$, so both are on for $${lo} < \\tau < ${hi}$`, `$${q}\\int_{${lo}}^{${hi}} ${terms([[k, '\\tau']])}\\,d\\tau = \\frac{${q * k}}{2}(${hi * hi} - ${lo * lo}) = ${v}$`]);
    }]]);

const cs = { 0: 1, 60: 0.5, 90: 0, 120: -0.5, 180: -1 };
ch(14, 'Impulse and frequency response',
  ['tone-through-filter', 'Tones through a filter',
    [1500, 65, (r) => {
      const a = nonzero(r, -4, 4), b = nonzero(r, -4, 4), c = nonzero(r, -6, 8), w = pick(r, [60, 90, 120, 180, 0]), g = c + 2 * b * cs[w] + 2 * a * (w === 60 || w === 120 ? -0.5 : w === 90 ? -1 : 1), A = int(r, 1, 5), D = 4; if (!g) return null;
      const taps = [a, b, c, b, a].map((v) => v / D);
      return nums(`The filter $h = ${seq(taps)}$ is fed ${w === 0 ? `the constant $x[n] = ${A}$` : `$x[n] = ${terms([[A, `\\cos(${piFrac(w / 60, 3)} n)`]]).replace('\\cos(\\pi n)', '\\cos(\\pi n)')}$`.replace(piFrac(90 / 60, 3), '\\frac{\\pi}{2}')}. Find the amplitude of the steady output, and the filter's group delay in samples.`, [['Amplitude', abs(g) * A / D], ['Group delay', 2]],
        ['The taps are symmetric about the middle one, so factor out $e^{-j2\\omega}$: a pure delay of 2 samples', `What remains is $${taps[2]} + 2(${taps[1]})\\cos\\omega + 2(${taps[0]})\\cos 2\\omega$`, `At $\\omega = ${w}^\\circ$ that is $${g / D}$`, `Amplitude $${A} \\times ${abs(g) / D} = ${abs(g) * A / D}$`]);
    }],
    [1800, 105, (r) => {
      const h = list(r, 4, -3, 4), A = nonzero(r, -4, 4), B = nonzero(r, -5, 5), C = nonzero(r, -4, 4), n = int(r, 10, 60), H0 = sum(h), Hp = h[0] - h[1] + h[2] - h[3], re = h[0] - h[2], im = h[3] - h[1], c = [1, 0, -1, 0][n % 4], s = [0, 1, 0, -1][n % 4], y = A * H0 + B * (re * c - im * s) + C * Hp * (n % 2 ? -1 : 1); if (h.includes(0) || !re || !im) return null;
      return num(`The filter $h = ${seq(h)}$ has been fed $x[n] = ${terms([[A, ''], [B, '\\cos(\\tfrac{\\pi}{2}n)'], [C, '(-1)^n']])}$ for a long time. What is $y[${n}]$?`, y,
        [`Take each frequency on its own. Constant: $H = ${plus(h)} = ${H0}$, giving $${A * H0}$`, `At $\\omega = \\pi$: $H = ${plus([h[0], -h[1], h[2], -h[3]])} = ${Hp}$, giving $${C * Hp}(-1)^{${n}} = ${C * Hp * (n % 2 ? -1 : 1)}$`, `At $\\omega = \\pi/2$: $H = ${cx(re, im)}$, and the output is $${B}\\,\\mathrm{Re}(H\\,j^{${n}})$, with $j^{${n}} = ${['1', 'j', '-1', '-j'][n % 4]}$: $${B * (re * c - im * s)}$`, `Total $${y}$`]);
    }]],
  ['resonance-delay', 'Ringing and group delay',
    [1450, 60, (r) => {
      const fs = pick(r, [200, 400, 500, 1000, 2000, 8000, 16000, 48000]), N1 = 2 * int(r, 5, 60) + 1, N2 = 2 * int(r, 2, 30) + 1, d = int(r, 1, 12), t = (N1 - 1) / 2 + (N2 - 1) / 2 + d;
      return num(`A signal at ${say(fs)} Hz passes through a symmetric ${N1}-tap filter, a plain delay of ${d} samples and a symmetric ${N2}-tap filter, one after another. What is the total group delay in ms, to 2 decimal places?`, t / fs * 1000,
        ['Phases add in a cascade, so group delays add', `A symmetric $N$-tap filter delays every frequency by $(N-1)/2$: here ${(N1 - 1) / 2} and ${(N2 - 1) / 2} samples`, `${(N1 - 1) / 2} + ${d} + ${(N2 - 1) / 2} = ${t} samples, or ${round(t / fs * 1000, 2)} ms`], { near: 0.011, unit: 'ms', data: { fs, N1, N2, d } });
    }],
    [1700, 85, (r) => {
      const fs = pick(r, [1000, 2000, 4000, 8000, 10000, 16000, 44100, 48000]), e = pick(r, [1, 2, 4, 5, 8, 10, 20, 25, 40]), f = 10 * int(r, 8, 40), rad = 1 - e / 1000, bw = e / 1000 * fs / PI;
      return nums(`A resonator at ${say(fs)} Hz has poles at radius ${rad} and an angle that puts its peak at ${f} Hz. Near the unit circle its half-power bandwidth is about $2(1 - r)$ radians per sample. Find that bandwidth in Hz, and roughly how many samples the ringing takes to fall to $1/e$, from $r^n \\approx e^{-(1-r)n}$.`, [['Bandwidth, Hz', bw, max(0.02, bw * 0.01)], ['Samples', 1000 / e, max(0.01, 6 / e)]],
        [`$1 - r = ${e / 1000}$, so the bandwidth is $${2 * e / 1000}$ rad per sample`, `Divide by $2\\pi$ and multiply by ${say(fs)}: $${round(bw, 2)}$ Hz. The peak frequency plays no part`, `$e^{-${e / 1000}n} = e^{-1}$ at $n = ${round(1000 / e, 1)}$ samples`, 'Narrow in frequency means long in time'], { data: { fs, rad, f } });
    }]]);

ch(15, 'The z-transform and the Laplace transform',
  ['poles-stability', 'Poles, ringing and stability',
    [1500, 65, (r) => {
      const rad = int(r, 2, 14) / 10, th = pick(r, [60, 90, 120]), a = round(2 * rad * cos(th * RAD), 6), b = round(-rad * rad, 6), fs = 60 * int(r, 1, 80); if (rad === 1) return null;
      return nums(`A causal system at ${say(fs)} Hz obeys $y[n] = ${terms([[a, 'y[n-1]'], [b, 'y[n-2]'], [1, 'x[n]']])}$. Find the radius of its two poles, and the frequency in Hz at which its impulse response oscillates.`, [['Radius', rad], ['Frequency, Hz', th / 360 * fs]],
        [`The poles solve $z^2 ${a > 0 ? '-' : '+'} ${a ? `${abs(a)}z +` : ''} ${-b} = 0$`.replace('+ + ', '+ ').replace('^2 +  ', '^2 + '), `Compare with $z^2 - 2r\\cos\\omega_0\\,z + r^2$: $r = \\sqrt{${-b}} = ${rad}$`, `$\\cos\\omega_0 = ${a}/(2 \\times ${rad}) = ${round(cos(th * RAD), 2)}$, so $\\omega_0 = ${th}^\\circ$ a sample`, `${th}/360 of ${say(fs)} is ${th / 360 * fs} Hz. ${rad < 1 ? 'The radius is below 1, so it dies away' : 'The radius is above 1, so it grows: unstable'}`]);
    }],
    [1900, 120, (r) => {
      const b = nonzero(r, -19, 19) / 20, c = nonzero(r, -9, 9) / 10, s = pick(r, [1, 2, 4, 5]); const lo = (-(1 - b) - c) / s, hi = ((1 - b) - c) / s;
      return nums(`The causal system $y[n] = (${terms([[s, 'K'], [c, '']])})\\,y[n-1] ${b < 0 ? '-' : '+'} ${abs(b)}\\,y[n-2] + x[n]$ is stable only when $K$ lies strictly between two values. Find them, the smaller first.`, [['Smaller', lo, 0.0011], ['Larger', hi, 0.0011]],
        [`Write $a = ${terms([[s, 'K'], [c, '']])}$. The poles solve $p(z) = z^2 - az ${b < 0 ? '+' : '-'} ${abs(b)} = 0$, and their product is $${-b}$, below 1 in size`, `So they can only leave the unit circle through $z = 1$ or $z = -1$: we need $p(1) > 0$ and $p(-1) > 0$`, `$1 - a ${b < 0 ? '+' : '-'} ${abs(b)} > 0$ and $1 + a ${b < 0 ? '+' : '-'} ${abs(b)} > 0$ give $|a| < ${round(1 - b, 4)}$`, `$${round(b - 1, 4)} < ${terms([[s, 'K'], [c, '']])} < ${round(1 - b, 4)}$, so $${round(lo, 3)} < K < ${round(hi, 3)}$`], { data: { s, c, b } });
    }]],
  ['inverse-z', 'Partial fractions in z',
    [1650, 85, (r) => {
      const F = [[1, 2], [1, 3], [2, 3], [1, 4], [3, 4], [-1, 2], [-1, 3], [-1, 4], [1, 5], [2, 5], [3, 5], [4, 5], [-1, 5], [-2, 3], [-3, 4]], [a, b] = sample(r, F, 2), p = a[0] / a[1], q = b[0] / b[1], G = int(r, 1, 20), A = G * p / (p - q), B = G * q / (q - p); if (p < q) return null;
      const t = (f) => `(1 ${f[0] < 0 ? '+' : '-'} ${frac(abs(f[0]), f[1])}z^{-1})`;
      return nums(`$H(z) = \\dfrac{${G}}{${t(a)}${t(b)}}$ belongs to a causal system. Then $h[n] = \\left[A\\left(${frac(...a)}\\right)^n + B\\left(${frac(...b)}\\right)^n\\right]u[n]$. Find $A$ and $B$, to 2 decimal places.`, [['$A$', A, 0.011], ['$B$', B, 0.011]],
        [`Cover the first factor and put $z^{-1} = ${frac(a[1], a[0])}$, where it is zero`, `$A = \\dfrac{${G}}{1 - (${frac(...b)})(${frac(a[1], a[0])})} = ${round(A, 3)}$`, `$h[0] = ${G}$, because the series starts with ${G}, so $B = ${G} - (${round(A, 3)}) = ${round(B, 3)}$`]);
    }],
    [1950, 130, (r) => {
      const [p, q] = sample(r, [0.5, -0.5, 0.2, 0.4, 0.8, -0.2, -0.4, 0.6, 0.9, -0.6, 0.1, 0.3], 2), b0 = int(r, 1, 5), b1 = nonzero(r, -6, 6), s = round(p + q, 6), t = round(-p * q, 6), A = (b0 * p + b1) / (p - q), B = (b0 * q + b1) / (q - p); if (!Number.isInteger(round(A * 100, 5)) || p < q || abs(A) < 0.01 || abs(B) < 0.01 || !s) return null;
      return nums(`The impulse response of $y[n] = ${terms([[s, 'y[n-1]'], [t, 'y[n-2]'], [b0, 'x[n]'], [b1, 'x[n-1]']])}$, starting at rest, is $A(${p})^n + B(${q})^n$ for $n \\ge 0$. Find $A$ and $B$.`, [['$A$', A, 0.006], ['$B$', B, 0.006]],
        [`Feed in an impulse: $h[0] = ${b0}$ and $h[1] = ${plus([round(s * b0, 4), b1])} = ${round(s * b0 + b1, 4)}$`, `So $A + B = ${b0}$ and $${p}A ${q < 0 ? '-' : '+'} ${abs(q)}B = ${round(s * b0 + b1, 4)}$`, `Take $${q}$ times the first from the second: $${round(p - q, 4)}A = ${round(s * b0 + b1 - q * b0, 4)}$`, `$A = ${round(A, 3)}$ and $B = ${round(B, 3)}$`]);
    }]],
  ['zeros-and-distance', 'Gain from poles and zeros',
    [1550, 70, (r) => {
      const [w, c] = pick(r, [[3, -0.5], [4, 0], [6, 0.5], [8, sqrt(0.5)], [12, sqrt(0.75)]]), fs = 24 * int(r, 5, 200), f = fs / w, a = round(-2 * c, 4), G = int(r, 1, 6);
      return nums(`At ${say(fs)} Hz, the filter $y[n] = ${G > 1 ? `${G}(` : ''}x[n] + c\\,x[n-1] + x[n-2]${G > 1 ? ')' : ''}$ must remove a ${say(f)} Hz hum completely. Find $c$, and the filter's gain for a constant input. Give both to 3 decimal places.`, [['$c$', -2 * c, 0.0015], ['Gain at 0 Hz', G * (2 - 2 * c), 0.0015 * G]],
        [`${say(f)} Hz is $360^\\circ/${w} = ${360 / w}^\\circ$ a sample`, `Put zeros on the unit circle at $\\pm ${360 / w}^\\circ$: $1 - 2\\cos(${360 / w}^\\circ)z^{-1} + z^{-2}$, so $c = ${round(-2 * c, 3)}$`, `For a constant, set $z = 1$: ${G > 1 ? `$${G}(2 + c)$` : '$2 + c$'} $= ${round(G * (2 + a), 3)}$`], { data: { fs, f, G } });
    }],
    [1700, 90, (r) => {
      const p = nonzero(r, -9, 9) / 10, z = nonzero(r, -12, 12) / 10, G = int(r, 1, 5), g0 = G * abs(1 - z) / (1 - p), g1 = G * sqrt((1 + z * z) / (1 + p * p)), g2 = G * abs(1 + z) / (1 + p); if (p === z || abs(z) === 1) return null;
      return nums(`$H(z) = ${G > 1 ? `${G}\\,` : ''}\\dfrac{z ${z < 0 ? '+' : '-'} ${abs(z)}}{z ${p < 0 ? '+' : '-'} ${abs(p)}}$. Find its gain $|H|$ at the frequencies $\\omega = 0$, $\\frac{\\pi}{2}$ and $\\pi$, to 2 decimal places.`, [['$\\omega = 0$', g0, 0.011], ['$\\omega = \\pi/2$', g1, 0.011], ['$\\omega = \\pi$', g2, 0.011]],
        [`The gain is ${G > 1 ? `${G} times the` : 'the'} distance to the zero at $${z}$ over the distance to the pole at $${p}$`, `At $z = 1$: $${round(abs(1 - z), 2)}$ over $${round(1 - p, 2)}$, so $${round(g0, 2)}$`, `At $z = j$: $\\sqrt{1 + ${round(z * z, 2)}}$ over $\\sqrt{1 + ${round(p * p, 2)}}$, so $${round(g1, 2)}$`, `At $z = -1$: $${round(abs(1 + z), 2)}$ over $${round(1 + p, 2)}$, so $${round(g2, 2)}$`]);
    }]],
  ['s-to-z', 'From the s-plane to the z-plane',
    [1500, 65, (r) => {
      const k = pick(r, [1, 2, 3, 0.5, 0.75, 4]), fc = 10 * int(r, 1, 300), f = fc * k, g = 1 / sqrt(1 + k * k), A = int(r, 1, 9);
      return nums(`The RC low-pass $H(s) = \\dfrac{1}{1 + sRC}$ has its pole at $s = -2\\pi\\cdot ${fc}$. A ${say(f)} Hz sine of amplitude ${A} goes in. Find the output's amplitude to 2 decimal places, and by how many degrees it lags, to the nearest degree.`, [['Amplitude', A * g, 0.011], ['Lag, degrees', Math.atan(k) / RAD, 0.6]],
        [`The pole is at $-1/RC$, so $RC = 1/(2\\pi\\cdot ${fc})$ and $H = \\dfrac{1}{1 + jf/${fc}}$`, `At ${say(f)} Hz, $f/${fc} = ${k}$, so $|H| = 1/\\sqrt{1 + ${k * k}} = ${round(g, 3)}$ and the amplitude is ${round(A * g, 2)}`, `The lag is $\\arctan ${k} = ${round(Math.atan(k) / RAD, 1)}^\\circ$`], { data: { fc, f, A } });
    }],
    [1700, 85, (r) => {
      const T = pick(r, [0.5, 1, 2, 4, 5]), sg = 10 * int(r, 1, 60), f = 10 * nonzero(r, 2, 99), t = f * T / 1000 * 360, w = mod(t + 180, 360) - 180; if (abs(w) > 179 || abs(w) < 1 || abs(t) < 180 && r() < 0.6) return null;
      return nums(`An analogue pole at $s = -${sg} + j2\\pi\\cdot ${f}$ becomes $z = e^{sT}$ when sampled every ${T} ms. Find $\\ln|z|$ and the angle of $z$ in degrees, between $-180$ and $180$.`, [['$\\ln|z|$', -sg * T / 1000], ['Angle, degrees', w]],
        [`$|z| = e^{-${sg}T}$, so $\\ln|z| = -${sg} \\times ${T / 1000} = ${round(-sg * T / 1000, 4)}$`, `The angle is $360 \\times ${f} \\times ${T / 1000} = ${round(t, 3)}^\\circ$`, abs(w - t) < 1e-6 ? 'That is already in range' : `Take away whole turns: $${round(w, 3)}^\\circ$. Sampling has aliased the resonance`], { data: { T, sg, f } });
    }]]);

ch(16, 'Designing filters',
  ['window-design', 'The window method',
    [1500, 65, (r) => {
      const fs = pick(r, [1000, 2000, 4000, 8000, 10000, 16000]), u = fs / 1000, p = 10 * int(r, 5, 30), s = p + 10 * int(r, 2, 12), M = 2 * int(r, 8, 60), c = (p + s) / 2;
      return nums(`At ${say(fs)} Hz a low-pass must pass up to ${p * u} Hz and stop from ${s * u} Hz. The cutoff goes midway, and the ideal response is centred at tap $M/2$ of an FIR with $M + 1 = ${M + 1}$ taps. Find $\\omega_c/\\pi$ and the filter's group delay in ms, to 2 decimal places.`, [['$\\omega_c/\\pi$', c * 2 / 1000], ['Delay, ms', M / 2 / fs * 1000, 0.006]],
        [`Midway is ${c * u} Hz`, `$\\omega = \\pi$ is ${fs / 2} Hz, so $\\omega_c/\\pi = ${c * u}/${fs / 2} = ${c * 2 / 1000}$`, `The taps are symmetric about number ${M / 2}, so the delay is ${M / 2} samples = ${M / 2 / fs * 1000} ms`], { data: { fs, p: p * u, s: s * u, taps: M + 1 } });
    }],
    [1850, 120, (r) => {
      const M = 12 * int(r, 2, 20), off = M / pick(r, [3, -3, 4, -4, 6, -6]), w = 0.54 - 0.46 * cos(2 * PI * (M / 2 + off) / M), d = pick(r, [3, 4, 5, 6, 8, 9, 10, 12]), nn = int(r, 1, d - 1); if (gcd(nn, d) > 1) return null; const wc = nn / d, id = sin(PI * wc * off) / (PI * off); if (abs(id) < 1e-6) return null; const n = M / 2 + off, sc = 1000;
      return num(`A ${M + 1}-tap low-pass has cutoff $\\omega_c = ${piFrac(nn, d)}$ and taps $h[n] = \\dfrac{\\sin(\\omega_c(n - ${M / 2}))}{\\pi(n - ${M / 2})}\\,w[n]$, with the Hamming window $w[n] = 0.54 - 0.46\\cos\\dfrac{2\\pi n}{${M}}$. Find $1000\\,h[${n}]$, to 1 decimal place.`, sc * id * w,
        [`Tap ${n} is ${abs(off)} from the centre, tap ${M / 2}`, `Ideal value: $\\dfrac{\\sin(${abs(off)} \\times ${piFrac(nn, d)})}{${abs(off)}\\pi} = \\dfrac{${round(sin(PI * wc * abs(off)), 4)}}{${round(abs(off) * PI, 3)}} = ${round(id, 5)}$`, `Window: $0.54 - 0.46\\cos(${360 * n / M}^\\circ) = ${round(w, 2)}$`, `$1000 \\times ${round(id, 5)} \\times ${round(w, 2)} = ${round(sc * id * w, 1)}$`], { near: 0.11, data: { M, n, nn, d } });
    }]],
  ['butterworth', 'Butterworth order and gain',
    [1550, 75, (r) => {
      const fc = 10 * int(r, 2, 60), k = pick(r, [2, 3, 4, 5, 1.5, 2.5, 10]), dB = pick(r, [20, 30, 40, 50, 60, 70, 80]), f = fc * k, need = 10 ** (dB / 10) - 1, N = ceil(log10(need) / 2 / log10(k) - 1e-9), at = 10 * log10(1 + k ** (2 * N)), bt = 10 * log10(1 + k ** (2 * N - 2)); if (N > 14 || N < 2) return null;
      return num(`A Butterworth low-pass has $|H|^2 = \\dfrac{1}{1 + (f/f_c)^{2N}}$ with $f_c = ${fc}$ Hz. What is the smallest order $N$ that cuts ${f} Hz by at least ${dB} dB?`, N,
        [`$f/f_c = ${k}$, and ${dB} dB means a power ratio of $10^{${dB / 10}}$`, `We need $1 + ${k}^{2N} \\ge 10^{${dB / 10}}$. Well above cutoff the loss is about $20N\\log_{10}${k} = ${round(20 * log10(k), 2)}N$ dB`, `$N = ${N - 1}$ gives ${round(bt, 1)} dB and $N = ${N}$ gives ${round(at, 1)} dB`], { data: { fc, f, dB } });
    }],
    [1850, 115, (r) => {
      const fs = 120 * int(r, 4, 100), [d, K] = pick(r, [[4, 1], [6, tan(PI / 6)], [3, sqrt(3)], [8, tan(PI / 8)], [12, tan(PI / 12)]]), fc = fs / d, p = (1 - K) / (1 + K), b = K / (1 + K), W = 2 * fs * K;
      return nums(`The analogue low-pass $H(s) = \\dfrac{\\Omega_c}{s + \\Omega_c}$ is converted with $s = 2f_s\\dfrac{1 - z^{-1}}{1 + z^{-1}}$ at $f_s = ${fs}$ Hz. The digital cutoff must land exactly on ${fc} Hz. Find the pre-warped $\\Omega_c$ in rad/s, to the nearest whole number, and the digital pole to 3 decimal places.`, [['$\\Omega_c$', W, max(1, W * 0.001)], ['Pole', p, 0.0015]],
        [`$\\omega_c = 2\\pi\\cdot ${fc}/${fs} = ${360 / d}^\\circ$, and $\\Omega_c = 2f_s\\tan(\\omega_c/2)$`, `$\\tan ${180 / d}^\\circ = ${round(K, 4)}$, so $\\Omega_c = ${2 * fs} \\times ${round(K, 4)} = ${round(W, 0)}$`, `Substitute and clear fractions: $H = \\dfrac{K(1 + z^{-1})}{(1 + K) - (1 - K)z^{-1}}$ with $K = ${round(K, 4)}$`, `Pole at $\\dfrac{1 - K}{1 + K} = ${round(p, 3)}$`], { data: { fs, fc } });
    }]]);

ch(17, 'Practical filtering',
  ['block-convolution', 'Overlap-add block sizes',
    [1500, 70, (r) => {
      const fs = pick(r, [8000, 16000, 44100, 48000, 96000]), N = int(r, 20, 400), L = pick(r, [64, 128, 200, 256, 300, 400, 512, 600, 1000, 1024]), M = 2 ** ceil(log2(L + N - 1));
      return nums(`An FIR with ${N} taps runs by overlap-add on input blocks of ${L} samples at ${say(fs)} Hz. Find the smallest power-of-two FFT length that avoids wrap-around, how many output samples of each block spill into the next, and the time in ms it takes to collect one block, to 2 decimal places.`, [['FFT length', M], ['Tail, samples', N - 1], ['Block time, ms', 1000 * L / fs, 0.011]],
        [`Each block's output has $${L} + ${N} - 1 = ${L + N - 1}$ samples, so the FFT needs ${M}`, `The first ${L} belong to this block and the other $${N - 1}$ overlap the next`, `$${L}/${fs}$ s is ${round(1000 * L / fs, 2)} ms`], { data: { fs, N, L } });
    }],
    [1750, 100, (r) => {
      const p = int(r, 8, 13), M = 2 ** p, N = int(r, 30, M / 2), L = M - N + 1, c = (2 * M / 2 * p + M) / L;
      return nums(`Overlap-add with a ${N}-tap filter uses $M$-point FFTs, $M = ${big(M)}$. Each block costs two FFTs of $\\frac{M}{2}\\log_2 M$ complex multiplies, plus $M$ for the product. Find the longest input block that avoids wrap-around, and the complex multiplies per output sample, to 1 decimal place.`, [['Block length', L], ['Multiplies per sample', c, 0.06]],
        [`Wrap-around is avoided when $L + ${N} - 1 \\le ${M}$, so $L = ${L}$`, `Cost per block: $2 \\times ${M / 2} \\times ${p} + ${M} = ${big(M * p + M)}$`, `Spread over ${L} new samples: ${round(c, 1)} each. Direct filtering would need ${N}`], { data: { N, M } });
    }]],
  ['smoothers', 'Averages, medians and their lag',
    [1450, 65, (r) => {
      const a = pick(r, [0.1, 0.2, 0.25, 0.3, 0.4, 0.5]), y0 = int(r, -5, 10), x = [y0 + 10 * nonzero(r, -4, 4), y0 + 10 * int(r, -4, 4)], y1 = a * x[0] + (1 - a) * y0, y2 = a * x[1] + (1 - a) * y1;
      return nums(`The smoother $y[n] = ${a}x[n] + ${round(1 - a, 2)}y[n-1]$ is at $y = ${y0}$. The next two inputs are $${x[0]}$ and $${x[1]}$. Find the output after both. Then find its group delay at very low frequencies, $\\frac{1 - \\alpha}{\\alpha}$ samples.`.replace('Then find its', 'Also give its'), [['Output', y2, 0.006], ['Delay, samples', (1 - a) / a, 0.011]],
        [`Move ${a} of the way to each input: $${y0} + ${a}(${x[0]} - ${y0 < 0 ? `(${y0})` : y0}) = ${round(y1, 4)}$`, `$${round(y1, 4)} + ${a}(${x[1]} - ${y1 < 0 ? `(${round(y1, 4)})` : round(y1, 4)}) = ${round(y2, 4)}$`, `Here $\\alpha = ${a}$, so the delay is $${round(1 - a, 2)}/${a} = ${round((1 - a) / a, 2)}$ samples`]);
    }],
    [1600, 80, (r) => {
      const b = int(r, 1, 6), t = b + int(r, 3, 9), i = int(r, 3, 5), x = Array.from({ length: 9 }, (_, n) => (n < i ? b : t) + int(r, 0, 1)), k = int(r, 1, 7); x[k] = pick(r, [0, 20 + int(r, 0, 9)]); const med = (a) => [...a].sort((u, v) => u - v)[1], M = [1, 2, 3, 4, 5, 6, 7].map((n) => med(x.slice(n - 1, n + 2))), S = [1, 2, 3, 4, 5, 6, 7].map((n) => sum(x.slice(n - 1, n + 2))), c = int(r, 2, 6), u = (M[c - 2] + M[c - 1] + M[c]) / 3, v = med([S[c - 2], S[c - 1], S[c]]) / 3; if (abs(u - v) < 0.3) return null;
      return nums(`The signal $x = ${seq(x)}$ starts at $n = 0$. Two smoothers each use the three samples $n-1$, $n$, $n+1$: a median and a plain average. Find the output at $n = ${c}$ when the median runs first and the average second, then with the order swapped. Give 2 decimal places.`, [['Median, then average', u, 0.011], ['Average, then median', v, 0.011]],
        [`Medians at $n = ${c - 1}, ${c}, ${c + 1}$: $${M[c - 2]}, ${M[c - 1]}, ${M[c]}$. Their average is $${round(u, 2)}$`, `Averages at the same places: $${[S[c - 2], S[c - 1], S[c]].map((s) => round(s / 3, 2)).join(', ')}$. Their median is $${round(v, 2)}$`, 'The median is not linear, so the order matters. Taking it first keeps the spike out of the average']);
    }],
    [1800, 100, (r) => {
      const fs = pick(r, [100, 200, 250, 500, 1000, 2000]), L = int(r, 3, 60), a = 2 / (L + 1), s = pick(r, [1, 2, 3, 4, 5, 10]);
      return nums(`A ${L}-point moving average at ${fs} Hz is replaced by $y[n] = \\alpha x[n] + (1-\\alpha)y[n-1]$ with the same delay for slow signals: $\\frac{1 - \\alpha}{\\alpha}$ samples. Find $\\alpha$. White noise of variance ${s} goes in: what variance comes out? Give both to 3 decimal places.`, [['$\\alpha$', a, 0.0011], ['Output variance', s * a / (2 - a), 0.0015]],
        [`The moving average delays by $(${L} - 1)/2 = ${(L - 1) / 2}$ samples`, `$\\frac{1 - \\alpha}{\\alpha} = ${(L - 1) / 2}$ gives $\\alpha = 1/(1 + ${(L - 1) / 2}) = ${round(a, 4)}$`, `Output variance is $${s}\\sum h[n]^2 = ${s}\\,\\dfrac{\\alpha^2}{1 - (1-\\alpha)^2} = ${s}\\,\\dfrac{\\alpha}{2 - \\alpha} = ${round(s * a / (2 - a), 3)}$`, `That equals $${s}/${L}$: matching the delay also matches the noise reduction`], { data: { fs, L, s } });
    }]]);

const fold = (f, fs) => abs(f - fs * Math.round(f / fs));
ch(18, 'Sampling and the Nyquist theorem',
  ['aliasing', 'Where a tone lands',
    [1300, 35, (r) => {
      const fs = 10 * int(r, 8, 120), f = int(r, floor(fs * 0.6), fs * 4), a = fold(f, fs), k = Math.round(f / fs); if (a < 5 || abs(a - fs / 2) < 5) return null;
      return num(`A pure ${say(f)} Hz tone is sampled at ${say(fs)} Hz with no filter in front. At what frequency, between 0 and ${say(fs / 2)} Hz, does it appear?`, a,
        [`Take away the nearest multiple of ${say(fs)}: ${k} × ${say(fs)} = ${say(k * fs)}`, `|${f} − ${k * fs}| = ${a} Hz`], { unit: 'Hz', data: { f, fs } });
    }],
    [1650, 80, (r) => {
      const S = pick(r, [3, 4, 5, 6, 8, 10, 12]), F = pick(r, [24, 25, 30, 48, 50, 60, 120]), R = int(r, 10, 300) / 10, b = R * S, a = b - F * Math.round(b / F); if (abs(a) < 0.2 || abs(abs(a) - F / 2) < 0.2 || b < F / 2) return null;
      return num(`A wheel with ${S} identical, evenly spaced spokes turns forwards ${R} times a second. It is filmed at ${F} frames a second. How many turns a second does it appear to make? Give 2 decimal places, negative if it seems to turn backwards.`, a / S,
        [`The picture repeats each time a spoke takes the next one's place: ${R} × ${S} = ${round(b, 2)} times a second`, `The film removes the nearest multiple of ${F}: ${round(b, 2)} − ${F * Math.round(b / F)} = ${round(a, 2)} spoke-steps a second`, `Divide by ${S} spokes: ${round(a / S, 2)} turns a second`], { near: 0.011, data: { S, F, R } });
    }],
    [2000, 140, (r) => {
      const [A, B] = pick(r, [[100, 110], [100, 130], [80, 90], [100, 120], [90, 110], [120, 130], [70, 80], [100, 70], [60, 80], [90, 120]]), f = int(r, 5, 330), top = pick(r, [300, 350, 400]), a = fold(f, A), b = fold(f, B), ok = []; if (f > top) return null; for (let g = 0; g <= top * 4; g++) if (abs(fold(g / 4, A) - a) < 1e-9 && abs(fold(g / 4, B) - b) < 1e-9) ok.push(g / 4); if (ok.length !== 1 || f < 130 || !a || !b) return null;
      return num(`One tone below ${top} Hz, sampled without a filter, appears at ${a} Hz when the rate is ${A} Hz and at ${b} Hz when the rate is ${B} Hz. What is its true frequency?`, f,
        [`From the first reading it is $${A}k \\pm ${a}$ for some whole number $k$; from the second, $${B}m \\pm ${b}$`, `First list: ${[...Array(ceil(top / A) + 1).keys()].flatMap((k) => (a === A / 2 ? [k * A + a] : [k * A - a, k * A + a])).filter((v) => v > 0 && v < top).join(', ')}`, `Second list: ${[...Array(ceil(top / B) + 1).keys()].flatMap((k) => (b === B / 2 ? [k * B + b] : [k * B - b, k * B + b])).filter((v) => v > 0 && v < top).join(', ')}`, `Only ${f} is in both`], { unit: 'Hz', data: { A, B, a, b, top } });
    }]],
  ['reconstruction', 'Rebuilding between the samples',
    [1600, 80, (r) => {
      const x = list(r, 4, -6, 8), v = 2 / PI * (x[1] + x[2] - (x[0] + x[3]) / 3); if (x.filter((u) => u).length < 3 || abs(v - (x[1] + x[2]) / 2) < 0.2) return null;
      return num(`Samples taken one second apart are $x[0]$ to $x[3] = ${seq(x)}$, with zeros everywhere else. The signal was band-limited below Nyquist, so it is $x(t) = \\sum_n x[n]\\,\\mathrm{sinc}(t - n)$ with $\\mathrm{sinc}(u) = \\frac{\\sin \\pi u}{\\pi u}$. Find $x(1.5)$ to 2 decimal places.`, v,
        ['$\\mathrm{sinc}(\\pm 0.5) = 2/\\pi = 0.6366$ and $\\mathrm{sinc}(\\pm 1.5) = -2/(3\\pi) = -0.2122$', `The two near samples give $0.6366 \\times (${plus([x[1], x[2]])}) = ${round(2 / PI * (x[1] + x[2]), 3)}$`, `The two far ones give $-0.2122 \\times (${plus([x[0], x[3]])}) = ${round(-2 / PI / 3 * (x[0] + x[3]), 3)}$`, `Total ${round(v, 2)}, not the straight-line value ${(x[1] + x[2]) / 2}`], { near: 0.012 });
    }],
    [1950, 130, (r) => {
      const B = int(r, 3, 25), lo = B * int(r, 2, 9) + int(r, 0, B - 1), hi = lo + B, n = floor(hi / B), fs = 2 * hi / n; if (lo % B === 0 && r() < 0.8) return null; const top = n > 1 ? 2 * lo / (n - 1) : Infinity;
      return nums(`A radio signal lies strictly between ${lo} and ${hi} MHz. What is the lowest sampling rate in MHz at which the copies of its spectrum do not overlap? How many times lower is that than sampling at twice the highest frequency? Give the rate to 2 decimal places.`, [['Rate, MHz', fs, 0.011], ['Times lower', n]],
        [`The band must fit inside one slot $\\left[\\frac{(n-1)f_s}{2}, \\frac{nf_s}{2}\\right]$, so $\\frac{2 \\times ${hi}}{n} \\le f_s \\le \\frac{2 \\times ${lo}}{n - 1}$`, `The largest $n$ that leaves room is $\\lfloor ${hi}/${B}\\rfloor = ${n}$`, `$f_s = ${2 * hi}/${n} = ${round(fs, 2)}$ MHz (up to ${round(top, 2)}). Twice the ${B} MHz bandwidth, ${2 * B} MHz, is reached only when the band edges line up`], { data: { lo, hi } });
    }]]);

ch(19, 'Quantisation, ADCs and DACs',
  ['adc-codes', 'Codes and steps',
    [1350, 50, (r) => {
      const N = pick(r, [8, 10, 12]), V = pick(r, [2.048, 4.096, 1.024]), D = V * 1000 / 2 ** N, c = int(r, 10, 2 ** N - 10), e = pick(r, [-0.4, -0.25, 0.25, 0.4, 0.1, -0.1]), mv = round((c + e) * D, 3);
      return nums(`A ${N}-bit converter has a ${V} V reference, so its step is ${V} V ÷ $2^{${N}}$. It rounds to the nearest step. What code does ${mv} mV give, and what is the error (stored value minus true value) in mV?`, [['Code', c], ['Error, mV', round(c * D - mv, 4), 0.0011]],
        [`Step: ${V * 1000} ÷ ${2 ** N} = ${D} mV`, `${mv} ÷ ${D} = ${round(mv / D, 3)}, which rounds to ${c}`, `Code ${c} stands for ${round(c * D, 3)} mV, so the error is $${round(c * D - mv, 3)}$ mV, within half a step`], { data: { N, V, mv } });
    }],
    [1550, 75, (r) => {
      const N = pick(r, [4, 5, 6]), D = pick(r, [0.05, 0.1, 0.2, 0.25, 0.5, 1]), V = D * 2 ** N, c = int(r, 3, 2 ** N - 2), v = round((c + int(r, 1, 9) / 10) * D, 4), T = []; let acc = 0; for (let b = N - 1; b >= 0; b--) { const w = 2 ** b * D, k = v > acc + w; T.push(`${round(acc + w, 3)}: ${k ? 1 : 0}`); if (k) acc += w; }
      return { kind: 'text', ask: `A ${N}-bit SAR converter with a ${round(V, 3)} V reference tests its bits from the largest down. It keeps a bit when the input is above the trial voltage. No half-step offset is added. Which ${N}-bit code does ${v} V give?`, answer: c.toString(2).padStart(N, '0'), hint: `${N} binary digits`, steps: [`The bit weights are ${[...Array(N).keys()].map((i) => round(V / 2 ** (i + 1), 4)).join(', ')} V`, `Trial voltages and kept bits: ${T.join('; ')}`, `Code ${c.toString(2).padStart(N, '0')}, which stands for ${round(c * D, 3)} V. The search always lands on the step below`], data: { N, V: round(V, 3), v } };
    }]],
  ['quantisation-noise', 'Quantisation noise and SNR',
    [1450, 60, (r) => {
      const N = int(r, 8, 20), k = int(r, 1, 6), o = pick(r, [1, 2, 4, 8, 10, 16, 20, 32, 50, 64, 100, 128, 200, 256]), s = 6.02 * N + 1.76 - 6.02 * k + 10 * log10(o), e = (s - 1.76) / 6.02, X = 2 ** k;
      return nums(`An ideal ${N}-bit converter gives $6.02N + 1.76$ dB for a full-scale sine. This sine peaks at only 1/${X} of full scale${o > 1 ? `, but it is oversampled ${o} times and filtered to its own band, with quantisation noise spread evenly` : ''}. Find the SNR in dB and the effective number of bits, each to 1 decimal place.`, [['SNR, dB', s, 0.16], ['Effective bits', e, 0.06]],
        [`Full scale: $6.02 \\times ${N} + 1.76 = ${round(6.02 * N + 1.76, 1)}$ dB`, `Dropping to 1/${X} costs ${round(20 * log10(X), 1)} dB, one bit for each halving`, ...(o > 1 ? [`Oversampling ${o} times keeps 1/${o} of the noise: a gain of $10\\log_{10}${o} = ${round(10 * log10(o), 1)}$ dB, half a bit per doubling`] : []), `SNR $${round(s, 1)}$ dB, so $(${round(s, 1)} - 1.76)/6.02 = ${round(e, 1)}$ bits`], { data: { N, X, o } });
    }],
    [1800, 100, (r) => {
      const N = int(r, 8, 14), D = pick(r, [0.2, 0.25, 0.5, 1, 2, 4]), A = D * 2 ** (N - 1), k = int(r, 1, 30) / 10, sg = round(D * k, 4), tot = D * D / 12 + sg * sg, S = A * A / 2 / tot;
      return nums(`A ${N}-bit converter has steps of ${D} mV. Independent analogue noise of ${sg} mV RMS joins the signal before it, and the quantisation error is spread evenly over one step. A full-scale sine has amplitude $2^{${N - 1}}$ steps. Find the total noise in mV RMS to 3 decimal places, and the SNR in dB to 1.`, [['Noise, mV RMS', sqrt(tot), 0.002], ['SNR, dB', 10 * log10(S), 0.11]],
        [`Quantisation noise power is $${D}^2/12 = ${round(D * D / 12, 4)}$; the analogue noise power is $${round(sg * sg, 4)}$`, `Independent powers add: $${round(tot, 4)}$, so $\\sqrt{${round(tot, 4)}} = ${round(sqrt(tot), 3)}$ mV`, `Signal power is $${A}^2/2 = ${big(A * A / 2)}$`, `$10\\log_{10}(${big(A * A / 2)}/${round(tot, 4)}) = ${round(10 * log10(S), 1)}$ dB, against ${round(6.02 * N + 1.76, 1)} dB for the converter alone`], { data: { N, D, sg } });
    }]]);

ch(20, 'Noise, SNR and random signals',
  ['averaging-noise', 'Averaging noise away',
    [1450, 60, (r) => {
      const t = pick(r, [0.2, 0.5, 1, 2, 0.1, 0.4]), k = int(r, 3, 25), s = round(t * k, 3), fs = pick(r, [20, 25, 50, 100, 200, 250, 500]), M = k * k;
      return nums(`A still accelerometer reads its true value plus white noise of ${s} mg RMS, sampled at ${fs} Hz. You want the average of $M$ readings to have at most ${t} mg RMS of error. How many readings do you need, and how many dB of SNR does that gain, to 1 decimal place?`, [['$M$', M], ['Gain, dB', 10 * log10(M), 0.06]],
        [`Averaging $M$ independent readings divides the RMS error by $\\sqrt{M}$`, `We need a factor of ${s} ÷ ${t} = ${k}, so $M = ${k}^2 = ${M}$. At ${fs} Hz that takes ${round(M / fs, 2)} s`, `Noise power falls ${M} times: $10\\log_{10}${M} = ${round(10 * log10(M), 1)}$ dB`], { data: { t, s, fs } });
    }],
    [1700, 90, (r) => {
      const [M, q] = pick(r, [[16, 4], [25, 5], [36, 6], [64, 8], [100, 10], [144, 12], [9, 3], [400, 20], [49, 7], [81, 9], [121, 11], [225, 15]]), [u, v, w] = pick(r, TRI), c = pick(r, [0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 1]), hum = u * c, noise = v * c * q, tot = w * c;
      if (hum > 30) return null;
      return nums(`Every one of ${M} aligned recordings carries the same mains hum of ${round(hum, 3)} µV RMS, in step, plus independent random noise of ${round(noise, 3)} µV RMS. What is the total unwanted RMS after averaging all ${M}? What could it never go below, however many you average?`, [['After averaging, µV', round(tot, 6)], ['Limit, µV', round(hum, 6)]],
        [`Random noise falls by $\\sqrt{${M}} = ${q}$, to ${round(v * c, 3)} µV`, 'The hum is identical in every recording, so averaging leaves it alone', `They are independent, so powers add: $\\sqrt{${round(hum, 3)}^2 + ${round(v * c, 3)}^2} = ${round(tot, 3)}$ µV`, `With endless averaging only the hum is left, ${round(hum, 3)} µV. It needs a notch filter`], { data: { M, hum: round(hum, 3), noise: round(noise, 3) } });
    }]],
  ['filtered-noise', 'Noise through a filter',
    [1550, 70, (r) => {
      const s = int(r, 1, 9), h = [nonzero(r, -3, 4), nonzero(r, -3, 4), nonzero(r, -3, 4)], R1 = h[0] * h[1] + h[1] * h[2], R2 = h[0] * h[2];
      return nums(`White noise of variance ${s} is filtered by $h = ${seq(h)}$. For the output $y$, find the autocorrelation $R_y[k] = E\\big[y[n]\\,y[n+k]\\big]$ at $k = 0$, $1$ and $2$.`, [['$R_y[0]$', s * en(h)], ['$R_y[1]$', s * R1], ['$R_y[2]$', s * R2]],
        ['Different input samples are uncorrelated, so only products that use the same input sample survive', `$R_y[0] = ${s}\\sum h[n]^2 = ${s} \\times ${en(h)} = ${s * en(h)}$`, `$R_y[1] = ${s}(h_0h_1 + h_1h_2) = ${s} \\times (${plus([h[0] * h[1], h[1] * h[2]])}) = ${s * R1}$`, `$R_y[2] = ${s}\\,h_0h_2 = ${s * R2}$. The input was white; the output is not`]);
    }],
    [1900, 120, (r) => {
      const a = pick(r, [0.5, -0.5, 0.6, -0.6, 0.8, -0.8, 0.9, 0.75, -0.75, 0.25]), b = nonzero(r, -3, 3), s = int(r, 1, 12), h1 = a + b, R0 = s * (1 + h1 * h1 / (1 - a * a)), R1 = a * R0 + b * s; if (abs(h1) < 1e-9) return null;
      return nums(`White noise $w[n]$ of variance ${s} drives $y[n] = ${terms([[a, 'y[n-1]'], [1, 'w[n]'], [b, 'w[n-1]']])}$. In the steady state, find the variance of $y$ and $E\\big[y[n]\\,y[n+1]\\big]$, to 2 decimal places.`, [['Variance', R0, 0.02], ['$E[y[n]y[n+1]]$', R1, 0.02]],
        [`Impulse response: $h[0] = 1$, $h[1] = ${plus([a, b])} = ${round(h1, 4)}$, then each value is $${a}$ times the last`, `$\\sum h^2 = 1 + \\dfrac{${round(h1 * h1, 4)}}{1 - ${round(a * a, 4)}} = ${round(R0 / s, 4)}$, so the variance is $${round(R0, 2)}$`, `Multiply the equation for $y[n+1]$ by $y[n]$ and average: $${a}\\,R[0] + 0 + ${b < 0 ? `(${b})` : b}\\,E[w[n]y[n]]$, and $E[w[n]y[n]] = ${s}$`, `$${round(a * R0, 3)} ${b < 0 ? '-' : '+'} ${abs(b * s)} = ${round(R1, 2)}$`]);
    }]],
  ['matched-filter', 'Matched filtering',
    [1600, 80, (r) => {
      const s = [nonzero(r, -3, 3), nonzero(r, -3, 3), nonzero(r, -3, 3)], x = list(r, 7, -4, 4), m0 = int(r, 0, 4); s.forEach((v, i) => { x[m0 + i] = max(-6, min(6, v + int(r, -1, 1))); }); const c = [0, 1, 2, 3, 4].map((m) => dot(s, x.slice(m, m + 3))), top = max(...c), at = c.indexOf(top); if (c.filter((v) => v === top).length > 1 || en(s) < 6) return null;
      return nums(`The template $s = ${seq(s)}$ is searched for in $x = ${seq(x)}$, indexed from 0, using $y[m] = \\sum_n s[n]\\,x[m+n]$. For which $m$ from 0 to 4 is $y[m]$ largest, and what is it?`, [['$m$', at], ['$y[m]$', top]],
        [`Slide without flipping, and multiply samplewise each time`, `$y[0]$ to $y[4]$: $${seq(c)}$`, `The largest is $${top}$ at $m = ${at}$`]);
    }],
    [1750, 90, (r) => {
      const s = list(r, 5, -4, 4), v = pick(r, [0.5, 1, 2, 4, 5, 0.25, 10]), a = pick(r, [2, 3, 0.5, 4]), E = en(s); if (E < 12 || s.includes(0) && r() < 0.5) return null; const box =sum(s) ** 2 / 5;
      return nums(`A pulse $${a}\\,s[n]$ with $s = ${seq(s)}$ sits in white noise of variance ${v}. Define the peak SNR as (filter output due to the pulse)² ÷ (output noise variance). Find it for the matched filter, and for a filter that just adds up the same 5 samples. Give 2 decimal places.`, [['Matched filter', a * a * E / v, 0.011], ['Plain sum', a * a * box / v, 0.011]],
        [`Weights $g$ give output $${a}\\langle s, g\\rangle$ and noise variance $${v}\\lVert g\\rVert^2$`, `Matched, $g = s$: $\\dfrac{${a * a}\\lVert s\\rVert^2}{${v}} = \\dfrac{${a * a} \\times ${E}}{${v}} = ${round(a * a * E / v, 2)}$`, `Sum, $g = (1,1,1,1,1)$: $\\dfrac{${a * a} \\times (${sum(s)})^2}{${v} \\times 5} = ${round(a * a * box / v, 2)}$`, `By Cauchy-Schwarz nothing beats the matched filter`]);
    }]]);

ch(21, 'Spectral estimation',
  ['periodogram', 'Periodograms and averaging',
    [1550, 70, (r) => {
      const x = list(r, 4, -4, 5), y = list(r, 4, -4, 5), p = (z, k) => { const [a, b] = dft(z, k); return (a * a + b * b) / 4; }, a = [1, 2].map((k) => (p(x, k) + p(y, k)) / 2); if (!a[0] || !a[1]) return null;
      return nums(`Split $x = ${seq([...x, ...y])}$ into two blocks of $L = 4$. Average their periodograms $\\frac1L|X_i[k]|^2$, as Bartlett's method does. Find the estimate at bins $k = 1$ and $k = 2$.`, [['Bin 1', a[0]], ['Bin 2', a[1]]],
        [`Bin 1: $X_1[1] = ${cx(...dft(x, 1))}$ and $X_2[1] = ${cx(...dft(y, 1))}$, with squares ${round(p(x, 1) * 4)} and ${round(p(y, 1) * 4)}`, `Bin 2: $X_1[2] = ${dft(x, 2)[0]}$ and $X_2[2] = ${dft(y, 2)[0]}$, with squares ${round(p(x, 2) * 4)} and ${round(p(y, 2) * 4)}`, `Divide each by 4 and average: $${a[0]}$ and $${a[1]}$. Square before averaging, or the phases cancel`]);
    }],
    [1800, 110, (r) => {
      const w = pick(r, [[1, 2, 2, 1], [0, 1, 1, 0], [1, 3, 3, 1], [0, 1, 2, 1], [1, 2, 1, 0]]), U = en(w) / 4, x = list(r, 4, -5, 6), s = x.map((v, i) => v * w[i]), k = pick(r, [1, 2]), [a, b] = dft(s, k), P = (a * a + b * b) / (4 * U); if (!P) return null;
      return nums(`A segment $x = ${seq(x)}$ is tapered by the window $w = ${seq(w)}$. Welch's method uses $\\dfrac{1}{LU}|X_w[k]|^2$, with $L = 4$ and $U = \\frac1L\\sum w[n]^2$. Find $U$ and this value at bin $k = ${k}$, to 2 decimal places.`, [['$U$', U], [`Value at bin ${k}`, P, 0.011]],
        [`$U = \\frac14(${w.map((v) => v * v).join(' + ')}) = ${U}$`, `Tapered segment: $${seq(s)}$`, `$X_w[${k}] = ${cx(a, b)}$, and its square size is ${round(a * a + b * b)}`, `$\\dfrac{${round(a * a + b * b)}}{4 \\times ${U}} = ${round(P, 2)}$. Leaving out $U$ would ${U > 1 ? 'overstate' : 'understate'} the power`]);
    }]],
  ['welch-design', 'Resolution against variance',
    [1500, 65, (r) => {
      const fs = pick(r, [100, 200, 500, 1000, 2000, 8000]), L = pick(r, [64, 128, 256, 512]), K = int(r, 4, 100), N = L * K + int(r, 0, L - 1);
      return nums(`A record of ${say(N)} noise samples at ${say(fs)} Hz is cut into separate blocks of ${L}, any leftover is dropped, and the periodograms are averaged. Find the bin spacing in Hz, and the standard error of each PSD value as a percentage of the value, to 1 decimal place.`, [['Bin spacing, Hz', fs / L, 0.011], ['Standard error, %', 100 / sqrt(K), 0.06]],
        [`$\\lfloor ${N}/${L}\\rfloor = ${K}$ blocks, each spanning ${round(L / fs, 4)} s, so bins are $${fs}/${L} = ${round(fs / L, 3)}$ Hz apart`, 'One periodogram has a standard error of 100%, however long it is', `Averaging ${K} independent ones divides it by $\\sqrt{${K}}$: ${round(100 / sqrt(K), 1)}%`], { data: { fs, L, N } });
    }],
    [1800, 110, (r) => {
      const fs = pick(r, [100, 200, 500, 1000, 2000, 4000, 8000]), u = fs / 1000, d = pick(r, [2, 3, 4, 5, 6, 8, 10, 12, 15, 20]) * u, f = round(20 * int(r, 3, 15) * u, 3), T = 1000 * int(r, 3, 60), L = 2 ** ceil(log2(1.5 * fs / d) - 1e-9), K = floor((T - L) / (L / 2)) + 1; if (K < 3) return null;
      return nums(`${say(T)} samples at ${say(fs)} Hz contain tones at ${f} and ${round(f + d, 3)} Hz. With a Hann window, length $L$ resolves $\\Delta f \\approx 1.5f_s/L$. Pick the shortest power-of-two $L$ that separates them. How many segments fit at 50% overlap? Treating them as independent, what is the standard error in %, to 1 decimal place?`, [['$L$', L], ['Segments', K], ['Standard error, %', 100 / sqrt(K), 0.06]],
        [`$L \\ge 1.5 \\times ${fs}/${round(d, 3)} = ${round(1.5 * fs / d, 1)}$, so $L = ${L}$`, `Segments start every ${L / 2} samples: $\\lfloor(${T} - ${L})/${L / 2}\\rfloor + 1 = ${K}$`, `$100/\\sqrt{${K}} = ${round(100 / sqrt(K), 1)}\\%$. A longer $L$ would sharpen the tones and roughen the estimate`], { data: { fs, f1: f, f2: round(f + d, 3), T } });
    }]]);

ch(22, 'Decimation, interpolation and resampling',
  ['resample-plan', 'Planning a rate change',
    [1450, 65, (r) => {
      const [L, M] = [int(r, 2, 40), int(r, 2, 40)], u = pick(r, [50, 100, 200, 250, 400, 500]); if (gcd(L, M) > 1) return null; const a = M * u, b = L * u;
      return nums(`A signal at ${say(a)} Hz is resampled to ${say(b)} Hz: insert zeros up to rate $L \\times ${a}$, low-pass filter once, then keep every $M$-th sample. Find the smallest whole numbers $L$ and $M$, and the filter's cutoff in Hz.`, [['$L$', L], ['$M$', M], ['Cutoff, Hz', min(a, b) / 2]],
        [`$${b}/${a}$ in lowest terms is $${L}/${M}$, dividing both by ${u}`, `The filter must remove the images left by the zeros, above ${a / 2} Hz, and anything that would alias at the new rate, above ${b / 2} Hz`, `The lower limit does both jobs: ${min(a, b) / 2} Hz`], { data: { a, b } });
    }],
    [1700, 90, (r) => {
      const M = int(r, 2, 6), L = pick(r, [2, 3, 4, 5]), v = 10 * int(r, 8, 100), fs = M * v, f = 5 * int(r, 2, floor(fs / 10) - 1), a = fold(f, v), top = L * v / 2, im = L % 2 ? (L - 1) / 2 * v + a : L / 2 * v - a; if (a < 5 || a > v / 2 - 5 || f <= v / 2) return null;
      return nums(`A ${f} Hz tone sampled at ${say(fs)} Hz has every ${['', '', 'second', 'third', 'fourth', 'fifth', 'sixth'][M]} sample kept, with no filter. Then ${L - 1} zero${L > 2 ? 's are' : ' is'} inserted after each kept sample, again with no filter. At the final rate of ${say(L * v)} Hz, find the lowest and the highest frequency present below ${say(top)} Hz.`, [['Lowest, Hz', a], ['Highest, Hz', im]],
        [`After keeping one in ${M}, the rate is ${v} Hz, and ${f} Hz folds to |${f} − ${v * Math.round(f / v)}| = ${a} Hz`, `Inserting zeros keeps every copy of the spectrum: tones at ${a}, ${v - a}, ${v + a}, ${2 * v - a}, … Hz`, `The last one below ${top} Hz is ${im} Hz`, 'The first missing filter caused the alias, the second left the images'], { data: { f, fs, M, L } });
    }]],
  ['polyphase', 'Polyphase savings',
    [1500, 65, (r) => {
      const L = pick(r, [2, 3, 4, 5, 6, 8]), q = int(r, 6, 32), T = L * q, fs = pick(r, [50, 100, 200, 500, 1000, 2000, 8000]);
      return nums(`A ${T}-tap filter interpolates a ${say(fs)} Hz signal by $L = ${L}$. Running it at the high rate uses every tap for every output. The polyphase form skips the inserted zeros. How many multiplies per second does each need?`, [['Every tap', T * L * fs], ['Polyphase', T * fs]],
        [`There are ${L} × ${fs} = ${say(L * fs)} outputs a second`, `Every tap: ${T} × ${say(L * fs)} = ${say(T * L * fs)}`, `Polyphase: only one tap in ${L} meets a real sample, so ${q} per output, ${say(T * fs)} a second`], { data: { L, T, fs } });
    }],
    [1700, 90, (r) => {
      const L = pick(r, [2, 3]), h = list(r, 3 * L, -3, 5), x = list(r, 4, -4, 5), up = x.flatMap((v) => [v, ...Array(L - 1).fill(0)]), y = conv(up, h), m = int(r, 2 * L, 4 * L - 2); if (h.includes(0) && r() < 0.7 || x.includes(0)) return null; const g = (n) => h.map((c, i) => [c, up[n - i] ?? 0, i]).filter((t) => t[1]);
      return nums(`$x = ${seq(x)}$ is interpolated by ${L}: put ${L - 1 === 1 ? 'one zero' : 'two zeros'} after each sample, then filter with $h = ${seq(h)}$. Everything starts at index 0. Find the outputs $y[${m}]$ and $y[${m + 1}]$.`, [[`$y[${m}]$`, y[m]], [`$y[${m + 1}]$`, y[m + 1]]],
        [`Only taps that land on real samples matter: for $y[m]$, those with index $m - ${L}k$`, ...[m, m + 1].map((n) => `$y[${n}]$ uses taps ${g(n).map((t) => t[2]).join(', ')}: $${prods(g(n).map((t) => t[0]), g(n).map((t) => t[1]))} = ${y[n]}$`)], { data: { L } });
    }]]);

ch(23, 'Modulation and I/Q',
  ['am-spectrum', 'AM: lines, bandwidth and power',
    [1450, 60, (r) => {
      const c = 5 * int(r, 8, 200), [a, b] = sample(r, [0.5, 0.8, 1, 1.2, 1.5, 2, 2.5, 3, 4], 2), p = pick(r, [0.2, 0.4, 0.5, 0.6, 0.8]), q = pick(r, [0.1, 0.2, 0.3, 0.4]), A = 2 * int(r, 1, 10), hi = max(a, b), hp = a > b ? p : q; if (p + q > 1) return null;
      return nums(`$s(t) = ${A}\\left[1 + m(t)\\right]\\cos(2\\pi f_ct)$ with $f_c = ${c}$ kHz. The message $m(t)$ is a ${a} kHz cosine of amplitude ${p} plus a ${b} kHz cosine of amplitude ${q}. Find the highest frequency in $s$, the height of that line (one-sided amplitude), and the bandwidth.`, [['Highest, kHz', round(c + hi, 3)], ['Its height', round(A * hp / 2, 6)], ['Bandwidth, kHz', 2 * hi]],
        [`Each message tone makes a line either side of the carrier, so the outermost are at $${c} \\pm ${hi}$ kHz`, `$\\cos\\alpha\\cos\\beta$ splits into two halves: height $${A} \\times ${hp}/2 = ${round(A * hp / 2, 3)}$`, `Bandwidth $2 \\times ${hi} = ${2 * hi}$ kHz`], { data: { A, c, a, b, p, q } });
    }],
    [1700, 85, (r) => {
      const m = pick(r, [0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 1]), A = 2 * int(r, 2, 30), p = int(r, 3, 9) / 10, q = round(1 - p, 2), M = (p * p + q * q) / 2, C = A * A / 2, S = C * m * m * M;
      return nums(`$s(t) = ${A}\\left[1 + ${m}\\,m(t)\\right]\\cos\\omega_ct$, with message $m(t) = ${terms([[p, '\\cos\\omega_1t'], [q, '\\cos\\omega_2t']])}$ far slower than the carrier. Find the total average power, and the percentage of it that carries the message (the sidebands). Give both to 2 decimal places.`, [['Total power', C + S, max(0.011, S * 0.002)], ['Sidebands, %', 100 * S / (C + S), 0.03]],
        [`Carrier power is $${A}^2/2 = ${C}$`, `The message's mean square is $\\frac12(${p}^2 + ${q}^2) = ${round(M, 4)}$`, `Sideband power is $${C} \\times ${m}^2 \\times ${round(M, 4)} = ${round(S, 3)}$, total $${round(C + S, 2)}$`, `$${round(S, 3)}/${round(C + S, 3)} = ${round(100 * S / (C + S), 2)}\\%$. The rest is a carrier that says nothing`], { data: { A, m, p, q } });
    }]],
  ['iq-plane', 'The I/Q plane',
    [1550, 70, (r) => {
      const a = nonzero(r, -9, 9), b = nonzero(r, -9, 9), g = int(r, 1, 5);
      return nums(`A receiver takes $s(t) = ${terms([[a, '\\cos\\omega_ct'], [b, '\\sin\\omega_ct']])}$, multiplies it by $${2 * g}\\cos\\omega_ct$ and by $-${2 * g}\\sin\\omega_ct$, and low-pass filters each to give $I$ and $Q$. Find $I$, $Q$ and $I^2 + Q^2$.`, [['$I$', a * g], ['$Q$', -b * g], ['$I^2 + Q^2$', (a * a + b * b) * g * g]],
        ['$\\cos^2$ and $\\sin^2$ average to $\\frac12$; $\\sin\\cos$ averages to 0', `$I = ${2 * g} \\times (${a}) \\times \\frac12 = ${a * g}$`, `$Q = -${2 * g} \\times (${b}) \\times \\frac12 = ${-b * g}$. A sine in $s$ comes out with its sign flipped, because $s = I\\cos\\omega_ct - Q\\sin\\omega_ct$`, `$I^2 + Q^2 = ${(a * a + b * b) * g * g}$`]);
    }],
    [1800, 100, (r) => {
      const a = nonzero(r, -6, 6), b = nonzero(r, -6, 6), d = pick(r, [5, 10, 20, 25, 40, 50, 100, 200, 250]), up = pick(r, [true, false]), q = int(r, 1, 11), t = 250 * q / d, th = (up ? -1 : 1) * q, [x, y] = mul([a, b], [[1, 0], [0, 1], [-1, 0], [0, -1]][mod(th, 4)]);
      if (q % 4 === 0 || a === b || a === -b) return null;
      return nums(`A transmitter sends the constant point $I + jQ = ${cx(a, b)}$ on a carrier $f_c$. The receiver's oscillator runs at $f_c ${up ? '+' : '-'} ${d}$ Hz and was in step at $t = 0$. What $I$ and $Q$ does it read at $t = ${t}$ ms?`, [['$I$', x], ['$Q$', y]],
        [`Relative to an oscillator that is too ${up ? 'fast' : 'slow'}, the received arrow turns ${up ? 'clockwise' : 'anticlockwise'}, by $${up ? '-' : ''}360 \\times ${d}t$ degrees`, `At ${t} ms that is $${th * 90}^\\circ$, the same as $${mod(th * 90, 360)}^\\circ$`, `$(${cx(a, b)}) \\times ${['1', 'j', '(-1)', '(-j)'][mod(th, 4)]} = ${cx(x, y)}$`], { data: { a, b, d, up, t } });
    }]],
  ['fm-frequency', 'Instantaneous frequency',
    [1550, 70, (r) => {
      const fm = pick(r, [50, 100, 200, 400, 500, 1000, 2000, 5000, 15000]), b = pick(r, [0.5, 1, 2, 3, 4, 5]), fc = 1000 * int(r, 5, 99) * (fm > 2000 ? 100 : fm > 500 ? 10 : 1), w = fm * b;
      return nums(`$s(t) = \\cos\\left(2\\pi\\cdot ${big(fc)}\\,t + ${b}\\sin(2\\pi\\cdot ${big(fm)}\\,t)\\right)$. What is the highest instantaneous frequency, and what bandwidth does Carson's rule $2(\\Delta f + f_m)$ give? Answer in Hz.`, [['Highest, Hz', fc + w], ['Bandwidth, Hz', 2 * (w + fm)]],
        ['The instantaneous frequency is the derivative of the phase, divided by $2\\pi$', `$f_i(t) = ${big(fc)} + ${b} \\times ${big(fm)}\\cos(2\\pi\\cdot ${big(fm)}\\,t)$, so the peak deviation is $\\Delta f = ${big(w)}$ Hz`, `Highest: $${big(fc + w)}$ Hz. Carson: $2(${big(w)} + ${big(fm)}) = ${big(2 * (w + fm))}$ Hz`], { data: { fc, fm, b } });
    }],
    [1750, 95, (r) => {
      const a = 10 * int(r, 5, 60), b = 10 * nonzero(r, -20, 20), c = pick(r, [1, 2, 3, 4]), f = 5 * int(r, 1, 8), T = pick(r, [1, 2, 3]), t = pick(r, [0, 0.5, 1]) / f * int(r, 1, 3), v = a + 2 * b * t + c * f * cos(2 * PI * f * t), k = round(f * t, 6), cyc = a * T + b * T * T; if (cyc <= 0 || t > T || a + 2 * b * T < 30 || !Number.isInteger(round(v * 1000, 7)) || !Number.isInteger(round(t * 1000, 7))) return null;
      return nums(`The phase of $\\cos\\theta(t)$ is $\\theta(t) = 2\\pi\\left(${terms([[a, 't'], [b, 't^2']])}\\right) + ${c === 1 ? '' : c}\\sin(2\\pi\\cdot ${f}t)$, with $t$ in seconds. Find the instantaneous frequency in Hz at $t = ${round(t, 6)}$, and how many whole cycles pass between $t = 0$ and $t = ${T}$.`, [['Frequency, Hz', v], ['Cycles', cyc]],
        [`$f_i = \\theta'(t)/2\\pi = ${terms([[a, ''], [2 * b, 't'], [c * f, `\\cos(2\\pi\\cdot ${f}t)`]])}$`, `At $t = ${round(t, 6)}$ the cosine is $${cos(2 * PI * k) > 0 ? 1 : -1}$, so $f_i = ${round(v, 4)}$ Hz`, `Cycles are phase over $2\\pi$. The sine is back at 0 at $t = ${T}$, leaving $${plus([a * T, b * T * T])} = ${cyc}$`]);
    }]]);

const HAAR = (x) => { const s = [], d = []; for (let i = 0; i < x.length; i += 2) { s.push((x[i] + x[i + 1]) / 2); d.push((x[i] - x[i + 1]) / 2); } return [s, d]; };
ch(24, 'Wavelets and multiresolution',
  ['haar', 'The Haar transform',
    [1450, 65, (r) => {
      const x = [0, 0].flatMap(() => { const a = int(r, -6, 9), b = a + 2 * int(r, -4, 4); return [a, b]; }), s1 = x[0] + x[1], s2 = x[2] + x[3], e = ((x[0] - x[1]) ** 2 + (x[2] - x[3]) ** 2) / 2; if ((s1 + s2) % 2 || s1 === s2 || !e) return null;
      return nums(`Take the full two-level Haar transform of $x = ${seq(x)}$, using $s = \\frac{a + b}{\\sqrt2}$ and $d = \\frac{a - b}{\\sqrt2}$ on each pair at each level. Find the final average coefficient, the level-2 detail, and the total energy of the two level-1 details.`, [['Average $s_2$', (s1 + s2) / 2], ['Detail $d_2$', (s1 - s2) / 2], ['Level-1 detail energy', e]],
        [`Level 1: $s = \\frac{1}{\\sqrt2}(${s1}, ${s2})$ and $d = \\frac{1}{\\sqrt2}(${x[0] - x[1]}, ${x[2] - x[3]})$`, `Level 2 divides by $\\sqrt2$ again: $s_2 = \\frac{${plus([s1, s2])}}{2} = ${(s1 + s2) / 2}$, $d_2 = \\frac{${s1} - (${s2})}{2} = ${(s1 - s2) / 2}$`, `Level-1 detail energy: $\\frac12(${(x[0] - x[1]) ** 2} + ${(x[2] - x[3]) ** 2}) = ${e}$`, `Check: ${round((s1 + s2) ** 2 / 4, 4)} + ${round((s1 - s2) ** 2 / 4, 4)} + ${e} = ${en(x)}, the energy of $x$`]);
    }],
    [1700, 90, (r) => {
      const c = [2 * int(r, 1, 9), 2 * nonzero(r, -5, 5)], [p, q] = [nonzero(r, -5, 5), int(r, -5, 5)], S = [c[0] + c[1], c[0] - c[1]], x = [S[0] / 2 + p, S[0] / 2 - p, S[1] / 2 + q, S[1] / 2 - q];
      return nums(`A 4-sample signal has Haar coefficients $s_2 = ${c[0]}$, $d_2 = ${c[1]}$ and level-1 details $${terms([[p, '\\sqrt2']])}$ and $${q ? terms([[q, '\\sqrt2']]) : 0}$, from $s = \\frac{a + b}{\\sqrt2}$, $d = \\frac{a - b}{\\sqrt2}$ on each pair. Recover the signal.`, x.map((v, i) => [`$x[${i}]$`, v]),
        ['Undo a pair with $a = \\frac{s + d}{\\sqrt2}$, $b = \\frac{s - d}{\\sqrt2}$', `Level 2: the level-1 averages are $\\frac{${S[0]}}{\\sqrt2}$ and $\\frac{${S[1]}}{\\sqrt2}$`, `First pair: $\\frac{${S[0]}}{2} \\pm (${p})$. Second pair: $\\frac{${S[1]}}{2} \\pm (${q})$`, `$x = ${seq(x)}$`], { data: { c, p, q } });
    }],
    [1950, 140, (r) => {
      const x = list(r, 8, 0, 12), [s1, d1] = HAAR(x), [s2, d2] = HAAR(s1), [s3, d3] = HAAR(s2), c = [...s3.map((v) => v * sqrt(8)), ...d3.map((v) => v * sqrt(8)), ...d2.map((v) => v * 2), ...d1.map((v) => v * sqrt(2))], sq = c.map((v) => round(v * v, 6)), T2 = pick(r, [2, 3, 5, 6, 10, 13, 15, 20, 26]), gone = sq.filter((v) => v < T2 && v > 0), e = sum(gone); if (gone.length < 2 || gone.length > 5 || sq.some((v) => abs(v - T2) < 0.05) || sum(sq) - e < T2) return null;
      return nums(`The full Haar transform of $x = ${seq(x)}$ (orthonormal, $\\frac{a \\pm b}{\\sqrt2}$ on pairs) has 8 coefficients. Those with magnitude below $\\sqrt{${T2}}$ are set to 0. How many of the 8 are left nonzero, and what is the energy of the error in the rebuilt signal?`, [['Nonzero coefficients', sq.filter((v) => v > T2).length], ['Error energy', e]],
        [`Compare squares with ${T2}. Level 1 details squared, $(a-b)^2/2$: ${sq.slice(4).map((v) => round(v)).join(', ')}`, `Level 2, from sums of pairs, $(\\cdot)^2/4$: ${sq.slice(2, 4).map((v) => round(v)).join(', ')}`, `Level 3, $(\\cdot)^2/8$: detail ${round(sq[1])} and average ${round(sq[0])}`, `The transform is orthonormal, so the error energy is the energy removed: ${gone.map((v) => round(v, 3)).join(' + ')} = ${round(e, 3)}`]);
    }]],
  ['dyadic-bands', 'Octave bands and the cost of a level',
    [1450, 60, (r) => {
      const fs = pick(r, [100, 200, 256, 400, 500, 1000, 2000, 8000, 16000, 44100, 48000]), J = int(r, 3, 8), f = round(fs / 2 ** (1 + J * r()) * 0.97, fs > 500 ? 0 : 1), j = floor(log2(fs / f) - 1e-9), hi = fs / 2 ** j; if (j < 1 || j > 7 || abs(f / hi - 1) < 0.03 || abs(f / hi * 2 - 1) < 0.03) return null; const m = pick(r, [256, 512, 1024, 2048, 4096]);
      return nums(`A signal of ${say(m)} samples at ${say(fs)} Hz goes through a dyadic wavelet transform with ideal half-band filters. Level 1 details hold the top half of the band, level 2 the top half of what is left, and so on. Which level's details hold a ${f} Hz tone, and how many detail coefficients does that level have?`, [['Level', j], ['Coefficients', m / 2 ** j]],
        [`Level $j$ holds from $f_s/2^{j+1}$ to $f_s/2^{j}$`, `Level ${j}: ${round(hi / 2, 2)} to ${round(hi, 2)} Hz, which contains ${f} Hz`, `Each level keeps one in two, so level ${j} has ${m} ÷ ${2 ** j} = ${m / 2 ** j} coefficients`], { data: { fs, f, m } });
    }],
    [1700, 85, (r) => {
      const N = 2 ** int(r, 6, 12) * pick(r, [1, 3, 5, 7]), F = 2 * int(r, 1, 12), J = int(r, 3, 6), c = 2 * F * (N - N / 2 ** J);
      return nums(`One wavelet level filters its input with a low-pass and a high-pass of ${F} taps each, computing only the outputs it keeps, one in two from each. The next level runs on the low-pass half. For $N = ${big(N)}$ samples and ${J} levels, how many real multiplies is that in all? What does the count tend to with endless levels, per input sample?`, [['Multiplies', c], ['Limit per sample', 2 * F]],
        [`Level 1 makes ${N / 2} low and ${N / 2} high outputs: ${N} outputs × ${F} taps = ${say(N * F)}`, `Each further level costs half as much: $${N * F}\\left(1 + \\frac12 + \\dots + \\frac{1}{${2 ** (J - 1)}}\\right) = ${big(c)}$`, `The bracket tends to 2, so the limit is $2 \\times ${F} = ${2 * F}$ multiplies per sample, however long the signal`, `An FFT's cost per sample grows with $\\log_2 N$`], { data: { N, F, J } });
    }]]);

ch(25, 'The Hilbert transform',
  ['hilbert-envelope', 'Quarter-turns and envelopes',
    [1450, 60, (r) => {
      const c = nonzero(r, -5, 5), a = nonzero(r, -9, 9), b = nonzero(r, -9, 9), d = nonzero(r, -9, 9), w = int(r, 2, 40), v = w + int(r, 3, 30);
      return nums(`The Hilbert transform of $${terms([[c, ''], [a, `\\cos ${w}t`], [b, `\\sin ${w}t`], [d, `\\cos ${v}t`]])}$ is $P + A\\cos ${w}t + B\\sin ${w}t + D\\sin ${v}t$. Find the four numbers.`, [['$P$', 0], ['$A$', -b], ['$B$', a], ['$D$', d]],
        ['Every positive frequency turns back a quarter-turn: $\\cos \\to \\sin$ and $\\sin \\to -\\cos$', 'A constant is removed', `So $A = ${-b}$, $B = ${a}$, $D = ${d}$ and $P = 0$`]);
    }],
    [1700, 85, (r) => {
      const [p, q, h] = pick(r, TRI), k = pick(r, [1, 2]), a = p * k * pick(r, [1, -1]), b = q * k * pick(r, [1, -1]), H = h * k, B = int(r, 1, 30), w = 10 * int(r, 1, 9), m = w + int(r, 1, 9) * 10; if (B === H) return null;
      return nums(`The envelope of a signal is $|x_a(t)|$, where $x_a = x + j\\hat x$ is its analytic signal. For $x(t) = ${terms([[a, `\\cos(2\\pi\\cdot ${w}t)`], [b, `\\sin(2\\pi\\cdot ${w}t)`], [B, `\\cos(2\\pi\\cdot ${m}t)`]])}$, find the largest and smallest values of the envelope, and how many times a second it peaks.`, [['Largest', H + B], ['Smallest', abs(H - B)], ['Peaks per second', m - w]],
        [`The ${w} Hz terms form one tone of amplitude $\\sqrt{${a * a} + ${b * b}} = ${H}$`, `$x_a$ is two rotating arrows of length ${H} and ${B}, turning at ${w} and ${m} turns a second`, `Lined up: $${H} + ${B} = ${H + B}$. Opposed: $|${H} - ${B}| = ${abs(H - B)}$`, `They line up at the difference, ${m - w} times a second`]);
    }]],
  ['instant-frequency', 'Phase, frequency and FIR Hilbert filters',
    [1600, 80, (r) => {
      const [p, q, h] = pick(r, TRI), s = pick(r, [1, -1]), k = pick(r, [1, 2, 3]), I = nonzero(r, -4, 4) * k, Q = nonzero(r, -4, 4) * k, dI = nonzero(r, -60, 60) * 10, dQ = nonzero(r, -60, 60) * 10 * s, E = I * I + Q * Q, v = (I * dQ - Q * dI) / E; if (!Number.isInteger(v * 4) || !v || h < 0 || p < 0 || q < 0) return null;
      return nums(`At one instant the analytic signal $I + jQ$ of a signal has $I = ${I}$, $Q = ${Q}$, and these are changing at $\\dot I = ${dI}$ and $\\dot Q = ${dQ}$ per second. Find the square of the envelope, and the instantaneous angular frequency $\\dot\\phi$ in rad/s.`, [['Envelope squared', E], ['$\\dot\\phi$, rad/s', v]],
        [`$I^2 + Q^2 = ${E}$`, `The phase is the angle of the arrow $(I, Q)$. Differentiating, $\\dot\\phi = \\dfrac{I\\dot Q - Q\\dot I}{I^2 + Q^2}$`, `$\\dfrac{(${I})(${dQ}) - (${Q})(${dI})}{${E}} = ${v}$`]);
    }],
    [1850, 110, (r) => {
      const N = pick(r, [3, 5, 7]), x = list(r, 2 * N + 1, -6, 6), m = N, y = sum(x.map((v, i) => { const k = m - i; return k % 2 ? 2 / (PI * k) * v : 0; })), terms2 = []; for (let k = 1; k <= N; k += 2) terms2.push([k, x[m - k] - x[m + k]]); if (abs(y) < 0.3 || terms2.some((t) => !t[1])) return null;
      return num(`A Hilbert filter keeps the taps $h[n] = \\dfrac{2}{\\pi n}$ for odd $n$ and 0 for even $n$, from $n = -${N}$ to $${N}$. The input is $x = ${seq(x)}$ for $n = 0$ to $${2 * N}$. Find $y[${m}] = \\sum_k h[k]\\,x[${m} - k]$ to 2 decimal places.`, y,
        [`The taps are odd, so pair up samples at equal distances: $y[${m}] = \\frac{2}{\\pi}\\sum_{k\\ \\text{odd}} \\frac{x[${m}-k] - x[${m}+k]}{k}$`, `Differences for $k = ${terms2.map((t) => t[0]).join(', ')}$: $${terms2.map((t) => t[1]).join(', ')}$`, `$\\frac{2}{\\pi}(${terms2.map((t, i) => `${i ? (t[1] < 0 ? ' - ' : ' + ') : t[1] < 0 ? '-' : ''}${t[0] === 1 ? abs(t[1]) : `\\frac{${abs(t[1])}}{${t[0]}}`}`).join('')}) = ${round(y, 2)}$`], { near: 0.012 });
    }]]);

ch(26, 'Digital audio fundamentals',
  ['decibels', 'Levels in decibels',
    [1350, 45, (r) => {
      const h = int(r, 1, 9), g = int(r, 1, 3), p = pick(r, [32768, 8388608]), v = p / 2 ** h, k = round(10 ** (-g), 4), b = int(r, 1, 19), up = pick(r, [-20, -10, -6, 6, 10]), d = -20 * log10(2) * h - 20 * g + b * (up > 0 ? 1 : -1);
      const bits = p === 32768 ? 16 : 24;
      return num(`A ${bits}-bit recording has full scale ${say(p)} and peaks at ${say(v)}. Its amplitude is multiplied by ${k}, then a gain of $${b * (up > 0 ? 1 : -1)}$ dB is applied. What is the new peak level in dBFS, to 1 decimal place?`, d,
        [`${say(v)} is $2^{-${h}}$ of full scale: $20\\log_{10}2^{-${h}} = ${round(-20 * log10(2) * h, 2)}$ dB`, `Multiplying by ${k} adds $20\\log_{10}${k} = ${-20 * g}$ dB`, `$${round(-20 * log10(2) * h, 2)} - ${20 * g} ${up > 0 ? '+' : '-'} ${b} = ${round(d, 1)}$ dBFS`], { near: 0.11, unit: 'dBFS', data: { p, v, k, g: b * (up > 0 ? 1 : -1) } });
    }],
    [1650, 80, (r) => {
      const n = pick(r, [2, 4, 5, 8, 10, 16, 20]), a = -int(r, 12, 50), m = pick(r, [2, 3, 4, 5, 8, 10]), d = pick(r, [2, 3, 5, 6, 10, 20]), P = n * 10 ** (a / 10) + m * 10 ** ((a - d) / 10), L = 10 * log10(P);
      return num(`${n} independent tracks sit at $${a}$ dBFS RMS each, and ${m} more at $${a - d}$ dBFS RMS each. None are related to each other. What is the RMS level of the mix in dBFS, to 1 decimal place?`, L,
        ['Unrelated signals add in power, not in amplitude and not in decibels', `Relative to one $${a}$ dB track, the powers are ${n} and $${m} \\times 10^{-${d / 10}} = ${round(m * 10 ** (-d / 10), 3)}$`, `$10\\log_{10}(${round(n + m * 10 ** (-d / 10), 3)}) = ${round(L - a, 1)}$ dB`, `$${a} + ${round(L - a, 1)} = ${round(L, 1)}$ dBFS`], { near: 0.11, unit: 'dBFS', data: { n, a, m, b: a - d } });
    }]],
  ['pcm', 'PCM size and naive oscillators',
    [1400, 60, (r) => {
      const fs = pick(r, [22050, 44100, 48000, 88200, 96000]), b = pick(r, [16, 24, 32]), c = pick(r, [1, 2, 6]), s = 10 * int(r, 3, 60), k = pick(r, [64, 96, 128, 160, 192, 256, 320]), B = fs * b / 8 * c * s;
      return nums(`An uncompressed recording has ${c === 1 ? 'one channel' : `${c} channels`} of ${b}-bit samples at ${say(fs)} Hz and lasts ${s} seconds. How many megabytes is it (1 MB is a million bytes)? How many times larger is that than a ${k} kbit/s compressed copy? Give both to 2 decimal places.`, [['Size, MB', B / 1e6, 0.011], ['Ratio', fs * b * c / k / 1000, 0.011]],
        [`${say(fs)} × ${b / 8} bytes × ${c} = ${say(fs * b / 8 * c)} bytes a second`, `× ${s} seconds = ${round(B / 1e6, 2)} MB`, `In bits: ${round(fs * b * c / 1000, 1)} kbit/s ÷ ${k} = ${round(fs * b * c / k / 1000, 2)}. The length cancels`], { data: { fs, b, c, s, k } });
    }],
    [1700, 90, (r) => {
      const fs = pick(r, [22050, 32000, 44100, 48000]), f = 5 * int(r, 80, 600), n = floor(fs / 2 / f), k = n % 2 ? n + 2 : n + 1; if (fs / 2 % f === 0) return null; const a = fold(k * f, fs), A = 4 / PI / k; if (a < 20) return null;
      return nums(`A ${say(f)} Hz square wave between $-1$ and $1$ is sampled directly at ${say(fs)} Hz. It has odd harmonics only, of amplitude $\\frac{4}{\\pi k}$. What is the number $k$ of its first harmonic above Nyquist, where does that one land in Hz, and with what amplitude (3 decimal places)?`, [['$k$', k], ['Lands at, Hz', a], ['Amplitude', A, 0.0011]],
        [`Nyquist is ${say(fs / 2)} Hz and ${fs / 2} ÷ ${f} = ${round(fs / 2 / f, 2)}, so the first odd harmonic above it is number ${k}, at ${say(k * f)} Hz`, `It folds to |${k * f} − ${fs * Math.round(k * f / fs)}| = ${say(a)} Hz${a % f ? ', which is not a multiple of the note' : ''}`, `Amplitude $4/(${k}\\pi) = ${round(A, 3)}$: aliasing moves a line, it does not shrink it`], { data: { fs, f } });
    }]]);

ch(27, 'Audio features',
  ['spectral-shape', 'Centroid, spread and rolloff',
    [1450, 65, (r) => {
      const d = pick(r, [50, 100, 125, 200, 250, 500]), m = list(r, 5, 0, 9), S = sum(m), fs = m.map((_, i) => (i + 1) * d), E = en(m), k = pick(r, [0.85, 0.9, 0.8]); if (!S || m.filter((v) => !v).length > 1) return null; const c = dot(fs, m) / S; let a = 0, i = 0; for (; i < 5; i++) { a += m[i] ** 2; if (a >= k * E) break; } if (abs(a - k * E) < 0.2) return null;
      return nums(`Find the spectral centroid (weighted by magnitude, to 1 decimal place) and the rolloff: the lowest listed frequency at or below which at least ${100 * k}% of the energy lies, using magnitude squared.`, [['Centroid, Hz', c, 0.06], ['Rolloff, Hz', fs[i]]],
        [`Centroid: $\\dfrac{\\sum f|X|}{\\sum|X|} = \\dfrac{${dot(fs, m)}}{${S}} = ${round(c, 1)}$ Hz`, `Energies: ${m.map((v) => v * v).join(', ')}, total ${E}. The target is ${round(k * E, 2)}`, `The running total first reaches it at ${fs[i]} Hz, with ${a}`], { show: { table: { head: ['Frequency, Hz', ...fs], rows: [['Magnitude', ...m]] } } });
    }],
    [1700, 90, (r) => {
      const [p, q] = [pick(r, [1, 4, 9, 16, 25, 3, 2]), pick(r, [1, 4, 9, 16, 25, 12, 8])], f = 50 * int(r, 2, 40), d = 50 * int(r, 2, 40), c = f + d * q / (p + q), s = d * sqrt(p * q) / (p + q), g = pick(r, [2, 3, 0.5]); if (!Number.isInteger(round(s * 100, 6)) || p === q) return null;
      return nums(`A magnitude spectrum has two lines: height ${p} at ${say(f)} Hz and height ${q} at ${say(f + d)} Hz. Weighting by magnitude, find its centroid and its spread, the standard deviation of frequency about the centroid. Where does the centroid move if only the ${say(f + d)} Hz line is multiplied by ${g}? Give 2 decimal places.`, [['Centroid, Hz', c, 0.011], ['Spread, Hz', s], ['New centroid, Hz', f + d * g * q / (p + g * q), 0.011]],
        [`Weights: ${p}/${p + q} and ${q}/${p + q}. Centroid $${f} + ${d} \\times \\frac{${q}}{${p + q}} = ${round(c, 2)}$`, `The lines are ${round(d * q / (p + q), 2)} and ${round(d * p / (p + q), 2)} Hz from it`, `Variance $\\frac{${p}}{${p + q}}(${round(d * q / (p + q), 2)})^2 + \\frac{${q}}{${p + q}}(${round(d * p / (p + q), 2)})^2 = ${round(s * s, 2)}$, so the spread is ${round(s, 2)} Hz`, `With height ${g * q}: $${f} + ${d} \\times \\frac{${g * q}}{${p + g * q}} = ${round(f + d * g * q / (p + g * q), 2)}$ Hz. Scaling both lines alike would change nothing`], { data: { p, q, f, d, g } });
    }]],
  ['onset-pitch', 'Flux and pitch',
    [1500, 65, (r) => {
      const a = list(r, 5, 0, 9), b = list(r, 5, 0, 9), g = pick(r, [2, 3]), fl = (x, y) => sum(x.map((v, i) => max(0, y[i] - v) ** 2)), u = fl(a, b), w = fl(a, b.map((v) => v * g)); if (!u || u === w || fl(b, a) < 4) return null;
      return nums(`Spectral flux is the sum over bins of $\\max(0,\\, \\text{new} - \\text{old})^2$. Find the flux from frame 1 to frame 2, then the flux from frame 1 to frame 2 played ${g} times as loud.`, [['Flux', u], ['Louder version', w]],
        ['Only bins that rise count, so a note ending adds nothing', `Rises: ${a.map((v, i) => max(0, b[i] - v)).join(', ')}. Squares add to ${u}`, `Louder frame: ${b.map((v) => g * v).join(', ')}. Rises: ${a.map((v, i) => max(0, g * b[i] - v)).join(', ')}, squares add to ${w}`], { show: { table: { head: ['Bin', 1, 2, 3, 4, 5], rows: [['Frame 1', ...a], ['Frame 2', ...b]] } } });
    }],
    [1750, 95, (r) => {
      const fs = pick(r, [8000, 16000, 44100, 48000]), f = int(r, 60, 400), ks = pick(r, [[2, 3, 4], [3, 4, 5], [2, 3, 5], [3, 5, 7], [4, 5, 6], [2, 5, 7]]), l = Math.round(fs / f), e = 1200 * log2(fs / l / f); if (abs(fs / f - l) > 0.45 || abs(abs(e)) < 0.5) return null;
      return nums(`A note at ${say(fs)} Hz has partials only at ${ks.map((k) => k * f).join(', ')} Hz. An autocorrelation pitch tracker picks the best whole-number lag, with no interpolation. What pitch should it be aiming for, which lag does it pick, and what pitch does it report, to 1 decimal place?`, [['True pitch, Hz', f], ['Lag, samples', l], ['Reported, Hz', fs / l, 0.06]],
        [`The wave repeats at the greatest common divisor of the partials, ${f} Hz, though nothing sits there`, `One period is $${fs}/${f} = ${round(fs / f, 2)}$ samples, so the nearest whole lag is ${l}`, `It reports $${fs}/${l} = ${round(fs / l, 1)}$ Hz. The gap is worse for high notes, whose periods are short`], { data: { fs, parts: ks.map((k) => k * f) } });
    }]]);

ch(28, 'Audio effects and synthesis',
  ['comb', 'Echoes and comb filters',
    [1550, 75, (r) => {
      const D = 2 * int(r, 5, 200), fs = D * 10 * int(r, 2, 60), g = int(r, 2, 9) / 10, m = int(r, 1, 6); if (fs > 96000 || fs < 8000) return null; const f0 = fs / D;
      return nums(`$y[n] = x[n] + ${g}\\,x[n-${D}]$ runs at ${say(fs)} Hz. Find the frequency of notch number ${m}, counting up from 0 Hz, and the ratio of the largest gain to the smallest, to 2 decimal places.`, [['Notch, Hz', (m - 0.5) * f0], ['Ratio', (1 + g) / (1 - g), 0.011]],
        [`The echo lags by ${D} samples, so it arrives in step at multiples of $${fs}/${D} = ${f0}$ Hz`, `It arrives upside down halfway between: $(${m} - \\frac12) \\times ${f0} = ${(m - 0.5) * f0}$ Hz`, `Gains run from $1 - ${g} = ${round(1 - g, 1)}$ to $1 + ${g} = ${1 + g}$, a ratio of ${round((1 + g) / (1 - g), 2)}`], { data: { D, fs, g, m } });
    }],
    [1750, 95, (r) => {
      const d = 5 * int(r, 3, 24), T = pick(r, [0.5, 0.8, 1, 1.2, 1.5, 1.8, 2, 2.5, 3, 4]), g = 10 ** (-3 * d / 1000 / T), d2 = 5 * int(r, 3, 24); if (g < 0.3 || d2 === d) return null; const g2 = 10 ** (-3 * d2 / 1000 / T);
      return nums(`A reverb uses feedback combs $y[n] = x[n] + g\\,y[n-D]$. Each must decay by 60 dB, a factor of 1000 in amplitude, in ${T} s. Find $g$ for a loop delay of ${d} ms and for one of ${d2} ms, to 3 decimal places.`, [[`$g$ at ${d} ms`, g, 0.0011], [`$g$ at ${d2} ms`, g2, 0.0011]],
        [`The echo is multiplied by $g$ once each trip, so $g^{${T}/${d / 1000}} = 10^{-3}$`, `$g = 10^{-3 \\times ${d / 1000}/${T}} = 10^{${round(-3 * d / 1000 / T, 4)}} = ${round(g, 3)}$`, `For ${d2} ms: $10^{${round(-3 * d2 / 1000 / T, 4)}} = ${round(g2, 3)}$. A longer loop makes fewer trips, so each may lose more`], { data: { T, d, d2 } });
    }]],
  ['synthesis', 'Making new frequencies',
    [1700, 90, (r) => {
      const A = pick(r, [1, 2, 4]), a = nonzero(r, -6, 6), b = nonzero(r, -6, 6), c = nonzero(r, -4, 4), dc = b * A * A / 2, h1 = a * A + 3 * c * A ** 3 / 4, h2 = b * A * A / 2, h3 = c * A ** 3 / 4; if (!h1) return null;
      return nums(`A tone $x = ${terms([[A, '\\cos\\theta']])}$ goes through the waveshaper $y = ${terms([[a, 'x'], [b, 'x^2'], [c, 'x^3']])}$. Write $y = c_0 + c_1\\cos\\theta + c_2\\cos 2\\theta + c_3\\cos 3\\theta$ and find the four coefficients.`, [['$c_0$', dc], ['$c_1$', h1], ['$c_2$', h2], ['$c_3$', h3]],
        ['$\\cos^2\\theta = \\frac12 + \\frac12\\cos 2\\theta$ and $\\cos^3\\theta = \\frac34\\cos\\theta + \\frac14\\cos 3\\theta$', `The square term gives $${b * A * A}(\\frac12 + \\frac12\\cos 2\\theta)$`, `The cube term gives $${c * A ** 3}(\\frac34\\cos\\theta + \\frac14\\cos 3\\theta)$`, `$c_0 = ${dc}$, $c_1 = ${plus([a * A, 3 * c * A ** 3 / 4])} = ${h1}$, $c_2 = ${h2}$, $c_3 = ${h3}$`]);
    }],
    [1800, 105, (r) => {
      const u = pick(r, [10, 20, 50]), fm = u * int(r, 5, 40), fc = u * int(r, 5, 60), k = [1, 2, 3], low = fc - 3 * fm; if (low >= 0 || fc === fm || fc % fm === 0) return null; const ls = k.map((i) => abs(fc - i * fm)), neg = k.find((i) => fc - i * fm < 0);
      return nums(`FM synthesis $\\cos(2\\pi\\cdot ${fc}t + 3\\sin(2\\pi\\cdot ${fm}t))$ makes lines at $${fc} + k \\times ${fm}$ Hz for every whole $k$. Below 0 Hz a line reflects to the same positive frequency. Where do $k = -${neg}$ and $k = -${neg + 1}$ appear, and what pitch, the greatest common divisor of all the lines, does the sound repeat at?`, [[`$k = -${neg}$, Hz`, abs(fc - neg * fm)], [`$k = -${neg + 1}$, Hz`, abs(fc - (neg + 1) * fm)], ['Repeats at, Hz', gcd(fc, fm)]],
        [`$${fc} - ${neg} \\times ${fm} = ${fc - neg * fm}$, heard at ${abs(fc - neg * fm)} Hz`, `$${fc} - ${neg + 1} \\times ${fm} = ${fc - (neg + 1) * fm}$, heard at ${abs(fc - (neg + 1) * fm)} Hz`, `Every line is a combination of ${fc} and ${fm}, so the pattern repeats at $\\gcd(${fc}, ${fm}) = ${gcd(fc, fm)}$ Hz`]);
    }]]);

const NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'], hex = (n) => n.toString(16).toUpperCase().padStart(2, '0');
ch(29, 'Music and instrument signals',
  ['midi', 'MIDI notes and messages',
    [1500, 70, (r) => {
      const n = int(r, 24, 100), c = int(r, 1, 16), v = int(r, 1, 127), o = floor(n / 12) - 1, name = NAMES[n % 12] + o, a = `${hex(0x90 + c - 1)} ${hex(n)} ${hex(v)}`;
      return { kind: 'text', ask: `Write the MIDI note-on message for ${name} on channel ${c} with velocity ${v}. C4 is note 60. A note-on status byte is 90 in hexadecimal for channel 1.`, answer: a, hint: 'three hex bytes, e.g. 9F 0A 64', accept: [a.replace(/ /g, '')], steps: [`Channel ${c} is ${c - 1} above channel 1: status ${hex(0x90 + c - 1)}`, `${name} is ${n >= 60 ? `60 + ${n - 60}` : `60 − ${60 - n}`} = ${n}, which is ${hex(n)} in hexadecimal`, `Velocity ${v} is ${hex(v)}`], data: { name, c, v } };
    }],
    [1700, 85, (r) => {
      const n = int(r, 33, 96), c = nonzero(r, -45, 45), f = 440 * 2 ** ((n - 69 + c / 100) / 12), F = round(f, f < 300 ? 2 : 1), m = 69 + 12 * log2(F / 440), k = Math.round(m), e = 100 * (m - k);
      return nums(`A string sounds at ${F} Hz. With A4 = 440 Hz as MIDI note 69, which note number is nearest, and how many cents sharp (positive) or flat (negative) is the string? Round the cents to the nearest whole number.`, [['MIDI note', k], ['Cents', e, 1.05]],
        [`$m = 69 + 12\\log_2(${F}/440) = ${round(m, 3)}$`, `The nearest note is ${k}, ${NAMES[k % 12]}${floor(k / 12) - 1}`, `$100 \\times (${round(m, 3)} - ${k}) = ${round(e, 0)}$ cents`], { data: { F } });
    }]],
  ['tuning', 'Beating intervals and stretched partials',
    [1700, 90, (r) => {
      const f = int(r, 80, 660), [nm, s, p, q] = pick(r, [['fifth', 7, 3, 2], ['major third', 4, 5, 4], ['fourth', 5, 4, 3], ['minor third', 3, 6, 5]]), t = 2 ** (s / 12), b = abs(q * f * t - p * f);
      return num(`A note at ${f} Hz sounds with the equal-tempered ${nm} above it, ${s} semitones up: a ratio of ${t.toFixed(5)}. Partial ${p} of the lower note nearly meets partial ${q} of the upper. How many times a second do those two beat, to 2 decimal places?`, b,
        [`Upper note: $${f} \\times ${t.toFixed(5)} = ${round(f * t, 3)}$ Hz`, `Partial ${q} of it: ${round(q * f * t, 3)} Hz. Partial ${p} of the lower note: ${p * f} Hz`, `The difference is ${round(b, 2)} Hz. A pure ${nm} of ${p}:${q} would not beat at all`], { near: 0.021, data: { f, s, p, q } });
    }],
    [1800, 105, (r) => {
      const f = 5 * int(r, 12, 90), B = pick(r, [0.0001, 0.0002, 0.0003, 0.0004, 0.0005, 0.0008, 0.001]), k = int(r, 4, 12), v = k * f * sqrt(1 + B * k * k), c = 600 * log2(1 + B * k * k); if (c < 2) return null;
      return nums(`A stiff string has partials at $f_k = k f_0\\sqrt{1 + Bk^2}$ with $f_0 = ${f}$ Hz and $B = ${B}$. Find the frequency of partial ${k} to 1 decimal place, and how many cents sharp of $${k}f_0$ it is, also to 1.`, [['Frequency, Hz', v, 0.11], ['Cents sharp', c, 0.11]],
        [`$1 + ${B} \\times ${k * k} = ${round(1 + B * k * k, 5)}$, with square root ${round(sqrt(1 + B * k * k), 5)}`, `$${k} \\times ${f} \\times ${round(sqrt(1 + B * k * k), 5)} = ${round(v, 1)}$ Hz`, `$1200\\log_2 ${round(sqrt(1 + B * k * k), 5)} = ${round(c, 1)}$ cents. $f_0$ plays no part in this`], { data: { f, B, k } });
    }]]);

/** Correlation of a 3x3 patch with a kernel, both as rows. */
const corr = (p, k) => sum(p.map((row, i) => dot(row, k[i]))), grid3 = (r, lo, hi) => [0, 1, 2].map(() => list(r, 3, lo, hi));
const SOBEL = [[-1, 0, 1], [-2, 0, 2], [-1, 0, 1]], flat = (m) => m.flat(), T3 = (m) => m[0].map((_, i) => m.map((q) => q[i]));
ch(30, 'Images as two-dimensional signals',
  ['point-operations', 'Point operations and histograms',
    [1450, 65, (r) => {
      const lo = int(r, 10, 90), hi = lo + pick(r, [51, 85, 102, 170, 153, 60, 68, 75, 120]), f = int(r, lo - 15, hi + 15), b = int(r, 5, 60), s = max(0, min(255, floor((f - lo) * 255 / (hi - lo) + 0.5))), t = min(255, 255 - s + b); if (abs((f - lo) * 255 / (hi - lo) % 1 - 0.5) < 0.02) return null;
      return nums(`An 8-bit image is stretched so that level ${lo} goes to 0 and level ${hi} goes to 255, in a straight line, rounding to the nearest level and clipping to 0 to 255. It is then turned into its negative and brightened by ${b}, clipping again. What does a pixel of level ${f} become after the stretch, and at the end?`, [['After the stretch', s], ['At the end', t]],
        [`Stretch: $\\frac{255(${f} - ${lo})}{${hi} - ${lo}} = ${round((f - lo) * 255 / (hi - lo), 2)}$, so ${s}`, `Negative: 255 − ${s} = ${255 - s}`, `Brighten: ${255 - s} + ${b} = ${255 - s + b}${255 - s + b > 255 ? ', clipped to 255' : ''}`], { data: { lo, hi, f, b } });
    }],
    [1700, 95, (r) => {
      const vals = sample(r, [0, 1, 2, 3, 4, 5, 6, 7], 4).sort((a, b) => a - b), g = shuffle(r, [...vals, ...Array.from({ length: 5 }, () => pick(r, vals))]), P = [g.slice(0, 3), g.slice(3, 6), g.slice(6)], q = vals[1], w = vals[2], C = (v) => g.filter((x) => x <= v).length, e = (v) => floor(7 * C(v) / 9);
      return nums(`This 3 × 3 image uses the 8 levels 0 to 7. Histogram equalisation sends level $k$ to $\\lfloor 7\\,C[k]\\rfloor$, where $C[k]$ is the fraction of pixels at level $k$ or below. What do levels ${q} and ${w} become?`, [[`Level ${q}`, e(q)], [`Level ${w}`, e(w)]],
        [`Pixels at ${q} or below: ${C(q)} of 9, so $\\lfloor 7 \\times ${C(q)}/9\\rfloor = \\lfloor ${round(7 * C(q) / 9, 2)}\\rfloor = ${e(q)}$`, `Pixels at ${w} or below: ${C(w)} of 9, so $\\lfloor ${round(7 * C(w) / 9, 2)}\\rfloor = ${e(w)}$`, 'Common levels get spread apart, because each pushes the running total up by a lot'], { show: { matrix: P }, data: { q, w } });
    }]],
  ['spatial-sampling', 'Stripes, sampling and moiré',
    [1500, 70, (r) => {
      const d = pick(r, [150, 200, 240, 250, 300, 400, 500, 600]), f = int(r, 10, d - 10), a = fold(f, d), k = pick(r, [1, 4]), d2 = d * k / 2; if (abs(a - d / 2) < 4 || a < 3 || f < d / 3) return null; const b = fold(f, d2); if (b < 1 || a === b || abs(b - d2 / 2) < 1) return null;
      return nums(`A print has ${f} stripes (light and dark pairs) per inch. It is scanned at ${d} samples per inch, then at ${d2}, with no blurring first. How many stripes per inch does each scan show?`, [[`At ${d} per inch`, a], [`At ${d2} per inch`, b]],
        [`A scan can show at most half its rate: ${d / 2} and ${d2 / 2} stripes per inch`, `At ${d}: |${f} − ${d * Math.round(f / d)}| = ${a}${a === f ? ', shown correctly' : ', a moiré pattern'}`, `At ${d2}: |${f} − ${d2 * Math.round(f / d2)}| = ${b}${b === f ? ', shown correctly' : ', a moiré pattern'}`], { data: { d, d2, f } });
    }],
    [1700, 90, (r) => {
      const N = pick(r, [100, 120, 160, 200, 240, 256, 320, 400, 480, 500]), u = int(r, 5, floor(N / 2) - 2), v = int(r, 5, floor(N / 2) - 2), s = pick(r, [2, 3, 4, 5]); if (N % s) return null; const m = N / s, fu = fold(u, m), fv = fold(v, m); if (fu === u && fv === v || 2 * fu === m || 2 * fv === m) return null;
      return nums(`A square image, ${N} pixels on a side, shows the pattern $\\cos\\left(2\\pi\\frac{${u}x + ${v}y}{${N}}\\right)$: ${u} cycles across and ${v} down. Keeping every ${['', '', 'second', 'third', 'fourth', 'fifth'][s]} pixel in both directions, with no blurring, how many cycles across and down does the small image show? Ignore the sign.`, [['Across', fu], ['Down', fv]],
        [`The small image is ${m} pixels wide, so it can show at most ${m / 2} cycles each way`, `Each direction folds separately. Across: |${u} − ${m * Math.round(u / m)}| = ${fu}`, `Down: |${v} − ${m * Math.round(v / m)}| = ${fv}`, 'The stripes come out at a new spacing and a new angle'], { data: { N, u, v, s } });
    }]]);

ch(31, 'The 2D Fourier transform and image filtering',
  ['dft2', 'A 2D DFT by hand',
    [1550, 80, (r) => {
      const f = [list(r, 4, -3, 5), list(r, 4, -3, 5)], a = add(dft(f[0], 1), dft(f[1], 1)), b = dft(f[0], 0)[0] - dft(f[1], 0)[0]; if (!a[0] || !a[1]) return null;
      return nums('This image has 2 rows ($m$) and 4 columns ($n$). With $F[k,l] = \\sum_{m,n} f[m,n]\\,e^{-j2\\pi(km/2 + ln/4)}$, find $F[0,1]$ and $F[1,0]$.', [['Real part of $F[0,1]$', a[0]], ['Imaginary part of $F[0,1]$', a[1]], ['$F[1,0]$', b]],
        [`$k = 0$ just adds the rows: $${seq(f[0].map((v, i) => v + f[1][i]))}$`, `Its 4-point DFT at $l = 1$ uses weights $1, -j, -1, j$: $${cx(...a)}$`, `$l = 0$ adds along each row, and $k = 1$ subtracts row 1 from row 0: $${sum(f[0])} - (${sum(f[1])}) = ${b}$`], { show: { matrix: f } });
    }],
    [1800, 120, (r) => {
      const f = [list(r, 4, -3, 4), list(r, 4, -3, 4)], k = pick(r, [0, 1]), A = dft(f[0], 1), B = dft(f[1], 1), s = k ? -1 : 1, v = [A[0] + s * B[0], A[1] + s * B[1]], e = 8 * en(flat(f)); if (!v[0] || !v[1]) return null;
      return nums(`For this image, with rows $m$ and columns $n$, let $F[k,l] = \\sum_{m,n} f[m,n]\\,e^{-j2\\pi(km/2 + ln/4)}$. Find $F[${k},3]$, and the sum of $|F[k,l]|^2$ over all 8 bins.`, [[`Real part of $F[${k},3]$`, v[0]], [`Imaginary part of $F[${k},3]$`, -v[1]], ['Sum of $|F|^2$', e]],
        [`Row DFTs at $l = 1$: $${cx(...A)}$ and $${cx(...B)}$`, `${k ? 'Subtract' : 'Add'} them for $F[${k},1] = ${cx(...v)}$`, `The image is real, so $F[${k},3] = \\overline{F[${k},1]} = ${cx(v[0], -v[1])}$`, `Parseval: the sum is $8\\sum f^2 = 8 \\times ${e / 8} = ${e}$`], { show: { matrix: f } });
    }]],
  ['separable', 'Separable filters',
    [1500, 65, (r) => {
      const K = pick(r, [5, 7, 9, 11, 13, 15, 21, 25, 31]), w = pick(r, [320, 640, 800, 1024, 1280, 1920]), h = pick(r, [240, 480, 600, 720, 1080]), f = pick(r, [10, 15, 24, 25, 30, 50, 60]);
      return nums(`A ${K} × ${K} blur runs on ${w} × ${h} greyscale video at ${f} frames a second. How many millions of multiplies a second does it need if done directly, and if done as a horizontal pass followed by a vertical pass? Give 1 decimal place.`, [['Direct, millions', K * K * w * h * f / 1e6, 0.06], ['Two passes, millions', 2 * K * w * h * f / 1e6, 0.06]],
        [`${w} × ${h} × ${f} = ${say(w * h * f)} pixels a second`, `Direct: ${K * K} each, so ${round(K * K * w * h * f / 1e6, 1)} million`, `Separable: ${K} + ${K} = ${2 * K} each, so ${round(2 * K * w * h * f / 1e6, 1)} million, ${K / 2} times fewer`], { data: { K, w, h, f } });
    }],
    [1700, 85, (r) => {
      const u = [nonzero(r, -4, 5), nonzero(r, -4, 5), nonzero(r, -4, 5)], v = [nonzero(r, -4, 5), nonzero(r, -4, 5), nonzero(r, -4, 5)], M = u.map((a) => v.map((b) => a * b)), hide = sample(r, [[0, 1], [1, 2], [2, 0], [0, 2], [2, 1], [1, 0]], 2); if (hide[0][0] === hide[1][0] || hide[0][1] === hide[1][1] || !sum(u) || !sum(v)) return null; const S = M.map((q, i) => q.map((c, j) => (i === hide[0][0] && j === hide[0][1] ? '?' : i === hide[1][0] && j === hide[1][1] ? '*' : c)));
      return nums('This 3 × 3 kernel is separable: a column times a row. Two entries are missing. Find them, and the value a constant image of brightness 1 is turned into.', [['Entry marked ?', M[hide[0][0]][hide[0][1]]], ['Entry marked *', M[hide[1][0]][hide[1][1]]], ['Constant image', sum(u) * sum(v)]],
        ['Every row is a multiple of every other, so each 2 × 2 block has $ad = bc$', `That gives ? $= ${M[hide[0][0]][hide[0][1]]}$ and * $= ${M[hide[1][0]][hide[1][1]]}$`, `A constant image is multiplied by the sum of all entries: $${M.map((q) => sum(q)).join(' + ').replace(/\+ -/g, '- ')} = ${sum(u) * sum(v)}$`], { show: { table: { head: ['', 'col 0', 'col 1', 'col 2'], rows: S.map((q, i) => [`row ${i}`, ...q]) } } });
    }]]);

ch(32, 'Edges, features and 2D convolution',
  ['kernel-response', 'Applying a kernel',
    [1400, 60, (r) => {
      const p = grid3(r, 0, 9), x = corr(p, SOBEL), y = corr(p, T3(SOBEL)); if (!x || !y) return null;
      return nums('Lay the Sobel kernels over this patch, without flipping: $G_x$ has rows $(-1, 0, 1)$, $(-2, 0, 2)$, $(-1, 0, 1)$ and $G_y$ is its transpose, with the positive row at the bottom. Find $G_x$, $G_y$ and the squared gradient magnitude.', [['$G_x$', x], ['$G_y$', y], ['$G_x^2 + G_y^2$', x * x + y * y]],
        [`$G_x$: right column minus left, middle row counted twice: $${p[0][2] + 2 * p[1][2] + p[2][2]} - ${p[0][0] + 2 * p[1][0] + p[2][0]} = ${x}$`, `$G_y$: bottom row minus top, middle counted twice: $${p[2][0] + 2 * p[2][1] + p[2][2]} - ${p[0][0] + 2 * p[0][1] + p[0][2]} = ${y}$`, `$${x * x} + ${y * y} = ${x * x + y * y}$`], { show: { matrix: p } });
    }],
    [1650, 90, (r) => {
      const p = grid3(r, 0, 6), k = [list(r, 2, -3, 3), list(r, 2, -3, 3)], out = (a, b) => k[0][0] * p[a][b] + k[0][1] * p[a][b - 1] + k[1][0] * p[a - 1][b] + k[1][1] * p[a - 1][b - 1], co = (a, b) => k[0][0] * p[a - 1][b - 1] + k[0][1] * p[a - 1][b] + k[1][0] * p[a][b - 1] + k[1][1] * p[a][b]; if (flat(k).filter((v) => !v).length || out(1, 1) === co(1, 1) || out(2, 2) === co(2, 2)) return null;
      return nums(`Let $f$ be this image, indexed $[m, n]$ by row and column from 0, and $h = ${texMatrix(k)}$, also indexed from 0. For the true convolution $g[m,n] = \\sum_{i,j} h[i,j]\\,f[m-i,\\,n-j]$, find $g[1,1]$ and $g[2,2]$.`, [['$g[1,1]$', out(1, 1)], ['$g[2,2]$', out(2, 2)]],
        ['$h[0,0]$ multiplies the pixel at $[m,n]$ itself, and $h[1,1]$ the one up and to the left: the kernel is flipped both ways', `$g[1,1] = ${prods(flat(k), [p[1][1], p[1][0], p[0][1], p[0][0]])} = ${out(1, 1)}$`, `$g[2,2] = ${prods(flat(k), [p[2][2], p[2][1], p[1][2], p[1][1]])} = ${out(2, 2)}$`], { show: { matrix: p }, data: { h: k } });
    }]],
  ['corner-score', 'Corners and network layers',
    [1700, 95, (r) => {
      const g = Array.from({ length: 4 }, () => [int(r, -4, 4), int(r, -4, 4)]), a = sum(g.map((v) => v[0] ** 2)), c = sum(g.map((v) => v[1] ** 2)), b = sum(g.map((v) => v[0] * v[1])), d = a * c - b * b, k = pick(r, [0.04, 0.05, 0.06]); if (a + c < 8) return null;
      return nums(`The gradients $(G_x, G_y)$ at the four pixels of a window are $${g.map(seq).join(',\\ ')}$. With $M = \\sum \\begin{pmatrix} G_x^2 & G_xG_y \\\\ G_xG_y & G_y^2 \\end{pmatrix}$, find $\\det M$ and the Harris score $\\det M - ${k}\\,(\\mathrm{tr}\\,M)^2$, to 2 decimal places.`, [['$\\det M$', d], ['Score', d - k * (a + c) ** 2, 0.011]],
        [`$M = \\begin{pmatrix} ${a} & ${b} \\\\ ${b} & ${c} \\end{pmatrix}$`, `$\\det M = ${a} \\times ${c} - ${b < 0 ? `(${b})` : b}^2 = ${d}$ and the trace is ${a + c}`, `$${d} - ${k} \\times ${(a + c) ** 2} = ${round(d - k * (a + c) ** 2, 2)}$`, d - k * (a + c) ** 2 > 0 ? 'Positive: the gradients point in two directions, a corner' : 'Not positive: one direction dominates, or there is little gradient at all'], { data: { g, k } });
    }],
    [1750, 90, (r) => {
      const n = pick(r, [28, 32, 48, 64, 96, 128, 224]), k = pick(r, [3, 5, 7]), p = int(r, 0, (k - 1) / 2), s = pick(r, [1, 2]), c0 = pick(r, [1, 3]), c1 = pick(r, [8, 12, 16, 24, 32]), c2 = pick(r, [16, 32, 48, 64]), o = floor((n + 2 * p - k) / s) + 1, o2 = floor(o / 2), o3 = o2 - 2; if (o3 < 4) return null;
      return nums(`A ${n} × ${n} image with ${c0} channel${c0 > 1 ? 's' : ''} meets ${c1} filters of size ${k} × ${k}, padding ${p}, stride ${s}. Then 2 × 2 max pooling with stride 2, dropping any odd row. Then ${c2} filters of 3 × 3, no padding, stride 1. Find the final width, and the total number of weights including one bias per filter.`, [['Final width', o3], ['Weights', (k * k * c0 + 1) * c1 + (9 * c1 + 1) * c2]],
        [`First layer: $\\lfloor(${n} + 2 \\times ${p} - ${k})/${s}\\rfloor + 1 = ${o}$. Pooling: ${o2}. Last: ${o2} − 2 = ${o3}`, `Each filter covers every input channel: $(${k} \\times ${k} \\times ${c0} + 1) \\times ${c1} = ${(k * k * c0 + 1) * c1}$`, `$(3 \\times 3 \\times ${c1} + 1) \\times ${c2} = ${(9 * c1 + 1) * c2}$`, `Total ${say((k * k * c0 + 1) * c1 + (9 * c1 + 1) * c2)}. The image size does not enter`], { data: { n, k, p, s, c0, c1, c2 } });
    }]]);

ch(33, 'Image transforms and compression',
  ['dct', 'The DCT of four samples',
    [1700, 95, (r) => {
      const x = list(r, 4, 0, 15), a = sum(x) / 2, b = (x[0] - x[1] - x[2] + x[3]) / 2; if (!b || !a) return null; const e = en(x) - a * a - b * b;
      return nums(`The orthonormal 4-point DCT is $X[k] = \\alpha_k\\sum_n x[n]\\cos\\frac{\\pi(2n+1)k}{8}$, with $\\alpha_0 = \\frac12$ and $\\alpha_k = \\frac{1}{\\sqrt2}$ otherwise. For $x = ${seq(x)}$, find $X[0]$, $X[2]$, and the energy left in $X[1]$ and $X[3]$ together.`, [['$X[0]$', a], ['$X[2]$', b], ['Left over', e]],
        [`$X[0] = \\frac12 \\times ${sum(x)} = ${a}$`, `For $k = 2$ the cosines are $\\frac{1}{\\sqrt2}(1, -1, -1, 1)$, so $X[2] = \\frac12(${plus([x[0], -x[1], -x[2], x[3]])}) = ${b}$`, `The transform keeps energy: $${en(x)} - ${round(a * a, 4)} - ${round(b * b, 4)} = ${round(e, 4)}$`]);
    }],
    [1950, 140, (r) => {
      const x = list(r, 4, 0, 12), C = 0.9239, S = 0.3827, p = x[0] - x[3], q = x[1] - x[2], D = (k) => sum(x.map((v, n) => v * cos(PI * (2 * n + 1) * k / 8))) / sqrt(2), a = D(1), b = D(3); if (!p || !q || abs(a) < 0.5 || abs(b) < 0.1) return null;
      return nums(`For the orthonormal DCT $X[k] = \\frac{1}{\\sqrt2}\\sum_{n=0}^{3} x[n]\\cos\\frac{\\pi(2n+1)k}{8}$, find $X[1]$ and $X[3]$ of $x = ${seq(x)}$ to 2 decimal places. Use $\\cos\\frac{\\pi}{8} = 0.9239$ and $\\cos\\frac{3\\pi}{8} = 0.3827$.`, [['$X[1]$', a, 0.015], ['$X[3]$', b, 0.015]],
        [`Odd $k$ is antisymmetric, so only $x[0] - x[3] = ${p}$ and $x[1] - x[2] = ${q}$ matter`, `$X[1] = \\frac{1}{\\sqrt2}(0.9239 \\times ${p < 0 ? `(${p})` : p} + 0.3827 \\times ${q < 0 ? `(${q})` : q}) = ${round(a, 2)}$`, `$X[3] = \\frac{1}{\\sqrt2}(0.3827 \\times ${p < 0 ? `(${p})` : p} - 0.9239 \\times ${q < 0 ? `(${q})` : q}) = ${round(b, 2)}$`], { data: { C, S } });
    }]],
  ['quantise-block', 'Quantising a block',
    [1450, 60, (r) => {
      const q = [pick(r, [10, 11, 12, 14, 16]), pick(r, [14, 16, 18, 24, 26]), pick(r, [40, 51, 57, 60, 61])], c = [int(r, -300, 300), int(r, -120, 120), int(r, -80, 80)], k = c.map((v, i) => Math.round(v / q[i])), e = c.map((v, i) => v - k[i] * q[i]); if (c.some((v, i) => abs(abs(e[i]) - q[i] / 2) < 0.6) || !k[1] || !c[2]) return null;
      return nums(`Three orthonormal DCT coefficients $${seq(c)}$ are stored as $\\mathrm{round}(X/Q)$ with steps $Q = ${seq(q)}$, and rebuilt by multiplying back. Find the first two stored numbers, and the squared error this puts into the block's pixels from all three.`, [['First', k[0]], ['Second', k[1]], ['Squared error', en(e)]],
        [`$${c.map((v, i) => `${v}/${q[i]} = ${round(v / q[i], 2)}`).join(',\\; ')}$, which round to $${seq(k)}$`, `Rebuilt: $${seq(k.map((v, i) => v * q[i]))}$, with errors $${seq(e)}$`, `An orthonormal transform preserves energy, so the pixels' squared error is the coefficients': ${e.map((v) => v * v).join(' + ')} = ${en(e)}`]);
    }],
    [1700, 100, (r) => {
      const b = [0, 1, 2, 3].map((i) => [0, 1, 2, 3].map((j) => (i + j === 0 ? int(r, 5, 30) : r() < 0.62 - 0.1 * (i + j) ? nonzero(r, -6, 6) : 0))), Z = [[0, 0], [0, 1], [1, 0], [2, 0], [1, 1], [0, 2], [0, 3], [1, 2], [2, 1], [3, 0], [3, 1], [2, 2], [1, 3], [2, 3], [3, 2], [3, 3]], z = Z.map(([i, j]) => b[i][j]), ac = z.slice(1), last = z.findLastIndex((v) => v), runs = []; let run = 0; ac.forEach((v) => { if (v) { runs.push(run); run = 0; } else run++; }); if (runs.length < 3 || last > 13 || !max(...runs)) return null;
      return nums('This quantised block is read in the JPEG zigzag: from the top left, one step right, then down-left. After the first number, each nonzero value is stored as a pair (zeros skipped, value), and one end marker replaces the final zeros. Find the number of pairs, the most zeros skipped in one pair, and the zeros the end marker replaces.', [['Pairs', runs.length], ['Most zeros skipped', max(...runs)], ['Zeros replaced', 15 - last]],
        [`Zigzag order: $${z.join(', ')}$`, `After the first number there are ${runs.length} nonzero values, preceded by ${runs.join(', ')} zeros`, `The last nonzero value is number ${last + 1} of 16, so the marker replaces ${15 - last}`], { show: { matrix: b } });
    }]]);

ch(34, 'Inertial sensors',
  ['accelerometer', 'What an accelerometer reads',
    [1450, 60, (r) => {
      const R = pick(r, [2, 4, 8, 16]), S = 16384 / (R / 2), t = int(r, -170, 170) * RAD, u = nonzero(r, -60, 60) * RAD, cnt = [-sin(u), sin(t) * cos(u), cos(t) * cos(u)].map((v) => round(v * S, 0)), [ax, ay, az] = cnt, roll = Math.atan2(ay, az) / RAD, side = hypot(ay, az), pitch = Math.atan2(-ax, side) / RAD; if (abs(ay) < S / 20 || abs(az) < S / 20) return null;
      return nums(`A still, 16-bit accelerometer set to $\\pm${R}g$ gives ${S} counts per $g$. It reads $a = ${seq(cnt)}$ counts. Find the roll $\\mathrm{atan2}(a_y, a_z)$ and the pitch $\\mathrm{atan2}\\left(-a_x, \\sqrt{a_y^2 + a_z^2}\\right)$ in degrees, to 1 decimal place.`, [['Roll, degrees', roll, 0.11], ['Pitch, degrees', pitch, 0.11]],
        [`Angles depend only on ratios, so counts will do. The length is ${say(round(hypot(...cnt), 0))} counts, $1g$: a still sensor feels the push that holds it up`, `Pitch: $\\sqrt{a_y^2 + a_z^2} = ${round(side, 0)}$, and $\\mathrm{atan2}(${-ax}, ${round(side, 0)}) = ${round(pitch, 1)}^\\circ$`, `Roll: $\\mathrm{atan2}(${ay}, ${az}) = ${round(roll, 1)}^\\circ$${az < 0 ? '. The negative $z$ puts it past a right angle, which a plain arctangent would miss' : ''}`], { data: { S, cnt } });
    }],
    [1650, 85, (r) => {
      const d = int(r, 2, 40), w = 10 * int(r, 6, 80), S = pick(r, [0.5, 1, 2, 4]), w2 = w * RAD, a = w2 * w2 * d / 100 / 9.81, n = pick(r, [2, 3]);
      return nums(`A sensor is ${d} cm from the elbow, and the forearm swings at a steady ${w}°/s. Find the centripetal acceleration it feels in $g$ ($9.81$ m/s²), to 3 decimal places. By what factor does that grow if the swing is ${n} times as fast and the sensor is moved to ${round(d * S, 2)} cm?`, [['Acceleration, $g$', a, max(0.0015, a * 0.006)], ['Factor', n * n * S]],
        [`${w}°/s is $${w}\\pi/180 = ${round(w2, 3)}$ rad/s`, `$\\omega^2 r = ${round(w2 * w2, 3)} \\times ${d / 100} = ${round(w2 * w2 * d / 100, 3)}$ m/s², or ${round(a, 3)} $g$`, `It goes as the square of the speed and in proportion to the radius: $${n}^2 \\times ${S} = ${n * n * S}$`], { data: { d, w, n, d2: round(d * S, 2) } });
    }]],
  ['gyro-integration', 'From counts to an angle',
    [1550, 70, (r) => {
      const [R, s] = pick(r, [[250, 131], [500, 65.5], [1000, 32.8], [2000, 16.4]]), b = nonzero(r, -9, 9) * 10, w = nonzero(r, -20, 20) * 5, T = pick(r, [0.5, 1.5, 2, 3, 4, 5, 8, 10]), raw = round(w * s + b, 0), rate = (raw - b) / s;
      return nums(`A gyroscope gives ${s} counts per °/s. Lying still it averages $${b}$ counts. During a steady turn of ${T} s it averages $${raw}$ counts. Find the true angle turned, and the error in degrees if the offset is ignored. Give 1 decimal place, with signs.`, [['Angle, degrees', rate * T, 0.06], ['Error, degrees', b / s * T, 0.06]],
        [`Remove the offset first: $(${raw} - (${b}))/${s} = ${round(rate, 2)}$ °/s`, `Times ${T} s: $${round(rate * T, 1)}^\\circ$`, `The offset alone is $${round(b / s, 3)}$ °/s, which adds up to $${round(b / s * T, 1)}^\\circ$, and keeps growing with time`], { data: { s, b, raw, T } });
    }],
    [1800, 105, (r) => {
      const fs = pick(r, [50, 100, 200]), w = list(r, 5, -9, 12).map((v) => v * 10), b = pick(r, [2, 4, 5, 10, -2, -4, -5]), v = w.map((x) => x + b), tr = sum(w.slice(1).map((x, i) => (x + w[i]) / 2)) / fs, N = 60 * int(r, 1, 9); if (!tr || new Set(w).size < 4) return null;
      return nums(`A gyro sampled at ${fs} Hz reads $${seq(v)}$ °/s. Its true constant bias is $${b}$ °/s. Correct the readings and integrate with the trapezium rule over the 4 intervals. What is the angle, to 3 decimal places? If a leftover bias of 0.02 °/s is missed, what angle error has built up after ${N} s?`, [['Angle, degrees', tr, 0.0011], ['Error, degrees', 0.02 * N]],
        [`Corrected: $${seq(w)}$`, `Trapezium rule: half weight at the two ends, $${w[0] / 2} + (${plus(w.slice(1, 4))}) + (${w[4] / 2}) = ${round(tr * fs, 3)}$`, `Divide by ${fs}: $${round(tr, 3)}^\\circ$`, `$0.02 \\times ${N} = ${round(0.02 * N, 2)}^\\circ$: a tiny bias grows in proportion to time`], { data: { fs, v, b, N } });
    }]]);

ch(35, 'Calibration and sensor models',
  ['scale-offset', 'Fitting scale and offset',
    [1400, 55, (r) => {
      const b = nonzero(r, -9, 9) / 100, s = round(1 + nonzero(r, -9, 9) / 100, 2), up = round(s + b, 2), dn = round(b - s, 2), a = int(r, -19, 19) / 20, y = round(s * a + b, 4); if (!a) return null;
      return nums(`One accelerometer axis is modelled as reading $= s \\times$ true $+\\ b$. Pointing up it reads $${up}g$, pointing down $${dn}g$, where the true values are $\\pm 1g$. Find $s$ and $b$, then correct a reading of $${y}g$.`, [['$s$', s], ['$b$, $g$', b], ['Corrected, $g$', a, 0.0011]],
        [`Adding cancels $s$: $b = \\frac{${up} + (${dn})}{2} = ${b}$`, `Subtracting cancels $b$: $s = \\frac{${up} - (${dn})}{2} = ${s}$`, `$\\frac{${y} - (${b})}{${s}} = ${a}$. Subtract first, then divide`]);
    }],
    [1700, 95, (r) => {
      const t = sample(r, [-3, -2, -1, 0, 1, 2, 3, 4, 5, 6], 4).sort((a, b) => a - b); if (sum(t) % 4) return null; const m = sum(t) / 4, y = t.map((v) => 2 * v + int(r, -3, 6)), my = sum(y) / 4, den = sum(t.map((v) => (v - m) ** 2)), s = sum(t.map((v, i) => (v - m) * (y[i] - my))) / den, b = my - s * m; if (!Number.isInteger(round(s * 100, 6))) return null;
      return nums(`A sensor was tested at true values $t = ${seq(t)}$ and read $y = ${seq(y)}$. Fit $y = s\\,t + b$ by least squares. Find $s$ and $b$.`, [['$s$', s], ['$b$', b]],
        [`Means: $\\bar t = ${m}$, $\\bar y = ${my}$`, `$\\sum(t - \\bar t)(y - \\bar y) = ${round(s * den, 4)}$ and $\\sum(t - \\bar t)^2 = ${den}$`, `$s = ${round(s * den, 4)}/${den} = ${round(s, 4)}$`, `The line passes through the means: $b = ${my} - ${round(s, 4)} \\times ${m < 0 ? `(${m})` : m} = ${round(b, 4)}$`]);
    }]],
  ['magnetometer-drift', 'Hard iron and drift',
    [1550, 75, (r) => {
      const [p, q, h] = pick(r, TRI), hx = nonzero(r, -30, 30), hy = nonzero(r, -30, 30), rx = pick(r, [30, 35, 40, 45, 50]), ry = pick(r, [30, 35, 40, 45, 50]), H = 40, cx1 = p / h * pick(r, [1, -1]), cy1 = q / h * pick(r, [1, -1]), mx = round(hx + rx * cx1, 1), my = round(hy + ry * cy1, 1), ang = mod(Math.atan2((my - hy) / ry, (mx - hx) / rx) / RAD, 360); if (rx === ry) return null;
      return nums(`Turned through a full circle, a magnetometer's $x$ runs from $${hx - rx}$ to $${hx + rx}$ µT and its $y$ from $${hy - ry}$ to $${hy + ry}$. Remove each axis's midpoint and divide by its half-range. For the reading $(${mx}, ${my})$ find the corrected $x$ to 2 decimal places, and the angle $\\mathrm{atan2}(y, x)$ in degrees from 0 to 360, to 1.`, [['Corrected $x$', (mx - hx) / rx, 0.011], ['Angle, degrees', ang, 0.25]],
        [`Midpoints: $(${hx}, ${hy})$. Half-ranges: ${rx} and ${ry}`, `$x = (${mx} - (${hx}))/${rx} = ${round((mx - hx) / rx, 3)}$, $y = (${my} - (${hy}))/${ry} = ${round((my - hy) / ry, 3)}$`, `Both signs matter for the angle: $${round(ang, 1)}^\\circ$`], { data: { hx, hy, rx, ry, mx, my, H } });
    }],
    [1750, 95, (r) => {
      const N = int(r, 1, 15) / 10, t = pick(r, [1, 2, 4, 5, 9, 10, 16, 20, 25, 30, 36, 49, 64, 90]), B = pick(r, [1, 2, 3, 5, 6, 10, 12, 15, 20]), T = t / 60, W = N * sqrt(T), D = B * T, x = 60 * (N / B) ** 2 * 1;
      return nums(`A gyro has angle random walk ${N}°/√h and a constant leftover bias of ${B}°/h. After ${t} minutes, what is the RMS angle error from the random walk, and the error from the bias, in degrees to 3 decimal places? After how many minutes are the two equal, to 2?`, [['Random walk', W, 0.0011], ['Bias', D, 0.0011], ['Equal after, min', x, 0.011]],
        [`${t} minutes is ${round(T, 4)} h. Random walk grows as $\\sqrt{t}$: $${N}\\sqrt{${round(T, 4)}} = ${round(W, 3)}$`, `Bias grows as $t$: $${B} \\times ${round(T, 4)} = ${round(D, 3)}$`, `Equal when $${N}\\sqrt{t} = ${B}t$: $t = (${N}/${B})^2$ h $= ${round(x, 2)}$ minutes. After that the bias wins`], { data: { N, t, B } });
    }]]);

ch(36, 'Orientation estimation and sensor fusion',
  ['complementary', 'The complementary filter',
    [1450, 65, (r) => {
      const a = pick(r, [0.9, 0.95, 0.96, 0.98]), f = pick(r, [50, 100, 200]), th = int(r, -40, 40), w = 10 * nonzero(r, -20, 20), acc = th + nonzero(r, -9, 9), g = th + w / f, y = a * g + (1 - a) * acc;
      return nums(`At ${f} Hz, $\\theta \\leftarrow \\alpha(\\theta + \\omega\\Delta t) + (1-\\alpha)\\theta_a$ with $\\alpha = ${a}$. Now $\\theta = ${th}^\\circ$, the gyro reads $\\omega = ${w}$ °/s and the accelerometer gives $\\theta_a = ${acc}^\\circ$. Find the new $\\theta$ to 3 decimal places, and the time constant $\\frac{\\alpha\\Delta t}{1-\\alpha}$ to 2.`, [['New angle, degrees', y, 0.0015], ['Time constant, s', a / f / (1 - a), 0.006]],
        [`Gyro step: $${th} ${w < 0 ? '-' : '+'} ${abs(w)}/${f} = ${round(g, 4)}^\\circ$`, `Blend: $${a} \\times ${round(g, 4)} + ${round(1 - a, 2)} \\times ${acc} = ${round(y, 3)}^\\circ$`.replace(/\\times -(\d+(\.\d+)?)/g, '\\times (-$1)'), `$\\dfrac{${a} \\times ${1 / f}}{${round(1 - a, 2)}} = ${round(a / f / (1 - a), 3)}$ s: faster motion follows the gyro, slower the accelerometer`], { data: { a, f, th, w, acc } });
    }],
    [1800, 100, (r) => {
      const a = pick(r, [0.9, 0.95, 0.96, 0.98, 0.99]), f = pick(r, [50, 100, 200]), b = nonzero(r, -20, 20) / 10, t = a / f / (1 - a), T = pick(r, [0.5, 1, 1.5, 2]), a2 = T * f / (1 + T * f);
      return nums(`A still device runs $\\theta \\leftarrow ${a}(\\theta + \\omega\\Delta t) + ${round(1 - a, 2)}\\,\\theta_a$ at ${f} Hz. The accelerometer angle $\\theta_a$ is exact, but the gyro has a bias of $${b}$ °/s. What error does $\\theta$ settle at? Which $\\alpha$ in place of ${a} makes $\\frac{\\alpha\\Delta t}{1-\\alpha}$ equal ${T} s? Give 4 decimal places.`, [['Error, degrees', b * t, 0.0002], ['$\\alpha$', a2, 0.0002]],
        [`In the steady state the error $e$ repeats itself: $e = ${a}(e + ${b < 0 ? `(${b})` : b}/${f})$`, `$e = \\dfrac{${a}}{${round(1 - a, 2)}} \\times \\dfrac{${b}}{${f}} = ${round(b * t, 4)}^\\circ$, the bias times the time constant`, `$\\alpha = \\dfrac{\\tau}{\\tau + \\Delta t} = \\dfrac{${T}}{${T} + ${1 / f}} = ${round(a2, 4)}$`], { data: { a, f, b, T } });
    }]],
  ['kalman', 'One-dimensional Kalman steps',
    [1550, 80, (r) => {
      const x = int(r, -10, 30), P = int(r, 1, 9), Q = int(r, 1, 6), R = int(r, 1, 20), z = x + nonzero(r, -9, 9), Pm = P + Q, K = Pm / (Pm + R), y = x + K * (z - x); if (!Number.isInteger(round(K * 1000, 7))) return null;
      return nums(`A scalar Kalman filter tracks a random walk, $x_n = x_{n-1} + $ noise of variance $Q = ${Q}$, measured with variance $R = ${R}$. The estimate is $${x}$ with variance $P = ${P}$, and a measurement $z = ${z}$ arrives. Find the gain $K$, the new estimate and the new variance, to 3 decimal places.`, [['$K$', K, 0.0011], ['Estimate', y, 0.0015], ['Variance', (1 - K) * Pm, 0.0015]],
        [`Predict: the estimate stays, the variance grows to $${P} + ${Q} = ${Pm}$`, `$K = \\dfrac{${Pm}}{${Pm} + ${R}} = ${round(K, 4)}$`, `Estimate $${x} + ${round(K, 4)} \\times (${z - x}) = ${round(y, 3)}$`, `Variance $(1 - ${round(K, 4)}) \\times ${Pm} = ${round((1 - K) * Pm, 3)}$`], { data: { x, P, Q, R, z } });
    }],
    [1950, 130, (r) => {
      const R = int(r, 2, 400), P = int(r, 1, R - 1), Q = P * P / (R - P); if (!Number.isInteger(round(Q * 100, 7)) || P / R > 0.95) return null; const K = P / R, Pm = P + Q;
      return nums(`A scalar Kalman filter for $x_n = x_{n-1} + $ noise uses $Q = ${round(Q, 2)}$ and $R = ${R}$. After many steps its variance after each measurement stops changing. Find that variance $P$ and the steady gain $K$, the gain to 3 decimal places.`, [['$P$', P], ['$K$', K, 0.0011]],
        [`One step gives $P = \\dfrac{(P + Q)R}{P + Q + R}$. Setting it equal to itself: $P^2 + QP - QR = 0$`, `$P = \\frac12\\left(-${round(Q, 2)} + \\sqrt{${round(Q, 2)}^2 + 4 \\times ${round(Q * R, 2)}}\\right) = ${P}$`, `$K = \\dfrac{P + Q}{P + Q + R} = \\dfrac{${round(Pm, 2)}}{${round(Pm + R, 2)}} = ${round(K, 3)}$, which is also $P/R$`, 'From then on it is a fixed smoother, whatever the starting guess'], { data: { Q: round(Q, 2), R } });
    }]],
  ['quaternions', 'Quaternion rotations',
    [1650, 90, (r) => {
      const p = list(r, 4, -3, 4), q = list(r, 4, -3, 4), m = [p[0] * q[0] - p[1] * q[1] - p[2] * q[2] - p[3] * q[3], p[0] * q[1] + p[1] * q[0] + p[2] * q[3] - p[3] * q[2], p[0] * q[2] - p[1] * q[3] + p[2] * q[0] + p[3] * q[1], p[0] * q[3] + p[1] * q[2] - p[2] * q[1] + p[3] * q[0]]; if (p.concat(q).filter((v) => !v).length > 1) return null; const w = (v) => terms([[v[0], ''], [v[1], '\\mathbf{i}'], [v[2], '\\mathbf{j}'], [v[3], '\\mathbf{k}']]);
      return nums(`With $\\mathbf{ij} = \\mathbf{k}$, $\\mathbf{jk} = \\mathbf{i}$, $\\mathbf{ki} = \\mathbf{j}$, multiply the quaternions $p = ${w(p)}$ and $q = ${w(q)}$ in the order $pq$. Give the scalar part, the $\\mathbf{i}$ part and the $\\mathbf{k}$ part.`, [['Scalar', m[0]], ['$\\mathbf{i}$', m[1]], ['$\\mathbf{k}$', m[3]]],
        ['With $p = (a, \\mathbf{u})$ and $q = (b, \\mathbf{v})$: $pq = (ab - \\mathbf{u}\\cdot\\mathbf{v},\\; a\\mathbf{v} + b\\mathbf{u} + \\mathbf{u}\\times\\mathbf{v})$', `Scalar: $${plus([p[0] * q[0], -p[1] * q[1], -p[2] * q[2], -p[3] * q[3]])} = ${m[0]}$`, `$\\mathbf{i}$: $${plus([p[0] * q[1], p[1] * q[0], p[2] * q[3], -p[3] * q[2]])} = ${m[1]}$`, `$\\mathbf{k}$: $${plus([p[0] * q[3], p[1] * q[2], -p[2] * q[1], p[3] * q[0]])} = ${m[3]}$`]);
    }],
    [1900, 130, (r) => {
      const ax = int(r, 0, 2), t = pick(r, [90, -90, 180]), s2 = pick(r, [1, -1]), s1 = pick(r, [1, -1]), s3 = pick(r, [1, -1]), v = [nonzero(r, -6, 6), nonzero(r, -6, 6), nonzero(r, -6, 6)], n = [s1, s2, s3], h = 0.5, d = dot(n, v), cr = [n[1] * v[2] - n[2] * v[1], n[2] * v[0] - n[0] * v[2], n[0] * v[1] - n[1] * v[0]], a120 = v.map((c, i) => -h * c + h * cr[i] + h * d * n[i]);
      const rot = (u) => { const c = Math.round(cos(t * RAD)), s = Math.round(sin(t * RAD)), [i, j] = [[1, 2], [2, 0], [0, 1]][ax], o = [...u]; o[i] = c * u[i] - s * u[j]; o[j] = s * u[i] + c * u[j]; return o; }, out = rot(a120), N = 'xyz'[ax];
      return nums(`A vector $v = ${seq(v)}$ is rotated by the unit quaternion $q = \\frac12(${terms([[1, ''], [n[0], '\\mathbf{i}'], [n[1], '\\mathbf{j}'], [n[2], '\\mathbf{k}']])})$, meaning $v \\to qvq^{-1}$. It is then turned by $${t}^\\circ$ about the fixed $${N}$ axis, where positive is anticlockwise seen from the axis's positive end. Where does it end up?`, [['$x$', out[0]], ['$y$', out[1]], ['$z$', out[2]]],
        [`$\\cos\\frac\\alpha2 = \\frac12$, so $\\alpha = 120^\\circ$ about the axis $${seq(n)}$, a diagonal of a cube`, `A $120^\\circ$ turn about a cube's diagonal swaps the axes round. $v' = -\\frac12v + \\frac12\\,n\\times v + \\frac12(n\\cdot v)\\,n = ${seq(a120)}$`, `Then $${t}^\\circ$ about $${N}$ gives $${seq(out)}$`], { data: { n, v, t, ax } });
    }]]);

ch(37, 'Sensing the hand from the wrist',
  ['emg-amplitude', 'EMG amplitude features',
    [1400, 60, (r) => {
      const x = list(r, 6, -12, 12), t = int(r, 1, 4), zc = sum(x.slice(1).map((v, i) => (v * x[i] < 0 && abs(v - x[i]) >= t ? 1 : 0))), wl = sum(x.slice(1).map((v, i) => abs(v - x[i]))); if (x.includes(0)) return null;
      return nums(`An EMG window reads $${seq(x)}$ µV. Find its mean absolute value, its waveform length (the sum of the absolute steps between neighbours), and its RMS. Give 2 decimal places.`, [['MAV, µV', sum(x.map(abs)) / 6, 0.011], ['Waveform length, µV', wl], ['RMS, µV', sqrt(en(x) / 6), 0.011]],
        [`MAV: $${sum(x.map(abs))}/6 = ${round(sum(x.map(abs)) / 6, 2)}$`, `Steps: ${x.slice(1).map((v, i) => abs(v - x[i])).join(', ')}, total ${wl}`, `RMS: $\\sqrt{${en(x)}/6} = ${round(sqrt(en(x) / 6), 2)}$, never below the MAV`], { data: { zc } });
    }],
    [1600, 85, (r) => {
      const n = pick(r, [4, 9, 16, 25, 36, 49, 64, 100]), u = pick(r, [2, 3, 5, 6, 8, 10, 12, 15, 20]), k = pick(r, [2, 3, 1.5]), fs = pick(r, [500, 1000, 2000]), w = pick(r, [100, 150, 200, 250, 300]), h = pick(r, [25, 40, 50]), T = pick(r, [2, 3, 5, 10]), N = fs * w / 1000, H = fs * h / 1000, F = floor((fs * T - N) / H) + 1, q = sqrt(n); if (n * k * k % 1) return null;
      return nums(`${n} independent groups of muscle fibres each give a surface signal of ${u} µV RMS. What is the RMS of their sum? What is it when a stronger grip makes ${round(k * k, 2)} times as many fire, each as strongly? And how many complete ${w} ms windows, one starting every ${h} ms, fit into ${T} s sampled at ${fs} Hz?`,[['RMS of the sum, µV', q * u], ['Stronger grip, µV', q * u * k], ['Windows', F]],
        [`Independent signals add in power: $\\sqrt{${n}} \\times ${u} = ${q * u}$ µV, not ${n * u}`, `${round(k * k, 2)} times as many gives $\\sqrt{${round(k * k, 2)}} = ${k}$ times the RMS: ${round(q * u * k, 3)} µV`, `A window is ${N} samples and the step ${H}: $\\lfloor(${fs * T} - ${N})/${H}\\rfloor + 1 = ${F}$`], { data: { n, u, m: k * k, w, h, T, fs } });
    }]],
  ['emg-spectrum', 'Median frequency and fatigue',
    [1550, 75, (r) => {
      const d = pick(r, [10, 20, 25, 40, 50]), P = list(r, 6, 1, 9), S = sum(P); let a = 0, i = 0; while (2 * (a + P[i]) < S) a += P[i++]; if (2 * (a + P[i]) === S || !a) return null; const med = d * (i + (S / 2 - a) / P[i]), mean = sum(P.map((p, j) => p * (j + 0.5) * d)) / S;
      return nums('An EMG power spectrum is flat inside each band below. Find the median frequency, which splits the total power in half (use a straight line inside the band), and the mean frequency, using the middle of each band. Give 1 decimal place.', [['Median, Hz', med, 0.11], ['Mean, Hz', mean, 0.11]],
        [`Total ${S}, so the median is where the running total reaches ${S / 2}`, `Up to ${d * i} Hz there is ${a}. The next band holds ${P[i]}: $${d * i} + ${d} \\times \\frac{${S / 2} - ${a}}{${P[i]}} = ${round(med, 1)}$ Hz`, `Mean: $\\frac{${round(sum(P.map((p, j) => p * (j + 0.5) * d)), 2)}}{${S}} = ${round(mean, 1)}$ Hz. Fatigue pulls both down`], { show: { table: { head: ['Band, Hz', 'Power'], rows: P.map((p, j) => [`${j * d} to ${(j + 1) * d}`, p]) } } });
    }],
    [1700, 90, (r) => {
      const D = 2 * int(r, 4, 25), v = pick(r, [3, 3.5, 4, 4.5, 5, 6]), f = round(500 * v / D, 1), fs = pick(r, [1000, 2000, 4000]), v2 = round(v * (1 - 0.05 * int(r, 1, 6)), 2), lag = D / v2 * fs / 1000;
      return nums(`Two EMG electrodes sit ${D} mm apart along the fibres, and the action potential travels at ${v} m/s. Their difference is $x(t) - x(t - \\tau)$. What is the lowest nonzero frequency it cancels completely, to 1 decimal place? Fatigue slows it to ${v2} m/s. What lag in samples at ${fs} Hz then lines the two electrodes up, to 1?`, [['Cancelled, Hz', 1000 * v / D, 0.11], ['Lag, samples', lag, 0.06]],
        [`$\\tau = ${D}/${v} = ${round(D / v, 3)}$ ms`, `The difference has gain $2|\\sin(\\pi f\\tau)|$, zero again at $f = 1/\\tau = ${round(1000 * v / D, 1)}$ Hz. At half that, ${round(f, 1)} Hz, it is strongest`, `Slower: ${round(D / v2, 3)} ms, or ${round(lag, 1)} samples`], { data: { D, v, v2, fs } });
    }]]);

const dtw = (a, b) => { const D = a.map(() => []); a.forEach((x, i) => b.forEach((y, j) => { const p = [D[i - 1]?.[j], D[i]?.[j - 1], D[i - 1]?.[j - 1]].filter((v) => v !== undefined); D[i][j] = abs(x - y) + (p.length ? min(...p) : 0); })); return D; };
ch(38, 'Gesture and activity recognition',
  ['time-warping', 'Dynamic time warping',
    [1650, 100, (r) => {
      const a = list(r, 3, 0, 8), b = list(r, 4, 0, 8), D = dtw(a, b); if (new Set(a).size < 3 || new Set(b).size < 3) return null;
      return num(`Find the dynamic time warping distance between $a = ${seq(a)}$ and $b = ${seq(b)}$. Each cell costs $|a_i - b_j|$, and a path from the first pair to the last may step right, down or diagonally.`, D[2][3],
        ['Fill in $D[i,j] = |a_i - b_j| + \\min(\\text{left}, \\text{above}, \\text{diagonal})$', ...D.map((q, i) => `Row for $a = ${a[i]}$: ${q.join(', ')}`), `The last cell is ${D[2][3]}`]);
    }],
    [1900, 150, (r) => {
      const t = list(r, 4, 0, 9), b = list(r, 4, 0, 9), a = list(r, 4, 0, 9), D = dtw(a, t), E = dtw(b, t), e = (x) => sum(x.map((v, i) => abs(v - t[i]))); if ((D[3][3] - E[3][3]) * (e(a) - e(b)) >= 0) return null;
      return nums(`A recording $t = ${seq(t)}$ is compared with templates $A = ${seq(a)}$ and $B = ${seq(b)}$. The sum of $|\\text{difference}|$, sample by sample, and dynamic time warping with the same costs disagree about which is nearer. Find the DTW distance from $t$ to each.`, [['To $A$', D[3][3]], ['To $B$', E[3][3]]],
        [`Sample by sample: ${e(a)} to $A$ and ${e(b)} to $B$`, `DTW table rows for $A$ against $t$: ${D.map((q) => q.join(' ')).join(' | ')}`, `For $B$: ${E.map((q) => q.join(' ')).join(' | ')}`, `DTW picks $${D[3][3] < E[3][3] ? 'A' : 'B'}$: it lets one sample match several, so a change of speed costs little`]);
    }]],
  ['detector-scores', 'Precision, recall and rare gestures',
    [1450, 60, (r) => {
      const tp = 2 * int(r, 5, 60), fn = int(r, 1, 30), fp = int(r, 1, 40), tn = 10 * int(r, 10, 90);
      return nums(`A gesture detector saw ${tp + fn} real gestures and caught ${tp} of them. It also fired ${fp} times during ${tn + fp} windows with no gesture. Find its precision, recall and F1 score, to 3 decimal places.`, [['Precision', tp / (tp + fp), 0.0011], ['Recall', tp / (tp + fn), 0.0011], ['F1', 2 * tp / (2 * tp + fp + fn), 0.0011]],
        [`Precision: ${tp} of ${tp + fp} alarms were right, ${round(tp / (tp + fp), 3)}`, `Recall: ${tp} of ${tp + fn} gestures were caught, ${round(tp / (tp + fn), 3)}`, `F1 is their harmonic mean, $\\dfrac{2 \\times ${tp}}{2 \\times ${tp} + ${fp} + ${fn}} = ${round(2 * tp / (2 * tp + fp + fn), 3)}$. The ${tn} quiet windows play no part`], { data: { tp, fn, fp } });
    }],
    [1700, 85, (r) => {
      const h = pick(r, [30, 60, 120]), n = pick(r, [2, 4, 5, 8, 10]), w = pick(r, [1, 2, 3, 4, 5, 8, 10]), rec = pick(r, [0.8, 0.85, 0.9, 0.95, 0.98]), sp = pick(r, [0.98, 0.99, 0.995, 0.998, 0.999]), tot = h * 60 * w, tp = n * h / 60 * rec, fa = (tot - n * h / 60) * (1 - sp);
      if (!Number.isInteger(n * h / 60)) return null;
      return nums(`A wristband classifies ${w} window${w > 1 ? 's' : ''} a second. The wearer makes ${n} deliberate gestures an hour, one window each. The classifier catches ${round(rec * 100, 1)}% of gestures and correctly ignores ${round(sp * 100, 1)}% of all other windows. How many false alarms are expected in ${h} minutes? What fraction of its alarms are real, to 3 decimal places?`, [['False alarms', fa, max(0.06, fa * 0.002)], ['Fraction real', tp / (tp + fa), 0.0006]],
        [`${h} minutes hold ${say(tot)} windows, of which ${n * h / 60} are gestures`, `False alarms: ${say(tot - n * h / 60)} × ${round(1 - sp, 4)} = ${round(fa, 2)}`, `Real alarms: ${n * h / 60} × ${rec} = ${round(tp, 2)}`, `${round(tp, 2)} ÷ ${round(tp + fa, 2)} = ${round(tp / (tp + fa), 3)}. When the event is rare, a tiny error rate still swamps it`], { data: { h, n, w, rec, sp } });
    }]]);

const sig = (z) => 1 / (1 + Math.exp(-z));
ch(39, 'Machine learning on signals',
  ['logistic', 'Logistic regression',
    [1500, 65, (r) => {
      const [p, q, h] = pick(r, TRI), w = [p * pick(r, [1, -1]), q * pick(r, [1, -1])], x = [int(r, -4, 4) / 2, int(r, -4, 4) / 2], b = nonzero(r, -9, 9), z = dot(w, x) + b; if (!z || abs(z) > 5 || !x[0] || !x[1]) return null;
      return nums(`A classifier uses $z = ${terms([[w[0], 'x_1'], [w[1], 'x_2'], [b, '']])}$ and $\\hat p = 1/(1 + e^{-z})$. For $x = ${seq(x)}$, find $\\hat p$ to 3 decimal places, and the distance from $x$ to the line $\\hat p = \\frac12$, to 3.`, [['$\\hat p$', sig(z), 0.0015], ['Distance', abs(z) / h, 0.0011]],
        [`$z = ${prods(w, x)} ${b < 0 ? '-' : '+'} ${abs(b)} = ${z}$`, `$\\hat p = 1/(1 + e^{${-z}}) = ${round(sig(z), 3)}$`, `The boundary is $z = 0$, at distance $|z|/\\lVert w\\rVert = ${abs(z)}/${h} = ${round(abs(z) / h, 3)}$`]);
    }],
    [1750, 95, (r) => {
      const w = [nonzero(r, -2, 2), nonzero(r, -2, 2)], x = [nonzero(r, -4, 4), nonzero(r, -4, 4)], b = -dot(w, x), y = pick(r, [0, 1]), eta = pick(r, [0.1, 0.2, 0.4, 0.5, 1, 2]), g = 0.5 - y, nw = w.map((v, i) => v - eta * g * x[i]), nb = b - eta * g, z = dot(nw, x) + nb; if (abs(b) > 9) return null;
      return nums(`A logistic classifier $\\hat p = \\sigma(w\\cdot x + b)$ has $w = ${seq(w)}$, $b = ${b}$. It sees $x = ${seq(x)}$ with true label ${y}. Take one gradient step on the cross-entropy loss, with learning rate ${eta}. Find the new first weight, the new $b$, and the new value of $w\\cdot x + b$ for the same $x$.`, [['New $w_1$', nw[0]], ['New $b$', nb], ['New $w\\cdot x + b$', z]],
        [`$w\\cdot x + b = 0$, so $\\hat p = \\frac12$`, `The gradient is $(\\hat p - y)x = ${g}\\,x$ for $w$ and $${g}$ for $b$`, `$w_1 = ${w[0]} - ${eta} \\times ${g < 0 ? `(${g})` : g} \\times ${x[0] < 0 ? `(${x[0]})` : x[0]} = ${round(nw[0], 4)}$ and $b = ${round(nb, 4)}$`, `The new score is $${round(z, 4)}$: it moved by $${eta} \\times 0.5 \\times (\\lVert x\\rVert^2 + 1)$ towards the label`], { data: { w, b, x, y, eta } });
    }]],
  ['confusion', 'Reading a confusion matrix',
    [1450, 65, (r) => {
      const M = [0, 1, 2].map((i) => [0, 1, 2].map((j) => (i === j ? int(r, 10, 60) : int(r, 0, 15)))), c = int(r, 0, 2), col = sum(M.map((q) => q[c])), row = sum(M[c]), all = sum(flat(M)), tr = M[0][0] + M[1][1] + M[2][2];
      return nums(`Rows are the true gesture and columns the predicted one. Find the overall accuracy, and the precision and recall for ${['fist', 'pinch', 'wave'][c]}. Give 3 decimal places.`, [['Accuracy', tr / all, 0.0011], ['Precision', M[c][c] / col, 0.0011], ['Recall', M[c][c] / row, 0.0011]],
        [`Accuracy: the diagonal over everything, ${tr}/${all} = ${round(tr / all, 3)}`, `Precision divides by the predicted column: ${M[c][c]}/${col} = ${round(M[c][c] / col, 3)}`, `Recall divides by the true row: ${M[c][c]}/${row} = ${round(M[c][c] / row, 3)}`], { show: { table: { head: ['', 'fist', 'pinch', 'wave'], rows: M.map((q, i) => [['fist', 'pinch', 'wave'][i], ...q]) } }, data: { c } });
    }],
    [1700, 90, (r) => {
      const n = pick(r, [4, 5, 6, 8, 10, 12]), t = pick(r, [20, 30, 40, 50, 60]), g = pick(r, [3, 4, 5, 6]), fs = pick(r, [100, 200, 500]), c = pick(r, [3, 4, 6, 8]), T = pick(r, [0.5, 1, 2]), k = pick(r, [5, 7, 9]), f = pick(r, [16, 32]), len = fs * T - k + 1, d = f * g + g, cv = (k * c + 1) * f;
      return nums(`${n} people each make ${g} gestures ${t} times. A network takes ${fs * T} samples of ${c} channels: ${f} filters of length ${k}, no padding, then an average over time, then a dense layer to ${g} classes. Filters and classes have biases. Find its number of weights, each filter's output length, and the training examples if one person is held out.`, [['Weights', cv + d], ['Output length', len], ['Training examples', (n - 1) * g * t]],
        [`Convolution: $(${k} \\times ${c} + 1) \\times ${f} = ${cv}$`, `Dense: averaging leaves ${f} numbers, so $(${f} + 1) \\times ${g} = ${d}$. Total ${cv + d}`, `${fs * T} samples and length ${k} give ${fs * T} − ${k} + 1 = ${len} outputs`, `Leave out everything from one person: ${n - 1} × ${g} × ${t} = ${(n - 1) * g * t}. Splitting at random would let a person appear on both sides`], { data: { n, t, g, fs, c, T, k, f } });
    }]]);

ch(40, 'Embedded signal processing',
  ['q15', 'Fixed-point arithmetic',
    [1500, 65, (r) => {
      const a = nonzero(r, -31, 31) / 32, A = a * 32768, B = 100 * nonzero(r, -320, 320), P = A * B, q = P >> 15; if (P % 32768 === 0 || abs(q) < 50) return null;
      return nums(`In Q15 a 16-bit integer $X$ stands for the fraction $X/2^{15}$. The fraction $a = ${a}$ is multiplied by the number stored as $B = ${B}$: multiply the two integers into 32 bits, then shift right by 15, which rounds down. What integer stores $a$, what integer results, and what fraction does the result stand for, to 4 decimal places?`, [['$a$ as an integer', A], ['Result', q], ['As a fraction', q / 32768, 0.00011]],
        [`$A = ${a} \\times 32768 = ${A}$`, `$AB = ${big(P)}$. The product carries $2^{30}$, so one factor of $2^{15}$ must go`, `$${big(P)} \\div 32768 = ${round(P / 32768, 3)}$, which rounds down to $${q}$${q < 0 ? ', away from zero' : ''}`, `$${q}/32768 = ${round(q / 32768, 4)}$`]);
    }],
    [1700, 90, (r) => {
      const v = int(r, 0x8000, 0xffff), g = int(r, 1, 3), s = v - 65536, w = max(-32768, min(32767, s * 2 ** g)), wrap = ((s * 2 ** g + 32768) % 65536 + 65536) % 65536 - 32768; if (w === wrap && r() < 0.96) return null;
      return nums(`A Q15 register holds the two's complement bits 0x${v.toString(16).toUpperCase()}. What fraction is that, to 4 decimal places? It is then shifted left by ${g} bit${g > 1 ? 's' : ''}. What 16-bit integer results with saturation, and what results if it simply wraps?`, [['Fraction', s / 32768, 0.00011], ['Saturated', w], ['Wrapped', wrap]],
        [`0x${v.toString(16).toUpperCase()} = ${say(v)}. The top bit is set, so subtract 65,536: $${big(s)}$`, `$${big(s)}/32768 = ${round(s / 32768, 4)}$`, `Times ${2 ** g} is $${big(s * 2 ** g)}$; 16 bits hold $-32768$ to $32767$, so saturation gives $${w}$`, `Wrapping keeps the low 16 bits, which ${wrap === w ? 'here gives the same' : `reads as $${wrap}$`}`], { data: { v, g } });
    }]],
  ['timing-budget', 'Timers and the time you have',
    [1450, 65, (r) => {
      const [p, fs] = [pick(r, [8, 64, 256]), 10 * int(r, 5, 200)], F = pick(r, [8, 12, 16, 20]), n = Math.round(F * 1e6 / p / fs) - 1, act = F * 1e6 / p / (n + 1); if (n < 10 || n > 65535 || abs((F * 1e6 / p / fs) % 1 - 0.5) < 0.02) return null;
      return nums(`A ${F} MHz microcontroller's timer counts at the clock divided by ${p}, and interrupts every (compare value + 1) counts. Which whole compare value comes closest to ${say(fs)} Hz? What rate does it really give, to 2 decimal places?`, [['Compare value', n], ['Actual rate, Hz', act, 0.011]],
        [`The timer ticks at ${say(round(F * 1e6 / p, 1))} Hz`, `${round(F * 1e6 / p, 1)} ÷ ${fs} = ${round(F * 1e6 / p / fs, 3)} counts, so use ${n + 1} counts: compare value ${n}`, `Actual rate ${round(F * 1e6 / p, 1)} ÷ ${n + 1} = ${round(act, 2)} Hz`], { data: { F, p, fs } });
    }],
    [1650, 80, (r) => {
      const F = pick(r, [16, 20, 48, 64, 80, 120, 168]), fs = pick(r, [500, 1000, 2000, 4000, 8000, 16000]), o = 10 * int(r, 5, 60), k = int(r, 2, 20), ch2 = int(r, 1, 8), pct = pick(r, [50, 60, 70, 80, 75]), per = F * 1e6 / fs, mx = floor((per * pct / 100 - o) / (k * ch2) + 1e-9), t = int(r, 8, 90); if (mx < 8 || mx > 5000) return null; const load = (o + t * k * ch2) / per * 100; if (load > 100) return null;
      return nums(`At each sample a ${F} MHz processor filters ${ch2} channel${ch2 > 1 ? 's' : ''} sampled at ${say(fs)} Hz with an FIR. Each tap costs ${k} cycles per channel, and each sample ${o} cycles of overhead in all. What percentage of the time does a ${t}-tap filter use, to 1 decimal place? What is the longest filter that keeps the load at ${pct}% or below?`, [['Load, %', load, 0.06], ['Most taps', mx]],
        [`There are ${say(per)} cycles between samples`, `$(${o} + ${t} \\times ${k} \\times ${ch2})/${per} = ${round(load, 1)}\\%$`, `${pct}% is ${say(per * pct / 100)} cycles. Take off ${o} and divide by ${k * ch2}: ${round((per * pct / 100 - o) / (k * ch2), 2)}, so ${mx} taps`], { data: { F, fs, o, k, c: ch2, pct, t } });
    }]]);

ch(41, 'Capstone',
  ['latency', 'End-to-end latency',
    [1500, 75, (r) => {
      const fs = pick(r, [200, 250, 500, 1000, 2000]), w = pick(r, [100, 120, 150, 160, 200, 240]), h = pick(r, [10, 20, 40, 50]), t = 2 * int(r, 5, 60) + 1, c = int(r, 1, 15), v = pick(r, [3, 5, 7]), g = (t - 1) / 2 / fs * 1000, d = (v - 1) / 2 * h, tot = w / 2 + g + c + d;
      return nums(`A gesture band at ${fs} Hz uses a symmetric ${t}-tap filter, a ${w} ms window that counts as half its length of delay, ${c} ms of computing, and a majority vote over ${v} decisions, one every ${h} ms, that lags by its middle. Find the filter's delay and the whole latency, in ms.`, [['Filter, ms', g], ['Total, ms', tot]],
        [`Filter: $(${t} - 1)/2 = ${(t - 1) / 2}$ samples = ${g} ms`, `Window ${w / 2} ms, computing ${c} ms`, `Vote: $(${v} - 1)/2 = ${(v - 1) / 2}$ decisions of ${h} ms = ${d} ms`, `Total ${round(tot, 3)} ms. The waiting is mostly by design, not computing`], { data: { fs, w, h, t, c, v } });
    }],
    [1700, 85, (r) => {
      const h = pick(r, [10, 15, 20, 25, 30, 40, 50]), w = pick(r, [80, 100, 120, 150, 160, 200]), c = int(r, 2, 20), lim = pick(r, [200, 250, 300, 350, 400]), e = pick(r, [0.1, 0.2, 0.05, 0.02]), k = floor((lim - w - c) / h) + 1; if (k < 2 || k > 6 || (lim - w - c) % h === 0) return null;
      return nums(`A gesture starts just as a ${w} ms window opens. A window closes every ${h} ms, and its decision comes ${c} ms later. An action needs $k$ matching decisions in a row, within ${lim} ms of the start. Find the largest $k$. If errors are independent with chance ${e}, how many times rarer are $k$ in a row than one?`, [['$k$', k], ['Times rarer', (1 / e) ** (k - 1), 1e-3]],
        [`The $k$-th decision comes at $${w} + (k - 1) \\times ${h} + ${c}$ ms`, `$${w + c} + ${h}(k - 1) \\le ${lim}$ gives $k - 1 \\le ${round((lim - w - c) / h, 2)}$, so $k = ${k}$`, `A run of ${k} errors has chance $${e}^{${k}}$, so it is $${round(1 / e)}^{${k - 1}} = ${big(round((1 / e) ** (k - 1)))}$ times rarer. Real errors come in clumps, so the true gain is smaller`], { data: { h, w, c, lim, e } });
    }]],
  ['template-match', 'Matching templates',
    [1700, 95, (r) => {
      const b = list(r, 3, 1, 9), pk2 = b.map((v) => v + 10 * int(r, 1, 4)), u = [0, 1, 2].map(() => int(r, 0, 10)), x = b.map((v, i) => v + u[i] * (pk2[i] - v) / 10), A = [0, 1, 2].map(() => int(r, 0, 10)), B = [0, 1, 2].map(() => int(r, 0, 10)), d = (t) => sum(t.map((v, i) => (v - u[i]) ** 2)) / 100, raw = (t) => sum(t.map((v, i) => (b[i] + v / 10 * (pk2[i] - b[i]) - x[i]) ** 2)); if (d(A) === d(B) || new Set(pk2.map((v, i) => v - b[i])).size < 2 || !raw) return null;
      return nums(`Three muscle channels rest at $${seq(b)}$ µV and reach $${seq(pk2)}$ at full effort. Scale each channel so rest is 0 and full effort is 1. The reading is $${seq(x)}$. In scaled units, find its squared distance to the templates $A = ${seq(A.map((v) => v / 10))}$ and $B = ${seq(B.map((v) => v / 10))}$.`, [['To $A$', d(A)], ['To $B$', d(B)]],
        [`Scaled reading: subtract the rest level, divide by $${seq(pk2.map((v, i) => v - b[i]))}$: $${seq(u.map((v) => v / 10))}$`, `To $A$: ${A.map((v, i) => round(((v - u[i]) / 10) ** 2, 2)).join(' + ')} = ${round(d(A), 2)}`, `To $B$: ${B.map((v, i) => round(((v - u[i]) / 10) ** 2, 2)).join(' + ')} = ${round(d(B), 2)}`, `The nearest template is $${d(A) < d(B) ? 'A' : 'B'}$`]);
    }],
    [1850, 120, (r) => {
      const x = list(r, 3, 0, 9), a = list(r, 3, 0, 9), b = list(r, 3, 0, 9), c = (u) => dot(x, u) / sqrt(en(x) * en(u)), d = (u) => sum(u.map((v, i) => (v - x[i]) ** 2)); if (en(x) < 9 || en(a) < 9 || en(b) < 9 || (c(a) - c(b)) * (d(b) - d(a)) >= 0 || abs(c(a) - c(b)) < 0.03 || [x, a, b].some((v) => v.filter((q) => !q).length > 1)) return null;
      return nums(`A muscle pattern $x = ${seq(x)}$ is compared with templates $A = ${seq(a)}$ and $B = ${seq(b)}$. Straight-line distance and cosine similarity disagree about the best match. Find the cosine similarity with each, to 3 decimal places.`, [['With $A$', c(a), 0.0011], ['With $B$', c(b), 0.0011]],
        [`$A$: $\\dfrac{${dot(x, a)}}{\\sqrt{${en(x)} \\times ${en(a)}}} = ${round(c(a), 3)}$`, `$B$: $\\dfrac{${dot(x, b)}}{\\sqrt{${en(x)} \\times ${en(b)}}} = ${round(c(b), 3)}$`, `Squared distances: ${d(a)} to $A$ and ${d(b)} to $B$`, `Cosine picks $${c(a) > c(b) ? 'A' : 'B'}$ because it compares the pattern and ignores how hard the hand is squeezing`]);
    }]]);

ch(42, 'Appendix: complex numbers, linear algebra, calculus',
  ['complex-arithmetic', 'Complex arithmetic',
    [1350, 50, (r) => {
      const d = [nonzero(r, -5, 5), nonzero(r, -5, 5)], q = [int(r, -6, 6), nonzero(r, -6, 6)], n = mul(d, q), m = en(d); if (m < 5) return null;
      return nums(`Write $\\dfrac{${cx(...n)}}{${cx(...d)}}$ as $a + jb$.`, [['$a$', q[0]], ['$b$', q[1]]],
        [`Multiply top and bottom by the conjugate $${cx(...bar(d))}$`, `The bottom becomes $${d[0] ** 2} + ${d[1] ** 2} = ${m}$ and the top $${cx(...mul(n, bar(d)))}$`, `$${cx(...q)}$`]);
    }],
    [1700, 85, (r) => {
      const s = [pick(r, [1, -1]), pick(r, [1, -1])], n = int(r, 4, 11), z = [nonzero(r, -5, 5), nonzero(r, -5, 5)]; let p = [1, 0]; for (let i = 0; i < n; i++) p = mul(p, s); const o = mul(p, z), th = Math.round(Math.atan2(s[1], s[0]) / RAD);
      return nums(`Compute $(${cx(...s)})^{${n}}\\,(${cx(...z)})$.`, [['Real part', o[0]], ['Imaginary part', o[1]]],
        [`$${cx(...s)} = \\sqrt2\\,e^{j\\theta}$ with $\\theta = ${th}^\\circ$`, `The power has size $2^{${n}/2}$ and angle $${n * th}^\\circ$, the same as $${mod(n * th, 360)}^\\circ$: $${cx(...p)}$`, `$(${cx(...p)})(${cx(...z)}) = ${cx(...o)}$`]);
    }]],
  ['delta-rules', 'Working with the impulse',
    [1600, 80, (r) => {
      const a = pick(r, [2, -2, 4, -4, 5, -5, -1]), t = nonzero(r, -4, 4), b = -a * t, c = [nonzero(r, -4, 4), int(r, -5, 5), int(r, -6, 6)], v = c[0] * t * t + c[1] * t + c[2], k = int(r, 1, 3); if (!v) return null;
      return num(`Evaluate $\\displaystyle\\int_{-\\infty}^{\\infty} ${k > 1 ? k : ''}(${terms([[c[0], 't^2'], [c[1], 't'], [c[2], '']])})\\,\\delta(${terms([[a, 't'], [b, '']])})\\,dt$.`, k * v / abs(a),
        [`$\\delta(${terms([[a, 't'], [b, '']])}) = \\delta\\left(${a}(t - ${t < 0 ? `(${t})` : t})\\right) = \\frac{1}{${abs(a)}}\\,\\delta(t - ${t < 0 ? `(${t})` : t})$, with an absolute value`, `At $t = ${t}$ the bracket is $${v}$`, `$\\dfrac{${k > 1 ? `${k} \\times ` : ''}${v < 0 && k > 1 ? `(${v})` : v}}{${abs(a)}} = ${k * v / abs(a)}$`]);
    }],
    [1800, 100, (r) => {
      const a = int(r, 1, 4), k = int(r, 2, 9), n = nonzero(r, -9, 9), b = int(r, 1, 5), re = a / (a * a + b * b), im = -b / (a * a + b * b), A = (n * re), B = n * im; if (!Number.isInteger(round(A * 1000, 7)) || !Number.isInteger(round(B * 1000, 7))) return null;
      return nums(`Evaluate $\\displaystyle\\int_{0}^{\\infty} ${n === 1 ? '' : n === -1 ? '-' : n}e^{-${a === 1 ? '' : a}t}\\,e^{-j${b === 1 ? '' : b}t}\\,dt + ${k}\\int_{-\\infty}^{\\infty}\\delta(t)\\cos t\\,dt$.`, [['Real part', A + k], ['Imaginary part', B]],
        [`The first integral is $\\dfrac{${n}}{${cx(a, b)}}$, because the exponential dies away at the top end`, `Multiply top and bottom by $${cx(a, -b)}$: $\\dfrac{${cx(n * a, -n * b)}}{${a * a + b * b}} = ${cx(round(A, 4), round(B, 4))}$`, `The impulse picks out $\\cos 0 = 1$, adding ${k}`, `$${cx(round(A + k, 4), round(B, 4))}$`], { data: { a, b, n, k } });
    }]]);

// ---------- The deeper pass. Each part lists { ch, id, name, lesson, rungs }: new skills, or more rungs for a skill above.
// A deep rung carries a fourth item, the key of its check in test/books/signals/.
for (const d of [...p1, ...p2, ...p3, ...p4, ...p5, ...p6, ...p7, ...p8, ...p9]) {
  const c = chapters.find((x) => x.n === d.ch); let s = c.skills.find((x) => x.id === d.id);
  if (!s) { s = { id: d.id, name: d.name, rungs: [] }; c.skills.push(s); }
  if (d.lesson !== undefined) s.lesson = String(d.lesson);
  s.rungs.push(...(d.rungs ?? []).map(([rating, secs, make, key]) => [rating, secs, articles(make), key])); s.rungs.sort((a, b) => a[0] - b[0]);
}
// A chapter with several lessons has no default one, so the older skills of chapters 1 to 8 name theirs.
const OWN = { 'samples-to-bytes': '1.2', 'energy-power': '1', 'discrete-period': '2', 'two-kinds-of-time': '2', 'decay-energy': '2', 'project-signal': '3', 'complex-inner': '3', 'add-phasors': '4', 'discrete-twin': '18', beats: '5', 'common-period': '5', 'complex-coefficients': '4.2', 'fourier-integral': '7.1', 'square-harmonics': '6', 'transform-pairs': '7.1', 'transform-areas': '7', 'dft-by-hand': '8', 'read-bins': '8.1' };
for (const c of chapters) for (const s of c.skills) s.lesson ??= OWN[s.id];

export default { id: 'signals', name: 'Signal processing', chapters };
