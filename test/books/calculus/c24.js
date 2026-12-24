// Chapter 24, deeper pass. Decompositions are rebuilt from residues found numerically, and integrals are added up.
import { diff, fun, get } from './kit.js';
import { assert, firstBad, flawIs, integ, near, only, val } from './dkit.js';

const num = Number, starts = (q, w) => w.every((s, i) => q.lines[i].includes(s)), piOf = (s) => val(s.replace(/\\pi/g, `(${Math.PI})`));
const roots = (s) => [...s.matchAll(/\(x([+-]\d+)\)|(?<![\w^(])x(?![\w^+-])/g)].map((m) => (m[1] ? -num(m[1]) : 0));
const def = (t, tex) => { const m = t.match(/\\int_\{?(.*?)\}?\^\{(.*?)\} (.*?)\\,d[x]/); assert.ok(m, tex ?? t); return [fun(m[3], 'x'), piOf(m[1]), piOf(m[2])]; };

export default {
  'fractions-by-insight': [
    (q) => { const [bot, what] = get(q.ask, /\}\{(.*)\}\$ is split .* How many (fractions|constants)/); let c = 0, f = 0; for (const m of bot.matchAll(/(\(x\^2\+\d+\)|\(x[+-]\d+\)|(?<=^|,)x)(?:\^(\d))?/g)) { const e = num(m[2] ?? 1); f += e; c += (m[1].startsWith('(x^2') ? 2 : 1) * e; } return what === 'fractions' ? f : c; },
    (q) => { const [top, bot] = get(q.ask, /\\frac\{(.*)\}\{(.*)\}\$ contain/), T = fun(top, 'x'), m = bot.match(/^(?:\(x([+-]\d+)\)|x)\^(\d)$/); const lin = !near(T(1), T(2)), c = [T(0), T(1) - T(0)]; let w;
      if (m) { const a = m[1] ? -num(m[1]) : 0; w = lin && !near(T(a), 0) ? 2 : lin ? 0 : 1; } else if (/^x\^2/.test(bot)) { const B = fun(bot, 'x'), b = B(1) - B(0) - 1; assert.ok(b * b < 4 * B(0)); const arc = c[0] - (c[1] * b) / 2; w = lin ? (near(arc, 0) ? 0 : 3) : 4; } else w = 0;
      return only(q, (o) => [/^Logarithms only/, /^Powers only/, /^A logarithm and a power/, /^A logarithm and an arc/, /^An arctangent only/][w].test(o)); },
    (q) => { const [top, bot, d1, d2, d3, w] = get(q.ask, /\\frac\{(.*?)\}\{(.*?)\} = \\frac\{A\}\{(.*?)\} \+ \\frac\{B\}\{(.*?)\} \+ \\frac\{C\}\{(.*?)\}\$\. Find \$(.*?)\$/), T = fun(top, 'x'), B = fun(bot, 'x'), [A, b, C] = [d1, d2, d3].map((d) => { const x = -fun(d, 'x')(0); return T(x) / diff(B, x); }); return { near: val(w, { A, B: b, C }), tol: 1e-5 }; },
    (q) => { const [top, bot] = get(q.claim, /\\frac\{(.*?)\}\{(.*?)\}\$\./), T = fun(top, 'x'), B = fun(bot, 'x'), f = (x) => T(x) / B(x), R = roots(bot), res = R.map((x) => T(x) / diff(B, x));
      const bad = firstBad(q, (l) => { let m; if ((m = l.match(/ = (1 \+ )?\\frac\{A\}/))) return !!m[1]; if ((m = l.match(/([AB]) = (-?\d+)\$\.$/))) return near(num(m[2]), res[m[1] === 'A' ? 0 : 1]); const F = get(l, /is \$(.*)\$\.$/)[0], G = (x) => val(F.replace(/\\ln\|(.*?)\|/g, (_, u) => `(${Math.log(Math.abs(fun(u, 'x')(x))).toFixed(12)})`), { x }); return [11.3, 14.2].every((x) => near(diff(G, x, 1e-2), f(x), 1e-4)); }); return flawIs(q, bad, [/large \$x\$/, /wrong sign/, null, /not integrated/][bad]); },
    (q, c) => { const [top, a2, b, l] = get(q.ask, /\\frac\{(.*?)\}\{(.*?)\^2(.*?)\}\$ contain no \$\\ln\|(.*?)\|/), T = (x) => val(top, { x, c: num(c) }), A = -fun(a2, 'x')(0), B = -fun(b, 'x')(0), z = -fun(l, 'x')(0); return z === B ? near(T(B), 0) : near(diff((x) => T(x) / (x - B), A), 0, 1e-6); },
    (q) => { const R = roots(q.claim.match(/\{P\(x\)\}\{(.*?)\}\$/)[1]), l = q.lines; assert.equal(R.length, 3); const p = (i) => R.reduce((s, x, j) => (j === i ? s : s * (R[i] - x)), 1), [x1, c1] = get(l[1], /x = (-?\d+)\$: .* is \$(-?\d+)A = 0/).map(num), [x2, x3, c2, c3] = get(l[2], /x = (-?\d+)\$ and \$x = (-?\d+)\$ .* \$(-?\d+)B = 0\$ and \$(-?\d+)C = 0/).map(num); return x1 === R[0] && x2 === R[1] && x3 === R[2] && c1 === p(0) && c2 === p(1) && c3 === p(2) && starts(q, ['Clear the bottoms', 'Could some sum', 'in the same way', 'no block can be made', 'three coefficients']); },
  ],
  waves: [
    (q) => { const [f, a, b] = def(q.ask); return { near: integ(f, a, b, 4000) / Math.PI, tol: 1e-6 }; },
    (q) => { const f = fun(get(q.ask, /f\(x\) = (.*?)\$\. Then/)[0], 'x'), g = fun(get(q.ask, /f\(x\)(\\(?:sin|cos) \d*x)\\,dx/)[0], 'x'); return { near: integ((x) => f(x) * g(x), 0, 2 * Math.PI, 2000) / Math.PI, tol: 1e-6 }; },
    (q) => { const f = fun(get(q.ask, /\\left\((.*?)\\right\)\^2/)[0], 'x'); return { near: integ((x) => f(x) ** 2, 0, 2 * Math.PI, 2000) / Math.PI, tol: 1e-5 }; },
    (q, a) => { const [f, s] = get(q.ask, /\((.*) - a(\\sin \d*x)\)\^2/), F = fun(f, 'x'), S = fun(s, 'x'), E = (t) => integ((x) => (F(x) - t * S(x)) ** 2, 0, 2 * Math.PI, 2000), v = a[0]; const [l, m, h] = [E(v - 0.1), E(v), E(v + 0.1)]; return m < l && m < h && near(l, h, 1e-3); },
  ],
  triangles: [
    (q) => { const [a, t, w] = get(q.ask, /x = (\d+)\\(sin|tan|sec)\\theta\$ .* What is \$(.*?)\$ in/), th = 0.7, A = num(a), x = A * { sin: Math.sin(th), tan: Math.tan(th), sec: 1 / Math.cos(th) }[t], v = w === '\\sec\\theta' ? 1 / Math.cos(th) : w === '\\sin 2\\theta' ? Math.sin(2 * th) : Math[w.slice(1, 4)](th); return only(q, (o) => near(fun(o.slice(1, -1), 'x')(x), v, 1e-7)); },
    (q, a) => { const m = q.ask.match(/\\int_\{(.*?)\}\^\{(.*?)\} (\d*)\\sqrt\{(.*?)\}\\,dx\$ = |\\int_\{(.*?)\}\^\{((?:[^{}]|\{\d\})*)\} (\d*)\\sqrt\{(.*?)\}\\,dx = A\\pi \+ B(\\sqrt3)?\$/), g = (i) => m[i] ?? m[i + 4], f = fun(g(4), 'x'), v = integ((x) => Math.sqrt(Math.max(0, f(x))), val(g(1)), val(g(2)), 8000) * (g(3) ? num(g(3)) : 1); return near(v, a[0] * Math.PI + a[1] * (m[9] ? Math.sqrt(3) : 1), 1e-3 * (1 + v)); },
    (q, a) => { const m = q.ask.match(/\\int_\{(\d+)\}\^\{(\d+)\} \\frac\{(\d+)\}\{(.*)\}\\,dx/), [lo, hi, c] = [num(m[1]), num(m[2]), num(m[3])], A = num(m[4].match(/([+-]) (\d+)/)[2]), sec = m[4].startsWith('x^2'), f = sec ? (u) => { const x = Math.sqrt(A) + u * u; return (2 * c) / (x * x * Math.sqrt(x + Math.sqrt(A))); } : (x) => c / (x * x + A) ** 1.5; const v = sec ? integ(f, 1e-9, Math.sqrt(hi - lo), 20000) : integ(f, lo, hi, 8000); return near(v, a[0], 2e-3); },
    (q, a) => { const [lo, hi, s] = get(q.ask, /\\int_\{(-?\d+)\}\^\{(-?\d+)\} \\frac\{dx\}\{\\sqrt\{(.*?)\}\}/), f = fun(s, 'x'); return near(integ((x) => 1 / Math.sqrt(f(x)), num(lo), num(hi), 8000), Math.log(a[0]), 1e-4); },
  ],
};
