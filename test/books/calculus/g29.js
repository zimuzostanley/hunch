// Chapter 29, third pass. Terms are summed, ratios and roots are taken far out, and proofs are checked line by line with numbers.
import { converges, fun, get, quad } from './kit.js';
import { near, only, val } from './dkit.js';
import { range, seq } from './gkit.js';

const num = Number, body = (s) => get(s, /\\sum_\{n=1\}\^\{\\infty\} (.*?)\$/)[0], N = range(400, (i) => i + 1);
/** ln of the nth term, summed safely, for terms with (-1)^n in an exponent. */
const logTerm = (t, n) => { const m = t.match(/^(\d+)\\,(.*)$/); let s = m ? Math.log(num(m[1])) : 0; t = m ? m[2] : t; const w = t.match(/^(.*?) \\cdot (\d+)\^\{\(-1\)\^n\}$/); if (w) { s += (n % 2 ? -1 : 1) * Math.log(num(w[2])); t = w[1]; } const p = t.match(/^n(?:\^\{?(\d+)\}?)? (.*)$/); if (p) { s += num(p[1] ?? 1) * Math.log(n); t = p[2]; } const g = t.match(/^\\left\((.*)\\right\)\^n$/) ?? t.match(/^(\d+)\^n$/); return s + n * Math.log(val(g[1], { n })); };

export default { new: {
  'why-series-tests-work': [
    (q) => { const f = fun(body(q.claim), 'n'), [L] = get(q.lines[4], /tends to \$(.*?)\$/); return near(f(1e9), val(L), 1e-6) && Math.abs(val(L)) > 0.01 && seq(q, [/^Suppose/, /^A single term/, /^And \$S_/, /^Hence/, /^But/]); },
    (q) => { const f = fun(body(q.claim), 'n'), [u] = get(q.lines[0], /< (\\frac\{\d+\}\{n\^\d\})\$/), g = fun(u, 'n'); return N.every((n) => f(n) > 0 && f(n) < g(n)) && converges(body(q.claim)) && seq(q, [/^The bottom/, /^Add up/, /^So \$T\$/, /^A rising/, /^So the totals/]); },
    (q) => { const f = fun(body(q.claim), 'n'), [e, h, L] = get(q.lines[0], /\\frac\{1\}\{n\^(\d)\}\$\. The quotient \$(.*?)\$ tends to (\d+)/), Q = fun(h, 'n'); return [2, 7, 30].every((n) => near(f(n) * n ** num(e), Q(n))) && near(Q(1e7), num(L), 1e-4) && num(get(q.lines[1], /below (\d+)/)[0]) > num(L) && num(e) > 1 && seq(q, [/^Divide/, /^So from/, /^For all/, /^The larger/, /^By comparison/]); },
    (q) => { const f = fun(body(q.claim), 'n'), top = val(get(q.claim, /at most \$(.*?)\$/)[0]), s = N.reduce((a, n) => a + f(n), 0), I = val(get(q.lines[3], /dx = (.*?)\$/)[0]); return s < top && near(quad(f, 1, Infinity), I) && near(top, f(1) + I) && seq(q, [/^Put/, /^The strip/, /^Add up/, /^However/, /^With/]); },
    (q) => { const t = get(q.ask, /\\sum_\{n=1\}\^\{\\infty\} (.*)\$\?$/)[0], n = 1e6, R = [n, n + 1].map((m) => logTerm(t, m + 1) - logTerm(t, m)), root = logTerm(t, n) / n, same = Math.abs(R[0] - R[1]) < 1e-3; return only(q, (o) => (/decides nothing/.test(o) ? !same : same) && (root < 0 ? /converges$/ : /diverges$/).test(o)); },
    (q) => { const L = val(get(q.claim, /\\to (.*?)\$\. Then/)[0]), R = val(get(q.lines[0], /r = (.*?)\$/)[0]); return L < R && R < 1 && seq(q, [/^Choose/, /^The ratios/, /^From there/, /^The numbers/, /^By comparison/]); },
  ],
  'what-signs-save': [
    (q) => { const [n, A, m, B] = get(q.ask, /first (\d+) terms is (-?[\d.]+), and that of the first (\d+) terms is (-?[\d.]+)\. Where/).map(num); /* two extreme ways to go on: hardly any more, or nearly equal terms */ const g = Math.abs(B - A), dir = Math.sign(A - B), run = (k) => { let s = B, t = g * k, d = dir; for (let i = 0; i < 4000; i++) { s += d * t; d = -d; t *= k; } return s; }, S = [run(0.001), run(0.5), run(0.999)]; return m === n + 1 && only(q, (o) => { const v = o.match(/Between (-?[\d.]+) and (-?[\d.]+)$/), w = o.match(/^It is (smaller|larger) than (-?[\d.]+)/); return v ? S.every((s) => s > num(v[1]) - 1e-3 && s < num(v[2]) + 1e-3) : w ? S.every((s) => (w[1] === 'smaller' ? s < num(w[2]) : s > num(w[2]))) : false; }); },
    (q) => { const b = fun(get(q.lines[0], /b_n = (.*?)\$/)[0], 'n'); return N.every((n) => b(n) > b(n + 1) && b(n + 1) > 0) && b(1e9) < 1e-6 && seq(q, [/^Write/, /the even totals rise|The even totals rise/, /^For the odd/, /^So the even/, /^Neighbouring/]) && (/absolutely/.test(q.steps[2]) ? b(2e6) / b(1e6) < 0.3 : b(2e6) / b(1e6) > 0.45); },
    (q) => { const f = fun(body(q.claim), 'n'), g = fun(get(q.lines[0], /\\le (.*?)\$/)[0], 'n'); return N.every((n) => Math.abs(f(n)) <= g(n) + 1e-12) && seq(q, [/^Its terms/, /^Now put/, /^So \$0/, /^Finally/]); },
    (q) => { const alt = /b_n = /.test(q.claim); let b; if (alt) { const [x, y] = get(q.claim, /b_n = (.*?)\$ for odd \$n\$ and \$b_n = (.*?)\$ for even/).map((s) => fun(s, 'n')); b = (n) => (n % 2 ? x : y)(n); } else b = fun(get(q.claim, /\(-1\)\^n(.*?)\$ converges/)[0], 'n'); const tail = [1000, 1001, 1002].map((n) => b(n)), falls = tail[0] > tail[1] && tail[1] > tail[2], zero = b(1e9) < 1e-6 && b(1e9 + 1) < 1e-6, truth = falls && zero; const says = /converges\.$/.test(q.lines.at(-1)); if (q.bad < 0) return truth && says; return truth !== says && q.bad === (/and the \$b_n|, and they tend/.test(q.lines[1]) ? 1 : 2) && (alt ? /get smaller/ : zero ? /although/ : /tend to 0/).test(q.because[q.right]); },
  ],
} };
