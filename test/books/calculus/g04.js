// Chapter 4, third pass. Identities are checked with real angles, branches by sampling the function, largest values by search.
import { fun, get, maths, top, most } from './kit.js';
import { firstBad, flawIs, near, only, val } from './dkit.js';
import { deg, range, seq } from './gkit.js';

const six = { sin: Math.sin, cos: Math.cos, tan: Math.tan, sec: (t) => 1 / Math.cos(t), csc: (t) => 1 / Math.sin(t), cot: (t) => 1 / Math.tan(t) };

export default {
  new: { 'angles-that-add': [
    (q, z) => { const v = (w) => val(get(q.ask, new RegExp(`\\\\${w} = (.*?)\\$`))[0]), u = Math.atan2(v('sin u'), v('cos u')), w = Math.atan2(v('sin v'), v('cos v')), [k, D] = get(q.ask, /with \$(\d*)\\sin\(u\+v\) = \\frac\{A\}\{(\d+)\}/); const m = (k ? Number(k) : 1) * D; return near(m * Math.sin(u + w), z[0]) && near(m * Math.cos(u + w), z[1]); },
    (q, z) => { const [a, f, d, s, n] = get(q.ask, /\$(-?\d*)\\(sin|cos) (\d+)° ([+-]) (\d*)\\sqrt2 =/), A = a === '-' ? -1 : a === '' ? 1 : Number(a); return near(A * deg[f](Number(d)) + (s === '-' ? -1 : 1) * (n || 1) * Math.SQRT2, z[0] * Math.sqrt(6) + z[1] * Math.SQRT2, 1e-9) && z.every(Number.isInteger); },
    (q) => { const [f, s] = get(q.claim, /^\$\\(sin|cos) (\d+)°/), D = maths(q.claim)[0].split(' = ')[1], put = (t) => t.replace(/\\(sin|cos) (\d+)°/g, (_, g, d) => `(${deg[g](d).toFixed(12)})`), [b] = get(q.lines[0], /point at \$(\d+)°/), [a, e] = get(q.lines[1], /by \$(\d+)°\$.*now at \$(\d+)°/); return near(val(put(D)), deg[f](s), 1e-9) && near(val(put(maths(q.lines[4])[0])), deg[f](s), 1e-9) && Number(a) + Number(b) === Number(s) && e === s && seq(q, [/^On the unit circle/, /^Turn the plane/, /^The turned/, /^The point is still/, /^(Their heights|Across they)/]); },
    (q, z) => { const c = val(get(q.ask, /\\cos t = (.*?)\$/)[0]), t = Math.acos(c), w = get(q.ask, /Find \$(.*?)\$/)[0], T = { '\\cos 2t': Math.cos(2 * t), '\\cos^2 \\frac t2': Math.cos(t / 2) ** 2, '\\sin^2 \\frac t2': Math.sin(t / 2) ** 2, '\\tan^2 \\frac t2': Math.tan(t / 2) ** 2 }[w]; return near(T, z[0], 1e-6); },
    (q) => { const T = [0.3, 1.1, 2.4], ok = (l) => maths(l).filter((m) => m.includes(' = ')).every((m) => { const s = m.replace(/\\sin\(2t \+ t\)|\\cos\(2t \+ t\)/g, (x) => (x.startsWith('\\sin') ? '\\sin(3t)' : '\\cos(3t)')).split(' = '); return T.every((t) => { const v = s.map((e) => val(e.replace(/([23])t/g, '($1t)'), { t })); return v.every((x) => near(x, v[0], 1e-9)); }); }); const bad = firstBad(q, (l) => ok(l) && !/no form/.test(l)); return flawIs(q, bad, [/sign between/, /does not double|wrong sign/, null, /cube/][bad] ?? undefined); },
    (q, z) => { const m = q.ask.match(/value of \$(.*?)\$, and/)[1], f = fun(m, 't'), t = most(f, -3.2, 3.2); return near(f(t), z[0], 1e-6) && Math.abs(Number(q.ask.match(/value of \$(\d+)\\sin t\$/)[1]) * Math.sin(t) - z[1]) < 1e-3; },
  ] },
  rungs: {
    'circle-measure': {
      1150: (q) => { const [a, b, c] = get(q.ask, /P = \((-?\d+), (-?\d+)\)\$ has the length (\d+)/).map(Number), t = Math.atan2(b, a), v = val(get(q.ask, /equal to \$(.*?)\$/)[0]); return a * a + b * b === c * c && only(q, (o) => near(six[o.match(/\\(\w+)/)[1]](t), v)); },
      1300: (q) => { const [f, v, g, w] = get(q.claim, /\\(tan|cot) t = (.*?)\$, then \$\\(sec|csc)\^2 t = (.*?)\$/), t = f === 'tan' ? Math.atan(val(v)) : Math.atan(1 / val(v)); return near(six[f](t), val(v)) && near(six[g](t) ** 2, val(w)) && maths(q.lines[4])[0].split(' = ').slice(1).every((e) => near(val(e), val(w))) && seq(q, [/^The point/, /^By Pythagoras/, /may be divided/, /^With/, /^Put in/]); },
    },
    'inverse-branches': {
      1300: (q) => { const f = fun(get(q.ask, /^\$f\(x\) = (.*?)\$ has/)[0]), tan = /\\tan/.test(q.ask); const R = [f, 0, Math.PI, 20000]; const whole = tan ? null : [-top((x) => -f(x), R[1], 7), top(f, 0, 7)]; return only(q, (o) => { const [a, b] = get(o, /^\$[[(](.*),\\ (.*)[\])]\$$/).map((x) => val(x)), e = 1e-7 * (b - a), xs = range(4001, (i) => a + e + ((b - a - 2 * e) * i) / 4000), y = xs.map(f), s = Math.sign(y[1] - y[0]); if (!y.every((v, i) => !i || Math.sign(v - y[i - 1]) === s)) return false; return tan ? Math.max(...y) > 1e3 && Math.min(...y) < -1e3 : near(Math.min(...y), whole[0], 1e-5) && near(Math.max(...y), whole[1], 1e-5); }); },
    },
  },
};
