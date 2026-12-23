// Chapter 7, deeper pass. Behaviour near a point is read off sampled values; algebraic steps are evaluated on both sides;
// "what must follow" is tested against many pairs of functions, tame and wild, that fit what is given.
import { fun, get, nums, given } from './kit.js';
import { assert, firstBad, flawIs, maths, near, only, val } from './dkit.js';

const hs = [1e-3, 1.3e-3, 1.7e-3, 2.1e-3, 2.9e-3];
/** The one-sided limit of f at a by extrapolating in h. */
const edge = (f, a, s, h = 1e-3) => { const v = [1, 2, 4].map((k) => f(a + s * k * h)); return (8 * v[0] - 6 * v[1] + v[2]) / 3; };
const settle = (f, tol = 2e-2) => { const v = []; for (let i = 1; i <= 40; i++) for (const s of [1, -1]) v.push(f(s * i * 1.37e-5)); const lo = Math.min(...v), hi = Math.max(...v); return hi - lo < tol ? (lo + hi) / 2 : null; };
const WILD = [(c) => () => c, (c) => (x) => c + x, (c) => (x) => c + Math.sin(1 / x), (c) => (x) => c + 1 / x, (c) => (x) => c + x * Math.sin(1 / x), (c) => (x) => c + x * x, (c) => (x) => c + 1 / (x * x), (c) => (x) => c + Math.sign(x)];

