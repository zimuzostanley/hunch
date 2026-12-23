// Chapter 8, deeper pass. "What must be true" is tested on many random functions that fit what is given; extremes are found by
// comparing the values on the interval with those on its closure; arguments are recomputed line by line.
import { fun, get } from './kit.js';
import { assert, flawIs, firstBad, near, only, val } from './dkit.js';
import { seeded } from '../../../site/books/kit.js';

const rnd = seeded(77), rand = (a, b) => a + (b - a) * rnd();
/** Random functions on [a, b] as lists of [x, y] joined by straight lines; when broken, some points are simply displaced, or the values run off near one. */
const sketch = (a, b, A, B, broken, lo, hi) => { const n = 12, pts = []; for (let i = 0; i <= n; i++) pts.push([a + ((b - a) * i) / n, i === 0 ? A : i === n ? B : rand(lo, hi)]); return { pts, broken }; };
const line = ({ pts }, x) => { let i = 1; while (i < pts.length - 1 && pts[i][0] < x) i++; const [[p, u], [q, w]] = [pts[i - 1], pts[i]]; return u + ((w - u) * (x - p)) / (q - p); };
const hits = ({ pts }, N) => { let c = 0; for (let i = 1; i < pts.length; i++) { const [u, w] = [pts[i - 1][1], pts[i][1]]; if ((u - N) * (w - N) < 0 || w === N) c++; } return c; };
const cased = (tex) => { const [[a, b], p] = [get(tex, /\\begin\{cases\} (-?\d+) & .*? \\\\ (-?\d+) &/).map(Number), Number(get(tex, /x < (-?\d+)/)[0])]; return (x) => (x < p ? a : b); };
const starts = (q, words) => words.every((w, i) => q.lines[i].includes(w));

