// Checks for site/books/probability-book/deep-a.js. The numbers are read from the question's words, and the answers counted, simulated by
// weights or integrated here.
import { range, add, C, area, bell, perms, tuples, numsIn, plain, sameClaims, ranked, ordered, close, assert } from './tools.js';

const got = (q) => (q.kind === 'num' ? q.answer : q.fields[0].answer / q.fields[1].answer), ok = (a, b, tol = 1e-7) => { assert.ok(Math.abs(a - b) <= tol * (1 + Math.abs(b)), `${a} against ${b}`); return true; };
const near = (a, b, d) => { assert.ok(Math.abs(a - b) <= d, `${a} against ${b}`); return true; };
const pois = (m, n = 160) => { const v = [Math.exp(-m)]; for (let k = 1; k < n; k++) v.push((v[k - 1] * m) / k); return v; };
const moments = (v) => { const m = add(v.map((p, k) => p * k)); return [m, add(v.map((p, k) => p * (k - m) ** 2))]; };
/** Chance that a Cauchy value is within c: its density added up over angles, not by arctan. */
const cauchy = (scale, c) => area((x) => (2 * scale) / (Math.PI * (scale * scale + x * x)), 0, c, 6000);
/** P(a normal value over an independent one lies in a range): one variable at a time. */
const quotient = (s, t, lo, hi, n = 160, m = 700) => 2 * area((y) => bell(y, 0, t * t) * area((x) => bell(x, 0, s * s), Math.max(lo * y, -9 * s), Math.min(hi * y, 9 * s), n), 1e-9, 9 * t, m);
const WORDS = { one: 1, two: 2, three: 3, four: 4, five: 5 };

