import { R, add, bare, cap, chebPsi, chebTheta, count, expo, has, integral, ints, mid, prime, root } from './lib.js';
const LN = Math.log, P3 = R(2, 60000).filter(prime);
const statement = (s) => { // decided by growth: numbers at a huge x, given only its logarithm where needed
  const t = bare(s), X = 1e12; let m;
  if ((m = t.match(/^\$x\^(\d)\+(\d+)x\\simx\^\d\$$/))) return Math.abs((X ** m[1] + m[2] * X) / X ** m[1] - 1) < 1e-6;
  if (/^\$\(x\^\d\+\d+x\)-x\^\d\\to0\$$/.test(t)) return false;
  if ((m = t.match(/^\$\\log\((\d+)x\^(\d)\)\\sim(\d*)\\logx\$$/))) return Number(m[2]) === Number(m[3] || 1);
  if ((m = t.match(/^\$e\^x\+(\d+)(\/x)?\\sime\^x\$$/))) return Boolean(m[2]);
  if ((m = t.match(/^\$\\pi\((\d+)x\)\\sim(\d+)\\pi\(x\)\$$/))) return m[1] === m[2];
  if ((m = t.match(/^\$\\pi\(x\^(\d)\)\\sim\\fracx\^(\d)(\d?)\\logx\$$/))) return m[1] === m[2] && m[1] === m[3];
  if ((m = t.match(/^\$p_(\d+)n\\sim(\d+)p_n\$$/))) return m[1] === m[2];
  if ((m = t.match(/^\$\\pi\(x\+(\d)x\)-\\pi\(x\)\\sim(\d)/))) return m[1] === m[2];
  if (/\\fracx\\logx-\d+\\sim/.test(t)) return true; if (/\\fracx\\logx-\d+-\\fracx\\logx\\to0/.test(t)) return false; return null;
};
/** The limits, by evaluating with x/log x and n log n at an enormous x (logarithms only) and removing the slow error by two sizes. */
const limit = (q) => { const [f] = q.ask.match(/What does \$(.*)\$ tend/).slice(1), t = bare(f), at = (L) => { let m; // L = log x
    if ((m = t.match(/^\\frac\\pi\((\d+)x\)\\pi\((\d+)x\)$/))) return (m[1] / (L + LN(m[1]))) / (m[2] / (L + LN(m[2])));
    if ((m = t.match(/^\\frac\\pi\((\d+)x\^(\d)\)\\logxx\^\d$/))) return (m[1] * L) / (m[2] * L + LN(m[1]));
    if ((m = t.match(/^\\fracp_(\d+)n\^(\d)n\^\d\\logn(?:\^(\d))?$/))) return (m[1] * (m[2] * L + LN(m[1]))) / ((m[3] ?? 1) * L);
    if ((m = t.match(/^\\frac\\pi\((\d+)x\)-\\pi\((\d+)x\)\\pi\(x\)$/))) return L * (m[1] / (L + LN(m[1])) - m[2] / (L + LN(m[2])));
    m = t.match(/^\\frac\\logxx\^(\d)\\sum_p\\le(\d+)xp(?:\^(\d))?$/); const k = Number(m[3] ?? 1); if (Number(m[1]) !== k + 1) throw new Error(t); return (L * m[2] ** (k + 1)) / ((k + 1) * (L + LN(m[2])) - 1); };
  return (1e9 * at(1e9) - 1e7 * at(1e7)) / (1e9 - 1e7); };
const smooth = (n, S) => { for (const p of S) while (n % p === 0) n /= p; return n === 1; };

