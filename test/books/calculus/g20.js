// Chapters 18 to 21 and 40, third pass. Newton's method is really run, sums are really added, and antiderivatives are tried.
import { fun, get, quad, settle } from './kit.js';
import { integ, near, only, val } from './dkit.js';
import { range, seq } from './gkit.js';

const num = Number, sum = (n, f, a = 1) => { let s = 0; for (let k = a; k <= n; k++) s += f(k); return s; };

export default { rungs: {
  'why-lhopital-works': { 1950: (q) => { const L = q.claim.match(/\\to (\S+)\$\. Then \$\\frac\{f\(x\)\}\{g\(x\)\} \\to (\S+)\$/), v = val(L[1]); /* a pair of functions with this limit, and the identity in line 3 */ const f = (x) => v * x + Math.sin(x) + 3 * Math.sqrt(x), g = (x) => x, c = 2, x = 50, Q = (f(x) - f(c)) / (g(x) - g(c)); return L[1] === L[2] && near(f(x) / g(x), Q * (1 - g(c) / g(x)) + f(c) / g(x)) && near(f(1e12) / g(1e12), v, 1e-5) && q.lines[4].includes(L[1]) && seq(q, [/^Let/, /^For any/, /^Solve/, /^Now let/, /^So from/]); } },
  'newton-fate': { 1750: (q) => {
    const f = fun(get(q.ask, /f\(x\) = (.*?)\$/)[0]), T = q.show.table.rows, end = [1, 2].map((j) => { let x = num(T[0][j]); for (let i = 0; i < 200; i++) { const h = 1e-4 * Math.max(1, Math.abs(x) / 100), d = (f(x + h) - f(x - h)) / (2 * h); if (T[i + 1] && T[i + 1][j] !== '' && i < 2) { const y = x - f(x) / d; if (Math.abs(y - num(T[i + 1][j])) > 0.02 * Math.max(1, Math.abs(y))) return NaN; } x -= f(x) / d; } return Math.round(x); });
    return only(q, (o) => { const v = [...o.matchAll(/\$(-?\d+)\$/g)].map((m) => num(m[1])); return near(v[0], end[0]) && near(v.at(-1), end[1]); });
  } },
  'sums-that-trap': {
    1650: (q, z) => { const [b, side, f] = get(q.ask, /from 0 to \$(\d+)\$ into.*their (left|right) heights under \$y = (.*?)\$ is/), F = fun(f), B = num(b), s = side === 'left' ? -1 : 1, S = (n) => sum(n, (k) => F((B * (k - (s < 0 ? 1 : 0))) / n) * (B / n)); return [1, 3, 10].every((n) => near(S(n), z[0] + (s * z[1]) / n + z[2] / n ** 2, 1e-9)); },
    1850: (q) => { const [b, f, v, side] = get(q.claim, /\\int_0\^\{(\d+)\} (.*?)\\,dx = (.*?)\$.*with (left|right) ends/), [K, s, t] = get(q.lines[4], /S_n = \\frac\{(\d+)\}\{6\}\\left\(2 ([-+]) \\frac3n ([-+]) /), F = fun(f), B = num(b), S = (n) => sum(n, (k) => F((B * (k - (side === 'left' ? 1 : 0))) / n) * (B / n)); return t === '+' && [1, 4, 9].every((n) => near(S(n), (num(K) / 6) * (2 + ((s === '+' ? 1 : -1) * 3) / n + 1 / n ** 2), 1e-9)) && near(quad(F, 0, B), val(v)) && seq(q, [/^Cut/, /^Add up/, /^Take out/, /^The sum of/, /^Put it/, /^Let/]); },
  },
  'trusting-ftc': { 1550: (q) => {
    if (/Only one/.test(q.ask)) { const f = [...q.ask.matchAll(/([ABCD]): \$(.*?)\$/g)].map((m) => m[2]); /* the other forms are the classical cases of Liouville's theorem */ const hard = /^(e\^\{-?\d*x\^2\}|\\(sin|cos)\(\d*x\^2\)|\\frac\{\\sin \d*x\}\{x\}|\\frac\{e\^\{\d*x\}\}\{x\}|\\frac\{\d+\}\{\\ln x\}|\\sqrt\{\d+\+x\^3\})$/; return f.length === 4 && only(q, (o, i) => !hard.test(f[i])) && f.filter((x) => hard.test(x)).length === 3; }
    const [f, a, b] = get(q.ask, /f\(x\) = (.*?)\$ has.*\\int_\{(\d+)\}\^\{(\d+)\}/), F = fun(f), I = (x) => integ(F, num(a), x, 4000), m = (num(a) + num(b)) / 2, h = 1e-3; return Number.isFinite(I(num(b))) && near((I(m + h) - I(m - h)) / (2 * h), F(m), 1e-2) && only(q, (o) => /is an antiderivative/.test(o));
  } },
  induction: { 1450: (q) => { const [t, F] = get(q.claim, /\\sum_\{k=1\}\^\{n\} (.*?) = (.*?)\$ for/), f = fun(t, 'k'), G = fun(F, 'n'), [plug] = get(q.lines[2], /one term more: \$(.*?)\$/), P = fun(plug, 'n'), [br] = get(q.lines[3], /factor: \$(.*?)\$/), H = fun(br.replace(/\\left\[/g, '(').replace(/\\right\]/g, ')'), 'n'); return range(12, (i) => i + 1).every((n) => near(sum(n, f), G(n)) && near(P(n), f(n + 1)) && near(H(n), G(n + 1))) && seq(q, [/^Start/, /^Now suppose/, /^The sum up/, /^Take out/, /in place of \$n\$/]); } },
} };
void settle;
