// Chapter 29, deeper pass. Sums are really added up, and convergence is judged by whether late blocks keep shrinking.
import { fun, get } from './kit.js';
import { assert, firstBad, flawIs, near, only, val } from './dkit.js';

const num = Number, far = (h, m) => { let s = 0; for (let k = 0; k < 64; k++) { const n = m * (1 + (k + 0.5) / 64); s += (h(n, 1) + h(n, -1)) / 2; } return (s * m) / 64; }, block = (f, a, b) => { let s = 0; for (let n = a; n < b; n++) s += f(n); return s; };
/** Do the totals settle? The blocks [M, 2M) must shrink by a clear factor. */
const settles = (f) => { const M = [2048, 8192, 32768].map((m) => Math.abs(block(f, m, 2 * m))); return M.every(Number.isFinite) && M[2] < 1e-3 || (M[2] < 0.93 * M[1] && M[1] < 0.93 * M[0]); };
const T = (s, v = 'n') => fun(s.replace(/\\left|\\right/g, '').replace(/\(-1\)\^n/g, '\\cos(\\pi n)').replace(/\\(sin|cos)\((\d*)a_n\)/g, (_, w, k) => `\\${w}(${k || 1}*n)`), v);
const series = (s) => { const [i, lo, f] = get(s, /\\sum_\{([nk])=(\d)\}\^\{\\infty\} (.*?)\$/); return [T(f, i), num(lo)]; };

