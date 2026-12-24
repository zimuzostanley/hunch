import { G, Lam, R, add, agree, bare, bern, cap, gam, has, integral, lgam, prime, zetaC, zetaReal } from './lib.js';
const LN = Math.log, PI = Math.PI, one = (x) => (x === undefined || x === '' ? 1 : x === '-' ? -1 : Number(x)), th = (t, f = () => 1) => add(R(-300, 300).map((n) => f(n) * Math.exp(-PI * n * n * t)));
/** zeta on the real line far to the left, for the orders of zeros. */
const Z = (s) => (s > -3 ? zetaReal(s) : 2 ** s * PI ** (s - 1) * Math.sin((PI * s) / 2) * gam(1 - s) * zetaReal(1 - s));
const FN = [['\\Gamma(s)', (s) => gam(s)], ['\\Gamma\\left(\\fracs2\\right)', (s) => gam(s / 2)], ['\\Gamma(1-s)', (s) => gam(1 - s)], ['\\zeta(s)', Z], ['\\zeta(s+1)', (s) => Z(s + 1)], ['\\zeta(s-1)', (s) => Z(s - 1)], ['\\zeta(1-s)', (s) => Z(1 - s)], ['\\zeta(2s)', (s) => Z(2 * s)], ['\\sin\\frac\\pis2', (s) => Math.sin((PI * s) / 2)], ['\\sin\\pis', (s) => Math.sin(PI * s)], ['\\cos\\frac\\pis2', (s) => Math.cos((PI * s) / 2)]];
const POLES = [[/^\$\\zeta\(s\)\$$/, [[1, 0]]], [/^\$\\zeta\(2s\)\$$/, [[0.5, 0]]], [/\\zeta\(s\)\\zeta\(s-1\)/, [[1, 0], [2, 0]]], [/\\frac\{\\zeta\(s\)\}\{s\^2\+4\}/, [[1, 0], [0, 2], [0, -2]]], [/\{s-3\}/, [[1, 0], [3, 0]]], [/\\frac\{\\zeta\(2s\)\}\{s\^2\+9\}/, [[0.5, 0], [0, 3], [0, -3]]], [/\(s-1\)\\zeta\(s\)\\zeta\(s\+1\)/, [[0, 0]]]];
const num = (s) => { const m = bare(s).match(/^(-?[\d.]+)(?:([+-])([\d.]*)i)?$/); return [Number(m[1]), m[2] ? Number(m[2] + (m[3] || 1)) : 0]; };

