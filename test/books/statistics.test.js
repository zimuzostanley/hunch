// Every statistics problem, answered a second time from the words and tables the player sees.
// Where possible by another route: data sets built to have the stated summaries, counting every
// outcome, searching for the answer, numerical maximising, or putting the answer back in.
// Weaker checks: the scenarios in design-flaws[0] and choose-a-test are matched to a list of
// expected answers written here, and formulas quoted in the question itself (the finite
// population correction, McNemar, the t interval) are simply worked out again.
import test from 'node:test';
import assert from 'node:assert/strict';
import book from '../../site/books/statistics.js';
import { seeded } from '../../site/books/kit.js';

// ---------- Tools
const add = (a) => a.reduce((x, y) => x + y, 0), upTo = (n) => [...Array(n).keys()], avg = (a) => add(a) / a.length;
const plain = (s) => String(s).replace(/\{,\}/g, '').replace(/(\d),(?=\d{3})/g, '$1').replace(/−/g, '-').replace(/£/g, '');
const all = (s) => (plain(s).match(/(?<![\w.)])-?\d+(?:\.\d+)?|(?<=[-(])\d+(?:\.\d+)?/g) || []).map(Number);
const lists = (s) => (plain(s).match(/-?\d+(?:\.\d+)?(?:, -?\d+(?:\.\d+)?){2,}/g) || []).map((x) => x.split(', ').map(Number));
const rows = (q) => q.show.table.rows.map((r) => r.map((c) => (typeof c === 'number' || /^[−-]?[\d,.]+$/.test(c) ? Number(plain(c)) : c)));
const asc = (a) => [...a].sort((x, y) => x - y);
/** Variance from pairs of values: no mean needed. */
const variance = (a) => add(a.flatMap((x, i) => a.slice(i + 1).map((y) => (x - y) ** 2))) / (a.length * (a.length - 1));
const cov = (a, b) => add(a.flatMap((x, i) => a.slice(i + 1).map((y, j) => (x - y) * (b[i] - b[i + 1 + j])))) / (a.length * (a.length - 1));
const corr = (a, b) => cov(a, b) / Math.sqrt(variance(a) * variance(b));
/** A data set of n values with the given mean and total squared deviation. */
const build = (n, m, S) => { const k = Math.floor(n / 2), d = Math.sqrt(S / (2 * k)); return [...Array(k).fill(m + d), ...Array(k).fill(m - d), ...(n % 2 ? [m] : [])]; };
/** Two samples with the given SDs and correlation. */
const pairOf = (sx, sy, r) => { const c = Math.sqrt(3 / 4), e = [1, 1, -1, -1].map((v) => v * c), f = [1, -1, 1, -1].map((v) => v * c); return [e.map((v) => v * sx), e.map((v, i) => sy * (r * v + Math.sqrt(1 - r * r) * f[i]))]; };
const bisect = (f, lo, hi) => { const s = Math.sign(f(lo)); for (let i = 0; i < 100; i++) { const m = (lo + hi) / 2; if (Math.sign(f(m)) === s) lo = m; else hi = m; } return (lo + hi) / 2; };
/** Where a one-peaked function is largest. */
const peak = (f, lo, hi) => { for (let i = 0; i < 200; i++) { const a = lo + (hi - lo) / 3, b = hi - (hi - lo) / 3; if (f(a) < f(b)) lo = a; else hi = b; } return (lo + hi) / 2; };
/** The normal curve's area to the left, by Simpson's rule. */
const Phi = (z) => { const n = 400, h = z / n, g = (t) => Math.exp(-t * t / 2) / Math.sqrt(2 * Math.PI); return 0.5 + (h / 3) * add(upTo(n + 1).map((i) => g(i * h) * (i === 0 || i === n ? 1 : i % 2 ? 4 : 2))); };
/** Chance of each number of successes, one trial at a time. */
const counts = (ps) => ps.reduce((d, p) => [...d, 0].map((v, i) => v * (1 - p) + (i ? d[i - 1] * p : 0)), [1]);
const subsets = function* (n, k, from = 0) { if (!k) { yield []; return; } for (let i = from; i <= n - k; i++) for (const s of subsets(n, k - 1, i + 1)) yield [i, ...s]; };
const quantile = (a, p) => { const s = asc(a), n = s.length; for (let i = 0; i < n - 1; i++) { const u = i / (n - 1), v = (i + 1) / (n - 1); if (p <= v + 1e-12) return s[i] + ((p - u) / (v - u)) * (s[i + 1] - s[i]); } return s.at(-1); };
/** Every ordered resample of the values. */
const resamples = function* (a, k = a.length) { if (!k) { yield []; return; } for (const x of a) for (const t of resamples(a, k - 1)) yield [x, ...t]; };
const got = (q) => (q.kind === 'nums' ? q.fields.map((f) => f.answer) : [q.answer]);
const near = (a, b, tol) => Math.abs(a - b) <= tol;

