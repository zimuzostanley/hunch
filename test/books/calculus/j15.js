// Checks for the hardest levels. Limits are taken with large numbers, Newton's method is run from many starts, integrals are
// summed, the winding curve is walked along point by point, and a solution is put into its equation.
import { assert, diff, fun, get, gl, maths, near, parse, quad, run, val } from './kit.js';
import { only } from './dkit.js';
import { comps, seq } from './gkit.js';

const count = (s) => (s === '' ? 1 : s === '-' ? -1 : Number(s));
/** The average of f between c and c + h, by adding many values. */
const average = (f, c, h, n = 4000) => { let s = 0; for (let i = 0; i < n; i++) s += f(c + (h * (i + 0.5)) / n); return s / n; };
const LOGS = [0]; for (let j = 1; j <= 400000; j++) LOGS.push(LOGS[j - 1] + Math.log(j));

export default { rungs: {
  // f is a derivative when its averages close to c tend to f(c); everywhere else all the options are continuous.
  'mvt-arguments': { 2000: (q) => { const [g, at] = get(q.ask, /g\(x\) = (.*?)\$ for \$x \\ne (-?\d+)\$/), c = Number(at);
    return only(q, (o) => { const step = o.match(/^\$(-?\d+)\$ for \$x < (-?\d+)\$, and \$(-?\d+)\$/), one = o.match(/^\$(.*?)\$, with the value \$(-?\d+)\$ at \$(-?\d+)\$/), t = one && fun(one[1] === 'g(x)' ? g : one[1]), [l, r, v] = step ? [() => Number(step[1]), () => Number(step[3]), Number(step[3])] : [t, t, Number(one[2])]; assert.equal(Number(step?.[2] ?? one[3]), c); return Math.abs(average(l, c, -0.02) - v) < 0.4 && Math.abs(average(r, c, 0.02) - v) < 0.4; }); },
  2100: (q) => { const [a, b, p, , , m] = get(q.claim, /\[(-?\d+), (-?\d+)\]\$.*?= (-?\d+)\$ and \$F'\((-?\d+)\) = (-?\d+)\$\. Then \$F'\(c\) = (-?\d+)\$/).map(Number), top = Number(get(q.claim, /and \$F'\(-?\d+\) = (-?\d+)/)[0]), [u, w] = get(q.lines[0], /= (-?\d+) < 0\$ and .*? = (-?\d+) > 0/).map(Number);
    return a < b && p < m && m < top && u === p - m && w === top - m && seq(q, [/^Let \$g/, /least value on/, /just to the right/, /just to the left/, /^So \$c\$ lies inside/]); } },

  // Newton's method itself, from starts that close in on the border.
  'newton-fate': { 2100: (q) => { const [t, side] = get(q.ask, /f\(x\) = (.*?)\$\. .* every start (above|below)/), f = fun(t), z = -(get(t, /^\d*(?:x|\(x ([+-] \d+)\))/)[0]?.replace(' ', '') ?? 0) || 0, s = side === 'above' ? 1 : -1;
    const good = (x) => { for (let i = 0; i < 700; i++) { const d = f(x) / diff(f, x, 1e-5); if (!Number.isFinite(d)) return false; x -= d; if (Math.abs(x - z) < 1e-7) return true; if (Math.abs(x) > 1e4) return false; } return false; };
    assert.ok(near(f(z), 0, 1e-9)); if (![0.5, 1, 2].every((d) => good(z + s * d)) || [1.2, 1.7, 2.5].some((d) => good(z - s * d))) return false;
    let yes = z, no = z - s * 1.2; for (let i = 0; i < 13; i++) { const m = (yes + no) / 2; if (good(m)) yes = m; else no = m; } return { near: (yes + no) / 2, tol: 0.02 /Math.max(1, Math.abs(yes)) }; } },

  'tails-and-ends': { 2100: (q) => { const [t, rest] = get(q.ask, /\\int_0\^\\infty (.*?)\\,dx = (.*?)\$/), I = quad(fun(t), 0, Infinity), M = rest.match(/\\ln (\d+)$/); return { near: M ? I / (Math.PI * Math.log(Number(M[1]))) : Math.exp(I / (Math.PI * val(rest.replace('\\pi\\ln M', '') || '1'))), tol: 1e-5 }; } },

  'where-it-heads': { 2050: (q) => { const n = 100000, [bot, inside, w] = get(q.ask, /\\frac\{1\}\{(.*?)\}\\sqrt\[n\]\{(.*)\}\$ tends to \$K e\^\{-(\d+)\}\$/), b = Number(inside.match(/(\d+)\^n/)?.[1] ?? 1), [up, down] = [...inside.matchAll(/\((\d)n\)!|n!/g)].map((m) => LOGS[Number(m[1] ?? 1) * n]); return { near: Math.exp(Math.log(b) + (up - (down ?? 0)) / n - Math.log(val(bot, { n })) + Number(w)), tol: 3e-4 }; } },

  'series-at-work': { 2300: (q) => { const [C, sign, a, c, top] = get(q.claim, /\\int_0\^1 (\d*)x\^\{(-?)(\d*)x\}\\,dx = (\d*)\\sum_\{n=0\}\^\{\\infty\} \\frac\{(.*?)\}\{\(n\+1\)\^\{n\+1\}\}\$/), k = (sign ? -1 : 1) * count(a), left = count(C) * quad((x) => (x > 0 ? Math.exp(k * x * Math.log(x)) : 1), 0, 1), T = parse(top); let s = 0; for (let n = 0; n < 120; n++) s += run(T, { n }) / (n + 1) ** (n + 1);
    const big = Math.exp(Math.max(0, -k) / Math.E); return Math.abs(left - count(c) * s) < 1e-7 * count(c) * (1 + big + (k > 0 ? Math.exp(k / Math.E) * 1e-6 : 0)) && seq(q, [/^Let \$w/, /wherever \$x\$ is/, /converges uniformly/, /^With \$x = e/, /cancels/]); } },

  // The sine is added up over 60 half-waves; what is left beyond X is close to cos(aX)/(aX).
  'sweeping-a-region': { 2200: (q) => { const [A, a, V] = get(q.claim, /\\frac\{(\d*)\\sin (\d*)x\}\{x\}\\,dx = (.*?)\$/), k = count(a), X = (60 * Math.PI) / k, I = gl((x) => Math.sin(k * x) / x, 0, X, 120) + (1 / (k * X)) * (1 - 2 / (k * X) ** 2), [, r1] = get(q.lines[2], /\$(\\int.*?) = (.*)\$\.$/), R = 1.3 / k, y = 0.7 * k;
    const inner = gl((x) => Math.exp(-x * y) * Math.sin(k * x), 0, R, 8), first = val(get(q.lines[3], /\\int_0\^\\infty (.*?)\\,dy/)[0], { y: 0 }) * k;
    return near(count(A) * I, val(V), 1e-5) && near(inner, val(r1, { y, R }), 1e-8) && near(first, 1, 1e-9) && seq(q, [/^Stop at/, /order may be swapped/, /^Now the inner/, /^The first part/, /^The second part/, /^Let \$R/]); } },

  'work-and-paths': { 2150: (q) => { const [a, b] = [...q.ask.matchAll(/\\frac\{(-?\d*)\(-y,/g)].map((m) => count(m[1])), G = comps(get(q.ask, /y\^2\} \+ (\([^$]*\))\$\. The curve/)[0]).map(parse), [[ax], [bx]] = q.show.plot.points, pts = q.show.plot.curves[0]; let s = 0;
    assert.ok(q.ask.includes(`(x+${-ax})^2 + y^2`) && q.ask.includes(`(x-${bx})^2 + y^2`)); const up = pts[1][1] > 0; assert.equal(up, /always going up/.test(q.ask));
    const F = (x, y) => { const p = (x - ax) ** 2 + y * y, u = (x - bx) ** 2 + y * y, g = G.map((t) => run(t, { x, y })); return [(-a * y) / p - (b * y) / u + g[0], (a * (x - ax)) / p + (b * (x - bx)) / u + g[1]]; };
    for (let i = 1; i < pts.length; i++) { const [x0, y0] = pts[i - 1], dx = pts[i][0] - x0, dy = pts[i][1] - y0; s += gl((t) => { const [u, v] = F(x0 + t * dx, y0 + t * dy); return u * dx + v * dy; }, 0, 1, 1); } return { near: s / Math.PI, tol: 1e-5 }; } },

  'one-start-one-curve': { 2050: (q) => { const f = parse(get(q.claim, /y' = (.*?)\$ with/)[0]), L = Number(get(q.lines[0], /\\le (\d+)\$\. So/)[0]), h = Number(get(q.lines[1], /\\frac\{1\}\{(\d+)\}/)[0]); let top = 0; for (let y = -3; y <= 3; y += 0.001) top = Math.max(top, Math.abs(diff((z) => run(f, { t: 1, y: z }), y, 1e-4)));
    return near(top, L, 1e-3) && h === 2 * L && seq(q, [/mean value theorem/, /be two solutions/, /^On this stretch/, /never gets above/, /^But it does reach/, /^So the two agree/]); } },

  'what-linear-gives': { 2150: (q, [P, Q]) => { const [k2, push, form] = get(q.ask, /y'' \+ (\d*)y = (.*?)\$ .* form \$y = (.*?)\$/), k = Math.sqrt(count(k2)), g = fun(push.replace(/\\(sec|csc) (\d*x)/, (_, n, x) => `\\frac{1}{\\${n === 'sec' ? 'cos' : 'sin'} ${x}}`)), y = fun(form, 'x', { P, Q }), end = Math.PI / 2 / k, h = end * 4e-3;
    return [0.25, 0.5, 0.7].every((u) => { const x = u * end, dd = (16 * (y(x + h) + y(x - h)) - y(x + 2 * h) - y(x - 2 * h) - 30 * y(x)) / (12 * h * h); return near(dd + k * k * y(x), g(x), 1e-5); }); } },

  'what-sup-promises': { 2000: (q) => { const [w, one, two] = get(q.claim, /S = \\(sup|inf) A.* all \$(.*?)\$, with .* C = (.*?)\$\.$/), C = fun(one, 'a', { b: 0 })(0), k = fun(one, 'a', { b: 0 })(1) - C, m = fun(one, 'b', { a: 0 })(1) - C, sup = w === 'sup', part = (i) => 1 / Number(get(q.lines[i], /\{(\d+)\}\$\.$/)[0]);
    const near_ = (s, i) => s + ((sup ? -1 : 1) * 1) / 2 ** i; let best = sup ? -Infinity : Infinity; for (let i = 0; i < 40; i++) for (let j = 0; j < 40; j++) best = Math[sup ? 'max' : 'min'](best, run(parse(one), { a: near_(1.3, i), b: near_(-0.6, j) }));
    return near(best, val(two, { S: 1.3, T: -0.6 }), 1e-6) && near(k * part(2) + m * part(3), 1) && maths(q.lines[1])[0] === (sup ? 's < U' : 's > U') && seq(q, [/^Let \$U/, /^Now take any number/, /some \$a\$ in/, /some \$b\$ in/, /^For these two/, /^So \$U\$ is/]); } },
} };
