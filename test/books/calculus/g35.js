// Chapter 35, third pass. Curl and divergence are differenced from the field itself, and work round a rim is integrated.
import { get, parse, quad, run } from './kit.js';
import { near, only, val } from './dkit.js';
import { comps, pd, seq } from './gkit.js';

const F3 = (s) => comps(s).map((c) => { const t = parse(c); return (x, y, z) => run(t, { x, y, z }); }), at = [[0.3, -0.7, 1.1], [1.2, 0.4, -0.6], [-0.9, 1.3, 0.5]], field = (s) => F3(get(s, /\\mathbf F = (\(.*?\))\$/)[0]);
const curl = (F, p) => [pd(F[2], 1, p) - pd(F[1], 2, p), pd(F[0], 2, p) - pd(F[2], 0, p), pd(F[1], 0, p) - pd(F[0], 1, p)], num = Number;

export default { rungs: {
  'line-integrals': { 1300: (q) => q.show.table.rows.reduce((s, [a, b]) => { const [p, r] = [a, b].map((x) => x.replace(/\u2212/g, '-').match(/-?\d+/g).map(num)); return s + p[0] * r[0] + p[1] * r[1]; }, 0) },
  'skins-and-rims': {
    1450: (q) => { const F = field(q.claim), [d] = get(q.claim, /\\iiint_V \((.*?)\)\\,dV/), [p] = get(q.lines[0], /by about \$(.*?)\\,dx\$/); return at.every((P) => { const e = { x: P[0], y: P[1], z: P[2] }; return near(pd(F[0], 0, P) + pd(F[1], 1, P) + pd(F[2], 2, P), val(d, e), 1e-6) && near(pd(F[0], 0, P), val(p, e), 1e-6); }) && q.lines[2].includes(d) && seq(q, [/^Take one small box/, /^So this pair/, /^Fill/, /^In this total/, /^So only/]); },
    1550: (q) => { const F = field(q.ask), R = Math.sqrt(num(get(q.ask, /y\^2 = (\d+)/)[0])), W = quad((t) => { const [x, y] = [R * Math.cos(t), R * Math.sin(t)]; return -F[0](x, y, 0) * y + F[1](x, y, 0) * x; }, 0, 2 * Math.PI); return only(q, (o) => near(val(o.replace(/\$/g, '')), W, 1e-6)); },
    1650: (q) => { const F = field(q.claim), [c] = get(q.claim, /flux of \$(.*?)\$ through/), C = comps(c).map(num); return at.every((P) => curl(F, P).every((v, i) => near(v, C[i], 1e-6))) && q.lines[1].includes(c) && q.lines[2].includes(c) && seq(q, [/^Cut/, /^Round one tile/, /^Add this up/, /^In this total/, /^So only/]); },
    1250: (q) => { const v = comps(get(q.ask, /velocity \$(.*?)\$/)[0]).map(num), n = comps(get(q.ask, /right angle to \$(.*?)\$/)[0]).map(num), A = num(get(q.ask, /window of (\d+)/)[0]), L = Math.hypot(...n); /* the volume of the slanted column that passes in one second: area times height */ return A * v.reduce((s, x, i) => s + (x * n[i]) / L, 0); },
  },
} };
