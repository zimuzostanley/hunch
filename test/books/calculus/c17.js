// Chapter 17, deeper pass. Every best value is found again by scanning the quantity itself, built from the story.
import { diff, fun, get } from './kit.js';
import { assert, firstBad, flawIs, near, only, val } from './dkit.js';

const num = Number, starts = (q, w) => w.every((s, i) => q.lines[i].includes(s)), frac = (s) => val(s);
/** Where g is greatest on [a, b], by a fine scan. */
const top = (g, a, b, n = 4000) => { let x = a; for (let i = 0; i <= n; i++) { const t = a + ((b - a) * i) / n; if (g(t) > g(x)) x = t; } return x; };
const SIDE = { square: 1, twice: 2, four: 4 }, areaOf = (name, y) => { const m = SIDE[name.match(/square|twice|four/)[0]], w = y / 2 / (m + 1); return m * w * w; };

export default {
  'set-up-the-objective': [
    (q) => { const part = (o) => { const [, s, e] = o.match(/^\$[VA] = (.*?)\$ for \$(.*?)\$$/); return [s, e.includes('\\le') ? num(e.match(/\\le ([\d.]+)$/)[1]) : null]; }; let m;
      if ((m = q.ask.match(/an \$(\d+)\$ by \$(\d+)\$/))) { const [a, b] = [num(m[1]), num(m[2])]; return only(q, (o) => { const [s, e] = part(o), f = fun(s); return near(e, Math.min(a, b) / 2) && near(f(1.3), 1.3 * (a - 2.6) * (b - 2.6)); }); }
      if ((m = q.ask.match(/^\$(\d+)\$ m of fence .* are \$(\d+)\$ fences/))) { const [F, n] = [num(m[1]), num(m[2])]; return only(q, (o) => { const [s, e] = part(o); return near(e, F / n) && near(fun(s)(1.7), 1.7 * (F - n * 1.7)); }); }
      if ((m = q.ask.match(/hold \$(\d+)\$ cm³/))) { const V = num(m[1]), t = 2.3, h = V / Math.PI / t / t; return only(q, (o) => near(val(o.match(/A = (.*?)\$/)[1], { r: t }), Math.PI * t * t + 2 * Math.PI * t * h)); }
      const [L, p, z] = get(q.ask, /y = (.*?)\$ nearest to \$\((-?\d+), (-?\d+)\)/), g = fun(L); return only(q, (o) => { const f = fun(o.slice(1, -1)); return [0.3, -1.2, 4].every((x) => near(f(x), (x - num(p)) ** 2 + (g(x) - num(z)) ** 2)); }); },
    (q) => { const [a, b] = get(q.ask, /from \$(-?\d+)\$ to \$(-?\d+)\$/).map(num); const t = get(q.ask, /h\(x\) = (.*?)\$\. /)[0].replace(/f\(x\)/g, 'x').replace('(x)', 'x'), g = /^\|/.test(t) ? Math.abs : fun(t), v = Array.from({ length: 401 }, (_, i) => g(a + ((b - a) * i) / 400)); return only(q, (o) => (v.every((y) => y <= v[400] + 1e-9 * Math.abs(v[400])) ? /greatest there too/ : v.every((y) => y >= v[400]) ? /is least there/ : /neither/).test(o)); },
    (q) => { const [a, x, d, h, v, w] = get(q.ask, /is \$(\d+)\$ m from .* a point \$(\d+)\$ m .* is \$(\d+)\$ m farther along and \$(\d+)\$ m out\. .* at \$(\d+)\$ m\/s .* at \$(\d+)\$ m\/s/).map(num), T = (t) => Math.hypot(a, t) / v + Math.hypot(h, d + x - t) / w, s = diff(T, x, 1e-3); return only(q, (o) => (Math.abs(s) < 1e-7 ? /^Neither/ : s < 0 ? /^Farther/ : /^Nearer/).test(o)); },
  ],
  'does-a-best-exist': [
    (q) => { const [t, l, lo, hi, e] = get(q.ask, /f\(x\) = (.*?)\$ .* \$([[(])(-?\d+), (-?\d+)([\])])\$/), f = fun(t), [a, b] = [num(lo), num(hi)], d = 1e-6, x = top(f, a + d, b - d); return only(q, (o) => (f(x) > 1e6 ? /without limit/ : x > a + 1e-3 && x < b - 1e-3 ? /strictly inside/ : (x < a + 1e-3 ? l === '[' : e === ']') ? /at an end/ : /never reach/).test(o)); },
    (q, [n, P]) => { const [p, c, F, cap] = get(q.ask, /£\$\((.*?)\)\$ each\. .* costs £(\d+) .* £(\d+) a week .* most \$(\d+)\$/), g = (x) => x * val(p, { x }) - num(c) * x - num(F); let best = 0; for (let x = 0; x <= num(cap); x++) if (g(x) > g(best)) best = x; return [best, g(best)]; },
    (q) => { const [L, a, b] = get(q.claim, /length \$(\d+)\$ m .* bent into (.*?) and the second into (.*?)\. The/), T = num(L), A = (x) => areaOf(a, x) + areaOf(b, T - x), M = Math.max(A(0), A(T)); assert.ok(near(A(top(A, 0, T)), M)); const f = fun(get(q.lines[0], /A\(x\) = (.*?)\$/)[0]);
      const bad = firstBad(q, (l, i) => { if (i === 0) return [0, 1, T].every((x) => near(f(x), A(x))); if (i === 1) return Math.abs(diff(A, frac(get(l, /only at \$x = (.*?)\$/)[0]), 1e-3)) < 1e-6; if (/greatest at \$x|no greatest/.test(l)) return false; const z = l.match(/A\(0\) = (.*?)\$, .*? = (.*?)\$ and .*? = (.*?)\$\./); if (z) return near(frac(z[1]), A(0)) && near(frac(z[3]), A(T)) && near(frac(z[2]), A(top((x) => -A(x), 0, T)), 1e-5); return near(frac(get(l, /is \$(.*?)\$ m²/)[0]), M) && l.includes(`into ${A(0) > A(T) ? b : a}`); }); return flawIs(q, bad, bad < 0 ? null : /So \$A\$/.test(q.lines[2]) ? /ends were never/ : /always has a greatest/); },
    (q) => { const [t, a] = get(q.ask, /y = (.*?)\$ its nearest point to \$\((-?\d+), c\)/), f = fun(t), A = num(a), s = Math.sign(f(A + 1) - f(A)), ok = (d) => { const c = f(A) + s * d; for (let u = 0.02; u < 5; u += 0.02) if (u * u + (f(A + u) - c) ** 2 < (f(A) - c) ** 2 - 1e-12) return false; return true; }; assert.equal(/greatest/.test(q.ask), s > 0); let lo = 0, hi = 20; for (let i = 0; i < 40; i++) { const m = (lo + hi) / 2; if (ok(m)) lo = m; else hi = m; } return { near: f(A) + s * lo, tol: 2e-3 }; },
  ],
  'best-proportions': [
    (q) => { const best = (V) => { const g = (r) => -(2 * Math.PI * r * r + (2 * V) / r); return -g(top(g, 0.2, 40, 60000)); }; const n = [...q.ask.matchAll(/\$(\d+)\$/g)].map((m) => num(m[1])); return { near: (n[1] * best(n[2])) / best(n[0]), tol: 2e-3 }; },
    (q) => { const s = num(get(q.ask, /side that costs \$(\d+)\$/)[0]), b = num(get(q.ask, /base that costs \$(\d+)\$/)[0]), l = /no lid/.test(q.ask) ? 0 : num(get(q.ask, /lid that costs \$(\d+)\$/)[0]), V = 100, C = (r) => -((l + b) * Math.PI * r * r + s * 2 * Math.PI * r * (V / Math.PI / r / r)), r = top(C, 0.3, 20, 80000); return { near: V / Math.PI / r ** 3, tol: 3e-3 }; },
    (q) => { if (/round cans/.test(q.claim)) { const V = num(get(q.claim, /hold \$(\d+)\$/)[0]), n = / with a lid/.test(q.claim) ? 2 : 1, A = (r) => n * Math.PI * r * r + (2 * V) / r, r = top((x) => -A(x), 0.5, 30, 60000), k = get(q.claim, /h = (\d?)r/)[0] || 1; const f = q.lines[1].match(/A\(r\) = .*? = (.*?)\$/)[1], g = q.lines[2].match(/A'\(r\) = (.*?) = (.*?)\$/); return near(V / Math.PI / r ** 3, num(k), 5e-3) && near(val(f, { r: 1.7 }), A(1.7)) && [1, 2].every((i) => near(val(g[i], { r: 1.7 }), diff(A, 1.7), 1e-5)) && starts(q, ['Fixing', 'So the area', "$A'(r)", 'The top', 'At that']); }
      const [a, b, t] = get(q.claim, /Q = \((-?\d+), (-?\d+)\)\$ on the curve \$y = (.*?)\$/), f = fun(t), S = fun(get(q.lines[0], /S\(x\) = (.*?)\$ be/)[0]); return [0.4, -1.3].every((x) => near(S(x), (x - num(a)) ** 2 + (f(x) - num(b)) ** 2)) && starts(q, ['Let $S', 'Squaring', 'With $m$', 'The left side', 'That sum']); },
  ],
};
