// Checks for site/books/probability-book/deep-b.js. The numbers are read from the question's words; the answers are summed, stepped through
// or integrated here.
import { range, add, C, area, bell, Phi, tuples, numsIn, plain, sameClaims, ranked, close, solve, assert } from './tools.js';

const got = (q) => (q.kind === 'num' ? q.answer : q.fields[0].answer / q.fields[1].answer), near = (a, b, d = 1e-6) => { assert.ok(Math.abs(a - b) <= d, `${a} against ${b}`); return true; };
const two = (q, a, b, d = 1e-6) => near(q.fields[0].answer, a, d * (1 + Math.abs(a))) && near(q.fields[1].answer, b, d * (1 + Math.abs(b)));
/** Value and slopes of a characteristic function near 0, by small steps, from its real and imaginary parts. */
const cx = { exp: ([a, b]) => [Math.exp(a) * Math.cos(b), Math.exp(a) * Math.sin(b)], mul: ([a, b], [c, d]) => [a * c - b * d, a * d + b * c], inv: ([a, b]) => { const n = a * a + b * b; return [a / n, -b / n]; } };
/** Mean and mean square of the third-power error of one flip, by listing its two results. */
const flip = (p) => { const x = [[0, 1 - p], [1, p]], m = add(x.map(([v, w]) => v * w)), v = add(x.map(([y, w]) => (y - m) ** 2 * w)); return add(x.map(([y, w]) => Math.abs(y - m) ** 3 * w)) / v ** 1.5; };
const word = (t) => plain(t).replace(/\\,/g, '');