export default {
  'beyond-series': [
    (q) => { const [a, s, b, , z] = cap(q.ask, /f\(z\)=(\d+)([+-])(\d+)z\+(\d+)z\^2.*[Ff]ind\$f\((-?\d+)\)/); const k = ((s === '-' ? -1 : 1) * b) / a; return agree(q, a / (1 - k * z)); },
    (q) => { const [a0, a1, p, s, k, z] = cap(q.ask, /a_0=(-?\d+)\$,\$a_1=(-?\d+)\$anda?\$?a_n=(-?\d*)a_n-1([+-])(\d*)a_n-2.*Find\$f\((-?\d+)\)/), P = one(p), Q = (s === '-' ? -1 : 1) * one(k), a = [a0, a1]; while (a.length < 30) a.push(P * a.at(-1) + Q * a.at(-2)); const x = 0.01, f = add(a.map((c, n) => c * x ** n)), slope = (f * (1 - P * x - Q * x * x) - a0) / x; return agree(q, (a0 + slope * z) / (1 - P * z - Q * z * z)); },
    (q) => { const w = q.ask.match(/^\$f\(s\)=\$ (.*), continued/)[1], [x, y] = num(q.ask.match(/about \$s=(.*)\$\?/)[1]), P = POLES.find(([re]) => re.test(w))[1]; return Math.min(...P.map(([a, b]) => Math.hypot(a - x, b - y))); },
  ],
  'first-step': [
    (q) => zetaReal(cap(q.ask, /Find\$\\zeta\(([\d.]+)\)/)[0]),
    (q) => { const t = bare(q.ask.match(/Write \$(.*?)=\\frac R/)[1]); let f, m; if ((m = t.match(/^(\d*)\\zeta\(s\)\+(\d*)\\zeta\((\d+)s-(\d+)\)$/))) f = (s) => one(m[1]) * zetaReal(s) + one(m[2]) * zetaReal(m[3] * s - m[4]); else if ((m = t.match(/^(\d*)\\zeta\(s\)\\cdot(\d+)\^-s$/))) f = (s) => one(m[1]) * zetaReal(s) * m[2] ** -s; else { m = t.match(/^\((\d*)s\+(\d+)\)\\zeta\(s\)$/); f = (s) => (one(m[1]) * s + Number(m[2])) * zetaReal(s); } const h = 1e-3, a = f(1 + h), b = f(1 - h); return [((a - b) * h) / 2, (a + b) / 2]; },
  ],
  alternating: [
    (q) => { const [s] = cap(q.ask, /ats=([\d.]+)|at\$s=([\d.]+)\$/).slice(1), [z] = cap(q.ask, /\\zeta\(([\d.]+)\)/); if (z !== s) return NaN; return /Find \$\\zeta/.test(q.ask) ? zetaReal(s) : (1 - 2 ** (1 - s)) * zetaReal(s); },
    (q) => { if (/imaginary/.test(q.ask)) { const [m] = cap(q.ask, /1-(\d+)\^1-s/), k = /first/.test(q.ask) ? 1 : Number(q.ask.match(/the (\d)(?:nd|rd|th)/)[1]); let n = 0, y = 0; const h = 1e-3, f = (t) => Math.sin((t * LN(m)) / 2); while (n < k) { y += h; if (f(y) * f(y + h) <= 0) n++; } let a = y, b = y + h; for (let i = 0; i < 40; i++) { const c = (a + b) / 2; if (f(a) * f(c) <= 0) b = c; else a = c; } return a; } const [x, m, y] = cap(q.ask, /c_n=(-\d+)\$if\$(\d+)\\midn\$,and\$c_n=(\d+)\$/); if (x !== y * (1 - m)) return NaN; let v = 0; for (let n = 1; n <= m * 20000; n++) v += (n % m ? y : x) / n; return v; },
    (q) => { const c = q.ask.match(/\$: \$(.*?)\$\. They/)[1].split(',').map((x) => Number(x.replace(/\\ /g, ''))), n = c.length; if (cap(q.ask, /period\$(\d+)\$/)[0] !== n || add(c)) return NaN; return agree(q, add(c.map((x, i) => x * (0.5 - (i + 1) / n)))); },
  ],
  'theta-function': [
    (q) => th(cap(q.ask, /Find\$\\theta\(([\d.]+)\)/)[0]),
    (q) => { if (/\(-1\)\^n/.test(q.ask)) return th(cap(q.ask, /t=([\d.]+)\$/)[0], (n) => (n % 2 ? -1 : 1)); if (/n\+a/.test(q.ask)) { const [t, a] = cap(q.ask, /t=([\d.]+)\$and\$a=([\d.]+)\$/); return add(R(-90, 90).map((n) => Math.exp(-PI * (n + a) ** 2 * t))); } const [c] = cap(q.ask, /e\^-([\d.]+)n\^2/); return add(R(-300, 300).map((n) => Math.exp(-c * n * n))); },
  ],
  gamma: [
    (q) => { const g = [...q.ask.matchAll(/\\Gamma\\left\((-?)\\frac(?:\{(\d+)\}|(\d))(?:\{(\d+)\}|(\d))\\right\)/g)].map(([, s, a, b, c, d]) => ((s ? -1 : 1) * (a ?? b)) / (c ?? d)); if (/multiple of/.test(q.ask)) { const [c] = cap(q.ask, /\\sqrt\\pi\$is\$(\d*)\\Gamma/); return agree(q, (one(c) * gam(g[1])) / Math.sqrt(PI)); } return agree(q, gam(g[0]) / gam(g[1])); },
    (q) => { const z = (s) => (/^\d*i$/.test(s) ? [0, one(s.slice(0, -1))] : num(s)), [u, w] = q.ask.match(/\\Gamma\((.*?)\)\|/g).map((s) => z(s.slice(7, -2))), v = Math.exp(2 * (lgam(...u)[0] - lgam(...w)[0])); return Math.abs(v - Math.round(v)) < 1e-6 * v ? Math.round(v) : NaN; },
    (q) => { const [a, d, G0, p] = cap(q.ask, /residueof\$\((\d*)s([+-]\d+)\)(.*)\$at\$s=(-?\d+)\$/), k = /frac/.test(G0) ? Number(G0.match(/s(\d)/)[1]) : 1, f = (s) => (one(a) * s + Number(d)) * gam(s / k), h = 1e-4; return agree(q, (f(p + h) - f(p - h)) * (h / 2), 1e-5); },
  ],
  'symmetry-proof': [
    (q) => { if (/e\^\{-/.test(q.ask)) { const [c, k, a] = cap(q.ask, /\\infty(\d*)t\^?(\d*)e\^-(\d+)t/); return agree(q, integral((t) => one(c) * t ** one(k) * Math.exp(-a * t), 0, 60 / a, 6000)); } const [s, c, k, a] = cap(q.ask, /\\pi\^(\d)\\int_0\^\\infty\\frac(\d*)x\^?(\d*)e\^(\d*)x-1/); return agree(q, integral((x) => (x ? (one(c) * x ** one(k)) / Math.expm1(one(a) * x) : k === '' ? one(c) / one(a) : 0), 0, 70 / one(a), 8000) / PI ** s); },
  ],
  'functional-equation': [
    (q) => zetaReal(cap(q.ask, /Find\$\\zeta\((-?[\d.]+)\)/)[0]),
    (q) => { const [s, w] = [q.ask.match(/that \$F\((.*?)\)=/)[1], q.ask.match(/Find \$F\((.*?)\)\$/)[1]].map(num), [x, y] = num(q.ask.match(/that \$F\(.*?\)=(\S*?)\$\. Find/)[1]), same = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]) < 1e-9; if (same(w, [1 - s[0], -s[1]]) || same(w, s)) return [x, y]; if (same(w, [s[0], -s[1]]) || same(w, [1 - s[0], s[1]])) return [x, -y]; return [NaN, NaN]; },
    (q) => { const [a, t, b, u] = cap(q.ask, /is\$\|\\zeta\((-?[\d.]+)\+(\d+)i\)\|\$than\$\|\\zeta\(([\d.]+)\+(\d+)i\)/); if (t !== u || Math.abs(a + b - 1) > 1e-9) return NaN; return Math.exp(a * LN(2) + (a - 1) * LN(PI) + (PI * t) / 2 - LN(2) + lgam(1 - a, -t)[0]); },
  ],
  bernoulli: [
    (q) => { const [a, m, b, N] = cap(q.ask, /Find\$(\d+)\^(\d)\+(\d+)\^\d\+\\dots\+(\d+)\^\d\$/); return b === a + 1 ? add(R(a, N).map((k) => k ** m)) : NaN; },
    (q) => { const [m] = cap(q.ask, /denominatorof\$B_(\d+)\$/); const pow = (b, e, p) => { let r = 1; b %= p; while (e) { if (e & 1) r = (r * b) % p; b = (b * b) % p; e >>= 1; } return r; }; let D = 1; for (const p of R(2, m + 1).filter(prime)) { if ([2, 3, 5, 7, 11].some((b) => b % p && pow(b, m, p) !== 1)) continue; let s = 0; /* p divides the denominator just when 1^m + ... + (p-1)^m is not 0 mod p */ for (let k = 1; k < p; k++) s = (s + pow(k, m, p)) % p; if (s) D *= p; } return D; },
    (q) => { const [m] = cap(q.ask, /doe?s?\$\|B_(\d+)\|\$have/); if (m <= 120) { const [x, y] = bern(m); return String((x < 0n ? -x : x) / y).length; } return Math.floor((LN(2) + lgam(m + 1)[0] - m * LN(2 * PI)) / Math.LN10) + 1; },
  ],
  'euler-maclaurin': [
    (q) => { const [a, p, b, N] = cap(q.ask, /Find\$(\d+)\^(-?[\d.]+)\+(\d+)\^-?[\d.]+\+\\dots\+(\d+)\^/); return b === a + 1 ? add(R(a, N).map((k) => k ** p)) : NaN; },
    (q) => { const [N] = cap(q.ask, /digitshas\$(\d+)!/); let v = 1n; for (let k = 2n; k <= BigInt(N); k++) v *= k; return v.toString().length; },
    (q) => { const [d, s] = cap(q.ask, /10\^-(\d+)\$at\$s=([\d.]+)\$/); let N = 1; while (((s * (s + 1) * (s + 2)) / 720) * N ** (-s - 3) >= 10 ** -d) N++; return N; },
  ],
  'special-values': [
    (q) => { const sh = q.ask.match(/\(n\+(\d+)\)\^\{-s\}\$\. Find \$f\((-?\d)\)/); if (sh) { const a = Number(sh[1]), x = Number(sh[2]); return agree(q, zetaReal(x) - add(R(1, a).map((n) => n ** -x))); } const t = bare(q.ask).match(/n\\ge1\((.*?)\)n\^-s/)[1]; let v = 0; for (const [, s, k, w] of t.matchAll(/([+-]?)(\d*)(n\^\d|n|)/g)) if (s || k || w) v += (s === '-' ? -1 : 1) * one(k) * zetaReal(-(w === '' ? 0 : w === 'n' ? 1 : Number(w[2]))); return agree(q, v); },
    (q) => { const [m] = cap(q.ask, /multipleof\$\\pi\^(\d)\$/), P = (q.ask.match(/not divisible by (.*?), add/)[1].match(/\d+/g)).map(Number), D = Number(q.ask.match(/multiples \$n\$ of \$(\d+)\$/)?.[1] ?? 1), alt = /\(-1\)/.test(q.ask), N = 720720; let v = 0; for (let n = N; n; n--) if (n % D === 0 && P.every((p) => n % p)) v += (alt && n % 2 === 0 ? -1 : 1) * n ** -m; if (!alt) v += (P.reduce((x, p) => x * (1 - 1 / p), 1 / D) * N ** (1 - m)) / (m - 1); return agree(q, v / PI ** m, 1e-7); },
    null,
    (q) => { const [f, p] = bare(q.ask).match(/orderof\$(.*)\$at\$s=(-?\d+)\$:/).slice(1), F = f.split('\\cdot').map((w) => { const m = w.match(/^\\left\((.*)\\right\)\^(\d)$/), g = FN.find(([n]) => n === (m ? m[1] : w)); return [g[1], m ? Number(m[2]) : 1]; }), at = (h) => add(F.map(([g, e]) => e * LN(Math.abs(g(Number(p) + h))))); return Math.round((at(1e-3) - at(1e-4)) / LN(10)); },
  ],
};
export const says = {
  'one-continuation': (s) => {
    const t = bare(s); let m;
    if ((m = t.match(/^At\$s=(-?[\d.]+)\$thesum\$\\sumn\^-s\$converges/))) return Number(m[1]) > 1;
    if ((m = t.match(/^At\$s=(-?[\d.]+)\$thesum\$\\sum\(-1\)/))) return Number(m[1]) > 0;
    if ((m = t.match(/thatagreeat\$s=(\d+),(\d+),(\d+)/))) return !(Number(m[2]) === 2 * m[1] && Number(m[3]) === 3 * m[1]);
    if ((m = t.match(/thatagreeat\$s=(\d+)\+\\frac1/))) return Number(m[1]) > 0;
    if ((m = t.match(/tendsto\$\\zeta\(s\)\$for\$s=(-?[\d.]+)\$/))) { const x = Number(m[1]), f = (N) => add(R(1, N).map((n) => n ** -x)) - N ** (1 - x) / (1 - x) - zetaReal(x); return Math.abs(f(9000)) < Math.abs(f(300)); }
    m = s.match(/about \$(.*?)\$ converges at \$(.*?)\$/); const [a, b] = [num(m[1]), num(m[2])]; return Math.hypot(a[0] - b[0], a[1] - b[1]) < Math.hypot(a[0] - 1, a[1]);
  },
};
const bigLog = (x) => { const s = x.toString(); return LN(Number(s.slice(0, 17))) + Math.max(0, s.length - 17) * Math.LN10; };
const fr = (s) => { const m = s.match(/\\frac\{?(\d+)\}?\{?(\d+)\}?/); return m ? m[1] / m[2] : Number(s); };
export const claims = {
  'subtract-integral': (c) => { const [a, t] = num(c.match(/s_0=(.*?)\$/)[1]), z = zetaC(a, t), d = (a - 1) ** 2 + t * t, w = [(a * (a - 1) + t * t) / d, -t / d], [e] = cap(c, /\\frac\|s_0\|([\d.]+)\$/); return e === a && Math.hypot(z[0] - w[0], z[1] - w[1]) <= Math.hypot(a, t) / a; },
  'negative-strip': (c) => zetaReal(fr(c.match(/\\frac\{\d+\}\{\d+\}/)[0])) < 0,
  'cancel-pole': (c) => { const [m, k] = cap(c, /\(1-(\d+)\^1-s\).*\\1,(-\d+)\\/); let v = 0; for (let n = 1; n < m * 60; n++) v += (n % m ? 1 : k) * n ** -4; return Math.abs(v - (1 - m ** -3) * zetaReal(4)) < 1e-4 && k === 1 - m; },
  unique: 'The identity theorem on a connected open set: two functions equal on a half-plane are equal everywhere.',
  'theta-law': (c) => { const t = fr(c.match(/t=(\\frac\{\d+\}\{\d+\})/)[1]), u = fr(c.match(/k\^2\\cdot(\S+?)\}\$\./)[1]); return Math.abs(t * u - 1) < 1e-9 && Math.abs(th(t) - th(u) / Math.sqrt(t)) < 1e-9; },
  'riemann-first': (c) => { const [s, w] = c.match(/Then \$\\Lambda\((.*?)\)=\\Lambda\((.*?)\)\$/).slice(1).map(num), a = Lam(...s), b = Lam(...w); return Math.hypot(a[0] - b[0], a[1] - b[1]) < 1e-6 * Math.hypot(...a) + 1e-12 && s[0] > 1; },
  'real-line': (c) => { const t = Number(c.match(/12\+([\d.]+)i/)[1]), v = Lam(0.5, t); return Math.abs(v[1]) < 1e-7 * Math.exp((-PI * t) / 4) + 1e-6 * Math.abs(v[0]); },
  'trivial-zeros': (c) => { const [m] = cap(c, /s=-(\d+)/); return m % 2 === 0 && (m > 8 || Math.abs(zetaReal(-m)) < 1e-6); },
  'even-values': (c) => { const [m, s, n] = cap(c, /\\zeta\((\d+)\)=(-?)\\fracB_(\d+)/), [x, y] = bern(n); return m === n && (x < 0n) === (s === '-') && Math.abs(bigLog(x < 0n ? -x : x) - bigLog(y) + m * LN(2 * PI) - LN(2) - lgam(m + 1)[0] - LN(zetaReal(m))) < 1e-8; },
  'power-sums': (c) => { const [j, N] = cap(c, /\\fracB_(\d+)\((\d+)\)-B_/), m = j - 1; let S = 0n; for (let k = 1n; k < BigInt(N); k++) S += k ** BigInt(m); let p = 0n, q = 1n, b = 1n; for (let k = 0; k < j; k++) { const [x, y] = bern(k); p = p * y + b * x * BigInt(N) ** BigInt(j - k) * q; q *= y; b = (b * BigInt(j - k)) / BigInt(k + 1); } return p === S * BigInt(j) * q && has(c, `+${N - 1}`); },
  'euler-maclaurin': (c) => { const [N, k] = cap(c, /n=1\^(\d+)n\^-([\d.]+)/), I = k === 1 ? LN(N) : (N ** (1 - k) - 1) / (1 - k), d = add(R(1, N).map((n) => n ** -k)) - I - (1 + N ** -k) / 2; return Math.abs(d) <= (1 - N ** -k) / 2 + 1e-12; },
  constant: (c) => { const [N, M, K] = cap(c, /n\\le(\d+)\\frac1n-\\log(\d+)\$isabove\$C_0\$bylessthan\$\\frac1(\d+)\$/); let v = 0; for (let n = N; n; n--) v += 1 / n; const d = v - LN(N) - G; return N === M && N === K && d > 0 && d < 1 / N; },
  wall: 'Hadamard gap series; the argument uses only the functional relation f(z) = finite sum + f(z^(m^j)) and that the roots of unity are dense.',
  'wide-bells': (c) => { const [M] = cap(c, /M=([\d.]+)\$/), v = add(R(-3000, 3000).map((n) => Math.exp((-PI * n * n) / M))) / Math.sqrt(M) - 1, q = Math.exp(-PI * M); return M > 1 && (M > 9 ? Math.abs(v) < 1e-11 : v > 0 && v < 3 * q); },
  'odd-zero': (c) => { const [n] = cap(c, /B_(\d+)=0/); return n % 2 === 1 && n > 1 && (n > 121 || bern(n)[0] === 0n); },
  factorial: (c) => { const [N, a, b, e] = cap(c, /^\$(\d+)!\\lee\\sqrt(\d+)\\left\(\\frac(\d+)e\\right\)\^(\d+)\$/); return N === a && N === b && N === e && lgam(N + 1)[0] <= 1 + 0.5 * LN(N) + N * LN(N) - N; },
};
export const broken = {
  'subtract-integral': [(l) => l.includes('+s\\int'), 'For real s = 0 the integral of {x}/x has no bound: each stretch adds about 1/(2n).', 's/(s-1) has a pole at 1 and the integral converges there.', /* |x^(-s-1)| = x^(-a-1), not x^-a */ (l, s) => cap(l, /size\$\\x\\x\^-([\d.]+)\$/)[0] === num(s.claim.match(/s_0=(.*?)\$/)[1])[0]],
  'negative-strip': [() => Math.abs((1 - 2 ** -0.5) * zetaReal(0.5) - 0.6048986) > 0.1, 'The pair 1 - 2^(-sigma) is positive for every sigma > 0.', (l) => 2 ** fr(l.match(/\\frac\{\d+\}\{\d+\}/)[0]) > 1, (l, s) => zetaReal(fr(s.claim.match(/\\frac\{\d+\}\{\d+\}/)[0])) < 0],
  'cancel-pole': [(l) => { const [m] = cap(l, /\$(\d+)\^1-s/); return m !== 1; }, (l, s) => has(s.lines[1], 'is $-'), (l) => { const [a, b, m] = cap(l, /to\$(\d+)\+(\d+)=(\d+)\$/); return a + b === m && m > 0; }, 'At s = 0 the partial sums repeat and do not settle.'],
  unique: ['Nothing is assumed about the zeros of g, and at a zero of g the quotient can have a pole.', 'The set is a half-plane without one point, and any two points can be joined round it.', 'sin(pi s) is zero at every whole number and is not zero.', 'The identity theorem gives h = 0 on all of D, so the values agree.'],
  'theta-law': [(l, s) => fr(s.claim.match(/t=(\\frac\{\d+\}\{\d+\})/)[1]) !== 1, 'The bump at 1 also has a part in the interval, so c_k is the integral over the whole line.', (l) => l.includes('k^2t}'), 'Integrating F over a period gives c_0 only, not the sum of e^{-pi n^2 t}.'],
  'riemann-first': [() => Math.abs((th(2) - 1) / 2 - (Math.SQRT1_2 * (th(0.5) - 1)) / 2) > 0.01, (l) => (l.match(/t\^\{s\/2-1\}/g) ?? []).length === 2, /* s = 3 and u = 1/t */ () => Math.abs(integral((u) => (1 - Math.sqrt(u)) / 2, 0, 1) - (1 / 2 + 1 / 3)) > 0.1, 'The integral from 1 converges for every s, since omega(t) < 2 e^{-pi t} there.'],
  'real-line': [() => Math.abs(zetaC(0.5, 5)[1]) > 0.01, (l) => !/=\\frac12-/.test(l), 'The functional equation is Lambda(s) = Lambda(1 - s), without a sign.', () => Math.abs(Lam(0.5, 10)[0]) > 1e-9],
  'trivial-zeros': [(l) => { const [m, w] = cap(l, /s=-(\d+)\$.*1-s=(-?\d+)\$/); return 1 + m !== w; }, 'The value equals Lambda at 1 + 2n, a product of three positive numbers.', 'Gamma(s) has no zeros, and at whole numbers up to 0 it has poles.', 'A product of two functions with poles there has a pole, not a finite value.'],
  'even-values': [() => Math.abs(PI * 0.3 / Math.tan(PI * 0.3) - (1 - 2 * add(R(2, 40).map((k) => zetaReal(k) * 0.3 ** (2 * k))))) > 0.01, 'As x tends to 0 the right side tends to -1 and the left to 1.', 'For n = 2 the coefficient is B_2 (2 pi i)^2 / 2, not without the 2.', (l) => { const [m, e] = cap(l, /i\^(\d+)=(-?1)\$/); return (m % 4 === 0 ? 1 : -1) !== e; }],
  'power-sums': [(l) => { const [a, b] = cap(l, /k=0\^(\d+)e.*frace\^(\d+)x/); return a === b; }, (l) => !has(l, '=\\frac1x\\sum'), (l, s) => !has(l, '!') && has(s.lines[2], '!'), (l) => { const [j, a] = cap(l, /j=(\d+)\$andis\$\\fracB_(\d+)/); return j === a; }],
  'euler-maclaurin': [() => Math.abs(integral((x) => 1 / x, 1, 2) - 0.75 - integral((x) => (x - 1.5) * -(x ** -2), 1, 2)) > 0.01, 'The end terms occur in one stretch only, so they are counted as halves.', (l) => /f\(x\)dx/.test(l), (l, s) => { const [N, k] = cap(s.claim, /n=1\^(\d+)n\^-([\d.]+)/), I = k === 1 ? LN(N) : (N ** (1 - k) - 1) / (1 - k); return Math.abs(add(R(1, N).map((n) => n ** -k)) - I - (1 + N ** -k) / 2) > 1e-6; }],
  constant: [() => Math.abs(1.5 - integral((x) => (x < 2 ? 1 : 2) / x ** 2, 1, 2)) > 0.9, () => Math.abs(1.5 - (1 + LN(2) + integral((x) => (x - 1) / x ** 2, 1, 2 - 1e-12))) > 0.1, (l) => { const [N] = cap(l, /n\\le(\d+)/); return add(R(1, N).map((n) => 1 / n)) - LN(N) > G; }, (l) => { const [a, b] = cap(l, /\\int_(\d+)\^\\inftyx\^-2dx=\\frac1(\d+)\^2\$/); return a === b && a > 1; }],
  wall: [() => { const f = (z) => add(R(0, 40).map((k) => z ** (2 ** k))); return Math.abs(f(0.5) - (0.5 + 0.25 * f(0.5))) > 0.1; }, () => add(R(0, 60).map((k) => 0.999999 ** (2 ** k))) > 15, 'For w = -1 and odd m the powers w^(m^j) are all -1, and for w not a root of unity none is 1.', 'For j = 2 there are already m^2 points, and j is any number.'],
  'wide-bells': [(l, s) => cap(s.claim, /M=([\d.]+)\$/)[0] > 1, 'The term n = 0 is 1, so theta(M) is above 1.', 'q^(n^2) is at most q^n for 0 < q < 1, and smaller for n = 2.', (l) => Math.exp(-PI * cap(l, /M=([\d.]+)\$/)[0]) < 1 / 3],
  'odd-zero': ['x/2 is a multiple of x, so it changes the coefficient of x and not the constant term.', () => Math.abs(0.5 / Math.expm1(0.5) + 0.25 - (0.25 * Math.expm1(0.5)) / (Math.exp(0.5) + 1)) > 0.5, () => { const g = (x) => x / Math.expm1(x) + x / 2; return Math.abs(g(-1) - g(1)) < 1e-12 && Math.abs(g(1)) > 0.5; }, () => bern(1)[0] !== 0n],
  factorial: [() => LN(1.5) > LN(2) / 2, (l) => { const [N] = cap(l, /\\int_1\^(\d+)/); return N * LN(N) - N + 1 < lgam(N + 1)[0]; }, (l) => { const [N, a] = cap(l, /\$(\d+)\\log\d+-(\d+)\$/); return N === a && Math.abs(integral((x) => LN(x), 1, N, 4000) - (N * LN(N) - N)) > 0.5; }, (l) => { const [N] = cap(l, /\\log(\d+)!/); return lgam(N + 1)[0] < N * LN(N) - N + 1 + 0.5 * LN(N); }],
};