import { PROOF, asFraction, assert, ev, grab, math, nums, range, same, sum } from './kit.js';
const rows = (q) => q.show.table.rows, code = (q, ok) => Number(rows(q).filter(([, t]) => ok(t)).map(([i]) => i).join('') || 0);
/** A sequence written with (-1)^n, at a large index of either parity. */
const at = (f, n, more = {}) => ev(f.replaceAll('(-1)^n', n % 2 ? '(-1)' : '(1)'), { n, ...more });
/** The number L in |x_n - L|, which may be printed as |x_n + 3| or |x_n|. */
const centre = (ask, x) => { const m = ask.match(new RegExp(`\\|${x}(?: ([-+]) (\\d+))?\\|`)); return m[2] ? (m[1] === '-' ? 1 : -1) * m[2] : 0; };
const val = (q) => (q.kind === 'num' ? q.answer : q.fields[0].answer / q.fields[1].answer);
const close = (q, x, e) => { assert.ok(Math.abs(val(q) - x) <= e * Math.max(1, Math.abs(x)), `${val(q)} against ${x}`); return true; };
/** true or false by the wording of a claim: [pattern, truth]. */
const table = (list) => (t) => { const hit = list.filter(([re]) => re.test(t)); assert.equal(hit.length, 1, `${hit.length} rules for ${t}`); return hit[0][1]; };
const MUST = table([[/^If \$x_n \\to .* and \$x_n \+ y_n/, true], [/^If \$x_n \+ y_n/, false], [/or \$y_n \\to 0/, false], [/\|y_n\| \\le/, true], [/converges, then \$\\lim x_n </, false], [/\\lim x_n >/, true], [/\\lim x_n \\ge/, false], [/^If \$\|x_n\| \\to [1-9]/, false], [/\|x_n\| \\to 0/, true], [/for every sequence/, false], [/x_\{2n\}/, true], [/^If \$x_\{n \+/, false], [/^If \$x_n\$ converges, then \$x_\{n/, true]]);
const LIMSET = (t) => { if (/empty|rationals|infty|^\$\(/.test(t)) return false; if (/k \\in/.test(t)) return t.includes('\\{0\\}'); return true; };
const NEAR = table([[/^\$\\sqrt/, 'step'], [/\\frac\{1\}\{\d+n\}\$$/, 'step'], [/\d+\^n\}\$$/, 'both'], [/\(-1\)\^n\}\{n\}/, 'both'], [/\+ \(-1\)\^n\$$/, ''], [/^\$\d+\\log n/, 'step'], [/\\sin/, 'step'], [/^\$\\frac\{\d+n \+ 1\}/, 'both'], [/n\^\{\d+\}\}\$$/, 'both']]);
const LN = { '\\log(\\log n)': (L) => Math.log(Math.log(L)) , '\\log n': (L) => Math.log(L), '(\\log n)^5': (L) => 5 * Math.log(L), '\\sqrt n': (L) => L / 2, 'n^{1/3}': (L) => L / 3, n: (L) => L, 'n\\log n': (L) => L + Math.log(L), 'n^2': (L) => 2 * L, 'n^{10}': (L) => 10 * L, '1.01^n': (L) => Math.exp(L) * Math.log(1.01), '2^n': (L) => Math.exp(L) * Math.log(2), '3^n': (L) => Math.exp(L) * Math.log(3), 'n2^n': (L) => Math.exp(L) * (Math.log(2) + 1e-6), 'n!': (L) => Math.exp(L) * (L - 1), 'n^n': (L) => Math.exp(L) * L, '2^{n^2}': (L) => Math.exp(2 * L) * Math.log(2), 'e^{\\sqrt n}': (L) => Math.exp(L / 2), 'n^{\\log n}': (L) => L * L };

