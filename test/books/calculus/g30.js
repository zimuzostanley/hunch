// Chapters 30 to 39, third pass. Series are expanded and added, the hill is integrated, and equations are tried with real solutions.
import { coefs, diff, fun, get, quad, rk4 } from './kit.js';
import { near, only, val } from './dkit.js';
import { pd, seq } from './gkit.js';

const num = Number;
export default { rungs: {
  'series-at-work': {
    1400: (q, z) => { const c = coefs(get(q.ask, /Write \$(.*?)\$ as/)[0]), at = q.fields.map((f) => { const m = f.label.match(/x(?:\^\{(\d+)\})?\$/); return num(m[1] ?? 1); }); return at.every((k, i) => near(c[k], z[i])); },
    1800: (q) => { const [l, r] = q.claim.replace(/\$/g, '').split(' = '), x = num(r.match(/\\frac\{1\}\{(\d+)\}/)?.[1] ?? 1), k = num(r.match(/^\d+/)?.[0] ?? 1), one = /pi/.test(l); let s = 0; const X = one ? 1 : 1 / x; for (let n = 0; n < 4000; n++) s += ((n % 2 ? -1 : 1) * X ** (2 * n + 1)) / (2 * n + 1); const L = one ? val(l) : k * Math.atan(val(l.split('\\arctan ')[1])); const shown = [...r.matchAll(/\\frac\{1\}\{(\d+)(?: \\cdot (\d+)\^(\d+))?\}/g)].map((m) => num(m[1]) * (m[2] ? num(m[2]) ** num(m[3]) : 1)); return near(k * s, L, 1e-3) && (one ? shown.join() === '3,5,7' : shown.slice(1).every((d, i) => near(d, (2 * i + 3) * x ** (2 * i + 3)))) && seq(q, [/^Start/, /^Put \$u/, /^Integrate/, /^So \$\\arctan/, /^(At|Now put)/]); },
  },
  'leading-terms': { 1500: (q) => {
    const c = num(get(q.ask, /at \$x = ([\d.]+)\$\?/)[0]), f = get(q.ask, /^\$f\(x\) = (.*?)\$(?:\.| for)/)[0]; let on, hits;
    if (/\/x\^2/.test(f)) { on = true; hits = Math.abs(fun(f.replace(/-(\d*)\/x\^2/, (_, a) => `-\\frac{${a || 1}}{x^2}`))(c)) < 1e-300; } else if (/^\\frac/.test(f)) { const a = num(f.match(/\+(\d*)x/)[1] || 1); on = a * c * c < 1; hits = on; } else { on = true; hits = true; }
    return only(q, (o) => (/no one/.test(o) ? false : /does not converge/.test(o) ? !on : on && /, and to/.test(o) === hits && /but not/.test(o) === !hits));
  } },
  'polar-and-jacobian': { 1900: (q) => { const [f, v] = get(q.claim, /\\infty\} (.*?)\\,dx = (.*?)\$/), F = fun(f); return near(2 * quad(F, 0, Infinity), val(v), 1e-6) && near(quad((r) => 2 * Math.PI * r * F(r) ** 2 / F(0) ** 2, 0, Infinity), Math.PI / (2 * -Math.log(F(1) / F(0))), 1e-6) && seq(q, [/^Call/, /^Write/, /^This is the volume/, /^The extra/, /^So \$I\^2/]); } },
  'phase-line': { 1850: (q) => { const [k, M, P0, A] = get(q.claim, /P' = ([\d.]+)P\\left\(1 - \\frac\{P\}\{(\d+)\}\\right\)\$ and \$P\(0\) = (\d+)\$.*with \$A = (.*?)\$/), [K, m, p, a] = [num(k), num(M), num(P0), val(A)], T = 3; return near(rk4((t, [y]) => [K * y * (1 - y / m)], [p], 0, T, 600)[0], m / (1 + a * Math.exp(-K * T)), 1e-6) && seq(q, [/^Separate/, /^Split/, /^Integrate/, /^Join/, /^At/, /^The left/]); } },
  'what-linear-gives': { 1350: (q) => { const [eq, w] = get(q.claim, /solve \$(.*?) = 0\$, then so does \$w = (.*?)\$/), E = (y, d, s) => val(eq.replace("y''", `(${s})`).replace("y'", `(${d})`).replace(/y/, `(${y})`)), J = { u: [1.3, -0.4], v: [0.7, 2.1] }, acc = (y, d) => -E(y, d, 0); const at = (i) => val(w.replace(/([uv])/g, (_, s) => `(${[...J[s], acc(...J[s])][i].toFixed(12)})`)); return near(E(at(0), at(1), at(2)), 0) && seq(q, [/^Slopes/, /^Put/, /^Collect/, /^Both/, /^So the/]); } },
  'far-from-rest': { 1500: (q, z) => { const [f, g, a, b] = get(q.ask, /x' = (.*?)\$ and \$y' = (.*?)\$ rest at \$\((-?\d+), (-?\d+)\)\$/), at = [num(a), num(b)], F = [f, g].map((t) => (x, y) => val(t, { x, y })); return F.every((h) => near(h(...at), 0)) && near(pd(F[0], 0, at), z[0]) && near(pd(F[1], 1, at), z[1]) && near(pd(F[0], 1, at), 0) && near(pd(F[1], 0, at), 0); } },
} };
void diff;
