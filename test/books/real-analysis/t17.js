// Chapter 17, worked out again: level sets by bisection, limits taken at huge n, integrals by quadrature.
import { PROOF, area, assert, best, ev, grab, range } from './kit.js';
import { agrees, close, lettersOf, valueOf, whole } from './kitb.js';
export const judge = (yes, no) => (s) => { const m = [...yes.map((x) => [x, true]), ...no.map((x) => [x, false])].filter(([re]) => re.test(s)); assert.equal(m.length, 1, `${m.length} rules for: ${s}`); return m[0][1]; };
export const letters = (yes, no) => (q, a) => a === lettersOf(q, judge(yes, no));
/** Measure of {x in [a, b] : ok(x)} for a set with finitely many boundary points. */
export const measure = (ok, a, b, n = 6000) => { let s = 0, at = a + 1e-9 * (b - a), was = ok(at); const h = (b - a) / n; for (let i = 0; i < n; i++) { const x = a + (i + 0.5003) * h, now = ok(x); if (now === was) { if (now) s += x - at; } else { let lo = at, hi = x; for (let k = 0; k < 50; k++) { const m = (lo + hi) / 2; if (ok(m) === was) lo = m; else hi = m; } s += was ? lo - at : x - hi; } at = x; was = now; } return s + (was ? b - at : 0); };
/** The pieces c(n) 1_{(a(n), b(n))} of a sum: height and length for a given n. */
export const parts = (f) => [...f.replace(/\^\{-/g, '^{~').matchAll(/([+-]?) ?([^+\-]*?)1_\{[[(](.*?), (.*?)[\])]\}/g)].map((x) => x.map((s) => s.replace(/~/g, '-'))).map((m) => { const c = m[2].replace(/\\cdot\s*$/, '').trim(), a = m[3], b = m[4]; return { a, b, text: c, height: (n) => (m[1] === '-' ? -1 : 1) * (c ? ev(c, { n }) : 1), from: (n) => ev(a, { n }), len: (n) => (b.startsWith(`${a} + `) ? ev(b.slice(a.length + 3), { n }) : ev(b, { n }) - ev(a, { n })) }; });
const slope = (f, a = 1e8, b = 1e12) => Math.log(Math.abs(f(b) / f(a))) / Math.log(b / a), H = 1e12;
const tame = (s) => s.replace(/\\,d[xt]/g, '').replace(/\\left|\\right/g, '');

export default {
  'level-sets': [
    (q) => { const [a, b] = grab(q.ask, /\[(-?\d+), (\d+)\]\$/).map(Number), [op, lev] = grab(q.ask, /\{f (>|\\le) (.*?)(?:\\right)?\\\}/), L = ev(lev); let f; const irr = q.ask.match(/and \$f\(x\) = (.*?)\$ for irrational/), fl = q.ask.match(/f\(x\) = (.*?) - \\lfloor/); if (irr) f = (x) => ev(irr[1], { x }); else if (fl) f = (x) => { const y = ev(fl[1], { x }); return y - Math.floor(y); }; else { const [g] = grab(q.ask, /f\(x\) = (.*?)\$ on/); f = (x) => ev(g, { x }); } const v = measure((x) => (op === '>' ? f(x) > L : f(x) <= L), a, b); return agrees(q, v, 1e-6); },
    (q) => { const [L] = grab(q.ask, /\[0, (\d+)\]/).map(Number), [g] = grab(q.ask, /f_n\(x\) = (.*?)\$\. Find/), lev = Number(grab(q.fields[0].label, /> (\d+)/)[0]), at = (n) => { const s = ev(g, { n, x: 0 }); return s; }, seq = range(400, (i) => at(i + 1)), sl = ev(g, { n: 1, x: 1 }) - ev(g, { n: 1, x: 0 }), late = [at(1e9), at(1e9 + 1)]; return [Math.max(...seq), Math.max(...late), Math.min(...late)].map((s) => measure((x) => sl * x + s > lev, 0, L)); },
    letters([/^\$f\^\{\d*[13579]\}.* is measurable/, /^\$e\^/, /every rational/, /supremum of continuous/, /almost everywhere/, /derivative/, /is increasing/, /h\(g\(x\)\)/], [/^\$\|f\|/, /^\$\d*f\^\{\d*[02468]\}\$ is/, /f = a/, /supremum of measurable/, /g\(h\(x\)\)/, /\\sin/]),
  ],
  'measurable-functions-proofs': [PROOF, PROOF],
  'simple-approximations': [
    (q) => { const n = +grab(q.ask, /Find \$s_\{(\d+)\}/)[0], k = +(q.ask.match(/f\(x\) = x\^(\d)/)?.[1] ?? 1), [a, b] = grab(q.ask, /\\left\(\\frac\{(\d+)\}\{(\d+)\}\\right\)/).map(BigInt), N = 2n ** BigInt(n), f = (N * a ** BigInt(k)) / b ** BigInt(k); return agrees(q, Math.min(n, Number(f) / Number(N)), 1e-12); },
    (q) => { const [a, L] = grab(q.ask, /f\(x\) = (\d*)x\$ on \$\[0, (\d+)\]/).map((x) => +(x || 1)), n = +grab(q.ask, /s_\{(\d+)\}\$/)[0], N = 2 ** n; let s = 0; for (let j = 1; j <= n * N; j++) s += Math.max(0, L - j / (N * a)) / N; return agrees(q, s, 1e-9); },
    (q) => { const M = +grab(q.ask, /to \[0, (\d+)\]/)[0], b = +grab(q.ask, /min\(n, (\d+)\^/)[0], e = +grab(q.ask, /frac\{1\}\{(\d+)\}/)[0]; const s = (n, y) => Math.min(n, Math.floor(y * b ** n + 1e-9) / b ** n); let n = 1; const bad = (k) => [M, (1 - 1e-7) * b ** -k, M - b ** -k * 1e-7].some((y) => y - s(k, y) >= (1 / e) * (1 - 5e-8)); while (bad(n)) n++; return [n, 1 + Math.round(M / b ** -n)]; },
  ],
  'simple-approximation-proof': [PROOF, PROOF],
  'layers-of-an-integral': [
    (q) => { const v = grab(q.ask, /values 0, \$(\d+)\$, \$(\d+)\$ and \$(\d+)\$/).map(Number), m = [...q.ask.matchAll(/\\\}\) = (\d+)/g)].map((x) => +x[1]); return v[0] * (m[0] - m[1]) + v[1] * (m[1] - m[2]) + v[2] * m[2]; },
    (q) => { const [g] = grab(q.ask, /m\(\\\{f > t\\\}\) = (.*?)\$ for/), top = q.ask.match(/t \\le (\d+)/), sq = /\\int f\^2/.test(q.ask), h = (t) => (sq ? 2 * t : 1) * ev(g, { t }); return agrees(q, top ? area(h, 0, +top[1]) : whole(h), 1e-6); },
    (q) => { const [L, M, I, T] = grab(q.ask, /\[0, (\d+)\] \\to \[0, (\d+)\]\$ be measurable with \$\\int f = (\d+)\$.*?f \\ge (\d+)\\\}/).map(Number), can = (p) => T * p <= I + 1e-9 && I < M * p + T * (L - p) + 1e-9; let hi = 0, lo = L; for (let i = 0; i <= 200000; i++) { const p = (L * i) / 200000; if (can(p)) { hi = Math.max(hi, p); lo = Math.min(lo, p); } } const [x, y] = q.fields.length === 3 ? [q.fields[0].answer / q.fields[1].answer, q.fields[2].answer] : q.fields.map((f) => f.answer); return Math.abs(x - hi) < 1e-3 && Math.abs(y - lo) < 1e-3; },
  ],
  'monotone-convergence-proofs': [PROOF, PROOF],
  'mass-that-escapes': [
    (q) => { const P = parts(grab(q.ask, /f_n = (.*?)\$ on/)[0]); assert.equal(P.length, 3); let lim = 0; for (let x = -9.95; x < 10; x += 0.1) for (const p of P) if (p.from(H) < x && x < p.from(H) + p.len(H)) lim += 0.1 * p.height(H); return [Math.round(lim * 1e4) / 1e4, P.reduce((s, p) => s + p.height(H) * p.len(H), 0)]; },
    (q) => { const [A, B] = [...q.ask.matchAll(/f_n = (.*?)\$ for/g)].map((m) => parts(m[1])[0]), val = (p, x) => (p.from(1) < x && x < p.from(1) + p.len(1) ? p.height(1) : 0), sum = (g) => range(80).reduce((s, i) => s + g(val(A, i + 0.5), val(B, i + 0.5)), 0), a = sum((x) => x), b = sum((x, y) => y); return [sum(Math.min), Math.min(a, b), Math.max(a, b), sum(Math.max)]; },
    (q) => { const [top, w, s0] = grab(q.ask, /\\frac\{(.*?)\}\{1 - x(?:\^(\d))?\}.*?ln\\frac1x(?:\\right\)\^(\d))?/), c = parseFloat(top) || 1, e = /x/.test(top) ? +(top.match(/x\^\{?(\d+)/)?.[1] ?? 1) : 0, W = +(w ?? 1), s = +(s0 ?? 1), I = whole((u) => (c * Math.exp(-(e + 1) * u) * u ** s) / -Math.expm1(-W * u)), [A, p, d] = q.fields.map((f) => f.answer); let z = 0; for (let n = 3000; n; n--) z += n ** -(s + 1); z += 1 / (s * 3000.5 ** s); close(A * (z - p / d), I, 1e-7); let m = 0; for (let k = 1; k * W < e + 1; k++) m += k ** -(s + 1); close(p / d, m, 1e-9); return true; },
  ],
  'fatou-and-chebyshev-proofs': [PROOF, PROOF],
  'dominated-limits': [
    (q) => { let s = 0; for (const m of q.ask.matchAll(/\\int_0\^(\{\d+\}|\\infty|\d) ?(.*?)\\,dx/g)) { const g = tame(m[2]), power = /x\^n/.test(g), f = (x) => ev(g, { x, n: power ? Math.min(1e6, 650 / Math.abs(Math.log(x))) : /cos/.test(g) ? 1e12 : 1e8 }); if (m[1] === '\\infty') s += power ? range(2000).reduce((a, i) => a + f((i + 0.5) / 500) / 500, 0) : whole(f); else { const L = +m[1].replace(/[{}]/g, ''); s += range(L * 1000).reduce((a, i) => a + f((i + 0.5) / 1000) / 1000, 0); } } return agrees(q, s, 1e-5); },
    (q) => { const [g] = grab(q.ask, /f_t\(x\) = (.*?)\$/), sup = (x) => best((u) => ev(g, { t: Math.exp(u), x }), -12, 12, 3000).value, u = sup(1), v = sup(1.5); return [Math.round((-Math.log(v / u) / Math.log(1.5)) * 1e5) / 1e5, u]; },
    (q) => { let len; const a = q.ask.match(/length \$(n\^.*?)\$/), b = q.ask.match(/\\left\((.*?), (n\^.*?)\\right\)\$, and/), c = q.ask.match(/m\(I_n\) = (.*?)\$/); if (a) len = (n) => ev(a[1], { n }); else if (b) len = (n) => ev(b[2], { n }) - ev(b[1], { n }); else len = (n) => ev(c[1], { n }); const s = -slope(len, 1e4, 1e6); return [Math.round(s * 1e3) / 1e3, Math.round(s * 1e3) / 1e3 - 1]; },
    letters([/sqrt n/, /\}?x\^n\$/, /\{n\^2\}1_\{\(0, n\)/, /sin/, /x\^\{n \+ 1\}/, /\d*nxe/, /\\left\(1 - /, /1_\{\(n, n \+ n/].slice(0, 7), [/\d*n1_\{\(0, 1\/n\)/, /cdot 1_\{\(n, n \+ \d/, /\{n\}1_\{\(0, n\)/, /n\^2x\^2/, /n\^2xe/, /\\left\(1 \+ /].concat([])),
  ].map((f, i) => (i === 3 ? (q, a) => a === lettersOf(q, (s) => { const m = s.match(/n\^\{(\d+)\}1_\{\(n, n \+ n\^\{-(\d+)\}\)/); if (m) return m[2] - m[1] > 1; if (/^\$\d*x\^n\$/.test(s)) return true; return judge([/sqrt n/, /\{n\^2\}1_\{\(0, n\)/, /sin/, /x\^\{n \+ 1\}/, /^\$\d+nxe/, /\\left\(1 - /], [/^\$\d+n1_\{\(0, 1\/n\)/, /cdot 1_\{\(n, n \+ \d/, /\{n\}1_\{\(0, n\)/, /n\^2x\^2/, /n\^2xe/, /\\left\(1 \+ /])(s); }) : f)),
  'dominated-convergence-proofs': [PROOF, PROOF],
  'parameters-under-the-integral': [
    (q) => { const m = q.ask.match(/\\int_0\^(\\infty|1) (.*?)\\,dx = /), g = tame(m[2]), f = (x) => ev(g, { x }), I = m[1] === '1' ? whole((u) => f(Math.exp(-u)) * Math.exp(-u)) : area((x) => (x < 1e-4 ? f(1e-4) : f(x)), 0, 60, 6000); return Math.abs(valueOf(q) - Math.exp(I)) < 2e-3 * valueOf(q); },
    (q) => { const w = q.ask.split('Find')[1], [g] = grab(w, /\\int_0\^\\infty ?(.*?)(?:dx = r|\\,dx|dx\$)/), body = /^\\frac/.test(g) ? null : g; let f; if (body === null) { const [c, a, n] = grab(w, /frac\{(\d+)\\,dx\}\{\(x\^2 \+ (\d+)\)\^\{(\d)\}/).map(Number); f = (x) => c / (x * x + a) ** n; return agrees(q, whole(f) / Math.PI, 1e-6); } f = (x) => ev(tame(body), { x }); return agrees(q, area(f, 0, 45, 6000) / (/sqrt\\pi/.test(w) ? Math.sqrt(Math.PI) : 1), 1e-6); },
    (q) => { const [f0] = grab(q.ask, /f\(x, t\) = (.*?)\$\. Find/), r = q.ask.match(/all \$(-?\d+) \\le t \\le (-?\d+)/), s = q.ask.match(/t \\ge (\d+)/); if (!r) { const g = f0.replace(/1_\{.*$/, '').replace(/\\cdot\s*$/, ''); return agrees(q, whole((x) => Math.max(...[0, 0.01, 0.5, 3].map((d) => ev(g, { x, t: +s[1] + d })))), 1e-7); } const [p, e] = [+r[1], +r[2]], F = f0.replace(/\\left|\\right/g, ''), sup = (x) => Math.max(...[p, e, Math.min(e, Math.max(p, x)), (p + e) / 2].map((u) => ev(F, { x, t: u }))), tail = /max/.test(F) ? (h) => area(h, 0, 12, 1440) : (h) => whole(h); return agrees(q, range(e - p).reduce((a, i) => a + sup(p + i + 0.37), 0) + tail((y) => sup(e + y)) + tail((y) => sup(p - y)), 1e-5); },
  ],
  'parameter-proofs': [PROOF, PROOF],
  'riemann-or-lebesgue': [
    (q) => { const [g, L] = grab(q.ask, /and \$f\(x\) = (.*?)\$ for all other \$x \\in \[0, (\d+)\]/); return agrees(q, area((x) => ev(g, { x }), 0, +L), 1e-9); },
    (q, a) => { const R = [/x \$?for \$x\$ in the Cantor|for \$x\$ in the Cantor/, /fractions/, /^\$\\sin/, /minus the Cantor/, /lfloor/], L = [/^\$\d+\$ for rational/, /closed set/, /for irrational/, /sqrt x/], N = [/derivative/, /^\$\\frac\{\d+\}\{x\}\$/, /without a measure/], b = /are Riemann/.test(q.ask); return a === lettersOf(q, judge(b ? R : L, b ? [...L, ...N] : [...R, ...N])); },
    (q) => { const zero = /on \$\(0, 1\)/.test(q.ask), m = zero ? q.ask.match(/\{x(?:\^\{(.*?)\})?\}\\right\)/) : q.ask.match(/sin\(\d*x(?:\^\{(.*?)\})?\)\}/), b = m[1] ? ev(m[1]) : 1; // size of one half wave: height x^-a times its width, which goes like x^(1 - b) far out, x^(1 + b) near 0
      return [zero ? 1 + b : 1 - b, 1]; },
  ],
  'riemann-comparison-proofs': [PROOF, PROOF],
  'modes-of-convergence': [
    (q) => { const b = +grab(q.ask, /into \$(\d)\^k/)[0], N = +grab(q.ask, /n \\le (\d+)/)[0], x = ev(grab(q.ask, /f_n\\left\((.*?)\\right\)/)[0]); let n = 0, c = 0, len = 0; for (let k = 0; n < N; k++) for (let j = 0; j < b ** k && n < N; j++) { n++; len = b ** k; if (Math.floor(x * len) === j) c++; } return [len, c]; },
    (q, a) => {
      // Growth rates: height n^h on a set of length n^l. Far out the sets are disjoint, on the circle they follow one another, at 0 they are nested.
      let h, l, where = 'nested';
      if (/\)\^n\$/.test(q.ask)) { h = 0; l = -1; } else if (/circle/.test(q.ask)) { const [H, len] = grab(q.ask, /f_n\$ is \$(.*?)\$ on an arc of length \$(.*?)\$/); h = slope((n) => ev(H, { n })); l = slope((n) => ev(len, { n })); where = 'round'; } else { const p = grab(q.ask, /f_n = (.*?)\$ tend/)[0].match(/^(.*?)(?:\\cdot )?1_\{\((.*?), (.*)\)\}$/), top = p[3]; h = p[1].trim() ? slope((n) => ev(p[1], { n })) : 0; if (p[2] === 'n') { where = 'away'; l = top === '2n' ? 1 : slope((n) => ev(top.replace(/^n \+ /, ''), { n })); } else l = slope((n) => ev(top, { n })); }
      const small = h < -0.01, thin = l < -0.01, union = where === 'nested' ? thin : l < -1.01;
      return a === lettersOf(q, (s) => ({ uniformly: small, 'uniformly outside sets of measure as small as you like': small || union, 'almost everywhere': small || where !== 'round' || union, 'in measure': small || thin })[s] ?? h + l < -0.01);
    },
    (q) => { const d = +grab(q.ask, /- \\frac\{1\}\{(\d+)\}/)[0], L = +grab(q.ask, /on \$\[0, (\d+)\]/)[0], e = +grab(q.ask, /f_n \\le \\frac\{1\}\{(\d+)\}/)[0]; let n = 0, v = 1; while (v > (1 / e) * (1 + 1e-12)) { v *= (L - 1 / d) / L; n++; } return n; },
    (q, a) => { const fin = !/infty\)\$/.test(q.ask); return a === lettersOf(q, judge([/f\$ in \$L\^1\$ then \$f_n \\to f\$ in measure/, /subsequence/, /varepsilon/, /uniformly then \$f_n \\to f\$ in measure/, ...(fin ? [/uniformly then \$\\int/, /everywhere then \$f_n \\to f\$ in measure/, /\\le \d+\$, then/, /outside some set of measure below/] : [])], [/(measure|L\^1\$) then \$f_n \\to f\$ almost everywhere\.$/, /everywhere then \$f_n \\to f\$ in \$L/, ...(fin ? [] : [/uniformly then \$\\int/, /everywhere then \$f_n \\to f\$ in measure/, /\\le \d+\$, then/, /outside some set of measure below/])])); },
  ],
  'modes-proofs': [PROOF, PROOF],
  'egorov-and-lusin-proofs': [PROOF, PROOF],
  'uniform-integrability': [
    (q) => { const f = grab(q.ask, /let \$f_n = (.*?)\$\. Find/)[0]; return parts(f.replace(/\d*\\cos\^2\(nx\)1_\{\(-1, 0\)\}/, '0 \\cdot 1_{(-1, 0)}')).reduce((s, p) => s + (p.height(H) > 1e3 ? Math.round(p.height(H) * p.len(H) * 1e3) / 1e3 : 0), 0); },
    letters([/sqrt n1/, /ln n/, /int\|f\|\^/, /f\(x\)\| \\le/, /sin/, /\d+nxe/, /translates/, /ln\(1 \+ f\)/], [/^\$\d*n1_\{\(0, 1\/n\)\}/, /int\|f\| /, /n\^2x\^2/, /n\^2xe/, /^\$n\^/, /\(n \+ 1\)x/]),
  ],
  'vitali-convergence-proof': [PROOF, PROOF],
  'integral-theory-hard': [
    (q) => { const [g] = grab(q.ask, /\\int_0\^\{n.*?\}(.*?)\\,dx\$/), d = +(q.ask.match(/int_0\^\{n\/(\d)/)?.[1] ?? 1), G = tame(g), f = (x) => ev(G, { x, n: 1e9 }); return agrees(q, whole((x) => (x < 1e9 / d / 2 ? f(x) : 0)), 1e-5); },
    (q) => { const [A, B] = parts(grab(q.ask, /let \$f_n = (.*?)\$, with/)[0]), n = 1e14, h = B.height(n), l = B.len(n), g = A.height(n), k = A.len(n), r = (x) => Math.round(x * 1e4) / 1e4; assert.ok(B.from(n) >= k); return [r(g * g * k + h * h * l), r(h * h * l), r(Math.abs(h) * l)]; },
    (q) => { const s = q.ask; if (/\\int/.test(s)) { const [g] = grab(s, /\\int_0\^\\infty(.*?)\\,dx/); return area((x) => ev(g, { x: Math.max(x, 1e-9) }), 0, 45, 6000); } const [lo, top, g] = grab(s, /\\sum_\{k = (\d)\}\^\{(n|\\infty)\}(.*?)\$, to/); if (/binom/.test(g)) { const [T, b] = grab(g, /\\frac\{(.*?)\}\{\((\d+)n\)\^k\}/); let c = 1, v = 0; const N = 1e9; for (let k = 0; k < 120; k++) { v += c * ev(T, { k }) / (+b) ** k; c *= (1 - k / N) / (k + 1); } return v; } let v = 0; const N = 1e9, rev = /\\frac kn/.test(g) && !/1 - /.test(g); for (let j = 0; j < 300; j++) { const k = rev ? N - j : +lo + j; v += ev(tame(g), { k, n: N }); } void top; return v; },
  ],
  'integral-theory-hard-proofs': [PROOF, PROOF],
};
