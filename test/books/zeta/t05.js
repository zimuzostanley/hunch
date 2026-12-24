import { G, R, add, bare, cap, chebPsi, integral, lam, lgam, mu, prime, root, zetaC, zetaReal } from './lib.js';
const LN = Math.log, PI = Math.PI, one = (x) => (x === undefined || x === '' ? 1 : Number(x));
/** Ordinates of zeros up to 240, found here by changes of sign, then halving. Not the book's list. */
const Z = (t) => { const g = lgam(0.25, t / 2), h = g[1] - (t / 2) * LN(PI), z = zetaC(0.5, t, 260); return z[0] * Math.cos(h) - z[1] * Math.sin(h); };
let kept; const zeros = () => kept ?? (kept = (() => { const out = []; let was = Z(9), at = 9; for (let t = 9.05; t < 237.5; t += 0.05) { const v = Z(t); if (v * was < 0) { let a = at, b = t; for (let i = 0; i < 30; i++) { const m = (a + b) / 2; if (Z(m) * was < 0) b = m; else a = m; } out.push((a + b) / 2); } was = v; at = t; } return out; })());
const smooth = (T) => { const u = T / 2 / PI; return u * LN(u) - u + 7 / 8; }, mid = (x) => (chebPsi(x + 1e-9) + chebPsi(x - 1e-9)) / 2, slope = (() => { const h = 1e-3; return (zetaReal(h) - zetaReal(-h)) / (2 * h) / zetaReal(0); })();
const rest = (x) => x - slope - 0.5 * LN(1 - 1 / (x * x)), jump = (f, x) => add(R(1, Math.floor(x)).map(f)), divs = (n) => R(1, n).filter((d) => n % d === 0), num = (s) => Number(bare(s));
const COEF = { '\\zeta(s)': () => 1, '\\zeta(s)^2': (n) => divs(n).length, '\\frac1\\zeta(s)': mu, "-\\frac\\zeta'\\zeta(s)": lam, '\\zeta(s-1)': (n) => n, '\\frac\\zeta(s)\\zeta(2s)': (n) => mu(n) ** 2, '\\zeta(s)\\zeta(s-1)': (n) => add(divs(n)) };
/** Residues of c f(s) x^s/s between -1/2 and 3, by going round the rectangle with t from -1 to 1. */
const round = (f, x) => { let s = 0; const F = (a, b) => { const z = f(a, b), m = x ** a, h = b * LN(x), u = [z[0] * m * Math.cos(h) - z[1] * m * Math.sin(h), z[0] * m * Math.sin(h) + z[1] * m * Math.cos(h)], q = a * a + b * b; return [(u[0] * a + u[1] * b) / q, (u[1] * a - u[0] * b) / q]; }; s += integral((t) => F(3, t)[0], -1, 1, 800) - integral((t) => F(-0.5, t)[0], -1, 1, 800); s += integral((a) => F(a, -1)[1], -0.5, 3, 800) - integral((a) => F(a, 1)[1], -0.5, 3, 800); return s / (2 * PI); };
const sq = (z) => [z[0] * z[0] - z[1] * z[1], 2 * z[0] * z[1]], KIND = { '\\zeta(s)': zetaC, '\\zeta(2s)': (a, b) => zetaC(2 * a, 2 * b), '\\zeta(s-1)': (a, b) => zetaC(a - 1, b), '\\zeta(s+1)': (a, b) => zetaC(a + 1, b), '\\zeta(s)^2': (a, b) => sq(zetaC(a, b)) };
const cell = (q, i) => q.show.table.rows[i].slice(1).map((s) => num(String(s).replaceAll('$', '')));

