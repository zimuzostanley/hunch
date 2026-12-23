// Chapter 4, deeper pass. Sectors are recomputed from whichever two measurements are given; the walk round the circle is
// checked with sin and cos themselves; identities by evaluating both sides; the wave by scanning its plot; small angles by
// the true values; branch questions by searching the interval or the branch numerically, never by the rule used to make them.
import { cross0, fun, get, nums } from './kit.js';
import { assert, curveFn, firstBad, flawIs, maths, near, numbers, only, val } from './dkit.js';

const PI = Math.PI, F = { sin: Math.sin, cos: Math.cos, tan: Math.tan }, INV = { sin: Math.asin, cos: Math.acos, tan: Math.atan };
export default {
  'circle-measure': [
    (q) => { const v = numbers(q.ask.split('. Find')[0]); let rad, th; if (/has radius .* and an angle/.test(q.ask)) [rad, th] = v; else if (/has radius/.test(q.ask)) { rad = v[0]; th = v[1] / v[0]; } else { th = v[1]; rad = v[0] / v[1]; }
      const all = { 'Arc length (cm)': rad * th, 'Angle (radians)': th, 'Radius (cm)': rad, 'Area (cm²)': (th / (2 * PI)) * PI * rad * rad }; return q.fields.map((f) => all[f.label]); },
    (q) => { const f = curveFn(q), xs = Array.from({ length: 2401 }, (_, i) => i / 200), ys = xs.map(f), hi = Math.max(...ys), lo = Math.min(...ys), peaks = xs.filter((x, i) => i > 0 && i < 2400 && ys[i] >= ys[i - 1] && ys[i] > ys[i + 1] && ys[i] > hi - 0.02), dips = xs.filter((x, i) => i > 0 && i < 2400 && ys[i] <= ys[i - 1] && ys[i] < ys[i + 1] && ys[i] < lo + 0.02), gap = Math.min(...dips.map((x) => Math.abs(x - peaks[0])));
      return { near: [(hi - lo) / 2, 2 * gap, (hi + lo) / 2], tol: 0.03 }; },
    (q) => { const t = nums(q, /t = (-?[\d.]+)\$/)[0], s = Math.sin(t), c = Math.cos(t), quad = s > 0 ? (c > 0 ? 'I' : 'II') : c < 0 ? 'III' : 'IV'; assert.ok(Math.min(Math.abs(s), Math.abs(c)) > 0.05, 'not on an axis');
      return only(q, (o) => (/Quadrant/.test(o) ? o === `Quadrant ${quad}` : (/sin t > 0/.test(o) === s > 0) && (/cos t > 0/.test(o) === c > 0))); },
    (q) => { const f = fun(get(q.ask, /t\$, \$(.*) = k\\sin t/)[0], 't'), k = f(PI / 2), m = f(0); assert.ok([0.7, 2.9, -1.3].every((t) => near(f(t), k * Math.sin(t) + m * Math.cos(t))), 'identity'); return { near: [k, m], tol: 1e-9 }; },
  ],
  'small-angle': [
    (q) => { const [expr, e] = get(q.ask, /radians\. \$(.*) \\approx K \\times 10\^\{-(\d+)\}\$/), K = val(expr) * 10 ** Number(e); return { near: [K], tol: Math.max(0.006, K * 0.011) / Math.max(1, K) * 0.999 }; },
    (q) => { const [fn, k, m] = get(q.claim, /\\frac\{\\(sin|tan)\((\d*)x\^\\circ\)\}\{(\d*)x\}/), K = Number(k || 1), M = Number(m || 1), L = (K * PI) / 180 / M, x = 1e-5, said = (s) => val(maths(s).filter((m) => m.includes(' = ')).at(-1).split(' = ').at(-1));
      assert.ok(near(F[fn]((K * x * PI) / 180) / (M * x), L, 1e-6), 'limit'); assert.ok(near(said(q.claim), L), 'claimed');
      const bad = firstBad(q, (l, i) => { if (i === 0) return /radians/.test(l) && near(val(get(l, /u = (.*?)\$/)[0], { x: 1 }), (K * PI) / 180); if (i === 1) return /\\to 1\$\.$/.test(l) && /radians/.test(l); if (i === 2) return near(val(get(l, /and \$\\frac\{u\}\{\d*x\} = (.*?)\$/)[0]), L); return near(said(l), L); });
      return flawIs(q, bad, bad < 0 ? null : [/only when \$u\$ is in radians/, /ratio tends to 1/, /\$u\$ is on top/][bad]); },
  ],
  'inverse-branches': [
    (q) => { const [fn, c] = get(q.ask, /solutions of \$\\(sin|cos|tan) t = (-?[\d.]+)\$/), z = cross0((t) => (Math.abs(F[fn](t)) > 50 ? NaN : F[fn](t) - Number(c)), 0, 2 * PI).filter((t) => near(F[fn](t), Number(c), 1e-6)); assert.equal(z.length, 2, `${z}`); assert.ok(near(INV[fn](Number(c)), nums(q, /\) = (-?[\d.]+)\$\. Using/)[0], 6e-4), 'quoted value'); return { near: z, tol: 2e-3 }; },
    (q) => { return val(get(q.ask, /value of \$(.*?)\$\./)[0]); },
    (q) => { const f = fun(get(q.ask, /D\(t\) = (.*?)\$ at time/)[0], 't'), P = nums(q, /\\frac\{2\\pi\}\{(\d+)\}/)[0], lev = val(get(q.ask, /than \$(.*?)\$ metres/)[0]), more = /more than/.test(q.ask), n = 240000; let c = 0; for (let i = 0; i < n; i++) { const y = f(((i + 0.5) * P) / n); if (more ? y > lev : y < lev) c++; } return { near: [(c * P) / n], tol: 1e-4 }; },
    (q) => { const [fn, N] = get(q.ask, /\\arc(sin|cos|tan)\(\\(?:sin|cos|tan) ([\d.]+)\)/), x = Number(N), v = INV[fn](F[fn](x)), hits = []; for (let a = -40; a <= 40; a++) for (const b of [1, -1]) if (near(a * PI + b * x, v, 1e-9)) hits.push([a, b]); assert.equal(hits.length, 1, `${hits}`); return hits[0]; },
    (q) => { const [a, b] = get(q.ask, /\$\\arctan (.*?) \+ \\arctan (.*?) = \\arctan c/).map((s) => val(s)), S = Math.atan(a) + Math.atan(b), [cn, cd, n] = q.fields.map((f) => f.answer), g = (x, y) => (y ? g(y, x % y) : Math.abs(x));
      assert.ok(cd > 0 && g(cn, cd) === 1, 'lowest terms'); assert.ok([-1, 0, 1].includes(n) && near(Math.atan(cn / cd) + n * PI, S, 1e-9), `${cn}/${cd}, ${n}`); assert.ok(Math.abs(Math.abs(S) - PI / 2) > 1e-6, 'not on the edge'); return [cn, cd, n]; },
  ],
};
