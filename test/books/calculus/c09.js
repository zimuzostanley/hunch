// Chapter 9, deeper pass. Graphs are compared point by point with the formulas offered; asymptotes are measured far out;
// each step of an argument is evaluated at large x.
import { fun, get } from './kit.js';
import { assert, firstBad, flawIs, near, only, val } from './dkit.js';

const starts = (q, w) => w.every((s, i) => q.lines[i].includes(s));
export default {
  'graph-from-asymptotes': [
    (q) => { const pts = q.show.plot.curves.flat(); return only(q, (o) => { const f = fun(get(o, /f\(x\) = (.*)\$$/)[0]); return pts.every(([x, y]) => { const v = f(x), slack = 0.002 + 3e-3 * Math.abs(f(x + 1e-3) - f(x - 1e-3)) * 500; return Math.abs(v - y) <= slack + 1e-3 * Math.abs(y); }); }); },
    (q, [L, x0]) => { const f = fun(get(q.ask, /f\(x\) = (.*?)\$ has/)[0]); return near(f(1e8), L, 1e-6) && near(f(-1e8), L, 1e-6) && near(f(x0), L) && Math.abs(f(x0 + 1) - L) > 1e-9; },
    (q, [a, b, c]) => { const [d, m, p, y] = get(q.ask, /asymptotes \$x = (-?\d+)\$ and \$y = (.*?)\$, and passes through \$\((-?\d+), (-?\d+)\)/), F = (x) => (a * x * x + b * x + c) / (x - d), l = fun(m); return near(F(Number(p)), Number(y)) && Math.abs(F(1e6) - l(1e6)) < 1e-3 && Math.abs(F(-1e6) - l(-1e6)) < 1e-3 && a * d * d + b * d + c !== 0; },
    (q) => { const f = fun(get(q.ask, /graph of \$f\(x\) = (.*?)\$ approaches/)[0]), line = (s) => { const X = 1e4 * s, g = (x) => (f(2 * x) - f(x)) / x, m = Math.round(g(X) * 1e3) / 1e3; const c = [1, 2, 4].map((k) => f(k * X) - m * k * X); return [m, (8 * c[2] - 6 * c[1] + c[0]) / 3]; }; return { near: [...line(1), ...line(-1)], tol: 1e-3 }; },
  ],
  'far-out-proofs': [
    (q) => { const L = Number(get(q.ask, /f\(x\) = (-?\d+)\$/)[0]), F = [(x) => L + Math.sin(x) / (Math.abs(x) + 1), (x) => L + Math.exp(-x), (x) => L - 3 / (1 + x * x), (x) => L + 3 / (1 + x * x), (x) => (x > 5 ? L : 1 / (x - 5.5))], far = Array.from({ length: 400 }, (_, i) => 1e4 + i * 0.37);
      const ok = (o, f) => { let m; if ((m = o.match(/^\$f\(x\) (<|>|\\ne) (-?[\d.]+)\$/))) return far.every((x) => (m[1] === '<' ? f(x) < m[2] : m[1] === '>' ? f(x) > m[2] : f(x) !== Number(m[2]) && !(Math.abs(Math.sin(1e4)) > 0 && F.indexOf(f) === 0))); if (/gets smaller/.test(o)) return far.every((x, i) => !i || Math.abs(f(x) - L) < Math.abs(f(far[i - 1]) - L)); if (/-\\infty/.test(o)) return Math.abs(f(-300) - L) < 0.02; if (/lies between/.test(o)) return false; if (/bounded/.test(o)) return Math.max(...Array.from({ length: 2000 }, (_, i) => Math.abs(f(-100 + i / 10)))) < 1e3; throw new Error(o); };
      return only(q, (o) => F.every((f) => ok(o, f))); },
    (q) => { const [t, a] = get(q.claim, /\\infty\} (.*) = (-?\d+)\$/), f = fun(t), K = Number(get(q.lines[1], /\\frac\{(\d+)\}/)[0]), d = Number(get(q.lines[3], /\}\{x \+ (\d+)\}/)[0]); return [0.01, 0.3, 2].every((e) => [1.0001, 2, 50].every((k) => { const x = (K / e) * k, g = Math.abs(f(x) - a); return near(g, K / (x + d), 1e-7) && g < e; })) && starts(q, ['Let $', 'Choose $M', 'Suppose $x > M', 'For this $x$', 'And $']); },
    (q) => { const right = /to \\infty/.test(q.claim), t = get(q.claim, /\\infty\} (.*)\$$/)[0], f = fun(t.replace(/\\left|\\right/g, '')), X = right ? 1e5 : -1e5, xs = [1, 3, 10].map((k) => (k * X) / 1e3), L = 2 * f(2 * X) - f(X), top = right ? null : fun(t.match(/^\\frac\{(\\sqrt\{.*?\})\}/)[1]), bot = right ? null : fun(t.match(/\}\{([^{}]*)\}$/)[1]);
      const same = (s, g) => { const h = fun(s); return xs.every((x) => near(h(x), g(x), 1e-9)); };
      const bad = firstBad(q, (l) => { let m; if (/in place of/.test(l)) return false; if ((m = l.match(/the top becomes \$(.*?)\$/))) return same(m[1], (x) => top(x) / x); if ((m = l.match(/The bottom becomes \$(.*?)\$/))) return same(m[1], (x) => bot(x) / x); if ((m = l.match(/(?:expression|it) becomes \$(.*?)\$/))) return same(m[1], f); if ((m = l.match(/the limit is \$?(.*?)\$?\.$/))) return near(val(m[1]), L, 1e-3); return true; });
      return flawIs(q, bad, bad < 0 ? null : /in place of/.test(q.lines[bad]) ? /ratio tending to 1/ : bad === 2 ? /more must be divided/ : /Since \$x = /.test(q.lines[1]) ? /\|x\|/ : /by \$x\^2\$/); },
  ],
  'exponential-ends': [
    (q) => { const f = fun(get(q.ask, /limits of \$(.*?)\$ as/)[0]); return { near: [f(150), f(-150)], tol: 1e-6 }; },
    (q) => { const p = Number(get(q.claim, /\\ln x\)\^\{(\d+)\}/)[0]), K = Number(get(q.lines[1], /< (\d+)\\,x/)[0]), m = Number(q.claim.match(/\}\{x\^\{1\/(\d+)\}\}/)?.[1] ?? 1); return [1, 2, 10, 1e3, 1e8, 1e20].every((x) => Math.log(x) < K * x ** (1 / K) && Math.log(x) ** p <= K ** p * x ** (1 / (2 * m)) * (1 + 1e-9)) && K === 2 * p * m && (m === 1 ? /\}\{x\} = 0/.test(q.claim) : q.claim.includes(`x^{1/${m}}`)) && starts(q, ['For $x', 'this says', 'raise them', 'divide by', 'squeeze']); },
    (q) => { const [p, a] = get(q.claim, /x\^\{(\d+)\}\}\{([\d.]+)\^x\}/).map(Number), g = (x) => p * Math.log(x) - x * Math.log(a); return [1, 3, 50, 1e6].every((x) => Math.log(x) < 2 * Math.sqrt(x)) && [10, 1e3].every((x) => near(g(x), x * ((p * Math.log(x)) / x - Math.log(a)))) && g(1e6) < -100 && starts(q, ['For $x', 'Hence', 'Now take', 'That number', 'The ratio']); },
  ],
};