export default {
  'from-some-point-on': [
    (q) => { const [f] = grab(q.ask, /x_n = (.*?)\$/), [e] = grab(q.ask, /varepsilon = ([\d.]+)/).map(Number), L = centre(q.ask, 'x_n'); let last = 0; for (let n = 1; n < 3000; n++) if (!(Math.abs(at(f, n) - L) < e - 1e-11)) last = n; return last + 1; },
    (q) => { const L = centre(q.ask, 'x_n'), s = q.ask, B = 1e8, want = /^There is \$M\$ such/.test(s) ? 'exact' : /^For every \$\\varepsilon > 0\$ there/.test(s) ? 'limit' : /infinitely many|and every \$M\$/.test(s) ? 'often' : 'bounded';
      return code(q, (t) => { const m = t.match(/^\$(-?\d+)\$ for \$n \\ge/), d = [B, B + 1].map((n) => (m ? +m[1] : at(math(t)[0], n)) - L); return { exact: d.every((x) => x === 0), limit: d.every((x) => Math.abs(x) < 1e-6), often: d.some((x) => Math.abs(x) < 1e-6), bounded: d.every((x) => Math.abs(x) < 100) }[want]; }); },
    (q) => { const s = centre(q.ask, 'x_n'), t = centre(q.ask, 'y_n'), [p, u] = grab(q.ask, /\| \\le \\frac\{(\d+)\}\{n\}\$ and .*?\| \\le \\frac\{(\d+)\}/).map(Number), [e] = grab(q.ask, /\| \\le ([\d.]+)\$ is/).map(Number); const bad = (n) => Math.max(...[-1, 1].flatMap((i) => [-1, 1].map((j) => Math.abs((s + (i * p) / n) * (t + (j * u) / n) - s * t)))) > e + 1e-11; let n = 1; while (bad(n)) n++; return n; },
  ],
  'limit-first-proofs': [PROOF, PROOF],
  'limits-of-expressions': [
    (q) => { const [f] = grab(q.ask, /infty\}\\left\((.*)\\right\)(?:\^\{1\/n\})?\$/); if (/1\/n/.test(q.ask)) return close(q, ev(f, { n: 290 }) ** (1 / 290), 0.08); const g = (n) => ev(f, { n }); return close(q, 2 * g(40000) - g(20000), 1e-4); },
    (q) => { const [f, u, g, w] = grab(q.ask, /^\$(.*?) \\to (-?\d+)\$ and \$(.*?) \\to (-?\d+)\$/), h = (s, x, y) => ev(s.replaceAll('_n', ''), { x, y }), a = h(f, 1, 0), b = h(f, 0, 1), c = h(g, 1, 0), d = h(g, 0, 1), D = a * d - b * c; return [(u * d - b * w) / D, (a * w - u * c) / D]; },
    (q) => { const [e, L, m] = grab(q.ask, /within \$([\d.]+)\$ of (\d+) and .* of (\d+)\. What/).map(Number); return Math.max(...[-1, 1].flatMap((i) => [-1, 1].map((j) => Math.abs((L + i * e) / (m + j * e) - L / m)))); },
  ],
  'limit-law-proofs-deep': [PROOF, PROOF],
  'order-and-squeeze': [(q) => code(q, MUST), PROOF, PROOF],
  'recursive-limits': [
    (q) => { const [s] = grab(q.ask, /x_1 = (\d+)/), [f] = grab(q.ask, /x_\{n \+ 1\} = (.*?)\$/); let x = +s; for (let i = 0; i < 4000; i++) x = ev(f.replaceAll('x_n', 'x'), { x }); return x; },
    (q) => { const [f] = grab(q.ask, /x_\{n \+ 1\} = (.*?)\$/), [s] = grab(q.ask, /x_1 = (-?[\d.]+)/), g = f.replace('x_n', 'x'), c = ev(g, { x: 0 }), run = (x) => { for (let i = 0; i < 6000 && Math.abs(x) < 1e3; i++) x = x * x + c; return x; }; let lo = 0, hi = 5; for (let i = 0; i < 45; i++) { const m = (lo + hi) / 2; if (Math.abs(run(m)) < 1e3) lo = m; else hi = m; } return [run(+s), Math.round(lo * 1e6) / 1e6]; },
    (q) => { const [w] = grab(q.ask, /> (\d+)\$/).map(Number), [d] = grab(q.ask, /10\^\{-(\d+)\}/).map(Number); let l = 0, n = 0; while (l >= -d) { l = 2 * l - Math.log10(2 * w); n++; } return n; },
  ],
  'monotone-proofs': [PROOF, PROOF],
  'subsequential-limits': [
    (q) => { const [f] = grab(q.ask, /x_n = (.*?) \+ \\frac\{\d+\}\{n\}\$/), v = range(400, (n) => at(f, n + 1)).sort((a, b) => a - b); return v.filter((x, i) => !i || x - v[i - 1] > 1e-7).length; },
    (q) => rows(q).filter(([n, x]) => rows(q).every(([m, y]) => m <= n || y <= x)).map(([n]) => n).join(' '),
    (q) => code(q, LIMSET),
  ],
  'subsequence-proofs': [PROOF, PROOF],
  'cauchy-or-not': [
    (q) => { const [C, b, d] = grab(q.ask, /\\le (?:(\d+)\\cdot)?(\d+)\^\{-n\}.*10\^\{-(\d+)\}/).map((x) => Number(x ?? 1)); const tail = (n) => sum(400, (i) => C * b ** -i, n); let n = 0; while (tail(n) >= 10 ** -d * (1 - 1e-9)) n++; return n; },
    (q) => code(q, (t) => { const k = NEAR(t); return /although/.test(q.ask) ? k === 'step' : /are Cauchy/.test(q.ask) ? k === 'both' : k !== ''; }),
    (q) => { if (/sqrt/.test(q.ask)) { const [e, n] = grab(q.ask, /= (\d+)\$\. For \$n = (\d+)/).map(Number); let m = n; while (Math.sqrt(m) - Math.sqrt(n) < e - 1e-11) m++; return m; } if (/log/.test(q.ask)) { const [n, c] = grab(q.ask, /n = (\d+)\$.*\\log (\d+)\$\?/).map(Number); return n * c; } const [n, k] = grab(q.ask, /after \$n = (\d+).*\\ge (\d+)\$/).map(Number); let m = n, got = 0; while (got < k) { m *= 2; got += 0.5; } return m; },
  ],
  'cauchy-proofs': [PROOF, PROOF],
  'limsup-liminf': [
    (q) => { const [f] = grab(q.ask, /x_n = (.*?)\$/), v = range(4, (i) => Math.round(at(f, 4e6 + i) * 1e3) / 1e3); return [Math.max(...v), Math.min(...v)]; },
    (q) => { const [x, y] = grab(q.ask, /values \$(.*?)\$.*repeats \$(.*?)\$/).map((s) => s.split(',\\ ').map(Number)), p = range(60, (i) => [x[i % x.length], y[i % y.length]]); return [Math.max(...p.map(([a, b]) => a + b)), Math.max(...p.map(([a, b]) => a * b))]; },
    (q) => { const [s] = grab(q.ask, /repeat \$(.*?)\$ for/), f = s.split(',\\ ').map((x) => ev(x)); return [Math.max(...f), Math.exp(sum(f.length, (i) => Math.log(f[i - 1])) / f.length)]; },
  ],
  'limsup-proofs': [PROOF, PROOF],
  'growth-and-averages': [
    (q) => [...q.ask.matchAll(/([A-D]) = (.*?)\$/g)].map((m) => { assert.ok(LN[m[2]], m[2]); return [m[1], LN[m[2]](200)]; }).sort((a, b) => a[1] - b[1]).map((x) => x[0]).join(' '),
    (q) => code(q, (t) => { const s = math(t)[0]; let m = s.match(/^(.*) \\sim (.*)$/); if (m) return Math.abs(ev(m[1], { n: 1e100 }) / ev(m[2], { n: 1e100 }) - 1) < 0.05; m = s.match(/^(.*) = ([oO])\((.*)\)$/); const g = (n) => ev(m[1], { n }) / ev(m[3], { n }); return m[2] === 'o' ? g(1e6) < 0.02 : g(100) <= g(50) * 1.0001; }),
    (q) => { const [p] = grab(q.ask, /repeats \$(.*?)\$/), v = p.split(',\\ ').map(Number); return same(q, v.reduce((a, b) => a + b, 0) / v.length); },
    (q) => { const twice = (g, n) => 2 * g(2 * n) - g(n); let m = q.ask.match(/\{n\^\{(\d+)\}\}\\sum_\{j = 1\}\^n\((.*?)\)(?:\^\{(\d+)\})?\$/); if (m) return close(q, twice((n) => sum(n, (j) => ev(m[2], { j }) ** +(m[3] || 1)) / n ** +m[1], 4000), 2e-3); if (/dots/.test(q.ask)) { const [p, d, a] = grab(q.ask, /1\^\{(\d+)\/(\d+)\}.*\}\{(\d*)n\^/); return close(q, twice((n) => sum(n, (j) => (j / n) ** (p / d)) / n / (+a || 1), 20000), 1e-3); } const [d, k] = grab(q.ask, /\\frac\{1\}\{(\d+)\^n n(?:\^\{(\d+)\})?\}/), [a] = grab(q.ask, /\\sum_\{j = 1\}\^n (?:(\d+)\\cdot )?\d+\^j/); return close(q, twice((n) => sum(n, (j) => (+a || 1) * d ** (j - n) * (j / n) ** +(k ?? 1)), 20000), 1e-3); },
    (q) => { const [k, f, lead] = grab(q.ask, /\\frac\{1\}\{n\^\{(\d+)\}\}\\left\(\\sum_\{j = 1\}\^n\((.*?)\)\^\{\d+\} - (.*?)\\right\)/), g = (n) => (sum(n, (j) => ev(f, { j }) ** +k) - ev(lead, { n })) / n ** +k, a = g(500), b = g(1000), c = g(2000); return close(q, (8 * c - 6 * b + a) / 3, 0.02); },
    (q) => { const [m] = grab(q.ask, /lengths (\d+)/).map(Number), [a, b] = grab(q.ask, /are \$(-?\d+)\$ in .* and \$(-?\d+)\$ in/).map(Number); let s = 0, n = 0; const ends = []; for (let k = 1; k <= 24; k++) { s += m ** k * (k % 2 ? a : b); n += m ** k; ends.push(s / n); } return [Math.max(...ends.slice(-2)), Math.min(...ends.slice(-2))]; },
  ],
  'averages-proofs': [PROOF, PROOF],
  'slow-decay': [
    (q) => { const [f] = grab(q.ask, /x_\{n \+ 1\} = (.*?)\$/), g = (x) => ev(f.replaceAll('x_n', 'x'), { x }); const up = q.ask.match(/\\frac\{x_n\^\{(\d+)\}\}\{n\}/); if (up) return close(q, g(200) ** +up[1] - 200 ** +up[1], 0.05); const [p] = grab(q.ask, /\\lim n\\,x_n(?:\^\{(\d+)\})?\$/), e = +(p ?? 1), x = e === 1 ? 1e-5 : e === 2 ? 1e-3 : 5e-3; return close(q, 1 / (g(x) ** -e - x ** -e), 2e-3); },
    (q) => { const [l, c] = grab(q.ask, /length ([\d, ]+) cost ([\d, ]+)\./).map((s) => s.split(', ').map(Number)), a = [0]; let m = Infinity; for (let n = 1; n <= 400; n++) { a[n] = Math.min(...l.map((k, i) => (n >= k ? a[n - k] + c[i] : Infinity))); m = Math.min(m, a[n] / n); } return same(q, m); },
    (q) => { const slow = /\((\\sqrt n|\\log n|n\^\{1\/3\}|\\sqrt\{\\log n\})\)/g, phase = range(20001, (i) => (i * 2 * Math.PI) / 20000); if (/smallest and largest/.test(q.ask)) { const [f] = grab(q.ask, /x_n = (.*?)\$,/), v = phase.map((u) => ev(f.replace(slow, '(u)'), { u })); return [Math.min(...v), Math.max(...v), 1]; } if (/one interval or two/.test(q.ask)) { const [f] = grab(q.ask, /x_n = (.*?)\$/), g = f.replace(slow, '(u)'), hit = new Set(); for (const n of [2, 3]) for (const u of phase) hit.add(Math.floor(at(g, n, { u }) * 50 + 1e-6)); const v = [...hit].sort((a, b) => a - b), gaps = v.filter((x, i) => i && x - v[i - 1] > 3).length; const len = Math.round((v.length / 50) * 2) / 2; return [len, gaps + 1]; } const [f] = grab(q.ask, /x_n = (.*?)\$/), v = range(1001, (i) => ev(f.replaceAll('t_n', 't'), { t: i / 1000 })); return [Math.min(...v), Math.max(...v)]; },
  ],
  'sequence-theorems': [PROOF, PROOF],
};
void asFraction; void nums;