export default {
  'substitution-verdict': [
    (q) => { const [t, a] = get(q.ask, /f\(x\) = (.*?)\$ do as \$x \\to (-?\d+)/), f = fun(t), A = Number(a), big = (s) => Math.abs(f(A + s * 1e-3) / f(A + s * 1e-2)) > 5, [l, r] = [-1, 1].map((s) => f(A + s * 1e-3));
      const want = big(1) ? (l * r > 0 ? /same sign/ : /opposite signs/) : Math.abs(l - r) > 0.5 ? /different number/ : /^It tends to a number/; return only(q, (o) => want.test(o)); },
    (q, [k, L]) => { const [t, a] = get(q.ask, /which \$(.*?)\$ tends to a number as \$x \\to (-?\d+)/), at = (kk) => fun(t, 'x', { k: kk }), A = Number(a); assert.ok(Math.abs(at(k + 0.5)(A + 1e-4)) > 100, 'only one k'); return near(edge(at(k), A, 1), L, 1e-4) && near(edge(at(k), A, -1), L, 1e-4); },
    (q) => { const p = Number(get(q.ask, /\{x\} = (-?\d+)\$/)[0]), E = ['A', 'B', 'C'].map((n) => get(q.ask, new RegExp(`${n} = (.*?)\\$`))[0]); // two different functions with the same rate must give the same three limits
      const v = [(x) => p * x, (x) => p * Math.sin(x) + 3 * x * x].map((f) => E.map((t) => { const g = fun(t, 'x', { f }); return (edge(g, 0, 1) + edge(g, 0, -1)) / 2; })); v[0].forEach((x, i) => assert.ok(near(x, v[1][i], 1e-3))); return { near: v[0], tol: 1e-3 }; },
  ],
  'legal-moves': [
    (q) => { const [a, t] = get(q.claim, /x \\to (-?\d+)\} (.*)\$$/), A = Number(a), f = fun(t), L = edge(f, A, 1), xs = [0.3, -0.2, 0.05].map((h) => A + h), top = fun(t.match(/^\\frac\{(.*)\}\{(.*?)\}$/)[1]);
      const ok = (l) => { if (/quotient law/.test(l)) return false; let m; if ((m = l.match(/Combine the top: \$(.*) = (.*?)\$/)) || (m = l.match(/The top becomes \$(.*) = (.*?)\$/))) return xs.every((x) => near(fun(m[1])(x), fun(m[2])(x), 1e-8)); if ((m = l.match(/(?:the fraction is|the fraction equals) \$(.*?)\$\./))) return xs.every((x) => near(fun(m[1])(x), f(x), 1e-8)); if ((m = l.match(/the limit is \$(.*?)\$\.$/))) return near(val(m[1]), L, 1e-4); return true; };
      assert.ok(xs.every((x) => Number.isFinite(top(x)))); const bad = firstBad(q, ok); return flawIs(q, bad, bad < 0 ? null : /quotient law/.test(q.lines[bad]) ? /quotient law/ : /Combine/.test(q.lines[bad]) ? /wrong way round/ : /becomes/.test(q.lines[bad]) ? /difference of squares/ : /fraction is/.test(q.lines[bad]) ? /is \$-1\$/ : /equals/.test(q.lines[bad]) ? /belongs on the bottom/ : /tends to \$\d+ \+/); },
    (q) => { const told = [...q.ask.matchAll(/\\to -?\d+\} (.*?) = (-?\d+)\$/g)].map((m) => [m[1], Number(m[2])]), has = (n) => told.find(([e]) => e === n)?.[1], F = 'f(x)', G = 'g(x)', S = has(`(${F} + ${G})`), P = has(`${F}${G}`), Q = has(`\\frac{${F}}{${G}}`), L = has(F), M = has(G), models = [];
      for (const w of WILD) for (const c of [0, 1, -3, 5, S ?? 0, (S ?? 0) - (L ?? 0), P && L ? P / L : 2, L ?? 4]) for (const e of [0, 1]) { // start from any g (or f), make the other fit the second fact, and keep the pair if it fits everything
        const g = w(c), noise = (x) => (e ? x : 0), pairs = [[(x) => (S !== undefined ? S + noise(x) - g(x) : P !== undefined ? (P + x * noise(x)) / g(x) : Q * g(x)), g]];
        if (P !== undefined) pairs.push([(x) => x * x, (x) => (P + (P === 0 ? x * noise(x) * x * w(c)(x) : 0)) / (x * x)], [(x) => x * x, P === 0 ? (x) => (Math.abs(w(c)(x)) < 1e6 && Math.abs(x) < 1 ? c + Math.sin(1 / x) * e : 0) : (x) => P / (x * x)]); if (Q !== undefined) pairs.push([w(L ?? c), (x) => w(L ?? c)(x) / Q], [(x) => Q * x, (x) => x]);
        for (const [f, h] of pairs) { const fits = [[F, f], [G, h], [`(${F} + ${G})`, (x) => f(x) + h(x)], [`${F}${G}`, (x) => f(x) * h(x)], [`\\frac{${F}}{${G}}`, (x) => f(x) / h(x)]]; if (told.every(([n, v]) => { const s = settle(fits.find(([k]) => k === n)[1]); return s !== null && Math.abs(s - v) < 0.02; })) models.push({ f, g: h }); } }
      assert.ok(models.length >= 1, 'some pair fits'); const lims = (n) => models.map((m) => settle(m[n]));
      const truth = (o) => { const n = /f\(x\)/.test(o.split('=')[0]) ? 'f' : 'g', v = lims(n); if (/^Nothing/.test(o)) return !(v.every((x) => x === null) || v.every((x) => x !== null && Math.abs(x - (v[0] ?? 9)) < 0.05)); if (/no limit/.test(o)) return v.every((x) => x === null); const c = val(get(o, /\} [fg]\(x\) = (.*?)\$$/)[0]); return v.every((x) => x !== null && Math.abs(x - c) < 0.05); };
      return only(q, truth); },
  ],
  'sides-agree': [
    (q) => { const [t, a] = get(q.ask, /f\(x\) = (.*?)\$\. Find \$\\lim_\{x \\to (-?\d+)/), f = fun(t); return { near: [-1, 1].map((s) => edge(f, Number(a), s)), tol: 1e-5 }; },
    (q) => { const [L, R] = get(q.ask, /\\begin\{cases\} (.*) & x < 0 \\\\ (.*) & x > 0/), k = given(q)[0], [l, r, o] = [edge(fun(L, 'x', { k }), 0, -1, 1e-4), edge(fun(R), 0, 1, 1e-4), edge(fun(L, 'x', { k: k + 1 }), 0, -1, 1e-4)]; return near(l, r, 1e-4) && Math.abs(o - r) > 1e-3; },
  ],
  'squeeze-argument': [
    (q) => { const [lo, , gap] = get(q.ask, /every \$x\$, \$(.*?) \\le f\(x\) \\le (.*?) \+ \|(.*?)\|\$/), l = fun(lo), g = fun(gap), z = []; for (let x = -12; x <= 12; x++) if (g(x) === 0) z.push(x); assert.equal(z.length, 2); return z.flatMap((x) => [x, l(x)]); },
    (q) => { const [a, body, d] = get(q.claim, /x \\to (-?\d+)\} \\left\((.*)\\right\) = (-?\d+)\$/), f = fun(body), A = Number(a), [m] = get(q.lines[1], /inequalities by \$(.*?)\$/), M = fun(m), [lo, hi] = get(q.lines[2], /between \$(.*?)\$ and \$(.*?)\$/).map((s) => fun(s)); return hs.flatMap((h) => [h, -h, 40 * h]).every((h) => M(A + h) > 0 && lo(A + h) <= f(A + h) + 1e-12 && f(A + h) <= hi(A + h) + 1e-12) && near(lo(A), Number(d)) && near(hi(A), Number(d)) && Math.abs(f(A + 1e-7) - d) < 1e-5 && ['For every', 'Multiply', '', 'Both of those', 'By the squeeze'].every((s, i) => q.lines[i].startsWith(s)); },
    (q) => { const [a, body] = get(q.claim, /x \\to (-?\d+)\} (.*) = 0\$/), A = Number(a), f = fun(body), xs = hs.flatMap((h) => [h, -h, 97 * h, -97 * h]).map((h) => A + h); assert.ok(Math.abs(f(A + 1e-8)) < 1e-6);
      const bad = firstBad(q, (l, i) => { if (/tends to some number/.test(l) || /By the product law, its/.test(l)) return false; const m = maths(l).find((s) => (s.match(/\\le/g) ?? []).length === 2); if (m) { const p = m.split(' \\le ').map((s) => fun(s)); return xs.every((x) => p[0](x) <= p[1](x) + 1e-12 && p[1](x) <= p[2](x) + 1e-12); } if (/squeeze theorem/.test(l)) return /tend to 0/.test(q.lines[i - 1]); return true; });
      return flawIs(q, bad, bad < 0 ? null : bad === 3 ? /same limit/ : bad === 0 ? /does not settle/ : /product law/.test(q.lines[1]) ? /both limits to exist/ : /negative for/); },
  ],
};
