// Shared by the parts of the statistics book. r is always the random source.
import { int, pick, choose, shuffle, sample, round, choices, seeded } from '../kit.js';
export { int, pick, choose, shuffle, sample, round, choices, frac, fmt, gcd } from '../kit.js';

// ---------- Numbers as words
export const P = (x, d = 4) => String(round(x, d)).replace('-', '−'); // plain text
export const X = (x, d = 4) => String(round(x, d)); // inside TeX
export const big = (x) => String(x).replace(/\B(?=(\d{3})+$)/g, '{,}');
export const sum = (a) => a.reduce((s, x) => s + x, 0);
export const mean = (a) => sum(a) / a.length;
export const ss = (a) => { const m = mean(a); return sum(a.map((x) => (x - m) ** 2)); };
export const vari = (a) => ss(a) / (a.length - 1);
export const sd = (a) => Math.sqrt(vari(a));
export const asc = (a) => [...a].sort((x, y) => x - y);
export const median = (a) => { const s = asc(a), n = s.length; return n % 2 ? s[(n - 1) / 2] : (s[n / 2 - 1] + s[n / 2]) / 2; };
/** The book's quantile: position (n - 1)p from the smallest, counted from 0, read off by interpolation. */
export const quant = (a, p) => { const s = asc(a), h = (s.length - 1) * p, k = Math.floor(h + 1e-12); return k >= s.length - 1 ? s.at(-1) : s[k] + (h - k) * (s[k + 1] - s[k]); };
export const clean = (x, d = 2) => Math.abs(x * 10 ** d - Math.round(x * 10 ** d)) < 1e-7;
export const range = (n, f = (i) => i) => Array.from({ length: n }, (_, i) => f(i));
export const distinct = (a) => new Set(a).size === a.length;
export const list = (a, d = 4) => a.map((x) => P(x, d)).join(', ');
/** 1st, 2nd, 3rd, 4th, 11th, 21st. */
export const ord = (k) => `${k}${(k % 100 > 10 && k % 100 < 14) ? 'th' : ['th', 'st', 'nd', 'rd'][k % 10] ?? 'th'}`;
export const cap = (s) => s[0].toUpperCase() + s.slice(1);

