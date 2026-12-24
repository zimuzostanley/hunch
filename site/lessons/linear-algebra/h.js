// Lessons for chapters 31 to 34 added in the third pass.
import { O, V, add, ap, by, clamp, dot, during, grab, hud, len, mix, n1, n2, note, ray, rot, seeded, slider, sub, through } from './lib.js';
import { during2, sheet, words } from './kit3.js';

const deg = (x) => `${x}°`, rnd = (s) => { const r = seeded(s); return { int: (a, b) => a + Math.floor(r() * (b - a + 1)) }; }, keep = (x, d) => Number(x.toPrecision(d)), last = (at, n) => { let k = 0; for (let i = 0; i < n; i++) if (at(i) > 0) k = i; return k; }, plus = (x, f = n1) => `${x < 0 ? '-' : '+'} ${f(Math.abs(x))}`;
/** The points of a path, drawn up to a fraction of its length in steps. */
const walk = (g, pts, k, o) => { g.line(pts, { w: 2.5, ...o, upto: k }); pts.forEach((p, i) => i / (pts.length - 1) <= k + 0.001 && g.dot(p, { r: 4, ...o })); };
/** Rings of x·Sx = h about c, for a symmetric positive S = [a, b, d]. */
const rings = (g, [a, b, d], c, hs, o) => { const m = (a + d) / 2, q = Math.hypot((a - d) / 2, b), l = [m + q, Math.max(m - q, 1e-3)], t = 0.5 * Math.atan2(2 * b, a - d), u = [Math.cos(t), Math.sin(t)], w = [-u[1], u[0]]; for (const h of hs) g.line(Array.from({ length: 73 }, (_, i) => { const s = (i * Math.PI) / 36; return add(c, add(by(Math.sqrt(h / l[0]) * Math.cos(s), u), by(Math.sqrt(h / l[1]) * Math.sin(s), w))); }), o); };
const sig = (z) => 1 / (1 + Math.exp(-z)), PR = rnd(4), GROUP = Array.from({ length: 22 }, (_, i) => { const c = i % 2 ? [1.3, 0.8] : [-1.2, -0.7]; return { p: add(c, [PR.int(-130, 130) / 100, PR.int(-130, 130) / 100]), y: i % 2 }; });
const loss = (w, b) => GROUP.reduce((s, { p, y }) => { const q = clamp(sig(dot(w, p) + b), 1e-9, 1 - 1e-9); return s - (y ? Math.log(q) : Math.log(1 - q)); }, 0) / GROUP.length;
const TRAIN = (() => { let w = [-0.6, 1.2], b = 1, out = [[w, b]]; for (let i = 0; i < 40; i++) { const g = [0, 0, 0]; GROUP.forEach(({ p, y }) => { const e = (sig(dot(w, p) + b) - y) / GROUP.length; g[0] += e * p[0]; g[1] += e * p[1]; g[2] += e; }); w = [w[0] - 0.6 * g[0], w[1] - 0.6 * g[1]]; b -= 0.6 * g[2]; out.push([w, b]); } return out; })();