export default {
  'same-moments': [
    (q) => { const rows = q.show.table.rows.map((r) => r.slice(1).map((x) => numsIn(x)[0])), at = q.show.table.head.slice(1).map((x) => numsIn(x)[0]), M = (w, k) => add(w.map((p, i) => p * at[i] ** k)); assert.ok(rows.every((w) => close(add(w), 1) && w.every((p) => p >= 0))); let m = 0; while (Math.abs(M(rows[0], m + 1) - M(rows[1], m + 1)) < 1e-9) m++; return q.fields[0].answer === m && near(q.fields[1].answer, M(rows[0], m + 1) - M(rows[1], m + 1), 1e-6); },
    (q) => { const v = numsIn(q.ask), law = (c, s) => { const p = solve([[1, 1, 1], [-c, 0, c], [c * c, 0, c * c]], [1, 0, s]); return p; }; if (q.data.kind === 0) { const c = v[2], s = v.find((x, i) => x === q.data.v && i > 2); assert.ok(q.ask.includes(`= ${s}$`)); return near(got(q), law(c, s)[2]); } const { c, b, v: s } = q.data, k = numsIn(q.fields[0].label)[0]; assert.ok(q.ask.includes(`$-${c}$, 0, ${c},`) && q.ask.includes(`$-${b}$, 0, ${b}.`) && q.ask.includes(`variance ${s},`) && q.ask.includes(`X^${k}`)); const M = (x) => { const p = law(x, s); return (p[0] + p[2]) * x ** k; }; return two(q, M(c), M(b)); },
  ],
  'law-from-waves': [
    // The function in the question is integrated against a wave, and its bend at 0 is measured.
    (q) => { const t = q.ask.split('} = ')[1] ?? q.ask, body = plain(q.ask.split('E[e^{itX}] = ')[1].split('$. What')[0]), terms = body.split(' + '), f = (x) => Number(terms[0]) + add(terms.slice(1).map((s) => { const m = s.match(/^([\d.]*)\\cos (\d*)t$/); assert.ok(m, `${s} ${t}`); return Number(m[1] || 1) * Math.cos(Number(m[2] || 1) * x); })); near(f(0), 1, 1e-9); const at = q.ask.match(/P\(X = (\d+)\)/); return at ? near(got(q), area((x) => f(x) * Math.cos(Number(at[1]) * x), -Math.PI, Math.PI, 4000) / (2 * Math.PI), 1e-6) : near(got(q), (2 * f(0) - f(1e-3) - f(-1e-3)) / 1e-6, 1e-3); },
    (q) => { const { kind, a, b, c } = q.data, f = (t) => [() => cx.exp([-b * t * t, a * t]), () => { let z = cx.exp([0, a * t]); for (let i = 0; i < c; i++) z = cx.mul(z, cx.inv([1, -b * t])); return z; }, () => { const w = cx.exp([0, b * t]); return cx.exp([c * (w[0] - 1), a * t + c * w[1]]); }, () => cx.exp([-Math.log(1 + b * t * t), a * t])][kind](), h = 1e-4, u = f(h), arg = Math.atan2(u[1], u[0]), size = Math.log(Math.hypot(...u)); const seen = numsIn(q.ask.split('[e^{itX}] = ')[1]); assert.ok(Math.abs(a) === 1 || seen.includes(a)); return near(q.fields[0].answer, arg / h, 1e-3) && near(q.fields[1].answer, (-2 * size) / (h * h), 0.02); },
  ],
  'size-of-the-error': [
    (q) => { const v = numsIn(q.ask), L = flip(v[0]); if (q.kind === 'num' && /What is this guarantee/.test(q.ask)) return near(q.answer, (0.48 * L) / Math.sqrt(v[1]), 1e-8); const e = numsIn(q.ask.split('at most')[1])[0]; return (0.48 * L) / Math.sqrt(q.answer) <= e + 1e-7 && (0.48 * L) / Math.sqrt(q.answer - 1) > e - 1e-9; },
    (q) => ranked(q, ([p, n]) => flip(p) / Math.sqrt(n)),
  ],
  'rarely-large': [
    // Markov: the worst law puts its mass exactly at the border.
    (q) => { const { p, a, c, e, n, d } = q.data, t = word(q.ask); assert.ok(t.includes(`{${c}}`) && t.includes(`n = ${n}$`) && t.includes(`\\ge ${e}$`) && t.includes(`${100 * d}%`) && t.includes(p === 1 ? '|X_n - X| \\le' : `|^${p} \\le`) && t.includes(a === 0.5 ? '\\sqrt{n}' : a === 1 ? '{n}' : '{n^2}')); const worst = (k) => { const mean = c / k ** a; let u = 0, w = 1; for (let i = 0; i < 60; i++) { const m = (u + w) / 2; if (m * e ** p > mean) w = m; else u = m; } return u; }, N = q.fields[1].answer; return near(q.fields[0].answer, worst(n), 1e-9) && worst(N) <= d + 1e-9 && worst(N - 1) > d - 1e-9; },
    // Sizes are compared at two very large n; sums are judged by how much each doubling adds.
    (q) => { const { a, b, g, h, m } = q.data, x = (L) => a * L / 4, lp = (L) => -b * L / 4, mean = (k) => (L) => k * x(L) + lp(L), far = 400, goes = (f) => f(2 * far) - f(far), block = (e) => (e + 1) * Math.LN2 < -1e-9; assert.ok(numsIn(q.ask).length >= 2 && g && h); return sameClaims(q, (n) => ({ bounded: goes(mean(2)) <= 1e-9, mean: goes(mean(1)) < -1e-9, stay: goes(mean(1)) > 1e-9, square: goes(mean(2)) < -1e-9, sure: block(-b / 4), ui: goes(mean(1)) < -1e-9, sub: block((-b / 4) * m) })[n]); },
    (q) => { const t = q.ask.replace(/n\$ with/, 'n^{1}$ with').match(/n\^\{(\d+)(?:\/(\d+))?\}\$ with probability \$n\^\{-(\d+)\/(\d+)\}/), A = Number(t[1]) / Number(t[2] || 1), B = Number(t[3]) / Number(t[4]); let m = 1; while (m * B <= 1 + 1e-12) m++; let p = 0; while ((p + 0.001) * A - B < -1e-9) p += 0.001; return q.fields[0].answer === m && near(q.fields[1].answer, p, 0.0021); },
  ],
  'how-far-from-mixed': [
    // Every event is tried.
    (q) => { const [p, w] = q.show.table.rows.map((r) => r.slice(1).map((x) => Number(x.replace('%', '')) / 100)); near(add(p), 1); near(add(w), 1); const gap = (e) => Math.abs(add(e.map((x, i) => (x ? p[i] - w[i] : 0)))), all = tuples([0, 1], p.length); return two(q, Math.max(...all.map(gap)), Math.max(...all.filter((e) => add(e) === 1).map(gap))); },
    (q) => { const v = numsIn(q.ask), A = v[2], B = v[5], n = q.data.n, e = q.data.e; assert.ok(numsIn(q.ask.split('after')[1])[0] === n && numsIn(q.ask.split('at most')[1])[0] === e); const pi = solve([[1, 1], [A, -B]], [1, 0]), after = (k) => { let p = [1, 0]; for (let i = 0; i < k; i++) p = [p[0] * (1 - A) + p[1] * B, p[0] * A + p[1] * (1 - B)]; return Math.abs(p[0] - pi[0]); }; let N = 0; while (after(N) > e + 1e-12) N++; return near(q.fields[0].answer, after(n), 1e-8) && q.fields[1].answer === N; },
  ],
  'rates-into-chances': [
    // A very short stretch of time, in many tiny steps.
    (q) => { const R = q.show.table.rows.map((r) => r.slice(1).map((x) => Number(x || 0))), p = numsIn(q.ask.split('probabilities ')[1]).slice(0, 3), j = numsIn(q.ask.split('probability of state ')[1])[0] - 1, h = 1e-7; const next = p.map((x, k) => x + h * add(p.map((y, i) => (i === k ? 0 : y * R[i][k] - x * R[k][i])))); near(add(next), 1, 1e-9); return near(q.answer, (next[j] - p[j]) / h, 1e-5); },
    (q) => { const [a, b] = numsIn(q.ask), t = numsIn(q.ask.split('usable in ')[1])[0]; let p = /It is usable now/.test(q.ask) ? 1 : 0; const n = 4000, h = t / n, f = (x) => b * (1 - x) - a * x; for (let i = 0; i < n; i++) p += h * f(p + (h / 2) * f(p)); return near(q.answer, p, 1e-6); },
  ],
  'price-without-forecast': [
    // The holding and the cash that give the option's payment in both cases.
    (q) => { const m = q.ask.match(/£(\d+)/g).map((x) => Number(x.slice(1))), [s, u, d] = m, K = m.at(-1), pay = (x) => Math.max(0, /to buy/.test(q.ask) ? x - K : K - x), [h, cash] = solve([[u, 1], [d, 1]], [pay(u), pay(d)]); return two(q, h, h * s + cash); },
    // Backwards through the tree, one rebuilt day at a time.
    (q) => { const m = q.ask.match(/£(\d+)/g).map((x) => Number(x.slice(1))), [, up, dn] = q.ask.match(/by ([\d.]+) or by ([\d.]+)\./).map(Number), day = (x, left) => { if (!left) return Math.max(0, x - m[1]); const [h, c] = solve([[x * up, 1], [x * dn, 1]], [day(x * up, left - 1), day(x * dn, left - 1)]); return h * x + c; }; return near(q.answer, day(m[0], 2), 1e-7); },
  ],
  'small-influences': [
    (q) => { const t = q.ask, n = numsIn(t)[0], d = Number(t.match(/for \$t = ([\d.]+)\$/)[1]), k = q.data.k, c = /pictures/.test(t) ? 1 : /average rating/.test(t) ? k / n : /twice in a row/.test(t) ? 2 : k; if (/average|weigh/.test(t)) assert.ok(new RegExp(`(from|between) 0 (to|and) ${k}\\b`).test(t)); return near(q.answer, Math.exp((-2 * d * d) / add(range(1, n).map(() => c * c))), 1e-8); },
    (q) => { const v = numsIn(q.ask), [n, , k] = v, g = Number(q.ask.match(/probability (\d+)%/)[1]), c = /average/.test(q.ask) ? k / n : k, sum = add(range(1, n).map(() => c * c)), risk = (t) => (/up or down/.test(q.ask) ? 2 : 1) * Math.exp((-2 * t * t) / sum); return near(risk(q.answer), g / 100, 1e-6); },
  ],
  'walks-from-afar': [
    // The bell is added up here; for the first level a real walk with these steps is followed too when it is short.
    (q) => { const { s, a } = q.data, n = numsIn(q.ask)[1]; assert.ok(q.ask.includes(String(a)) && (q.ask.includes(`standard deviation ${s}`) || q.ask.includes(`up or down ${s} `))); const x = 2 * (1 - Phi(a / Math.sqrt(add(range(1, n).map(() => s * s))))); if (n <= 100) { const top = Math.ceil(a / s - 1e-9); let w = new Map([[0, 1]]), hit = 0; for (let i = 0; i < n; i++) { const y = new Map(); for (const [h, p] of w) for (const g of [h - 1, h + 1]) if (g >= top) hit += p / 2; else y.set(g, (y.get(g) ?? 0) + p / 2); w = y; } assert.ok(Math.abs(hit - x) < 0.2, `${hit} ${x}`); } return near(q.answer, x, 2e-4); },
    // The path is followed by the density of its first visit, and from there on it is a fresh start.
    (q) => { const { a, b, s } = q.data, n = numsIn(q.ask)[1], T = s * s * n; assert.ok(q.ask.includes(`reaches ${a} `) && q.ask.includes(`at $${b}$ or below`)); const f = (u) => (u < 1e-9 ? 0 : (a / (Math.sqrt(2 * Math.PI) * u ** 1.5)) * Math.exp((-a * a) / (2 * u))), x = area((w) => { const u = T * (1 - w * w), left = T - u; return left < 1e-9 ? (b < a ? 0 : 1) * f(u) * 0 : f(u) * Phi((b - a) / Math.sqrt(left)) * 2 * T * w; }, 0, 1, 400); return near(q.answer, x, 1.5e-3); },
  ],
  'letting-a-computer-walk': [
    (q) => { const t = word(q.ask), m = t.match(/dX = ([\d.]*)\(?(?:(\d+) - )?X\)?dt \+ ([\d.]*)(X?)dB/), x0 = Number(t.match(/X\(0\) = (\d+)/)[1]), h = Number(t.match(/h = ([\d.]+)/)[1]), Z = t.match(/drawn are \$(-?[\d.]+)\$ and \$(-?[\d.]+)\$/).slice(1).map(Number), k = Number(m[1] || 1), s = Number(m[3] || 1), pull = (x) => (m[2] === undefined ? k * x : k * (Number(m[2]) - x)), noise = (x) => (m[4] ? s * x : s); let x = x0; const at = Z.map((z) => (x += pull(x) * h + noise(x) * Math.sqrt(h) * z)); return two(q, at[0], at[1]); },
    (q) => { const t = word(q.ask); if (q.data.kind === 0) { const mu = Number(t.match(/dX = ([\d.]+)Xdt/)[1]), x0 = Number(t.match(/X\(0\) = (\d+)/)[1]), T = Number(t.match(/up to time (\d+)/)[1]), n = Number(t.match(/in (\d+) equal/)[1]); let m = x0; for (let i = 0; i < n; i++) m += (mu * m * T) / n; let y = x0; const N = 20000, h = T / N; for (let i = 0; i < N; i++) y += h * mu * (y + (h / 2) * mu * y); return two(q, m, y, 1e-5); } const k = Number(t.match(/dX = -(\d*)Xdt/)[1] || 1), s = Number(t.match(/\+ (\d*)dB/)[1] || 1), h = Number(t.match(/length (\d+\.\d+)/)[1]), c = 1 - k * h; let v = 0; for (let i = 0; i < 40000; i++) v = c * c * v + s * s * h; return two(q, c, v, 1e-5); },
  ],
  'getting-there': [
    // The weights each estimator puts on the values, for a long and a very long list.
    (q) => { const { c, k, d, m, bias } = q.data, mu = 1.7, est = { last: (n) => [mu, 1 / k], part: (n) => [mu, 1 / Math.floor(n / k)], shift: (n) => [mu + c / (d * n), 1 / n], fixed: (n) => [mu + c / (c + d), 1 / n], shrink: (n) => [(n * mu) / (n + c), n / (n + c) ** 2], times: (n) => [(m * mu) / d, (m / d) ** 2 / n], odd: (n) => [mu, 1 / Math.ceil(n / 2)], ends: () => [mu, 0.5], jump: (n) => [mu, 1 / n + 1 / n], weights: (n) => [mu, (1 / k + (k - 1) / (k * n)) ** 2] }; assert.ok(bias === /unbiased/.test(q.ask)); return sameClaims(q, (id) => { const [m1, v1] = est[id](1e9); if (!bias) return Math.abs(m1 - mu) < 1e-6 && v1 < 1e-6; if (id === 'jump') return Math.abs((1 / 1000) * (c * 1000 - mu)) < 1e-9; return Math.abs(est[id](1000)[0] - mu) < 1e-9; }); },
    (q) => { const v = numsIn(q.ask); if (q.data.th) { const n = v[0], th = Number(q.ask.match(/theta = (\d+)/)[1]), M = (k) => area((x) => x ** k * n * (x / th) ** (n - 1) / th, 0, th, 4000), m = M(1); return two(q, m - th, M(2) - 2 * th * m + th * th, 1e-5); } const [c, s] = q.ask.match(/\\frac\{(\d+)\}\{n\}/g).map((x) => Number(x.match(/\d+/)[0])), e = numsIn(q.ask.split('at most ')[1])[0], f = (n) => Math.sqrt((c / n) ** 2 + s / n); return f(q.answer) <= e + 1e-9 && f(q.answer - 1) > e; },
  ],
  'better-together': [
    (q) => { const v = Number(q.ask.match(/and variance (\d+)/)[1]), x = q.ask.match(/readings are \$([^$]*)\$/)[1].match(/-?\d+/g).map(Number), y = Number(q.ask.match(/reading \$(-?\d+)\$/)[1]), f = 1 - ((x.length - 2) * v) / add(x.map((z) => z * z)); assert.ok(x.includes(y)); return two(q, f, f * y); },
    // At the true means 0 the length of the readings follows a gamma law, and the error is integrated over it.
    (q) => { const { d, v, b } = q.data; assert.ok(numsIn(q.ask)[0] === d && q.ask.includes(`variance ${v}.`)); const top = Math.sqrt(40 + 6 * d), w = (u) => 2 * u ** (d - 1) * Math.exp(-u * u / 2), all = area(w, 1e-9, top, 2000), err = (area((u) => (1 - (d - 2) / (u * u)) ** 2 * u * u * w(u), 1e-9, top, 2000) / all) * v, one = area((x) => (b + x) ** 2 * bell(x, 0, v), -40, 40, 4000); return sameClaims(q, (n) => ({ raw: d * v, zero: err, long: d * one, each: false, cut: 1 - err / (d * v), dims: (d + b - 2) * v })[n], 2e-3); },
  ],
};
void C;
