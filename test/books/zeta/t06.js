import { G, R, add, bare, cap, chebPsi, count, integral, lgam, mu, prime, zetaC, zetaReal } from './lib.js';
const LN = Math.log, PI = Math.PI, one = (x) => (x === undefined || x === '' ? 1 : Number(x)), sure = (x, s = 'a number in the question is wrong') => { if (!x) throw new Error(s); return true; };
/** The real function on the line, worked out here. */
const Z = (t) => { const g = lgam(0.25, t / 2), h = g[1] - (t / 2) * LN(PI), z = zetaC(0.5, t, t > 80 ? 280 : 110); return z[0] * Math.cos(h) - z[1] * Math.sin(h); };
let kept; const zeros = () => kept ?? (kept = (() => { const out = []; let was = Z(9), at = 9; for (let t = 9.05; t < 283; t += 0.05) { const v = Z(t); if (v * was < 0) { let a = at, b = t; for (let i = 0; i < 25; i++) { const m = (a + b) / 2; if (Z(m) * was < 0) b = m; else a = m; } out.push((a + b) / 2); } was = v; at = t; } return out; })());
const below = (T) => zeros().filter((z) => z <= T).length, ten = '(?:([\\d.]+)\\\\cdot)?10\\^(\\d+)', power = (s, re) => { const m = bare(s).match(re); sure(m, `${re} is not in ${bare(s)}`); return one(m[1]) * 10 ** Number(m[2]); };
const li = (x) => 1.0451637801174927 + integral((u) => Math.exp(u) / u, LN(2), LN(x), 20000), sigma = (n) => add(R(1, n).filter((d) => n % d === 0)), rob = (n) => sigma(n) / n / LN(LN(n));
const cell = (q, i) => q.show.table.rows[i].slice(1).map(Number);

