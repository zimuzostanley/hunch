// Chapter 6. Statements about two readings of a die are settled by listing the faces; candidate distribution
// functions are evaluated on a grid and tested against the three defining properties; indicator identities are
// tried on the four kinds of outcome; transformed distributions are rebuilt by pushing every value through.
// indicator-algebra[1] (order): the claim is checked numerically; the order of the lines is not checked by machine.
import { assert, range, add, close, sameLetters, firstWrong, ordered } from './tools.js';

const RULE = { flip: (n) => (w) => n + 1 - w, next: (n) => (w) => (w === n ? 1 : w + 1), swap: () => (w) => (w % 2 === 1 ? w + 1 : w - 1), half: (n) => (w) => (w <= n / 2 ? w + n / 2 : w - n / 2), halve: () => (w) => Math.round((w + 0.5) / 2) };
const frac = (s) => { const m = s.match(/\\frac\{?(\d+)\}?\{?(\d+)\}?/); return m ? m[1] / m[2] : Number(s.match(/= (\d+)/)[1]); };
const dieTruth = (n, f) => (s) => {
  const W = range(1, n), P = (t) => W.filter(t).length / n;
  if (/same distribution/.test(s)) return W.every((v) => close(P((w) => f(w) === v), 1 / n));
  if (/same random variable/.test(s)) return W.every((w) => f(w) === w);
  if (/P\(X = Y\)/.test(s)) return close(P((w) => f(w) === w), frac(s.split('P(X = Y)')[1]));
  if (/always takes the same value/.test(s)) return new Set(W.map((w) => w + f(w))).size === 1;
  if (/P\(X > Y\)/.test(s)) return close(P((w) => w > f(w)), 0.5);
  let m; if ((m = s.match(/\{Y = (\d+)\\\}\$ contains exactly one/))) return W.filter((w) => f(w) === Number(m[1])).length === 1;
  if ((m = s.match(/X \+ Y = (\d+)\\\}\$ contains (\d+)/))) return W.filter((w) => w + f(w) === Number(m[1])).length === Number(m[2]);
  return assert.fail(s);
};

/** Each candidate as a function of x, written again here. */
const FN = {
  ramp: ([a, b]) => (x) => (x < a ? 0 : x <= b ? (x - a) / (b - a) : 1), expo: ([k]) => (x) => (x < 0 ? 0 : 1 - Math.exp(-k * x)), expoAll: ([k]) => (x) => 1 - Math.exp(-k * x),
  drop: ([a, b, c, hi, lo]) => (x) => (x < a ? 0 : x < b ? hi : x < c ? lo : 1), arctan: () => (x) => 0.5 + Math.atan(x) / Math.PI, leftStep: ([a]) => (x) => (x <= a ? 0 : 1), rightStep: ([a]) => (x) => (x < a ? 0 : 1),
  short: ([a, top]) => (x) => (x < a ? 0 : top), logistic: () => (x) => 1 / (1 + Math.exp(-x)), clip: ([a]) => (x) => (x < -a ? 0 : x <= a ? x / a : 1), half: ([a]) => (x) => (x < -a ? 0 : x <= a ? (x + a) / (2 * a) : 1),
  pareto: ([a]) => (x) => (x < a ? 0 : 1 - a / x), paretoBad: ([a]) => (x) => (x <= 0 ? 0 : 1 - a / x), sine: () => (x) => (x < 0 ? 0 : x <= Math.PI ? Math.sin(x) : 1), stairs: ([a, b, p]) => (x) => (x < a ? 0 : x < b ? p : 1),
};
const isCdf = ([id, params]) => { const F = FN[id](params), grid = range(-4000, 4000).map((i) => i / 100); for (let i = 1; i < grid.length; i++) if (F(grid[i]) < F(grid[i - 1]) - 1e-12) return false; if (grid.some((x) => F(x) < -1e-12 || F(x) > 1 + 1e-12)) return false; if (F(-1e9) > 1e-6 || F(1e9) < 1 - 1e-6) return false; return range(-40, 40).every((i) => Math.abs(F(i / 2 + 1e-9) - F(i / 2)) < 1e-6) && Math.abs(F(Math.PI + 1e-9) - F(Math.PI)) < 1e-6; };