export default {
  'zero-sums': [
    (q) => { const g = q.show.table.rows[0].map(Number), all = 1 + G / 2 - LN(4 * PI) / 2; assert(g.every((x) => zeros().some((y) => Math.abs(x - y) < 6e-4)) && Math.abs(all - 0.0230957) < 1e-7); return (100 * add(g.map((x) => 0.5 / (0.25 + x * x) + 0.5 / (0.25 + x * x)))) / 0.0230957; },
    (q) => { const m = bare(q.ask).match(/=1([+-]\d*)s([+-]\d*)s\^2([+-]\d*)s\^3/), c = [1, ...m.slice(1).map((x) => (/\d/.test(x) ? Number(x) : Number(`${x}1`)))], k = Number(bare(q.ask).match(/\\rho\^(\d)\$\.$/)[1]); /* power sums by dividing series */ const p = []; for (let n = 1; n <= 3; n++) { let s = n * c[n]; for (let i = 1; i < n; i++) s += c[n - i] * p[i]; p[n] = -s; } return p[k] === undefined ? NaN : p[k]; },
  ],
  'zero-counting': [
    (q) => smooth(cap(q.ask, /\\gamma\\le(\d+)\$/)[0]),
    (q) => { if (/mean gap/.test(q.ask)) { const [T] = cap(q.ask, /height\$(\d+)\$/); const h = T * 1e-4; return (2 * h) / (smooth(T + h) - smooth(T - h)); } const [m, k, H] = cap(q.ask, /between\$(?:(\d)\\cdot)?10\^(\d+)\$and\$(?:\d\\cdot)?10\^\d+\+(\d+)\$/), T = one(m) * 10 ** k; return H * (LN(T) - LN(2 * PI)) / (2 * PI); },
    (q) => { const [y] = cap(q.ask, /reach\$([\d.]+)\$/); let T = 50; for (let i = 0; i < 80; i++) T -= ((smooth(T) - y) * 2 * PI) / LN(T / 2 / PI); return T; },
  ],
  perron: [
    (q) => { const m = bare(q.ask).match(/\\int_\(3\)(.*?)\\frac([\d.]+)\^ssds/), f = COEF[m[1]]; if (!f) throw new Error(m[1]); return jump(f, Number(m[2])); },
    (q) => { const [c, y1, y2, k] = cap(q.ask, /int_(\d)-iT.*y=\\frac(\d+?)(\d+)\$|int_(\d)/), [, a, b] = q.ask.match(/y=\\frac\{(\d+)\}\{(\d+)\}/).map(Number), e = Number(bare(q.ask).match(/below\$10\^-(\d)/)[1]), C = Number(bare(q.ask).match(/int_(\d)-iT/)[1]); void c; void y1; void y2; void k; let T = 1; const f = (t) => (a / b) ** C / (PI * t * Math.abs(LN(a / b))); while (f(T) >= 10 ** -e) T++; return T; },
    (q) => { const m = bare(q.ask).match(/\\int(\d?)(\\zeta.*?)\\frac/), x = Number(bare(q.ask).match(/atx=(\d+)|at\$x=(\d+)\$/).slice(1).find(Boolean)); return one(m[1]) * round(KIND[m[2]], x); },
  ],
  'explicit-formula': [
    (q) => { const [x] = cap(q.ask, /\\frac([\d.]+)\^\\rho/); return rest(x) - mid(x); },
  ],
  'zero-wave': [
    (q) => { if (/How high/.test(q.ask)) { const [g, x] = cap(q.ask, /pm([\d.]+)i\$.*x=(\d+)\$/); return 2 * x ** 0.5 / (0.25 + g * g) ** 0.5; } const [g, a, b] = cap(q.ask, /pm([\d.]+)i\$.*x=(\d+)\$and\$x=(\d+)\$/); return (g * (LN(b) - LN(a))) / 2 / PI; },
    (q) => { const [g, x] = cap(q.ask, /pm([\d.]+)i\$.*x=(\d+)\$/), h = g * LN(x), s = Math.sqrt(x); /* minus twice the real part of x^rho / rho */ return (-2 * s * (Math.cos(h) * 0.5 + Math.sin(h) * g)) / (0.25 + g * g); },
    (q) => { const [a, n, b] = cap(q.ask, /peakisat\$x=([\d.]+)\$,andthe(\d+)(?:st|nd|rd|th)peakafteritat\$x=([\d.]+)\$/); return (2 * PI * n) / (LN(b) - LN(a)); },
  ],
  rebuild: [
    (q) => { const [x] = cap(q.ask, /at\$x=([\d.]+)\$/), w = cell(q, 0); w.forEach((v, i) => { const g = zeros()[i], h = g * LN(x), t = (2 * Math.sqrt(x) * (0.5 * Math.cos(h) + g * Math.sin(h))) / (0.25 + g * g); assert(Math.abs(t - v) < 0.006); }); return x - slope - add(w); },
    (q) => { const t = bare(q.ask), T = Number(t.match(/T=(\d+)\$/)[1]); if (/ofwhichprime/i.test(t)) { const v = Number(t.match(/closeto\$(-[\d.]+)\$/)[1]), P = R(2, 600).filter(prime); return P.sort((a, b) => Math.abs((T / 2 / PI) * LN(a) + v) - Math.abs((T / 2 / PI) * LN(b) + v))[0]; } return (-T * lam(Number(t.match(/x=(\d+)\$/)[1]))) / 2 / PI; },
    (q) => { const v = q.show.table.rows.map((x) => num(x[1].replaceAll('$', ''))), xs = q.ask.match(/for \$x=(.*?)\$/)[1].split(',\\ ').map(Number), x = Number(q.ask.match(/belongs to \$x=(\d+)\$/)[1]), C = (n) => add(zeros().slice(0, 100).map((g) => Math.cos(g * LN(n)))), size = (n) => lam(n) / Math.sqrt(n); assert(xs.length === 4 && xs.includes(x) && root(x) && xs.every((n) => v.some((y) => Math.abs(y - C(n)) < 0.01))); /* found without the sums: rank by Lambda(x)/sqrt x against rank of the values */ const rank = xs.filter((n) => size(n) > size(x)).length, i = v.findIndex((y) => v.filter((z) => z < y).length === rank); assert(Math.abs(v[i] - C(x)) < 0.01); return 'ABCD'[i]; },
  ],
  'zero-off-line': [
    (q) => Math.max(0.5, ...cell(q, 0).flatMap((b) => [b, 1 - b])),
    (q) => { const [b, g, k] = cap(q.ask, /at\$([\d.]+)\\pm(\d+)i\$.*reach\$(\d*)\\sqrtx/); let lo = 0, hi = 1000; for (let i = 0; i < 80; i++) { const m = (lo + hi) / 2; if (Math.log10(2) + b * m - Math.log10(g) < Math.log10(one(k)) + m / 2) lo = m; else hi = m; } return lo; },
  ],
};
function assert(x) { if (!x) throw new Error('a number in the question is wrong'); }
export const says = {
  'explicit-formula': (s) => {
    const t = bare(s); let m;
    if ((m = t.match(/^At\$x=(\d+)\$theformulagives\$\\psi\(\d+\)(-\\frac12\\log(\d+))?\$/))) return m[2] ? Math.abs(mid(Number(m[1])) - (chebPsi(Number(m[1])) - LN(Number(m[3])) / 2)) < 1e-9 : false;
    if (/\|\$converges/.test(t) || /\\right\|\$converges/.test(t)) return false; if (/convergesonlybecause/.test(t)) return true;
    if ((m = t.match(/^At\$x=(\d+)\$allthetrivialzeros/))) return add(R(1, 4000).map((k) => Number(m[1]) ** (-2 * k) / (2 * k))) < 0.01;
    if ((m = t.match(/^Theterm\$(.*?)\$comesfrom\$s=(\d)\$/))) return (m[1] === 'x') === (m[2] === '1');
    if (/onlyanapproximation/.test(t)) return false; if (/^Withallzerostheformulaisexact/.test(t)) return true;
    if ((m = t.match(/^Between\$(\d+)\$and\$(\d+)\$(.*)$/))) { const a = Number(m[1]), b = Number(m[2]), S = (x) => rest(x) - chebPsi(x), d = S(b - 1e-6) - S(a + 1e-6); return /isconstant/.test(m[3]) ? Math.abs(d) < 0.01 : Math.abs(d - (b - a)) < 0.01 && Number(m[3].match(/almost\$(\d+)\$/)[1]) === b - a; }
    throw new Error(s);
  },
};
export const claims = {
  'gamma-bound': (c) => { const [n, , v] = cap(c, /first\$(\d+)\$zeros(.*)\\gamma>([\d.]+)\$/); return zeros()[Math.min(n, 100) - 1] > (n <= 100 ? v : 0); },
  'infinite-zeros': 'Hadamard 1893. That there are infinitely many also follows from the count N(T), which grows without bound.',
  'count-terms': (c) => { const [T, v] = cap(c, /N\((\d+)\)=([\d.]+)\+S/); if (Math.abs(v - smooth(T)) > 6e-4) return false; const g = lgam(0.25, T / 2), exact = (g[1] - (T / 2) * LN(PI)) / PI + 1; return Math.abs(exact - v) < 0.01; },
  explicit: (c) => { const [x, v] = cap(c, /\\frac([\d.]+)\^\\rho\\rho\\approx(-?[\d.]+)\$/), h = LN(x); /* smoothed sum over the first 100 pairs */ const Zs = zeros(), S = add(Zs.map((g) => ((2 * Math.sqrt(x) * (0.5 * Math.cos(g * h) + g * Math.sin(g * h))) / (0.25 + g * g)) * (1 - (g / 240) ** 2))); return Math.abs(rest(x) - chebPsi(x) - v) < 6e-4 && Math.abs(S - v) < 0.9 + 0.02 * x; },
  'pair-wave': (c) => { const [b, g, b2, m, g2, f] = c.match(/at \$([\d.]+)\\pm([\d.]+)i\$ adds about \$-\\frac\{2x\^\{([\d.]+)\}\}\{([\d.]+)\}\\cos\(([\d.]+)\\log x-([\d.]+)\)/).slice(1).map(Number); return b === b2 && g === g2 && [2, 7.3, 50].every((x) => { const h = g * LN(x), t = (-2 * x ** b * (b * Math.cos(h) + g * Math.sin(h))) / (b * b + g * g); return Math.abs(t + ((2 * x ** b) / m) * Math.cos(h - f)) < 2e-3 * x ** b; }); },
  'theta-upper': 'Von Koch 1901 in this general form; Montgomery and Vaughan, Multiplicative Number Theory I, chapters 12 and 13.',
  'theta-lower': (c) => { const [a, l, h] = cap(c, /O\(x\^([\d.]+)\)\$.*have\$([\d.]+)\\le\\beta\\le([\d.]+)\$/); return a === h && Math.abs(l + h - 1) < 1e-9; },
  heights: (c) => { const [k, l] = cap(c, /\\gamma_(\d+)n\\gamma_n\\to(\d+)\$/), at = (n) => { let T = n; for (let i = 0; i < 200; i++) T -= (T / (2 * PI) * (LN(T / 2 / PI) - 1) - n) / (LN(T / 2 / PI) / (2 * PI)); return T; }, q = at(k * 1e200) / at(1e200) / k; return k === l && q > 0.97 && q < 1; },
  'not-absolute': (c) => { const [p] = cap(c, /prime\$(\d+)\$/); const Zs = zeros(), part = (a, b) => add(Zs.filter((g) => g > a && g <= b).map((g) => 1 / g)); /* each doubling of the height adds more than the one before */ return prime(p) && part(100, 200) > part(50, 100) && part(50, 100) > part(25, 50); },
  'wave-size': (c) => { const [b, e] = cap(c, /2x\^([\d.]+)\|.*O\(x\^([\d.]+)\)\$/); return b > e; },
};
const theta = (l) => cap(l, /about\$(-?[\d.]+)\$/)[0];
export const broken = {
  'gamma-bound': ['The logarithmic derivative of 1 - s/rho at 0 is -1/rho, and the sum is not 0.', () => Math.abs(slope + 0.5 * LN(2 * PI)) > 1, 'Every zero has a real part between 0 and 1, so each pair adds a positive number.', () => 1 / (0.25 + 14 * 14) > 1 / (0.25 + 20 * 20)],
  'infinite-zeros': ['The function e^s has order 1 and no zeros and is not constant.', 'With B not 0 the logarithm grows like B sigma, faster than any multiple of log sigma.', () => lgam(5001)[0] / 5000 > 2, 'log sigma passes 2C for every constant C.'],
  'count-terms': [() => Math.abs(Math.atan2(500, 0.5) + Math.atan2(500, -0.5) - 2 * PI) > 1, 'pi^(-iT/2) = e^(-i (T/2) log pi) and log pi is not 0.', () => Math.abs(lgam(0.25, 50)[1] - (50 * LN(50) + 50 - PI / 8)) > 1, (l, s) => Math.abs(2 * theta(l) - smooth(Number(cap(s.claim, /N\((\d+)\)/)[0]))) < 0.01 && theta(l) > 0],
  explicit: ['On the line 1/2 the integrand has poles at the zeros, and the series does not converge.', 'The pole of zeta at 1 gives -zeta\'/zeta the residue +1.', 'The kernel x^s/s has the value x^rho/rho at rho.', () => slope > 1.8],
  'pair-wave': [(l) => { const [g] = cap(l, /e\^([\d.]+)ix/); return Math.abs(Math.cos(g * 2) - Math.cos(g * LN(2))) > 1e-6; }, 'Dividing by a number subtracts its angle, and the angle is not 0.', 'w plus its conjugate is twice the real part, which is a cosine here.', 'x^beta has no bound when beta is above 0.'],
  'theta-upper': ['|x^(beta + i gamma)| = x^beta, and |rho| is above 14.', () => { const Zs = zeros().map(Math.floor); return new Set(Zs).size < Zs.length; }, 'Near height t there are about log(t)/(2 pi) zeros for each unit, so the sum grows like log^2 T.', 'With T = log x the rest is of the size x log x.'],
  'theta-lower': ['At sigma below the exponent the power is above -1 and the bound does not give convergence.', 'The identity theorem carries the equation to the whole connected region.', 'At a zero of zeta the quotient zeta\'/zeta has a pole.', (l) => { const [a] = cap(l, /\\beta<([\d.]+)\$/); return a > 0.5; }],
  heights: [() => zeros()[99] / zeros()[9] < 7, 'log log x over log x tends to 0, so log n is log gamma_n plus something far smaller.', 'From (gamma_n / 2 pi) log n ~ n the height is 2 pi n / log n, which is below n for large n; n log n is not.', (l) => { const [k, a, b] = cap(l, /tendsto\$\\frac(\d+)\\log(\d+)\$/).concat(0); return k !== 0 && b === 0 && Math.abs(LN(a) - 1) > 0.05; }],
  'not-absolute': ['|x^rho| = x^beta, which is above 1 for x above 1, because beta is above 0.', 'With a finite majorant the convergence is uniform and the sum of continuous terms is continuous.', 'The explicit formula is an identity when all zeros are taken, so there is no error left.', (l) => { const [p, q] = cap(l, /At\$(\d+)\$.*\\log(\d+)\$/); return p === q && chebPsi(p) - chebPsi(p - 1) > 1e-9; }],
  'wave-size': [() => Math.cos(2 * PI * 3) > 0.99, (l, s) => { const [g] = cap(s.claim, /\\cos\(([\d.]+)\\log/); return Math.abs(Math.cos(Math.atan2(g, 0.7)) - 1) > 0.5; }, 'The bound is supposed for all large x, and the x_k are as large as we like.', (l) => { const [d, e] = cap(l, /x_k\^([\d.]+)\$.*\$([\d.]+)<1/); return d === e && d > 0 && 1e300 ** d > 100; }],
};
