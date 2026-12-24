// Chapter 6, deeper pass. Functions are sampled near and far from the point to decide what holds of them; worst errors are
// found by trying every combination of signs; in the proofs, tolerances and constants are read off the lines and added up.
import { fun, get } from './kit.js';
import { assert, firstBad, flawIs, maths, near, only, run, parse, val } from './dkit.js';

const signs = [[1, 1], [1, -1], [-1, 1], [-1, -1]], tolOf = (s) => val(s.replace(/\\varepsilon/g, 'E'), { E: 1 });
/** Reads f(x) = ... , which may be in cases, as a function. */
const reader = (tex) => { const m = tex.match(/\\begin\{cases\} (.*) \\end\{cases\}/); if (!m) return fun(tex); const rows = m[1].split(' \\\\ ').map((w) => { const [f, c] = w.split(' & '), [, op, p] = c.match(/x (<|=|\\ge|\\ne) (-?\d+)/); return [fun(f), { '<': (x) => x < p, '=': (x) => x === Number(p), '\\ge': (x) => x >= p, '\\ne': (x) => x !== Number(p) }[op]]; }); return (x) => rows.find((w) => w[1](x))[0](x); };
export default {
  'quantifier-game': [
    (q) => { const [L, p, a, d] = [...get(q.ask, /\|f\(x\) ([+-] \d+)\| < ([\d.]+)\$ whenever \$0 < \|x ?([+-] \d+)?\| < ([\d.]+)/)].map((s) => (s === undefined ? 0 : Number(s.replace(' ', '')))), l = -L, at = -a;
      // Functions consistent with what is known: judge each option against all of them.
      const V = q.ask.match(/f\(-?\d+\) = (-?\d+)/), F = [(x) => l, (x) => l + p * 0.9, (x) => (x > at ? l + p * 0.9 : l - p * 0.9)].map((g) => (x) => (x === at ? (V ? Number(V[1]) : l + 50) : Math.abs(x - at) < d ? g(x) : l + 9 * p)), pts = [1e-9, 0.3, 0.7, 0.999].flatMap((k) => [at + k * d, at - k * d]);
      const wins = (f, e, D) => [1e-6, 0.2, 0.5, 0.9, 0.999].every((k) => [1, -1].every((s) => Math.abs(f(at + s * k * D) - l) < e)), all = (t) => F.every(t);
      return only(q, (o) => { if (/and every larger/.test(o)) return all((f) => wins(f, p, d) && wins(f, 2 * p, d)); if (/every .* smaller than/.test(o)) return all((f) => wins(f, p / 2, d)); if (/lim.*f\(x\) = /.test(o)) { const c = Number(get(o, /= (-?\d+)\$/)[0]); return all((f) => pts.slice(0, 2).every((x) => Math.abs(f(x) - c) < 1e-6)); } if (/^\$f\(.*within/.test(o)) return all((f) => Math.abs(f(at) - l) < p); if (/still answers/.test(o)) return all((f) => wins(f, p, d)); if (/no longer/.test(o)) return !all((f) => wins(f, p, d)); if (/does not exist/.test(o)) return all((f) => Math.abs(f(pts[0]) - f(pts[1])) > 1e-6);
        if (/below/.test(o)) return all((f) => [0.01, 0.5, 0.99].every((k) => wins(f, p, k * d))); if (/above/.test(o)) return all((f) => wins(f, p, 1.5 * d)); if (/^None|^Only/.test(o)) return !all((f) => wins(f, p, 0.4 * d)); throw new Error(o); }); },
    (q) => { const [body, a, C] = get(q.ask, /f\(x\) = (.*?)\$\. Someone claims \$\\lim_\{x \\to (-?\d+)\} f\(x\) = (-?[\d.]+)\$/), f = reader(body), v = []; for (let i = 0; i < 4000; i++) for (const s of [1, -1]) v.push(f(Number(a) + s * (1e-3 + i * 1e-6))); const lo = Math.min(...v), hi = Math.max(...v); return { near: [Math.max(hi - C, C - lo), (hi - lo) / 2], tol: 1e-4 }; },
    (q) => { const off = (re) => { const m = q.ask.match(re); assert.ok(m, q.ask); return m[1] ? (m[1] === '-' ? 1 : -1) * Number(m[2]) : 0; }, a = off(/\|x(?: ([+-]) (\d+))?\|/), L = off(/\|f\(x\)(?: ([+-]) (\d+))?\|/), say = q.ask, not = /does not satisfy/.test(say), z = /0 < \|/.test(say), forE = say.indexOf('varepsilon') < say.indexOf('delta'), ex = /^There is/.test(say), S = (z ? [] : [0]).concat([1e-9, 1e-7, 1e-5, 1e-3, 0.1, 1, 50, 5000].flatMap((h) => [h, -h]));
      const truth = (f) => { const worst = (D) => Math.max(...S.filter((h) => Math.abs(h) < D).map((h) => Math.abs(f(a + h) - L))), Ds = [1e-8, 1e-6, 1e-4, 1e-2, 0.5, 10, 1e4];
        if (forE && !ex) return worst(1e-8) < 1e-6; if (!forE && ex) return Ds.some((D) => worst(D) === 0); if (!forE && !ex) return Ds.every((D) => worst(D) < 1e6); return worst(1e4) < 100; };
      return only(q, (o) => truth(reader(get(o, /f\(x\) = (.*)\$$/)[0])) !== not); },
  ],
  'error-budget': [
    (q) => { const [u, v, e] = get(q.ask, /less than \$([\d.]+)\$ from .* less than \$([\d.]+)\$ from .* number that \$(.*?)\$ is certain/), t = parse(e.replace(/f\(x\)/g, 'F').replace(/g\(x\)/g, 'G')); return Math.max(...signs.map(([s, w]) => Math.abs(run(t, { F: s * u, G: w * v })))); },
    (q) => { const [u, L, v, M, P] = get(q.ask, /within \$([\d.]+)\$ of \$(-?\d+)\$ and .* within \$([\d.]+)\$ of \$(-?\d+)\$\. .* from \$(-?\d+)\$/).map(Number); assert.equal(L * M, P); return Math.max(...signs.map(([s, w]) => Math.abs((L + s * u) * (M + w * v) - P))); },
    (q) => { const [a, k, l, c] = get(q.ask, /x \\to (\d+)\} \\frac\{(\d+)\}\{x\} = (.*?)\$, first insist that \$\\delta \\le ([\d.]+)\$/), A = Number(a), C = Number(c); assert.ok(near(k / A, val(l))); let worst = 0; for (let i = 0; i <= 20000; i++) { const x = A - C + (2 * C * i) / 20000; if (Math.abs(x - A) > 1e-9) worst = Math.max(worst, Math.abs(k / x - k / A) / Math.abs(x - A)); } return { near: 1 / worst, tol: 1e-3 }; },
  ],
  'limit-law-proofs': [
    (q) => { const l = q.lines; if (/^If \$f/.test(q.claim)) { const [L, M, al, be, K] = get(q.claim, /f\(x\) \\to (-?\d+)\$ and \$g\(x\) \\to (-?\d+)\$ .* then \$(\d+)f\(x\) \+ (\d+)g\(x\) \\to (-?\d+)/).map(Number), t = [...l[1].matchAll(/\| < (\\frac\{.*?\}\{\d+\})\$/g)].map((m) => tolOf(m[1])); return al * L + be * M === K && near(al * t[0], 0.5) && near(be * t[1], 0.5) && /^Let/.test(l[0]) && /^By hyp/.test(l[1]) && /^Put/.test(l[2]) && /^By the tri/.test(l[3]) && /^The right/.test(l[4]); }
      if (/cannot tend/.test(q.claim)) { const [L, M] = get(q.claim, /both \$(-?\d+)\$ and \$(-?\d+)\$/).map(Number), e = Number(get(l[0], /varepsilon = ([\d.]+)/)[0]); return near(2 * e, Math.abs(L - M)) && Number(get(l[3], /\$([\d.]+) \\le/)[0]) === Math.abs(L - M) && /^Suppose it/.test(l[0]) && /^Then/.test(l[1]) && /^Choose one/.test(l[2]) && /^For that/.test(l[3]); }
      const [B, c] = get(q.claim, /\\le (\d+)\$.*\} (\d+)(?:\(|x)/).map(Number), d = tolOf(get(l[1], /delta = (.*?)\$/)[0]); return near(d * c * B, 1) && Number(get(l[3], /\\le (\d+)\|/)[0]) === c * B && /^Let/.test(l[0]) && /^Suppose/.test(l[2]) && /^That/.test(l[4]); },
    (q) => { const [L, M, al, b, K] = get(q.claim, /f\(x\) \\to (-?\d+)\$ and \$g\(x\) \\to (-?\d+)\$ .* then \$(\d+)f\(x\) - (\d+)g\(x\) \\to (-?\d+)/).map(Number); assert.equal(al * L - b * M, K); const t = [...q.lines[0].matchAll(/\| < (\\varepsilon|\\frac\{\\varepsilon\}\{\d+\})\$/g)].map((m) => tolOf(m[1])); assert.equal(t.length, 2);
      const bad = firstBad(q, (l, i) => { if (i === 1) return /\\min/.test(l) && /0 < \|/.test(l); if (i === 2) { const m = l.match(/\\le (\d+)\|.*?\| ([+-]) (\d+)\|/), w = (s) => al * s[0] - b * s[1]; return signs.every((s) => Math.abs(w(s)) <= m[1] * 1 + (m[2] === '+' ? 1 : -1) * m[3] + 1e-9); } if (i === 3) return al * t[0] + b * t[1] <= 1 + 1e-9; return true; });
      return flawIs(q, bad, bad < 0 ? null : bad === 1 ? (/\\max/.test(q.lines[1]) ? /larger distance/ : /itself/) : bad === 2 ? /can add/ : /more than/); },
  ],
};
