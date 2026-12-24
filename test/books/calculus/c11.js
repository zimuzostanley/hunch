// Chapter 11, deeper pass. Formulas are compared with numerical slopes; hidden derivatives are computed as raw limits.
import { diff, fun, get } from './kit.js';
import { assert, firstBad, flawIs, near, only, val } from './dkit.js';

const starts = (q, w) => w.every((s, i) => q.lines[i].includes(s));
/** The k-th derivative at a, by fitting: divided differences on a circle of complex points would be exact, but central ones do. */
const third = (f, a, h) => (f(a + 2 * h) - 2 * f(a + h) + 2 * f(a - h) - f(a - 2 * h)) / (2 * h ** 3), second = (f, a, h) => (f(a + h) - 2 * f(a) + f(a - h)) / h ** 2;

export default {
  'slips-with-rules': [
    (q) => { const f = fun(get(q.ask, /derivative of \$(.*)\$\?/)[0]); return only(q, (o) => { const g = fun(o.replace(/\$/g, '')); return [0.7, 1.3, 2.1].every((x) => near(g(x), diff(f, x), 1e-5)); }); },
    (q) => { const v = [...q.ask.matchAll(/(grows|shrinks) by (\d+)/g)].map((m) => (m[1] === 'grows' ? 1 : -1) * m[2]), [W, H] = get(q.ask, /is (\d+) cm wide and (\d+)/).map(Number), dA = (h) => (W + v[0] * h) * (H + v[1] * h) - W * H, B = (dA(2) - 2 * dA(1)) / 2; return [dA(1) - B, B]; },
    (q) => { const y = fun(get(q.claim, /y = (.*)\$$/)[0]), xs = [0.8, 1.7, 2.6], m0 = q.lines[0].match(/f = (.*?)\$ and \$g = (.*?)\$\. Then \$y' = (.*?)\$/), f = fun(m0[1]), g = fun(m0[2]), over = /frac/.test(m0[3]), dy = (x) => (over ? (diff(f, x) * g(x) - f(x) * diff(g, x)) / g(x) ** 2 : diff(f, x) * g(x) + f(x) * diff(g, x)); assert.ok(xs.every((x) => near(y(x), over ? f(x) / g(x) : f(x) * g(x)) && near(dy(x), diff(y, x, 1e-4), 1e-4)));
      const bad = firstBad(q, (l, i) => { if (!i) return /cfrac|frac/.test(m0[3]) ? m0[3] === "\\frac{f'g - fg'}{g^2}" : m0[3] === "f'g + fg'"; let m, ok = true; if ((m = l.match(/f' = (.*?)\$/))) ok = xs.every((x) => near(val(m[1], { x }), diff(f, x), 1e-6)); if (ok && (m = l.match(/g' = (.*?)\$/))) ok = xs.every((x) => near(val(m[1], { x }), diff(g, x), 1e-6)); if (ok && (m = l.match(/y' = (.*?)\$/))) ok = xs.every((x) => near(val(m[1], { x }), dy(x), 1e-6)); return ok; });
      const quot = /frac/.test(m0[3]); return flawIs(q, bad, bad < 0 ? null : bad === 0 ? (quot ? (/fg' - f'g/.test(m0[3]) ? /wrong order/ : /fraction of the derivatives/) : /product of the derivatives/) : bad === (quot ? 1 : 2) ? /inside has been left out/ : quot ? /minus sign has to reach/ : /leaves an \$x\$ behind/); },
  ],
  'hidden-derivatives': [
    (q) => { const [v, a, t] = get(q.ask, /lim_\{([hx]) \\to (-?\d+)\} (.*)\$\.$/), A = Number(a), f = (d) => val(t, { [v]: A + d }), g = (d) => (f(d) + f(-d)) / 2; return { near: (4 * g(1e-3) - g(2e-3)) / 3, tol: 1e-3 }; },
    (q) => { const n = q.ask.match(/f\(/g).length, rows = q.show.table.rows; let x = Number(get(q.ask, /h'\((\d)\)/)[0]), p = 1; for (let i = 0; i < n; i++) { p *= rows[x - 1][2]; x = rows[x - 1][1]; } return p; },
    (q) => { const [t, a] = get(q.ask, /f\(x\) = (.*?)\$\. Find \$f'\((-?\d+)\)/); return { near: diff(fun(t), Number(a)), tol: 1e-3 }; },
    (q) => { const [t, o, a] = get(q.ask, /f\(x\) = (.*?)\$\. Find \$f('+)\((-?\d+)\)/), f = fun(t), D = o.length === 2 ? second : third, h = 1e-3; return { near: (4 * D(f, Number(a), h) - D(f, Number(a), 2 * h)) / 3, tol: 0.05 }; },
  ],
  'why-the-rules-hold': [
    (q) => { if (/x \\ne 0/.test(q.claim)) { const [f, d] = get(q.claim, /derivative of \$(.*?)\$ is \$(.*?)\$/).map((s) => fun(s)); return near(diff(f, 1.2), d(1.2), 1e-6) && near(val(q.lines[2].match(/ = (.*?)\$\.$/)[1].replace(/^.*= /, ''), { x: 1.2 }), d(1.2)) && starts(q, ['Write', 'The power rule', 'reciprocal rule', 'Subtract the exp', 'So the']); }
      const [a, p, m, s, n, z] = get(q.claim, /f\((-?\d+)\) = (-?\d+)\$, .*? = (-?\d+)\$, .*? = (-?\d+)\$ and .*? = (-?\d+)\$, then .*? = (-?\d+)\$/).map(Number); return near(diff((x) => (p + m * (x - a)) * (s + n * (x - a)), a), z, 1e-6) && starts(q, ['subtract and add', 'splits into', 'continuous there', 'Hence', 'Adding']); },
    (q) => { const [a, t] = get(q.ask, /at \$x = (-?\d+)\$ divides .* when \$g\(x\) = (.*?)\$/), A = Number(a), v = q.ask.match(/with \$g\(-?\d+\) = (-?\d+)/), f = fun(t), g = (x) => (x === A && v ? Number(v[1]) : f(x)), g0 = g(A), swing = /sin/.test(t);
      const slope = (h) => (g(A + h) - g0) / h, sl = Array.from({ length: 50 }, (_, i) => slope(1e-6 * (1 + i * 0.013))), rough = Math.max(...sl) - Math.min(...sl) > 0.01 || Math.abs(slope(1e-6) - slope(-1e-6)) > 0.01;
      const zeros = [1e-1, 3e-2, 1e-2].map((h) => (swing ? near(g(A + 1 / (Math.round(1 / h) * Math.PI)), g0, 1e-9) : near(g(A + h), g0, 1e-13) && near(g(A - h), g0, 1e-13))), all = zeros.every(Boolean) && near(g(A + 0.0123), g0, 1e-13), some = zeros.every(Boolean);
      // every option is a statement of its own, and exactly one of them may be true
      return only(q, (o) => { const holds = !/rule still holds/.test(o) || !rough; if (/^Yes: .* and \$g\$ has a derivative there/.test(o)) return !some && !rough; if (/no derivative there/.test(o)) return rough; if (/for every small/.test(o)) return all && holds; assert.match(o, /for some .* not for all/); return some && !all && holds; }); },
    (q) => { const [a, b, m, n, z] = get(q.claim, /g\((-?\d+)\) = (-?\d+)\$, .*? = (-?\d+)\$ and .*? = (-?\d+)\$, then .* derivative \$(-?\d+)\$/).map(Number), f = (t) => n * (t - b) + (t - b) ** 2, g = (x) => b + m * (x - a) - (x - a) ** 2; assert.ok(q.lines[1].includes('identity') === false); return near(diff((x) => f(g(x)), a), z, 1e-6) && starts(q, ['Let $', 'Because $f', 'in that identity', 'first factor tends', 'remaining factor']); },
  ],
};