export default {
  'sums-as-limits': [
    (q) => { const [f] = get(q.ask, /S_n = (.*?)\$ for/), k = num(q.ask.match(/a_\{(\d)\}/)[1]), F = fun(f, 'n'); return { near: [F(k) - F(k - 1), F(1e9)], tol: 1e-5 }; },
    (q) => { let m; if ((m = q.ask.match(/takes (\d+) mg .* removes ([\d.]+)%/))) { let x = 0; for (let i = 0; i < 2000; i++) x = (x + num(m[1])) * (1 - num(m[2]) / 100); return { near: x, tol: 1e-5 }; } if ((m = q.ask.match(/removes ([\d.]+)% .* is ([\d.]+) mg/))) return { near: (num(m[2]) * num(m[1])) / 100, tol: 1e-5 }; m = q.ask.match(/0\.(\d)\\overline\{(\d\d)\}/); return { near: num(`0.${m[1]}${m[2].repeat(7)}`), tol: 1e-9 }; },
    (q) => { const [f] = series(q.ask), M = 200000, s = block(f, 1, M), tail = M * f(M); return { near: s + tail, tol: 2e-4 }; },
    (q) => { const pos = /positive/.test(q.ask), g = q.ask.match(/about \$\\sum (.*)\$\?/)[1], ex = [(n) => n ** -2, (n) => n ** -4, (n) => 0.3 * n ** -1.2, (n) => 1 / (n * n + 5)]; if (!pos) ex.push((n, e) => e / Math.sqrt(n), (n, e) => e / n ** 0.25, (n, e) => e / n); // e is $(-1)^n$
      const trig = /\\(sin|cos)/.test(g), F = (a) => { const s = g.replace(/\\left|\\right/g, '').replace(/\(-1\)\^n/g, '(w)').replace(/a_n/g, '(a)'); return (n, e) => val(s, { n, w: e, a: a(n, e) }); }; void trig; const w = ex.map((a) => { const h = F(a); const at = a(9, 1) === a(9, -1) ? 200 : 30, M = [2 ** at, 2 ** (at + 3)].map((m) => Math.abs(far(h, m))); // so far out that only the slowest power counts; the alternating ones cancel in pairs, and further out rounding would hide the rest
        return M[1] < 0.87 * M[0] || M[1] < 1e-2; }), i = w.every(Boolean) ? 0 : w.some(Boolean) ? 2 : 1; return only(q, (o) => o === ['It must converge', 'It must diverge', 'It can do either, depending on $a_n$'][i]); },
  ],
  'fast-enough': [
    (q) => { const [f] = series(q.ask), size = (at) => Math.max(...[at, at + 1, at + 2].map((n) => Math.abs(f(n)))), i = size(1e12) > 0.9 * size(1e6) && size(1e6) > 1e-6 ? 3 : settles((n) => Math.abs(f(n))) ? 0 : settles(f) ? 1 : 2; return only(q, (o) => [/so does the sum/, /but the sum of the sizes does not/, /although/, /because its terms/][i].test(o)); },
    (q) => { const [b] = get(q.ask, /\\frac\{\(-1\)\^\{n-1\}\}\{(.*?)\}\$ is/), e = num(q.ask.match(/\\frac\{1\}\{(\d+)\}/)[1]), B = fun(b, 'n'); let n = 0; while (1 / B(n + 1) > 1 / e + 1e-15) n++; return n; },
    (q, a) => { const f = q.ask.match(/\\infty\} (.*?)\$/)[1], at = (p, n) => Math.log(val(f, { n, p })), slope = (p) => (at(p, 1e6 * 2) - at(p, 1e6)) / Math.log(2); return near(slope(a[0]), -1, 2e-2) && slope(a[0] + 0.2) < -1.02; },
    (q, a) => { const m = q.ask.match(/\\frac\{(?:n(?:\^\{?(\d+)\}?)?\\,)?\((\d)n\)!\}\{(?:\d+\\,)?(.*?)\\,x\^n\}/), lf = (n) => { let s = 0; for (let i = 2; i <= n; i++) s += Math.log(i); return s; }, k = num(m[2]), bot = [...m[3].matchAll(/\((\d?)n!?\)!?(?:\^(\d))?|(n!)/g)].flatMap((z) => Array(num(z[2] || 1)).fill(num(z[1] || 1))), L = (n) => lf(k * n) - bot.reduce((s, j) => s + lf(j * n), 0), M = 20000; assert.equal(bot.reduce((x, y) => x + y, 0), k); return near(Math.exp(L(M + 1) - L(M)), a[0], 1e-3); },
    (q) => { const f = fun(q.claim.match(/\\infty\} (.*?)\$/)[1], 'n'), g = (n) => f(n), conv = settles(g); const bad = firstBad(q, (l) => { let m; if (/tend to 0\.$/.test(l) || /little below 1|care to name/.test(l)) return true; if (/totals must settle|ratio test/.test(l)) return false; if ((m = l.match(/term by \$\\frac\{1\}\{(.*?)\}\$ gives .* (\d+)\.$/))) return near(f(1e7) * val(m[1], { n: 1e7 }), num(m[2]), 1e-2); if ((m = l.match(/\\sum \\frac\{1\}\{(.*?)\}\$ (con|di)verges/))) return settles((n) => 1 / val(m[1], { n })) === (m[2] === 'con'); return /series converges/.test(l) === conv; }); return flawIs(q, bad, bad === 2 ? (/ratio test/.test(q.lines[2]) ? /ratios tend to 1/ : /still add up without limit/) : /has been forgotten/); },
    (q, a) => { const [p, r, f] = get(q.ask, /\\sum_\{k=(\d*)n\+1\}\^\{(\d+)n\} (\\frac.*?)\$ tends/), F = fun(f, 'k'), n = 60000; return near(block(F, num(p || 1) * n + 1, num(r) * n + 1), Math.log(a[0]), 1e-3); },
    (q, a) => { const [p, n, k, c] = get(q.ask, /order: (\d+) positive, (\d+) negative.* by (\d+)\. The new sum is \$(\d+)\\ln/).map(num); let [s, o, e] = [0, 1, 2]; for (let i = 0; i < 40000; i++) { for (let j = 0; j < p; j++, o += 2) s += 1 / o; for (let j = 0; j < n; j++, e += 2) s -= 1 / e; } return near((s * k) / c, Math.log(a[0]), 1e-4); },
  ],
};