// ---------- Problems
const TRIES = 1000;
/** A maker may turn a draw down by returning null. The asking again is done here, and it ends: after 1,000 refusals the draw comes from fixed seeds, and if all of those fail it is an error, not a freeze. */
/** "a 80% interval" becomes "an 80% interval", "1 weeks" becomes "1 week" and "22th" becomes "22nd", wherever a number was dropped into a sentence. */
const spoken = (q) => (typeof q === 'string' ? q.replace(/(\ba|(?:^|[.?!] )A) (?=(?:8\d*|11|18)(?:%|-|\.\d| \w+ (?:interval|chance|level)))/g, '$1n ').replace(/(?<![\d.,\]]|\bto )\b1 (minute|hour|day|second|pound|point|SD|value|unit|error|run|user|patient|request|call|order|session|build|phone|time|year|reminder|failure|week)s\b/g, '1 $1').replace(/\b(\d+)th\b/g, (_, k) => ord(k)) : Array.isArray(q) ? q.map(spoken) : q);
const said = (q) => { for (const k of ['ask', 'claim', 'lines', 'options', 'because', 'steps']) if (q[k] !== undefined) q[k] = spoken(q[k]); return q; };
export const ending = (make, where) => (r) => {
  for (let i = 0; i < TRIES; i++) { const q = make(r); if (q) return said(q); }
  for (let s = 1; s <= TRIES; s++) { const q = make(seeded(s)); if (q) return said(q); }
  throw new Error(`${where} turns down every draw`);
};
export const num = (ask, answer, steps, more = {}) => ({ kind: 'num', ask, answer: round(answer, 6), steps, ...more, ...(more.near ? { near: round(more.near, 5) } : {}) });
export const nums = (ask, fields, steps, more = {}) => ({ kind: 'nums', ask, fields: fields.map(([label, answer, near]) => ({ label, answer: round(answer, 6), ...(near ? { near: round(near, 5) } : {}) })), steps, ...more });
export const table = (head, rows) => ({ show: { table: { head, rows } } });
export const code = (lines) => ({ show: { code: Array.isArray(lines) ? lines.join('\n') : lines } });
/** One right answer and wrong ones from real mistakes; null when the wrong ones collide. */
export const pickOf = (r, ask, right, wrongs, steps, more = {}) => { const c = choices(r, right, wrongs); return c && { kind: 'pick', ask, ...c, steps, ...more }; };
/** A choice among options that keep their order (up, down, the same). */
export const fixed = (ask, options, right, steps, more = {}) => ({ kind: 'pick', ask, options, right, steps, ...more });
export const MOVES = ['It gets larger', 'It gets smaller', 'It stays the same'];
/** How long an option looks, a formula counting as five letters. */
const wide = (s) => s.replace(/\$[^$]*\$/g, 'xxxxx').length;
/** Statements to judge: items are [text, true or false, why]. One of the wanted kind is shown among three of the other. The right one is the longest only now and then, so length gives nothing away. With `flip` about half the draws ask for the wrong statement, so a sentence cannot be learned as the answer: true turns the last question into "Which statement is wrong?", and a string is used as it stands. */
export function verdict(r, ask, items, { flip, ...more } = {}, want = true) {
  if (flip && items.filter((x) => x[1]).length > 2 && r() < 0.45) { want = false; ask = ask.replace(/Which [^.?]*\?$/, () => (flip === true ? 'Which statement is wrong?' : flip)); }
  const a = items.filter((x) => x[1] === want), b = items.filter((x) => x[1] !== want); if (!a.length || b.length < 3) return null;
  let one, rest; for (let i = 0; i < 9; i++) { one = pick(r, a); rest = sample(r, b, 3); if (rest.some((x) => wide(x[0]) >= wide(one[0])) || r() < 0.2) break; }
  const options = shuffle(r, [one, ...rest]).map((x) => x[0]); if (new Set(options).size < 4) return null;
  return { kind: 'pick', ask, options, right: options.indexOf(one[0]), steps: [...new Set([one, ...rest].map((x) => x[2]))].filter(Boolean), ...more };
}
/** Statements to judge, given as pairs [true version, false version, why]. Either one true version stands among three false ones, or one false among three true ones and the question asks for the wrong statement. So any subject can turn up on either side, and only what it says decides. */
export function either(r, ask, pairs, more = {}) {
  const want = r() < 0.5, all = pairs.filter(Boolean); let four, say; if (all.length < 4) return null;
  for (let i = 0; i < 9; i++) { four = sample(r, all, 4); say = four.map((p, j) => p[(j === 0) === want ? 0 : 1]); if (say.slice(1).some((s) => wide(s) >= wide(say[0])) || r() < 0.2) break; }
  const options = shuffle(r, say); if (new Set(options).size < 4) return null;
  return { kind: 'pick', ask: want ? ask : ask.replace(/(Which|What) [^.?]*\?$/, 'Which statement is wrong?'), options, right: options.indexOf(say[0]), steps: [...new Set(four.map((p) => p[2]))], ...more };
}
export const order = (ask, claim, lines, steps, more = {}) => ({ kind: 'order', ask, claim, lines, steps, ...more });
/** A chain of reasoning with at most one broken line. parts: [good, bad, why]; bad may be missing. A line can break in several ways: then bad and why are lists of the same length. `spare` reasons are never right, so they only fill up when the lines have fewer than three. */
export function flawed(r, ask, claim, ways, spare, more = {}) {
  const parts = ways.map(([good, bad, why]) => { if (!Array.isArray(bad)) return [good, bad, why]; const i = int(r, 0, bad.length - 1); return [good, bad[i], why[i]]; });
  const can = parts.map((p, i) => (p[1] ? i : -1)).filter((i) => i >= 0), bad = r() < 0.15 ? -1 : pick(r, can);
  const lines = parts.map((p, i) => (i === bad ? p[1] : p[0])), own = [...new Set(can.map((i) => parts[i][2]))], whys = own.length > 2 ? own : [...own, ...spare];
  const because = bad < 0 ? sample(r, whys, 3) : shuffle(r, [parts[bad][2], ...sample(r, whys.filter((w) => w !== parts[bad][2]), 2)]);
  return { kind: 'flaw', ask, claim, lines, bad, because, right: bad < 0 ? -1 : because.indexOf(parts[bad][2]), steps: bad < 0 ? ['Each line follows from the ones before it, and the arithmetic checks.', 'No line fails.'] : [`Line ${bad + 1} is the first to fail. ${parts[bad][2]}`, `It should read: ${parts[bad][0]}`], ...more };
}

