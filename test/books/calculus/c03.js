// Chapter 3, deeper pass. Tables are classified by their differences and ratios; exponent arithmetic is tested by
// evaluating both sides; limits by taking n large; the series tail by adding it up; areas under 1/t by quadrature.
// faces-of-e[3] (order): the bound on the tail and the integer on the left are recomputed; the order is not machine-checked.
import { diff, fun, get, gl, nums } from './kit.js';
import { assert, firstBad, flawIs, holds, maths, near, only, val } from './dkit.js';

const same = (a) => a.every((x) => Math.abs(x - a[0]) < 1e-9);
export default {
  'exponent-law': [
    (q) => { const v = q.show.table.rows[0].slice(1).map(Number), d = v.slice(1).map((y, i) => y - v[i]), d2 = d.slice(1).map((y, i) => y - d[i]), ratio = v.slice(1).map((y, i) => y / v[i]); return same(d) ? 'Linear: each step adds the same amount' : same(d2) ? 'Quadratic: the amounts added go up by a fixed amount' : same(ratio) ? 'Exponential: each step multiplies by the same factor' : 'None of these three'; },
    (q) => { const [lhs, rhs] = maths(q.claim)[0].split(' = '), xs = [0.3, -1.1, 2.2], envs = xs.map((x) => ({ x })); assert.ok(xs.every((x) => near(val(lhs, { x }), val(rhs, { x }))), 'the claim');
      const bad = firstBad(q, (l) => { if (!holds(l, envs)) return false; const m = l.match(/(?:result is|fraction is) \$(.*?)\$/); if (/does not simplify/.test(l)) return false; return !m || xs.every((x) => near(val(m[1], { x }), val(lhs, { x }))); });
      return flawIs(q, bad, bad < 0 ? null : [/adds the exponents/, /subtracts the exponents/, /takes away/][bad]); },
    (q) => { const [p, u, s, v, m] = nums(q, /f\((-?\d+)\) = (\d+)\$ and \$f\((-?\d+)\) = (\d+)\$, find \$f\((-?\d+)\)/), a = (v / u) ** (1 / (s - p)), C = u / a ** p; return C * a ** m; },
    (q) => { const v = q.options.map((o) => val(o.replace(/\$/g, ''))), top = Math.max(...v); return only(q, (o, i) => v[i] === top); },
  ],
  'faces-of-e': [
    (q) => { const e = get(q.ask, /\\lim_\{n \\to \\infty\} (.*) = e\^k\$/)[0]; return { near: [Math.log(val(e, { n: 3e7 }))], tol: 1e-5 }; },
    (q) => { const f = fun(get(q.ask, /y = (.*?)\$/)[0]), p = nums(q, /where \$x = (-?\d+)\$/)[0]; return p - f(p) / diff(f, p, 1e-4); },
    (q) => { const T = nums(q, /below \$\\frac\{1\}\{(\d+)\}\$/)[0], tail = (k) => { let s = 0, t = 1; for (let n = 1; n < 40; n++) { t /= n; if (n > k) s += t; } return s; }; let k = 0; while (tail(k) >= 1 / T) k++; return k; },
    (q) => { const [m, d] = nums(q.claim, /\\frac\{(\d+)\}\{(\d+)\}/); let R = 0, t = 1; for (let n = d + 1; n < d + 60; n++) { t /= n; R += t; } const said = nums(q.lines[3], /= \\frac\{1\}\{(\d+)\}\$\.$/)[0];
      return Math.abs(m / d - Math.E) > 1e-9 && R > 0 && R < 1 / d && said === d && new RegExp(`${m} \\\\cdot ${d - 1}!`).test(q.lines[1]) && /^Suppose/.test(q.lines[0]) && /^No integer/.test(q.lines[4]); },
  ],
  'log-as-exponent-and-area': [
    (q) => Math.log10(val(get(q.ask, /find \$\\log (.*)\$ to 3/)[0])),
    (q, [x]) => { const [a, b, c] = nums(q, /from \$t = (\d+)\$ to \$t = (\d+)\$ equals the area under it from \$t = (\d+)\$/), f = (t) => 1 / t; return near(gl(f, a, b, 20), gl(f, c, x, 20), 1e-9); },
  ],
};
