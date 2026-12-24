// Checks for site/books/probability-book/deep-d.js. The numbers are read from the question's words; the answers are found by following every
// path, by solving on a grid or by adding up directly, never with the formula that the book teaches.
import { range, add, area, bell, Phi, numsIn, sameLetters, assert } from './tools.js';

const got = (q) => (q.kind === 'num' ? q.answer : q.fields[0].answer / q.fields[1].answer), near = (a, b, d = 1e-6) => { assert.ok(Math.abs(a - b) <= d, `${a} against ${b}`); return true; };
const two = (q, a, b, d = 1e-6) => near(q.fields[0].answer, a, d * (1 + Math.abs(a))) && near(q.fields[1].answer, b, d * (1 + Math.abs(b)));
/** The top and the spread of a bell in two unknowns: climbs along each axis in turn, then measures how the surface bends. */
const hill = (m, v, s) => {
  const f = (x, y) => (x - m[0]) ** 2 / (2 * v[0]) + (y - m[1]) ** 2 / (2 * v[1]) + (s - x - y - m[2]) ** 2 / (2 * v[2]), dip = (g, x) => { const h = 1, a = g(x - h), b = g(x), c = g(x + h); return x - (h * (c - a)) / (2 * (a - 2 * b + c)); };
  let [x, y] = m; for (let i = 0; i < 4000; i++) { x = dip((t) => f(t, y), x); y = dip((t) => f(x, t), y); }
  const a = f(x + 1, y) - 2 * f(x, y) + f(x - 1, y), b = f(x, y + 1) - 2 * f(x, y) + f(x, y - 1), c = (f(x + 1, y + 1) - f(x + 1, y - 1) - f(x - 1, y + 1) + f(x - 1, y - 1)) / 4, D = a * b - c * c; return { x, y, vx: b / D, vy: a / D, xy: -c / D };
};
/** Tosses followed until one of the patterns has come up. */
const chase = (p, A, B) => { let on = new Map([['', 1]]), a = 0, time = 0, left = 1; for (let n = 1; left > 1e-13 && n < 60000; n++) { time += left; const next = new Map(); for (const [s, w] of on) for (const [c, x] of [['H', p], ['T', 1 - p]]) { const t = s + c; if (t.endsWith(A)) a += w * x; else if (!t.endsWith(B)) next.set(t.slice(-2), (next.get(t.slice(-2)) ?? 0) + w * x); } on = next; left = add([...on.values()]); } return { a, time }; };
/** A line with c desks, state by state: the chance that all are busy, and the mean number of people inside. */
const line = (l, m, c) => { let w = 1, all = 0, busy = 0, inside = 0; for (let k = 0; k < 40000 && w > 1e-16; k++) { all += w; if (k >= c) busy += w; inside += k * w; w *= l / (m * Math.min(k + 1, c)); } return { busy: busy / all, inside: inside / all }; };
const lives = (q) => { const [a, b, c, d] = q.show.table.rows.flatMap((r) => r.slice(1).map(Number)); return { a, b, c, d }; };
/** The equation of a drifting motion on a grid between two walls: s^2/2 u'' + m u' = -g, with given values at the ends. */
const walls = (m, s, a, b, g, end) => { const n = 4000, h = (a + b) / n, up = (s * s) / 2 / h ** 2 + m / (2 * h), dn = (s * s) / 2 / h ** 2 - m / (2 * h), k = [0], t = [0]; for (let i = 1; i < n; i++) { const w = up + dn - dn * k[i - 1]; k[i] = up / w; t[i] = (g + dn * t[i - 1]) / w; } let u = end; const at = (a / h), i0 = Math.floor(at), keep = {}; for (let i = n - 1; i >= 0; i--) { u = k[i] * u + t[i]; if (i === i0 || i === i0 + 1) keep[i] = u; } return keep[i0] + (at - i0) * ((keep[i0 + 1] ?? end) - keep[i0]); };
/** The spread of an average of n values, from every pair of them. */
const pairs = (n, rho, far = n - 1) => { let s = n; for (let k = 1; k <= Math.min(far, n - 1); k++) { const x = rho(k); s += 2 * (n - k) * x; if (Math.abs(x) < 1e-13) break; } return s / n; };
/** Log-likelihood of bells with these centres and spreads. */
const fit = (xs, bells) => add(xs.map((x) => { const v = bells.map(([m, s]) => -((x - m) ** 2) / (2 * s * s) - Math.log(s)), top = Math.max(...v); return top + Math.log(add(v.map((y) => Math.exp(y - top)))); }));
const best = (row) => {
  const [model, data] = row.split(/Data: |weights\. /), xs = numsIn(data);
  if (/^A coin/.test(model)) { const [h, n] = xs, L = (p) => h * Math.log(p) + (n - h) * Math.log(1 - p); return range(1, 999).some((i) => L(i / 1000) > L(1e-6) && L(i / 1000) > L(1 - 1e-6)); }
  if (/^Logistic/.test(model)) { const [yes, no] = data.split(';').map(numsIn), all = [...yes, ...no]; return ![1, -1].some((d) => all.some((c) => [0.5, -0.5].some((e) => yes.every((x) => d * (x - c - e) > 0) && no.every((x) => d * (x - c - e) < 0)))); }
  if (/at least/.test(model)) { assert.ok(numsIn(model)[0] > 0); return true; }
  // A largest value exists unless some way of shrinking the bells keeps raising the likelihood.
  const at = [...new Set(xs)], shrink = /^One/.test(model) ? at.map((m) => (s) => [[m, s]]) : /same variance/.test(model) ? at.flatMap((m) => at.map((k) => (s) => [[m, s], [k, s]])) : at.map((m) => (s) => [[m, s], [15, 9]]);
  return shrink.every((f) => fit(xs, f(1e-9)) < fit(xs, f(1e-3)));
};
/** Mean of the squared distances from the group's own average, for k values with variance s: value by value. */
const within = (k, s) => add(range(1, k).map((i) => add(range(1, k).map((j) => ((i === j ? 1 : 0) - 1 / k) ** 2 * s))));
const manyTimes = (t) => (/only once/.test(t) ? 1 : /twice/.test(t) ? 2 : null);

