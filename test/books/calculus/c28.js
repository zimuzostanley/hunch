// Chapter 28, deeper pass. Sequences are run far out, and recursions are simply iterated.
import { fun, get } from './kit.js';
import { assert, firstBad, flawIs, near, only } from './dkit.js';

const num = Number, starts = (q, w) => w.every((s, i) => q.lines[i].includes(s));
const seq = (s) => { const t = s.replace(/\\left|\\right/g, '').replace(/\\max\(0, (\d+) - (\d*)n\)/, (_, m, k) => `((${m} - ${k || 1}*n + \\sqrt{(${m} - ${k || 1}*n)^2})/2)`).replace(/\(-1\)\^n/g, '(\\cos(\\pi n))'); return fun(t, 'n'); };
const far = (f) => { const T = [1, 2, 3, 4].map((k) => 20000 + k).map(f), big = Math.max(...T.map(Math.abs)); return { T, big }; };
const run = (f, a, n = 4000) => { let x = a; for (let i = 0; i < n && Math.abs(x) < 1e12; i++) x = f(x); return x; };
/** log of a growing thing at a huge n = e^s. */
const lg = (t, s) => { let m; const n = 1; if ((m = t.match(/^(\d+)\\ln n$/))) return Math.log(num(m[1])) + Math.log(s); if ((m = t.match(/^\(\\ln n\)\^\{(\d+)\}$/))) return num(m[1]) * Math.log(s); if (t === '\\sqrt n\\,\\ln n') return s / 2 + Math.log(s); if (t === 'n!') return [n * s - n]; if (t === 'n^n') return [n * s]; if ((m = t.match(/^n\^\{([\d.]+)\}$/))) return num(m[1]) * s; m = t.match(/^([\d.]+)\^n$/); return [n * Math.log(num(m[1]))]; };
/** Is y far above x? Things whose logarithm is a multiple of n itself come back in a list, and beat all the others. */
const above = (x, y) => { const g = [1e5, 2e5].map((s) => [lg(x, s), lg(y, s)]); if (Array.isArray(g[0][0]) !== Array.isArray(g[0][1])) return Array.isArray(g[0][1]); const [a, b] = g.map(([u, w]) => [w].flat()[0] - [u].flat()[0]); return a > 0 && (Array.isArray(g[0][0]) || b > a); };

