// Chapter 1, deeper pass. Speed graphs are integrated numerically from the plotted points; the instant argument is
// tested line by line against the real difference quotient; the rectangle sum is added up by brute force.
import { after, diff, fun, get, nums } from './kit.js';
import { assert, curveFn, firstBad, flawIs, holds, integ, near, only, val } from './dkit.js';

const sOf = (text) => fun(get(text, /s\(t\) = (.*?)\$/)[0], 't');
export default {
  'speed-graphs': [
    (q) => { const [a, b] = nums(q, /between \$t = (\d+)\$ and \$t = (\d+)\$/); return integ(curveFn(q), a, b); },
    (q) => { const f = curveFn(q), T = q.show.plot.x[1]; return { near: [integ(f, 0, T), integ((t) => Math.abs(f(t)), 0, T)], tol: 1e-4 }; },
    (q) => { const f = curveFn(q), T = q.show.plot.x[1], h = 1e-3; let s = 0, best = 0, far = 0, back = null; for (let t = 0; t < T - 1e-9; t += h) { s += f(t + h / 2) * h; if (Math.abs(s) > best + 1e-6) { best = Math.abs(s); far = t + h; } if (back === null && s <= 0 && t > 0.5) back = t + h; } assert.ok(Math.abs(s) < best - 0.05, 'nearly as far at the end'); return { near: [far, back], tol: 2e-3 }; },
  ],
  'instant-reasoning': [
    (q) => {
      const s = sOf(q.claim), a = after(q.claim, 'instant $t = '), speed = diff(s, a), avg = (h) => (s(a + h) - s(a)) / h, hs = [0.37, -1.2]; let why;
      const bad = firstBad(q, (l) => {
        if (/put \$h = 0\$/.test(l)) { why = /no value/; return false; }
        if (/^Expanding/.test(l)) { why = /cross term/; return holds(l, hs.map((h) => ({ h, s }))); }
        const m = l.match(/average speed is \$(.*?)\$/); if (m && /Dividing/.test(l)) { why = /not \$\d+\$/; return hs.every((h) => near(val(m[1], { h }), avg(h))); }
        const n = l.match(/speed at the instant \$t = \d+\$ is \$(-?\d+)\$/); if (n) { why = /shrinks to 0/; return near(Number(n[1]), speed, 1e-5); }
        return true;
      });
      return flawIs(q, bad, bad < 0 ? null : why);
    },
    (q) => { const s = q.show.table.rows[0].slice(1).map(Number), k = after(q, 'instant $t = '), d = s.slice(1).map((x, i) => x - s[i]); assert.ok(d.every((x, i) => !i || x >= d[i - 1]), 'never slows down'); return [d[k - 1], d[k]]; },
    (q) => { const s = sOf(q.ask), [a, sym] = get(q.ask, /over \$\[(\d+)(-h)?, \d+\+h\]\$/), A = Number(a), speed = diff(s, A), avg = (h) => (sym ? (s(A + h) - s(A - h)) / (2 * h) : (s(A + h) - s(A)) / h); return only(q, (o) => [0.3, 0.7].every((h) => near(val(o.replace(/\$/g, ''), { h }), avg(h) - speed, 1e-6))); },
  ],
  'sum-derivation': [
    (q) => {
      const v = fun(get(q.claim, /v\(t\) = (.*?)\$/)[0], 't'), T = after(q.claim, 'to $t = '), lim = val(get(q.claim, /is \$(.*?)\$, using/)[0]), right = /right-hand/.test(q.claim), sum = (n) => { let s = 0; for (let k = 1; k <= n; k++) s += v(((right ? k : k - 1) * T) / n) * (T / n); return s; };
      assert.ok(near(integ(v, 0, T), lim, 1e-6) && near(sum(1e5), lim, 1e-3), 'the limit claimed');
      const one = get(q.lines[1], /area \$(.*)\$\./)[0], total = get(q.lines[3], /the total is \$(.*)\$\./)[0], end = get(q.lines[4], /leaving \$(.*)\$\./)[0];
      return near(val(one, { k: 3, n: 7 }), v(((right ? 3 : 2) * T) / 7) * (T / 7)) && [7, 30].every((n) => near(val(total, { n }), sum(n))) && near(val(end), lim) && /^Each slice/.test(q.lines[0]) && /^Adding all/.test(q.lines[2]);
    },
  ],
};
