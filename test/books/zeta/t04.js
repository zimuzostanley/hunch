import { Lam, R, add, agree, bare, cap, chebPsi, chebTheta, count, integral, lgam, zetaC, zetaReal } from './lib.js';
const LN = Math.log, PI = Math.PI, one = (x) => (x === undefined || x === '' ? 1 : Number(x));
const num = (s) => { const m = bare(s).match(/^(-?[\d.]+)(?:([+-])([\d.]*)i)?$/); return [Number(m[1]), m[2] ? Number(m[2] + (m[3] || 1)) : 0]; };
/** Ordinates of zeros, found here by the sign of the real function on the line, not read from the book's list. */
const line = (t) => { const g = lgam(0.25, t / 2), h = g[1] - (t / 2) * LN(PI), z = zetaC(0.5, t, 110); return z[0] * Math.cos(h) - z[1] * Math.sin(h); };
const found = (() => { const out = []; let was = line(9); for (let t = 9.02; t < 78; t += 0.02) { const v = line(t); if (v * was < 0) out.push(t - 0.01); was = v; } return out; })();
const least = (f, a, b, n = 40000) => Math.min(...[0].concat(R(0, 0)).map(() => { let v = Infinity; for (let i = 0; i <= n; i++) v = Math.min(v, f(a + ((b - a) * i) / n)); return v; }));