/** Each identity as [set side, arithmetic side] on indicator values a, b; `given` restricts the outcomes. */
const IND = {
  minus: [(a, b) => a && !b, (a, b) => a - a * b], unionBare: [(a, b) => a || b, (a, b) => a + b], unionMax: [(a, b) => a || b, (a, b) => Math.max(a, b)], sym: [(a, b) => a !== b, (a, b) => (a - b) ** 2], unionProd: [(a, b) => a || b, (a, b) => 1 - (1 - a) * (1 - b)], interMin: [(a, b) => a && b, (a, b) => Math.min(a, b)],
  neither: [(a, b) => !a && !b, (a, b) => 1 - a - b], square: [(a) => a, (a) => a * a], exactlyOne: [(a, b) => a !== b, (a, b) => a + b - a * b], interSum: [(a, b) => a && b, (a, b) => a + b - 1], count: [(a, b) => (a ? 1 : 0) + (b ? 1 : 0), (a, b) => a + b], compProd: [(a, b) => !a && b, (a, b) => b - a * b], diffAbs: [(a, b) => a !== b, (a, b) => a + b - 2 * a * b],
  subset: [(a, b) => b, (a, b) => a * b, (a, b) => !a || b],
};
const indHolds = (id) => { const [set, alg, given = () => true] = IND[id]; return [[0, 0], [0, 1], [1, 0], [1, 1]].filter(([a, b]) => given(a === 1, b === 1)).every(([a, b]) => Number(set(a === 1, b === 1)) === alg(a, b)); };

export default {
  'rv-as-function': [(q) => sameLetters(q, q.show.table.rows.map(([, s]) => dieTruth(q.data.n, RULE[q.data.kind](q.data.n))(s)))],
  'cdf-or-not': [
    (q) => sameLetters(q, q.data.fs.map(isCdf)),
    (q) => { const { xs, w, i, j, kind } = q.data, tot = add(w); return add(w.filter((_, k) => (kind[0] === 'c' ? xs[k] >= xs[i] : xs[k] > xs[i]) && (kind[1] === 'c' ? xs[k] <= xs[j] : xs[k] < xs[j]))) / tot; },
  ],
  'indicator-algebra': [
    (q) => sameLetters(q, q.data.ids.map(indHolds)),
    (q) => { const { p, pair, tri, u } = q.data, only = [p[0] - pair[0] - pair[1] + tri, p[1] - pair[0] - pair[2] + tri, p[2] - pair[1] - pair[2] + tri], two = pair.map((x) => x - tri); return ordered(q, [...only, ...two, tri].every((x) => x >= 0) && add(only) + add(two) + tri === u && u <= 100); },
  ],
  'gathering-masses': [
    (q) => { const { a, b, c, kind } = q.data, seen = new Map(); for (let x = -a; x <= b; x++) { const y = kind === 'abs' ? Math.abs(x - c) : kind === 'sq' ? (x - c) * (x - c) : x * x - 2 * c * x; seen.set(y, (seen.get(y) ?? 0) + 1); } return [seen.size, [...seen.values()].filter((v) => v === 1).length]; },
    (q) => { const { a, w, k } = q.data, tot = add(w); let pY = 0, roots = 0; for (let x = -a; x <= a; x++) if (x * x === k * k) { pY += w[x + a] / tot; roots++; } return firstWrong(q, (name) => ({ roots, pY })[name]); },
  ],
  'two-envelopes': [(q) => { const { q: ratio, unit, m, ask } = q.data, seen = unit * 2 ** m; let top = 0, bottom = 0; for (let k = 0; k < 60; k++) { const pk = (1 - ratio) * ratio ** k, small = unit * 2 ** k; if (small === seen) { top += 0.5 * pk * 2 * small; bottom += 0.5 * pk; } if (2 * small === seen) { top += 0.5 * pk * small; bottom += 0.5 * pk; } } return { v: top / bottom - (ask === 'gain' ? seen : 0), tol: 1e-9 }; }],
};
