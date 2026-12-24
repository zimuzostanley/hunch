// Chapter 7. Everything is rebuilt from probability mass functions built one trial at a time: waiting times by running
// the trials forward, samples without replacement draw by draw, and peaks by comparing every value.
// rare-events[1] (order): the limit is checked numerically; the order of the lines is not checked by machine.
import { assert, range, add, close, sameLetters, sameClaims, firstWrong, ordered, onlyRight } from './tools.js';

/** P(j successes after n trials), by adding trials one at a time; `stop` ends a path at that many successes. */
const run = (p, n) => { let d = [1]; for (let t = 0; t < n; t++) { const e = Array(d.length + 1).fill(0); d.forEach((x, j) => { e[j] += x * (1 - p); e[j + 1] += x * p; }); d = e; } return d; };
/** P(the n-th success comes at trial k), for k up to far. */
const waits = (p, n, far) => { let d = Array(n).fill(0), out = [0]; d[0] = 1; for (let t = 1; t <= far; t++) { out.push(d[n - 1] * p); const e = Array(n).fill(0); d.forEach((x, j) => { e[j] += x * (1 - p); if (j + 1 < n) e[j + 1] += x * p; }); d = e; } return out; };
/** Marked items in n draws without replacement, one draw at a time. */
const draws = (N, K, n) => { let d = [1]; for (let t = 0; t < n; t++) { const e = Array(d.length + 1).fill(0); d.forEach((x, j) => { const p = Math.max(0, K - j) / (N - t); e[j] += x * (1 - p); e[j + 1] += x * p; }); d = e; } return d; };
const mean = (d, f = (x) => x) => add(d.map((x, k) => x * f(k))), variance = (d) => mean(d, (x) => x * x) - mean(d) ** 2;
const top = (d) => { const m = Math.max(...d); return d.reduce((b, x, k) => (close(x, m, 1e-9) ? k : b), 0); };
const low = (x) => { for (let b = 1; b < 1e6; b++) { const a = Math.round(x * b); if (Math.abs(x - a / b) < 1e-11) return [a, b]; } return assert.fail(`no small fraction for ${x}`); };
const val = (q) => (q.kind === 'num' ? q.answer : q.fields[0].answer / q.fields[1].answer);
const is = (q, x, tol = 1e-8) => { assert.ok(close(val(q), x, tol), `${q.ask}: ${val(q)} against ${x}`); return true; };
const pois = (m, far = 120) => { const d = [Math.exp(-m)]; for (let k = 1; k < far; k++) d.push((d[k - 1] * m) / k); return d; };