export default {
  'given-the-total': [
    // Along the line of pairs with this total: the top is searched for, then the density is added up around it.
    (q) => { const [m1, v1, m2, v2, s] = numsIn(q.ask), dip = (x) => (x - m1) ** 2 / (2 * v1) + (s - x - m2) ** 2 / (2 * v2), r = 10 * Math.sqrt(Math.min(v1, v2)); let a = -500, b = 700; for (let i = 0; i < 90; i++) { const u = a + (b - a) / 3, w = b - (b - a) / 3; if (dip(u) < dip(w)) b = w; else a = u; } const g = (x) => Math.exp(dip(a) - dip(x)), Z = area(g, a - r, a + r), M = area((x) => x * g(x), a - r, a + r) / Z; return two(q, M, area((x) => (x - M) ** 2 * g(x), a - r, a + r) / Z, 1e-5); },
    (q) => { const [a, b, c, u, v, w, s] = numsIn(q.ask), m = [a, b, c], V = [u, v, w], i = ['first', 'second', 'third'].findIndex((x) => q.ask.includes(`mean of the ${x} time`)), j = (i + 1) % 3, k = (i + 2) % 3, name = ['first', 'second', 'third'][j], h = hill([m[i], m[j], m[k]], [V[i], V[j], V[k]], s); assert.ok(q.ask.split('what is ')[2].includes(name)); return two(q, h.x, /covariance/.test(q.ask) ? h.xy : h.vx + h.vy + 2 * h.xy, 1e-5); },
  ],
  'race-of-patterns': [race, race],
  'slowest-of-many': [
    (q) => { const [n, m] = numsIn(q.ask), late = (x) => 1 - (1 - Math.exp(-x / m)) ** n, E = area(late, 0, 45 * m, 6000); return two(q, E, Math.sqrt(area((x) => 2 * x * late(x), 0, 45 * m, 6000) - E * E), 1e-5); },
    (q) => { const [m, t, c] = numsIn(q.ask), one = area((x) => Math.exp(-x / m) / m, 0, t); let n = 0, p = 1; while (p * one >= c) { p *= one; n++; } return q.answer === n; },
    (q) => { const n = 1e8, more = (tail) => Math.exp(n * Math.log1p(-tail)); if (/exponential/.test(q.ask)) { const m = numsIn(q.ask)[0], [, sign, x] = q.ask.match(/\\ln n ([+-]) ([\d.]+)\$/); return near(q.answer, 1 - more(Math.exp(-(m * Math.log(n) + Number(sign + x)) / m)), 1e-6); } const c = Number(q.ask.match(/x \\ge (\d+)\$/)[1]), a = q.data.a, k = q.ask.match(/M_n \\le ([\d.]*)/)[1]; assert.ok(a === 1 || q.ask.includes(`^{${a}}`)); return near(q.answer, more((c / (Number(k || 1) * n ** (1 / a))) ** a), 1e-6); },
  ],
  'settled-while-alive': [
    (q) => { const { a, b, c, d } = lives(q); let x = 0.3, y = 0.7, k = 1; for (let i = 0; i < 2000; i++) { const u = a * x + c * y, v = b * x + d * y; k = u + v; x = u / k; y = v / k; } return two(q, x, k); },
    (q) => { const { a, b, c, d } = lives(q); let x = 1, y = 1; for (let i = 0; i < 2000; i++) { const u = a * x + b * y, v = c * x + d * y; x = u / (u + v); y = v / (u + v); } return near(got(q), x / y, 1e-6 * (1 + x / y)); },
  ],
  'last-tie': [
    // Every score is followed, first to the tie and then away from it.
    (q) => { const [n, k = 0] = numsIn(q.ask.replace(/Give.*/, '')), go = (w, shut) => { const v = new Map(); for (const [s, x] of w) for (const d of [1, -1]) if (!shut || s + d) v.set(s + d, (v.get(s + d) ?? 0) + x / 2); return v; }; let w = new Map([[0, 1]]); for (let i = 0; i < k; i++) w = go(w); w = new Map([[0, w.get(0)]]); for (let i = k; i < n; i++) w = go(w, true); return near(q.answer, add([...w.values()]), 1e-9); },
    // The exact chances for this number of rounds, added up over the part that is asked for.
    (q) => { const v = numsIn(q.ask.split('Give')[0]), n = v[0] / 2, [a, b] = /first/.test(q.ask) ? [0, v[1]] : /last \d/.test(q.ask) ? [100 - v[1], 100] : [v[1], v[2]], u = [1]; for (let i = 1; i <= n; i++) u.push((u[i - 1] * (2 * i - 1)) / (2 * i)); let s = 0; for (let i = Math.round((a * n) / 100); i <= Math.round((b * n) / 100); i++) s += u[i] * u[n - i]; return near(q.answer, s, 1.6e-3); },
  ],
  'one-line-or-two': [
    (q) => { const [m, l] = numsIn(q.ask), own = line(l, m, 1), one = line(2 * l, m, 2); return two(q, (60 * own.inside) / l - 60 / m, (60 * one.inside) / (2 * l) - 60 / m, 1e-5); },
    (q) => { const [l, fast, slow] = numsIn(q.ask); return two(q, (60 * line(l, fast, 1).inside) / l, (60 * line(l, slow, 2).inside) / l, 1e-5); },
    (q) => { const [c, l, m] = numsIn(q.ask); return near(q.answer, line(l, m, c).busy, 1e-6); },
  ],
  'first-time-there': [
    (q) => { const v = numsIn(q.ask), [p, , k, n] = v; let w = new Map([[0, 1]]), hit = 0; for (let i = 0; i < n; i++) { const y = new Map(); hit = 0; for (const [s, x] of w) for (const [d, z] of [[1, p], [-1, 1 - p]]) if (s + d === k) hit += x * z; else y.set(s + d, (y.get(s + d) ?? 0) + x * z); w = y; } return near(q.answer, hit, 1e-9); },
    // The exact share that has not been there after so many steps, from the binomial chances around the middle.
    (q) => { const [, , , c, k] = numsIn(q.ask), n = 2 * Math.round(q.answer / 2), lg = (x) => (x + 0.5) * Math.log(x) - x + 0.5 * Math.log(2 * Math.PI) + 1 / (12 * x), at = (s) => Math.exp(lg(n) - lg((n + s) / 2) - lg((n - s) / 2) - n * Math.LN2); let left = 0; for (let s = -k; s < k; s++) if (s % 2 === 0) left += at(s); return near(left, c / 100, (c / 100) * 0.012); },
  ],
  'two-walls-and-a-wind': [
    (q) => { const [a, b, m, s] = numsIn(q.ask), full = walls(m, s, a, b, 0, 1); return near(q.answer, /empty before/.test(q.ask) ? 1 - full : full, 2e-4); },
    (q) => { const [a, b, m, s] = numsIn(q.ask); return near(q.answer, walls(m, s, a, b, 1, 0), 2e-3 * (1 + q.answer)); },
  ],
  'runaway-likelihood': [
    (q) => sameLetters(q, q.show.table.rows.map((r) => best(r[1]))),
    (q) => { const v = numsIn(q.ask), [n, good, w, , rest] = v; assert.equal(v[3], n - 1); return near(Math.log(w * bell(0, 0, q.answer ** 2)) + rest, good, 2e-3); },
  ],
  'unknowns-that-multiply': [
    (q) => { const t = q.ask, k = manyTimes(t) ?? Number(t.match(/(\d+) times/)[1]), part = within(k, 1) / k; if (/really/.test(t)) return near(got(q) * part, numsIn(t.split('estimate of this variance is ')[1])[0], 1e-9); return near(got(q), part * Number(t.match(/variance (\d+)/)[1]), 1e-9); },
    (q) => { const t = q.ask, f = numsIn(t)[0], a = manyTimes(t) ?? Number(t.match(/measured (\d+) times/)[1]), b = Number(t.match(/others (\d+) times/)[1]), s = Number(t.match(/variance (\d+)/)[1]); return near(got(q), (f * within(a, s) + (1 - f) * within(b, s)) / (f * a + (1 - f) * b), 1e-9); },
  ],
  'sure-or-large': [
    (q) => { const [n, d, s] = numsIn(q.ask); return two(q, d / Math.sqrt((n * s * s) / (n * n)), d / s); },
    // Points inside each interval are looked at one by one.
    (q) => { const m = numsIn(q.ask)[0]; return sameLetters(q, q.show.table.rows.map(([, x]) => { const [e, h] = numsIn(x), in_ = range(0, 2000).map((i) => e - h + (i * h) / 1000); return /too small to matter/.test(q.ask) ? in_.every((y) => y > 0 && y < m) : /surely matters/.test(q.ask) ? in_.every((y) => y > m) : in_[0] < 0 && in_.at(-1) > 0 && in_.some((y) => y > m); })); },
    (q) => { const [n, z] = numsIn(q.ask), se = Math.sqrt(1 / n + 1 / n); return near(q.answer, Phi((z * se) / Math.sqrt(2)), 1e-6); },
  ],
  'worth-of-a-chain': [
    (q) => { const v = numsIn(q.ask); if (/should be/.test(q.ask)) { const [c, w] = [/\$([\d.]+)\^k/, /that of (\d+)/].map((x) => Number(q.ask.match(x)[1])); return near(q.answer / pairs(Math.round(q.answer), (k) => c ** k), w, 0.008 * w); } const c = Number(q.ask.match(/\$([\d.]+)\^k/)[1]); return near(q.answer, v[0] / pairs(v[0], (k) => c ** k), 0.008 * q.answer); },
    (q) => { const n = numsIn(q.ask)[0], [, w, a, u, b] = q.ask.match(/\$([\d.]+) \\cdot ([\d.]+)\^k \+ ([\d.]+) \\cdot ([\d.]+)\^k\$/).map(Number); near(w + u, 1); return near(q.answer, n / pairs(n, (k) => w * a ** k + u * b ** k), 0.008 * q.answer); },
    (q) => { const c = Number(q.ask.match(/\$([\d.]+)\^k/)[1]), m = Number(q.ask.match(/every (\d+)/)[1]), N = 3e5 * m; return near(q.answer, (m * pairs(N / m, (k) => c ** (m * k))) / pairs(N, (k) => c ** k), 1e-3 * q.answer); },
    (q) => { const [a, b, n] = [/1 to 2 with probability ([\d.]+)/, /2 to 1 with probability ([\d.]+)/, /watch (\d+)/].map((x) => Number(q.ask.match(x)[1])); let p = 0.5; for (let i = 0; i < 9000; i++) p = p * (1 - a) + (1 - p) * b; const w = [1]; const back = (k) => { while (w.length <= k) { const x = w.at(-1); w.push(x * (1 - a) + (1 - x) * b); } return (w[k] - p) / (1 - p); }; return near(q.answer, Math.sqrt((p * (1 - p) * pairs(n, back)) / n), 0.006 * q.answer); },
  ],
};
function race(q) { const p = numsIn(q.ask)[0], [A, B] = q.ask.match(/until ([HT]+) or ([HT]+) appears/).slice(1), x = chase(p, A, B); if (/expected/.test(q.ask)) return near(got(q), x.time, 1e-6 * (1 + x.time)); assert.ok(q.ask.includes(`that ${A} comes first`)); return near(got(q), x.a, 1e-9); }