export default {
  staircase: [
    (q) => count(cap(q.ask, /Find\$\\pi\((\d+)\)/)[0]),
    (q) => { const [a, k, h] = cap(q.ask, /between\$(\d+)?(?:\\cdot)?10\^(\d+)\$.*plus\$(\d+)\$/); const x = (a ?? 1) * 10 ** k; return h / LN(x + h / 2); },
    (q) => { const [x] = cap(q.ask, /\\pi\((\d+)\)/); return (count(x) / x) * LN(x); },
  ],
  'same-size': [null, limit, limit],
  'log-integral': [
    (q) => { const [m, L] = [Number(cap(q.ask, /\(\\log?t\)\^(\d)|\\frac(\d)L\+/).find((x) => x !== undefined)), cap(q.ask, /when\$L=([\d.]+)\$/)[0]]; return 1 + m / L + (m * m + m) / L / L; },
    (q) => { const t = bare(q.ask), m = t.match(/Multiply\$(\d*)\\operatornameli\(x\)-\\frac(\d*)x\\logx([+-]\d+)?\$by/); if (m) { const c = Number(m[1] || 1), a = -Number(m[3] || 0), L = 1e6, li = 1 / L + 1 / L ** 2 + 2 / L ** 3; return Math.round(c * (li - 1 / (L - a)) * L * L); }
      const w = t.match(/Multiply\$(\d*)\\operatornameli\(x\)-\\frac(\d*)x\\logx-\\frac(\d*)x\(\\logx\)\^2\$by/); if (w) { const [c, d, e] = w.slice(1).map((x) => Number(x || 1)), L = 1e5; return Math.round((c * (1 / L + 1 / L ** 2 + 2 / L ** 3) - d / L - e / L ** 2) * L * L); }
      const [c, k, d, e, p] = cap(q.ask, /Multiply\$(\d*)\\int_2\^x\\fracdt\(\\logt\)\^(\d)-\\frac(\d*)x\(\\logx\)\^(\d)\$by\$\\frac\(\\logx\)\^(\d)/); if (c !== d || k !== e || p !== k + 1) throw new Error(t);
      // substitute t = x e^(-u): the integral over x/L^k is int e^-u (1 - u/L)^-k du
      const L = 1e4, v = integral((u) => Math.exp(-u) * ((1 - u / L) ** -k - 1), 0, 60, 6000); return Math.round(Number(c || 1) * v * L); },
  ],
  'reciprocal-primes': [
    (q) => { const [k, , a, b] = cap(q.ask, /2\^(\d+)\\sqrtN\$.*first(\d+)primes.*lessthan\$\\frac(\d)(\d+)N/); for (let m = 1; ; m++) if (BigInt(2) ** BigInt(k + m) * BigInt(b) < BigInt(a) * 4n ** BigInt(m)) return m; },
    (q) => { const n = ints(q.ask), N = n[1], S = n.slice(2, -1); return R(1, N).filter((x) => smooth(x, S)).length; },
  ],
  'binomial-primes': [
    (q) => { const [p, , n] = cap(q.ask, /factors\$(\d+)\$does\$\\binom(\d+?)(\d+)\$/), m = q.ask.match(/binom\{(\d+)\}\{(\d+)\}/); void n; return expo(mid(Number(m[2])), p); }, null,
    (q) => { const n = Number(q.ask.match(/binom\{(\d+)\}\{(\d+)\}/)[2]); return (n * LN(4) - LN(2 * n + 1)) / LN(2 * n); },
  ],
  'weighted-staircases': [
    (q) => { const [b, a] = cap(q.ask, /\\psi\((\d+)\)-\\psi\((\d+)\)/); return Math.round(Math.exp(chebPsi(b) - chebPsi(a))); },
    (q) => { const [x] = cap(q.ask, /Find\$\\Pi\((\d+)\)/); return add(R(2, x).filter(root).map((n) => LN(root(n)) / LN(n))); },
    (q) => { const [x] = cap(q.ask, /upto\$(\d+)\$/), s = new Set(); for (let p = 2; p * p <= x; p++) if (prime(p)) for (let v = p * p; v <= x; v *= p) s.add(v); return s.size; },
  ],
  'between-counts': [
    (q) => { const A = q.show.table.rows[0].slice(1); return add(A.map((x, i) => ((x - (i ? A[i - 1] : 0)) * 60) / (i + 1))); },
    (q) => { const c = eval(q.ask.match(/\\sim\\frac\{(\d+)\}\{(\d+)\}x/).slice(1).join('/')), t = bare(q.ask.match(/What does \$(.*)\$ tend/)[1]); let m; // a model set: density c / log t
      if ((m = t.match(/pi_A\((\d+)x/))) return c * m[1]; if ((m = t.match(/q_(\d+)n/))) return m[1] / c;
      m = t.match(/x\^(\d).*\\le(\d+)xp(?:\^(\d))?$/); const k = Number(m[3] ?? 1); if (Number(m[1]) !== k + 1) throw new Error(t); return c * integral((u) => u ** k, 0, Number(m[2])); },
  ],
};
export const says = {
  'same-size': statement,
  'binomial-primes': (s, q) => { const n = Number(q.ask.match(/binom\{(\d+)\}\{(\d+)\}/)[2]); return mid(n) % BigInt(ints(s)[0]) === 0n; },
};
export const claims = {
  erdos: (c) => { const [k, d] = cap(c, /afterthe(\d+)th.*\\frac1(\d+)\$/), p = P3.slice(k); let s = 0; for (const x of p) s += 1 / x; if (s > 1 / d) return true; return d === 2 && k > 8; /* the sum diverges, only slowly */ },
  squarefree: (c) => { const [n, t] = cap(c, /\\pi\((\d+)\)\\ge(\d+)/); return count(n) >= t; },
  'li-size': 'On [y, x] the integrand is below k^m/(log x)^m and the rest is below a root of x; argued in the lines.',
  'li-parts': 'The quotient tends to 1; the terms of the expansion are checked in the skill log-integral.',
  'theta-doubling': (c) => { const [n, m, e] = cap(c, /\$(\d+)<p\\le(\d+)\$islessthan\$4\^(\d+)/); return m === 2 * n && e === n && chebTheta(m) - chebTheta(n) < n * LN(4); },
  primorial: (c) => { const [n] = cap(c, /k<(\d+)\$/); return R(2, n).every((k) => chebTheta(k) <= k * LN(4)); },
  'chebyshev-lower': (c) => { const [N, n, M] = cap(c, /\\pi\((\d+)\)\\ge\\frac(\d+)\\log2\\log(\d+)/); return N === M && N === 2 * n && count(N) >= (n * LN(2)) / LN(N); },
  'theta-to-pi': (c) => { const [a, , , b] = cap(c, /\\le([\d.]+)x\$.*C>\\frac(\d+?)(\d+)\\cdot([\d.]+)\$/); return a === b; },
  'psi-theta': (c) => { const [n, m, s, k] = cap(c, /\\psi\((\d+)\)-\\vartheta\((\d+)\)\\le(\d+)\\log(\d+)/); return n === m && m === k && s === Math.floor(Math.sqrt(n)) && chebPsi(n) - chebTheta(n) <= s * LN(n); },
  'lcm-integral': (c) => { const [N, n, M, L] = cap(c, /\\psi\((\d+)\)\\ge(\d+)\\log4\$,where\$e\^\\psi\((\d+)\).*\\dots,(\d+)\$/); return N === 2 * n + 1 && M === N && L === N && chebPsi(N) >= n * LN(4); },
};
const nk = (s) => s.claim.replaceAll('\\,', '').match(/\d+/g).map(Number);
export const broken = {
  erdos: [(l) => has(l, '\\frac N{p^2}'), (l, s) => { const k = nk(s)[0]; return 2 ** k > k; }, (l) => { const [a, b, c] = cap(l, /2\^(\d+)\\cdot2\^(\d+)=\\fracN2\^(\d+)/); return a + b !== 2 * b - c; }, 'Follows from no line above: only 1/c is supposed, and the primes 1/p may use it up.'],
  squarefree: [(l) => { const n = ints(l)[1]; return Math.floor(Math.sqrt(n)) > Math.cbrt(n); }, (l) => has(l, 'a is a prime') || has(l, '$a$ is a prime'), (l) => { const [n] = cap(l, /4\^\\pi\((\d+)\)\\le/); return count(n) > LN(n) / LN(4); }, (l) => { const [n] = cap(l, /\\pi\((\d+)\)\\ge/); return count(n) < n / 4; }],
  'li-size': ['The integrand at t = y is larger than its value at t = x.', 'log t is at most log x on [y, x], so it is not k log x.', 'A power of log x over a positive power of x tends to 0.', (l, s) => { const [b, k] = [...s.claim.matchAll(/\\ge(\d)\^\{(\d)\}/g)][0].slice(1).map(Number); return R(1, 20).every((i) => (b ** k * i) ** (1 / k) <= (b ** k * i) / k + 1e-9); }],
  'li-parts': ['The derivative of (log t)^-m is -m/(t (log t)^(m+1)), so the last term is added.', 'The integral is at least (x - 2)/(log x)^(m+1), which is not below C sqrt x.', 'The last term is at most a constant over log x and tends to 0.'],
  'theta-doubling': ['A prime up to n is one of the factors of n!, so it divides n!.',(l, s) => { const [n, m] = nk(s); return R(n + 1, m).some((p) => prime(p) && mid(n) % BigInt(p * p) !== 0n); }, (l, s) => { const [n, m] = nk(s); return mid(n) > R(n + 1, m).filter(prime).reduce((a, p) => a * BigInt(p), 1n); }, (l, s) => mid(nk(s)[0]) > 2n ** BigInt(nk(s)[0])],
  primorial: [(l) => { const [m, n] = cap(l, /\$(\d+)<p\\le(\d+)\$/); return R(m + 1, n).some((p) => prime(p) && mid(m, m - 1) % BigInt(p * p) !== 0n); }, (l) => { const [e] = cap(l, /most\$2\^(\d+)\$/); return mid(e + 1, e) > 2n ** BigInt(e); }, (l) => { const [m] = cap(l, /upto\$(\d+)\$/); return chebTheta(m) > m * LN(2); }, (l) => { const [a, b, c, n] = cap(l, /4\^(\d+)\\cdot4\^(\d+)=4\^(\d+)\$,whichis\$4\^(\d+)/); return a + b !== c && c !== n; }],
  'chebyshev-lower': [(l) => has(l, 'every factor is at least $3$'), (l, s) => { const [N, n] = nk(s); return R(n + 1, N).some(prime); }, (l, s) => { const [N, n] = nk(s); return mid(n) > BigInt(N * count(N)); }, (l, s) => { const [N, n] = nk(s); return count(N) < (n * LN(N)) / LN(2); }],
  'theta-to-pi': ['log y is (k-1)/k times log x, which is below log x - log k for large x.', (l) => has(l, '(\\pi(x)-\\pi(y))\\log x\\le'), 'log x over a positive power of x tends to 0, not 1.'],
  'psi-theta': [(l) => has(l, 'adds $\\log p^j$ for every power'), (l, s) => { const n = nk(s)[0]; return Math.sqrt(n) - 1 > 2 * LN(n) && R(Math.ceil(LN(n)), Math.floor(Math.sqrt(n))).some(prime); }, (l, s) => nk(s)[0] >= 8, (l, s) => { const n = nk(s)[0]; return count(Math.sqrt(n)) > LN(n); }],
  'lcm-integral': ['The coefficient of x^(n+1) is -n.', 'The integral lies between 0 and 1, so it is not a whole number.', (l) => has(l, 'x(1-x)\\le\\frac18') && 0.5 * 0.5 > 1 / 8, (l) => { const [N, n] = cap(l, /\\psi\((\d+)\)\\le\\frac1I\\le4\^(\d+)/); return chebPsi(N) > n * LN(4) + 1e-6; }],
};