export default {
  'waiting-memory': [
    (q) => { const { p, s, t } = q.data, w = waits(p, 1, 900), after = add(w.slice(s + 1)); assert.ok(close(q.fields[2].answer, add(w.map((x, k) => (k > s ? k * x : 0))) / after, 1e-7)); return is(q, add(w.slice(s + t + 1)) / after); },
    (q) => { const { p, s, t, k } = q.data, w = waits(p, 1, 600), past = add(w.slice(s + 1)), m = mean(w); return sameClaims(q, (n) => ({ tail: past, cond: w[s + t] / past, mean: add(w.map((x, j) => (j > s ? j * x : 0))) / past, mode: w.indexOf(Math.max(...w)), ratio: w[k + 1] / w[k], even: add(w.filter((_, j) => j % 2 === 0)), long: add(w.filter((_, j) => j > m)) > 0.5 })[n], 1e-7); },
    (q) => { const { p } = q.data, w = waits(p, 1, 900), s = mean(w, (x) => x * x); return firstWrong(q, (n) => ({ s, step: p + (1 - p) * mean(w, (x) => (1 + x) ** 2), square: mean(w, (x) => 1 + x) + s + 1e-3, var: variance(w) })[n], 1e-6); },
    (q) => { const { p, u, back, i = 1, j = 1 } = q.data; const win = (b) => { let live = 1, a = 0; for (let t = 0; t < 2000; t++) { for (let k = 0; k < i; k++) { a += live * p; live *= 1 - p; } for (let k = 0; k < j; k++) live *= 1 - b; } return a; }; return back ? (close(win(val(q)), 0.5, 1e-8) || assert.fail(q.ask)) : is(q, win(u)); },
    (q) => { const { p, u, which } = q.data, a = waits(p, 1, 400), b = waits(u, 1, 400); let s = 0; a.forEach((x, i) => b.forEach((y, j) => { s += x * y * (which === 'max' ? Math.max(i, j) : which === 'tie' ? i === j : i < j); })); return is(q, s, 1e-7); },
  ],
  'pinned-trial': [
    null,
    (q) => { const { p, n, m, more } = q.data, by = add(waits(p, n, m)); return is(q, more ? 1 - by : by); },
    (q) => { const { n, k, i, j } = q.data; let all = 0, good = 0; for (let b = 0; b < 2 ** (k - 1); b++) { const at = range(1, k - 1).filter((t) => (b >> (t - 1)) & 1); if (at.length !== n - 1) continue; all++; if (at[i - 1] === j) good++; } return is(q, good / all); },
  ],
  'finite-pool': [
    null,
    (q) => { const { N, K, n } = q.data, p = K / N, two = draws(N, K, 2)[2]; return firstWrong(q, (x) => ({ p, v1: p * (1 - p), cov: two - p * p, var: variance(draws(N, K, n)) })[x], 1e-8); },
    (q) => { const { K, n, k } = q.data; let best = 0, at = 0; for (let N = K + n - k; N < 1500; N++) { let l = 1; for (let i = 0; i < n - k; i++) l *= (N - K - i) / (N - k - i); for (let i = 0; i < k; i++) l *= 1 / (N - i); l *= 1e3 ** k; if (l > best) { best = l; at = N; } } return at; },
  ],
  'rare-events': [
    (q) => { const { m, k, least } = q.data, d = pois(m), x = (least ? add(d.slice(0, k + 1)) : d[k]) * Math.exp(m); assert.ok(close(q.fields[1].answer / q.fields[2].answer, x, 1e-8) && Math.abs(q.fields[0].answer - m) < 1e-9, q.ask); const [, lam] = q.ask.match(/average (\d+)/), u = q.ask.match(/per ([a-z]+)/)[1], size = { hour: 60, kilometre: 1000, day: 24, litre: 1000, page: 40 }[u], t = Number(q.ask.match(/In (\d+)/)[1]); return close(m, (lam * t) / size) || assert.fail(q.ask); },
    (q) => { const { a, d, k } = q.data, n = 4e6, p = a / (n + d); let x = 1; for (let i = 0; i < k; i++) x *= ((n - i) / (i + 1)) * p; x *= (1 - p) ** (n - k); const m = q.claim.match(/\\to (?:\\frac\{(\d+)\}\{(\d+)\}|(\d+))e/); return ordered(q, close(x, (m[3] ? Number(m[3]) : m[1] / m[2]) * Math.exp(-a), 1e-4)); },
    (q) => { const { kind, lam, n, p, m, c } = q.data, d = kind === 'pois' ? pois(lam) : run(p, n); return is(q, mean(d, (x) => x ** m + c * x)); },
  ],
  'peak-value': [
    (q) => top(run(q.data.p, q.data.n)),
    (q) => { const { p, k } = q.data; let c = 0; for (let n = k; n < 14.5 * (k + 2); n++) { const d = run(p, n); if (close(d[k], Math.max(...d), 1e-9)) c++; } return c; },
    (q) => { const d = q.data; return top(d.kind === 'nb' ? waits(d.p, d.n, 400) : draws(d.N, d.K, d.n)); },
  ],
  'mean-variance-clues': [
    (q) => { const [n, a, b] = q.fields.map((f) => f.answer), { kind, m, v } = q.data, d = kind === 'bin' ? run(a / b, n) : waits(a / b, n, 1200); assert.ok(close(mean(d), m, 1e-6) && close(variance(d), v, 1e-5), q.ask); return true; },
    (q) => sameLetters(q, q.data.mv.map(([k, m, v]) => ({ bin: () => range(1, 1300).some((n) => m < n && close(m * (1 - m / n), v, 1e-10)), poi: () => close(variance(pois(m)), v, 1e-6), geo: () => close(variance(waits(1 / m, 1, 1200)), v, 1e-5), nb: () => range(1, 200).some((n) => n < m && close((n * (1 - n / m)) / (n / m) ** 2, v, 1e-9)), one: () => close((1 - m) * m * m + m * (1 - m) ** 2, v, 1e-10), whole: () => v >= (m - Math.floor(m)) * (Math.ceil(m) - m) - 1e-12 })[k]())),
    (q) => { const { a, b, w } = q.data, x = pois(a), y = pois(b); return is(q, variance(x.map((t, k) => w * t + (1 - w) * y[k])), 1e-7); },
  ],
  // The family of each description is recognised here from its wording alone.
  'hear-the-story': [
    (q) => sameLetters(q, q.show.table.rows.map(([, s]) => (/first/i.test(s) ? 'geometric' : /until/.test(s) ? 'negative binomial' : /steady|scattered/.test(s) && !/free/.test(s) ? 'Poisson' : /hand|together|lot|different ones/.test(s) ? 'hypergeometric' : 'binomial') === q.data.target)),
    (q) => { const d = q.data; return onlyRight(q, d.kind === 'bin' ? run(d.p, d.n)[d.k] : d.kind === 'nb' ? waits(d.p, d.k, d.n)[d.n] : d.kind === 'cond' ? waits(d.p, 1, d.k)[d.k] : draws(d.N, d.K, d.n)[d.k]); },
  ],
};
