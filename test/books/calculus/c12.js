// Chapter 12, deeper pass. Slopes are measured numerically; statements about mirrors and growth rates are simulated.
import { diff, fun, get } from './kit.js';
import { firstBad, flawIs, near, only, val } from './dkit.js';

const starts = (q, w) => w.every((s, i) => q.lines[i].includes(s));
export default {
  'growth-and-slope': [
    (q) => { const f = fun(get(q.ask, /derivative of \$(.*)\$\?/)[0]); return only(q, (o) => { const g = fun(o.replace(/\$/g, '')); return [0.7, 1.4, 2.1].every((x) => near(g(x), diff(f, x), 1e-5)); }); },
    (q) => { const [C, p, z] = get(q.ask, /y = (-?\d*)e\^\{kx\}\$ at \$x = (-?\d+)\$ .* \$x = (-?[\d.]+)\$/), P = Number(p), k = q.answer, c = C === '' ? 1 : C === '-' ? -1 : Number(C), f = (x) => c * Math.exp(k * (x - P)); return near(P - f(P) / diff(f, P), Number(z), 1e-6); },
    (q) => { const Q = get(q.ask, /Q = (.*?)\$/)[0], g = [...q.ask.matchAll(/(growing|shrinking) at (\d+)%/g)].map((m) => (m[1] === 'growing' ? 1 : -1) * m[2]), at = (t) => val(Q, { A: 3 * Math.exp(g[0] * t), B: 2 * Math.exp(g[1] * t), C: 5 * Math.exp(g[2] * t) }); return { near: Math.log(at(1e-3) / at(-1e-3)) / 2e-3, tol: 1e-5 }; },
    (q) => { const [a, b, m, t] = get(q.ask, /f\((-?\d+)\) = (-?\d+)\$ and \$f'\(-?\d+\) = (-?[\d.]+)\$\. Let \$h\(x\) = (.*?)\$/), [A, B, M] = [a, b, m].map(Number), f = (x) => B + M * (x - A), g = (y) => { let lo = A - 1, hi = A + 1; for (let i = 0; i < 80; i++) { const c = (lo + hi) / 2; if ((f(c) - y) * Math.sign(M) > 0) hi = c; else lo = c; } return (lo + hi) / 2; }; return { near: diff((x) => val(t.replace(/g\(x\)/g, 'G'), { x, G: g(x) }), B, 1e-4), tol: 1e-4 }; },
    (q, [u, w]) => { const [t, m, n] = get(q.ask, /y = c(x\^\{\d+\})(.*?)\$ touches \$y = (.*?)\$/), L = fun(n), F = get(q.ask, /and \$\\ln\\left\((.*?)\\right\)\$/)[0], c = Math.exp(w) / val(F, { c: 1 }), f = (x) => c * fun(t)(x) + Number(m.replace(/ /g, '')), x0 = Math.exp(u); return near(f(x0), L(x0), 1e-3) && near((diff(f, x0, x0 * 1e-4) - diff(L, x0, x0 * 1e-4)) * x0, 0, 1e-3) && [0.5, 0.8, 1.25, 2].every((k) => f(k * x0) > L(k * x0)); },
  ],
  'round-the-circle': [
    (q) => { const [t, n] = get(q.ask, /f\(x\) = (.*?)\$\. Find \$f\^\{\((\d+)\)\}/), f = fun(t); return { near: f((Number(n) * Math.PI) / 2) * (/-x/.test(t) && n % 2 ? 1 : 1), tol: 1e-6 }; }, // a sine or cosine differentiated n times is itself, n quarter turns on
    (q, [A, B]) => { const [t, d] = get(q.ask, /so that \$(.*?)\$ has derivative \$(.*?)\$\.$/), f = (x) => val(t, { x, A, B }); return [0, 0.4, 1.1].every((x) => near(diff(f, x), val(d, { x }), 1e-5)); },
    (q) => {
      if (/degrees/.test(q.claim)) { const k = Number(get(q.claim, /of \$(\d+)x\$/)[0]), f = (x) => Math.sin((k * x * Math.PI) / 180), bad = firstBad(q, (l) => { let m; if (/whatever unit/.test(l)) return false; if ((m = l.match(/f\(x\) = (.*?)\$/))) return near(val(m[1], { x: 1.7 }), f(1.7)); if ((m = l.match(/f'\(x\) = (.*?)\$/))) return near(val(m[1], { x: 1.7 }), diff(f, 1.7), 1e-7); if ((m = l.match(/slope is \$(.*?)\$/))) return near(val(m[1]), diff(f, 0), 1e-7); return true; }); return flawIs(q, bad, bad < 0 ? null : bad === 1 ? /inside/ : /whatever unit/.test(q.lines[0]) ? /radians/ : /upside down/); }
      const f = fun(get(q.claim, /y = (.*?)\$/)[0]), arc = /arccos/.test(q.claim), k = arc ? Number(get(q.claim, /\((\d+)x\)/)[0]) : 1, xs = arc ? [0.3 / k, 0.7 / k] : [0.8, 1.9], bad = firstBad(q, (l) => { if (/power rule brings/.test(l)) return false; const m = [...l.matchAll(/\$([^$]*? = [^$]*?)\$/g)].map((z) => z[1]).filter((z) => !/le/.test(z)); return m.every((z) => xs.every((x) => { const [L, R] = z.replace(/y'/g, 'D').split(' = ').map((s) => val(s, { x, y: f(x), D: diff(f, x, 1e-4 * x) })); return near(L, R, 1e-5); })); });
      return flawIs(q, bad, bad < 0 ? null : arc ? (bad === 2 ? /whole of/ : /= 1\$/.test(q.lines[1]) ? /has slope/ : /minus sine/) : [/does not change/, /factor by factor/, /not \$y'\$ alone/][bad]);
    },
  ],
  'inverse-slopes-proved': [
    (q) => { if (/ln x\$ at/.test(q.claim)) { const a = Number(get(q.claim, /x = (\d+)\$/)[0]), u = 0.013, h = u * a, v = (Number(get(q.claim, /of \$(\d+)/)[0]) * Math.log((a + h) / a)) / h; return [0, 1, 2].every((i) => near(val(q.lines[i].match(/(?:= |becomes \$|this is \$)(\\frac\{\d+\}\{(?:h|\d+)\} ?(?:\\ln|\\cdot).*?)\$\.$/)[1].replace(/\\left\[(.*)\\right\]/, '($1)'), { h, u }), v, 1e-9)) && starts(q, ['difference quotient is', 'Put $u', 'as a power', 'continuous', 'So the diff']); }
      const [f, d] = get(q.claim, /derivative of \$(.*?)\$ is \$(.*?)\$\./).map((s) => fun(s.replace('\\,', ' '))); return near(diff(f, 0.9, 1e-4), d(0.9), 1e-6) && starts(q, /arctan/.test(q.claim) ? ['Let $y$', 'Differentiate', 'Since', 'Divide by'] : /sqrt/.test(q.claim) ? ['Write', 'has slope', 'chain rule', 'started with', 'Combine'] : ['Since', 'its slope is', 'chain rule', 'Turning']); },
  ],
};
