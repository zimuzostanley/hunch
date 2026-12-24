// Chapter 39. Sums are added term by term, sets become bit masks, committees are listed.
import { assert, range, add, C, plain, subsets } from './tools.js';

const ok = (a, b, tol = 1e-6) => { assert.ok(Math.abs(a - b) <= tol, `${a} against ${b}`); return true; };
const frac = (q) => (q.kind === 'num' ? q.answer : q.fields[0].answer / q.fields[1].answer);
/** A set expression in TeX as eight regions, one bit each. */
const mask = (t) => { let s = t.replace(/\\cup/g, '|').replace(/\\cap/g, '&').replace(/\\setminus/g, '&~').replace(/([ABC])\^c/g, '(~$1)'); s = s.replace(/\(([^()]*)\)\^c/g, '(~($1))'); return new Function('A', 'B', 'C', `return (${s}) & 255`)(0b11110000, 0b11001100, 0b10101010); };
const value = (t) => new Function('C', `return ${t.replace(/\$/g, '').replace(/\\binom\{(\d+)\}\{(\d+)\}/g, 'C($1,$2)').replace(/\\cdot/g, '*').replace(/\^\{(\d+)\}/g, '**$1')}`)((n, k) => (k > n ? 0 : C(n, k)));
/** Results listed one by one: a set of people (0..N-1, the first m women) with roles. */
const LIST = [
  (N, m, s) => add(subsets(range(1, N), s).map((c) => c.length)),
  (N, m, s) => add(subsets(range(1, N), s).map((c) => add(c.map((x) => c.filter((y) => y !== x).length)))),
  (N, m, s) => add(subsets(range(1, N), s).map((c) => c.filter((x) => x <= m).length)),
  (N) => add(range(0, 2 ** N - 1).map((b) => range(0, N - 1).filter((i) => (b >> i) & 1).length)),
  (N, m, s) => subsets(range(1, N), s).filter((c) => c.some((x) => x <= m)).length,
  (N, m, s) => subsets(range(1, N), s).filter((c) => c.filter((x) => x <= m).length === 1).length,
  (N, m, s) => add(subsets(range(1, N), s).map((c) => subsets(range(1, N).filter((x) => !c.includes(x)), 2).length)),
];
const big = (n) => { let f = 1n; for (let i = 2n; i <= BigInt(n); i++) f *= i; return f; };

export default {
  'bending-sums': [
    (q) => { const { c, d, m, n } = q.data; return ok(q.answer, add(range(m, n).map((k) => c * k + d))); },
    (q) => q.answer === q.show.table.rows.map((row, i) => { const [x, y] = plain(row[1]).includes('=') ? row[1].replace(/\$/g, '').split(' = ') : []; return mask(x) === mask(y) ? 'ABCDE'[i] : ''; }).join(''),
    null,
    (q) => { const { kind, r, m, n, a, l, mean } = q.data, w = []; if (kind === 0) range(m, m + 600).forEach((k) => w.push([k, r ** (k - m)])); if (kind === 1) range(0, n).forEach((k) => w.push([k, C(n, k) * a ** k])); if (kind === 2) { let t = 1; range(1, 80).forEach((k) => { t *= l / k; w.push([k, t]); }); } if (kind === 3) range(1, 900).forEach((k) => w.push([k, k * r ** k])); const t = add(w.map((x) => x[1])); return ok(frac(q), kind === 2 && !mean ? w[0][1] / t : add(w.map((x) => x[0] * x[1])) / t, 1e-6 * (1 + frac(q))); },
  ],
  'count-it-twice': [
    (q) => { const { i, N, m, s } = q.data, x = LIST[i](N, m, s); return q.options.every((o, j) => (value(o) === x) === (j === q.right)); },
    (q) => { const { kind, m, j, S1, S2, z } = q.data; if (kind === 0) { let t = 0; for (let b = 1; b < 2 ** m; b++) { let k = 0; for (let x = b; x; x &= x - 1) k++; if (k <= j) t += k % 2 ? 1 : -1; } return q.answer === t; } const two = kind === 2 ? q.answer : S2 - 3 * z, one = kind === 1 ? q.answer : S1 - 2 * two - 3 * z; return one >= 0 && two >= 0 && one + 2 * two + 3 * z === S1 && two + 3 * z === S2; },
    (q) => { const { kind, n, m, p } = q.data; if (kind === 0) return q.answer === String(big(n)).length; if (kind === 1) return q.answer === String(big(2 * m) / big(m) / big(m)).length; const at = (k) => { let x = 1; for (let i = 1; i <= k; i++) x *= (2 * i - 1) / (2 * i); return x; }; return kind === 2 ? ok(q.answer, at(m), 1e-8) : ok(at(Math.round(q.answer / 2)) / p, 1, 0.01); },
    (q) => { const { version, w, h, s, n, a } = q.data; if (version === 1 && w * C(w + h - 1, s - 1) === C(w + h, s) - (s > h ? 0 : C(h, s))) return false; if (version === 4 && Math.abs(add(range(a, n).map((k) => 2 ** -k)) - 2 ** -a * (2 - 2 ** -(n - a))) > 1e-12) return false; return q.bad === [-1, 2, 1, 1, 1][version]; },
  ],
};