const seen = new Set(), skills = Object.fromEntries(book.chapters.flatMap((c) => c.skills).map((s) => [s.id, s]));
/** fn gives the expected answers, or true when it has checked the answer itself. */
function check(id, rung, fn, draws = Number(process.env.DRAWS) || 60) {
  seen.add(`${id}[${rung}]`);
  test(`${id}[${rung}]`, () => {
    for (let i = 1; i <= draws; i++) {
      const r = seeded(i * 977 + rung); let q; do q = skills[id].rungs[rung][2](r); while (!q);
      const want = fn(q, all(q.ask), got(q)), say = `${q.ask}\n${JSON.stringify(q.show ?? q.lines ?? '')}\nwanted ${want}, book says ${JSON.stringify(q.kind === 'nums' ? q.fields : q.answer ?? q.right)}`;
      if (typeof want === 'boolean') { assert.ok(want, say); continue; }
      const have = q.kind === 'nums' ? q.fields : [q]; assert.equal(want.length, have.length, say);
      want.forEach((w, k) => assert.ok(near(w, have[k].answer, Math.max(have[k].near ?? 0, 1e-4)), say));
    }
  });
}
const firstBad = (oks) => oks.findIndex((x) => !x);

// ---------- 1 to 3
const bin = (s) => all(s.replace(' to ', ' ; '));
check('density-histogram', 0, (q, [a, b]) => { const t = rows(q); return [t.find((x) => bin(x[0])[0] === a)[1] / add(t.map((x) => x[1])) / (b - a)]; });
check('density-histogram', 1, (q, a) => { const [lo, hi] = a.slice(-2), t = rows(q).map((x) => [...bin(x[0]), x[1]]), area = add(t.map(([x, y, h]) => (h === '?' ? 0 : (y - x) * h))); let c = 0; for (let u = lo; u < hi; u++) { const [x, y, h] = t.find((v) => u >= v[0] && u < v[1]); c += a[0] * (h === '?' ? (1 - area) / (y - x) : h); } return [c]; });
check('cut-axis', 0, (q, [b, a, c]) => [(a - c) / (b - c), a / b]);
check('cut-axis', 1, (q, [b, a, k]) => [upTo(b).find((c) => near((a - c) / (b - c), k, 1e-9))]);
check('sample-variance', 0, (q) => { const [x] = lists(q.ask); return [avg(x), variance(x)]; });
check('sample-variance', 1, (q, [n, m, v, , w, v2]) => { const rest = (n * m - w) / (n - 1), S = v * (n - 1) - (w - m) ** 2 - (n - 1) * (rest - m) ** 2, x = [w, ...build(n - 1, rest, S)]; assert.ok(near(avg(x), m, 1e-6) && near(variance(x), v, 1e-6)); x[0] = v2; return [avg(x), variance(x)]; });
check('robust-centre', 0, (q) => { let x = lists(q.ask)[0]; const cut = Math.floor((x.length * Number(q.ask.match(/(\d+)% trimmed/)[1])) / 100); for (let i = 0; i < cut; i++) { x.splice(x.indexOf(Math.max(...x)), 1); x.splice(x.indexOf(Math.min(...x)), 1); } return [avg(x)]; });
check('robust-centre', 1, (q) => { const [x] = lists(q.ask), k = Number(q.ask.match(/Up to (\d+)/)[1]), med = []; for (const s of subsets(x.length, k)) for (const v of [-1e6, 1e6]) med.push(quantile(x.map((y, i) => (s.includes(i) ? v : y)), 0.5)); return [Math.min(...med), Math.max(...med)]; }, 30);
check('squared-loss', 0, (q, [n, m, v]) => { const c = Number(q.ask.match(/x_i - (\d+)/)[1]); return [add(build(n, m, v * (n - 1)).map((x) => (x - c) ** 2))]; });
check('squared-loss', 1, (q, a, [m, v]) => { const n = a[0], t = [...q.ask.matchAll(/x_i - (\d+)\)\^2 = (\d+)/g)].map((x) => [+x[1], +x[2]]), x = build(n, m, v * (n - 1)); return t.length === 2 && t.every(([c, S]) => near(add(x.map((y) => (y - c) ** 2)), S, 1e-5)); });
check('quantile-rule', 0, (q) => [quantile(lists(q.ask)[0], Number(q.ask.match(/the ([\d.]+)th/)[1]) / 100)]);
check('quantile-rule', 1, (q, a, [p]) => near(quantile(lists(q.ask)[0], p / 100), Number(q.ask.match(/equals ([\d.]+)\?/)[1]), 0.02));
const fences = (x) => { const a = quantile(x, 0.25), b = quantile(x, 0.75); return [a - 1.5 * (b - a), b + 1.5 * (b - a)]; };
check('box-plot-fences', 0, (q) => { const [x] = lists(q.ask), [lo, hi] = fences(x), y = x.filter((v) => v >= lo && v <= hi); assert.ok(y.length < x.length); return [Math.min(...y), Math.max(...y)]; });
check('box-plot-fences', 1, (q, a, [ans]) => { const x = lists(q.ask)[0], out = (v) => v > fences([...x, v])[1]; return x.length === a[0] - 1 && ans > Math.max(...x) && !out(ans - 0.03) && out(ans + 0.03); });
check('tail-fan-out', 0, (q, [n1, n2, p1, p2]) => [100 * (1 - counts([...Array(n1).fill(p1 / 100), ...Array(n2).fill(p2 / 100)])[0])]);
check('tail-fan-out', 1, (q, [n, w]) => [100 * bisect((p) => counts(Array(n).fill(p))[n] - w / 100, 0, 1)]);

