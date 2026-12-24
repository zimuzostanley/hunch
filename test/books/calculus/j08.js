// Checks for chapter 8, sixth pass. Both rules of a function are read from the text and followed at real points. Fractions are
// listed one by one, and no count or distance is taken from the book's own formulas.
import { cross0, fun, get, golden, near, parse, run } from './kit.js';
import { only } from './dkit.js';
import { seq } from './gkit.js';

const both = (q) => get(q.ask, /\$f\(x\) = (.*?)\$ when \$x\$ is rational, and \$f\(x\) = (.*?)\$ when/).map((t) => fun(t));
const lowest = (p, q) => { let [a, b] = [Math.abs(p), q]; while (b) [a, b] = [b, a % b]; return a === 1; };
/** All fractions in lowest terms between a and b, with a bottom of at most n, as [p, q]. */
const between = (a, b, n) => { const out = []; for (let q = 1; q <= n; q++) for (let p = Math.ceil(a * q); p <= b * q; p++) if (lowest(p, q)) out.push([p, q]); return out; };

export default { new: { 'broken-everywhere': [
  (q) => { const [f, g] = both(q); return get(q.ask, /f\(\\sqrt\{(\d+)\}\) \+ f\(\\sqrt\{(\d+)\}\)/).reduce((s, n) => { let whole = -1; for (let k = 0; k * k <= Number(n); k++) if (k * k === Number(n)) whole = k; return s + (whole < 0 ? g(Math.sqrt(Number(n))) : f(whole)); }, 0); },
  (q) => { const [f, g] = both(q), worst = (L) => Math.max(Math.abs(L - f(0)), Math.abs(L - g(0))); return { near: worst(golden(worst, -30, 30)), tol: 1e-6 }; },
  (q, [p, u]) => { const [f, g] = both(q), d = (x) => f(x) - g(x), at = cross0(d, -20.0137, 20.0291); return at.length === 2 && near(at[0], p, 1e-6) && near(at[1], u, 1e-6); },
  (q) => { const [f, g] = both(q), c = Number(get(q.ask, /at \$x = (-?\d+)\$/)[0]), h = 1e-5, v = f(c), calm = [f, g].every((k) => near(k(c + h), v, 1e-3) && near(k(c - h), v, 1e-3)), slopes = [f, g].flatMap((k) => [(k(c + h) - v) / h, (v - k(c - h)) / h]), smooth = slopes.every((s) => near(s, slopes[0], 1e-3)), torn = [0.001, -0.01, 0.1].every((e) => Math.abs(f(c + e) - g(c + e)) > 1e-12);
    return only(q, (o) => (/has no derivative/.test(o) ? calm && !smooth : /has a derivative/.test(o) ? calm && smooth : /broken there/.test(o) ? !calm : !torn)); },
  (q) => { const [k, a, b, rel, K, N] = get(q.ask, /= \\frac\{(\d+)\}\{q\}\$.* with \$(-?\d+) < x < (-?\d+)\$ is \$f\(x\) (>|\\ge) \\frac\{(\d+)\}\{(\d+)\}\$/), t = Number(K) / Number(N); return between(Number(a), Number(b), 40).filter(([p, u]) => { const v = Number(k) / u; return p > a * u && p < b * u && (rel === '>' ? v > t + 1e-12 : v > t - 1e-12); }).length; },
  (q) => { const [m, n] = get(q.ask, /c = \\sqrt\{(\d+)\}.*varepsilon = \\frac\{1\}\{(\d+)\}/).map(Number), c = Math.sqrt(m), high = between(Math.floor(c) - 1, Math.ceil(c) + 1, 30).filter(([, u]) => 1 / u >= 1 / n - 1e-12).sort((x, y) => Math.abs(x[0] / x[1] - c) - Math.abs(y[0] / y[1] - c))[0]; return high[0] / high[1]; },
  (q) => { const m = Number(get(q.claim, /continuous at \$\\sqrt\{(\d+)\}\$/)[0]), [lo, hi] = get(q.lines[1], /^Between \$(\d+)\$ and \$(\d+)\$/).map(Number); return !Number.isInteger(Math.sqrt(m)) && lo * lo < m && m < hi * hi && seq(q, [/^Let \$\\varepsilon/, /only finitely many fractions/, /^None of these few/, /^So if \$\|x/, /^In both cases/]); },
  (q) => { const [g, f] = get(q.ask, /irrational, \$f\(x\) = (.*?)\$\. When .*?, \$f\(x\) = (.*?)\$\. Where/).map(parse), G = (x) => run(g, { x }), F = (x, u) => run(f, { x, q: u });
    // At x the function is calm when its value there agrees with both rules close by; the fractions close by have huge bottoms.
    const calm = (x, value) => near(F(x + 1e-9, 1e9), value, 1e-6) && near(G(x + 1e-9), value, 1e-6), rough = [Math.SQRT2, -Math.PI, Math.sqrt(30)].map((x) => calm(x, G(x))), named = [...q.options.join(' ').matchAll(/at \$(-?)(?:\\frac\{(\d+)\}\{(\d+)\}|(\d+))\$/gi)].map(([, s, a, b, w]) => [(s ? -1 : 1) * Number(a ?? w), Number(b ?? 1)]).filter(([a], i, l) => i === l.findIndex((z) => z[0] === a)), rest = [[17, 3], [-29, 5], [40, 1], [55, 7]], at = ([a, b]) => calm(a / b, F(a / b, b));
    return only(q, (o) => { const irr = /every irrational/.test(o), rat = /every rational/.test(o), some = /and at \$|^At \$/.test(o); return rough.every((x) => x === irr) && rest.every((x) => at(x) === rat) && named.every((x) => at(x) === (rat || some)); }); },
] } };
