// Chapter 15, deeper pass. Conditions are tested by measuring the function; counts by drawing the least wiggly curve; proofs step by step on examples.
import { diff, fun, get } from './kit.js';
import { assert, firstBad, flawIs, near, only, val } from './dkit.js';

const starts = (q, w) => w.every((s, i) => q.lines[i].includes(s)), num = Number;
const forced = (v, m) => { let n = 0; for (let i = 1; i + 1 < v.length; i++) if ((v[i] - v[i - 1] - m) * (v[i + 1] - v[i] - m) < 0) n++; return n; };

export default {
  'when-mvt-applies': [
    (q) => { const [t, a, b] = get(q.ask, /f\(x\) = (.*?)\$ on \$\[(-?\d+), (-?\d+)\]/), f = fun(t), [A, B] = [num(a), num(b)], pts = []; for (let i = 0; i <= B - A; i++) pts.push(A + i); const h = 1e-7, end = (x) => x === A || x === B, side = (x, s) => (f(x + s * h) - f(x)) / (s * h);
      const jump = pts.some((x) => [-1, 1].some((s) => { const y = x + s * h; return y >= A && y <= B && !(Math.abs(f(y) - f(x)) < 0.01); })), bad = pts.filter((x) => !jump && [-1, 1].map((s) => (x + s * h >= A && x + s * h <= B ? side(x, s) : null)).filter((s) => s !== null).some((s, i, l) => Math.abs(s) > 1e3 || Math.abs(s - l[0]) > 1e-2)); return only(q, (o) => (jump ? /not continuous/ : bad.some((x) => !end(x)) ? /point inside/ : bad.length ? /at one end/ : /both ends/).test(o)); },
    (q) => forced(q.show.table.rows.map((x) => x[1]), 0),
    (q) => forced(q.show.table.rows.map((x) => x[1]), num(get(q.ask, /f'\(x\) = (-?\d+)\$/)[0])),
  ],
  'slopes-to-values': [
    (q, [lo, hi]) => { const [k, b, a] = get(q.ask, /trap \$(\d*)\\ln (\d+) - \d*\\ln (\d+)\$/).map((s) => (s === '' ? 1 : num(s))), v = k * Math.log(b / a), f = (x) => k * Math.log(x); return lo < v && v < hi && near(lo, diff(f, b) * (b - a), 3e-3) && near(hi, diff(f, a) * (b - a), 3e-3); },
    (q) => { const [m, a] = get(q.ask, /f'\(x\) = (-?\d+)\$ (?:for every \$x \\ne (-?\d+)|at)/), hole = num(a ?? get(q.ask, /every \$x \\ne (-?\d+)/)[0]), [x, y, z] = get(q.ask, /Also \$f\((-?\d+)\) = (-?\d+)\$.* \$f\((-?\d+)\)/).map(num), tied = /continuous everywhere/.test(q.ask) || (x - hole) * (z - hole) > 0; return only(q, (o) => (tied ? o === `It must be $${y + m * (z - x)}$` : /any number/.test(o))); },
    (q) => { const [k, x0, n1, ] = get(q.ask, /\\le ([\d.]+)\$ .*x_0 = (-?\d+)\$ .*x_1 = (-?[\d.]+)\$/).map(num), n = num(get(q.ask, /\|x_\{(\d+)\} - p\|/)[0]); let worst = 0; for (const s of [k, k / 2, 0, -k]) { const c = n1 - s * x0, p = c / (1 - s); let x = x0; for (let i = 0; i < n; i++) x = s * x + c; worst = Math.max(worst, Math.abs(x - p)); } return { near: worst, tol: 1e-4 }; },
  ],
  'mvt-arguments': [
    (q) => { const [l, w, rr] = get(q.claim, /^\$(.*?) (\\le|\\ge) (.*?)\$ for/), L = fun(l), R = fun(rr), s = w === '\\le' ? 1 : -1, g = (x) => s * (R(x) - L(x)), xs = [0.1, 0.5, 1, 3, 9, 50]; assert.ok((s > 0 ? xs : [-3, -0.2, 0, 0.1, 0.5]).every((x) => g(x) >= -1e-9)); const d = q.lines[1].match(/g'\(x\) = (.*?)\$/)[1].split(' = ').map((t) => fun(t)); return d.every((h) => [0.3, 1.1].every((x) => near(h(x), diff(g, x), 1e-4))) && starts(q, s > 0 ? ['Let $g', "Then $g'", 'So $g', 'least value', '= 0$'] : ['Let $g', "Then $g'", 'negative for', 'least value', '$g(0) = 0$']); },
    (q) => { const f = fun(get(q.claim, /equation \$(.*?) = 0\$/)[0]), v = [...q.lines[0].matchAll(/f\((\d+)\) = (-?\d+)/g)].map((m) => [num(m[1]), num(m[2])]); return v.length === 2 && v.every(([x, y]) => near(f(x), y)) && v[0][1] < 0 && v[1][1] > 0 && Array.from({ length: 60 }, (_, i) => i / 5 - 6).every((x) => f(x + 0.2) > f(x)) && starts(q, ['Let $f(x)$', 'Intermediate', 'Now suppose', 'Rolle', 'But $f']); },
    (q) => { if (/A bound/.test(q.claim)) { const [a, p, m, b] = get(q.claim, /f\((-?\d+)\) = (-?\d+)\$, .* \\ge (\d+)\$ .* for \$f\((-?\d+)\)/).map(num), F = [1, 2, 5].map((s) => (x) => p + m * (x - a) + (s - 1) * (x - a) ** 2 * 0.3); // functions that fit; every line must hold for all of them
        const bad = firstBad(q, (l) => { let z; if ((z = l.match(/= (\d*)f'\(c\)/))) return near(z[1] === '' ? 1 : num(z[1]), b - a); if (/slope is least/.test(l)) return false; if ((z = l.match(/- f\(-?\d+\) (\\ge|=) (\d+)/))) return F.every((f) => (z[1] === '=' ? near(f(b) - f(a), num(z[2])) : f(b) - f(a) >= z[2] - 1e-9)); if ((z = l.match(/Hence \$f\(-?\d+\) (\\ge|=) (-?\d+)/))) return F.every((f) => (z[1] === '=' ? near(f(b), num(z[2])) : f(b) >= z[2] - 1e-9)); return true; }); return flawIs(q, bad, bad < 0 ? null : bad === 0 ? /width/ : /not a point we may choose/); }
      const [a, b, p, m] = get(q.claim, /From \$(-?\d+)\$ to \$(-?\d+)\$ \$f\$ changes by \$(-?\d+)\$ and \$g\$ by \$(-?\d+)\$/).map(num); assert.ok(b > a); const bad = firstBad(q, (l) => { let z; if (/both hold/.test(l)) return false; if ((z = l.match(/it changes by \$(.*?) = (-?\d+)/))) return near(val(z[1]), num(z[2])) && num(z[2]) === m * p - p * m; return true; }); return flawIs(q, bad, bad < 0 ? null : bad === 2 ? /not be the same/ : /wrong sign/); },
    (q) => { const [a, b, p, s, m] = get(q.claim, /\[(-?\d+), (-?\d+)\]\$ .*?= (-?\d+)\$ and .*?= (-?\d+)\$, then \$f'\(c\) = (-?\d+)/).map(num), L = fun(q.lines[0].match(/- \((.*)\)\$, the gap/)[1]); return near(m, (s - p) / (b - a)) && near(L(a), p) && near(L(b), s) && starts(q, ['Let $g', 'greatest and a least', 'If both', 'one sign on the left', 'Since $g']); },
  ],
};
