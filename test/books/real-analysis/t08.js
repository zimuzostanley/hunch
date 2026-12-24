import { PROOF, assert, best, ev, grab, math, same } from './kit.js';
const rows = (q) => q.show.table.rows, code = (q, ok) => Number(rows(q).filter(([, t]) => ok(t)).map(([i]) => i).join('') || 0), val = (q) => (q.kind === 'num' ? q.answer : q.fields[0].answer / q.fields[1].answer);
const table = (list) => (t) => { const hit = list.filter(([re]) => re.test(t)); assert.equal(hit.length, 1, `${hit.length} rules for ${t}`); const v = hit[0][1]; return typeof v === 'function' ? v(t.match(hit[0][0])) : v; };
const dollars = (t) => Number(`${t}`.replaceAll('$', '')), slope = (f, x, h = 1e-5) => (f(x + h) - f(x - h)) / (2 * h);
/** Differentiable at 0, seen from the quotients on both sides, for the rows that are plain formulas. */
const AT0 = (t) => { const w = t.match(/^\$\|x\|(?:\^\{(\d+)\/(\d+)\})?\$$/); if (w) return !!w[1] && +w[1] > +w[2]; if (/rational/.test(t)) return /x\^2/.test(t); const f0 = math(t)[0], f = (x) => (f0.startsWith('\\max') ? Math.max(...f0.slice(5, -1).split(',').map((s) => ev(s, { x }))) : ev(f0, { x })); let z = 0; try { z = f(0); } catch { z = 0; } if (!Number.isFinite(z)) z = 0; const hs = [1e-5, 1.3e-5, 1.7e-5, 2.1e-5, 2.6e-5, 3.1e-5], Q = [...hs, ...hs.map((h) => -h)].map((h) => (f(h) - z) / h); return Math.max(...Q) - Math.min(...Q) < 0.1 && Math.max(...Q.map(Math.abs)) < 100; };
const NOMVT = table([[/^\$\|x\|\$ on \$\[-/, true], [/x\^\{1\/3\}/, false], [/frac1x\$/, true], [/sqrt\{\|x\|\}/, true], [/sqrt\{\d+/, false], [/whole part/, true], [/\|x\|\^3/, false], [/^\$\|x\|\$ on \$\[\d/, false], [/x\^\{2\/3\}/, true], [/plane/, true], [/x\^2\\sin/, false]]);
const DERIV = table([[/^\$-1/, false], [/whole part/, false], [/^\$\|x/, true], [/^\$2x\\sin/, true], [/^\$\\cos.*and 0 at 0/, true], [/^\$\\cos.*\{10\}\$ at 0/, false], [/^1 for rational/, false], [/^\$\\frac\{\d+\}\{x\}/, false], [/1\/3/, true], [/^\$\d*x\$ for rational/, false], [/e\^/, true]]);
const RULE = table([[/x \+ \d*\\sin x/, true], [/x\^2\\sin/, true], [/^\$\\frac\{\\sin/, false], [/log/, false], [/\{x\\sin/, false], [/sqrt/, false], [/^\$\\frac\{e/, false], [/x - \\cos/, true], [/1 - \\cos/, false], [/\\cos\(x/, true]]);
const TRUE = [/^If \$f'\(x\) \\to 0\$, then \$f\(x \+ 1\)/, /both have finite limits/, /f\(x\) \+ f'\(x\) \\to 0/, /except at finitely/, /bounded above/, /then \$\\frac\{f\(x\)\}\{x\} \\to L/, /\|f'\| \\le \|f\|/, /monotone/, /is bounded on/, /\\infty\$ as \$x \\to a/];
/** Power series of the four forms, by recurrences. */
const series = (t, n) => { const Z = () => Array(n + 1).fill(0), mul = (a, b) => { const c = Z(); a.forEach((x, i) => b.forEach((y, j) => { if (i + j <= n) c[i + j] += x * y; })); return c; }, mono = (s) => { const c = Z(), m = s.match(/^(-?\d*)x(?:\^\{(\d+)\})?$/); const k = +(m[2] ?? 1); if (k <= n) c[k] = m[1] === '' ? 1 : m[1] === '-' ? -1 : +m[1]; return c; }, one = () => { const c = Z(); c[0] = 1; return c; };
  let m = t.match(/^\\frac\{(.*?)\}\{1 ([+-]) (.*)\}$/); if (m) { const u = mono(m[3]).map((x) => (m[2] === '-' ? x : -x)); let s = one(), p = one(); for (let i = 0; i < n; i++) { p = mul(p, u); s = s.map((x, j) => x + p[j]); } return mul(m[1] === '1' ? one() : mono(m[1]), s); }
  m = t.match(/^(x(?:\^\{\d+\})?)?(e\^|\\log|\\sin)(.*)$/); const lead = m[1] ? mono(m[1]) : one(), body = m[3].slice(1, -1); if (m[2] === '\\log') { const [, sg, w] = body.match(/^1 ([+-]) (.*)$/), u = mono(w).map((x) => (sg === '-' ? -x : x)); let s = Z(), p = one(); for (let i = 1; i <= n; i++) { p = mul(p, u); s = s.map((x, j) => x + ((i % 2 ? 1 : -1) * p[j]) / i); } return mul(lead, s); }
  const u = mono(body); let s = m[2] === 'e^' ? one() : Z(), p = one(), f = 1; for (let i = 1; i <= n; i++) { p = mul(p, u); f *= i; const c = m[2] === 'e^' ? 1 : i % 2 ? ((i - 1) / 2) % 2 ? -1 : 1 : 0; s = s.map((x, j) => x + (c * p[j]) / f); } return mul(lead, s); };
const rk = (F, y, T, n = 4000) => { const h = T / n, add = (a, b, k) => a.map((x, i) => x + k * b[i]); for (let i = 0, t = 0; i < n; i++, t += h) { const a = F(t, y), b = F(t + h / 2, add(y, a, h / 2)), c = F(t + h / 2, add(y, b, h / 2)), d = F(t + h, add(y, c, h)); y = y.map((x, k) => x + (h * (a[k] + 2 * b[k] + 2 * c[k] + d[k])) / 6); } return y; };
/** No small change of two of the numbers, with the same sum, does better. */
const extreme = (F, n, x, big) => { const base = n * F(x); for (const d of [0.01, 0.1, 0.4]) { const e = d * x, y = (n - 2) * F(x) + F(x + e) + F(x - e); assert.ok(big ? y <= base + 1e-9 : y >= base - 1e-9); } return base; };

export default {
  'differentiable-at-a-point': [
    (q) => code(q, AT0),
    (q) => { const [f, s] = grab(q.ask, /f\(x\) = (.*?)\$ for \$x \\le (-?\d+)\$/), F = (x) => ev(f, { x }), a = slope(F, +s) / (2 * s); return [a, F(+s) - a * s * s]; },
    (q) => { const F = (t) => { const [n, d = 1] = t.split('/').map(Number); return n / d; }; let m = q.ask.match(/b = (.*?)\$\./); if (m) { const b = ev(m[1]); return [1, b + 1, b + 2]; } m = grab(q.ask, /= \|x\|(?:\^\{(.*?)\})?\\sin\(\|x\|\^\{-(.*?)\}\)/); let a = F(m[0] ?? '1'), C = 0, D = 0; const b = F(m[1]); for (; a > 1 + 1e-9; a -= b + 1) D++; a = F(m[0] ?? '1'); while (a - b - 1 > 1e-9) { a -= b + 1; C++; } return [D, C]; },
  ],
  'slopes-of-inverses': [
    (q) => { const [f, y] = grab(q.ask, /f\(x\) = (.*?)\$ is.*f\^\{-1\}\$ at \$(-?\d+)\$/), F = (x) => ev(f, { x }); let lo = -8, hi = 9; for (let i = 0; i < 100; i++) { const m = (lo + hi) / 2; if (F(m) < +y) lo = m; else hi = m; } return Math.abs(val(q) - 1 / slope(F, lo)) < 1e-6; },
    (q) => { const [a] = grab(q.ask, /u'\((\d)\)/), R = rows(q), me = R.find((x) => x[0] === +a), to = R.find((x) => x[3] === me[1]); return same(q, me[2] / to[4]); },
  ],
  'linear-approximation-proofs': [PROOF, PROOF],
  'mean-value-points': [
    (q) => { const [a, b, f] = grab(q.ask, /\[(\d+), (\d+)\]\$ .* for \$f\(x\) = (.*?)\$\./), F = (x) => ev(f, { x }), m = (F(+b) - F(+a)) / (b - a), g = (x) => slope(F, x) - m; let lo = +a + 1e-4, hi = b - 1e-4; const s = Math.sign(g(hi)); for (let i = 0; i < 100; i++) { const c = (lo + hi) / 2; if (Math.sign(g(c)) === s) hi = c; else lo = c; } return lo; },
    (q) => { const [L, a, p, b, r] = grab(q.ask, /\\le (\d+)\$, \$f\((-?\d+)\) = (-?\d+)\$ and \$f\((-?\d+)\) = (-?\d+)\$/).map(Number), up = best((x) => Math.min(p + L * (x - a), r + L * (b - x)), a, b), lo = best((x) => -Math.max(p - L * (x - a), r - L * (b - x)), a, b); return [-lo.value, up.value].map((x) => Math.round(x * 1e4) / 1e4); },
    (q) => { if (/whole numbers/.test(q.ask)) { const [p] = grab(q.ask, /has \$(.*?) \+ c\$ exactly/), all = []; for (let x = -14.0003; x < 14; x += 0.01) all.push(ev(p, { x })); const y = all.filter((v, i) => !i || i === all.length - 1 || (v - all[i - 1]) * (all[i + 1] - v) <= 0); let k = 0; for (let c = 1; c < 60000; c++) { let n = 0; for (let i = 1; i < y.length; i++) if ((y[i] + c) * (y[i - 1] + c) < 0) n++; if (n === 4) k++; } return k; } const [f] = grab(q.ask, /f\(x\) = (.*?)\$\?/); let n = 0, s = 1; for (let x = -14.0003; x < 14; x += 0.003) { const y = Math.sign(ev(f, { x })); if (y !== s) n++; s = y; } return n; },
    (q) => code(q, NOMVT),
  ],
  'mean-value-theorem-proofs': [PROOF, PROOF],
  'what-derivatives-can-be': [
    (q) => code(q, DERIV),
    (q) => { const x = q.show.table.head.slice(1).map(dollars), y = rows(q)[0].slice(1).map(dollars), m = []; for (let i = 0; i < x.length; i++) for (let j = 0; j < i; j++) m.push((y[i] - y[j]) / (x[i] - x[j])); let n = 0; for (let k = -60; k <= 60; k++) if (k >= Math.min(...m) - 1e-9 && k <= Math.max(...m) + 1e-9) n++; return n; },
  ],
  'darboux-proofs': [PROOF, PROOF],
  'limits-of-quotients': [
    (q) => { const [f] = grab(q.ask, /limit of \$(.*?)\$ as/), g = (h) => (ev(f, { x: h }) + ev(f, { x: -h })) / 2, v = (4 * g(0.004) - g(0.008)) / 3; return Math.abs(val(q) - v) < 2e-3 * Math.max(1, Math.abs(v)); },
    (q) => code(q, RULE),
  ],
  'hopital-proofs': [PROOF, PROOF],
  'taylor-with-remainder': [
    (q) => { const [f, b, k] = grab(q.ask, /for \$f\(x\) = (.*?)\$ on \$\[0, ([\d.]+)\].*10\^\{-(\d+)\}/); let t = f === 'e^x' ? Math.exp(+b) : 1, n = -1; for (; ;) { n++; t *= b / (n + 1); if (t <= 10 ** -k) return n; } },
    (q) => { const [f, n] = grab(q.ask, /f\(x\) = (.*?)\$\. Find \$f\^\{\((\d+)\)\}/); let k = 1; for (let i = 2; i <= +n; i++) k *= i; return Math.round(series(f, +n)[n] * k); },
    (q) => { const [f, s, e] = grab(q.ask, /f\(x\) = (.*?)\$ has the zero (\d)\. .* for \$e = ([\d.]+)\$/), F = (x) => ev(f, { x }), d = (x) => { const m = f.match(/x\^\{(\d)\} \+ (\d*)x/), k = +m[1]; return k * x ** (k - 1) + +(m[2] || 1); }, step = (h) => { const x = +s + h; return (x - F(x) / d(x) - s) / (h * h); }, K = (step(1e-4) + step(-1e-4)) / 2; return [K, 1e6 * K * e * e]; },
    (q) => { const [on, A, B] = grab(q.ask, /differentiable on \$(.*?)\$ with \$\|f\| \\le (\d+)\$ and \$\|f''\| \\le (\d+)\$/), L = on.match(/\[0, (\d+)\]/), two = /R/.test(on); return -best((h) => -((two ? 1 : 2) * A / h + (B * h) / 2), 1e-3, L ? +L[1] : 40, 20000).value; },
  ],
  'taylor-remainder-proofs': [PROOF, PROOF],
  'convex-functions': [
    (q) => { const [f] = grab(q.ask, /f\(x\) = (.*?)\$ is/); let m = f.match(/x\^4 ([+-]) (\d*)x\^3/); if (m) { const a = (m[1] === '-' ? -1 : 1) * (m[2] || 1); return best((x) => -6 * x * x - 3 * a * x, -20, 20).value; } m = f.match(/cx\^2 \+ (\d*)\\sin (\d*)x/); if (m) return best((x) => ((m[1] || 1) * (m[2] || 1) ** 2 * Math.sin((m[2] || 1) * x)) / 2, 0, 7).value; m = grab(f, /^(\d*)e\^x \+ (\d*)e/); return -best((x) => -((m[0] || 1) * Math.exp(x) + (m[1] || 1) * Math.exp(-x)) / 2, -5, 5).value; },
    (q) => { let m = q.ask.match(/x \+ y = (\d+)\$.*frac\{(\d+)\}\{x\} \+ \\frac\{(\d+)\}\{y\}/); if (m) { const b = best((x) => -(m[2] / x + m[3] / (m[1] - x)), 1e-3, m[1] - 1e-3); return [-b.value, b.at]; } m = grab(q.ask, /y = (\d*)x \+ c\$.*f\(x\) = (.*?)\$/); const b = best((x) => -(ev(m[1], { x }) - (m[0] || 1) * x), -6, 20); return [-b.value, b.at]; },
    (q) => { let m = q.ask.match(/^(\d+) positive numbers have the sum (\d+).*(largest|smallest).*\$(1 \+ .*?)\$/); if (m) return Math.exp(extreme((x) => Math.log(ev(m[4], { x })), +m[1], m[2] / m[1], m[3] === 'largest')); m = q.ask.match(/^What is the largest \$c\$ with \$x_1\^\{([\d.]+)\} \+ \\dots \+ x_\{(\d)\}/); if (m) return extreme((x) => x ** m[1], +m[2], 1 / m[2], false); m = q.ask.match(/x_\{(\d)\}\$ lie in \$\[0, (\d)\]\$ and have the sum (\d+)/); if (m) { let top = 0; const go = (n, left, s) => { if (n === 1) { if (left <= +m[2]) top = Math.max(top, s + left * left); return; } for (let x = 0; x <= Math.min(m[2], left); x++) go(n - 1, left - x, s + x * x); }; if (+m[1] <= 6) go(+m[1], +m[3], 0); else { let s = +m[3]; while (s > 0) { const x = Math.min(s, m[2]); top += x * x; s -= x; } } return top; } m = grab(q.ask, /^(\d) angles.*all \$(\d*)\\sin x \+ (\d*)x\$/); return extreme((x) => (m[1] || 1) * Math.sin(x) + (m[2] || 1) * x, +m[0], Math.PI / m[0], true); },
  ],
  'convexity-proofs': [PROOF, PROOF],
  'growth-from-inequalities': [
    (q) => { const c = +grab(q.ask, /f\(0\) = (\d+)/)[0], T = +grab(q.ask, /f\(([\d.]+)\)\$(?:\?| must| lie)/)[0]; let m = q.ask.match(/f''\(x\) \\ge ([\d.]*)f\(x\)/); if (m) return rk((t, y) => [y[1], (m[1] || 1) * y[0]], [c, 0], T)[0]; m = q.ask.match(/\|f'\(x\)\| \\le ([\d.]*)\|f/); if (m) return [-1, 1].map((s) => rk((t, y) => [s * (m[1] || 1) * y[0]], [c], T)[0]); m = q.ask.match(/f'\(x\) \\le ([\d.]*)x\\,f\(x\)/); if (m) return rk((t, y) => [(m[1] || 1) * t * y[0]], [c], T)[0]; m = grab(q.ask, /f'\(x\) \\le ([\d.]*)f\(x\) \+ (\d+)/); return rk((t, y) => [(m[0] || 1) * y[0] + +m[1]], [c], T)[0]; },
    (q) => code(q, (t) => TRUE.some((re) => re.test(t))),
  ],
  'derivative-theorems': [PROOF, PROOF],
};

