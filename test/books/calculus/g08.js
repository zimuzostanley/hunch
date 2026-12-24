// Chapter 8, third pass. Limits of chains are read off by walking up to the point from both sides.
import { fun, get, maths } from './kit.js';
import { near, only, val } from './dkit.js';
import { range, seq } from './gkit.js';

const num = Number, H = [1e-3, 1e-4, -1e-3, -1e-4];
const outer = { '\\lfloor u \\rfloor': (u) => Math.floor(u + (Math.abs(u - Math.round(u)) < 1e-13 ? 1e-13 : 0)), '|u|': Math.abs, 'u^2': (u) => u * u };

export default {
  new: { 'through-a-chain': [
    (q) => { const [g, b, a, f] = get(q.ask, /\$g\(x\) = (.*?)\$ tends to \$(-?\d+)\$ as \$x \\to (-?\d+)\$\. Let \$f\(u\) = (.*?)\$/), G = fun(g), v = H.map((h) => outer[f](G(num(a) + h))), one = v.every((x) => Math.abs(x - v[0]) < 0.4); return near(G(num(a)), num(b)) && only(q, (o) => (/does not/.test(o) ? !one : one && Math.abs(num(o.match(/\$(-?\d+)\$/)[1]) - v[1]) < 0.05)); },
    (q, z) => { const [m, , k] = [get(q.ask, /\\le (\d+)\|u/)[0], 0, get(q.ask, /\\le (\d+)\|x/)[0]].map(num), e = num(get(q.ask, /less than ([\d.]+) from/)[0]); /* the worst case allowed is f(u) = mu, g(x) = kx */ return near(m * z[0], e, 1e-9) && near(m * k * z[1], e, 1e-9); },
    (q) => { const [h, a] = get(q.claim, /^\$h\(x\) = (.*?)\$ is continuous at \$x = (-?\d+)\$/), [f, b, g] = get(q.claim, /\$f\(u\) = (.*?)\$ is continuous at \$(-?\d+)\$, and \$g\(x\) = (.*?)\$/), F = fun(f, 'u'), G = fun(g), Q = fun(h); return near(G(num(a)), num(b)) && [0.2, 0.5].every((t) => near(F(G(num(a) + t)), Q(num(a) + t))) && seq(q, [/^Let \$\\varepsilon > 0\$/, /has an \$\\eta > 0\$/, /^Now use \$\\eta\$/, /^Take any \$x\$/, /^By the choice of \$\\eta\$/]); },
    (q) => { const [c, d, b, g, a] = get(q.claim, /cases\} (-?\d+) & u \\ne (?:-?\d+) \\\\ (-?\d+) & u = (-?\d+) \\end\{cases\}\$ and \$g\(x\) = (.*?)\$\. Find \$\\lim_\{x \\to (-?\d+)\}/), G = fun(g), f = (u) => (Math.abs(u - num(b)) < 1e-12 ? num(d) : num(c)), L = f(G(num(a) + 1e-3)), says = num(maths(q.lines.at(-1)).map((m) => m.match(/-?\d+$/)?.[0]).filter(Boolean).at(q.lines.at(-1).includes('not $') ? 0 : -1)); return (q.bad < 0) === (says === L) && (q.bad < 0 || [null, /value at the point itself/, /jumps away|not its limit/][q.bad].test(q.because[q.right])); },
  ] },
  rungs: { 'extremes-attained': { 1750: (q) => { const [f] = get(q.ask, /^\$f\(x\) = (.*?)\$/), I = q.ask, half = /< x \\le/.test(I), ray = /x \\ge/.test(I); const F = fun(f), lo = num(get(I, /\$(-?\d+) (?:<|\\le) x|\$x \\ge (-?\d+)/).find(Boolean) ?? NaN) || 0;
    return only(q, (o) => { if (ray) return F(lo + 1e6) > 1e5 && /No part/.test(o); const m = o.match(/close in on \$(-?[\d.]+)\$/); if (!m) return false; const p = num(m[1]), big = Math.max(F(p + 1e-6), F(p - 1e-6)) > 1e5; return big && (half ? /not in the interval/ : /not continuous/).test(o); }); } } },
};
void val; void range;