export default {
  31.2: {
    title: 'Taking the slope is a matrix', view: [0, 400, 300, 0], stretch: true,
    beats: [
      { say: 'The derivative takes a curve and returns its slope at every point. The slope of a sum is the sum of the slopes, and doubling doubles it. So it is a linear map.', move: 4 },
      { say: 'Feed it cubics. With the basis $1, x, x^2, x^3$, each input is a list of four numbers. The slopes are quadratics: three numbers, basis $1, x, x^2$.', move: 3 },
      { say: 'Send the input basis through, one member at a time: $1 \\to 0$, $x \\to 1$, $x^2 \\to 2x$, $x^3 \\to 3x^2$. Each answer, in the output basis, is a column.', move: 6 },
      { say: 'So this map is a 3 by 4 matrix. A map between two spaces needs a basis on each side, and the table has one column per input, one row per output.' },
      { say: 'Now calculus is multiplication: the coordinates of $p$ go in, the coordinates of $p\'$ come out.', move: 4 },
      { say: 'The flattened direction shows as well. Constants go to 0: they are the nullspace. Three pivots plus one free column make 4.', move: 3 },
      { say: 'Change the cubic. The table stays the same, whatever goes through it.' },
    ],
    controls: [slider('b', 'amount of x', -2, 2, 0.1, 0.5, n1), slider('c', 'amount of x²', -1, 1, 0.1, -0.6, n1), slider('d', 'amount of x³', -0.6, 0.6, 0.1, -0.3, n1)],
    draw(g, at, v) {
      const end = at(6), p = [1, mix(-1.5, v.b, end), mix(-0.5, v.c, end), mix(0.5, v.d, end)], q = [p[1], 2 * p[2], 3 * p[3]], f = (x) => p[0] + p[1] * x + p[2] * x * x + p[3] * x ** 3, d = (x) => q[0] + q[1] * x + q[2] * x * x, cut = (F) => (x) => (Math.abs(F(x)) > 3.2 ? NaN : F(x)), cs = ['ink', 'green', 'pink', 'blue'];
      g.panel([14, 12, 170, 122], [-2.2, 2.2, -3.2, 3.2], () => { g.axes({ step: 0, o: 0.5 }); g.plot(cut(f), -2.2, 2.2, { c: 'blue', w: 3, upto: during(at(0), 0, 0.5) }); }); g.panel([216, 12, 170, 122], [-2.2, 2.2, -3.2, 3.2], () => { g.axes({ step: 0, o: 0.5 }); g.plot(cut(d), -2.2, 2.2, { c: 'yellow', w: 3, upto: during(at(0), 0.4, 1) }); });
      hud(g); g.arrow([188, 72], [212, 72], { c: 'soft', w: 3, o: at(0) }); g.tex('p', [24, 22], { c: 'blue', o: at(0) }); g.tex("p'", [228, 22], { c: 'yellow', o: at(0) });
      ['1', 'x', 'x^2', 'x^3'].forEach((s, j) => g.tex(s, [77 + 34 * j, 152], { c: cs[j], size: 15, o: at(1) })); ['1', 'x', 'x^2'].forEach((s, i) => g.tex(s, [44, 181 + 30 * i], { size: 15, c: 'yellow', o: at(1) }));
      const D = [[0, 1, 0, 0], [0, 0, 2, 0], [0, 0, 0, 3]]; sheet(g, D, 60, 166, { w: 34, t: 30, size: 17, o: Math.min(1, 3 * at(2)), each: (i, j) => ({ c: cs[j], o: during(at(2), j / 5, j / 5 + 0.35), fill: at(5) > 0 && j === 0 ? 'red' : null, deep: 0.4 * at(5) }) });
      const u = at(4); sheet(g, p.map((x) => [x]), 216, 158, { w: 40, t: 27, size: 15, o: u, c: 'blue' }); g.tex('=', [278, 211], { o: u }); sheet(g, q.map((x) => [x]), 300, 166, { w: 44, t: 30, size: 15, o: during(u, 0.4, 1), c: 'yellow' }); words(g, 'constants go to 0', 60, 280, { c: 'red', o: at(5) }); words(g, '3 rows, 4 columns', 216, 284, { c: 'soft', o: during2(at, 3, 4) });
    },
  },
  32.2: {
    title: 'How the fast Fourier transform saves the work', view: [0, 400, 300, 0], stretch: true,
    beats: [
      { say: 'Eight samples. Their Fourier transform is eight dot products of eight terms each: 64 multiplications. Can some of that work be shared?', move: 3 },
      { say: 'Sort the samples by position: the even ones first, then the odd ones.', move: 4 },
      { say: 'On the even positions, waves of period 8 look like waves of period 4: $\\omega_8^{2jk} = \\omega_4^{jk}$. So the evens need just a transform of size 4, and so do the odds.', move: 3 },
      { say: 'The odd ones sit one place later, which costs a factor $\\omega^k$. So $X_k = E_k + \\omega^kO_k$.', move: 4 },
      { say: 'Half a turn further on, $\\omega^{k+4} = -\\omega^k$, while $E$ and $O$ repeat. So $X_{k+4} = E_k - \\omega^kO_k$: one product, two answers. This crossing is the butterfly.', move: 4 },
      { say: 'Now $16 + 16 + 4 = 36$ products instead of 64. And the two smaller transforms can be split in the same way, and again.', move: 5 },
      { say: 'In the end there are $\\log_2 n$ layers of $\\frac n2$ products each. Slide the size: for a million samples it is 10 million instead of a million million.' },
    ],
    controls: [slider('m', 'doublings', 1, 20, 1, 10)],
    draw(g, at, v) {
      const end = at(6), nat = [0, 1, 2, 3, 4, 5, 6, 7], eo = [0, 2, 4, 6, 1, 3, 5, 7], rev = [0, 4, 2, 6, 1, 5, 3, 7], X = [52, 120, 188, 264], Y = (r) => 36 + 30 * r, s1 = at(1), s5 = at(5), row = (j) => mix(mix(j, eo.indexOf(j), s1), rev.indexOf(j), during(s5, 0, 0.4)), oL = during(s5, 0.4, 1), box = at(2) * (1 - oL);
      nat.forEach((j) => { const o = during(at(0), j / 12, j / 12 + 0.3), c = s1 > 0 && j % 2 ? 'pink' : s1 > 0 ? 'green' : 'blue'; g.dot([X[0], Y(row(j))], { c, r: 6, o }); g.tex(`x_${j}`, [X[0] - 22, Y(row(j))], { c, size: 15, o }); });
      for (const h of [0, 1]) { g.rect(X[0] + 26, Y(4 * h) - 13, 96, 116, { c: h ? 'pink' : 'green', w: 2, fill: 0.12, o: box }); g.text('size 4', [X[0] + 74, Y(4 * h) + 45], { size: 14, o: box }); if (box > 0) for (let i = 0; i < 4; i++) g.line([[X[0] + 7, Y(4 * h + i)], [X[0] + 26, Y(4 * h + i)]], { c: 'soft', w: 1.5, o: box }); }
      const L = X[2] - 12, fly = (x, y, i, j, o, c = ['green', 'pink']) => { g.line([[x, Y(i)], [y, Y(i)]], { c: c[0], w: 1.8, o }); g.line([[x, Y(i)], [y, Y(j)]], { c: c[0], w: 1.8, o }); g.line([[x, Y(j)], [y, Y(i)]], { c: c[1], w: 1.8, o }); g.line([[x, Y(j)], [y, Y(j)]], { c: c[1], w: 1.8, o }); }; if (oL > 0) { for (const i of [0, 2, 4, 6]) fly(X[0] + 7, X[1], i, i + 1, oL * 0.8, ['blue', 'yellow']); for (const i of [0, 1, 4, 5]) fly(X[1], L, i, i + 2, oL * 0.8, ['blue', 'yellow']); }
      const e = at(3), b = at(4); for (let k = 0; k < 4; k++) { const one = k === 1, o = one ? 1 : 0.35; g.line([[L, Y(k)], [X[3], Y(k)]], { c: 'green', w: one ? 3 : 1.5, o: e * o }); g.line([[L, Y(k + 4)], [X[3], Y(k)]], { c: 'pink', w: one ? 3 : 1.5, o: e * o }); g.line([[L, Y(k)], [X[3], Y(k + 4)]], { c: 'green', w: one ? 3 : 1.5, o: b * o }); g.line([[L, Y(k + 4)], [X[3], Y(k + 4)]], { c: 'pink', w: one ? 3 : 1.5, o: b * o }); g.dot([X[3], Y(k)], { c: 'yellow', r: 5, o: e }); g.dot([X[3], Y(k + 4)], { c: 'yellow', r: 5, o: b }); g.tex(`X_${k}`, [X[3] + 20, Y(k)], { size: 15, o: e }); g.tex(`X_${k + 4}`, [X[3] + 20, Y(k + 4)], { size: 15, o: b }); }
      const m = Math.round(mix(3, v.m, end)), n = 2 ** m, big = (x) => (x < 1e6 ? x.toLocaleString('en') : x < 1e9 ? `${n1(x / 1e6)} million` : x < 1e12 ? `${n1(x / 1e9)} billion` : `${n1(x / 1e12)} thousand billion`), y = 284; words(g, end > 0 ? `n = ${big(n)}` : at(5) > 0 ? '3 layers of 4' : '', 310, 60, { size: 13, c: 'soft', o: at(5) }); words(g, end > 0 ? `direct: ${big(n * n)}` : 'direct: 64 products', 20, y, { c: 'red', o: at(0) }); words(g, end > 0 ? `fast: ${big((n / 2) * m)}` : s5 > 0.4 ? 'fast: 12 products' : 'split once: 36 products', 210, y, { c: 'green', o: at(5) });
    },
  },
  32.3: {
    title: 'A quantum bit is a unit vector', view: [-1.55, 2.65, -1.5, 1.65],
    beats: [
      { say: 'The state of a quantum bit is a vector $(\\alpha, \\beta)$ of length 1, with complex entries. Here is one with real entries, so that it can be drawn.', move: 3 },
      { say: 'Measure it and you see 0 or 1. The chances are the squared shadows, $|\\alpha|^2$ and $|\\beta|^2$. They add up to 1 because the length is 1.', move: 4 },
      { say: 'A gate must keep every length at 1, or the chances would stop adding up. Matrices that do so are the unitary ones, $U^*U = I$. Here $U^*$ is the transpose with every entry conjugated.', move: 5 },
      { say: 'The Hadamard gate $\\frac{1}{\\sqrt2}\\begin{pmatrix}1 & 1\\\\ 1 & -1\\end{pmatrix}$ takes a certain 0 to an even chance. Applied twice, it brings you back: nothing was lost.', move: 6 },
      { say: 'What you can measure is a Hermitian matrix. Its eigenvalues are the readings, and they are real. Its eigenvectors are the states that give a reading for certain.', move: 4 },
      { say: 'Two readings $\\lambda_1, \\lambda_2$ with chances $p_1, p_2$ average to $p_1\\lambda_1 + p_2\\lambda_2 = \\vec\\psi^*A\\vec\\psi$. The spectral theorem at work.' },
      { say: 'Turn the state and the measuring axes. The readings here are $+1$ and $-1$. When is the outcome certain?' },
    ],
    controls: [slider('s', 'state', 0, 180, 1, 75, deg), slider('m', 'axes', 0, 90, 1, 20, deg)],
    draw(g, at, v) {
      const end = at(6), h = at(3), a0 = mix(35, 0, at(2) > 0 ? during(h, 0, 0.2) : 0), turn = 70 * Math.sin(2 * Math.PI * at(2)), hh = h > 0.2 ? (h < 0.6 ? during(h, 0.2, 0.45) : 1 - during(h, 0.65, 0.9)) : 0, t = mix(a0 + turn + 45 * hh + 35 * at(4), v.s, end), ax = mix(25 * at(4), v.m, end), s = ray(t), e1 = ray(ax), e2 = ray(ax + 90), p = [dot(s, e1) ** 2, dot(s, e2) ** 2];
      g.circle(O, 1, { c: 'soft', w: 1.5 }); for (const [e, c] of [[e1, 'green'], [e2, 'pink']]) g.line([by(-1.1, e), by(1.1, e)], { c, w: 1.5, o: 0.6 }); const m = Math.max(at(1), 0); g.line([s, by(dot(s, e1), e1)], { c: 'soft', dash: true, w: 1.5, o: m }); g.line([s, by(dot(s, e2), e2)], { c: 'soft', dash: true, w: 1.5, o: m }); g.line([O, by(dot(s, e1), e1)], { c: 'green', w: 7, o: 0.7 * m }); g.line([O, by(dot(s, e2), e2)], { c: 'pink', w: 7, o: 0.7 * m }); g.arrow(O, s, { c: 'yellow', w: 5, upto: at(0) });
      g.rect(1.75, -1, 0.3, 2, { c: 'faint', w: 1, fill: 0.2, o: m }); g.rect(1.75, -1, 0.3, 2 * p[0], { c: 'green', w: 0, fill: 0.8, o: m }); g.rect(1.75, -1 + 2 * p[0], 0.3, 2 * p[1], { c: 'pink', w: 0, fill: 0.8, o: m }); g.text(`${Math.round(100 * p[0])}%`, [2.32, -0.75], { size: 14, c: 'green', o: m }); g.text(`${100 - Math.round(100 * p[0])}%`, [2.32, 0.85], { size: 14, c: 'pink', o: m });
      const k = at(4) > 0; g.tex(k ? '+1' : '0', by(1.22, e1), { c: 'green', o: 1 }); g.tex(k ? '-1' : '1', by(1.22, e2), { c: 'pink', o: 1 }); note(g, `\\text{average } {${n2(p[0] - p[1])}}`, 386, 24, 110, { align: 'right', c: 'yellow', o: at(5) });
    },
  },
  33.2: {
    title: 'How subtraction uncovers old errors', view: [0, 400, 300, 0], stretch: true,
    beats: [
      { say: 'Suppose a machine keeps four digits of every number. The last digit is rounded, so it is the doubtful one. All before it can be trusted.', move: 4 },
      { say: 'Subtract two numbers of different size, $8.314 - 2.718$. The result still has three good digits in front of the doubtful one.', move: 4 },
      { say: 'Now subtract two that nearly agree: $3.142 - 3.141$. The good digits cancel, and what remains is one digit, the doubtful one.', move: 5 },
      { say: 'The subtraction itself was exact. The error was there before, hidden behind bigger digits. Cancelling took the cover away.' },
      { say: 'A real case: the small root of $x^2 - 40x + 1 = 0$ is $20 - \\sqrt{399}$. With four digits that is $20 - 19.97 = 0.03$. The truth is $0.02502$.', move: 4 },
      { say: 'Rewrite it so that nothing cancels: $20 - \\sqrt{399} = \\frac{1}{20 + \\sqrt{399}}$. The same four digits now give $0.02502$. The problem was the route, not the machine.', move: 4 },
      { say: 'Change the 20 to another number $p$ and choose the digits kept. How fast does the first route go wrong?' },
    ],
    controls: [slider('p', '$p$', 2, 60, 1, 40), slider('d', 'digits', 3, 8, 1, 5)],
    draw(g, at, v) {
      const end = at(6), k = last(at, 7), cell = (s, y, o, bad) => { [...s].forEach((ch, i) => { const x = 110 + 34 * i, dot = ch === '.', B = bad(i); if (!dot) g.rect(x, y, 30, 34, { c: B === 2 ? 'faint' : B ? 'red' : 'green', w: 1.5, fill: 0.18, o: o * (B === 2 ? 0.5 : 1) }); g.text(ch, [x + 15, y + 17], { size: 20, o: o * (B === 2 ? 0.3 : 1) }); }); }, first = 1 - Math.min(1, 3 * at(4)), T = [['3.142', '', ''], ['8.314', '2.718', '5.596'], ['3.142', '3.141', '0.001'], ['3.142', '3.141', '0.001']][Math.min(k, 3)], a = at(k);
      if (first > 0) { cell(T[0], 60, first * (k === 0 ? 1 : 1), (i) => i === 4 && (k > 0 || a > 0.4)); if (T[1]) { g.text('−', [84, 125], { size: 22, o: first }); cell(T[1], 108, first * (k === 3 ? 1 : during(a, 0, 0.3)), (i) => i === 4); g.line([[80, 153], [284, 153]], { c: 'soft', w: 2, o: first }); cell(T[2], 164, first * (k === 3 ? 1 : during(a, 0.4, 0.9)), (i) => (k > 1 && i < 4 ? 2 : i === 4)); } words(g, ['', '3 good digits left', 'no good digit left', 'the doubt was there all along'][Math.min(k, 3)], 110, 226, { size: 15, c: k === 1 ? 'green' : 'red', o: first * during(k === 3 ? at(3) : a, 0.6, 1) }); if (k === 0) words(g, 'the last digit is doubtful', 110, 120, { size: 15, c: 'red', o: a }); }
      const s = at(4); if (s > 0) { const p = Math.round(mix(20, v.p, end)), d = Math.round(mix(4, v.d, end)), rt = keep(Math.sqrt(p * p - 1), d), bad = p - rt, good = keep(1 / keep(p + rt, d), d), tru = 1 / (p + Math.sqrt(p * p - 1)), sh = (x) => (x === 0 ? '0' : String(Number(x.toPrecision(5)))); hud(g); g.tex(`${p} - \\sqrt{${p * p - 1}}`, [30, 60], { align: 'left', size: 18, o: s }); g.tex(`${p} - ${rt} = {${sh(bad)}}`, [30, 104], { align: 'left', c: 'red', size: 18, o: s }); g.tex(`\\frac{1}{${p} + ${rt}} = {${sh(good)}}`, [30, 154], { align: 'left', c: 'green', size: 18, o: at(5) }); g.tex(`\\text{true: } ${sh(tru)}`, [30, 204], { align: 'left', c: 'yellow', size: 18, o: during(s, 0.5, 1) }); const err = (x) => Math.min(1, Math.abs(x - tru) / tru), W = 330; g.text('relative error', [30, 236], { align: 'left', size: 13, c: 'soft', o: s }); g.rect(30, 248, W, 12, { c: 'faint', w: 1, fill: 0.2, o: s }); g.rect(30, 248, Math.max(1, W * err(bad)), 12, { c: 'red', w: 0, fill: 0.9, o: s }); g.rect(30, 266, W, 12, { c: 'faint', w: 1, fill: 0.2, o: at(5) }); g.rect(30, 266, Math.max(1, W * err(good)), 12, { c: 'green', w: 0, fill: 0.9, o: at(5) }); }
    },
  },
  33.3: {
    title: 'Why a tiny pivot ruins the answer', view: [0, 400, 300, 0], stretch: true,
    beats: [
      { say: 'Two equations with a tiny pivot, on a machine that keeps three digits. The true solution is very close to $x = 1$, $y = 1$.' },
      { say: 'The multiplier is $\\frac{1}{0.0001} = 10000$. Row 2 becomes $(1 - 10000)y = 2 - 10000$. In three digits that is $-10000y = -10000$.', move: 5 },
      { say: 'The 1 and the 2 have vanished in the rounding. Row 2 now says the same as row 1: its own information is gone.', move: 3 },
      { say: 'So $y = 1$, and then $0.0001x = 1 - 1$ gives $x = 0$. Completely wrong, although every step was rounded as well as possible.', move: 3 },
      { say: 'Swap the rows first. Now the multiplier is $0.0001$. Row 2 loses only a crumb, and both rows survive: $y = 1$, $x = 2 - 1 = 1$.', move: 5 },
      { say: 'The rule, partial pivoting: bring the largest entry of the column up. Then no multiplier is bigger than 1, and no row is swamped by another.' },
      { say: 'Choose how tiny the pivot is and how many digits are kept. When does the first way survive?' },
    ],
    controls: [slider('k', 'zeros in the pivot', 1, 5, 1, 2), slider('d', 'digits', 2, 6, 1, 5)],
    draw(g, at, v) {
      const end = at(6), k = Math.round(mix(4, v.k, end)), d = Math.round(mix(3, v.d, end)), e = 10 ** -k, r = (x) => keep(x, d), solve = (A) => { const m = r(A[1][0] / A[0][0]), a = r(A[1][1] - r(m * A[0][1])), b = r(A[1][2] - r(m * A[0][2])), y = r(b / a), x = r(r(A[0][2] - r(A[0][1] * y)) / A[0][0]); return { m, row: ['0', a, b], x, y }; }, A = [[e, 1, 1], [1, 1, 2]], B = [A[1], A[0]], S1 = solve(A), S2 = solve(B), s = (x) => String(Number(Number(x).toPrecision(8))).replace('-', '−'), show = (M, q, X, o1, o2, c) => { sheet(g, M.map((w) => w.map(s)), X, 40, { w: 56, t: 32, size: 14, bar: 2, o: o1, each: (i, j) => ({ c: i === 0 && j === 0 ? c : 'ink' }) }); sheet(g, [M[0].map(s), q.row.map(s)], X, 132, { w: 56, t: 32, size: 14, bar: 2, o: o2, each: (i, j) => ({ fill: i === 1 && j && at(2) > 0 && c === 'red' ? 'red' : null, deep: 0.35 * at(2) }) }); };
      show(A, S1, 18, at(0), at(1), 'red'); show(B, S2, 216, during(at(4), 0, 0.4), during(at(4), 0.4, 1), 'green'); hud(g); g.text(`multiplier ${s(S1.m)}`, [18, 118], { align: 'left', size: 13, c: 'red', o: at(1) }); g.text(`multiplier ${s(S2.m)}`, [216, 118], { align: 'left', size: 13, c: 'green', o: at(4) }); g.text('as it stands', [18, 24], { align: 'left', size: 13, c: 'soft' }); g.text('rows swapped', [216, 24], { align: 'left', size: 13, c: 'soft', o: at(4) });
      const bad = Number.isFinite(S1.x) ? S1.x : NaN; g.tex(`x = ${Number.isNaN(bad) ? '\\text{none}' : `{${s(bad).replace('−', '-')}}`},\\ y = {${s(S1.y).replace('−', '-').replace('NaN', '\\text{none}')}}`, [18, 224], { align: 'left', size: 14, c: Math.abs(bad - 1 / (1 - e || 1)) < 0.02 && k ? 'green' : 'red', o: at(3) }); g.tex(`x = {${s(S2.x).replace('−', '-').replace('NaN', '\\text{none}')}},\\ y = {${s(S2.y).replace('−', '-').replace('NaN', '\\text{none}')}}`, [214, 224], { align: 'left', size: 14, c: 'green', o: during(at(4), 0.7, 1) }); g.text('largest entry first: every multiplier at most 1', [18, 264], { align: 'left', size: 15, c: 'yellow', o: at(5) }); g.text(`${d} digits`, [330, 288], { align: 'left', size: 13, c: 'soft' });
    },
  },
  33.4: {
    title: 'Walking to the crossing', view: [-3.4, 4.6, -2.7, 3.3],
    beats: [
      { say: 'Two equations, two lines, and a guess. Solve the green equation for $x$ and the pink one for $y$, and keep improving the guess.' },
      { say: 'Jacobi: compute both new values from the old guess, then jump. Each round comes nearer to the crossing.', move: 6 },
      { say: 'Gauss-Seidel: use the new $x$ at once when computing $y$. Sideways onto the green line, then up or down onto the pink one.', move: 6 },
      { say: 'In both, the error is multiplied by a fixed matrix each round. If its eigenvalues are smaller than 1 in size, the error dies: here 0.41 a round for Jacobi, 0.17 for Gauss-Seidel.' },
      { say: 'Swap the roles of the two equations. The lines are the same, but now the walk runs away.', move: 6 },
      { say: 'A safe sign: in every row the diagonal entry outweighs all the others together. Then each new error is an average of old ones, scaled down.' },
      { say: 'Change the entry off the diagonal and the number of rounds. How large may it get?' },
    ],
    controls: [slider('b', 'off the diagonal', -3, 3, 0.1, 1.2, n1), slider('n', 'rounds', 1, 8, 1, 5)],
    draw(g, at, v) {
      const end = at(6), sw = at(4) > 0 && at(5) === 0, b = mix(1, v.b, end), M = [[3, b], [b, 2]], c = [3 + b, 2 + b], n = end > 0.5 ? v.n : 6, st = sw ? [1.15, 1.1] : [-2.6, -0.7]; const run = (gs, A, r, N) => { const out = [st]; let p = st; for (let i = 0; i < N; i++) { const x = (r[0] - A[0][1] * p[1]) / A[0][0], y = (r[1] - A[1][0] * (gs ? x : p[0])) / A[1][1]; if (gs) out.push([x, p[1]]); p = [x, y]; out.push(p); if (Math.abs(x) > 40) break; } return out; };
      g.grid(undefined, { c: 'faint', o: 0.5 }); const L = (a, q, r, o) => { const s = a * a + q * q; through(g, [(a * r) / s, (q * r) / s], [-q, a], o); }; L(3, b, c[0], { c: 'green', w: 3, o: at(0) }); L(b, 2, c[1], { c: 'pink', w: 3, o: at(0) }); g.dot([1, 1], { c: 'ink', r: 6 }); g.dot(st, { c: 'yellow', r: 7 });
      if (sw) walk(g, run(true, [M[1], M[0]], [c[1], c[0]], 3), at(4), { c: 'red' }); else { const jo = at(2) > 0 && end === 0 ? 0.35 : 1; walk(g, run(false, M, c, n), Math.max(at(1), 0), { c: 'blue', o: at(1) > 0 ? jo : 0 }); walk(g, run(true, M, c, n), Math.max(at(2), 0), { c: 'yellow', o: at(2) > 0 ? 1 : 0 }); }
      const f = (b * b) / 6; note(g, `\\text{Jacobi } {${n2(Math.sqrt(f))}}`, 386, 24, 100, { align: 'right', c: Math.sqrt(f) < 0.995 ? 'blue' : 'red', o: sw ? 0 : at(3) }); note(g, `\\text{Gauss-Seidel } {${n2(f)}}`, 386, 48, 145, { align: 'right', c: f < 0.995 ? 'yellow' : 'red', o: sw ? 0 : at(3) }); note(g, `\\begin{pmatrix}${sw ? '1 & 2\\\\ 3 & 1' : `3 & ${n1(b)}\\\\ ${n1(b)} & 2`}\\end{pmatrix}`, 14, 268, 100, { t: 44, size: 15, c: sw ? 'red' : 'ink', o: 1 }); words(g, '3 > 1 and 2 > 1', 120, 268, { c: 'green', o: during2(at, 5, 6) });
    },
  },
  33.5: {
    title: 'Conjugate directions: never undo a step', view: V,
    beats: [
      { say: 'Solving $A\\vec x = \\vec b$ with $A$ positive definite is the same as finding the lowest point of the bowl $\\frac12\\vec x \\cdot A\\vec x - \\vec b \\cdot \\vec x$.' },
      { say: 'Always going straight downhill zigzags. Each turn is a right angle, and each step spoils part of what the last one achieved.', move: 6 },
      { say: 'Start again. The first step is the same: downhill until it stops falling.', move: 4 },
      { say: 'For the second, pick a direction $\\vec d_2$ with $\\vec d_1 \\cdot A\\vec d_2 = 0$. Then moving along it doesn’t change the slope along $\\vec d_1$, which stays 0.', move: 4 },
      { say: 'It leads straight to the bottom. To see why, squash the bowl until it is round: now the two directions are perpendicular, and in a round bowl that is enough.', move: 6 },
      { say: 'In $n$ dimensions at most $n$ steps are needed, one for each direction, and often far fewer will do. Each costs just one product with $A$.' },
      { say: 'Change the start and the shape. Two steps always reach the bottom.' },
    ],
    controls: [slider('t', 'start', 0, 360, 1, 205, deg), slider('s', 'stretch', 1, 12, 0.5, 8, n1)],
    draw(g, at, v) {
      const end = at(6), k = mix(7, v.s, end), R = rot(25), sq = Math.sin(Math.PI * clamp(at(4) * 1, 0, 1)), hold = at(4) * (1 - at(5)), c = Math.cos((25 * Math.PI) / 180), s = Math.sin((25 * Math.PI) / 180), A = [c * c + k * s * s, (1 - k) * c * s, 0, s * s + k * c * c]; A[2] = A[1]; void sq;
      const sl = 1 / Math.sqrt(k), Tm = mix([1, 0, 0, 1], (() => { const a = 0.75, b = a * Math.sqrt(k); return [a * c * c + b * s * s, (a - b) * c * s, (a - b) * c * s, a * s * s + b * c * c]; })(), hold), S = (p) => ap(Tm, p), x0 = end > 0 ? add(by(3.4 * Math.cos((v.t * Math.PI) / 180), ray(25)), by(1.9 * Math.sin((v.t * Math.PI) / 180), ray(115))) : add(by(-3.6, ray(25)), by(1.5, ray(115))); void [sl, R];
      const step = (x, d) => { const r = by(-1, ap(A, x)); return add(x, by(dot(r, d) / (dot(d, ap(A, d)) || 1), d)); }, sd = [x0]; for (let i = 0; i < 9; i++) sd.push(step(sd[i], by(-1, ap(A, sd[i])))); const d1 = by(-1, ap(A, x0)), x1 = step(x0, d1), r1 = by(-1, ap(A, x1)), be = dot(r1, r1) / (dot(d1, d1) || 1), d2 = add(r1, by(be, d1)), x2 = step(x1, d2);
      for (const h of [0.6, 2.4, 5.4, 9.6, 15]) g.line(Array.from({ length: 73 }, (_, i) => { const q = (i * Math.PI) / 36; return S(add(by(Math.sqrt(h) * Math.cos(q), ray(25)), by(Math.sqrt(h / k) * Math.sin(q), ray(115)))); }), { c: 'blue', w: 1.5, o: 0.65 * at(0) }); g.dot(O, { c: 'ink', r: 5 }); g.dot(S(x0), { c: 'yellow', r: 7 });
      const z = at(1) * (at(2) > 0 ? 0.3 : 1); walk(g, sd.map(S), at(1), { c: 'red', o: z, w: 2 }); g.arrow(S(x0), S(x1), { c: 'yellow', w: 4, upto: at(2) }); g.arrow(S(x1), S(x2), { c: 'green', w: 4, upto: at(3) }); note(g, '\\vec d_1 \\cdot A\\vec d_2 = 0', 14, 24, 120, { c: 'green', o: at(3) }); note(g, 'n \\text{ dimensions: at most } n \\text{ steps}', 386, 280, 230, { align: 'right', c: 'yellow', o: during2(at, 5, 6) });
    },
  },
  34.2: {
    title: 'From a line to a probability', view: V,
    beats: [
      { say: 'Two groups of points. For a new point we want more than a side: we want a probability of being green.', move: 4 },
      { say: 'Give every point a score $z = \\vec w \\cdot \\vec x + b$. It is 0 on a line and grows with the distance from it, positive on one side and negative on the other.', move: 4 },
      { say: 'A score can be any number. The sigmoid $\\sigma(z) = \\frac{1}{1 + e^{-z}}$ squeezes it between 0 and 1. On the line it is $\\frac12$.', move: 4 },
      { say: 'The direction of $\\vec w$ sets the line, its length sets how sharply the probability changes. A long $\\vec w$ is very sure of itself.', move: 6 },
      { say: 'The price of a point is $-\\ln$ of the probability given to its true group. Confident and right costs almost nothing. Confident and wrong costs a lot.' },
      { say: 'The slope of the loss is simple: $\\sum(p_i - y_i)\\vec x_i$, error times input. No formula gives the best line at once, but the loss is one bowl, so walk downhill.', move: 7 },
      { say: 'Place the line yourself. Can you beat the loss that training found?' },
    ],
    controls: [slider('t', 'direction', 0, 360, 1, 100, deg), slider('w', 'sharpness', 0.2, 5, 0.1, 1, n1), slider('b', 'offset', -3, 3, 0.1, 1, n1)],
    draw(g, at, v) {
      const end = at(6), tr = at(5) * 40, i = Math.min(39, Math.floor(tr)), T = [mix(TRAIN[i][0], TRAIN[i + 1][0], tr - i), mix(TRAIN[i][1], TRAIN[i + 1][1], tr - i)], len0 = 1 + 2.2 * Math.sin(Math.PI * at(3)), w = end > 0 ? mix(T[0], ray(v.t, v.w), end) : by(at(5) > 0 ? 1 : len0, T[0]), b = end > 0 ? mix(T[1], v.b, end) : T[1] * (at(5) > 0 ? 1 : len0), shade = at(2);
      if (shade > 0) for (let x = -5; x < 5; x += 0.5) for (let y = -3.75; y < 3.75; y += 0.5) { const p = sig(dot(w, [x + 0.25, y + 0.25]) + b); g.rect(x, y, 0.5, 0.5, { c: p > 0.5 ? 'green' : 'pink', w: 0, fill: 0.55 * Math.abs(2 * p - 1), o: shade }); }
      GROUP.forEach(({ p, y }, j) => g.dot(p, { c: y ? 'green' : 'pink', r: 5, o: during(at(0), j / 30, j / 30 + 0.3) })); GROUP.forEach(({ p }) => g.dot(p, { c: 'back', r: 6, ring: true, w: 1.5, o: shade })); const W = dot(w, w), p0 = by(-b / W, w); through(g, p0, [-w[1], w[0]], { c: 'ink', w: 3, o: at(1) }); g.arrow(p0, add(p0, by(0.9, by(1 / Math.sqrt(W), w))), { c: 'ink', w: 3, o: at(1) }); if (at(1) > 0 && shade < 1) GROUP.slice(0, 6).forEach(({ p }) => { const z = dot(w, p) + b; g.line([p, sub(p, by(z / W, w))], { c: 'soft', w: 1.5, dash: true, o: at(1) * (1 - shade) }); });
      g.panel([284, 10, 106, 74], [-5.5, 5.5, -0.15, 1.15], () => { g.rect(-5.5, -0.15, 11, 1.3, { c: 'back', w: 0, fill: 0.9, o: shade }); g.line([[-5.5, 0], [5.5, 0]], { c: 'soft', w: 1, o: shade }); g.line([[-5.5, 1], [5.5, 1]], { c: 'soft', w: 1, o: shade }); g.plot(sig, -5.5, 5.5, { c: 'yellow', w: 2.5, upto: shade }); }); note(g, `\\text{loss } {${n2(loss(w, b))}}`, 14, 24, 90, { c: 'yellow', o: at(4) }); note(g, `\\text{trained } {${n2(loss(...TRAIN[40]))}}`, 14, 280, 110, { o: end });
    },
  },
  34.3: {
    title: 'What attention looks for', view: [0, 400, 300, 0], stretch: true,
    beats: [
      { say: '“The cat sat because it was tired.” To understand “it”, a model must look back and find “cat”. Attention is a lookup made of dot products.' },
      { say: 'Three matrices turn each word into three vectors: a query, what I’m looking for; a key, what I can offer; a value, what I pass on if chosen.', move: 4 },
      { say: 'Compare the query of “it”, in yellow, with every key. A dot product is large when they point the same way: “cat” scores highest.', move: 4 },
      { say: 'Turn scores into shares: take $e^{\\text{score}}$ and divide by the total. That is softmax. All shares are positive and add to 1.', move: 4 },
      { say: 'The answer is that mix of the values. It lies among them, close to the value of “cat”. Every word does this at once: $\\operatorname{softmax}\\!\\left(\\frac{QK^{\\mathsf T}}{\\sqrt d}\\right)V$.', move: 4 },
      { say: 'Why divide by $\\sqrt d$? A dot product of $d$ random terms spreads like $\\sqrt d$. Large scores make softmax give everything to one word, and then nothing can be learned.', move: 6 },
      { say: 'Turn the query and scale the scores. What happens at scale 0, and at a large one?' },
    ],
    controls: [slider('t', 'query', 0, 360, 1, 200, deg), slider('s', 'scale', 0, 6, 0.1, 1.5, n1)],
    draw(g, at, v) {
      const end = at(6), W = ['The', 'cat', 'sat', 'it'], cs = ['blue', 'green', 'pink', 'soft'], K = [ray(160, 1.1), ray(52, 1.5), ray(-60, 1.2), ray(230, 0.9)], VV = [[-1.3, 0.9], [1.3, 1.1], [0.9, -1.2], [-1.1, -1]], q = ray(mix(40, v.t, end), 1.5), sc = mix(0.7 + 4.5 * at(5), v.s, end), S = K.map((k) => dot(q, k)), E = S.map((x) => Math.exp(sc * x)), Z = E.reduce((a, b) => a + b, 0), P = E.map((x) => x / Z), out = VV.reduce((a, p, i) => add(a, by(P[i], p)), O);
      const s = 1 - Math.min(1, 2 * at(1)); g.text('The cat sat because it was tired', [200, 150], { size: 20, o: s }); g.circle([228, 150], 0, { o: 0 }); g.line([[237, 164], [252, 164]], { c: 'yellow', w: 3, o: s }); g.line([[104, 164], [128, 164]], { c: 'green', w: 3, upto: at(0), o: s });
      const B = [-2, 2, -2.2, 2.2]; g.panel([10, 40, 150, 165], B, () => { g.rect(-2, -2.2, 4, 4.4, { c: 'faint', w: 1.5, fill: 0.15, o: at(1) }); K.forEach((k, i) => { g.arrow(O, k, { c: cs[i], w: 4, o: at(1) }); g.text(W[i], k, { dy: k[1] > 0 ? -11 : 12, size: 12, c: cs[i], o: at(1) }); if (at(2) > 0) g.line([O, by(dot(q, k) / dot(q, q), q)], { c: cs[i], w: i === 1 ? 7 : 4, o: 0.5 * at(2) }); if (at(2) > 0) g.line([k, by(dot(q, k) / dot(q, q), q)], { c: cs[i], w: 1.2, dash: true, o: at(2) }); }); g.arrow(O, q, { c: 'yellow', w: 5, o: at(1) }); }, false);
      const b = at(2); W.forEach((w, i) => { const y = 56 + 38 * i; g.text(w, [196, y + 10], { size: 13, align: 'right', c: cs[i], o: b }); g.tex(`${n1(S[i])}`, [219, y + 10], { size: 13, o: b * (1 - 0) }); g.rect(238, y, 30, 20, { c: 'faint', w: 1, fill: 0.2, o: at(3) }); g.rect(238, y, 30 * P[i] * during(at(3), 0, 1), 20, { c: cs[i], w: 0, fill: 0.9, o: at(3) }); });
      g.panel([282, 40, 110, 165], [-2, 2, -3, 3], () => { const o = at(4); g.rect(-2, -3, 4, 6, { c: 'faint', w: 1.5, fill: 0.15, o }); VV.forEach((p, i) => { g.dot(p, { c: cs[i], r: 5, o }); g.line([p, out], { c: cs[i], w: 5 * P[i], o: 0.6 * o }); }); g.dot(out, { c: 'yellow', r: 7, o }); }, false);
      hud(g); g.text('query and keys', [85, 24], { size: 13, c: 'soft', o: at(1) }); g.text('score, share', [226, 24], { size: 13, c: 'soft', o: b }); g.text('values', [337, 24], { size: 13, c: 'soft', o: at(4) }); g.text(W.map((w, i) => `${w} ${Math.round(100 * P[i])}%`).join('   '), [200, 232], { size: 14, o: at(3) }); g.tex(at(5) > 0 ? `\\text{scores} \\times ${n1(sc)}` : '\\operatorname{softmax}(\\text{scores})', [200, 266], { c: 'yellow', o: at(3) });
    },
  },
  34.4: {
    title: 'Backpropagation: blame flows backwards', view: [0, 400, 300, 0], stretch: true,
    beats: [
      { say: 'A tiny network: multiply by $w_1$, bend, multiply by $w_2$, compare with the target 1. Run it forwards and keep every number on the way.', move: 6 },
      { say: 'The loss is 4. Which weight is to blame? We need the slope of the loss with respect to each. Start at the end: $L = (y - 1)^2$, so $\\frac{dL}{dy} = 2(y - 1) = 4$.', move: 3 },
      { say: 'Step back. $y = w_2h$, so a change in $h$ counts $w_2 = 3$ times: $\\frac{dL}{dh} = 4 \\cdot 3 = 12$. The bend lets it through, with slope 1 here.', move: 5 },
      { say: 'Each weight collects what arrives from behind times what it was fed: $\\frac{dL}{dw_2} = 4 \\cdot h = 4$ and $\\frac{dL}{dw_1} = 12 \\cdot x = 24$.', move: 4 },
      { say: 'That is the chain rule. With layers of many numbers, each factor is a matrix, and the slope is a long product of them.' },
      { say: 'Multiply it from the loss end and there is only ever a vector times a matrix. One pass back costs about as much as one pass forward, for all weights together.', move: 5 },
      { say: 'Change the weights. When does the bend cut off the blame completely?' },
    ],
    controls: [slider('a', '$w_1$', -1, 1.5, 0.1, 0.8, n1), slider('b', '$w_2$', -2, 3, 0.1, 2, n1)],
    draw(g, at, v) {
      const end = at(6), x = 2, w1 = mix(0.5, v.a, end), w2 = mix(3, v.b, end), a = w1 * x, h = Math.max(a, 0), y = w2 * h, L = (y - 1) ** 2, dy = 2 * (y - 1), dh = dy * w2, da = a > 0 ? dh : 0, X = [30, 110, 190, 270, 350], f = (t) => String(Math.round(t * 100) / 100), names = ['x', 'a', 'h', 'y', 'L'], vals = [x, a, h, y, L], ops = ['\\times w_1', '\\text{bend}', '\\times w_2', '(y - 1)^2'], F = at(0);
      X.forEach((q, i) => { const o = during(F, i / 6, i / 6 + 0.3); g.circle([q, 110], 24, { c: 'blue', w: 2, fill: 0.15, o }); g.tex(f(vals[i]), [q, 110], { size: 15, o }); g.tex(names[i], [q, 72], { c: 'soft', o }); if (i) { g.arrow([X[i - 1] + 26, 110], [q - 26, 110], { c: 'blue', w: 3, o }); g.tex(ops[i - 1], [(X[i - 1] + q) / 2, 74], { size: 12, c: 'soft', o }); } });
      const back = [[3, dy, during(at(1), 0, 1)], [2, dh, during(at(2), 0, 0.5)], [1, da, during(at(2), 0.5, 1)]], pulse = at(5) > 0 && end === 0 ? at(5) : -1; back.forEach(([i, val, o]) => { g.arrow([X[i + 1] - 27, 168], [X[i] + 27, 168], { c: 'red', w: 3, o }); g.tex(f(val), [X[i], 168], { c: 'red', size: 17, o }); }); if (pulse >= 0) g.dot([mix(X[4], X[0], pulse), 110], { c: 'red', r: 7, o: pulse < 1 ? 1 : 0 }); hud(g); g.text('slope of the loss', [386, 194], { align: 'right', size: 12, c: 'red', o: at(1) });
      const w = at(3); g.tex(`\\frac{dL}{dw_2} = ${f(dy)} \\cdot ${f(h)} = {${f(dy * h)}}`, [212, 236], { align: 'left', size: 12.5, c: 'yellow', o: w }); g.tex(`\\frac{dL}{dw_1} = ${f(da)} \\cdot ${f(x)} = {${f(da * x)}}`, [18, 236], { align: 'left', size: 12.5, c: 'yellow', o: w }); g.tex(`w_1 = ${n1(w1)}`, [70, 34], { size: 15, c: 'green' }); g.tex(`w_2 = ${n1(w2)}`, [230, 34], { size: 15, c: 'green' }); const m = during2(at, 4, 6); g.tex('\\frac{dL}{dx} = \\frac{dL}{dy}\\, W_2\\, D\\, W_1', [200, 278], { size: 14, o: m });
    },
  },
  34.5: {
    title: 'A little weight decay steadies the answer', view: [-2.4, 4.4, -2.1, 3],
    beats: [
      { say: 'Two features that say almost the same thing. Each point here is a choice of weights $(w_1, w_2)$, and the rings show the squared error: a long, nearly flat valley.' },
      { say: 'Along the valley the error hardly changes. So a little noise in the data moves the best point a long way.', move: 6 },
      { say: 'Ridge regression adds a price for long weights: $\\lambda\\|\\vec w\\|^2$, circles about the origin.', move: 3 },
      { say: 'The sum of the two is a rounder bowl. Its lowest point sits closer to the origin, and now noise moves it only a little.', move: 6 },
      { say: 'In the equations: $(X^{\\mathsf T}X + \\lambda I)\\vec w = X^{\\mathsf T}\\vec y$. Every eigenvalue goes up by $\\lambda$, so none is near 0, and the matrix can always be inverted.' },
      { say: 'The price is a bias: the answer is a bit too small. A weak direction with eigenvalue $s$ is shrunk by $\\frac{s}{s + \\lambda}$, a strong one far less.', move: 4 },
      { say: 'Set $\\lambda$ and the noise. How much does the yellow point still wander?' },
    ],
    controls: [slider('l', '$\\lambda$', 0, 2, 0.05, 0.3, n2), slider('n', 'noise', -1, 1, 0.05, 0.5, n2)],
    draw(g, at, v) {
      const end = at(6), l = mix(0.5 * at(3) + 0.5 * at(5), v.l, end), nz = mix(Math.sin(2 * Math.PI * at(1)) + Math.sin(2 * Math.PI * at(3)) * 1, v.n, end), u = ray(45), w = ray(-45), s1 = 4, s2 = 0.18, c1 = 1.9, c2 = 0.5 + 1.5 * nz, ls = add(by(c1, u), by(c2, w)), rd = add(by((c1 * s1) / (s1 + l), u), by((c2 * s2) / (s2 + l), w)), S = [(s1 + s2) / 2, (s1 - s2) / 2, (s1 + s2) / 2], hs = [0.15, 0.6, 1.4, 2.6];
      g.axes({ step: 1, o: 0.5, x: [-2.3, 4.3], y: [-2, 2.9] }); const fade = 1 - 0.65 * at(3); rings(g, S, ls, hs, { c: 'blue', w: 1.6, o: 0.8 * fade * at(0) }); [0.7, 1.4, 2.1].forEach((r) => g.circle(O, r, { c: 'pink', w: 1.5, o: 0.6 * at(2) * fade })); if (at(3) > 0) rings(g, [S[0] + l, S[1], S[2] + l], rd, hs, { c: 'yellow', w: 2, o: 0.8 * at(3) }); g.dot(ls, { c: 'blue', r: 6 }); g.dot(rd, { c: 'yellow', r: 7, o: at(3) }); g.line([ls, rd], { c: 'soft', dash: true, w: 1.5, o: at(3) });
      note(g, `\\text{eigenvalues } ${n2(s1 + l)},\\ ${n2(s2 + l)}`, 386, 24, 175, { align: 'right', size: 15, o: at(4) }); note(g, `\\text{shrunk by } ${n2(s1 / (s1 + l))},\\ ${n2(s2 / (s2 + l))}`, 386, 48, 175, { align: 'right', size: 15, c: 'yellow', o: at(5) });
    },
  },
  34.6: {
    title: 'Why the gradient points straight uphill', view: [-3.3, 6.7, -3.6, 3.9],
    beats: [
      { say: 'You stand on a slope. The gradient $\\nabla L$ holds the two slopes you would feel going east and going north.', move: 3 },
      { say: 'Go a small step in any other direction $\\vec u$ of length 1. Some of it is east, some north, so the height changes at the rate $\\nabla L \\cdot \\vec u$.', move: 4 },
      { say: 'Turn $\\vec u$ all the way round. The rate is $\\|\\nabla L\\|\\cos\\theta$, so it traces a cosine wave.', move: 7 },
      { say: 'It is largest where $\\vec u$ points along $\\nabla L$: that is the steepest way up. Opposite, $-\\nabla L$ is the steepest way down.', move: 5 },
      { say: 'At a right angle the rate is 0. That is the direction of the level line, so the gradient always crosses level lines squarely.', move: 4 },
      { say: 'Steepest here is a local promise. It says nothing about the shortest route to the bottom, as a zigzag shows.' },
      { say: 'Turn $\\vec u$. For which directions do you go down at all?' },
    ],
    controls: [slider('t', 'direction of u', 0, 360, 1, 160, deg)],
    draw(g, at, v) {
      const end = at(6), G = [1.6, 1.1], a = (Math.atan2(1.1, 1.6) * 180) / Math.PI, t = mix(20 + 360 * at(2) + mix(0, a - 20 + 180 * 0, during(at(3), 0, 0.4)) + 180 * during(at(3), 0.5, 1) + 90 * at(4) + 60 * at(5), v.t, end), u = ray(t, 1.5), rate = dot(G, ray(t)), P = [-0.9, 0];
      for (let i = -4; i <= 4; i++) { const m = add(P, by(i * 0.62, by(1 / len(G), G))); g.line([add(m, by(-3.4, ray(a + 90))), add(m, by(3.4, ray(a + 90)))].map((p) => [Math.min(p[0], 2.6), p[1]]), { c: 'blue', w: i ? 1.2 : 2, o: i ? 0.35 : 0.8 }); } g.arrow(P, add(P, [G[0], 0]), { c: 'green', w: 3, o: at(0) * (1 - 0.6 * at(1)) }); g.arrow(add(P, [G[0], 0]), add(P, G), { c: 'pink', w: 3, o: at(0) * (1 - 0.6 * at(1)) }); g.arrow(P, add(P, G), { c: 'yellow', w: 5, upto: at(0) }); g.circle(P, 1.5, { c: 'soft', w: 1, o: at(1) }); g.arrow(P, add(P, u), { c: rate >= 0 ? 'ink' : 'red', w: 4, o: at(1) }); g.dot(P, { c: 'ink', r: 5 });
      const X = (d) => 3.1 + (3.4 * d) / 360, k = Math.max(at(2), 0); g.line([[3.1, 0], [6.5, 0]], { c: 'soft', w: 1.5, o: k }); g.line(Array.from({ length: 73 }, (_, i) => [X(5 * i), dot(G, ray(5 * i))]), { c: 'yellow', w: 2.5, upto: k }); const tt = ((t % 360) + 360) % 360; g.dot([X(tt), rate], { c: rate >= 0 ? 'ink' : 'red', r: 7, o: k }); note(g, `\\nabla L \\cdot \\vec u = {${n2(Math.abs(rate) < 0.005 ? 0 : rate)}}`, 386, 24, 130, { align: 'right', c: rate >= 0 ? 'ink' : 'red', o: at(1) }); note(g, '\\nabla L', 14, 24, 40, { c: 'yellow', o: at(0) }); words(g, 'rate all the way round', 246, 270, { size: 13, c: 'soft', o: k });
    },
  },
  34.7: {
    title: 'Arithmetic with words', view: [-0.3, 9.7, -0.2, 7.3],
    beats: [
      { say: 'A model stores each word as a vector, learned from the company the word keeps. Words used in similar ways end up close together.', move: 4 },
      { say: 'Take the difference Paris minus France. What they share cancels, and what is left is the step from a country to its capital.', move: 4 },
      { say: 'The step from Japan to Tokyo is nearly the same arrow. A relation has become a direction.', move: 4 },
      { say: 'So add it to Italy: $\\text{Italy} + (\\text{Paris} - \\text{France})$ lands close to Rome. The nearest word (in practice, by angle) is the answer.', move: 5 },
      { say: 'Why should this work? The entries grow like logarithms of how often words meet. Ratios then become differences, and “is a capital of” multiplies those odds about equally.' },
      { say: 'It is only roughly true. The steps differ a little, the starting words are left out by hand, and the prejudices in the texts become directions as well.', move: 5 },
      { say: 'Drag the starting point. Which word is nearest to the tip?' },
    ],
    state: { p: [7.4, 1.9] }, drag: [grab('p', [0.5, 8.5, 0.4, 4.2])],
    draw(g, at, v) {
      const end = at(6), W = { France: [1.5, 1.6], Paris: [2.3, 5.2], Japan: [4.3, 0.9], Tokyo: [5.2, 4.3], Italy: [6.6, 2.1], Rome: [7.3, 5.5], Peru: [8.6, 0.8], Lima: [9, 4.5] }, st = sub(W.Paris, W.France), p = mix(W.Italy, v.p, end), tip = add(p, st), caps = ['Paris', 'Tokyo', 'Rome', 'Lima'], near = caps.map((k) => [len(sub(W[k], tip)), k]).sort((a, b) => a[0] - b[0])[0][1];
      Object.entries(W).forEach(([k, q], i) => { const cap = caps.includes(k), o = during(at(0), i / 12, i / 12 + 0.4); g.dot(q, { c: cap ? 'pink' : 'green', r: 6, o }); g.text(k, q, { dy: k === 'Rome' ? -30 : cap ? -14 : 15, size: 14, c: cap ? 'pink' : 'green', o }); }); g.arrow(W.France, W.Paris, { c: 'yellow', w: 4, upto: at(1) }); g.arrow(W.Japan, W.Tokyo, { c: 'blue', w: 4, upto: during(at(2), 0, 0.6) }); g.arrow(W.Japan, add(W.Japan, st), { c: 'yellow', w: 2, dash: true, o: 0.8 * during(at(2), 0.6, 1) }); const all = at(5) * (1 - end); g.arrow(W.Italy, W.Rome, { c: 'blue', w: 3, upto: all, o: all }); g.arrow(W.Peru, W.Lima, { c: 'blue', w: 3, upto: all, o: all });
      g.arrow(p, tip, { c: 'yellow', w: 4, upto: at(3) }); g.dot(tip, { c: 'yellow', r: 5, o: during(at(3), 0.8, 1) }); g.circle(W[near], 0.45, { c: 'ink', w: 2, o: during(at(3), 0.8, 1) }); note(g, '\\ln\\frac{p}{q} = \\ln p - \\ln q', 14, 26, 130, { t: 36, size: 15, o: during2(at, 4, 5) }); words(g, `nearest: ${near}`, 386, 20, { align: 'right', c: 'yellow', o: during(at(3), 0.8, 1) });
    },
  },
};
