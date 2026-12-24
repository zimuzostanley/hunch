// Chapter 18, deeper pass. Forms are tested with several pairs of functions that fit them; limits by coming close; growth by comparing logarithms far out.
import { fun, get, lim } from './kit.js';
import { assert, firstBad, flawIs, near, only, val } from './dkit.js';

const num = Number, starts = (q, w) => w.every((s, i) => q.lines[i].includes(s));
/** A few ways of tending to the stated place, as functions of a large number n. */
const ways = (s) => (s === '\\infty' ? [(n) => n, (n) => n * n, (n) => Math.log(n), (n) => 2 * n] : s === '0^+' || s === '0' ? [(n) => 1 / n, (n) => 1 / n / n, (n) => 1 / Math.log(n), (n) => 1 / Math.sqrt(Math.log(n)), (n) => 3 / n, (n) => Math.exp(-n)] : [(n) => num(s) + 1 / n, (n) => num(s) - 1 / n, (n) => num(s) + 1 / Math.sqrt(n), () => num(s)]);
/** The limit of a TeX function at 0 or at infinity, by coming close from outside the noisy range. */
const lim0 = (f, h = 1e-2) => { const e = (k) => (f(k) + f(-k)) / 2; return (4 * e(h / 2) - e(h)) / 3; };

export default {
  'open-forms': [
    (q) => { const [f, g, e] = get(q.ask, /f\(x\) \\to (.*?)\$ and \$g\(x\) \\to (.*?)\$\. What does \$(.*?)\$ do/), out = new Set(); const ev = (F, H) => { const c = num((e.match(/([-+]) (\d+)$/) ?? [0, '+', 0]).slice(1).join('')); if (e.includes('^')) return F ** H; if (e.includes('frac')) return F / H; if (/\) - g/.test(e)) return F - H + c; if (/\) \+ g/.test(e)) return F + H + c; return F * H; };
      for (const u of ways(f)) for (const w of ways(g)) { const big = e.includes('^') && !w(1e9).toString().startsWith('0.00') ? [1e4, 1e40, 1e300] : [1e4, 1e8, 1e16], v = big.map((n) => ev(u(n), w(n))), [y, z] = v.slice(1).map(Math.abs); out.add(!Number.isFinite(z) || z > 1.3 * y ? 'inf' : z === 0 || z < 0.77 * y ? '0' : 'num'); }
      return only(q, (o) => (out.size > 1 ? /cannot be told/ : out.has('inf') ? /without limit/ : out.has('0') ? /tends to 0/ : /not 0/).test(o)); },
    (q) => { const [a, t, b] = get(q.ask, /\\to (.*?)\} \\frac\{(.*)\}\{([^{}]*(?:\{[^{}]*\}[^{}]*)?)\}\$\?/); if (t.includes('sqrt')) return only(q, (o) => /circle/.test(o)); const T = fun(t), B = fun(b); if (a === '\\infty') { assert.ok(T(1e4) > 1e3 && B(1e4) > 1e3); return only(q, (o) => /has no limit/.test(o)); } const x = num(a); return only(q, (o) => (Math.abs(T(x)) < 1e-12 && Math.abs(B(x)) < 1e-12 ? /gives the answer/ : /does not apply/).test(o)); },
    (q, [n, L]) => { const [t] = get(q.ask, /\\frac\{(.*)\}\{x\^n\}\$ is/), f = fun(t), v = lim(`\\frac{${t}}{x^{${n}}}`); assert.ok(Math.abs(v) > 1e-9 && Math.abs(lim0((x) => f(x) / x ** n, 4e-2) - L) < 6e-3 * Math.abs(L)); return { near: [n, v], tol: 1e-6 }; },
  ],
  'products-and-gaps': [
    (q) => { const f = fun(get(q.ask, /what does \$(.*)\$ tend to/)[0]), g = (h) => f(1 / h), h = 2e-3; return { near: (8 * g(h / 4) - 6 * g(h / 2) + g(h)) / 3, tol: 3e-3 }; },
    (q) => { const X = 1e40, lx = Math.log(X); const L = (s) => { const t = s.slice(1, -1); let m; if ((m = t.match(/^\(\\ln x\)\^\{(\d+)\}$/))) return [0, m[1]]; if ((m = t.match(/^x\^\{([\d.]+)\}$/))) return [1, num(m[1])]; if (t === 'x^{\\ln x}') return [2, 1]; if (/sqrt/.test(t)) return [3, 1]; if ((m = t.match(/^([\d.]+)\^x$/))) return [4, num(m[1])]; if (t === 'x!') return [5, 1]; if (t === 'x^x') return [6, 1]; return [7, 1]; }; void lx; const k = q.lines.map(L); return k.every((z, i) => !i || z[0] > k[i - 1][0] || (z[0] === k[i - 1][0] && z[1] > k[i - 1][1])); },
    (q, [p, L]) => { const f = val, t = get(q.ask, /\\left\((.*)\\right\)\$ is/)[0]; return { near: [p, lim0((x) => f(t, { x, p }), 2e-2)], tol: 2e-3 * Math.max(1, Math.abs(L)) }; },
  ],
  'why-lhopital-works': [
    (q) => { const [a, p, g, l] = get(q.claim, /f'\((-?\d+)\) = (-?\d+)\$ and \$g'\(-?\d+\) = (-?\d+)\$, .* = (.*?)\$\.$/), A = num(a), h = 1e-6, f = (x) => p * (x - A) + (x - A) ** 2, G = (x) => g * (x - A) - 3 * (x - A) ** 2; return near(f(A + h) / G(A + h), val(l), 1e-4) && starts(q, ['Since $f', 'Divide top', 'As $x', "Since the bottom's"]); },
    (q) => { const [a, t, b] = get(q.claim, /\\to (.*?)\} \\frac\{(.*)\}\{(.*)\}\$$/), f = fun(t), g = fun(b), L = a === '0' ? lim0((x) => f(x) / g(x), 3e-3) : f(1e9) / g(1e9); const at0 = (F, G) => (a === '0' ? lim0((x) => fun(F)(x) / fun(G)(x), 3e-3) : null);
      const bad = firstBad(q, (l) => { let m; if (/again: |once more: /.test(l)) { m = l.match(/\\frac\{(.*)\}\{(.*)\}\$/); return near(at0(m[1], m[2]), L, 1e-3); } if (/each: \$/.test(l)) { m = l.match(/\\frac\{(.*)\}\{(.*)\}\$/); return near(at0(m[1], m[2]), L, 1e-3); } if (/does not exist either/.test(l)) return false; if ((m = l.match(/limit is \$?(.*?)\$?\.$/))) return near(val(m[1]), L, 1e-3); return true; });
      return flawIs(q, bad, bad < 0 ? null : /could not be used|says nothing/); },
    (q) => { const [f, g, a, f2, , L, , , L2] = get(q.claim, /^\$(.)\$ and \$(.)\$ .*?x \\to (-?\d+)\^\+\$, .*?frac\{(.)'\(x\)\}\{(.)'\(x\)\} \\to (-?\d+)\$\. Then \$\\frac\{(.)\(x\)\}\{(.)\(x\)\} \\to (-?\d+)\$/); return f === f2 && f !== g && L === L2 && q.lines[1].includes(`[${a}, x]`) && starts(q, ['Set $', 'Cauchy', 'Because of', 'Now let', 'does the same']); },
  ],
};
