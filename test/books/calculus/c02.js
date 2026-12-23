// Chapter 2, deeper pass. Ranges and domains are found by sampling the function on a fine grid and probing each
// offered interval; symmetry by comparing f(-x) with f(x); inverses by composing. function-families[0] only restates
// the definitions of the families as patterns in the formula, and inverse-reasoning[0] (order) checks the claim, not the order.
import { body, diff, fun, get, zeros } from './kit.js';
import { assert, firstBad, flawIs, holds, maths, near, only, val } from './dkit.js';

const sets = (tex) => tex.replace(/\$/g, '').split(' \\cup ').map((s) => { const m = s.match(/^([[(])(.*), (.*)([\])])$/), v = (t) => (t === '\\infty' ? Infinity : t === '-\\infty' ? -Infinity : Number(t)); return { lo: v(m[2]), hi: v(m[3]), lc: m[1] === '[', hc: m[4] === ']' }; });
const inSet = (S, y) => S.some((s) => (y > s.lo || (s.lc && y === s.lo)) && (y < s.hi || (s.hc && y === s.hi)));
const GRID = (() => { const x = []; for (let i = -20000; i <= 20000; i++) x.push(i / 500); for (let t = 40; t < 1e4; t *= 1.01) x.push(t, -t); return x.sort((a, b) => a - b); })();
/** Is the range of f exactly the set S? Every sampled value must lie in S, closed ends must be reached, open ends not, and points just inside reached. */
const rangeIs = (vals, S, ends = []) => {
  const got = (y) => vals.some((v, i) => Math.abs(v - y) < 1e-12 || (i && Number.isFinite(v) && Number.isFinite(vals[i - 1]) && (v - y) * (vals[i - 1] - y) < 0 && Math.min(Math.abs(v - y), Math.abs(vals[i - 1] - y)) < 0.2 * (1 + Math.abs(y))));
  if (!vals.every((v) => !Number.isFinite(v) || inSet(S, v)) || !ends.every((e) => got(e) === inSet(S, e))) return false;
  return S.every((s) => [[s.lo, s.lc, 1], [s.hi, s.hc, -1]].every(([e, closed, d]) => (Number.isFinite(e) ? got(e) === closed && got(e + d * 0.01) : got(-d * 50))));
};
const family = (f) => (/\^x|\\sin|\\log/.test(f) ? 'Transcendental' : /\\sqrt|\^\{\d\/\d\}/.test(f) ? 'Algebraic, but not rational' : /\\frac\{[^{}]*\}\{[^{}]*x|x\^\{-/.test(f) ? 'Rational, but not polynomial' : 'Polynomial');

export default {
  'function-tests': [
    (q) => { const rows = q.show.table.rows, fn = rows.every(([x, y]) => rows.every(([u, w]) => u !== x || w === y)), one = rows.every(([x, y]) => rows.every(([u, w]) => w !== y || u === x)); return !fn ? 'Not a function' : one ? 'A function, and one-to-one' : 'A function, but not one-to-one'; },
    (q) => { const f = fun(body(q)), vals = GRID.map(f); const ends = q.options.flatMap((o) => sets(o).flatMap((s) => [s.lo, s.hi])).filter(Number.isFinite); return only(q, (o) => rangeIs(vals, sets(o), ends)); },
    (q) => { const f = fun(body(q)), g = fun(body(q, 'g(x)')), gf = /g \\circ f/.test(q.ask), ok = (x) => Number.isFinite(gf ? g(f(x)) : f(g(x) + 1e-9)), all = q.options.map(sets), probes = [-1e4, 1e4];
      for (const S of all) for (const s of S) for (const e of [s.lo, s.hi]) if (Number.isFinite(e)) probes.push(e, e - 1e-3, e + 1e-3, e + 0.37, e - 0.37);
      return only(q, (o, i) => probes.every((x) => inSet(all[i], x) === ok(x))); },
  ],
  'symmetry-reasoning': [
    (q) => { const f = fun(body(q).replace(/ even, odd or neither\?$/, '')), xs = [0.7, 1.3, 2.1], even = xs.every((x) => near(f(-x), f(x))), odd = xs.every((x) => near(f(-x), -f(x))); return even ? 'Even' : odd ? 'Odd' : 'Neither'; },
    (q) => { const [fr, gr] = q.show.table.rows.map((row) => row.slice(1).map(Number)), f = (x) => Math.sign(x) * fr[Math.abs(x) - 1], g = (x) => gr[Math.abs(x) - 1]; return val(get(q.ask, /Find \$(.*)\$\.$/)[0], { f, g }); },
    (q, [input, value]) => { const [b, s, a0] = get(q.ask, /f\((\d+)x ([+-]) (\d+)\)/), a = (s === '+' ? 1 : -1) * a0, odd = /an odd function/.test(q.ask), [p, v] = get(q.ask, /that \$f\((-?\d+)\) = (-?\d+)\$/).map(Number);
      const models = odd ? [(t) => (v * (t - a)) / (p - a), (t) => (v * Math.sin(t - a)) / Math.sin(p - a)] : [(t) => v + 2 * ((t - a) ** 2 - (p - a) ** 2), (t) => (v * Math.cos(t - a)) / Math.cos(p - a)];
      return input !== p && models.every((F) => near(F(p), v) && [0.3, 1.1].every((x) => near(F(-b * x + a), (odd ? -1 : 1) * F(b * x + a))) && near(F(input), value)); },
  ],
  'inverse-reasoning': [
    (q) => { const h = fun(get(q.claim, /h\(x\) = (.*)\$ is one-to-one/)[0]), v = Array.from({ length: 81 }, (_, i) => h((i - 40) / 100)), d = v.slice(1).map((y, i) => Math.sign(y - v[i])); return d.every((s) => s === d[0] && s !== 0) && /^Suppose/.test(q.lines[0]) && /so \$h\$ is one-to-one/.test(q.lines[4]); },
    (q, [a, x]) => { const f = fun(body(q).replace(/ fails.*/, '')), right = /\[a, \\infty\)/.test(q.ask), v = Number(get(q.fields[1].label, /\((-?\d+)\)/)[0]); return [0.5, 2, 7].every((t) => near(f(a + t), f(a - t))) && near(f(x), v) && (right ? x >= a : x <= a); },
    (q) => { const f = fun(get(q.claim, /f\(x\) = (.*?)\$ is/)[0]), ts = [0.31, 1.7, -2.3], envs = ts.map((x) => ({ x, y: f(x) }));
      const ok = (l) => maths(l).every((m) => { if (m.startsWith('f^{-1}(x) = ')) return ts.every((t) => near(f(val(m.slice(12), { x: t })), t)); return !/ = /.test(m) || holds(`$${m}$`, envs); });
      assert.ok(q.bad >= 0 || ok(`$${get(q.claim, /(f\^\{-1\}\(x\) = .*?)\$/)[0]}$`), 'the claim'); const bad = firstBad(q, ok);
      return flawIs(q, bad, bad < 0 ? null : [null, /must be multiplied/, /changes its sign/, /not \$\\frac\{1\}\{f\}\$/][bad]); },
  ],
  'function-families': [
    (q) => family(body(q)),
    (q) => { const [t, b] = get(q.ask, /\\frac\{(.*)\}\{(.*)\}\$ has/).map((s) => fun(s)), zb = zeros(b, -20, 20), hole = zb.find((z) => Math.abs(t(z)) < 1e-6), other = zb.find((z) => z !== hole); return { near: [hole, diff(t, hole) / diff(b, hole), other], tol: 1e-5 }; },
  ],
};
