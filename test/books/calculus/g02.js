// Chapter 2, third pass. Pictures are scanned with upright and level lines; claims are tried on many pairs of numbers.
import { fun, get, maths } from './kit.js';
import { curveFn, near, only, val } from './dkit.js';
import { cut, seq } from './gkit.js';

export default { rungs: {
  'function-tests': {
    1150: (q, z) => { const f = curveFn(q), up = /is increasing/.test(q.ask), pts = q.show.plot.curves[0], [a, b] = [pts[0][0], pts.at(-1)[0]], go = (x) => Math.sign(f(x + 0.02) - f(x - 0.02)); let lo = null, hi = null; for (let x = a + 0.05; x < b - 0.05; x += 0.01) if (go(x) === (up ? 1 : -1)) { lo ??= x; hi = x; } else if (lo !== null && hi < x - 0.3 && go(x + 0.2) === (up ? 1 : -1)) return false; return Math.round(lo) === z[0] && Math.round(hi) === z[1] && Math.abs(lo - z[0]) < 0.12 && Math.abs(hi - z[1]) < 0.12; },
    1250: (q) => { const C = q.show.plot.curves, most = (i) => { let m = 0; for (let t = -5.987; t < 6; t += 0.0173) m = Math.max(m, C.reduce((s, c) => s + cut(c, t, i), 0)); return m; }, yx = most(0) <= 1, xy = most(1) <= 1; return only(q, (o) => (/^Each/.test(o) ? yx && xy : /^Neither/.test(o) ? !yx && !xy : /^y is/.test(o) ? yx && !xy : xy && !yx)); },
    1300: (q) => { const [f, w, h] = get(q.claim, /f\(x\) = (.*?)\$ is (increasing|decreasing) for \$x \\ge (-?\d+)\$/), F = fun(f), d = maths(q.lines[1])[0].split(' = '), e = maths(q.lines[2])[0], H = Number(h); return [[0, 0.1], [0, 3], [1.2, 5], [2, 9]].every(([u, v]) => { u += H; v += H; const D = F(v) - F(u); return Math.sign(D) === (w === 'increasing' ? 1 : -1) && near(D, val(d[1], { u, v })) && near(D, val(e, { u, v })); }) && Math.sign(F(H - 2) - F(H)) === (w === 'increasing' ? 1 : -1) && seq(q, [/^Take any two/, /^\$f\(v\) - f\(u\)/, /^Take out/, /^Of its brackets/, /^So/]); },
  },
  'function-families': {
    1250: (q) => { const p = q.show.plot.curves[0].filter((x, i, c) => !i || x[1] !== c[i - 1][1]); let turns = 0; for (let i = 2; i < p.length; i++) if ((p[i][1] - p[i - 1][1]) * (p[i - 1][1] - p[i - 2][1]) < 0) turns++; const s = Math.sign(p.at(-1)[1] - p.at(-2)[1]); return only(q, (o) => Number(o.match(/\d+/)[0]) === turns + 1 && /positive/.test(o) === s > 0); },
  },
} };
