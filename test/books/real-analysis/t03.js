import { PROOF, assert, ev, gcd, grab, math, range, same, sum } from './kit.js';
const rows = (q) => q.show.table.rows, code = (q, ok) => Number(rows(q).filter(([, t]) => ok(t)).map(([i]) => i).join('') || 0);
const val = (q) => (q.kind === 'num' ? q.answer : q.fields[0].answer / q.fields[1].answer), lowest = (q) => q.kind === 'num' || gcd(q.fields[0].answer, q.fields[1].answer) === 1;
const close = (q, x, e = 1e-5) => { assert.ok(lowest(q), 'not in lowest terms'); assert.ok(Math.abs(val(q) - x) <= e * Math.max(1, Math.abs(x)), `${val(q)} against ${x}`); return true; };
/** The limit of s(n) as n doubles, when s(n) = s + a/n + b/n^2 + ... */
const speed = (s, n) => { const a = s(n), b = s(2 * n), c = s(4 * n); return (8 * c - 6 * b + a) / 3; };
const table = (list) => (t) => { const hit = list.filter(([re]) => re.test(t)); assert.equal(hit.length, 1, `${hit.length} rules for ${t}`); return typeof hit[0][1] === 'function' ? hit[0][1](t.match(hit[0][0])) : hit[0][1]; };
/** Does a positive series converge? Read from the size of its terms: log(term) against log n, then the power of log n. */
const converges = (f) => { const L = (n) => Math.log(f(n)); if (!Number.isFinite(L(1e12))) return true; const p = -(L(1e14) - L(1e10)) / Math.log(1e4); return p; };
const POS = (t) => { const f = math(t)[0].replace(/^\\sum_\{n = \d\}\^\\infty /, ''); if (/^\\log/.test(f)) return false; if (/\}\{[\d.]+\^n\}$/.test(f)) { const [q] = f.match(/\{([\d.]+)\^n\}$/).slice(1); return +q > 1; } let m = f.match(/\\frac\{1\}\{n(?:\(\\log n\)\^\{([\d.]+)\}|\\log n)\}/); if (m) return +(m[1] ?? 1) > 1; m = f.match(/\\frac\{\(\\log n\)\^\{\d\}\}\{n(?:\^\{([\d.]+)\})?\}/); if (m) return +(m[1] ?? 1) > 1; m = f.match(/sqrt n\}\{n(?:\^\{([\d.]+)\})?\}/); if (m) return +(m[1] ?? 1) + 0.5 > 1.0001; return converges((n) => ev(f, { n })) > 1.02; };
/** A rule "x if ..., else y" as a function of n. */
const terms = (t) => { const m = t.match(/^\$a_n = (.*?)\$(?: if \$n\$ is (a power of 2|a square|odd|a multiple of (\d+)), else (?:\$(.*?)\$|0))?$/); assert.ok(m, t); const [, f, when, k, g] = m, hit = (n) => (!when ? true : when === 'odd' ? n % 2 === 1 : when === 'a square' ? Number.isInteger(Math.sqrt(n)) : when === 'a power of 2' ? Number.isInteger(Math.log2(n)) : n % k === 0); return (n) => (hit(n) ? ev(f, { n }) : g ? ev(g, { n }) : 0); };
const grows = (f, a, b) => { let s = 0, u = 0; for (let n = 1; n <= b; n++) { s += f(n); if (n === a) u = s; } return s - u; };
const COND = (t) => { const f = terms(t), conv = grows(f, 2000, 16000) < 0.35 * Math.max(...range(50, (i) => (i + 1) * f(i + 1))) * 0.3 + 1e-9, cond = range(20, (k) => 2 ** (k + 20) * f(2 ** (k + 20))).reduce((a, b) => a + b, 0) < 1e-4; return { conv, cond }; };
const SIGNED = table([[/\(-1\)\^n\}\{n(\^|\})/, true], [/\\sin n/, true], [/\\sin\^2/, false], [/\\right\)\^n/, false], [/\\sqrt n \+/, false], [/\{n \+ \(-1\)/, true], [/\\cos/, true], [/\(n \+ \d+\)/, true], [/b_n/, false]]);
const TRUTH = table([[/a_n \\ge 0\$ and .*a_n\^\{/, true], [/^If \$\\sum a_n\$ converges, so does \$\\sum a_n\^/, false], [/^If \$\\sum a_n\$ converges, so does \$\\sum a_\{/, false], [/^If \$\\sum\|a_n/, true], [/\{\d \+ a_n\}/, true], [/\{\d \+ na_n\}/, false], [/n\^2a_n/, true], [/b_n \\to/, false], [/increases to/, true], [/n\^\{1\//, false], [/decreases/, true], [/\\sim/, false], [/^If \$\\sum a_n\^2/, true]]);

export default {
  'exact-sums-and-tails': [
    (q) => { const [f] = grab(q.ask, /\\infty(.*?)\$/), s = (N) => sum(N, (n) => ev(f, { n })); return close(q, speed(s, 2000), 1e-6); },
    (q) => { const [f] = grab(q.ask, /s_n = (.*?)\$/), [k] = grab(q.ask, /tail \$a_\{(\d+)\}/); return close(q, ev(f, { n: 1e12 }) - ev(f, { n: k - 1 }), 1e-8); },
    (q) => { if (/prod/.test(q.ask)) { const [a, b] = grab(q.ask, /n = (\d+)\}\^\{(\d+)\}/); let p = 1; for (let n = +a; n <= +b; n++) p *= 1 - 1 / n / n; return close(q, p, 1e-10); } const [a, b, f] = grab(q.ask, /n = (\d+)\}\^(?:\{(\d+)\}|\\infty)(.*?)\$/), s = (N) => sum(N, (n) => ev(f, { n }), +a); return close(q, b ? s(+b) : /!/.test(f) ? s(40) : speed(s, 1000), 1e-6); },
  ],
  'series-first-proofs': [PROOF, PROOF],
  'which-series-converge': [
    (q) => code(q, POS),
    (q) => { const [f] = grab(q.ask, /\\infty (.*)\$ converges/), size = (p) => { if (/log n\}$/.test(f)) { const x = +f.match(/^(\d+)/)[1]; return p * Math.log(x); } if (/cos/.test(f)) { const g = (m) => Math.log(ev(f, { n: m, p })), c = +f.match(/frac\{(\d+)/)[1], a = +f.match(/n\^\{?(\d*)/)?.[1] || 1, u = (c / 0.02) ** (1 / a), v = (c / 0.005) ** (1 / a); return -(g(v) - g(u)) / Math.log(v / u); } if (/sqrt/.test(f)) { const b = +f.match(/n\^\{(\d+)\}/)[1]; return (b / 2) * p; } const g = (m) => Math.log(ev(f, { n: m, p })), top = /log/.test(f) ? 2000 / Math.max(1, +f.match(/\\frac\{\d+\}\{n\^\{?(\d*)/)[1] - 1) ** 2 : 1e6; if (/log/.test(f)) { const [a, b] = [f.match(/^n(?:\^\{(\d+)\})?/)?.[1] ?? 1, f.match(/\}\{n(?:\^\{(\d+)\})?\}\\right/)?.[1] ?? 1]; void top; return b * p - a; } return -(g(1e9) - g(1e6)) / Math.log(1e3); }; const c = val(q); assert.ok(Math.abs(size(c) - 1) < 0.02, `size ${size(c)}`); return true; },
    (q) => code(q, (t) => { const { conv, cond } = COND(t); return /converge although \$\\sum a_n\$ diverges/.test(q.ask) ? cond && !conv : /although the condensed/.test(q.ask) ? conv && !cond : conv === cond; }),
  ],
  'comparison-proofs': [PROOF, PROOF],
  'root-ratio-raabe': [
    (q) => { const [f] = grab(q.ask, /\\sum(.*?)\$ converges/), lf = (n) => { let m = f.match(/^\\left\((.*?)\\right\)\^nx\^n$/); if (m) return n * Math.log(ev(m[1], { n })); const lg = (N) => { let s = 0; for (let i = 2; i <= N; i++) s += Math.log(i); return s; }; m = f.match(/\\frac\{\((\d)n\)!\}.*\{(\d+)\^n\}$/); if (m) return lg(m[1] * n) - m[1] * lg(n) - n * Math.log(+m[2]); const a = +(f.match(/\{(\d+)\^n/)?.[1] ?? 1); return n * Math.log(n) - n * Math.log(a) - lg(n); }, k = 4000, root = (2 * (lf(2 * k) - lf(k))) / k - (lf(k) - lf(k / 2)) / (k / 2); const want = Math.exp(-root); const got = val(q); assert.ok(Math.abs(got / want - 1) < 4e-3, `${got} against ${want}`); return true; },
    (q) => { const [s] = grab(q.ask, /repeat \$(.*?)\$ for/), f = s.split(',\\ ').map(Number); let l = 0; for (let i = 0; i < 6000; i++) l += Math.log(f[i % f.length]); return Math.exp(-l / 6000); },
    (q) => { const [k, b] = grab(q.ask, /\\frac\{(\d*)j(?: \+ (\d+))?\}/).map((x) => +(x || 1)); if (/least \$c\$/.test(q.ask)) { const fall = (c) => { let l = 0; for (let j = 1; j <= 8e4; j++) { l += Math.log((k * j + b) / (k * j + c)); if (j === 4e4) l = 0; } return -l / Math.log(2); }; let c = 1; while (fall(c) <= 1.0005) c++; return c; } const [c] = grab(q.ask, /\{\d*j \+ (\d+)\}\\right/).map(Number); let l = 0; for (let j = 40001; j <= 8e4; j++) l += Math.log((k * j + b) / (k * j + c)); return close(q, Math.log(2) / -l, 2e-3); },
  ],
  'root-ratio-proofs': [PROOF, PROOF],
  'signs-that-help': [
    (q) => { const [f] = grab(q.ask, /\\infty(\\frac.*?)\$/), [d] = grab(q.ask, /at most ([\d.]+)\?/), g = (n) => Math.abs(ev(f.replace('(-1)^{n + 1}', '1'), { n })); let n = 0; while (g(n + 1) > +d + 1e-12) n++; return n; },
    (q) => { const [d] = grab(q.ask, /at most ([\d.]+)\?/).map(Number); if (/repeats/.test(q.ask)) { const [s] = grab(q.ask, /repeats \$(.*?)\$/); let t = 0; const M = Math.max(...s.split(',\\ ').map((x) => Math.abs((t += +x)))); let m = 0; while ((2 * M) / (m + 1) > d + 1e-12) m++; return m; } const [x] = grab(q.ask, /x = ([\d.]+)\$/).map(Number), w = /k\^2/.test(q.ask) ? 2 : 1; let m = 0; while (2 / Math.sin(x / 2) / (m + 1) ** w > d) m++; return m; },
    (q) => code(q, SIGNED),
  ],
  'summation-by-parts': [PROOF, PROOF],
  'steering-a-series': [
    (q) => { const [c] = grab(q.ask, /terms of \$(\d+) -/).map(Number), [t] = grab(q.ask, /the sum ([\d.]+):/).map(Number), pos = range(400, (i) => c / (2 * i + 1)), neg = range(400, (i) => c / (2 * i + 2)), runs = []; let s = 0; for (const up of [true, false, true]) { let k = 0; while (up ? s <= t : s >= t) { s += up ? pos.shift() : -neg.shift(); k++; } runs.push(k); } return runs; },
    (q) => { const [c, p, w] = grab(q.ask, /terms of \$(\d+) -.*order: (\d+) positive, (\d+) negative/).map(Number), s = (m) => sum(p * m, (i) => c / (2 * i - 1)) - sum(w * m, (i) => c / (2 * i)); return speed(s, 1000); },
    (q) => { const [c] = grab(q.ask, /terms of \$(\d+) -/).map(Number), [t] = grab(q.ask, /the sum is \$(.*?)\$/), T = ev(t.replace(/\\log(\\frac\{\d+\}\{\d+\})/, '*\\log($1)').replace(/^\*/, '')), [p, w] = q.fields.map((f) => f.answer), s = (m) => sum(p * m, (i) => c / (2 * i - 1)) - sum(w * m, (i) => c / (2 * i)); assert.equal(gcd(p, w), 1); return Math.abs(speed(s, 300) - T) < 1e-4; },
  ],
  'rearrangement-proofs': [PROOF, PROOF],
  'double-sums': [
    (q) => { const [a, b, k] = grab(q.ask, /terms \$(.*?)\$, and .* with \$(.*?)\$\. Find the term \$c_\{(\d)\}/), A = a.split(',\\ ').map(Number), B = b.split(',\\ ').map(Number); let s = 0; A.forEach((x, i) => B.forEach((y, j) => { if (i + j === +k) s += x * y; })); return s; },
    (q) => { const N = 60, inf = 160; let f; if (/a_\{kk\}/.test(q.ask)) { const [c, i0, j0, x] = grab(q.ask, /a_\{kk\} = (\d+)\$.*a_\{(\d)(\d)\} = (-?\d+)\$/).map(Number); f = (i, j) => (i === j ? c : j === i + 1 ? -c : 0) + (i === i0 && j === j0 ? x : 0); } else { const [c, w, m] = grab(q.ask, /\$-(\d+)\$ on the diagonal, \$a_\{ij\} = (\d+)\\cdot(\d+)\^/).map(Number); f = (i, j) => (i === j ? -c : i > j ? w * m ** (j - i) : 0); } const by = (g) => range(N, (i) => range(inf, (j) => g(i + 1, j + 1)).reduce((a, b) => a + b, 0)).reduce((a, b) => a + b, 0); return [by(f), by((j, i) => f(i, j))].map((x) => Math.round(x * 1e6) / 1e6); },
    (q) => { let m = q.ask.match(/\\frac\{(\d+)\}\{(\d+)\^i(\d+)\^j\}/); if (m) return close(q, sum(120, (j) => sum(j, (i) => +m[1] / m[2] ** i / m[3] ** j, 0), 0), 1e-9); m = q.ask.match(/\\frac\{(\d+)\}\{(\d+)\^k(\d+)\^\{n - k\}\}/); if (m) return close(q, sum(150, (n) => sum(n, (k) => +m[1] / m[2] ** k / m[3] ** (n - k), 0), 0), 1e-9); const [f] = grab(q.ask, /\\infty(\\frac.*?)\$/); return close(q, sum(200, (n) => ev(f, { n }), 0), 1e-9); },
  ],
  'double-series-proofs': [PROOF, PROOF],
  'how-close-is-e': [
    (q) => { const [c] = grab(q.ask, /that \$(\d*)s_n\$/), [d] = grab(q.ask, /10\^\{-(\d+)\}/); let n = 1, f = 1; while ((+c || 1) / (n * f) >= 10 ** -d) { n++; f *= n; } return n; },
    (q) => { const [f] = grab(q.ask, /\\infty(\\frac.*?)\$/); return Math.round((sum(60, (n) => ev(f, { n }), 0) / Math.E) * 1e6) / 1e6; },
  ],
  'e-proofs': [PROOF, PROOF],
  'exchange-the-order': [
    (q) => { let m; if (/min/.test(q.ask)) { m = grab(q.ask, /\\frac\{(\d*)\\min\(i, j\)\}\{(\d+)\^/); return close(q, sum(60, (i) => sum(60, (j) => ((+m[0] || 1) * Math.min(i, j)) / m[1] ** (i + j))), 1e-8); } if (/H_n/.test(q.ask)) { m = grab(q.ask, /\\frac\{(\d*)H_n\}\{(\d+)\^n\}/); let H = 0, s = 0; for (let n = 1; n < 200; n++) { H += 1 / n; s += ((+m[0] || 1) * H) / m[1] ** n; } return s; }
      if (/k\(k \+/.test(q.ask)) { const [c, a, b] = grab(q.ask, /\\frac\{(\d+)\}\{k\(k \+ (\d+)\)\(k \+ (\d+)\)\}/).map(Number); return close(q, speed((K) => sum(K, (k) => (k * c) / (k * (k + a) * (k + b))), 3000), 1e-5); }
      const [k0, n0, c, twice] = grab(q.ask, /k = (\d)\}.*n = (\d+)\}\^\\infty\\frac\{(\d+)\}\{n\^\{?(2k|k)/), e = twice === '2k' ? 2 : 1; return close(q, speed((M) => sum(M, (n) => { let s = 0; for (let k = +k0; k < 60; k++) { const x = c * n ** (-e * k); s += x; if (x < 1e-18) break; } return s; }, +n0), 800), 1e-5); },
    (q) => code(q, TRUTH),
  ],
  'series-theorems': [PROOF, PROOF],
};
void same;