export default {
  'classify-break': [
    (q) => { const n = [...q.ask.matchAll(/f\(x\) \\to (-?\d+)/g)].map((m) => Number(m[1])), v = q.ask.match(/f\(-?\d+\) = (-?\d+)/), V = v ? Number(v[1]) : null; const want = n[0] === n[1] ? (V === n[0] ? /already/ : /^Changing one value/) : V === n[0] ? /left only/ : V === n[1] ? /right only/ : /neither side/; return only(q, (o) => want.test(o)); },
    (q) => { const [t] = get(q.ask, /f\(x\) = (.*?)\$ has no value/), f = fun(t), at = []; for (let x = -9; x <= 9; x++) if (!Number.isFinite(f(x))) at.push(x); assert.equal(at.length, 2); const tame = at.find((x) => Math.abs(f(x + 1e-6)) < 1e4), wild = at.find((x) => x !== tame); return { near: [tame, (f(tame + 1e-4) + f(tame - 1e-4)) / 2, wild], tol: 1e-5 }; },
    (q, [k]) => { const [g, f] = get(q.ask, /g\(x\) = (.*?)\$ and \$f\(u\) = (.*?)\$/), G = cased(g), p = Number(get(g, /x < (-?\d+)/)[0]), F = (kk) => fun(f, 'u', { k: kk }); return near(F(k)(G(p - 1)), F(k)(G(p + 1))) && !near(F(k + 1)(G(p - 1)), F(k + 1)(G(p + 1))); },
  ],
  'ivt-proofs': [
    (q) => { const [a, b] = get(q.ask, /\[(-?\d+), (-?\d+)\]/).map(Number), v = [...q.ask.matchAll(/\$f\((-?\d+)\) = (-?\d+)\$/g)].map((m) => Number(m[2])), broken = /nothing says/.test(q.ask), no = q.ask.match(/f\(x\) = (-?\d+)\$ has no solution/), M = []; // functions that fit
      for (let i = 0; i < 300; i++) { const wide = i % 3 ? 3 : 25, B = no ? null : v[1], A = v[0]; let s; if (no) { const N = Number(no[1]), [lo, hi] = A < N ? [N - 30, N - 0.01] : [N + 0.01, N + 30]; s = sketch(a, b, A, rand(lo, hi), false, lo, hi); } else s = sketch(a, b, A, B, broken, Math.min(A, B) - wide * (i % 4 ? 1 : 0), Math.max(A, B) + wide * (i % 4 ? 1 : 0)); if (broken) { s.jump = true; s.tall = i % 2; } M.push(s); }
      const truth = (o) => { let m; if ((m = o.match(/f\(c\) = (-?\d+)\$ for (at least|exactly) one/))) { const N = Number(m[1]); return !broken && M.every((s) => (m[2] === 'exactly' ? hits(s, N) === 1 : hits(s, N) >= 1)); } if ((m = o.match(/f\(x\) (\\le|<|>) (-?\d+)\$ for every/))) { const N = Number(m[2]); return M.every((s) => s.pts.every(([, y]) => (m[1] === '<' ? y < N : m[1] === '>' ? y > N : y <= N))); } if (/largest value/.test(o)) return !broken; if ((m = o.match(/^\$f\((-?\d+)\) = (-?[\d.]+)\$$/))) return M.every((s) => near(line(s, Number(m[1])), Number(m[2]), 1e-6)); return null; };
      const t = q.options.map(truth), none = !t.some((x) => x === true); return only(q, (o, i) => (t[i] === null ? none : t[i])); },
    (q) => { const c = q.claim; if (/g\(c\) = c/.test(c)) return starts(q, ['Let $h(x)', 'Since $g(', 'If either', 'Then by', 'For that $c$']); if (/never 0/.test(c)) return starts(q, ['Suppose instead', 'in fact', 'Now $f$', 'gives a $c$', 'contradicts']);
      if (/\\frac/.test(c)) { const [t] = get(c, /f\(c\) = (.*?)\$ for/), g = (u, w) => { let k = 0; return val(t.replace(/f\(-?\d+\)/g, () => (k++ ? '(W)' : '(U)')), { U: u, W: w }); }; return [[1, 5], [7, -2], [-3, -9]].every(([u, w]) => g(u, w) > Math.min(u, w) && g(u, w) < Math.max(u, w)) && near(g(4, 4), 4) && starts(q, ['suppose first', 'Otherwise', 'Replacing', 'So $N$', 'By the intermediate']); }
      const [A, B, H] = get(c, /\[(-?\d+), (-?\d+)\]\$ and .*f\(c \+ (\d+)\)/).map(Number), L = B - A; assert.equal(L, 2 * H); const f = (x) => Math.sin((2 * Math.PI * x) / L) + 0.4 * Math.cos((6 * Math.PI * x) / L), D = (x) => f(x + H) - f(x); assert.ok(near(D(A), -D(A + H), 1e-9)); return starts(q, ['Let $D(x)', 'Then $D(', 'these add to 0', 'So either', 'For that']); },
    (q) => { const [t] = get(q.lines[0], /h\(x\) = (.*?)\$/), h = fun(t), [lo, hi] = get(q.claim, /between \$(-?\d+)\$ and \$(-?\d+)\$/).map(Number), xs = Array.from({ length: 4001 }, (_, i) => lo + ((hi - lo) * i) / 4000), pole = xs.some((x) => !(Math.abs(h(x)) < 1e3)); let roots = 0; for (let i = 1; i < xs.length; i++) { const [u, w] = [h(xs[i - 1]), h(xs[i])]; if (u * w < 0 && Math.abs(u) < 50 && Math.abs(w) < 50) roots++; else if (w === 0 && i < xs.length - 1) roots++; }
      const opp = h(lo) * h(hi) < 0, bad = firstBad(q, (l, i) => { if (i === 0) return !pole; if (i === 1) return get(l, /= (.*?)\$ and \$h\(-?\d+\) = (.*?)\$/).every((s, j) => near(val(s), h(j ? hi : lo))); if (/same sign/.test(l)) { assert.ok(!opp && roots === 2); return false; } if (/opposite signs/.test(l)) return opp; return !/exactly one/.test(l); });
      if (/has a solution/.test(q.claim)) assert.equal(roots > 0, bad < 0, 'the claim'); return flawIs(q, bad, bad < 0 ? null : bad === 0 ? /not defined/ : bad === 2 ? /come back/ : /at least one/); },
    (q) => { const [p, r, N] = get(q.claim, /f\(-?\d+\) = (-?\d+)\$ and \$f\(-?\d+\) = (-?\d+)\$, then \$f\(c\) = (-?\d+)/).map(Number); return p < N && N < r && starts(q, ['least upper bound $c$', `f(c) < ${N}`, 'right of $c$', `f(c) > ${N}`, 'less than $c$', 'Neither']); },
  ],
  'extremes-attained': [
    (q) => { const [t, l, lo, hi, r] = get(q.ask, /f\(x\) = (.*?)\$ do on the interval \$([[(])(-?\d+), (-?\d+)([\])])\$/), f = fun(t), A = Number(lo), B = Number(hi), inner = Array.from({ length: 6 * 840 - 1 }, (_, i) => f(A + ((B - A) * (i + 1)) / (6 * 840))), ends = [f(A), f(B)], shown = [...inner, ...(l === '[' ? [ends[0]] : []), ...(r === ']' ? [ends[1]] : [])], got = (pickBest) => { const e = pickBest(...inner, ...ends.map((x) => (Number.isFinite(x) ? x : NaN)).filter((x) => !Number.isNaN(x))); return shown.some((y) => Math.abs(y - e) < 1e-9) && !(Math.abs(inner[0]) > 500 && Math.sign(inner[0]) === Math.sign(e) && Math.abs(e) > 500); };
      const big = got(Math.max), small = got(Math.min); return only(q, (o) => o === (big ? (small ? 'It attains both a largest and a smallest value' : 'It attains a largest value but no smallest') : small ? 'It attains a smallest value but no largest' : 'It attains neither')); },
    (q) => { const k = [...q.ask.matchAll(/f\((-?\d+)\) = (-?\d+)/g)].map((m) => [Number(m[1]), Number(m[2])]), [x] = get(q.ask, /could be \$f\((-?\d+)\)\$/).map(Number); return only(q, (o) => { const p = [...k, [x, Number(o.replace(/\$/g, ''))]].sort((a, b) => a[0] - b[0]).map((u) => u[1]); return (p[0] < p[1] && p[1] < p[2]) || (p[0] > p[1] && p[1] > p[2]); }); },
  ],
};