// ---------- 4 to 6
check('correlation', 0, (q) => { const t = rows(q), rank = (c) => t.map((x) => t.filter((y) => y[c] <= x[c]).length); return [corr(rank(0), rank(1))]; });
check('correlation', 1, (q, [sx, sy, c, a, b, k, d]) => { const [x, y] = pairOf(sx, sy, c / sx / sy), u = x.map((v) => a * v + b), w = y.map((v) => k * v + d); return [cov(u, w), corr(u, w)]; });
check('correlation', 2, (q, a) => { const s = [...q.ask.matchAll(/= (-?\d+)\$/g)].map((x) => +x[1]), [X, Y, XX, YY, XY] = s, n = a[0]; return [(n * XY - X * Y) / Math.sqrt((n * XX - X * X) * (n * YY - Y * Y))]; });
check('simpsons-paradox', 0, (q) => { const t = q.show.table.rows.map((x) => [all(x[1]), all(x[2])]), rate = (g) => (100 * add(t.map((x) => (x[g][0] * x[g][1]) / 100))) / add(t.map((x) => x[g][0])); assert.ok(t.every(([a, b]) => a[1] > b[1]) && rate(0) < rate(1)); return [rate(0), rate(1)]; });
check('simpsons-paradox', 1, (q, [a1, a2, b1, b2, w]) => [bisect((s) => s * b1 + (100 - s) * b2 - w * a1 - (100 - w) * a2, 0, 100)]);
check('stratified-sampling', 0, (q) => { const t = rows(q); return [add(t.map((x) => x[1] * x[2])) / add(t.map((x) => x[1]))]; });
check('stratified-sampling', 1, (q) => { const t = rows(q), W = add(t.map((x) => x[1] * x[3] ** 2)), B = add(t.flatMap((x, i) => t.slice(i + 1).map((y) => x[1] * y[1] * (x[2] - y[2]) ** 2))); return [W, B, (100 * W) / (W + B)]; });
check('missing-data-bounds', 0, (q, [N, n, y]) => { const yes = Math.round((n * y) / 100); return [(100 * yes) / N, 100 - (100 * (n - yes)) / N]; });
check('missing-data-bounds', 1, (q, [T, m1, f1, m2, f2]) => [[m1, f1], [m2, f2]].map(([m, f]) => avg([...Array(100 - f).fill(m), ...Array(f).fill(T)])));
const SCENE = [[/emails a survey/, /people who replied/], [/investment funds/, /failed are missing/], [/optional tutorial/, /not formed at random/], [/are dropped/, /Removing people/], [/schools are picked/, /not independent/], [/splits users 50:50/, /assignment itself/], [/Cross-validation/, /reached the model/], [/every morning/, /Checking often/], [/Across \d+ regions/, /group averages/]];
check('design-flaws', 0, (q) => { const hit = SCENE.filter(([s]) => s.test(q.ask)); return hit.length === 1 && hit[0][1].test(q.options[q.right]); }, 90);
check('design-flaws', 1, (q) => {
  const L = q.lines.map(plain), n = all(L[0]).at(-1), [a, b, d, rel] = all(L[2]), se = Math.sqrt((a * (100 - a) + b * (100 - b)) / n), [, , lo, hi] = all(L[3]);
  return q.bad === firstBad([/coin flip/.test(L[0]), /still counts/.test(L[1]), d === b - a && near(rel, (100 * d) / a, 0.06), near(lo, d - 1.96 * se, 0.06) && near(hi, d + 1.96 * se, 0.06), /like these/.test(L[4])]);
}, 120);
check('standard-error', 0, (q) => { const e = q.lines.map((l) => { const [n, s] = all(l); return s / Math.sqrt(n); }); return e.length === 5 && e.every((x, i) => !i || x > e[i - 1]); });
check('standard-error', 1, (q, a) => { const [n, se, goal] = a, sd = se * Math.sqrt(n); let k = 0; while (sd / Math.sqrt(n + k) > goal + 1e-9) k++; return [k]; });
check('standard-error', 2, (q, [N, n, s]) => [Math.sqrt(((s * s) / n) * ((N - n) / (N - 1)))]);
check('sample-mean-odds', 0, (q, [mu, sd, n]) => { const m = plain(q.ask).match(/(above|below) (-?[\d.]+)\?/), F = Phi((m[2] - mu) / (sd / Math.sqrt(n))); return [100 * (m[1] === 'above' ? 1 - F : F)]; });
check('sample-mean-odds', 1, (q, [mu, sd, C]) => { let n = 0; while ((n + 1) * mu + 2 * sd * Math.sqrt(n + 1) <= C) n++; return [n]; });
check('variance-rules', 0, (q, [mx, sx, my, sy]) => { const m = q.ask.match(/SD of \$(\d*)X ([+-]) (\d*)Y/), [x, y] = pairOf(sx, sy, 0), a = +m[1] || 1, b = (+m[3] || 1) * (m[2] === '-' ? -1 : 1); return [Math.sqrt(variance(x.map((v, i) => a * v + b * y[i])))]; });
check('variance-rules', 1, (q, [a, b, d], [R]) => { const [x, y] = pairOf(a, b, R); return near(Math.sqrt(variance(x.map((v, i) => v - y[i]))), d, 1e-6); });

