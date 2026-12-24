// Helpers for the deeper pass on the signal processing book: problem builders, pictures, and a little DSP.
import { choices, frac, gcd, int, lcm, mod, nonzero, pick, round, sample, shuffle } from '../kit.js';
export { choices, frac, gcd, int, lcm, mod, nonzero, pick, round, sample, shuffle };

export const { PI, abs, atan2, ceil, cos, exp, floor, hypot, log, log10, log2, max, min, sign, sin, sqrt, tan } = Math, TAU = 2 * PI, RAD = PI / 180;
export const range = (n, f = (i) => i) => Array.from({ length: n }, (_, i) => f(i));
export const sum = (a) => a.reduce((s, x) => s + x, 0), dot = (a, b) => sum(a.map((x, i) => x * b[i])), en = (a) => dot(a, a);
export const conv = (x, h) => range(x.length + h.length - 1, (n) => sum(h.map((c, k) => c * (x[n - k] ?? 0))));
export const list = (r, n, lo, hi) => range(n, () => int(r, lo, hi));
export const seq = (a) => `(${a.join(', ')})`;
/** Numbers without float noise: fx(0.30000000004) is 0.3. */
export const fx = (x, d = 3) => String(round(x, d));
const group = (comma) => (n) => { const [a, b] = String(round(n, 3)).split('.'); return a.replace(/\B(?=(\d{3})+$)/g, comma) + (b ? `.${b}` : ''); };
/** 12{,}000 inside TeX, and 12,000 in plain words. */
export const big = group('{,}'), say = group(',');
/** 3\cos(t) - x + 2, from [[3, '\\cos(t)'], [-1, 'x'], [2, '']]. */
export const terms = (t) => t.filter(([c]) => c).map(([c, s], i) => `${c < 0 ? (i ? ' - ' : '-') : i ? ' + ' : ''}${abs(c) === 1 && s ? '' : fx(abs(c))}${s}`).join('') || '0';
export const cx = (a, b) => terms([[a, ''], [b, 'j']]);
export const plus = (a) => a.map((x, i) => (i ? (x < 0 ? ` - ${fx(-x)}` : ` + ${fx(x)}`) : `${fx(x)}`)).join('');
/** Multiples of pi: piFrac(3, 4) is \frac{3\pi}{4}. */
export const piFrac = (a, b = 1) => { if (!a) return '0'; const g = gcd(a, b), n = a / g, d = b / g, t = `${abs(n) === 1 ? '' : abs(n)}\\pi`; return `${n < 0 ? '-' : ''}${d === 1 ? t : `\\frac{${t}}{${d}}`}`; };
/** A difference equation or FIR in words: taps [1, -2] is x[n] - 2x[n-1]. */
export const lag = (c, s = 'x') => terms(c.map((v, k) => [v, `${s}[n${k ? ` - ${k}` : ''}]`]));
export const ordinal = (n) => ['first', 'second', 'third', 'fourth', 'fifth', 'sixth'][n];
export const cap = (s) => s[0].toUpperCase() + s.slice(1);

// ---------- Complex numbers as [re, im].
export const C = {
  add: ([a, b], [c, d]) => [a + c, b + d], sub: ([a, b], [c, d]) => [a - c, b - d], mul: ([a, b], [c, d]) => [a * c - b * d, a * d + b * c],
  div: ([a, b], [c, d]) => { const m = c * c + d * d; return [(a * c + b * d) / m, (b * c - a * d) / m]; }, conj: ([a, b]) => [a, -b], abs: ([a, b]) => hypot(a, b), arg: ([a, b]) => atan2(b, a),
  polar: (m, t) => [m * cos(t), m * sin(t)], scale: ([a, b], k) => [a * k, b * k],
};
/** The DFT with no scale factor, as a list of [re, im]. */
export const dft = (x) => range(x.length, (k) => x.reduce((s, v, n) => C.add(s, C.scale(C.polar(1, (-TAU * ((k * n) % x.length)) / x.length), v)), [0, 0]));
/** H at angle w for y[n] = sum b x[n-k] - sum a y[n-k]; a[0] is 1. */
export const response = (b, a, w) => { const at = (c) => c.reduce((s, v, k) => C.add(s, C.polar(v, -w * k)), [0, 0]); return C.div(at(b), at(a)); };
/** Runs y[n] = sum b x[n-k] - sum_{k>=1} a y[n-k] from rest. */
export const filter = (b, a, x) => { const y = []; x.forEach((_, n) => { y[n] = sum(b.map((c, k) => c * (x[n - k] ?? 0))) - sum(a.slice(1).map((c, k) => c * (y[n - k - 1] ?? 0))); }); return y; };

