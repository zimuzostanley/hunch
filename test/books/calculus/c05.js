// Chapter 5, deeper pass. The "must be true" choices are judged one by one from the facts given; the slope arguments are
// recomputed from the curve with real steps o; tables and step functions are evaluated at actual inputs; crossings are
// counted on a fine grid in theta; the crowding function is sampled on its special points and between them.
import { diff, fun, get } from './kit.js';
import { assert, firstBad, flawIs, maths, near, only, val } from './dkit.js';

const H = (t) => +(t >= 0), OS = [0.3, -0.2, 0.05, 1e-3];
const curve = (claim) => { const [y, a, m] = get(claim, /\$y = (.*?)\$ at \$x = (-?\d+)\$ is \$(-?\d+)\$/); return { f: fun(y), a: Number(a), m: Number(m) }; };
const sameIn = (tex, want) => OS.every((o) => near(val(tex, { o }), want(o), 1e-9));
export default {
  'limit-meaning': [
    (q) => { const n = (re) => { const m = q.ask.match(re); return m ? Number(m[1]) : null; }, L = n(/\^-\} f\(x\) = (-?\d+)\$/), R = n(/\^\+\} f\(x\) = (-?\d+)\$/), V = n(/\$f\(-?\d+\) = (-?\d+)\$/), sides = L !== null, two = sides && L === R;
      const truth = (o) => { const m = o.match(/^\$\\lim_\{x \\to -?\d+\} f\(x\) = (-?[\d.]+)\$/); if (m) return two && Number(m[1]) === L; if (/does not exist/.test(o)) return sides && !two; if (/^\$\\lim_\{x \\to -?\d+\} f\(x\)\$ exists/.test(o)) return two; if (/\^-\} f\(x\) = \\lim/.test(o)) return two;
        const v = o.match(/^\$f\(-?\d+\) = (-?\d+)\$$/); if (v) return V !== null && Number(v[1]) === V; if (/is defined at/.test(o)) return V !== null; if (/Nothing can be said/.test(o)) return !sides; if (/None of these/.test(o)) return null; throw new Error(`unread option ${o}`); };
      const t = q.options.map(truth), none = !t.some((x) => x === true); return only(q, (o, i) => (t[i] === null ? none : t[i])); },
    (q) => { const { f, a, m } = curve(q.claim), rise = (o) => f(a + o) - f(a), top = get(q.lines[1], /a rise of \$(.*?)\$/)[0], rest = get(q.lines[2], /exactly \$(.*?)\$/)[0];
      return near(diff(f, a), m, 1e-6) && sameIn(top, rise) && sameIn(rest, (o) => rise(o) / o) && near(val(rest, { o: 0 }), m) && /head to \$(-?\d+)\$\.$/.test(q.lines[3]) && Number(q.lines[3].match(/head to \$(-?\d+)\$\.$/)[1]) === m && /^Take/.test(q.lines[0]) && /defined as that limit/.test(q.lines[4]); },
    (q) => { const { f, a, m } = curve(q.claim), rise = (o) => f(a + o) - f(a); assert.ok(near(diff(f, a), m, 1e-6), 'the claim');
      const bad = firstBad(q, (l, i) => { if (i === 0) return sameIn(get(l, /f\(-?\d+\) = (.*?)\$\.$/)[0], rise); if (i === 1) return /Since \$o \\ne 0\$/.test(l) && sameIn(maths(l).at(-1).split(' = ').at(-1), (o) => rise(o) / o); if (i === 2) { const g = l.match(/\$, \$(.*) \\to (-?\d+)\$\.$/); return Boolean(g) && near(val(g[1], { o: 0 }), Number(g[2])) && Number(g[2]) === m; } return Number(get(l, /\$(-?\d+)\$\.$/)[0]) === m && !/approximately/.test(l); });
      return flawIs(q, bad, bad < 0 ? null : [/cross term/, /has no value/, /defined as the limit/][bad]); },
  ],
  'limits-that-fail': [
    (q) => { const [body, a] = get(q.ask, /f\(x\) = (.*)\$ do as \$x \\to (-?\d+)\$/), f = fun(body), A = Number(a), side = (s) => { const v = []; for (let j = 0; j < 400; j++) v.push(f(A + s * 1e-4 * ((j + 0.37) / 400))); const lo = Math.min(...v), hi = Math.max(...v); return Math.max(-lo, hi) > 1e3 ? 'big' : hi - lo < 1e-2 ? (lo + hi) / 2 : 'wild'; }, L = side(-1), R = side(1);
      const want = L === 'big' || R === 'big' ? /grows without bound/ : L === 'wild' || R === 'wild' ? /oscillates/ : Math.abs(L - R) < 2e-2 ? /has a two-sided limit/ : /two numbers differ/; return only(q, (o) => want.test(o)); },
    (q) => { const [body, s, t] = get(q.ask, /f\(x\) = (.*?)\$\. One table lists \$f\$ at \$x = (.*?)\$ for .* second lists it at \$x = (.*?)\$\./), f = fun(body); return [s, t].map((seq) => { const v = [1, 2, 3, 7, 20].map((n) => f(val(seq, { n }))); assert.ok(v.every((y) => near(y, v[0], 1e-9)) && val(seq, { n: 1e6 }) < 1e-5, 'constant table shrinking to 0'); return v[0]; }); },
    (q) => { const g = fun(get(q.ask, /g\(x\) = (.*?)\$\. Find/)[0], 'x', { H }); for (const h of [1e-3, 1e-6]) assert.ok(g(-h) === g(-1e-9) && g(h) === g(1e-9), 'flat near 0'); return [g(-1e-9), g(1e-9), g(0)]; },
    (q) => { const [fn, c, N, hi] = get(q.ask, /\\(sin|cos)\\frac\{\\pi\}\{x\} = (.*?)\$ have with \$\\frac\{1\}\{(\d+)\} \\le x \\le (.*?)\$/), C = val(c), a = Math.PI / val(hi), b = Number(N) * Math.PI, F = Math[fn], n = 400 * Number(N); let count = 0, last = -9;
      for (let i = 0; i <= n; i++) { const th = a + ((b - a) * i) / n, y = F(th) - C, y1 = F(th + (b - a) / n) - C, y0 = F(th - (b - a) / n) - C; if (Math.abs(y) < 1e-9) count++; else if (i < n && Math.abs(y1) > 1e-9 && y * y1 < 0) count++; else if (Math.abs(C) === 1 && i > 0 && i < n && Math.abs(y) <= Math.abs(y0) + 1e-12 && Math.abs(y) <= Math.abs(y1) + 1e-12 && Math.abs(y) < 1e-3 && i - last > 3) { count++; last = i; } } return count; },
    (q) => { const rows = get(q.ask, /\\begin\{cases\} (.*) \\end\{cases\}/)[0].split(' \\\\ ').map((w) => w.split(' & ')), P = fun(rows[0][0]), both = /\\pm/.test(rows[0][1]), neg = rows.find((w) => /x < 0/.test(w[1])), Q = fun(rows.at(-1)[0]), R = neg ? fun(neg[0]) : Q;
      const f = (x) => { const n = Math.round(1 / Math.abs(x)); return Math.abs(Math.abs(x) - 1 / n) < 1e-15 && (x > 0 || both) ? P(x) : x < 0 ? R(x) : Q(x); };
      const side = (s) => { const v = []; for (let n = 1000; n < 1040; n++) v.push(f(s / n), f(s / (n + 0.37))); const lo = Math.min(...v), hi = Math.max(...v); return hi - lo < 0.02 ? (lo + hi) / 2 : null; }, L = side(-1), Rt = side(1);
      const want = L !== null && Rt !== null ? (Math.abs(L - Rt) < 0.02 ? /they are equal/ : /they differ/) : L !== null ? /Only the limit from the left/ : L === null && Rt === null ? /Neither/ : null; return only(q, (o) => want.test(o)); },
  ],
};