// ---------- 7 and 8
const tStar = (s) => Number(s.match(/t\^\* = ([\d.]+)/)[1]);
check('t-interval', 0, (q) => { const [x] = lists(q.ask), h = tStar(q.ask) * Math.sqrt(variance(x) / x.length); return [avg(x) - h, avg(x) + h]; });
check('t-interval', 1, (q, [lev, n, lo, hi]) => { const t = { 95: tStar(q.ask), 99: Number(q.ask.match(/and \$([\d.]+)\$ at 99/)[1]) }, se = (hi - lo) / 2 / t[lev]; return [se * Math.sqrt(n), (lo + hi) / 2 + se * t[lev === 95 ? 99 : 95]]; });
check('proportion-interval', 0, (q, [, E, p]) => { let n = 1; while (1.96 * Math.sqrt((p / 100) * (1 - p / 100) / n) > E / 100 + 1e-12) n++; return [n]; });
check('proportion-interval', 1, (q, a) => { const [k, n] = /^None/.test(q.ask) ? [0, a[0]] : a, g = (p) => Math.abs(k / n - p) - 2 * Math.sqrt((p * (1 - p)) / n); return [k ? bisect(g, 0, k / n) : 0, k < n ? bisect(g, k / n + 1e-12, 1) : 1]; });
check('reading-intervals', 0, (q) => {
  const [n, , a, b] = all(q.ask), se = (b - a) / 4, ok = (o) => { const v = all(o); if (/two-sided 5% test/.test(o)) return (v[1] < a || v[1] > b) === !/not reject/.test(o); if (/observations/.test(o)) return v[0] === 4 * n && v[1] === (b - a) / 2; if (/standard error of the mean/.test(o)) return v[0] === se; if (/sample mean was/.test(o)) return v[0] === (a + b) / 2; if (/sample SD is/.test(o)) return near(v[0], se * Math.sqrt(n), 1); return /99% interval.*above/.test(o); };
  return q.options.every((o, i) => ok(o) === (i === q.right));
}, 150);
check('reading-intervals', 1, (q) => { const [m1, e1, m2, e2] = [...plain(q.ask).matchAll(/mean ([\d.]+) with standard error ([\d.]+)/g)].flatMap((x) => [+x[1], +x[2]]), e = Math.hypot(e1, e2); assert.ok(m1 + 1.96 * e1 > m2 - 1.96 * e2 && m2 - m1 > 1.96 * e); return [m2 - m1 - 1.96 * e, m2 - m1 + 1.96 * e]; });
check('resample-odds', 0, (q, a, [ans]) => {
  const x = lists(q.ask)[0], n = x.length; if (n > 6) return true; const kinds = new Set(); let hit = 0, tot = 0; const v = Number((q.ask.match(/(?:value|has) (\d+)/) || [])[1]);
  for (const s of resamples(x)) { tot++; const c = s.filter((y) => y === v).length; if (/how many different/.test(q.ask)) kinds.add(asc(s).join()); else if (/not contain/.test(q.ask) ? !c : /largest/.test(q.ask) ? Math.max(...s) === v : c === (/exactly once/.test(q.ask) ? 1 : 2)) hit++; }
  return [kinds.size || (100 * hit) / tot];
});
check('resample-odds', 1, (q) => { const x = lists(q.ask)[0], n = x.length, v = Number(q.ask.match(/equal to (\d+)/)[1]), at = /median/.test(q.ask) ? (n - 1) / 2 : /second smallest/.test(q.ask) ? 1 : n - 2; let c = 0; for (const s of resamples(x)) if (asc(s)[at] === v) c++; return [c]; });
check('bootstrap-intervals', 0, (q) => { const e = Number(q.ask.match(/ is (\d+) /)[1]), lo = Number(q.ask.match(/below (-?\d+)/)[1]), hi = Number(q.ask.match(/above (\d+)/)[1]); return [e - (hi - e), e + (e - lo)]; });
check('bootstrap-intervals', 1, (q) => { const x = lists(q.ask)[0], n = x.length, [, a, b] = q.ask.match(/value, (\d+) to (\d+)/).map(Number), i = x.indexOf(a), j = x.indexOf(b); let c = 0; for (let m = 0; m < 2 ** n; m++) { let k = 0; for (let t = m; t; t >>= 1) k += t & 1; if (k > i && k <= j) c++; } return [(100 * c) / 2 ** n]; });

