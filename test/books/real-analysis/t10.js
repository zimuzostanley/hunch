import { PROOF, area, assert, best, ev, grab, math, range, same, sum } from './kit.js';
const rows = (q) => q.show.table.rows, code = (q, ok) => Number(rows(q).filter(([, t]) => ok(t)).map(([i]) => i).join('') || 0), field = (q, i) => (q.kind === 'num' ? q.answer : q.fields[i].answer);
const rule = (list) => (t) => { const hit = list.filter(([re]) => re.test(t)); assert.equal(hit.length, 1, `${hit.length} rules for ${t}`); return hit[0][1]; };
const like = (x, y, e = 1e-3) => Math.abs(x - y) <= e * Math.max(1, Math.abs(x), Math.abs(y));
/** Integral with pieces that shrink towards both ends, for areas crowded into an end. */
const crowd = (f, a, b, J = 34) => { const h = (b - a) / 2; let s = area(f, a, a + h * 2 ** -J, 4) + area(f, b - h * 2 ** -J, b, 4); for (let j = 1; j <= J; j++) s += area(f, a + h * 2 ** -j, a + h * 2 ** (1 - j), 24) + area(f, b - h * 2 ** (1 - j), b - h * 2 ** -j, 24); return s; };
/** Supremum over [lo, hi] of |f|, looked for at all distances from both ends. */
const sup = (f, hi = Infinity) => { const at = (x) => { const y = Math.abs(f(x)); return Number.isFinite(y) ? y : 0; }, top = Math.log10(Math.min(hi, 1e4)); return Math.max(at(0), best((t) => at(10 ** t), -11, top, 3000).value, hi < Infinity ? best((t) => at(hi - 10 ** t), -11, top, 3000).value : 0); };
const LOSE = rule([[/^\$\d*x\^n\$$/, 'i'], [/n\^2x e/, 'c'], [/^\$\d*nx e/, 'ci'], [/sin/, 'ci'], [/1 \+ nx/, 'i'], [/arctan/, 'i'], [/sqrt\{x\^2/, 'ci'], [/^\$\d*n\$ for/, 'c'], [/^\$e/, 'i']]);
const UNI = rule([[/^\$x\^n\$ on \$\[0, \\f/, true], [/^\$\d*x\^n\$ on \$\[0, 1\)/, false], [/^\$\\frac\{\d*x\}\{n\}\$ on \$\\m/, false], [/^\$\\frac\{x\}\{n\}\$ on \$\[/, true], [/frac\{\\sin/, true], [/^\$\\sin/, false], [/nx e.*\[0, 1\]/, false], [/nx e.*\[\\frac/, true], [/1 \+ n\^2x\^2/, true], [/x \+ \d*n\}/, false], [/\(1 \+.*infty\)/, false], [/\(1 \+.*\]\$$/, true], [/sqrt/, true]]);
const DINI = rule([[/x\^n\$ on \$\[0, 1\]/, [4, 0]], [/x\^n\$ on \$\[0, 1\)/, [1, 0]], [/x\^n\$ on \$\[0, \\frac/, [0, 1]], [/spike.*over \$\[0/, [3, 0]], [/spike.*over \$\[n/, [13, 0]], [/for \$0 < x/, [2, 0]], [/\\frac\{\d*x\}\{n\}\$ on \$\[0, \\inf/, [1, 0]], [/\\frac\{\d*x\}\{n\}\$ on \$\[0, \d/, [0, 1]], [/1 \+ nx\}\$ on \$\[0/, [4, 0]], [/1 \+ nx\}\$ on \$\(0/, [1, 0]], [/\(-1\)/, [3, 1]], [/rational/, [2, 1]], [/\{n \+ x\}/, [1, 1]], [/frac xn/, [0, 1]], [/nx\}\{1 \+ \d*n\^2/, [3, 0]], [/e\^\{-/, [14, 0]]]);
const TRUE = rule([[/int_\{\\mathbb R\}f_n = 1/, 0], [/^If differentiable/, 0], [/f_n' \\to g/, 0], [/on each \$\[-R/, 1], [/on \$\(0, 1\)\$/, 1], [/^If uniformly/, 1], [/g\$ uniformly on/, 0], [/bounded by 5/, 1], [/^If bounded .* at each point/, 0], [/^If bounded .* uniformly/, 1], [/f_n \\to f\$ uniformly and \$x_n/, 1], [/each point to a continuous/, 0], [/so does \$\\sum\|/, 0], [/then \$u_n \\to 0/, 1], [/sup\|u_n/, 0], [/finitely many jumps/, 0], [/^If increasing/, 1], [/smaller interval/, 1], [/^If polynomials/, 1]]);
const SER = rule([[/^\$\\sum ?\d*x\^n\$ on \$\[0, 1\)/, false], [/^\$\\sum x\^n\$ on \$\[0, \\f/, true], [/n\^2\}\$ on \$\\mathbb R/, 'q'], [/\{n \+ \d*x\^2\}/, true], [/\(-1\)\^n\d*x\^n/, true], [/^\$\\sum\\frac\{\d*x\^n\}\{n\}/, false], [/\(1 \+ x\^2\)/, false], [/^\$\\sum e.*\(0/, false], [/^\$\\sum e.*\[\\f/, true], [/\\frac\{x\}\{n\^2\}\$ on \$\[0/, true], [/x e\^/, false], [/sin nx\}\{n\}/, true]]);
const FAM = rule([[/^all \$\d*\\sin/, 'b'], [/\\sin nx\$/.source ? /\{n\}\\sin nx/ : /x/, 'eb'], [/^all \$\d*x\^n/, 'b'], [/x\^n\}\{n\}/, 'eb'], [/^all \$\d*x \+ n/, 'e'], [/^all continuous/, 'b'], [/int_0\^xg/, 'eb'], [/polynomials/, 'eb'], [/sqrt\{\|x - y/, 'eb'], [/arctan/, 'b'], [/cos/, 'eb'], [/sqrt\{x \+/, 'eb'], [/\|f'\|/, 'e']]);
const ALG = rule([[/in \$x\^\{\d*[02468]\}\$, on \$\[-1/, false], [/in \$x\^\{\d*[13579]\}\$, on \$\[-1/, true], [/in \$x\^\{\d+\}\$, on \$\[0/, true], [/p\(0\) = 0\$, on \$\[0/, false], [/p\(0\) = 0\$, on \$\[[1-9]/, true], [/circle/, false], [/cos.*2\\pi/, false], [/cos.*\[0, \\pi/, true], [/ne\^|_ne/, true], [/degree/, false], [/p'\(/, true], [/p\(0\) = p/, false], [/xy\$, on the square/, false], [/f\(x\)g\(y\)/, true]]);
const saw = (q) => { const m = grab(q, /\\frac\{(\d+)\}\{(\d+)\}\\right\)\^n\\phi\((\d+)\^nx/).map(Number); return [...m, (m[0] * m[2]) / m[1]]; };
const least = (ok, top = 1e7) => { let lo = 0, hi = 1; while (!ok(hi) && hi < top) { lo = hi; hi *= 2; } while (hi - lo > 1) { const c = Math.floor((lo + hi) / 2); if (ok(c)) hi = c; else lo = c; } return hi; };
const bern = (f, n, x) => { let b = range(n + 1, (k) => f(k / n)); while (b.length > 1) b = b.slice(1).map((y, i) => (1 - x) * b[i] + x * y); return b[0]; };

export default {
  'pointwise-limits': [
    (q) => { const [f, X] = grab(q.ask, /f_n\(x\) = (.*?)\$ on \$(.*?)\$/), n = 1e5, F = (x) => ev(f, { x, n }); let at = 0.37, I; if (X === '\\mathbb R') { const a = +grab(f, /\(x - (\d+)\)/)[0]; at = +grab(q.ask, /f_n\((\d+)\)/)[0]; I = 2 * crowd((u) => F(a + u), 0, 1e4, 50); } else I = X === '[0, 1]' ? crowd(F, 0, 1) : crowd(F, 0, 40, 44); return field(q, 0) === 0 && Math.abs(F(at)) < 0.01 && like(field(q, 1), I, 2e-3); },
    (q) => { const f = math(q.ask)[0].replace('a_{mn} = ', ''), g = (m, n) => ev(f, { m, n }); return like(field(q, 0), g(1e6, 1e13), 1e-4) && like(field(q, 1), g(1e13, 1e6), 1e-4); },
    (q) => code(q, (t) => (/is not continuous/.test(q.ask) || /limit function not/.test(q.ask) ? !LOSE(t).includes('c') : /but \$/.test(q.ask) ? LOSE(t) === 'c' : LOSE(t).includes('i'))),
  ],
  'uniform-distance': [
    (q) => { const [f, X] = grab(q.ask, /f_n\(x\) = (.*?)\$ on \$(.*?)\$/), abs = /limit \$\|x\|/.test(q.ask), hi = X.match(/, (\d+)[\])]/)?.[1], s = (n) => sup((x) => ev(f, { x, n }) - (abs ? x : 0), hi ? +hi : Infinity), n = +grab(q.ask, /n = (\d+)/)[0], far = s(3000), lim = field(q, 1); return like(field(q, 0), s(n), 1e-5) && (lim === 0 ? far < s(300) / 2.5 : Math.abs(far - lim) < 2e-2 * lim); },
    (q) => code(q, UNI),
    (q) => { const [f, X, d] = grab(q.ask, /f_n\(x\) = (.*?)\$ tends to 0 on \$(.*?)\$.*frac\{1\}\{(\d+)\}/), hi = X.match(/, (\d+)\]/)?.[1], s = (n) => sup((x) => ev(f, { x, n }), hi ? +hi : Infinity) * d; return s(q.answer) < 1 - 1e-9 && (q.answer === 1 || s(q.answer - 1) > 1 - 1e-6); },
  ],
  'uniform-limit-proofs': [PROOF, PROOF],
  'dini-hypotheses': [(q) => DINI(q.ask.split('. Which fail?')[0])],
  'swapping-limits': [
    (q) => { const [hi, f] = grab(q.ask, /\\int_0\^(\{\d+\}|1)f_n.* = (.*?)\$\./), b = +hi.replace(/[{}]/g, ''), wild = /x\^n\}/.test(f), n = wild ? 300 : 1e5, F = (x) => ev(f, { x, n }); return like(q.answer, crowd(F, 0, 1) + (b > 1 ? crowd(F, 1, b) : 0), wild ? 0.04 : 2e-3); },
    (q) => { const [g, s, c, x] = grab(q.ask, /f_n'\(x\) = (.*) \+ \\frac.*?\$ on .*f_n\((-?\d+)\) \\to (-?\d+)\$.*f_n\((-?\d+)\)\$ as/); return same(q, Math.round((+c + area((x) => ev(g, { x }), +s, +x, 200)) * 12) / 12); },
    (q) => code(q, TRUE),
  ],
  'swapping-proofs': [PROOF, PROOF],
  'series-of-functions': [
    (q) => { const f = grab(q.ask, /u_n\(x\) = (.*?)\$ on/)[0], s = (n) => sup((x) => ev(f, { x, n })), C = s(1), p = Math.log(C / s(4)) / Math.log(4); return like(field(q, 0), C, 1e-5) && Math.abs(field(q, 1) - p) < 1e-3 && field(q, 2) === (p > 1.01 ? 1 : 0); },
    (q) => { const [u] = grab(q.ask, /\\infty(.*?)\$\. Find/), b = Math.PI / (q.ask.match(/\\pi\/(\d+)/)?.[1] ?? 1), F = (x) => sum(60, (n) => ev(u, { x, n })); return like(field(q, 0), (F(1e-5) - F(-1e-5)) / 2e-5, 1e-4) && like(field(q, 1), area(F, 0, b, 400), 1e-5); },
    (q) => { const d = +grab(q.ask, /at most \$\\frac\{1\}\{(\d+)\}/)[0]; let m = q.ask.match(/frac\{(\d*)\\cos.*?n\^\{(\d)\}/); if (m) { const c = +(m[1] || 1), p = +m[2]; return least((N) => c / ((p - 1) * N ** (p - 1)) <= (1 / d) * (1 + 1e-9)); } m = q.ask.match(/\(-1\)\^n(?:\\cdot (\d+))?\}\{n(?:\^\{(\d)\})?/); if (m) return least((N) => +(m[1] ?? 1) / (N + 1) ** +(m[2] ?? 1) <= (1 / d) * (1 + 1e-9)); m = grab(q.ask, /infty (\d*)x\^n\$ on \$\[0, \\frac\{(\d+)\}\{(\d+)\}/); const x = m[1] / m[2]; return least((N) => (m[0] || 1) * (x ** (N + 1) / (1 - x)) <= (1 / d) * (1 + 1e-9)); },
    (q) => code(q, (t) => { const v = SER(t); return v === 'q' ? /\\sin/.test(t) : v; }),
  ],
  'uniform-series-proofs': [PROOF, PROOF],
  'nowhere-differentiable': [
    (q) => { const [u, v, b, p] = saw(q.ask), phi = (x) => Math.abs(x - 2 * Math.round(x / 2)); let m = q.ask.match(/\^\{-(\d)\}\$, with/); if (m) { const k = +m[1], h = 0.5, y = 0.2; return [Math.round((u / v) ** k * (Math.abs(phi(y + h) - phi(y)) / (h * b ** -k))), p ** k - sum(k - 1, (i) => p ** i, 0)]; } m = q.ask.match(/more than (\d+) in/); if (m) { let k = 0, s = 0, t = 1; do { s += t; t *= p; k++; } while (t - s <= +m[1]); return k; } const N = +grab(q.ask, /terms \$n \\le (\d+)/)[0]; const a = u / v; return [sum(900, (n) => a ** n, 0), sum(900, (n) => a ** n, N + 1)]; },
    (q) => code(q, (t) => { const [u, v, b] = saw(t.replace(/\\sum(\d+)\^n/, '\\sum\\left(\\frac{$1}{1}\\right)^n')); return u < v && Number.isInteger(b / 4) && u * b > 2 * v; }),
  ],
  'nowhere-differentiable-proofs': [PROOF, PROOF],
  'equicontinuous-families': [
    (q) => code(q, (t) => (/subsequence/.test(q.ask) ? FAM(t) === 'eb' : FAM(t).includes('e'))),
    (q) => { const d = +grab(q.ask, /(?:guarantees|that) \$\|f\(x\) - f\(y\)\| \\le \\frac\{1\}\{(\d+)\}/)[0]; let m = q.ask.match(/\\le (\d*)\|x - y\|\^\{1\/(\d)/), step; if (m) step = (h) => (m[1] || 1) * h ** (1 / m[2]); else if ((m = q.ask.match(/g\^2 \\le (\d+)/))) step = (h) => Math.sqrt(h * m[1]); else if ((m = q.ask.match(/frac\{(\d*)\\sin.*all \$(\d*)x \+ m/))) step = (h) => h * Math.max(+(m[1] || 1), +(m[2] || 1)); else { m = grab(q.ask, /g'\| \\le (\d*)\$.*\\le \\frac\{1\}\{(\d+)\}\$, with/); step = (h) => h * (m[0] || 1) + 2 / m[1]; } let lo = 0, hi = 1; for (let i = 0; i < 200; i++) { const c = (lo + hi) / 2; if (step(c) <= 1 / d) lo = c; else hi = c; } return like(q.answer, 1 / lo, 1e-5); },
    (q) => { const L = rows(q).map(([, t]) => grab(t, /number (\d+), (\d+)/).map(Number)); let k = L.length; for (const [s, t] of L.toReversed()) k = s + (k - 1) * (t - s); return k; },
  ],
  'arzela-ascoli-proofs': [PROOF, PROOF],
  'existence-without-uniqueness': [
    (q) => { let m = q.ask.match(/x\| \\le (\\frac\{b\}.*?)\$\. What/); if (m) return best((b) => ev(m[1], { b }), 0, 60).value; m = q.ask.match(/x \\le (\d+)\$, \$\|y\| \\le (\d+)/); const a = +m[1], b = +m[2], f = grab(q.ask, /y' = (.*?)\$/)[0]; if (/sqrt/.test(f)) { const [c, k] = grab(f, /^(\d+) \+ (\d*)x\^2/); return Math.min(a, b / (+c + (k || 1) * a * a + b)); } return Math.min(a, b / ev(f, { x: a, y: b })); },
    (q) => { const [c, a, k, T, y] = grab(q.ask, /y' = (\d*)y\^\{(\d)\/(\d)\}.*value of \$y\((\d+)\).*= ([\d.]+)\$\?/), C = +(c || 1), go = (t) => { let z = 1e-12 ** +k; const n = 16000, h = t / n, F = (w) => C * w ** (a / k); z = Math.max(z, (C * h / k) ** k); for (let i = 1; i < n; i++) { const p = F(z), q2 = F(z + (h * p) / 2), r = F(z + (h * q2) / 2), s = F(z + h * r); z += (h * (p + 2 * q2 + 2 * r + s)) / 6; } return z; }; return like(q.fields[0].answer, go(+T), 1e-3) && like(+y, go(T - q.fields[1].answer), 1e-3); },
    PROOF,
  ],
  'bernstein-polynomials': [
    (q) => { const y = rows(q)[0].slice(1).map((t) => Number(t.replaceAll('$', ''))), [p, d] = grab(q.ask, /x = \\frac\{(\d+)\}\{(\d+)\}/); return same(q, bern((t) => y[Math.round(t * (y.length - 1))], y.length - 1, p / d)); },
    (q) => { const d = +grab(q.ask, /at most \$\\frac\{1\}\{(\d+)\}|f\| \\le \\frac\{1\}\{(\d+)\}/).find(Boolean); let m = q.ask.match(/f\(x\) = (\d*)x\^2\$\?/), c, err; if (m) { c = +(m[1] || 1); const top = best((x) => c * x * (1 - x), 0, 1).value; err = (n) => top / n; } else { c = +(grab(q.ask, /\\le (\d*)\|x - y/)[0] || 1); m = q.ask.match(/at \$x = \\frac\{(\d+)\}\{(\d+)\}/); const v = m ? (m[1] / m[2]) * (1 - m[1] / m[2]) : 0.25; err = (n) => c * Math.sqrt(v / n); } return least((n) => err(n) <= (1 / d) * (1 + 1e-10), 1e9); },
    (q) => { const [n, f, p, d] = grab(q.ask, /B_\{(\d+)\}\$ of \$f\(x\) = (.*?)\$ at \$x = \\frac(?:\{(\d+)\}\{(\d+)\}|12)/); return bern((x) => ev(f.replace('\\frac12', '\\frac{1}{2}'), { x }), +n, p ? p / d : 0.5); },
  ],
  'weierstrass-proofs': [PROOF, PROOF],
  'dense-algebras': [
    (q) => code(q, ALG),
    (q) => { const [s, a, b] = grab(q.ask, /f\(x\) = (.*?)\$ on \$\[(-?\d+), (\d+)\]/), f = (x) => ev(s, { x }); if (a === '-1') return best((x) => Math.abs(f(x) - f(-x)) / 2, 0, 1).value; const m = q.ask.match(/p\((\d+)\) = 0/); return m ? Math.abs(f(+m[1])) : Math.abs(f(0) - f(+b)) / 2; },
  ],
  'stone-weierstrass-proofs': [PROOF, PROOF],
  'escaping-area': [
    (q) => { const [f, g] = grab(q.ask, /f_n\(x\) = (.*?)\$ and \$g\(x\) = (.*?)\$/), n = 1e6; return like(q.answer, crowd((x) => ev(f, { x, n }) * ev(g, { x }), 0, 1, 40), 1e-3); },
    (q) => { const s = grab(q.ask, /s_n\(x\) = (.*?)\$\. Let/)[0], slope = (n, h) => (ev(s, { x: h, n }) - ev(s, { x: -h, n })) / (2 * h); return like(q.fields[0].answer, slope(1e12, 1e-3), 2e-3) && like(q.fields[1].answer, slope(3, 1e-6), 1e-4); },
    (q) => { const [pre, hi, body] = grab(q.ask, /\$(n?)\\int_0\^(\\infty|n|1)(.*?)(?:\\,)?dx\$/), n = /frac\{\d*x\}\{n\^2\}/.test(body) ? 1000 : 1e5, F = (x) => ev(body, { x, n }) * (pre ? n : 1); const top = hi === '1' ? 1 : hi === 'n' ? 320 : /arctan/.test(body) ? 1e7 : 60 * n; return like(q.answer, crowd(F, 0, top, 60), 3e-3); },
  ],
  'function-space-theorems': [PROOF, PROOF],
};