export default {
  'where-it-heads': [
    (q) => { const f = seq(q.ask.match(/a_n = (.*?)\$ as/)[1]), { T, big } = far(f); return only(q, (o) => { const m = o.match(/tend to \$(-?\d+)\$/); const tends = (L) => T.every((x) => Math.abs(x - L) < 0.02); if (m) return tends(num(m[1])); if (/not bounded/.test(o)) return big > 100; return big < 100 && Math.abs(T[0] - T[1]) > 0.5; }); },
    (q, a) => { const m = q.ask.match(/\\sqrt\[n\]\{(.*)\}\$\.$/), n = 4000, ln10 = Math.log; if (!m) { const [u, b, c, x, , s, w] = get(q.ask, /\\frac\{(\d+) \\times (\d+)\^n \+ (\d+) \\times (\d+)\^n\}\{(\d+)\^\{n\+(\d+)\} - n\^\{(\d+)\}\}/).map(num), lb = ln10(b), k = 60000; return near((u + c * Math.exp(k * (ln10(x) - lb))) / (b ** s - Math.exp(w * ln10(k) - k * lb)), a[0], 1e-6); }
      const s = m[1]; let L, z; if ((z = s.match(/^(\d+) \\times (\d+)\^\{(\d*)n\} \+ (\d+)\^\{(\d*)n\}$/))) { const [c, x, e, y] = [num(z[1]), num(z[2]), num(z[3] || 1), num(z[4])], k = 1e6, A = ln10(c) + e * k * ln10(x), B = e * k * ln10(y), M = Math.max(A, B); L = Math.exp((M + ln10(Math.exp(A - M) + Math.exp(B - M))) / k); } else { z = s.match(/^(\d+)\\,n\^\{(\d+)\} \\times (\d+)\^n$/); const k = 1e8; L = Math.exp((ln10(num(z[1])) + num(z[2]) * ln10(k)) / k + ln10(num(z[3]))); } void n; return { near: L, tol: 1e-4 }; },
    (q) => { const v = q.lines.map((l) => l.slice(1, -1)); return v.every((x, i) => !i || above(v[i - 1], x)); },
    (q) => { const x = num(q.ask.match(/(\d+)\^n\}/)[1]), s = num(q.ask.match(/\(n\+(\d+)\)!/)?.[1] ?? 0), m = num(q.ask.match(/a_k\}\{(\d+)\}/)[1]); let last = 0; for (let n = 1; n < 2000; n++) if ((x / (n + 1 + s)) * m > 1 + 1e-12) last = n; return last + 1; },
  ],
  'limit-game': [
    (q) => { const f = seq(q.claim.match(/a_n = (.*?)\$/)[1]), up = f(2) > f(1), L = f(1e9); const bad = firstBad(q, (l) => { let m; if ((m = l.match(/the sequence is (in|de)creasing/))) return (m[1] === 'in') === up; if ((m = l.match(/Every term is (less|greater) than \$?(-?\d+)\$?/))) return (m[1] === 'less') === up && (up ? num(m[2]) > f(1e7) : num(m[2]) < f(1e7)); if ((m = l.match(/limit is .*?(-?\d+)\.$/))) return near(num(m[1]), L, 1e-6); return true; }); return flawIs(q, bad, [/makes the terms (grow|fall)/, /one side only/, null, /tightest/][bad]); },
    (q) => { const f = seq(q.ask.match(/a_n = (.*?)\$ and/)[1]), L = num(q.ask.match(/L = (-?\d+)/)[1]), T = Array.from({ length: 200 }, (_, i) => Math.abs(f(100000 + i) - L)), t1 = T.every((x) => x < 1e-3), t2 = T.every((x) => x < 1e-9), t3 = Math.min(...T) < 1e-3; const w = t2 ? 'All three' : t1 ? 'Only (1) and (3)' : t3 ? 'Only (3)' : 'None of them'; return only(q, (o) => o === w); },
    (q) => { const [p, r] = get(q.ask, /\\frac\{(\d+)\}\{n\}\$ and .*?\\frac\{(\d+)\}\{n\}/).map(num), m = q.ask.match(/that \$(\d*)a_n - (\d*)b_n\$ is within ([\d.]+)/), [s, t, e] = [num(m[1] || 1), num(m[2] || 1), num(m[3])]; let n = 1; if (/half of the error/.test(q.ask)) { while ((s * p) / n > e / 2 + 1e-12 || (t * r) / n > e / 2 + 1e-12) n++; } else while ((s * p) / n + (t * r) / n > e + 1e-12) n++; return n; },
    (q) => { const [a, p, k, L] = get(q.claim, /a_1 = (\d+)\$ and \$a_\{n\+1\} = \\sqrt\{(\d+) \+ (\d*)a_n\}\$\. Then \$a_n\$ tends to (\d+)/).map((x) => num(x || 1)); return near(run((x) => Math.sqrt(p + k * x), a), L, 1e-6) && starts(q, ['$a_1 <', 'Hence', 'Multiplied out', 'Being increasing', 'Let $n', 'No term is']); },
  ],
  'fate-of-iterations': [
    (q) => { const [a, f] = get(q.ask, /a_1 = (-?\d+)\$ and \$a_\{n\+1\} = (.*?)\$\./), F = fun(f.replace('a_n', 'x'), 'x'), T = [num(a)]; for (let i = 0; i < 60; i++) T.push(F(T[i])); return only(q, (o) => { const m = o.match(/(?:on|from|equal) (-?\d+)/), L = m && num(m[1]); if (m && !near(F(L), L, 1e-9)) return false; const d = T.map((x) => x - L), same = d.slice(0, 8).every((x) => x * d[0] > 0); if (/one side/.test(o)) return d[0] !== 0 && same && Math.abs(d[60]) < 0.01; if (/now above/.test(o)) return !same && Math.abs(d[60]) < 0.01 && d[0] !== 0; if (/move away/.test(o)) return Math.abs(d[60]) > 1e6; if (/two values/.test(o)) return near(T[58], T[60]) && Math.abs(T[59] - T[60]) > 0.5; return T.every((x) => near(x, L)); }); },
    (q) => { const [x, y, z] = get(q.ask, /in a row are (-?\d+), (-?\d+), (-?\d+)\./).map(num), p = (z - y) / (y - x), s = y - p * x; return { near: run((t) => p * t + s, x), tol: 1e-6 }; },
    (q) => { const S = num(q.ask.match(/\\sqrt\{(\d+)\}/)[1]), m = q.ask.match(/One term is (\d+)% too (big|small)/), a = Math.sqrt(S) * (1 + ((m[2] === 'big' ? 1 : -1) * num(m[1])) / 100), v = 100 * ((a + S / a) / 2 / Math.sqrt(S) - 1); return { near: v, tol: 0.0006 + v * 1e-5 }; },
    (q) => { const [c, s] = get(q.ask, /\\frac\{a_n\^2 ?\+? ?(\d*)\}\{(\d+)\}/).map((x) => num(x || 0)); let k = 0; for (let a = -s - 5; a <= s + 5; a++) { const x = run((t) => (t * t + c) / s, a, 3000); if (Math.abs(x) < 1e6) k++; } return k; },
  ],
};
void assert;