// ---------- 9 and 10
check('exact-p-values', 0, (q, [k, n, d]) => [100 * add(counts(Array(n).fill(1 / d)).slice(k)) * (/two-sided/.test(q.ask) ? 2 : 1)]);
check('exact-p-values', 1, (q) => { const [A, B] = lists(q.ask), v = [...A, ...B], seenGap = avg(B) - avg(A); let c = 0, t = 0; for (const s of subsets(v.length, B.length)) { t++; const b = s.map((i) => v[i]), a = v.filter((_, i) => !s.includes(i)); if (avg(b) - avg(a) >= seenGap - 1e-9) c++; } return [c, c / t]; });
check('t-statistics', 0, (q) => { const d = rows(q).map((x) => x[2] - x[1]); return [avg(d) / Math.sqrt(variance(d) / d.length)]; });
check('t-statistics', 1, (q) => { const [[, n1, m1, s1], [, n2, m2, s2]] = rows(q), a = build(n1, m1, s1 * s1 * (n1 - 1)), b = build(n2, m2, s2 * s2 * (n2 - 1)), va = variance(a), vb = variance(b), dev = [...a.map((x) => x - avg(a)), ...b.map((x) => x - avg(b))], pool = add(dev.map((x) => x * x)) / (n1 + n2 - 2); return [(avg(a) - avg(b)) / Math.sqrt(va / n1 + vb / n2), (avg(a) - avg(b)) / Math.sqrt(pool / n1 + pool / n2)]; });
check('test-argument', 0, (q) => {
  const mu = Number(q.ask.match(/ is (\d+) /)[1]), [n, m, s] = all(q.claim), se = s / Math.sqrt(n), z = (m - mu) / se, p = 2 * (1 - Phi(z)), L = q.lines.map(plain);
  return q.bad === firstBad([Number(L[0].match(/mean is ([\d.]+)\./)[1]) === mu, near(Number(L[1].match(/= ([\d.]+)\$/)[1]), se, 1e-3), near(Number(L[2].match(/is \$([\d.]+)\$/)[1]), z, 1e-6), near(Number(L[3].match(/= ([\d.]+)\$/)[1]), p, 0.0015), /not reject/.test(L[4]) !== p < 0.05, /^If/.test(L[5])]);
}, 150);
check('power', 0, (q) => { const sd = Number(q.ask.match(/SD ([\d.]+)/)[1]), n = Number(q.ask.match(/groups of (\d+)/)[1]), d = Number(q.ask.match(/difference is ([\d.]+)/)[1]); return [100 * Phi(d / Math.sqrt((sd * sd) / n + (sd * sd) / n) - 2)]; });
check('power', 1, (q) => {
  const n0 = Number(q.ask.match(/With (\d+) per group/)[1]), k = Number((q.ask.match(/([\d.]+) times smaller/) || [0, 1])[1]), c = /half the SD/.test(q.ask) ? 0.5 : Number((q.ask.match(/([\d.]+) times the SD/) || [0, 1])[1]), z = Number(q.ask.match(/Phi\(([\d.]+)\)/)[1]);
  const effect = 2 * Math.sqrt(2 / n0); return [bisect((n) => effect / k / (c * Math.sqrt(2 / n)) - 2 - z, 1, 1e6)];
});
check('chi-square', 0, (q) => { const w = q.ask.match(/\d+(?: : \d+)+/)[0].split(' : ').map(Number), O = rows(q).map((x) => x[1]), T = add(O); return [add(O.map((o, i) => (o * o * add(w)) / (T * w[i]))) - T]; });
check('chi-square', 1, (q) => { const O = rows(q).map((x) => x.slice(1)), R = O.map(add), C = O[0].map((_, j) => add(O.map((x) => x[j]))), T = add(R); return [T * (add(O.flatMap((x, i) => x.map((o, j) => (o * o) / (R[i] * C[j])))) - 1), (R.length - 1) * (C.length - 1)]; });
check('ab-z-test', 0, (q, [x1, n1, x2, n2]) => { const O = [[x1, n1 - x1], [x2, n2 - x2]], T = n1 + n2, C = [x1 + x2, T - x1 - x2]; const chi = T * (add(O.flatMap((x, i) => x.map((o, j) => (o * o) / ([n1, n2][i] * C[j])))) - 1); return [Math.sign(x2 / n2 - x1 / n1) * Math.sqrt(chi)]; });
check('ab-z-test', 1, (q, [z, rho, pc]) => { const [x, y] = pairOf(1, 1, rho), left = variance(y.map((v, i) => v - rho * x[i])); return [z / Math.sqrt(left / (pc / 100))]; });
check('rank-tests', 0, (q) => { const [A, B] = lists(q.ask), s = asc([...A, ...B]), R = add(A.map((x) => s.indexOf(x) + 1)), U = R - (A.length * (A.length + 1)) / 2; return [U, U / A.length / B.length]; });
check('rank-tests', 1, (q) => { const d = lists(q.ask)[0], n = d.length, s = asc(d.map(Math.abs)), W = (neg) => add(d.map((x, i) => (neg(i) ? s.indexOf(Math.abs(x)) + 1 : 0))), w = W((i) => d[i] < 0); let c = 0; for (let m = 0; m < 2 ** n; m++) { const v = W((i) => (m >> i) & 1); if (Math.min(v, (n * (n + 1)) / 2 - v) <= w) c++; } return [w, (100 * c) / 2 ** n]; });
const SS = (a) => variance(a) * (a.length - 1);
check('anova', 0, (q) => { const t = rows(q), g = [0, 1, 2].map((j) => t.map((x) => x[j])), T = SS(g.flat()), W = add(g.map(SS)); return [T - W, W, (T - W) / 2 / (W / (g.flat().length - 3))]; });
check('anova', 1, (q, [k, N, F, T], [B, w]) => near(B + w * (N - k), T, 1e-6) && near(B / (k - 1) / w, F, 1e-6));