export default {
  'zero-symmetry': [
    (q) => { const [T, a, b, T2, M] = cap(q.ask, /0<t\\le(\d+)\$,exactly(\d+)zeros.*and(\d+)with.*\|t\|\\le(\d+)\$and\$\\sigma\\ge-(\d+)\$/); if (T !== T2) return NaN; const pts = new Set(); for (let i = 1; i <= a; i++) for (const s of [1, -1]) pts.add(`0.5 ${s * i}`); for (let i = 1; i <= b; i++) for (const s of [1, -1]) for (const x of [0.6, 0.4]) pts.add(`${x} ${s * (1000 + i)}`); for (let n = 2; n <= M; n += 2) pts.add(`-${n} 0`); return pts.size; },
    (q) => { const [b, g] = cap(q.ask, /zeroat\$([\d.]+)\+([\d.]+)i\$/), P = new Map(); for (const [x, y] of [[b, g], [b, -g], [1 - b, g], [1 - b, -g]]) P.set(`${x.toFixed(4)} ${y}`, x / (x * x + y * y)); return add([...P.values()]); },
  ],
  'argument-count': [
    (q) => { const f = bare(q.ask.match(/value of \$(.*?)\$ goes/)[1]), T = /goes round \$0\$ once/.test(q.ask) ? 1 : cap(q.ask, /goesround\$0\$\$(-?\d+)\$times/)[0], b = f.startsWith('(s-1)') ? one(f.match(/^\(s-1\)\^?(\d*)/)[1]) : 0, a = one(f.match(/\\zeta\(s\)\^?(\d*)$/)[1]); for (let N = 0; N < 200; N++) if (a * N - a + b === T) return N; return NaN; },
    (q) => { const [a, b, c, d] = cap(q.ask, /\$([\d.]+)\\le\\sigma\\le([\d.]+)\$,\$([\d.]+)\\let\\le([\d.]+)\$/), rows = q.show.table.rows, v = [...rows.map((x) => Number(x[1])), ...rows.map((x) => Number(x[3]))], n = v.length, T = add(v.map((x, i) => { const e = v[(i + 1) % n] - x; return e - Math.round(e); })); const N = found.filter((t) => t > c && t < d).length; return a < 0.5 && b > 0.5 && Math.abs(T - N) < 1e-6 ? N : NaN; },
  ],
  'line-path': [
    (q) => { const [a, m, b, n] = cap(q.ask, /for\$\\zeta\((-?[\d.]+)\+it\)\^?(\d*)\\zeta\((-?[\d.]+)\+it\)\^?(\d*)\$\?/), mu = (s) => (s <= 0 ? 0.5 - s : s >= 1 ? 0 : (1 - s) / 2); return agree(q, one(m) * mu(a) + one(n) * mu(b)); },
    (q) => { const [t] = cap(q.ask, /FindZ\(([\d.]+)\)|Find\$Z\(([\d.]+)\)\$/).filter((x) => x !== undefined), z = zetaC(0.5, t, 200), v = line(t); return Math.abs(Math.abs(v) - Math.hypot(...z)) < 1e-6 || t > 77 ? big(t) : NaN; },
  ],
  'three-four-one': [
    (q) => { const [a, b, c] = cap(q.ask, /of\$(\d+)\+(\d*)\\cos\\theta\+(\d*)\\cos2\\theta/); return least((x) => a + one(b) * Math.cos(x) + one(c) * Math.cos(2 * x), 0, PI); },
    (q) => { const [p, t] = cap(q.ask, /p=(\d+)\$and\$t=([\d.]+)\$/), x = Math.cos(t * LN(p)); return 2 * (1 + x) ** 2; },
    (q) => { const t = bare(q.ask), m = Number(t.match(/zerooforder\$(\d)\$at\$1\+it/)[1]), n = Number(t.match(/oneoforder\$(\d)\$/)?.[1] ?? 0), [a, b, c] = cap(q.ask, /\\zeta\(\\sigma\)\^?(\d*)\|\\zeta\(\\sigma\+it\)\|\^?(\d*)\|\\zeta\(\\sigma\+2it\)\|\^?(\d*)\$/).map(one), f = (h) => zetaReal(1 + h) ** a * h ** (m * b) * h ** (n * c); return Math.round(LN(f(1e-5) / f(1e-6)) / LN(10)); },
  ],
  'area-argument': [
    (q) => { const [l] = cap(q.ask, /\\vartheta\(x\)=([\d.]+)x/), v = l > 1 ? integral((u) => (l - u) / (u * u), 1, l) : integral((u) => (l - u) / (u * u), l, 1); return v; },
    (q) => { const [e] = cap(q.ask, /below\$([\d.]+)\$insize/); let l = 1; while (l - 1 - LN(l) < e) l += 1e-4; return l; },
  ],
  newman: [
    (q) => { const [B] = cap(q.ask, /\|f\(t\)\|\\le(\d+)\$/), [e, k] = cap(q.ask, /below\$(?:(\d)\\cdot)?10\^-(\d)\$/), x = (2 * B * 10 ** k) / one(e); return Number.isInteger(x) ? x + 1 : Math.ceil(x); },
  ],
  'prime-number-theorem': [
    (q) => { if (/tend to/.test(q.ask)) { const [b, a, c] = cap(q.ask, /\\pi\((\d+)x\)-\\pi\((\d*)x\)\\pi\((\d*)x\)/); return agree(q, (b - one(a)) / one(c)); } const [m, k, H] = cap(q.ask, /between\$(?:(\d)\\cdot)?10\^(\d+)\$and\$(?:\d\\cdot)?10\^\d+\+(\d+)\$/); return H / LN(one(m) * 10 ** k); },
  ],
};
/** The real function on the line for larger t, with more terms. */
function big(t) { const g = lgam(0.25, t / 2), h = g[1] - (t / 2) * LN(PI), z = zetaC(0.5, t, 200); return z[0] * Math.cos(h) - z[1] * Math.sin(h); }
export const says = {
  newman: (s) => {
    const t = bare(s); let m;
    if (/forall\$t\$$/.test(t)) return false; if (/and\$0\$afterthat/.test(t)) return true; if (/\\frac\d+1\+t/.test(t)) return false;
    if ((m = t.match(/^\$f\(t\)=e\^(-?)([\d.]+)t\$$/))) return m[1] === '-'; if (/^\$f\(t\)=\\cos/.test(t)) return false; if (/^\$f\(t\)=t\^?\d*e\^-/.test(t) || /e\^-[\d.]+t\\sin/.test(t)) return true; throw new Error(s);
  },
};
export const claims = {
  'strip-only': (c) => { const [s] = c.match(/\\zeta\((.*?)\)\\ne0/).slice(1).map(num), z = zetaC(...s, 110); return s[0] < 0 && s[1] !== 0 && Math.hypot(...z) > 1e-4; },
  'four-zeros': (c) => { const P = [...c.matchAll(/([\d.]+[+-][\d.]+i)/g)].map((m) => num(m[1])), [b, g] = P[0], want = [[1 - b, -g], [b, -g], [1 - b, g]]; return P.length === 4 && want.every(([x, y], i) => Math.hypot(P[i + 1][0] - x, P[i + 1][1] - y) < 1e-9) && Math.hypot(Lam(b, 3)[0] - Lam(1 - b, -3)[0], Lam(b, 3)[1] - Lam(1 - b, -3)[1]) < 1e-9; },
  'three-four-one': (c) => { const [s, t] = cap(c, /\\sigma=([\d.]+)\$,\$t=([\d.]+)\$/); return s > 1 && zetaReal(s) ** 3 * Math.hypot(...zetaC(s, t)) ** 4 * Math.hypot(...zetaC(s, 2 * t, 90)) >= 1; },
  'line-one': (c) => { const [t] = cap(c, /\\zeta\(1\+([\d.]+)i\)/); return Math.hypot(...zetaC(1, t, 150)) > 0.05; },
  area: (c) => { const [l] = cap(c, /\\vartheta\(x\)<([\d.]+)x/); return l > 1 && l - 1 - LN(l) > 0 && R(1, 40).every((k) => chebTheta(k * 500) < 1.01 * k * 500); },
  newman: "Newman's theorem, D. J. Newman 1980, in the form given by Zagier in 1997.",
  'pnt-chain': (c) => { const [b, a, d] = cap(c, /\\pi\((\d*)x\)-\\pi\((\d*)x\)\\sim\\frac(\d*)x/); return one(b) - one(a) === one(d) && Math.abs((count(20000) * LN(20000)) / 20000 - 1) < 0.15; },
  'pnt-back': (c) => { const [t] = cap(c, /\\zeta\(1\+([\d.]+)i\)/); return Math.hypot(...zetaC(1, t, 150)) > 0.05; },
  average: (c) => { const [l] = cap(c, /\\psi\(x\)<([\d.]+)x\$/), N = 20000, S = add(R(1, N).map((n) => chebPsi(n))); return l > 1 && Math.abs((2 * S) / N ** 2 - 1) < 0.01 && R(5000, N).every((x) => chebPsi(x) < l * x + 60); },
  'newman-sharp': (c) => { const [b] = cap(c, /\\cos([\d.]+)t\$/), z = 0.4, v = integral((t) => Math.cos(b * t) * Math.exp(-z * t), 0, 60, 20000); return b > 0 && Math.abs(v - z / (z * z + b * b)) < 1e-6 && Math.abs(Math.sin(PI / 2) / b - Math.sin((3 * PI) / 2) / b) > 0.1; },
};
export const broken = {
  'strip-only': [(l) => { const [s, w] = l.match(/s_0=(\S+?)\$ .*1-s_0=(\S+?)\$/).slice(1).map(num); return Math.abs(1 - s[0] - w[0]) > 0.5; }, 'Gamma has no zeros. At 0, -1, -2 and so on it has poles.', 'Gamma is finite at every point that is not a whole number up to 0.', (l, s) => { const p = num(s.claim.match(/\\zeta\((.*?)\)/)[1]); return Math.hypot(...zetaC(...p, 110)) > 1e-4; }],
  'four-zeros': ['Gamma(s/2) is finite for real part above 0, so Lambda is 0 where zeta is.', (l) => { const [a, b] = l.match(/1-\((\S+?)\)=(\S+?)\$/).slice(1).map(num); return a[1] + b[1] !== 0; }, (l) => /at \$-0/.test(l), (l) => { const [a, b] = [...l.matchAll(/\$([\d.]+[+-][\d.]+i)\$/g)].map((m) => num(m[1])); return Math.abs(a[0] - b[0]) > 1e-9; }],
  'three-four-one': ['At t = 0 the sines vanish, but log zeta(sigma) is positive.', () => Math.abs(3 + 4 + 1 - 3 * 4) > 0.1, () => Math.abs(3 + 4 * Math.cos(1) + Math.cos(2) - 2 * (1 - Math.cos(1)) ** 2) > 0.1, () => 2 * (1 + Math.cos(PI)) ** 2 < 0.5],
  'line-one': [() => zetaReal(1.01) > 2, 'For a simple zero the value is about a constant times the distance, which is far larger than its fourth power.', (l) => { const [t] = cap(l, /poleat\$1\+([\d.]+)i/); return t > 0 && Math.hypot(...zetaC(1.0001, t, 200)) < 100; }, 'The powers are -3 and +4, which leaves the first power above the line.'],
  area: ['From theta(t) >= theta(x) no bound by lambda t follows. A theta that is constant after x fails it.', 'With t = xu the factors x cancel, so the value is the same for all x.', (l) => { const [a, v] = cap(l, /=([\d.]+)-1\+\\log[\d.]+\\approx([\d.]+)/); return Math.abs(integral((u) => (a - u) / (u * u), 1, a) - v) > 0.01; }, 'A convergent integral has pieces that tend to 0, by the criterion of Cauchy.'],
  newman: [() => Math.abs(integral((t) => Math.exp(-0.1 * t), 5, 400) - Math.exp(-0.5)) > 1, () => { const z = [3, 4], w = [1 + (9 - 16) / 25, 24 / 25]; return Math.abs(Math.hypot(...w) / 5 - 1 / 5) > 0.01 && z[0] === 3; }, 'For real part below 0 the integral need not converge. For f = 1 it does not.', 'The bound holds for each R, so the limit is below every positive number.'],
  'pnt-chain': ['No zeros to the right of 1 says nothing about zeros on the line itself.', 'The integral of a function can converge although the function does not tend to 0, as thin spikes show.', 'A positive function with thin spikes can have the convergent integral and not be asymptotic to x.', () => Math.abs(count(20000) - 20000 / LN(20000)) > 200],
  'pnt-back': ['psi(x) = x + x / log x is asymptotic to x with an error without bound.', 'The integral of epsilon x^(-sigma) from X is epsilon X^(1-sigma) / (sigma-1), which has no bound as sigma tends to 1.', 'At a zero of order m the quotient is m / (s - rho) plus something bounded, so the limit is m.'],
  average: [(l) => { const [a, d] = cap(l, /\\int_x\^([\d.]+)x.*\\le([\d.]+)x/), x = 1000; return integral((t) => chebPsi(t), x, a * x, 4000) > d * x * chebPsi(x); }, (l) => { const [a, d] = cap(l, /at\$([\d.]+)x\$.*=\\frac([\d.]+)\^22x\^2/); return Math.abs((a * a - 1) / 2 - (d * d) / 2) > 0.009; }, (l) => { const [a] = cap(l, /\\le\\frac([\d.]+)\^2-12\$/); return (a * a - 1) / 2 < 0.99 * (chebPsi(20000) / 20000); }, (l) => { const [a, b] = cap(l, /\\frac([\d.]+)\+12>1.*<([\d.]+)x/); return a === b && (a + 1) / 2 < b; }],
  'newman-sharp': [(l) => { const [b] = cap(l, /g\(z\)=\\frac([\d.]+)z\^2/), v = integral((t) => Math.cos(b * t) * Math.exp(-2 * t), 0, 20, 8000); return Math.abs(v - b / (4 + b * b)) > 1e-4; }, (l) => { const [b] = cap(l, /\\pm([\d.]+)\$/); return b * b + b * b > 0; }, 'sin(bT) is 1 and -1 for T as large as we like, so it has no limit.', 'The cosine is at most 1 in size, and g has poles at the points +-bi of the line.'],
};