// ---------- Distributions
export const gauss = (r) => Math.sqrt(-2 * Math.log(1 - r() || 1e-12)) * Math.cos(2 * Math.PI * r());
export const bell = (z) => Math.exp(-z * z / 2) / Math.sqrt(2 * Math.PI);
const lgam = (x) => { const c = [76.18009172947146, -86.50532032941677, 24.01409824083091, -1.231739572450155, 0.001208650973866179, -0.000005395239384953]; let y = x, t = x + 5.5, s = 1.000000000190015; t -= (x + 0.5) * Math.log(t); for (const k of c) s += k / ++y; return -t + Math.log((2.5066282746310005 * s) / x); };
/** The regularised incomplete beta function, by its continued fraction. */
export function ibeta(x, a, b) {
  if (x <= 0) return 0; if (x >= 1) return 1; if (x > (a + 1) / (a + b + 2)) return 1 - ibeta(1 - x, b, a);
  const front = Math.exp(lgam(a + b) - lgam(a) - lgam(b) + a * Math.log(x) + b * Math.log(1 - x)) / a; let f = 1, c = 1, d = 0;
  for (let i = 0; i <= 300; i++) { const m = i >> 1, n = i === 0 ? 1 : i % 2 === 0 ? (m * (b - m) * x) / ((a + 2 * m - 1) * (a + 2 * m)) : -((a + m) * (a + b + m) * x) / ((a + 2 * m) * (a + 2 * m + 1)); d = 1 + n * d; if (Math.abs(d) < 1e-30) d = 1e-30; d = 1 / d; c = 1 + n / c; if (Math.abs(c) < 1e-30) c = 1e-30; f *= c * d; if (Math.abs(1 - c * d) < 1e-12) break; }
  return front * (f - 1);
}
/** The regularised lower incomplete gamma function. */
export function igamma(a, x) {
  if (x <= 0) return 0;
  if (x < a + 1) { let s = 1 / a, t = 1 / a; for (let n = 1; n < 500; n++) { t *= x / (a + n); s += t; if (t < s * 1e-14) break; } return s * Math.exp(-x + a * Math.log(x) - lgam(a)); }
  let b = x + 1 - a, c = 1e300, d = 1 / b, h = d; for (let i = 1; i < 500; i++) { const an = -i * (i - a); b += 2; d = an * d + b; if (Math.abs(d) < 1e-300) d = 1e-300; c = b + an / c; if (Math.abs(c) < 1e-300) c = 1e-300; d = 1 / d; h *= d * c; if (Math.abs(d * c - 1) < 1e-14) break; }
  return 1 - Math.exp(-x + a * Math.log(x) - lgam(a)) * h;
}
export const Phi = (z) => (z < 0 ? 1 - Phi(-z) : 0.5 + 0.5 * igamma(0.5, (z * z) / 2));
const solve = (f, lo, hi) => { for (let i = 0; i < 80; i++) { const m = (lo + hi) / 2; if (f(m) < 0) lo = m; else hi = m; } return (lo + hi) / 2; };
export const invPhi = (p) => solve((z) => Phi(z) - p, -9, 9);
export const tCdf = (t, df) => { const x = df / (df + t * t), half = 0.5 * ibeta(x, df / 2, 0.5); return t > 0 ? 1 - half : half; };
/** The t value with area p to its left. */
export const tInv = (p, df) => solve((t) => tCdf(t, df) - p, -400, 400);
export const chiCdf = (x, df) => igamma(df / 2, x / 2);
export const chiInv = (p, df) => solve((x) => chiCdf(x, df) - p, 0, 400);
export const fCdf = (f, d1, d2) => ibeta((d1 * f) / (d1 * f + d2), d1 / 2, d2 / 2);
export const binom = (n, k, p) => choose(n, k) * p ** k * (1 - p) ** (n - k);
export const binomUpTo = (n, k, p) => sum(range(k + 1, (i) => binom(n, i, p)));