// ---------- 11 to 13
check('risk-and-odds', 0, (q) => { const [[, a, b], [, c, d]] = rows(q); return [c / (c + d) / (a / (a + b)), (b * c) / (a * d)]; });
check('risk-and-odds', 1, (q, [p, OR]) => { const x = bisect((v) => (v * (100 - p)) / (p * (100 - v)) - OR, 0.001, 99.999); return [x, x / p]; });
check('multiple-testing', 0, (q) => { const p = asc(lists(q.ask)[0]), m = p.length, al = Number(q.ask.match(/level ([\d.]+),/)[1]); let run = 0; const holm = p.map((x, i) => (run = Math.max(run, x * (m - i)))), bh = p.map((_, i) => Math.min(...p.slice(i).map((x, j) => (x * m) / (i + j + 1)))); return [p.map((x) => x * m), holm, bh].map((a) => a.filter((x) => x <= al + 1e-12).length); });
check('multiple-testing', 1, (q) => { const p = asc(lists(q.ask)[0]), m = p.length, t = Number(q.ask.match(/p-value ([\d.]+)\?/)[1]); for (let g = 0; ; g += 0.0002) { let last = -1; p.forEach((x, i) => { if (x <= (g * (i + 1)) / m) last = i; }); if (last >= 0 && t <= p[last]) return [g]; } });
check('false-findings', 0, (q, [al, real, pow]) => { const odds = (real / (100 - real)) * (pow / al); return [100 / (1 + odds)]; });
check('false-findings', 1, (q, [real, pow, goal]) => [bisect((al) => (real * pow) / (real * pow + (100 - real) * al) - goal / 100, 0.001, 100)]);
check('least-squares-line', 0, (q) => { const t = rows(q), x = t.map((v) => v[0]), y = t.map((v) => v[1]), b = cov(x, y) / variance(x); return [avg(y) - b * avg(x), b]; });
check('least-squares-line', 1, (q, [n]) => { const [xx, xy, yy] = [...q.ask.matchAll(/= (-?[\d.]+)\$/g)].map((m) => +m[1]), R2 = (xy * xy) / (xx * yy), t = Math.sign(xy) * Math.sqrt((R2 * (n - 2)) / (1 - R2)); return [R2, xy / xx / t, t]; });
check('regression-to-the-mean', 0, (q, [mx, sx, my, sy, R, x]) => { const [a, b] = pairOf(sx, sy, R), s = cov(a, b) / variance(a); return [my + s * (x - mx)]; });
const line = (m) => [Number(m[1]), Number(m[3]) * (m[2] === '-' ? -1 : 1)];
check('regression-to-the-mean', 1, (q, _, [x, y, R]) => { const [[a, b], [c, d]] = [...q.ask.matchAll(/= (-?[\d.]+) ([+-]) ([\d.]+)[xy]\$/g)].map(line); return near(a + b * x, y, 1e-3) && near(c + d * y, x, 1e-3) && near(b * d, R * R, 1e-3) && Math.sign(b) === Math.sign(R); });
check('prediction-intervals', 0, (q, [n, s]) => { const mx = Number(q.ask.match(/bar x = (\d+)/)[1]), S = Number(q.ask.match(/S_\{xx\} = (\d+)/)[1]), x0 = Number(q.ask.match(/At \$x = (\d+)/)[1]), x = build(n, mx, S), w = x.map((v) => 1 / n + ((x0 - mx) * (v - mx)) / S), h = add(w.map((v) => v * v)); return [Math.sqrt(h), Math.sqrt(1 + h)].map((v) => v * s * tStar(q.ask)); });
check('prediction-intervals', 1, (q, a, [s, f]) => { const [, lo, hi, , lo2, hi2] = a, t = tStar(q.ask); return near(t * f, (hi - lo) / 2, 0.05) && near(t * Math.hypot(s, f), (hi2 - lo2) / 2, 0.012 * (hi2 - lo2)); });
check('normal-equations', 0, (q, _, [b0, b1]) => { const [M, v] = [...q.ask.matchAll(/begin\{pmatrix\}(.*?)\\end/g)].map((m) => m[1].split(' \\\\ ').map((r) => r.split(' & ').map(Number))); return M.every((r, i) => near(r[0] * b0 + r[1] * b1, v[i][0], 1e-6)); });
check('normal-equations', 1, (q, _, [b1, b2, alone]) => { const S = (k) => Number(q.ask.match(new RegExp(`S_\\{${k}\\} = (-?\\d+)`))[1]); return near(S(11) * b1 + S(12) * b2, S('1y'), 1e-6) && near(S(12) * b1 + S(22) * b2, S('2y'), 1e-6) && near(alone * S(11), S('1y'), 0.01 * S(11)); });
check('dummies-interactions', 0, (q) => { const m = q.ask.match(/= (\d+) ([+-]) ([\d.]+)x ([+-]) (\d+)d_1 ([+-]) (\d+)d_2/), s = (i) => (m[i] === '-' ? -1 : 1) * m[i + 1], [x1, x2] = [...q.ask.matchAll(/at \$x = (\d+)/g)].map((v) => +v[1]), f = (x, d1, d2) => +m[1] + s(2) * x + s(4) * d1 + s(6) * d2; return [f(x1, 1, 0) - f(x2, 0, 1)]; });
check('dummies-interactions', 1, (q, _, [eff, cross]) => { const m = q.ask.match(/= (\d+) \+ ([\d.]*)x ([+-]) (\d+)d ([+-]) ([\d.]*)xd/), f = (x, d) => +m[1] + (+m[2] || 1) * x + (m[3] === '-' ? -1 : 1) * m[4] * d + (m[5] === '-' ? -1 : 1) * (+m[6] || 1) * x * d, x0 = Number(q.ask.match(/at \$x = (\d+)/)[1]); return near(f(x0, 1) - f(x0, 0), eff, 1e-6) && near(f(cross, 1), f(cross, 0), 1e-6); });
const logit = (p) => Math.log(p / (100 - p)), back = (z) => 100 / (1 + Math.exp(-z));
check('logistic-odds', 0, (q) => { const [, f, x, p, y] = q.ask.match(/ln ([\d.]+)\$.*x = (\d+)\$ .* is (\d+)%.*x = (\d+)\$/).map(Number); return [back(logit(p) + Math.log(f) * (y - x))]; });
check('logistic-odds', 1, (q, [p1, x1, p2, x2, x3]) => [back(logit(p1) + ((logit(p2) - logit(p1)) / (x2 - x1)) * (x3 - x1))]);
check('extra-predictors', 0, (q) => { const [, b, se, R2] = q.ask.match(/ is ([\d.]+) with standard error ([\d.]+)\..*R\^2 = ([\d.]+)\$/).map(Number), [x, z] = pairOf(1, 1, Math.sqrt(R2)), free = variance(x.map((v, i) => v - Math.sqrt(R2) * z[i])); return [1 / free, b / (se * Math.sqrt(free))]; });
check('extra-predictors', 1, (q, a) => { const [n, p] = a, R2 = Number(q.ask.match(/R\^2 = ([\d.]+)\$/)[1]), k = Number(q.ask.match(/(\d+) more/)[1]), adj = (R, d) => 1 - ((1 - R) * (n - 1)) / (n - d - 1); return [bisect((R) => adj(R, p + k) - adj(R2, p), 0, 1)]; });

