// Chapter 22, deeper pass. Integrals before and after a change of variable are both added up numerically.
import { diff, fun, get } from './kit.js';
import { assert, firstBad, flawIs, integ, near, only, val } from './dkit.js';

const num = Number, starts = (q, w) => w.every((s, i) => q.lines[i].includes(s)), J = (s) => { const m = s.match(/^(.*?)\\int_\{(.*?)\}\^\{(.*?)\} (.*?)\\,d([xu])$/); return m && (m[1] === '' ? 1 : m[1] === '-' ? -1 : val(m[1])) * integ(fun(m[4].replace(/\\left|\\right/g, ''), m[5]), val(m[2]), val(m[3]), 6000); };
const both = (q) => J(q.ask.match(/\$(\\int.*?\\,dx)/)[1]);

export default {
  'choose-u': [
    (q) => { const [u, k, m, g] = get(q.ask, /u = (.*?)\$ in \$\\int (\d*)x(?:\^(\d))?\\,(.*?)\\,dx/), U = fun(u), H = fun(g), f = (x) => (k ? num(k) : 1) * x ** (m ? num(m) : 1) * H(x);
      return only(q, (o) => { const c = o.match(/^\$(.*?)\\int (.*?)\\,du\$$/), test = (h) => [0.6, 0.9, 1.1].every((x) => near(f(x), h(U(x)) * diff(U, x), 1e-4)); if (c) { const w = c[1] ? val(c[1]) : 1, G = fun(c[2], 'u'); return test((t) => w * G(t)); } const r = [0.6, 0.9].map((x) => f(x) / (H(x) * diff(U, x))); return !near(r[0], r[1], 1e-3); }); },
    (q) => { const T = Object.fromEntries([...q.ask.matchAll(/J\((\d+)\) = (-?\d+)/g)].map((m) => [m[1], num(m[2])])), [lo, hi, body] = get(q.ask, /Find \$\\int_\{(.*?)\}\^\{(.*?)\} (.*?)\\,dx/), inn = get(body, /f(?:\\left)?\((.*?)(?:\\right)?\)(?!\w)/)[0], U = fun(inn), [a, b] = [val(lo), val(hi)], w = fun(body.replace(/f(\\left)?\(.*?(\\right)?\)(?=$|\})/, '1')), c = [0.2, 0.5, 0.8].map((t) => { const x = a + (b - a) * t; return w(x) / diff(U, x); }); assert.ok(near(c[0], c[1], 1e-4) && near(c[1], c[2], 1e-4)); const at = (x) => { const v = T[Math.round(U(x))]; assert.ok(v !== undefined); return v; }; return { near: c[0] * (at(b) - at(a)), tol: 1e-3 }; },
    (q) => { const [a, b, s, a2, b2] = get(q.claim, /\\int_\{(-?\d+)\}\^\{(-?\d+)\} f\((-?\d*) ?- ?x\)\\,dx = \\int_\{(-?\d+)\}\^\{(-?\d+)\} f\(x\)/); return a === a2 && b === b2 && num(s || 0) === num(a) + num(b) && starts(q, ['In the left integral put', 'reverse order', 'So the left side is $-', 'Swapping the limits', 'letter used inside']); },
    (q) => { const [p, qq, f] = get(q.claim, /\\int_\{(\d+)\}\^\{(\d+)\} (.*?)\\,dx/), F = fun(f), U = fun(f.match(/\((.*?)\)/)[1]), whole = integ(F, num(p), num(qq), 4000), bad = firstBad(q, (l) => { let m; if ((m = l.match(/^Put .*x\^2 = (.*?)\$\.$/))) return near(val(m[1], { u: U(1.3) }), 1.69); if ((m = l.match(/^So .* = \\frac12 (.*?)\\,du/))) return near(0.5 * val(m[1], { u: U(1.3) }) * diff(U, 1.3), F(1.3), 1e-4); if (/goes in front|has not changed/.test(l)) return false; if ((m = l.match(/become \$u = (-?\d+)\$ and \$u = (-?\d+)\$/))) return near(num(m[1]), U(num(p))) && near(num(m[2]), U(num(qq))); m = l.match(/= ([^=]*?)\$\.$/); return near(val(m[1]), whole, 1e-3); });
      return flawIs(q, bad, [/wrong sign/, /Only a constant/, /values of \$x\$/, /one half/][bad]); },
    (q) => { const [a, b, a1, p, b1, w, a2, b2, p2, w2] = get(q.claim, /\[(-?\d+), (-?\d+)\]\$.* \$g\((-?\d+)\) = (-?\d+)\$ and \$g\((-?\d+)\) = (-?\d+)\$\. Then \$\\int_\{(-?\d+)\}\^\{(-?\d+)\}.*\\int_\{(-?\d+)\}\^\{(-?\d+)\}/); return a === a1 && a === a2 && b === b1 && b === b2 && p === p2 && w === w2 && num(p) < num(w) && starts(q, ['Cut $[', 'Mean Value Theorem', 'Take the heights', 'also a sum for', 'widths shrink']); },
  ],
  leftovers: [
    (q) => ({ near: both(q), tol: 0.05 }),
    (q, a) => { const [hi, m, c, cube, C] = get(q.ask, /\\int_\{0\}\^\{(\d+)\} \\frac\{(\d+)\}\{(\d+) \+ \\sqrt(\[3\])?\{x\}\}\\,dx = A \+ B\\ln (\d+)/), n = cube ? 3 : 2, k = Math.round(num(hi) ** (1 / n)), I = integ((u) => (num(m) * n * u ** (n - 1)) / (num(c) + u), 0, k, 20000); assert.ok(near(a[0] + a[1] * Math.log(num(C)), I, 1e-4)); return a.every(Number.isInteger); },
    (q, a) => near(both(q) / Math.PI, a[0], 1e-5),
  ],
  'folds-and-mirrors': [
    (q) => { const v = both(q); return only(q, (o) => { if (/_\{-/.test(o)) return false; const s = o.slice(1, -1).split(/ (?=[+-] )/).reduce((t, x) => t + (x.startsWith('- ') ? -1 : 1) * J(x.replace(/^[+-] /, '')), 0); return near(s, v, 1e-4); }); },
    (q) => ({ near: both(q), tol: 1e-2 }),
    (q) => { const [s, p, qq, V, m] = get(q.ask, /f\((-?\d*) ?- ?x\) = f\(x\).*?\\int_\{(-?\d+)\}\^\{(-?\d+)\} f\(x\)\\,dx = (-?\d+)\$\. Find \$\\int_\{.*?\}\^\{.*?\} (.*?) f\(x\)/), c = num(s || 0) / 2, g = (x) => 1 + 3 * (x - c) ** 2 + Math.cos(x - c), W = fun(m.replace(/^\((.*)\)$/, '$1')), [a, b] = [num(p), num(qq)]; assert.equal(a + b, 2 * c); return { near: (num(V) * integ((x) => W(x) * g(x), a, b, 4000)) / integ(g, a, b, 4000), tol: 1e-2 }; },
    (q) => ({ near: both(q), tol: 0.05 }),
    (q, a) => { const [k, n, as, t] = get(q.ask, /\\frac\{(\d+)\}\{\(1 \+ x\^2\)\(1 \+ x\^\{(\d+)\}\)\}.*a = (.*?)\$ and \$\\arctan a = (.*?)\$/), A = val(as); assert.ok(near(Math.atan(A), val(t))); return near(integ((x) => num(k) / ((1 + x * x) * (1 + x ** num(n))), 1 / A, A, 20000) / Math.PI, a[0], 1e-5); },
  ],
};
