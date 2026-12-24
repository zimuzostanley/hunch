// Chapter 40. Slopes by differences, areas by sums, matrices rebuilt from their action, projections by solving equations.
import { assert, range, add, area, solve } from './tools.js';

const ok = (a, b, tol = 1e-6) => { assert.ok(Math.abs(a - b) <= tol, `${a} against ${b}`); return true; };
const frac = (q) => (q.kind === 'num' ? q.answer : q.fields[0].answer / q.fields[1].answer);
const letters = (flags) => flags.map((t, i) => (t ? 'ABCDE'[i] : '')).join('');
const dot = (u, v) => add(u.map((x, i) => x * v[i]));

/** ln of the integrand times x, at x = e^s. */
const LOGS = { far: (s, p) => (s < 0 ? -Infinity : s * (1 - p)), near: (s, p) => (s > 0 ? -Infinity : s * (1 - p)), whole: (s, p) => s * (1 - p), ratio: (s, a, b) => (s < 0 ? -Infinity : s * (1 + a) - (b * s > 30 ? b * s : Math.log(1 + Math.exp(b * s)))), log: (s, p) => (s < Math.LN2 ? -Infinity : -p * Math.log(s)), gamma: (s, k, a) => s * (k + 1) - a * Math.exp(Math.min(s, 300)), two: (s, p, q) => s - (Math.max(p * s, q * s) + Math.log(1 + Math.exp(-Math.abs((p - q) * s)))) };
const upTo = (item, S) => { const [t, ...v] = item; let sum = 0; for (let s = -S + 0.125; s < S; s += 0.25) sum += Math.exp(Math.min(600, LOGS[t](s, ...v))) / 4; return sum; };

export default {
  'calculus-at-work': [
    null,
    (q) => { const { kind, a, m, b, k, x, c } = q.data, f = (t) => a * t ** m + b, S = (u, v) => (v >= u ? 1 : -1) * area(f, Math.min(u, v), Math.max(u, v), 400), h = (z) => (kind ? S(z, k * z) : S(c, z ** k)), e = 1e-3; return ok(q.answer, (h(x + e) - h(x - e)) / 2 / e, 1e-3 * (1 + Math.abs(q.answer))); },
    (q) => q.answer === letters(q.data.items.map((it) => upTo(it, 6000) < 1.03 * upTo(it, 3000))),
    (q) => { const { kind, a, b, c, k, m, s } = q.data, f = [(x, y) => c * Math.exp(-b * y * y), (x, y) => c / s / y, (x, y) => c * x ** m * y ** k][kind]; let t = 0; const n = 600, h = a / n; for (let j = 0; j < n; j++) { const y = (j + 0.5) * h; let row = 0; for (let i = 0; i < 40; i++) row += (f(((i + 0.5) * y) / 40, y) * y) / 40; t += row * h; } return ok(frac(q) / t, 1, 2e-3); },
    null,
  ],
  'matrices-at-work': [
    null,
    (q) => { const { v, w, l, m, x, n, i } = q.data, d = v[0] * w[1] - v[1] * w[0], A = [[(l * v[0] * w[1] - m * w[0] * v[1]) / d, (m * w[0] * v[0] - l * v[0] * w[0]) / d], [(l * v[1] * w[1] - m * w[1] * v[1]) / d, (m * w[1] * v[0] - l * v[1] * w[0]) / d]]; let z = x; for (let j = 0; j < n; j++) z = A.map((row) => dot(row, z)); return ok(q.answer, z[i], 1e-6 * (1 + Math.abs(z[i]))); },
    (q) => { const { A, B, D, pts } = q.data, d = pts.map((p) => dot(p, solve([[A, B], [B, D]], p))), i = d.indexOf(Math.max(...d)); return q.options[q.right] === `$(${pts[i].join(', ')})$`; },
    (q) => { const { x, y, k, i } = q.data, u = [1, 1, 1, 1], s = solve([[4, dot(u, x)], [dot(u, x), dot(x, x)]], [dot(u, y), dot(x, y)]), fit = x.map((z) => s[0] + s[1] * z), res = y.map((z, j) => z - fit[j]); return ok(frac(q), k ? fit[i] : dot(res, res), 1e-6); },
    (q) => { const { version, a, b, c, p } = q.data; if (version === 1 && !(a - 2 * b * ((a / b) ** 1) * 1 + c * (a / b) ** 2 < 0)) return false; if (version === 2 && !(3 - 6 * p < 0)) return false; return q.bad === [-1, 1, 1, 1, 1][version] && (q.bad < 0 || [null, /entries are positive/, /put together/, /peak or a valley/, /the area settles/][version].test(q.lines[q.bad])); },
  ],
};