// ---------- Problems.
export const num = (ask, answer, steps, more) => ({ kind: 'num', ask, answer, steps, ...more });
export const nums = (ask, fields, steps, more) => ({ kind: 'nums', ask, fields: fields.map(([label, answer, near]) => ({ label, answer: near ? answer : round(answer, 6), ...(near && { near }) })), steps, ...more });
export const txt = (ask, answer, hint, steps, more) => ({ kind: 'text', ask, answer, hint, steps, ...more });
/** A choice: the right one, and wrong ones from real mistakes. null when fewer than three wrong ones differ. */
export const pk = (r, ask, right, wrongs, steps, more) => { const c = choices(r, right, wrongs); return c && { kind: 'pick', ask, ...c, steps, ...more }; };
/** One true statement among three false ones (or the reverse). Each is [text, true?, why]. data.st keeps the truth for the tests. */
export const which = (r, ask, st, { want = true, lead = [], q, ...more } = {}) => {
  const a = shuffle(r, st.filter((x) => !!x[1] === want))[0], b = shuffle(r, st.filter((x) => !!x[1] !== want)).slice(0, 3); if (!a || b.length < 3) return null;
  const all = shuffle(r, [a, ...b]); if (new Set(all.map((x) => x[0])).size < 4) return null;
  return { kind: 'pick', ask: `${ask} ${q ?? `Which statement is ${want ? 'true' : 'false'}?`}`, options: all.map((x) => x[0]), right: all.indexOf(a), steps: [...lead, `${want ? 'True' : 'False'}: ${a[0]} ${a[2]}`, ...b.map((x) => `${want ? 'Not true' : 'True'}: ${x[0]} ${x[2]}`)].slice(0, 6), ...more, data: { ...(more.data ?? {}), st: all.map((x) => ({ ok: !!x[1], k: x[3] })), want } };
};
/** A table of n statements, each [text, true?, why, key]: type the letters of the true ones. `need` forces at least that many of each kind in the bank. */
export const tick = (r, ask, st, { n = 4, lead = [], head = 'Statement', word = 'true', ...more } = {}) => {
  const all = sample(r, st, n); if (all.length < n || new Set(all.map((x) => x[0])).size < n) return null;
  return { kind: 'text', ask: `${ask} Type the letters in order, or the word none.`, show: { table: { head: ['', head], rows: all.map((x, i) => ['ABCDE'[i], x[0]]) } }, answer: all.map((x, i) => (x[1] ? 'ABCDE'[i] : '')).filter(Boolean).join(' ') || 'none', hint: 'like A C, or none', steps: [...lead, ...all.map((x, i) => `${'ABCDE'[i]} is ${x[1] ? word : `not ${word}`}. ${x[2]}`)].slice(0, 6), ...more, data: { ...(more.data ?? {}), st: all.map((x) => ({ ok: !!x[1], k: x[3] })) } };
};
/** Find the first line that fails. reasons[0] is the true reason; bad is -1 when every line holds. */
export const flaw = (r, claim, lines, bad, reasons, steps, more = {}) => { const because = shuffle(r, reasons.slice(0, 3)); return { kind: 'flaw', ask: 'Find the first line that does not follow, and say why.', claim, lines, bad, because, right: bad < 0 ? -1 : because.indexOf(reasons[0]), steps, ...more }; };
/**
 * A derivation with one of several possible slips. good: the sound lines. slips: [{ at, lines (the whole tail from `at`), why, fix }].
 * About one time in `clean` there is no slip. Wrong reasons are the whys of other slips, or `spare`.
 */
export const slip = (r, claim, good, slips, { spare = [], clean = 7, lead = [], ...more } = {}) => {
  const none = r() < 1 / clean, s = none ? null : pick(r, slips), others = shuffle(r, [...new Set([...slips.filter((x) => x !== s).map((x) => x.why), ...spare])].filter((w) => w !== s?.why));
  if (others.length < (none ? 3 : 2)) return null;
  const lines = none ? good : [...good.slice(0, s.at), ...s.lines]; if (new Set(lines).size !== lines.length) return null;
  return flaw(r, claim, lines, none ? -1 : s.at, none ? others.slice(0, 3) : [s.why, ...others.slice(0, 2)], none ? [...lead, 'Every line follows from the one before, and the claim holds.'] : [...lead, `Line ${s.at + 1} is the first that fails. ${s.why}`, ...(s.fix ? [`It should read: ${s.fix}`] : [])], { ...more, data: { ...(more.data ?? {}), bad: none ? -1 : s.at, slip: none ? null : s.k ?? slips.indexOf(s) } });
};
export const order = (claim, lines, steps, more = {}) => ({ kind: 'order', ask: 'Put the lines in the order that proves the claim.', claim, lines, steps, ...more });