export default {
  'what-it-says': [
    (q) => { const m = bare(q.ask).match(/belongsto\$s=([\d.]+)([+-][\d.]+)i\$/), b = Number(m[1]), g = Number(m[2]); /* check 1/2 + i(x + iy) = b + ig */ const x = g, y = 0.5 - b; sure(Math.abs(0.5 - y - b) < 1e-12); return [x, y]; },
    undefined,
    (q) => { const b = cell(q, 0), a = cell(q, 2); return add(b.flatMap((x, i) => [x, x, 1 - x, 1 - x].map((y) => a[i] * (y - 0.5) ** 2))); },
  ],
  'error-band': [
    (q) => { const x = power(q.ask, new RegExp(`at\\$x=${ten}\\$`)); return (x ** 0.5 * LN(x)) / PI / 8; },
    (q) => { if (/push/.test(q.ask)) { const y = power(q.ask, new RegExp(`when\\$\\\\sqrtx=${ten}\\$`)); return y / LN(y * y); } const x = power(q.ask, new RegExp(`At\\$x=${ten}\\$`)); return -LN((x ** 0.5 * LN(x)) / PI / 8 / li(x)) / LN(10); },
  ],
  'mobius-walk': [
    (q) => { const [a, m, b] = cap(q.ask, /^\$M\((\d+)\)=(-?\d+)\$.*Find\$M\((\d+)\)\$/), M = (n) => add(R(1, n).map(mu)); sure(M(a) === m); return M(b); },
    (q) => { const [c, e, a] = cap(q.ask, /c=([\d.]+)\$,\$\\varepsilon=([\d.]+)\$and\$T=x\^([\d.]+)\$/); const X = 1e6, T = X ** a; return Math.max(LN(X * X * T ** (e - 1)), LN(X ** c * T ** e)) / LN(X); },
  ],
  'other-forms': [
    (q) => rob(cap(q.ask, /n=(\d+)\$\.$|n=(\d+)\$/).find((x) => typeof x === 'number')),
    undefined,
    (q) => { const [b, g, k] = cap(q.ask, /\\rho=([\d.]+)\+([\d.]+)i\$.*\^n>(\d+)\$/), size = (n) => (n / 2) * (LN((b - 1) ** 2 + g * g) - LN(b * b + g * g)); let lo = 0, hi = 1e9; while (hi - lo > 1) { const m = Math.floor((lo + hi) / 2); if (size(m) > LN(k)) hi = m; else lo = m; } return hi; },
  ],
  consequences: [
    (q) => { const n = cap(q.ask, /and\$n=(\d+)\$\?/)[0]; return ((4 / PI) * n * 2 * LN(n)) / ((n + 1) ** 2 - n ** 2 > 0 ? 2 * n + 1 : NaN); },
  ],
  'sign-changes': [
    (q) => { const rows = q.show.table.rows, P = [...rows.map((x) => [x[0], x[1]]), ...rows.map((x) => [x[2], x[3]])].filter((x) => x[0] !== '').map(([t, z]) => [Number(t), Number(z.replaceAll('$', ''))]); P.forEach(([t, z], i) => { sure(Math.abs(Z(t) - z) < 0.006, `Z(${t})`); if (i) sure(t > P[i - 1][0]); }); let c = 0; for (let i = 1; i < P.length; i++) if (Math.sign(P[i][1]) !== Math.sign(P[i - 1][1])) c++; return sure(c <= below(P.at(-1)[0]) - below(P[0][0])) && c; },
    (q) => { if (/Siegel/.test(q.ask)) { const T = power(q.ask, new RegExp(`at\\$t=${ten}\\$`)); let lo = 0, hi = 1e9; while (hi - lo > 1) { const m = Math.floor((lo + hi) / 2); if (m * m * 2 * PI <= T) lo = m; else hi = m; } return lo; } const x = power(q.ask, new RegExp(`for\\$x=${ten}\\$`)); return 4.92 * x ** 0.5 * LN(x) ** -0.5; },
    (q) => { const [T, k, S] = cap(q.ask, /T=([\d.]+)\$acomputerfound(\d+)changes.*S\(T\)\\approx(-?[\d.]+)\$/), u = T / 2 / PI; const N = Math.round(u * LN(u) - u + 7 / 8 + S); return sure(N === below(T)) && N - k; },
  ],
  'false-proofs': [
    (q) => { const [c, n] = cap(q.ask, /\$1-(\d+)\\cdot(\d+)\^-s\$/), a = LN(c) / LN(n), d = (2 * PI) / LN(n); for (const j of [0, 1, 2]) sure(Math.hypot(1 - c * n ** -a * Math.cos(j * d * LN(n)), c * n ** -a * Math.sin(j * d * LN(n))) < 1e-9); return [a, d]; },
    (q) => { const [a, b, n, T] = cap(q.ask, /\\zeta\(s-([\d.]+)\)\\zeta\(s\+[\d.]+\)\\zeta\(s-([\d.]+)\).*All(\d+)zeros.*\\gamma\\le([\d.]+)\$/); sure(below(T) === n); const P = [a, -a, b, -b].map((d) => 0.5 + d); return [n * P.filter((x) => x > 0.5).length, Math.max(...P)]; },
  ],
  'formal-statement': [
    undefined,
    (q) => { const [s] = [q.ask.match(/is \$(.*?)\$ false\?/)[1].replace(/[{}]/g, '')], N = cap(q.ask, /from\$0\$to\$(\d+)\$/)[0]; return R(0, N).filter((n) => !rule(s, n)).length; },
  ],
};
/** Reads sums, differences that stop at 0, products and squares, and says whether the two sides agree at n. */
function rule(s, n) {
  const side = (t) => { let i = 0; const atom = () => { let v; if (t[i] === '(') { i++; v = sums(); i++; } else if (t[i] === 'n') { i++; v = n; } else { let d = ''; while (/\d/.test(t[i] ?? '')) d += t[i++]; v = Number(d); } if (t[i] === '^') { v **= Number(t[i + 1]); i += 2; } return v; }, prod = () => { let v = atom(); while (i < t.length && /[(n\d]/.test(t[i])) v *= atom(); return v; }, sums = () => { let v = prod(); while (t[i] === '+' || t[i] === '-') { const o = t[i++], w = prod(); v = o === '+' ? v + w : Math.max(0, v - w); } return v; }; return sums(); };
  const [a, b] = s.replace(/\s/g, '').split('='); return side(a) === side(b);
}
/** Pretend functions: lists of zeros [beta, gamma, order] with both mirrors. To say the same is to agree with "all on the line" for each. */
const four = (b, g, m = 1) => [[b, g, m], [b, -g, m], [1 - b, g, m], [1 - b, -g, m]], line = R(1, 1200).flatMap((k) => [[0.5, 10 * k + 0.1, 1], [0.5, -10 * k - 0.1, 1]]);
const WORLDS = [line, line.slice(0, 2), line.map(([b, g], i) => [b, g, i ? 1 : 2]), [...line, ...four(0.505, 33)], [...line, ...four(0.6, 1e14)], [...line, ...four(0.7, 55.5)], [...line, ...four(0.995, 1e13)], [...line, [0.7, 0, 1], [0.3, 0, 1]], four(0.8, 20)];
const same = (f) => WORLDS.every((w) => f(w) === w.every(([b]) => b === 0.5));
export const says = {
  'what-it-says': (s) => {
    const t = bare(s); let m; const every = (f) => same((w) => w.every(f));
    if ((m = t.match(/^\$F\(s\)\\ne0\$forall\$s\$with\$\\sigma([<>])(\\frac12|[\d.]+)\$/))) { const a = m[2] === '\\frac12' ? 0.5 : Number(m[2]); return every(([b]) => !(m[1] === '>' ? b > a : b < a)); }
    if (/^\$F\\left\(\\frac12\+iz/.test(t)) return every(([b]) => 0.5 - b === 0); if (/^\$F\(iz\)=0/.test(t)) return every(([b]) => b === 0);
    if ((m = t.match(/morethan(\d+)zeros/))) return same((w) => w.filter(([b]) => b === 0.5).length > Number(m[1])); if (/infinitelymanyzeros/.test(t)) return same((w) => w.filter(([b]) => b === 0.5).length > 2000);
    if (/aresimple/.test(t)) return every(([, , k]) => k === 1); if (/1-\\bar\\rho=\\rho/.test(t)) return every(([b]) => 1 - b === b); if (/1-\\bar\\rho\$isazero/.test(t)) return same((w) => w.slice(-12).every(([b, g]) => w.some((x) => Math.abs(x[0] - 1 + b) < 1e-12 && x[1] === g)));
    if (/\|\\rho\|=\|1-\\rho\|/.test(t)) return every(([b, g]) => Math.abs(b * b - (1 - b) ** 2) < 1e-15 && g === g); if (/\\le1\$foreveryzero/.test(t)) return every(([b]) => (b - 1) ** 2 <= b * b); if (/\\rho\(1-\\rho\)\$isreal/.test(t)) return every(([b, g]) => Math.abs(g * (1 - 2 * b)) < 1e-15);
    if ((m = t.match(/\|\\gamma\|\\le(\d+)\$/))) return every(([b, g]) => Math.abs(g) > Number(m[1]) || b === 0.5); throw new Error(s);
  },
  'other-forms': (s) => { const n = cap(s, /n=(\d+)\$/)[0]; return rob(n) >= Math.exp(G); },
  consequences: (s) => {
    const t = bare(s); let m;
    if ((m = t.match(/primebetween\$x\$and\$x\+x\^([\d.]+)\$/))) return Number(m[1]) > 0.5; if ((m = t.match(/\\pi\(x\)=.*O\(x\^([\d.]+)\)/))) return Number(m[1]) > 0.5; if ((m = t.match(/M\(x\)=O\(x\^([\d.]+)\)/))) return Number(m[1]) > 0.5;
    if (/\|M\(x\)\|\\le/.test(t)) return false; if (/\\zeta\\left\(\\frac12\+it/.test(t)) return Number(t.match(/t\^([\d.]+)\$/)[1]) > 0; if (/twinprimes|sumoftwoprimes|n\^2|aresimple/.test(t)) return false; if (/\\le\\sqrtx\\logx/.test(t)) return true; throw new Error(s);
  },
  'formal-statement': (s) => {
    const t = bare(s).replace(/\\(?=\\)/g, ''), trivial = R(1, 60).map((k) => [-2 * k, 0, 1]), half = (b) => b === 0.5, all = (f) => WORLDS.filter((w) => !w.some((x) => x[1] === 0)).every((w) => f([...w, ...trivial]) === w.every(([b]) => half(b))); let m;
    if (/^\$\\exists/.test(t)) return all((w) => w.some(([b]) => half(b))); if (/Res=\\tfrac12\\*\s*Rightarrow\\*\s*\\?zeta\(s\)=0/.test(t.replace(/operatorname/g, ''))) return false;
    const u = t.replace(/\\operatorname|\\/g, '');
    if ((m = u.match(/notin(-\d+),/))) { const k = Number(m[1]); return all((w) => w.every(([b]) => (b < 0 && b <= k) || half(b))); }
    if (/^\$foralls:Res>tfrac12Rightarrow/.test(u.replace(/\s/g, ''))) return all((w) => w.every(([b]) => !(b > 0.5))); if (/^\$foralls:Resgetfrac12Rightarrow/.test(u)) return all((w) => w.every(([b]) => !(b >= 0.5)));
    const H = u.match(/Ims\|le(\d+)/), inside = /0<Res<1/.test(u), lo = u.match(/wedgeRes>(-[\d.]+)/), ab = u.match(/\|Res\|<([\d.]+)/); sure(/^\$foralls:zeta\(s\)=0/.test(u) && /RightarrowRes=tfrac12\$$/.test(u), u);
    return all((w) => w.every(([b, g]) => (inside && !(b > 0 && b < 1)) || (H && Math.abs(g) > Number(H[1])) || (lo && !(b > Number(lo[1]))) || (ab && !(Math.abs(b) < Number(ab[1]))) || half(b)));
  },
};
export const claims = {
  'psi-to-pi': 'Partial summation, as in Montgomery and Vaughan, Multiplicative Number Theory I, theorem 13.1.',
  'not-better': (c) => cap(c, /O\(x\^([\d.]+)\)/)[0] < 0.5 && zeros().length > 100,
  'walk-to-zeros': (c) => { const [a, l, h] = cap(c, /O\(x\^([\d.]+)\)\$.*have\$([\d.]+)\\le\\beta\\le([\d.]+)\$/); return a === h && Math.abs(l + h - 1) < 1e-9; },
  'zeros-to-walk': 'Littlewood 1912; Titchmarsh, The Theory of the Riemann Zeta-function, theorem 14.25, in the form with a general right edge.',
  'li-one-way': (c) => { const [n] = cap(c, /\\right\)\^(\d+)\\right\)/); return add(zeros().map((g) => 2 - 2 * Math.cos(n * 2 * Math.atan2(0.5, g)))) >= 0; },
  'sign-zero': (c) => { const [a, b] = cap(c, /\$([\d.]+)<\\gamma<([\d.]+)\$/); return zeros().some((z) => z > a && z < b); },
  turing: (c, lines) => { const [T] = cap(c, /\\gamma\\le([\d.]+)\$/), [k] = cap(lines[0], /=(\d+)\$/), u = T / 2 / PI, smooth = u * LN(u) - u + 7 / 8; /* S(T) by following the angle of zeta in from the right */ let was = 0, turn = 0; for (let s = 6; s >= 0.5 - 1e-9; s -= 0.005) { const w = zetaC(s, T, 280), h = Math.atan2(w[1], w[0]); let d = h - was; d -= 2 * PI * Math.round(d / 2 / PI); turn += d; was = h; } return below(T) === k && Math.abs(smooth + turn / PI - k) < 0.03; },
  control: (c) => { const [a, a2, b, g] = cap(c, /\\zeta\(s-([\d.]+)\)\\zeta\(s\+([\d.]+)\)\$.*near\$([\d.]+)\+([\d.]+)i\$/); return a === a2 && Math.abs(b - a - 0.5) < 1e-9 && zeros().some((z) => Math.abs(z - g) < 0.006); },
  'one-sided': (c) => { const [a, b] = cap(c, /Ax\^([\d.]+)\$.*\\sigma>([\d.]+)\$/); return a === b && a > 0 && R(1, 19).every((k) => zetaReal(k / 20) < 0); },
  'li-growth': (c) => { const [b, g, K] = cap(c, /\\rho=([\d.]+)\+([\d.]+)i\$.*below\$-(\d+)\$/), d = b * b + g * g, x = 1 - b / d, y = g / d, L = Math.log1p((1 - 2 * b) / d) / 2, f = Math.atan2(y, x), from = Math.ceil(LN(3 * K + 3) / L); return R(from, from + Math.ceil((4 * PI) / f)).some((n) => 1 - Math.exp(n * L) * Math.cos(n * f) < -K); },
  thin: (c) => { const [q, k] = cap(c, /n=(\d+)j\^(\d)\$/), off = (X) => R(1, 1000).filter((j) => q * j ** k <= X).length; return q > 0 && k > 1 && off(1e6) / 1e6 < 0.01 && off(q * 100 ** k) === 100; },
  quantifiers: (c) => { const [a, k, k2] = cap(c, /with\$(\d+)\\log\^(\d)x\\leCx\^\\varepsilon\$(.*)$/), top = (e) => a * (k / e / Math.E) ** k; /* the largest value, at log x = k/e */ return /nosingle/.test(k2) && a > 0 && k > 0 && top(1e-3) > 100 * top(0.1) && R(1, 400).every((u) => a * u ** k <= top(0.1) * Math.exp(0.1 * u) * (1 + 1e-9)); },
};
const pairOf = (l) => cap(l, /Z\(([\d.]+)\).*Z\(([\d.]+)\)/);
export const broken = {
  'psi-to-pi': [() => chebPsi(20000) - add(R(2, 20000).filter(prime).map((p) => LN(p))) > 10 * LN(20000), () => Math.abs(count(20000) - add(R(2, 20000).filter(prime).map((p) => LN(p))) / LN(20000)) > 50, () => integral((t) => LN(t) ** -2, 2, 1e5, 40000) > 100, 'log^2 x divided by log x is log x, not 1/log x.'],
  'not-better': ['For sigma below the exponent the power is above -1, and the integral has no reason to converge.', (l) => { const [p, q] = pairOf(l); return Z(p) * Z(q) < 0; }, (l) => cap(l, /above\$([\d.]+)\$/)[0] < 0.5],
  'walk-to-zeros': ['For M = 1 on [1,2) only, the two sides differ: n^(-s) = s times the integral of x^(-s-1).', 'At sigma just above 0 the power is above -1 for this exponent, so the bound gives nothing.', 'One over zeta has a pole at a zero of zeta.', (l) => cap(l, /\\beta<([\d.]+)\$/)[0] > 0.5],
  'zeros-to-walk': ['Perron with zeta(s) x^s/s counts the whole numbers up to x, which is not M(x).', () => Math.abs(1 / zetaReal(1.0001)) < 2e-4, 'x^2 T^(e-1) with T = x^2 is x^(2e), which grows slower than x^2.', 'The bound for 1/zeta was given for positive delta and epsilon only.'],
  'li-one-way': [() => { const g = 14; return Math.hypot(0.5 - 1 - 0.5, g + g) > 1; }, () => Math.abs(Math.hypot(-0.5, 14) - Math.hypot(0.5, 14)) < 1e-12, (l) => { const [n] = cap(l, /2\\cdot(\d+)\\cos/); return Math.abs(Math.cos(n * 0.3) - n * Math.cos(0.3)) > 0.01; }, '2 - 2 cos u is never below 0.'],
  'sign-zero': ['Real coefficients give only F(conjugate s) = conjugate F(s), which links s with another point.', () => Math.abs(zetaC(0.5, 20)[1]) > 0.5, (l) => { const [a, b] = cap(l, /\$([\d.]+)<t<([\d.]+)\$/); return zeros().some((z) => z > a && z < b); }, () => zetaReal(14.13) > 1],
  turing: ['The argument principle counts all zeros inside exactly, wherever they are.', (l) => { const [m] = cap(l, /atleast(\d+)zeros/); return m > 0 && m % 2 === 0; }, 'The count of the first line covers the whole strip, so it includes zeros off the line.'],
  control: [(l) => { /* the first factor goes to its value at 1-s-a, which by the mirror is its value at s+a */ const [a] = cap(l, /\\Lambda\(s-([\d.]+)\)/), s = 9, f = (x) => zetaReal(x) * PI ** (-x / 2) * Math.exp(lgam(x / 2)[0]); return Math.abs(f(s - a) / f(s + a) - 1) > 1e-3; }, (l) => cap(l, /\\sigma>([\d.]+)\$/)[0] < 1, (l) => { const [b, g] = cap(l, /\$s=([\d.]+)\+([\d.]+)i\$/), a = 0.5 - b; return Math.hypot(...zetaC(b - a, g, 120)) > 1e-3; }, 'G is another function. Its zeros come from zeros of zeta on the line.'],
  'one-sided': ['An upper bound for psi - x gives no lower bound.', 'That zeta has no zeros there is the claim itself.', 'For f(x) = x^b cos(g log x) the first singular point is b + ig, not real.', () => zeros().length > 0],
  'li-growth': [(l) => { const [a, g, b, h] = cap(l, /\\frac([\d.]+)\^2\+([\d.]+)\^2([\d.]+)\^2\+([\d.]+)\^2\$/); return g === h && a < b; }, 'The real part of rho is not 1/2, so |w| is not 1, and its powers do not stay at 1.', 'The angles n phi go round the circle again and again, because phi is not a whole number of turns.', 'With |w|^n above 1 and a cosine near 1 the difference is negative.'],
  thin: ['A share is at most 1, and X^(1/k) is not.', (l, s) => cap(s.claim, /n=(\d+)j/)[0] >= 1, 'The numbers c, c 2^k, c 3^k and so on are all different, so there are infinitely many.', 'All but finitely many zeros on the line would leave a last exception, and there is none here.'],
  quantifiers: ['The logarithm of the quotient is k log log x - e log x plus a constant, which tends to minus infinity.', (l, s) => { const [a, k] = cap(s.claim, /with\$(\d+)\\log\^(\d)x/); return Math.abs(a * (k / 0.5 / Math.E) ** k - a * (k / 0.1 / Math.E) ** k) > 1; }, 'x^e = exp(e log x) tends to exp(0) = 1.', 'log x passes every bound.'],
};