// ---------- 14 to 16
check('maximum-likelihood', 0, (q) => {
  if (/Poisson/.test(q.ask)) { const [h, k] = lists(q.ask); return [peak((l) => add(k.map((x, i) => x * Math.log(l * h[i]) - l * h[i])), 1e-6, 30)]; }
  const x = lists(q.ask)[0]; if (/first succeeds/.test(q.ask)) return [peak((p) => add(x.map((v) => Math.log(p) + (v - 1) * Math.log(1 - p))), 1e-6, 1 - 1e-6)];
  const m = Number(q.ask.match(/mean (\d+)/)[1]); return [peak((s) => add(x.map((v) => -Math.log(s) / 2 - (v - m) ** 2 / (2 * s))), 0.01, 2000)];
}, 90);
check('maximum-likelihood', 1, (q, a) => {
  if (/plant/.test(q.ask)) { const [, x, y, z] = q.ask.match(/there are (\d+) .*?, (\d+) .*? and (\d+) /).map(Number); return [peak((t) => 2 * x * Math.log(t) + y * Math.log(2 * t * (1 - t)) + 2 * z * Math.log(1 - t), 1e-6, 1 - 1e-6)]; }
  if (/exponential/.test(q.ask)) { const [N, T, d] = a, x = plain(q.ask).match(/at ([\d, ]+) hours/)[1].split(', ').map(Number); assert.equal(x.length, d); return [peak((m) => add(x.map((t) => -Math.log(m) - t / m)) - ((N - d) * T) / m, 1, 20000)]; }
  const m = [...q.ask.matchAll(/error SD (\d+), gives (?:an average of )?(\d+) over (\d+)/g)].map((v) => v.slice(1).map(Number)); assert.equal(m.length, 2); return [peak((u) => -add(m.map(([s, x, n]) => (n * (x - u) ** 2) / (s * s))), 0, 200)];
}, 90);
check('beta-binomial', 0, (q, [a, b, k, n]) => { const f = (t) => t ** (a - 1) * (1 - t) ** (b - 1) * t ** k * (1 - t) ** (n - k), g = upTo(4000).map((i) => (i + 0.5) / 4000), w = g.map(f); return [add(w.map((v, i) => v * g[i])) / add(w), peak((t) => (a - 1 + k) * Math.log(t) + (b - 1 + n - k) * Math.log(1 - t), 1e-6, 1 - 1e-6)]; });
check('beta-binomial', 1, (q, [m0, k, n, post], [a, b]) => near(a / (a + b), m0, 1e-6) && near((a + k) / (a + b + n), post, 6e-4));
const risk = (c, mu, v) => c * c * (v + mu * mu) - 2 * c * mu * mu + mu * mu;
check('bias-variance', 0, (q, [n, mu, sd, c]) => [risk(1, mu, (sd * sd) / n), risk(c, mu, (sd * sd) / n)]);
check('bias-variance', 1, (q, [n, mu, v]) => { const c = peak((x) => -risk(x, mu, v / n), 0, 1); return [c, risk(c, mu, v / n)]; });
check('precision-recall', 0, (q, [n, pos, flag, right]) => { const t = upTo(pos + 1).find((x) => x + (n - pos - (flag - x)) === right), p = t / flag, r = t / pos; return [p, r, 2 / (1 / p + 1 / r)]; });
check('precision-recall', 1, (q, [pi, pr, , use]) => { const o = (x) => x / (100 - x), post = (o(pr) / o(pi)) * o(use); return [(100 * post) / (1 + post)]; });
check('auc-as-pairs', 0, (q) => { const t = rows(q), s = t.map((x) => x[0]), rank = (v) => s.filter((x) => x < v).length + (s.filter((x) => x === v).length + 1) / 2, P = t.filter((x) => x[1] === '+'), n = P.length; return [(add(P.map((x) => rank(x[0]))) - (n * (n + 1)) / 2) / (n * (t.length - n))]; });
check('auc-as-pairs', 1, (q, [p, m, A, k]) => [avg([...Array(p).fill(A), k / m])]);
check('ridge-lasso', 0, (q) => { const [, a, b, l] = q.ask.match(/coefficients \$(-?[\d.]+)\$ and \$(-?[\d.]+)\$.*lambda = ([\d.]+)\$/).map(Number), i = /ridge value of the first/.test(q.ask) ? a : b, lasso = (x) => peak((t) => -((t - x) ** 2) - l * Math.abs(t), -20, 20); return [peak((t) => -((t - i) ** 2) - l * t * t, -20, 20), lasso(a), lasso(b)]; });
check('ridge-lasso', 1, (q, _, [l, b]) => { const [, rr, la] = q.ask.match(/coefficient as \$(-?[\d.]+)\$.*gives it as \$(-?[\d.]+)\$/).map(Number); return near(peak((t) => -((t - b) ** 2) - l * t * t, -30, 30), rr, 1e-3) && near(peak((t) => -((t - b) ** 2) - l * Math.abs(t), -30, 30), la, 1e-3); });
check('paired-model-test', 0, (q, _, [b, c, x]) => { const [, n, A, B, w] = plain(q.ask).match(/same (\d+) examples.*on ([\d.]+)% .*on ([\d.]+)%.*wrong on (\d+)/).map(Number), both = n - w - b - c; return near((100 * (both + b)) / n, A, 1e-6) && near((100 * (both + c)) / n, B, 1e-6) && near(x, (b - c) ** 2 / (b + c), 0.006); });
const FIT = [[/assigned at random to each of two/, 'Two-proportion z test'], [/side effect/, "Fisher's exact test"], [/are judged by two/, "McNemar's test"], [/wider in one group/, 'Welch t test'], [/before and after/, 'Paired t test'], [/any means differ/, 'One-way analysis of variance'], [/only the order/, 'Mann-Whitney U test'], [/stated proportions/, 'Chi-square goodness of fit'], [/classified by region/, 'Chi-square test of independence'], [/scatter plot/, 't test for a regression slope'], [/labelled/, 'One-sample t test']];
check('choose-a-test', 0, (q) => { const hit = FIT.filter(([s]) => s.test(q.ask)); return hit.length === 1 && hit[0][1] === q.options[q.right]; }, 120);
check('sample-size', 0, (q) => { const sd = Number(q.ask.match(/SD (\d+)/)[1]), d = Number(q.ask.match(/means of (\d+)/)[1]); let n = 1; while (d / Math.sqrt((2 * sd * sd) / n) < 2.8) n++; return [n]; });
check('sample-size', 1, (q) => { const [, sd] = q.ask.match(/SD (\d+)/).map(Number), n1 = Number(q.ask.match(/fixed at (\d+)/)[1]), d = Number(q.ask.match(/difference of ([\d.]+)/)[1]), ok = (a, b) => d / Math.sqrt((sd * sd) / a + (sd * sd) / b) >= 2.8; let m = 1, c = 1; while (!ok(n1, m)) m++; while (!ok(c, 1e12)) c++; return [m, c]; });

test('every rung is checked', () => { for (const s of Object.values(skills)) s.rungs.forEach((_, i) => assert.ok(seen.has(`${s.id}[${i}]`), `${s.id}[${i}]`)); });