// ---------- Pictures. Every curve is drawn in one colour, so several traces are told apart by where they sit.
const tidy = (pts) => pts.map(([x, y]) => [round(x, 4), round(y, 4)]);
/** A function as a curve. */
export const curve = (f, a, b, n = 140) => tidy(range(n + 1, (i) => { const x = a + ((b - a) * i) / n; return [x, f(x)]; }));
/** Sticks from the baseline: one zig-zag line. */
export const sticks = (ys, x = (i) => i, base = 0) => tidy(ys.flatMap((y, i) => [[x(i), base], [x(i), base + y], [x(i), base]]));
const span = (vals, pad = 0.12) => { const lo = min(0, ...vals), hi = max(0, ...vals), d = (hi - lo || 1) * pad; return [round(lo - (lo < 0 ? d : 0), 3), round(hi + d, 3)]; };
/** Samples as sticks with dots. opts.x maps index to position; opts.y fixes the range. */
export const stemPlot = (ys, { x = (i) => i, y, xr, labels } = {}) => { const xs = ys.map((_, i) => x(i)), d = (xs.at(-1) - xs[0]) / max(1, ys.length - 1) || 1; return { plot: { x: xr ?? [round(xs[0] - d / 2, 4), round(xs.at(-1) + d / 2, 4)], y: y ?? span(ys), curves: [sticks(ys, x)], points: ys.map((v, i) => [round(x(i), 4), round(v, 4), ...(labels?.[i] ? [labels[i]] : [])]) } }; };
/** One or more functions or point lists on shared axes. */
export const linePlot = (fs, a, b, { y, n = 140, points = [] } = {}) => { const curves = fs.map((f) => (typeof f === 'function' ? curve(f, a, b, n) : tidy(f))); return { plot: { x: [a, b], y: y ?? span(curves.flat().map((p) => p[1])), curves, points } }; };
/**
 * Up to five traces stacked on the gridlines marked 1, 2, 3 ... of the y axis (trace 1 is the lowest).
 * Each is a function on [a, b], or { stems: [...] } spread evenly over [a, b]. Each is scaled to fit its own band.
 */
export const stack = (traces, a, b, { n = 140, same = false, floor0 = true } = {}) => {
  const shapes = traces.map((t) => (typeof t === 'function' ? curve(t, a, b, n) : t.stems ? sticks(t.stems, (i) => a + ((b - a) * (i + 0.5)) / t.stems.length) : t)), peak = (s) => max(1e-9, ...s.map((p) => abs(p[1]))), all = max(...shapes.map(peak));
  return { plot: { x: [a, b], y: [0.45, traces.length + 0.75], curves: shapes.map((s, i) => { const lo = min(...s.map((p) => p[1])), k = (lo < -1e-9 || !floor0 ? 0.42 : 0.7) / (same ? all : peak(s)); return tidy(s.map(([x, y]) => [x, i + 1 + y * k])); }) } };
};
/** A pole-zero plot: the unit circle, crosses for poles, rings for zeros. Round on the page. */
export const pzPlot = (poles, zeros, { R = 1.5, points = [] } = {}) => {
  const c = 0.07, ring = (p, s) => tidy(range(25, (i) => [p[0] + s * cos((TAU * i) / 24), p[1] + s * sin((TAU * i) / 24)]));
  return { plot: { x: [round(-R * 1.441, 3), round(R * 1.441, 3)], y: [-R, R], curves: [ring([0, 0], 1), ...poles.flatMap(([x, y]) => [tidy([[x - c, y - c], [x + c, y + c]]), tidy([[x - c, y + c], [x + c, y - c]])]), ...zeros.map((z) => ring(z, c * 1.15))], points } };
};
/** A magnitude response from 0 to pi, in multiples of pi along the x axis. */
export const gainPlot = (b, a, { y, n = 160 } = {}) => linePlot([(f) => C.abs(response(b, a, f * PI))], 0, 1, { y, n });