// ---------- Pictures under a question
/** The outline of a histogram: edges and one height per bin. */
export const outline = (edges, heights) => { const pts = [[edges[0], 0]]; heights.forEach((h, i) => pts.push([edges[i], h], [edges[i + 1], h])); pts.push([edges.at(-1), 0]); return pts; };
export const plot = (x, y, curves = [], points = []) => ({ show: { plot: { x, y, curves, points } } });
export const histogram = (edges, heights, pad = 0) => plot([edges[0] - pad, edges.at(-1) + pad], [0, Math.max(...heights) * 1.12], [outline(edges, heights)]);
/** A box plot lying along the x axis at height y: [low whisker, q1, median, q3, high whisker], then outliers as points. */
export const boxCurves = ([lo, q1, md, q3, hi], y = 1, t = 0.3) => [[[lo, y], [q1, y]], [[q3, y], [hi, y]], [[q1, y - t], [q3, y - t], [q3, y + t], [q1, y + t], [q1, y - t]], [[md, y - t], [md, y + t]], [[lo, y - t / 2], [lo, y + t / 2]], [[hi, y - t / 2], [hi, y + t / 2]]];

/** Intervals lying along the x axis, one above another from the top: [low, centre, high, name]. */
export const intervals = (list, pad = 0.12, marks = []) => { const lo = Math.min(...list.map((v) => v[0]), ...marks), hi = Math.max(...list.map((v) => v[2]), ...marks), w = (hi - lo) * pad, n = list.length; return plot([round(lo - w, 2), round(hi + w, 2)], [0, n + 1], [...list.flatMap(([a, , b], i) => [[[a, n - i], [b, n - i]], [[a, n - i - 0.18], [a, n - i + 0.18]], [[b, n - i - 0.18], [b, n - i + 0.18]]]), ...marks.map((m) => [[m, 0], [m, n + 1]])], list.map(([, c, , name], i) => [c, n - i, ...(name ? [name] : [])])); };
/** The number of standard errors each way for a two-sided interval, to 3 decimals, as tables print it. */
export const zc = (level) => round(invPhi(0.5 + level / 200), 3);
export const tc = (level, df) => round(tInv(0.5 + level / 200, df), 3);
export const gb = (n) => n.toLocaleString('en-GB');

// ---------- Things to talk about
export const WHAT = [['latency', 'ms', 'requests'], ['delivery time', 'minutes', 'orders'], ['basket value', 'pounds', 'baskets'], ['session length', 'minutes', 'sessions'], ['recovery time', 'days', 'patients'], ['build time', 'seconds', 'builds'], ['call length', 'minutes', 'calls'], ['battery life', 'hours', 'phones']];
export const THINGS = [['Delivery times', 'minutes'], ['Journey times', 'minutes'], ['Order values', 'pounds'], ['Parcel weights', 'kg'], ['Call lengths', 'minutes'], ['Waiting times', 'minutes'], ['Page load times', 'ms'], ['Battery lives', 'hours'], ['Repair times', 'hours'], ['File sizes', 'MB']];
export const EVENTS = [['visitors', 'bought'], ['patients', 'recovered'], ['emails', 'were opened'], ['batteries', 'failed'], ['parcels', 'arrived late'], ['students', 'passed'], ['trials', 'succeeded'], ['seeds', 'germinated'], ['calls', 'were dropped'], ['loans', 'were repaid']];
export const SERVICES = ['checkout', 'search', 'login', 'upload', 'billing', 'profile', 'export', 'reports', 'sync', 'payments'];