export default {
  'forced-by-rules': [
    (q) => { const { a, b, c, d } = q.data, [pa, pb] = numsIn(q.ask); assert.ok(close(pa * 100, a) && close(pb * 100, b)); const day = range(0, 99).map((i) => [i < a, i < b]), P = (f) => day.filter(f).length / 100, room = (k, x) => k > 100 - P(x) * 100; return sameClaims(q, (n) => ({ only: P(([x, y]) => y && !x), none: P(([x, y]) => !x && !y), or: P(([x, y]) => x || y), and: P(([x, y]) => x && y), meetB: room(c, ([, y]) => y), meetA: room(d, ([x]) => x) })[n]); },
    (q) => { const t = plain(q.ask), first = Number(t.match(/P\(A_1\) = ([\d.]+)/)[1]), step = Number(t.match(/has \$([\d.]+)\$ of/)[1]), p = range(1, 400).map((k) => first * step ** (k - 1)), m = t.match(/one of \$A_\{(\d)\}/); const x = /none/.test(t) ? 1 - add(p) : /even number/.test(t) ? add(p.filter((_, i) => i % 2)) : /odd/.test(t) ? add(p.filter((_, i) => i % 2 === 0)) : add(p.slice(Number(m[1]) - 1)); return ok(got(q), x); },
    (q) => { const [m, x] = numsIn(q.ask); if (q.data.g) { const a = x / 100 / m; let none = 1; for (let i = 0; i < m; i++) none *= 1 - a; return near(q.fields[0].answer * m, x, 1e-6) && near(q.fields[1].answer, 100 * (1 - none), 1e-6); } return near(q.fields[0].answer, x, 1e-9) && near(q.fields[1].answer, Math.min(100, add(range(1, m).map(() => x))), 1e-6); },
    (q) => { const v = numsIn(q.claim); return ordered(q, close(add(v.slice(0, -2)), v.at(-1)) && v.at(-2) === 0); },
  ],
  'how-you-know': [
    // Every family is listed with its weight, and so is every way of picking a member.
    (q) => { const t = plain(q.ask), n = Number(t.match(/There are (\d)/)[1]), p = Number(t.match(/probability \$([\d.]+)\$/)[1]), k = /all (\w+) are|both are/.test(t) ? n : WORDS[t.match(/exactly (\w+) of/)[1]]; let top = 0, all = 0; for (const f of tuples([0, 1], n)) { const w = add(f.map((x) => Math.log(x ? p : 1 - p))), told = /oldest/.test(t) ? f[0] : /At least one/.test(t) ? +(add(f) > 0) : add(f) / n; all += Math.exp(w) * told; if (add(f) === k) top += Math.exp(w) * told; } return ok(got(q), top / all); },
    (q) => { const { n, d, m } = q.data, t = q.ask; assert.ok(t.includes(`with ${['', '', 'two', 'three'][n]} children`) && (/of all children are of this kind/.test(t) ? close(numsIn(t.split('equally likely')[1])[0], m / d) : (m === 1 || /half/.test(t) || new RegExp(`\\b${m}\\b`).test(t)) && [/day of the week/, /each month/, /season/, /hour of the day/, /month of 30/][[7, 12, 4, 24, 30].indexOf(d)].test(t))); const kid = [[1, 1, m], [1, 0, d - m], [0, 0, d]]; let top = 0, all = 0; for (const f of tuples(kid, n)) { const w = f.reduce((s, x) => s * x[2], 1); if (f.some((x) => x[1])) { all += w; if (f.every((x) => x[0])) top += w; } } return ok(got(q), top / all); },
  ],
  'too-even-too-wild': [
    (q) => { const v = numsIn(q.ask), n = v[0], f = range(0, 4).map((i) => (i ? v[2 * i + 2] : v[2])); assert.deepEqual(f, q.data.f); assert.equal(add(f), n); const xs = f.flatMap((c, k) => range(1, c).map(() => k)), m = add(xs) / n, s = add(xs.map((x) => (x - m) ** 2)) / n, z = n * Math.exp(-m), r = (x, d) => Math.round(x * 10 ** d) / 10 ** d; return sameClaims(q, (k) => ({ mean: r(m, 2), var: r(s, 2), wild: s > m, zeros: r(z, 1), more: f[0] > z })[k], 1e-6); },
    (q) => { const v = numsIn(q.ask); let law; if (/hotline/.test(q.ask)) { const [w, a, b] = v, x = pois(a), y = pois(b); law = x.map((p, k) => (w / 100) * p + (1 - w / 100) * y[k]); } else if (/Minibuses/.test(q.ask)) { const [a, k] = v; law = []; pois(a, 130).forEach((p, i) => { law[k * i] = p; }); law = Array.from(law, (x) => x ?? 0); } else { const [n, w] = v; law = range(0, n).map((k) => C(n, k) * (w / 100) ** k * (1 - w / 100) ** (n - k)); } const [m, s] = moments(law); return near(q.fields[0].answer, m, 1e-6) && near(q.fields[1].answer, s, 1e-5); },
  ],
  'what-is-left': [
    // The failure rate is found from the law by a small difference and then added up over the coming years.
    (q) => { const { kind, c } = q.data, v = numsIn(q.ask.split('$.')[1]), S = [(t) => Math.exp((-t * t) / c), (t) => c / (c + t), (t) => (c / (c + t)) ** 2][kind], rate = (t) => -(Math.log(S(t + 1e-4)) - Math.log(S(t - 1e-4))) / 2e-4; assert.ok(q.ask.includes(`${c}`)); return near(q.answer, Math.exp(-area(rate, v[0], v[0] + v[1], 200)), 1e-6); },
    (q) => { const t = numsIn(q.ask)[0]; return ranked(q, ([k, c]) => { const S = { e: (x) => Math.exp(-c * x), w: (x) => Math.exp((-x * x) / c), p: (x) => c / (c + x), u: (x) => 1 - x / c }[k]; return (S(t) - S(t + 1e-5)) / (1e-5 * S(t)); }); },
  ],
  'squared-bells': [
    // The squares are added two at a time on circles.
    (q) => { const { k } = q.data, v = numsIn(q.ask), s = v.at(-3), c = v.at(-2), ring = (x) => Math.exp(-x / (2 * s * s)) / (2 * s * s); assert.ok(k === 2 || v[0] === k); const dens = k === 2 ? ring : k === 4 ? (x) => area((u) => ring(u) * ring(x - u), 0, x, 20) : (x) => area((u) => ring(u) * area((w) => ring(w) * ring(x - u - w), 0, x - u, 10), 0, x, 20); return near(q.answer, 1 - area(dens, 0, c, 600), 1e-5); },
    (q) => { const [n, , s] = numsIn(q.ask), { m } = q.data, M = (k) => area((x) => x ** k * bell(x, 0, s * s), -12 * s, 12 * s), one = M(2), v = M(4) - one * one, mean = n * one, vr = n * v; return sameClaims(q, (k) => ({ mean, var: vr, shape: (mean * mean) / vr, rate: mean / vr, add: (n + m) * one, exp: close(mean * mean, vr, 1e-6) })[k], 1e-5); },
  ],
  'divided-by-noise': [
    (q) => { const v = numsIn(q.ask), [, s, t] = v, c = Math.abs(v.at(/away from 0/.test(q.ask) ? -3 : -2)), inside = quotient(s, t, -c, c); assert.equal(v[0], 0); return near(q.answer, /away from 0/.test(q.ask) ? 1 - inside : /larger than/.test(q.ask) ? (1 - inside) / 2 : inside, 2e-4); },
    (q) => { const [, s, t] = numsIn(q.ask), { k } = q.data, mid = (a, b) => { let lo = 0, hi = 60; for (let i = 0; i < 22; i++) { const m = (lo + hi) / 2; if (quotient(a, b, -m, m, 24, 120) < 0.5) lo = m; else hi = m; } return lo; }, pull = (a, b) => { const x = mid(a, b); return [[a, b], [b, a], [a * a, b * b], [b * b, a * a], [a * k, b], [a, b * k]].map(([u, v]) => u / v).reduce((p, y) => (Math.abs(y - x) < Math.abs(p - x) ? y : p)); }; return sameClaims(q, (n) => (n === 'half' ? pull(s, t) : n === 'turn' ? pull(t, s) : n === 'double' ? pull(s, t * k) : { mean: false, median: true, known: true }[n]), 1e-9); },
  ],
  'dice-and-dial': [
    (q) => { const [w, a, b, t] = numsIn(q.ask), left = (m) => area((x) => Math.exp(-x / m) / m, t, t + 40 * m, 4000), A = (w / 100) * left(a), B = (1 - w / 100) * left(b); return near(q.fields[0].answer, A + B, 1e-6) && near(q.fields[1].answer, A / (A + B), 1e-6); },
    // The dial is cut into 27720 equal steps.
    (q) => { const v = numsIn(q.ask), m = v[0], c = Number(q.ask.match(/between 0 and \$(\d*)N/)[1] || 1), x = numsIn(q.ask.split(/is (?:above|below) /)[1])[0] / c, up = /is above/.test(q.ask), hit = (n) => { const N = 27720 * 40; let c = Math.min(N, Math.round((x / n) * N)); if (up) c = N - c; return c / N / m; }, all = add(range(1, m).map(hit)); assert.equal(v[1], 0); return ok(got(q), q.data.back ? hit(numsIn(q.ask.split('showed ')[1])[0]) / all : all); },
  ],
  'one-at-a-time': [
    (q) => { const [a, b, c] = numsIn(q.ask), word = q.ask.split('of the colours ')[1].split(', in this')[0].match(/red|blue/g); let urn = [...Array(a).fill('red'), ...Array(b).fill('blue')], p = 1; for (const w of word) { p *= urn.filter((x) => x === w).length / urn.length; urn = [...urn, ...Array(c).fill(w)]; } return ok(got(q), p); },
    // Counts the pasts that can be told apart, day by day.
    (q) => { const { k } = q.data, [n, m] = numsIn(q.ask); assert.ok(k === 0 ? /no other day/.test(q.ask) : k === 1 ? /only on the day before/.test(q.ask) : numsIn(q.ask).at(-1) === k); let need = 0; for (let day = 1; day <= n; day++) need += tuples(range(1, m), Math.min(day - 1, k)).length * (m - 1); let all = 1; for (let i = 0; i < n; i++) all *= m; return q.fields[0].answer === all - 1 && q.fields[1].answer === need; },
  ],
  'below-a-line': [
    (q) => { const v = numsIn(q.ask), a = v[1], b = v[3], s = v[4], F = (t) => area((x) => Math.min(1, Math.max(0, (t - x) / b)) / a, 0, a, 24 * a * b); return q.data.dens ? near(got(q), (F(s + 0.01) - F(s - 0.01)) / 0.02, 0.012 / (a * b)) : near(got(q), F(s), 1e-5); },
    (q) => { const { a, b } = q.data, v = numsIn(q.claim); assert.ok(v[0] === a && v[1] === b); return ordered(q, [0.02, 0.1, 0.3].every((t) => close(area((x) => a * Math.exp(-a * x) * b * Math.exp(-b * (t - x)), 0, t, 400), v[2] * (Math.exp(-a * t) - Math.exp(-b * t)), 1e-5))); },
  ],
  'stubborn-averages': [
    // Two Cauchy values are added by integrating, and doubling the number of values leads to all others.
    (q) => { const { n, s, m } = q.data; assert.ok(numsIn(q.ask).includes(s)); const dens = (x, g) => g / (Math.PI * (g * g + x * x)), two = Math.PI * area((u) => { const x = Math.tan(u); return dens(x, 1) * dens(0 - x, 1) * (1 + x * x); }, -Math.PI / 2 + 1e-9, Math.PI / 2 - 1e-9), scale = 1 / two; assert.ok(close(scale, 2, 1e-5)); const r3 = (x) => Math.round(x * 1000) / 1000; return sameClaims(q, (k) => ({ avgC: s, sumC: n * s, avgN: r3(Math.sqrt(n * s * s) / n), more: false, big: m * s })[k], 1e-9); },
    (q) => { const { a, b } = q.data, t = q.ask.split('What is ')[1], w = t.match(/\|(\d*)X ([+-]) (\d*)Y\| > (\d+)/), s = Number(q.ask.match(/scales (\d+) and (\d+)/)[1]), u = Number(q.ask.match(/scales (\d+) and (\d+)/)[2]); assert.ok(Number(w[1] || 1) === a && Number(`${w[2]}${w[3] || 1}`) === b); const c = Number(w[4]), A = Math.abs(a) * s, B = Math.abs(b) * u; return near(q.answer, area((v) => { const x = A * Math.tan(v); return (1 - 0.5 * (cauchySigned(B, c - x) + cauchySigned(B, c + x)) ) / Math.PI; }, -Math.PI / 2 + 1e-7, Math.PI / 2 - 1e-7, 4000), 2e-4); },
  ],
};
/** P(-c < value < c) with the sign of c kept, for a Cauchy value. */
function cauchySigned(scale, c) { return (2 / Math.PI) * Math.atan(c / scale); }
void cauchy; void perms;
