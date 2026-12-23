// Chapter 25, deeper pass. The power of a tail or spike is measured from the integrand itself, far out or close in; values are added up after x = u/(1-u).
import { fun, get } from './kit.js';
import { assert, firstBad, flawIs, integ, near, only, val } from './dkit.js';

const num = Number, starts = (q, w) => w.every((s, i) => q.lines[i].includes(s));
/** The power p in f ~ C/x^p, for x near X. */
const power = (f, X) => -Math.log(Math.abs(f(2 * X) / f(X))) / Math.log(2);
/** From a to infinity, for something falling at least like 1/x^2: x = a + u/(1-u). */
const far = (f, a, n = 40000) => integ((u) => { const w = 1 - u; return w < 1e-9 ? 0 : f(a + u / w) / w / w; }, 0, 1 - 1e-7, n);
const fate = (f, a) => power(f, 1e7) > 1 + 1e-4;

export default {
  'does-it-converge': [
    (q) => { const [lo, hi, f] = get(q.ask, /\\int_\{(.*?)\}\^\{(.*?)\} (.*?)\\,dx/), F = fun(f, 'x'), tail = hi === '\\infty', p = power(F, tail ? 1e4 : 1e-6), ok = tail ? p > 1 + 1e-6 : p < 1 - 1e-6, v = F(1) / Math.abs(1 - p); assert.equal(lo, tail ? '1' : '0'); return only(q, (o) => (ok ? /converges to/.test(o) && near(num(o.match(/to ([\d.]+)$/)?.[1] ?? NaN), v, 1e-4) : o === 'It diverges')); },
    (q) => { const up = q.ask.includes('0 \\le f(x) \\le'), g = fun(q.ask.match(/(\\frac\{\d+\}\{.*?\}\}?)\$ for all/)[1], 'x'), tail = q.ask.includes('\\infty'), p = power(g, tail ? 1e4 : 1e-6), good = tail ? p > 1 + 1e-6 : p < 1 - 1e-6; return only(q, (o) => (up && good ? o === 'It converges' : !up && !good ? o === 'It diverges' : o === 'It could do either')); },
    (q) => { const [f] = get(q.ask, /\\infty\} (.*?)\\,dx/), F = fun(f, 'x'), p = Math.round(2 * power(F, 1e6)) / 2; return only(q, (o) => { const m = o.match(/\{(x(?:\^\{(.*?)\})?)\}\$, so it (\w+)/); return num(m[2] ?? 1) === p && (m[3] === 'converges') === p > 1; }); },
    (q) => { const [a, f] = get(q.claim, /\\int_\{(\d+)\}\^\{\\infty\} (.*?)\\,dx/), A = num(f.match(/\{(\d+) \+/)[1]), F = fun(f, 'x'), p = num(f.match(/x\^\{(.*?)\}\}$/)?.[1] ?? 1); let ctx = null;
      const bad = firstBad(q, (l) => { let m; if ((m = l.match(/between \$(\d+)\$ and \$(\d+)\$/))) return num(m[1]) <= A - 1 && num(m[2]) >= A + 1; if ((m = l.match(/at (most|least) \$(.*?)\$/))) { const g = fun(m[2], 'x'); ctx = { up: m[1] === 'most' }; return Array.from({ length: 400 }, (_, i) => num(a) + i * 0.37).every((x) => (ctx.up ? F(x) <= g(x) * 1.0000001 : F(x) >= g(x) * 0.9999999)); } if ((m = l.match(/\$ (converges|diverges), because (.*)$/))) { ctx.fin = m[1] === 'converges'; return ctx.fin === p > 1 && /the power/.test(m[2]); } return ctx.fin ? ctx.up && /converges/.test(l) : !ctx.up && /diverges/.test(l); });
      return flawIs(q, bad, [/also negative/, null, /tends to 0/, /says nothing/][bad]); },
    (q, a) => { const [f, s] = get(q.ask, /\\left\((.*?)\\right\)\\,dx.*? then \$(\d*)\\ln/), [c, p, r] = a, F = (x) => val(f, { x, c }); assert.ok(power((x) => F(x), 1e4) > 1.9); assert.ok(power((x) => val(f, { x, c: c * 1.1 }), 1e4) < 1.1); return near(far(F, 0, 60000), (s ? num(s) : 1) * Math.log(p / r), 2e-3); },
  ],
  'tails-and-ends': [
    (q) => { const [f] = get(q.ask, /\\infty\} (.*?)\\,dx/), F = fun(f, 'x'); return { near: far(F, 0, 20000), tol: 1e-3 * (1 + far(F, 0, 4000)) }; },
    (q, t) => { const [f, e] = get(q.ask, /\\infty\} (.*?)\\,dx.* only ([\d.]+)\?/), F = fun(f, 'x'), T = num(t); return near(integ((u) => 2 * T * u ** -3 * F(T / (u * u)), 1e-4, 1, 20000), num(e), 0.002 * num(e) + 1e-6 + 2 * F(1) * 1e-4); },
    (q) => { const [n, top] = get(q.ask, /x\^\{-k\/(\d+)\}.* (\d+)\$ /).map(num); let c = 0; for (let k = 1; k <= top; k++) { const V = 2 * k > n, S = k > n; if (/finite but/.test(q.ask) ? V && !S : /both finite/.test(q.ask) ? V && S : !V) c++; } return c; },
    (q) => { const [a, f] = get(q.ask, /\\int_\{(\d+)\}\^\{\\infty\} (.*?)\\,dx/), F = fun(f, 'x'), p = num(f.match(/x\^\{(.*?)\}\}$/)?.[1] ?? 1), b = num(f.match(/\\(?:sin|cos)(?:\^2)? (\d+)/)?.[1] ?? 1), T = (2 * Math.PI) / b, mean = integ((x) => F(x) * x ** p, 100, 100 + T, 400) / T; void a; return only(q, (o) => (p > 1 ? /its size/.test(o) : Math.abs(mean) < 1e-6 ? /only because/.test(o) : o === 'It diverges')); },
    (q, a) => { const [k, f] = get(q.ask, /\^\{(\d+)t\} (.*?)\\,dx/), F = fun(f, 'x'), t = 4000, g = (lo, hi) => integ((s) => { const x = Math.sinh(s); return F(x) * Math.cosh(s); }, Math.asinh(lo), Math.asinh(hi), 6000); return near(g(-t, num(k) * t), a[0] * Math.log(num(k)) + a[1] * Math.PI, 2e-2); },
    (q) => { const [f, b] = get(q.claim, /\\infty\} (\\frac\{\\sin (\d*)x\}.*?)\\,dx/), p = num(f.match(/x\^\{(.*?)\}\}$/)?.[1] ?? 1), c = b ? num(b) : 1, l = q.lines, v = val(get(l[0], /v = (.*?)\$\./)[0], { x: 0 }); return near(v, -1 / c) && near(num(get(l[2], /has \$x\^\{(.*?)\}/)[0]), p + 1) && p <= 1 && starts(q, ['integrate by parts', 'boundary term', 'integral that is left', 'more than 1', 'settles too']); },
  ],
};
void fate;
